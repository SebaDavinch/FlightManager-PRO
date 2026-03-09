import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { DeliveryOrder, DeliveryType, DeliveryStatus, DELIVERY_TIMES, STARTER_BONUS_LIMIT, SeatConfiguration } from '../data/gameData';
import { useGame } from './GameContext';

interface DeliveryContextType {
  deliveryQueue: DeliveryOrder[];
  totalDelivered: number;
  starterBonusRemaining: number;
  isStarterBonusActive: boolean;
  addDeliveryOrder: (params: CreateDeliveryParams) => DeliveryOrder;
  cancelDeliveryOrder: (orderId: string) => { refundAmount: number };
  processDeliveryTick: () => DeliveryOrder[]; // returns newly delivered aircraft
  getDeliveryStatus: (orderId: string) => DeliveryOrder | undefined;
  getActiveDeliveries: () => DeliveryOrder[];
  getDeliveredOrders: () => DeliveryOrder[];
}

export interface CreateDeliveryParams {
  aircraftId: string;
  manufacturer: string;
  model: string;
  variant?: string;
  category: 'narrow-body' | 'wide-body' | 'regional' | 'long-haul';
  aircraftType?: 'passenger' | 'cargo' | 'combi';
  seats: number;
  range: number;
  fuelConsumption: number;
  purchasePrice: number;
  totalCost: number;
  deliveryType: DeliveryType;
  seatConfiguration?: SeatConfiguration;
  cargoCapability?: { maxWeight: number; maxVolume: number };
}

const DeliveryContext = createContext<DeliveryContextType | undefined>(undefined);

// Helper: add days to a date
function addDays(date: { day: number; month: number; year: number }, days: number) {
  const d = new Date(date.year, date.month - 1, date.day);
  d.setDate(d.getDate() + days);
  return { day: d.getDate(), month: d.getMonth() + 1, year: d.getFullYear() };
}

// Helper: get difference in days between two dates
function daysBetween(a: { day: number; month: number; year: number }, b: { day: number; month: number; year: number }) {
  const dateA = new Date(a.year, a.month - 1, a.day);
  const dateB = new Date(b.year, b.month - 1, b.day);
  return Math.ceil((dateB.getTime() - dateA.getTime()) / (1000 * 60 * 60 * 24));
}

// Calculate delivery time in days
function calculateDeliveryDays(category: string, deliveryType: DeliveryType): number {
  const times = DELIVERY_TIMES[category] || DELIVERY_TIMES['narrow-body'];
  const range = times[deliveryType] || times['new'];
  return Math.floor(range.min + Math.random() * (range.max - range.min));
}

// Determine status from progress percentage
function getStatusFromProgress(progress: number, deliveryType: DeliveryType): DeliveryStatus {
  if (progress >= 100) return 'delivered';
  if (deliveryType === 'used') {
    if (progress < 30) return 'ordered';
    if (progress < 70) return 'testing';
    return 'in-transit';
  }
  if (deliveryType === 'lease') {
    if (progress < 40) return 'ordered';
    return 'in-transit';
  }
  // New aircraft
  if (progress < 15) return 'ordered';
  if (progress < 60) return 'manufacturing';
  if (progress < 85) return 'testing';
  return 'in-transit';
}

export function DeliveryProvider({ children }: { children: ReactNode }) {
  const { gameState } = useGame();

  const [deliveryQueue, setDeliveryQueue] = useState<DeliveryOrder[]>(() => {
    const saved = localStorage.getItem('deliveryQueue');
    if (saved) {
      try { return JSON.parse(saved); } catch { return []; }
    }
    return [];
  });

  const [totalDelivered, setTotalDelivered] = useState<number>(() => {
    const saved = localStorage.getItem('starterBonusUsed');
    if (saved) return parseInt(saved, 10);
    // Migration: check old key
    const oldSaved = localStorage.getItem('totalDelivered');
    return oldSaved ? parseInt(oldSaved, 10) : 0;
  });

  const persist = useCallback((queue: DeliveryOrder[], delivered: number) => {
    localStorage.setItem('deliveryQueue', JSON.stringify(queue));
    localStorage.setItem('starterBonusUsed', delivered.toString());
  }, []);

  const starterBonusRemaining = Math.max(0, STARTER_BONUS_LIMIT - totalDelivered);
  const isStarterBonusActive = starterBonusRemaining > 0;

  const addDeliveryOrder = useCallback((params: CreateDeliveryParams): DeliveryOrder => {
    const isStarter = totalDelivered < STARTER_BONUS_LIMIT;
    const deliveryDays = isStarter ? 0 : calculateDeliveryDays(params.category, params.deliveryType);
    const currentDate = gameState.date;
    const estimatedDelivery = isStarter ? { ...currentDate } : addDays(currentDate, deliveryDays);

    const order: DeliveryOrder = {
      id: `del-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      aircraftId: params.aircraftId,
      manufacturer: params.manufacturer,
      model: params.model,
      variant: params.variant,
      category: params.category,
      aircraftType: params.aircraftType,
      seats: params.seats,
      range: params.range,
      fuelConsumption: params.fuelConsumption,
      purchasePrice: params.purchasePrice,
      totalCost: params.totalCost,
      deliveryType: params.deliveryType,
      status: isStarter ? 'delivered' : 'ordered',
      orderDate: { ...currentDate },
      estimatedDelivery,
      actualDelivery: isStarter ? { ...currentDate } : undefined,
      daysRemaining: deliveryDays,
      totalDeliveryDays: deliveryDays,
      progress: isStarter ? 100 : 0,
      isStarterBonus: isStarter,
      seatConfiguration: params.seatConfiguration,
      cargoCapability: params.cargoCapability,
    };

    const newDelivered = isStarter ? totalDelivered + 1 : totalDelivered;

    setDeliveryQueue(prev => {
      const updated = [...prev, order];
      persist(updated, newDelivered);
      return updated;
    });

    if (isStarter) {
      setTotalDelivered(newDelivered);
    }

    return order;
  }, [gameState.date, totalDelivered, deliveryQueue, persist]);

  const cancelDeliveryOrder = useCallback((orderId: string): { refundAmount: number } => {
    const order = deliveryQueue.find(d => d.id === orderId);
    if (!order || order.status === 'delivered') return { refundAmount: 0 };

    // Refund: 100% if ordered, 80% if manufacturing, 50% if testing, 25% if in-transit
    const refundRates: Record<DeliveryStatus, number> = {
      ordered: 1.0,
      manufacturing: 0.80,
      testing: 0.50,
      'in-transit': 0.25,
      delivered: 0,
    };
    const refundAmount = Math.floor(order.totalCost * (refundRates[order.status] || 0));

    setDeliveryQueue(prev => {
      const updated = prev.filter(d => d.id !== orderId);
      persist(updated, totalDelivered);
      return updated;
    });

    return { refundAmount };
  }, [deliveryQueue, totalDelivered, persist]);

  const processDeliveryTick = useCallback((): DeliveryOrder[] => {
    const newlyDelivered: DeliveryOrder[] = [];

    setDeliveryQueue(prev => {
      const updated = prev.map(order => {
        if (order.status === 'delivered') return order;

        const daysElapsed = daysBetween(order.orderDate, gameState.date);
        const progress = order.totalDeliveryDays > 0
          ? Math.min(100, (daysElapsed / order.totalDeliveryDays) * 100)
          : 100;
        const daysRemaining = Math.max(0, order.totalDeliveryDays - daysElapsed);
        const status = getStatusFromProgress(progress, order.deliveryType);

        const updated = {
          ...order,
          progress,
          daysRemaining,
          status,
          ...(status === 'delivered' && !order.actualDelivery ? { actualDelivery: { ...gameState.date } } : {}),
        };

        if (status === 'delivered' && order.status !== 'delivered') {
          newlyDelivered.push(updated);
        }

        return updated;
      });

      if (newlyDelivered.length > 0) {
        const starterCount = newlyDelivered.filter(d => d.isStarterBonus).length;
        const newTotal = totalDelivered + starterCount;
        if (starterCount > 0) {
          setTotalDelivered(newTotal);
        }
        persist(updated, newTotal);
      } else {
        persist(updated, totalDelivered);
      }

      return updated;
    });

    return newlyDelivered;
  }, [gameState.date, totalDelivered, persist]);

  const getDeliveryStatus = useCallback((orderId: string) => {
    return deliveryQueue.find(d => d.id === orderId);
  }, [deliveryQueue]);

  const getActiveDeliveries = useCallback(() => {
    return deliveryQueue.filter(d => d.status !== 'delivered');
  }, [deliveryQueue]);

  const getDeliveredOrders = useCallback(() => {
    return deliveryQueue.filter(d => d.status === 'delivered');
  }, [deliveryQueue]);

  return (
    <DeliveryContext.Provider value={{
      deliveryQueue,
      totalDelivered,
      starterBonusRemaining,
      isStarterBonusActive,
      addDeliveryOrder,
      cancelDeliveryOrder,
      processDeliveryTick,
      getDeliveryStatus,
      getActiveDeliveries,
      getDeliveredOrders,
    }}>
      {children}
    </DeliveryContext.Provider>
  );
}

export function useDelivery() {
  const context = useContext(DeliveryContext);
  if (!context) {
    throw new Error('useDelivery must be used within a DeliveryProvider');
  }
  return context;
}