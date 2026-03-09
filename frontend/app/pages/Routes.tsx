import { MapPin, Plane, DollarSign, TrendingUp, Plus, Grid, List, Search, Building2, ArrowUp, ArrowDown, X, Network, Crown, ChevronDown, ChevronRight, Wrench, Users, Package, Armchair, Check, AlertTriangle, Trash2, Zap, Info, Handshake, Fuel } from 'lucide-react';
import React, { useState, useEffect, useMemo } from 'react';
import { RouteCard } from '../components/RouteCard';
import { RouteListItem } from '../components/RouteListItem';
import { RouteDetailsModal } from '../components/RouteDetailsModal';
import { AirportOverlay } from '../components/AirportOverlay';
import { NewRouteModal } from '../components/NewRouteModal';
import { RouteScheduleModal } from '../components/RouteScheduleModal';
import { airports, aircraftDatabase, PlayerHub, HubFacilityType, HUB_FACILITY_CONFIGS, HubFacility, getHubBonuses } from '../data/gameData';
import { airports as airportsList } from '../data/airports';
import { useNavigate } from 'react-router';
import { useGame } from '../contexts/GameContext';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { toast } from 'sonner';
import { RoutesHelp } from '../components/GameHelpTooltip';
import { getAllianceBonuses, AllianceBonusResult, preloadAllianceBonusesContext } from '../utils/allianceBonuses';
import { calculateFuelSavings } from '../utils/fuelPriceSystem';

interface RouteData {
  id: string;
  from: string;
  to: string;
  distance: number;
  aircraftId?: string; // ID самолета из флота
  aircraftModel: string;
  
  // Route type: passenger or cargo
  routeType?: 'passenger' | 'cargo';
  
  // Цены для каждого класса (если класса нет в конфгурации, цена будет 0)
  pricing: {
    economy: number;
    premiumEconomy: number;
    business: number;
    firstClass: number;
  };
  
  // Спрос для каждого класса
  demand: {
    economy: number;
    premiumEconomy: number;
    business: number;
    firstClass: number;
  };
  
  // Load Factor (%) для каждого класса - показывает загрузку салона
  loadFactor?: {
    economy: number; // 0-100%
    premiumEconomy: number;
    business: number;
    firstClass: number;
    overall: number; // Общая загрузка
  };
  
  // Cargo route specific data
  cargo?: {
    capacity: number; // kg
    demand: number; // kg per week
    pricePerKg: number;
    loadFactor: number; // 0-100%
  };
  
  // DEPRECATED: старое поле для обратной совместимости
  ticketPrice?: number;
  demand?: number;
  
  dailyProfit: number;
  status: 'active' | 'inactive';
  isNewRoute?: boolean; // Новый маршрут, ожидает расчета
}

type SortOption = 'aircraft' | 'profit' | 'city' | 'distance';
type SortDirection = 'asc' | 'desc';
type ViewMode = 'grid' | 'list';

export function Routes() {
  const { gameState, updateGameState } = useGame();

  useEffect(() => {
    void preloadAllianceBonusesContext(gameState.server || undefined, true);
  }, [gameState.server]);

  const [routes, setRoutes] = useState<RouteData[]>([
    {
      id: '1',
      from: 'JFK',
      to: 'LAX',
      distance: 3974,
      aircraftModel: 'Boeing 737',
      routeType: 'passenger',
      pricing: {
        economy: 150,
        premiumEconomy: 200,
        business: 300,
        firstClass: 500,
      },
      demand: {
        economy: 298,
        premiumEconomy: 100,
        business: 50,
        firstClass: 10,
      },
      loadFactor: {
        economy: 85,
        premiumEconomy: 72,
        business: 65,
        firstClass: 45,
        overall: 78,
      },
      dailyProfit: 52034,
      status: 'active',
    },
    {
      id: '2',
      from: 'JFK',
      to: 'LHR',
      distance: 5545,
      aircraftModel: 'Airbus A330-900',
      routeType: 'passenger',
      pricing: {
        economy: 200,
        premiumEconomy: 250,
        business: 400,
        firstClass: 600,
      },
      demand: {
        economy: 458,
        premiumEconomy: 150,
        business: 70,
        firstClass: 20,
      },
      loadFactor: {
        economy: 92,
        premiumEconomy: 88,
        business: 81,
        firstClass: 76,
        overall: 89,
      },
      dailyProfit: 86895,
      status: 'active',
      isNewRoute: true,
    },
    {
      id: '3',
      from: 'DME',
      to: 'LHR',
      distance: 2545,
      aircraftModel: 'Boeing 737',
      routeType: 'passenger',
      pricing: {
        economy: 150,
        premiumEconomy: 200,
        business: 300,
        firstClass: 500,
      },
      demand: {
        economy: 458,
        premiumEconomy: 100,
        business: 50,
        firstClass: 10,
      },
      loadFactor: {
        economy: 78,
        premiumEconomy: 68,
        business: 55,
        firstClass: 40,
        overall: 72,
      },
      dailyProfit: 14895,
      status: 'active',
    },
    {
      id: '4',
      from: 'JFK',
      to: 'CDG',
      distance: 5836,
      aircraftModel: 'Boeing 787-9',
      routeType: 'passenger',
      pricing: {
        economy: 200,
        premiumEconomy: 250,
        business: 400,
        firstClass: 600,
      },
      demand: {
        economy: 412,
        premiumEconomy: 150,
        business: 70,
        firstClass: 20,
      },
      loadFactor: {
        economy: 88,
        premiumEconomy: 82,
        business: 74,
        firstClass: 68,
        overall: 84,
      },
      dailyProfit: 75200,
      status: 'active',
    },
    {
      id: '5',
      from: 'HND',
      to: 'SIN',
      distance: 5328,
      aircraftModel: 'Airbus A350-900',
      routeType: 'passenger',
      pricing: {
        economy: 250,
        premiumEconomy: 300,
        business: 500,
        firstClass: 700,
      },
      demand: {
        economy: 520,
        premiumEconomy: 200,
        business: 100,
        firstClass: 30,
      },
      loadFactor: {
        economy: 95,
        premiumEconomy: 91,
        business: 87,
        firstClass: 82,
        overall: 92,
      },
      dailyProfit: 95400,
      status: 'active',
    },
    {
      id: '6',
      from: 'DXB',
      to: 'HKG',
      distance: 5982,
      aircraftModel: 'Boeing 777-300ER',
      routeType: 'passenger',
      pricing: {
        economy: 200,
        premiumEconomy: 250,
        business: 400,
        firstClass: 600,
      },
      demand: {
        economy: 445,
        premiumEconomy: 150,
        business: 70,
        firstClass: 20,
      },
      loadFactor: {
        economy: 86,
        premiumEconomy: 79,
        business: 72,
        firstClass: 63,
        overall: 81,
      },
      dailyProfit: 78650,
      status: 'active',
    },
    // Cargo route example
    {
      id: '7',
      from: 'HKG',
      to: 'LAX',
      distance: 11668,
      aircraftModel: 'Boeing 747-8F',
      routeType: 'cargo',
      pricing: {
        economy: 0,
        premiumEconomy: 0,
        business: 0,
        firstClass: 0,
      },
      demand: {
        economy: 0,
        premiumEconomy: 0,
        business: 0,
        firstClass: 0,
      },
      cargo: {
        capacity: 140000, // 140 tons
        demand: 98000, // 98 tons per week
        pricePerKg: 5.2,
        loadFactor: 70, // 70% loaded
      },
      dailyProfit: 51520,
      status: 'active',
    },
  ]);

  const [showNewRouteModal, setShowNewRouteModal] = useState(false);
  const [showRouteDetailsModal, setShowRouteDetailsModal] = useState(false);
  const [selectedRoute, setSelectedRoute] = useState<RouteData | null>(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleRoute, setScheduleRoute] = useState<{ from: string; to: string; distance: number } | undefined>();
  const [sortBy, setSortBy] = useState<SortOption>('profit');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  
  // Airport Details Modal
  const [showAirportModal, setShowAirportModal] = useState(false);
  const [selectedAirport, setSelectedAirport] = useState<typeof airports[0] | null>(null);

  // Hub management state
  const [hubPanelOpen, setHubPanelOpen] = useState(false);
  const [expandedHub, setExpandedHub] = useState<string | null>(null);
  const [closeTarget, setCloseTarget] = useState<string | null>(null);

  const ALL_FACILITIES: HubFacilityType[] = ['vip-lounge', 'mro-hangar', 'crew-station', 'cargo-terminal', 'fuel-depot'];

  // Hub data
  const hubs: PlayerHub[] = useMemo(() => {
    const existingHubs = gameState.hubs || [];
    const mainHubCode = gameState.airline.hubAirport || 'JFK';
    const hasMainHub = existingHubs.some(h => h.isMainHub);
    if (!hasMainHub) {
      const airport = airports.find(a => a.code === mainHubCode) || airportsList.find(a => a.code === mainHubCode);
      const mainHub: PlayerHub = {
        id: `hub-main-${mainHubCode}`,
        airportCode: mainHubCode,
        airportName: airport?.name || mainHubCode,
        city: airport?.city || '',
        country: airport?.country || '',
        isMainHub: true,
        openedDate: { ...gameState.date },
        facilities: [],
        totalInvested: 0,
        monthlyBaseCost: 0,
      };
      return [mainHub, ...existingHubs];
    }
    return existingHubs;
  }, [gameState.hubs, gameState.airline.hubAirport, gameState.date]);

  const getHubMonthlyTotal = (hub: PlayerHub) => {
    const facilitiesCost = hub.facilities.reduce((sum, f) => {
      const config = HUB_FACILITY_CONFIGS[f.type];
      return sum + (config.levels[f.level - 1]?.monthlyCost || 0);
    }, 0);
    return hub.monthlyBaseCost + facilitiesCost;
  };

  const handleBuildFacility = (hubId: string, facilityType: HubFacilityType) => {
    const hub = hubs.find(h => h.id === hubId);
    if (!hub) return;
    const existing = hub.facilities.find(f => f.type === facilityType);
    const config = HUB_FACILITY_CONFIGS[facilityType];
    const targetLevel = existing ? existing.level + 1 : 1;
    if (targetLevel > config.maxLevel) return;
    const cost = config.levels[targetLevel - 1].cost;
    if (gameState.cash < cost) {
      toast.error('Insufficient funds', { description: `Need $${cost.toLocaleString()} for ${config.name} Lv.${targetLevel}` });
      return;
    }
    const updatedHubs = (gameState.hubs || []).map(h => {
      if (h.id !== hubId) return h;
      const newFacilities = existing
        ? h.facilities.map(f => f.type === facilityType ? { ...f, level: targetLevel } : f)
        : [...h.facilities, { type: facilityType, level: 1, builtDate: { ...gameState.date } } as HubFacility];
      return { ...h, facilities: newFacilities, totalInvested: h.totalInvested + cost };
    });
    const hubInState = (gameState.hubs || []).find(h => h.id === hubId);
    if (!hubInState && hub.isMainHub) {
      updateGameState({ hubs: [{ ...hub, facilities: [{ type: facilityType, level: 1, builtDate: { ...gameState.date } }], totalInvested: cost }, ...(gameState.hubs || [])], cash: gameState.cash - cost });
    } else {
      updateGameState({ hubs: updatedHubs, cash: gameState.cash - cost });
    }
    toast.success(`${config.name} Lv.${targetLevel} built at ${hub.airportCode}`);
  };

  const handleCloseHub = (hubId: string) => {
    const hub = hubs.find(h => h.id === hubId);
    if (!hub || hub.isMainHub) return;
    const refund = Math.floor(hub.totalInvested * 0.3);
    updateGameState({ hubs: (gameState.hubs || []).filter(h => h.id !== hubId), cash: gameState.cash + refund });
    toast.success(`Closed ${hub.airportCode} hub`, { description: refund > 0 ? `Refunded $${refund.toLocaleString()}` : undefined });
    setCloseTarget(null);
    setExpandedHub(null);
  };

  const getFacilityIcon = (type: HubFacilityType) => {
    switch (type) {
      case 'vip-lounge': return <Armchair className="w-4 h-4" />;
      case 'mro-hangar': return <Wrench className="w-4 h-4" />;
      case 'crew-station': return <Users className="w-4 h-4" />;
      case 'cargo-terminal': return <Package className="w-4 h-4" />;
      case 'fuel-depot': return <Fuel className="w-4 h-4" />;
    }
  };

  const getFacilityColor = (type: HubFacilityType) => {
    switch (type) {
      case 'vip-lounge': return { text: 'text-amber-400', bg: 'bg-amber-500/15', border: 'border-amber-500/30', accent: '#f59e0b' };
      case 'mro-hangar': return { text: 'text-cyan-400', bg: 'bg-cyan-500/15', border: 'border-cyan-500/30', accent: '#06b6d4' };
      case 'crew-station': return { text: 'text-violet-400', bg: 'bg-violet-500/15', border: 'border-violet-500/30', accent: '#8b5cf6' };
      case 'cargo-terminal': return { text: 'text-emerald-400', bg: 'bg-emerald-500/15', border: 'border-emerald-500/30', accent: '#10b981' };
      case 'fuel-depot': return { text: 'text-blue-400', bg: 'bg-blue-500/15', border: 'border-blue-500/30', accent: '#3b82f6' };
    }
  };

  // Mock aircraft fleet data
  const mockAircraft = [
    { id: '1', registration: 'VQ-BEL', manufacturer: 'Boeing', model: '737-800', status: 'available' as const },
    { id: '2', registration: 'VQ-BKT', manufacturer: 'Airbus', model: 'A320neo', status: 'available' as const },
    { id: '3', registration: 'RA-73025', manufacturer: 'Boeing', model: '777-300ER', status: 'assigned' as const },
    { id: '4', registration: 'VQ-BFY', manufacturer: 'Airbus', model: 'A350-900', status: 'available' as const },
    { id: '5', registration: 'EI-UNP', manufacturer: 'Boeing', model: '787-9', status: 'maintenance' as const },
    { id: '6', registration: 'VQ-BQH', manufacturer: 'Airbus', model: 'A330-900', status: 'available' as const },
  ];

  const hubAirport = airports.find(a => a.code === 'JFK');

  const getAirportInfo = (code: string) => {
    return airports.find(a => a.code === code);
  };

  // Get hub bonuses for a route based on its origin airport
  const getRouteHubBonuses = (originCode: string) => {
    const hub = hubs.find(h => h.airportCode === originCode);
    return getHubBonuses(hub);
  };

  const getRouteFuelSavings = (route: RouteData) => {
    if (route.status !== 'active') return 0;

    const marketPrice = gameState.fuelPrice?.currentPrice || 0;
    const avgPurchasePrice = gameState.fuelReserves?.avgPurchasePrice || 0;
    const reserveGallons = gameState.fuelReserves?.currentGallons || 0;
    if (marketPrice <= 0) return 0;

    const aircraftId = route.aircraftId || route.aircraftModel;
    const aircraft = aircraftDatabase.find(
      a => a.id === aircraftId || a.model === aircraftId || a.model === route.aircraftModel
    );
    if (!aircraft) return 0;

    const fuelConsumptionPer100km = aircraft.fuelConsumption * 100;
    const fuelResult = calculateFuelSavings(
      route.distance,
      fuelConsumptionPer100km,
      marketPrice,
      avgPurchasePrice,
      reserveGallons
    );

    return fuelResult.savings;
  };

  // Compute bonus-adjusted profit for a route
  const getAdjustedProfit = (route: RouteData) => {
    const bonuses = getRouteHubBonuses(route.from);
    const allianceBonus = getAllianceBonuses(route.from, route.to, gameState.airline.iata);

    const hasHubBonus = bonuses.loadFactorBonus || bonuses.maintenanceDiscount || bonuses.crewCostDiscount || bonuses.cargoCapacityBonus;
    const hasAllianceBonus = allianceBonus.totalBonusPct > 0;

    if (!hasHubBonus && !hasAllianceBonus) {
      const fuelSavings = getRouteFuelSavings(route);
      return {
        adjustedProfit: route.dailyProfit,
        finalProfit: route.dailyProfit + fuelSavings,
        fuelSavings,
        bonusAmount: 0,
        bonuses,
        allianceBonus,
      };
    }

    // Hub infrastructure bonuses
    let hubAdjustedProfit = route.dailyProfit;
    if (hasHubBonus) {
      const revenueMultiplier = route.routeType === 'cargo'
        ? 1 + bonuses.cargoCapacityBonus / 100
        : 1 + bonuses.loadFactorBonus / 200;
      const costReduction = (bonuses.maintenanceDiscount + bonuses.crewCostDiscount) / 100;
      const costPart = route.dailyProfit * 0.4;
      const revenuePart = route.dailyProfit * 0.6;
      hubAdjustedProfit = Math.round(revenuePart * revenueMultiplier + costPart * (1 + costReduction));
    }

    // Alliance bonuses — apply on top of hub-adjusted profit
    const allianceMultiplier = 1 + allianceBonus.totalBonusPct / 100;
    const adjustedProfit = Math.round(hubAdjustedProfit * allianceMultiplier);

    const fuelSavings = getRouteFuelSavings(route);

    return {
      adjustedProfit,
      finalProfit: adjustedProfit + fuelSavings,
      fuelSavings,
      bonusAmount: adjustedProfit - route.dailyProfit,
      bonuses,
      allianceBonus,
    };
  };

  const totalBaseProfit = routes.reduce((sum, r) => sum + r.dailyProfit, 0);
  const totalHubAllianceAdjustedProfit = routes.reduce((sum, r) => sum + getAdjustedProfit(r).adjustedProfit, 0);
  const totalFuelSavings = routes.reduce((sum, r) => sum + getAdjustedProfit(r).fuelSavings, 0);
  const totalAdjustedProfit = totalHubAllianceAdjustedProfit + totalFuelSavings;
  const totalBonusAmount = totalHubAllianceAdjustedProfit - totalBaseProfit;

  const routeFuelSummary = useMemo(() => {
    const marketPrice = gameState.fuelPrice?.currentPrice || 0;
    const avgPurchasePrice = gameState.fuelReserves?.avgPurchasePrice || 0;
    let remainingReserveGallons = gameState.fuelReserves?.currentGallons || 0;

    if (marketPrice <= 0) {
      return {
        totalGallons: 0,
        totalMarketCost: 0,
        totalOwnFuelCost: 0,
        totalSavings: 0,
      };
    }

    return routes
      .filter(route => route.status === 'active')
      .reduce(
        (acc, route) => {
          const aircraftId = route.aircraftId || route.aircraftModel;
          const aircraft = aircraftDatabase.find(
            a => a.id === aircraftId || a.model === aircraftId || a.model === route.aircraftModel
          );

          if (!aircraft) return acc;

          const fuelConsumptionPer100km = aircraft.fuelConsumption * 100;
          const fuelResult = calculateFuelSavings(
            route.distance,
            fuelConsumptionPer100km,
            marketPrice,
            avgPurchasePrice,
            remainingReserveGallons
          );

          remainingReserveGallons = Math.max(0, remainingReserveGallons - fuelResult.gallonsNeeded);

          return {
            totalGallons: acc.totalGallons + fuelResult.gallonsNeeded,
            totalMarketCost: acc.totalMarketCost + fuelResult.marketCost,
            totalOwnFuelCost: acc.totalOwnFuelCost + fuelResult.ownFuelCost,
            totalSavings: acc.totalSavings + fuelResult.savings,
          };
        },
        {
          totalGallons: 0,
          totalMarketCost: 0,
          totalOwnFuelCost: 0,
          totalSavings: 0,
        }
      );
  }, [routes, gameState.fuelPrice?.currentPrice, gameState.fuelReserves?.avgPurchasePrice, gameState.fuelReserves?.currentGallons]);

  const handleCreateRoute = (from: string, to: string, routeType?: 'passenger' | 'cargo') => {
    // TODO: Add proper route creation logic
    toast.success(`${routeType === 'cargo' ? 'Cargo' : 'Passenger'} Route created: ${from} → ${to}`);
    // You can add the route to the state here
  };

  const handleSort = (option: SortOption) => {
    if (sortBy === option) {
      // Toggle direction if clicking the same option
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      // Set new sort option with default direction
      setSortBy(option);
      setSortDirection(option === 'profit' || option === 'distance' ? 'desc' : 'asc');
    }
  };

  // Filter routes by search query
  const filteredRoutes = routes.filter((route) => {
    if (!searchQuery.trim()) return true;
    
    const query = searchQuery.toLowerCase();
    const fromAirport = getAirportInfo(route.from);
    const toAirport = getAirportInfo(route.to);
    
    return (
      route.from.toLowerCase().includes(query) ||
      route.to.toLowerCase().includes(query) ||
      fromAirport?.city.toLowerCase().includes(query) ||
      toAirport?.city.toLowerCase().includes(query) ||
      fromAirport?.name.toLowerCase().includes(query) ||
      toAirport?.name.toLowerCase().includes(query)
    );
  });

  const sortedRoutes = [...filteredRoutes].sort((a, b) => {
    let compareValue = 0;
    
    switch (sortBy) {
      case 'aircraft':
        compareValue = a.aircraftModel.localeCompare(b.aircraftModel);
        break;
      case 'profit':
        compareValue = getAdjustedProfit(a).finalProfit - getAdjustedProfit(b).finalProfit;
        break;
      case 'city':
        compareValue = a.from.localeCompare(b.from);
        break;
      case 'distance':
        compareValue = a.distance - b.distance;
        break;
    }
    
    return sortDirection === 'asc' ? compareValue : -compareValue;
  });

  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      {/* Header с градиентным фоном */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-cyan-500/10 via-purple-500/10 to-pink-500/10 border border-cyan-500/20 p-8">
        {/* Анимированный фон */}
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 via-purple-500/5 to-pink-500/5 animate-pulse" />
        
        <div className="relative flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Flight Routes
            </h1>
            <p className="text-gray-300 mt-2">Manage your route network and optimize profitability</p>
          </div>
          <Button 
            className="bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-700 hover:to-purple-700 shadow-lg shadow-cyan-500/20" 
            onClick={() => navigate('/route-creator')}
          >
            <Plus className="w-4 h-4 mr-2" />
            New Route
          </Button>
        </div>
      </div>

      {/* Route Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <Card className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border-cyan-500/20 p-4 hover:from-cyan-500/20 hover:to-blue-500/20 transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-cyan-300">Active Routes</p>
              <p className="text-2xl font-bold text-white mt-1">{routes.length}</p>
            </div>
            <div className="bg-cyan-500/20 p-3 rounded-xl">
              <MapPin className="w-8 h-8 text-cyan-400" />
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500/10 to-indigo-500/10 border-blue-500/20 p-4 hover:from-blue-500/20 hover:to-indigo-500/20 transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-300">Total Distance</p>
              <p className="text-2xl font-bold text-white mt-1">
                {routes.reduce((sum, r) => sum + r.distance, 0).toLocaleString()} km
              </p>
            </div>
            <div className="bg-blue-500/20 p-3 rounded-xl">
              <Plane className="w-8 h-8 text-blue-400" />
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/20 p-4 hover:from-green-500/20 hover:to-emerald-500/20 transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-300">Daily Profit</p>
              <p className="text-2xl font-bold text-white mt-1">
                ${totalAdjustedProfit.toLocaleString()}
              </p>
              {totalBonusAmount > 0 && (() => {
                // Split bonus into hub vs alliance portions
                const totalAllianceBonus = routes.reduce((sum, r) => {
                  const result = getAdjustedProfit(r);
                  return sum + Math.round(r.dailyProfit * result.allianceBonus.totalBonusPct / 100);
                }, 0);
                const hubBonus = totalBonusAmount - totalAllianceBonus;
                return (
                  <div className="mt-0.5 space-y-0.5">
                    {hubBonus > 0 && (
                      <p className="text-[11px] text-emerald-400 flex items-center gap-1">
                        <Zap className="w-3 h-3" />
                        +${hubBonus.toLocaleString()} from hubs
                      </p>
                    )}
                    {totalAllianceBonus > 0 && (
                      <p className="text-[11px] text-amber-400 flex items-center gap-1">
                        <Handshake className="w-3 h-3" />
                        +${totalAllianceBonus.toLocaleString()} alliance
                      </p>
                    )}
                    {totalFuelSavings > 0 && (
                      <p className="text-[11px] text-cyan-400 flex items-center gap-1">
                        <Fuel className="w-3 h-3" />
                        +${totalFuelSavings.toLocaleString(undefined, { maximumFractionDigits: 0 })} fuel savings
                      </p>
                    )}
                  </div>
                );
              })()}
            </div>
            <div className="bg-green-500/20 p-3 rounded-xl">
              <DollarSign className="w-8 h-8 text-green-400" />
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 border-amber-500/20 p-4 hover:from-amber-500/20 hover:to-orange-500/20 transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-amber-300">Fuel Economics</p>
              <p className="text-2xl font-bold text-white mt-1">
                {routeFuelSummary.totalGallons.toLocaleString(undefined, { maximumFractionDigits: 0 })} gal
              </p>
              <p className="text-[11px] text-amber-200 mt-0.5">
                Cost: ${routeFuelSummary.totalOwnFuelCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}/day
              </p>
              {routeFuelSummary.totalSavings > 0 ? (
                <p className="text-[11px] text-green-400 flex items-center gap-1 mt-0.5">
                  <TrendingUp className="w-3 h-3" />
                  Save ${routeFuelSummary.totalSavings.toLocaleString(undefined, { maximumFractionDigits: 0 })} vs market
                </p>
              ) : (
                <p className="text-[11px] text-gray-400 mt-0.5">
                  Market baseline: ${routeFuelSummary.totalMarketCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </p>
              )}
            </div>
            <div className="bg-amber-500/20 p-3 rounded-xl">
              <Fuel className="w-8 h-8 text-amber-400" />
            </div>
          </div>
        </Card>

        <Card 
          className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/20 p-4 hover:from-purple-500/20 hover:to-pink-500/20 transition-all duration-300 cursor-pointer"
          onClick={() => {
            const mainCode = gameState.airline.hubAirport || 'JFK';
            const mainAirport = airports.find(a => a.code === mainCode);
            if (mainAirport) {
              setSelectedAirport(mainAirport);
              setShowAirportModal(true);
            }
          }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-purple-300">Main Hub</p>
              <p className="text-2xl font-bold text-white mt-1">{gameState.airline.hubAirport || 'JFK'}</p>
              <p className="text-xs text-gray-400 mt-1">{hubs.length > 1 ? `+${hubs.length - 1} secondary` : 'Click for details'}</p>
            </div>
            <div className="bg-purple-500/20 p-3 rounded-xl">
              <Crown className="w-8 h-8 text-purple-400" />
            </div>
          </div>
        </Card>
      </div>

      {/* Hub Network Section */}
      <Card className="bg-[#0f1420] border-[#1a1f2e] overflow-hidden">
        <button
          onClick={() => setHubPanelOpen(!hubPanelOpen)}
          className="w-full px-5 py-4 flex items-center justify-between hover:bg-[#141927]/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-purple-500/20 to-cyan-500/20 border border-purple-500/30 flex items-center justify-center">
              <Network className="w-5 h-5 text-purple-400" />
            </div>
            <div className="text-left">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-white">Hub Network</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-400 border border-purple-500/30 font-bold">
                  {hubs.length} hub{hubs.length !== 1 ? 's' : ''}
                </span>
                {hubs.reduce((s, h) => s + h.facilities.length, 0) > 0 && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 font-bold">
                    {hubs.reduce((s, h) => s + h.facilities.length, 0)} facilities
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                {hubs.map(h => h.airportCode).join(' · ')}
                {(() => {
                  const allBonuses = hubs.map(h => getHubBonuses(h));
                  const maxLoad = Math.max(...allBonuses.map(b => b.loadFactorBonus));
                  const maxMaint = Math.max(...allBonuses.map(b => b.maintenanceDiscount));
                  const maxCrew = Math.max(...allBonuses.map(b => b.crewCostDiscount));
                  const maxCargo = Math.max(...allBonuses.map(b => b.cargoCapacityBonus));
                  const active = [
                    maxLoad > 0 && `+${maxLoad}% load`,
                    maxMaint > 0 && `-${maxMaint}% maint`,
                    maxCrew > 0 && `-${maxCrew}% crew`,
                    maxCargo > 0 && `+${maxCargo}% cargo`,
                  ].filter(Boolean);
                  return active.length > 0 ? ` · ${active.join(' · ')}` : '';
                })()}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {hubs.reduce((s, h) => s + getHubMonthlyTotal(h), 0) > 0 && (
              <span className="text-xs text-red-400 font-medium">
                ${hubs.reduce((s, h) => s + getHubMonthlyTotal(h), 0).toLocaleString()}/mo
              </span>
            )}
            <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${hubPanelOpen ? 'rotate-180' : ''}`} />
          </div>
        </button>

        {hubPanelOpen && (
          <div className="border-t border-[#1a1f2e] p-4 space-y-3">
            {/* Tip */}
            <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-cyan-500/5 border border-cyan-500/10">
              <Info className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0 mt-0.5" />
              <p className="text-[11px] text-gray-400">
                Open new hubs from the <span className="text-cyan-400 cursor-pointer hover:underline" onClick={() => navigate('/live-world-map')}>Live World Map</span> to originate flights from other airports. Build infrastructure for bonuses.
              </p>
            </div>

            {/* Hub rows */}
            {hubs.map((hub) => {
              const isExpanded = expandedHub === hub.id;
              const monthlyTotal = getHubMonthlyTotal(hub);

              return (
                <div key={hub.id} className={`rounded-xl border overflow-hidden ${hub.isMainHub ? 'border-purple-500/20 ring-1 ring-purple-500/10' : 'border-[#1e2538]'}`}>
                  {/* Hub row header */}
                  <button
                    onClick={() => setExpandedHub(isExpanded ? null : hub.id)}
                    className="w-full px-4 py-3 flex items-center justify-between gap-3 bg-[#0c1018] hover:bg-[#111827] transition-colors text-left"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        hub.isMainHub ? 'bg-gradient-to-br from-purple-500/25 to-cyan-500/25 border border-purple-500/30' : 'bg-cyan-500/15 border border-cyan-500/20'
                      }`}>
                        {hub.isMainHub ? <Crown className="w-4 h-4 text-purple-400" /> : <Building2 className="w-4 h-4 text-cyan-400" />}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-white">{hub.airportCode}</span>
                          {hub.isMainHub && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-purple-500/20 text-purple-400 border border-purple-500/30 uppercase tracking-wider font-bold">Main</span>
                          )}
                          {hub.facilities.length > 0 && (
                            <div className="flex gap-0.5">
                              {hub.facilities.map(f => (
                                <span key={f.type} className="text-[10px]" title={`${HUB_FACILITY_CONFIGS[f.type].name} Lv.${f.level}`}>
                                  {HUB_FACILITY_CONFIGS[f.type].icon}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <p className="text-[11px] text-gray-500 truncate">{hub.city}, {hub.country}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className="text-xs text-gray-500">{hub.facilities.length}/5</span>
                      {monthlyTotal > 0 && (
                        <span className="text-[11px] text-red-400">${monthlyTotal.toLocaleString()}/mo</span>
                      )}
                      <ChevronRight className={`w-4 h-4 text-gray-600 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                    </div>
                  </button>

                  {/* Expanded: Facilities */}
                  {isExpanded && (
                    <div className="border-t border-[#1a1f2e] bg-[#0a0d14]">
                      <div className="p-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                        {ALL_FACILITIES.map((facilityType) => {
                          const config = HUB_FACILITY_CONFIGS[facilityType];
                          const existing = hub.facilities.find(f => f.type === facilityType);
                          const currentLevel = existing?.level || 0;
                          const isMaxed = currentLevel >= config.maxLevel;
                          const nextLevel = currentLevel + 1;
                          const nextCost = !isMaxed ? config.levels[nextLevel - 1]?.cost : 0;
                          const color = getFacilityColor(facilityType);
                          const canAfford = gameState.cash >= nextCost;

                          return (
                            <div key={facilityType} className={`rounded-lg border p-3 transition-all ${currentLevel > 0 ? `${color.bg} ${color.border}` : 'bg-[#111827] border-[#1e2538]'}`}>
                              <div className="flex items-center gap-2 mb-2">
                                <span className={currentLevel > 0 ? color.text : 'text-gray-500'}>{getFacilityIcon(facilityType)}</span>
                                <div className="min-w-0">
                                  <span className={`text-[11px] font-bold block truncate ${currentLevel > 0 ? color.text : 'text-gray-400'}`}>{config.name}</span>
                                  {currentLevel > 0 && (
                                    <span className={`text-[9px] ${color.text}`}>Lv.{currentLevel}</span>
                                  )}
                                </div>
                              </div>

                              {/* Level dots */}
                              <div className="flex gap-0.5 mb-2">
                                {Array.from({ length: config.maxLevel }).map((_, i) => (
                                  <div key={i} className="h-1 flex-1 rounded-full" style={{ backgroundColor: i < currentLevel ? color.accent : '#1a1f2e' }} />
                                ))}
                              </div>

                              {currentLevel > 0 && (
                                <p className={`text-[10px] ${color.text} mb-2`}>{config.levels[currentLevel - 1].bonus}</p>
                              )}

                              {!isMaxed ? (
                                <button
                                  onClick={(e) => { e.stopPropagation(); handleBuildFacility(hub.id, facilityType); }}
                                  disabled={!canAfford}
                                  className={`w-full text-[10px] font-medium py-1.5 rounded-md transition-all ${
                                    canAfford
                                      ? `${color.bg} ${color.text} hover:opacity-80 border ${color.border}`
                                      : 'bg-[#1a1f2e] text-gray-600 cursor-not-allowed'
                                  }`}
                                >
                                  {currentLevel === 0 ? `Build $${(nextCost / 1000).toFixed(0)}K` : `Lv.${nextLevel} $${(nextCost / 1000).toFixed(0)}K`}
                                </button>
                              ) : (
                                <div className="text-[10px] text-green-400 text-center py-1.5 bg-green-500/10 rounded-md border border-green-500/20 flex items-center justify-center gap-1">
                                  <Check className="w-3 h-3" /> Max
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Close hub */}
                      {!hub.isMainHub && (
                        <div className="px-3 pb-3">
                          {closeTarget === hub.id ? (
                            <div className="flex items-center justify-between p-2 rounded-lg bg-red-500/5 border border-red-500/20">
                              <div className="flex items-center gap-2">
                                <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                                <span className="text-[11px] text-red-400">Close hub? Refund: <span className="text-green-400">${Math.floor(hub.totalInvested * 0.3).toLocaleString()}</span></span>
                              </div>
                              <div className="flex gap-2">
                                <button onClick={() => setCloseTarget(null)} className="text-[11px] text-gray-400 hover:text-white px-2 py-1">Cancel</button>
                                <button onClick={() => handleCloseHub(hub.id)} className="text-[11px] bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded">Close</button>
                              </div>
                            </div>
                          ) : (
                            <button onClick={() => setCloseTarget(hub.id)} className="flex items-center gap-1.5 text-[11px] text-gray-600 hover:text-red-400 transition-colors">
                              <Trash2 className="w-3 h-3" /> Close hub
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Active Routes */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-bold text-white">Active Routes</h3>
            <RoutesHelp />
          </div>
          
          <div className="flex items-center gap-4">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by city or airport code"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-[#0f1420] border border-[#1a1f2e] rounded-lg pl-10 pr-10 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 w-72"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Sort Controls */}
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-400">Sort by:</span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleSort('aircraft')}
                  className={`${
                    sortBy === 'aircraft' 
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400' 
                      : 'border-[#1a1f2e] text-gray-400 hover:text-white'
                  }`}
                >
                  <Plane className="w-4 h-4 mr-1.5" />
                  Aircraft
                  {sortBy === 'aircraft' && (
                    sortDirection === 'asc' ? <ArrowUp className="w-3 h-3 ml-1.5" /> : <ArrowDown className="w-3 h-3 ml-1.5" />
                  )}
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleSort('profit')}
                  className={`${
                    sortBy === 'profit' 
                      ? 'bg-green-500/20 border-green-500 text-green-400' 
                      : 'border-[#1a1f2e] text-gray-400 hover:text-white'
                  }`}
                >
                  <DollarSign className="w-4 h-4 mr-1.5" />
                  Profit
                  {sortBy === 'profit' && (
                    sortDirection === 'asc' ? <ArrowUp className="w-3 h-3 ml-1.5" /> : <ArrowDown className="w-3 h-3 ml-1.5" />
                  )}
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleSort('city')}
                  className={`${
                    sortBy === 'city' 
                      ? 'bg-purple-500/20 border-purple-500 text-purple-400' 
                      : 'border-[#1a1f2e] text-gray-400 hover:text-white'
                  }`}
                >
                  <MapPin className="w-4 h-4 mr-1.5" />
                  City
                  {sortBy === 'city' && (
                    sortDirection === 'asc' ? <ArrowUp className="w-3 h-3 ml-1.5" /> : <ArrowDown className="w-3 h-3 ml-1.5" />
                  )}
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleSort('distance')}
                  className={`${
                    sortBy === 'distance' 
                      ? 'bg-blue-500/20 border-blue-500 text-blue-400' 
                      : 'border-[#1a1f2e] text-gray-400 hover:text-white'
                  }`}
                >
                  <TrendingUp className="w-4 h-4 mr-1.5" />
                  Distance
                  {sortBy === 'distance' && (
                    sortDirection === 'asc' ? <ArrowUp className="w-3 h-3 ml-1.5" /> : <ArrowDown className="w-3 h-3 ml-1.5" />
                  )}
                </Button>
              </div>
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setViewMode('grid')}
                className={`${
                  viewMode === 'grid' 
                    ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400' 
                    : 'border-[#1a1f2e] text-gray-400 hover:text-white'
                }`}
              >
                <Grid className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setViewMode('list')}
                className={`${
                  viewMode === 'list' 
                    ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400' 
                    : 'border-[#1a1f2e] text-gray-400 hover:text-white'
                }`}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
        
        {/* Search Results Info */}
        {searchQuery && (
          <div className="mb-4 px-4 py-2 bg-cyan-500/10 border border-cyan-500/20 rounded-lg flex items-center justify-between">
            <p className="text-sm text-cyan-300">
              Found <span className="font-bold">{sortedRoutes.length}</span> route{sortedRoutes.length !== 1 ? 's' : ''} matching "{searchQuery}"
            </p>
            <button
              onClick={() => setSearchQuery('')}
              className="text-sm text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              Clear search
            </button>
          </div>
        )}
        
        {/* View Mode: Grid (Красивые карточки) */}
        {viewMode === 'grid' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {sortedRoutes.map((route) => {
              const fromAirport = getAirportInfo(route.from);
              const toAirport = getAirportInfo(route.to);
              
              if (!fromAirport || !toAirport) return null;

              const { allianceBonus, finalProfit } = getAdjustedProfit(route);
              
              return (
                <RouteCard
                  key={route.id}
                  route={{ ...route, dailyProfit: Math.round(finalProfit) }}
                  fromAirport={fromAirport}
                  toAirport={toAirport}
                  allianceBonus={allianceBonus.totalBonusPct > 0 ? allianceBonus : undefined}
                  onViewDetails={() => {
                    setSelectedRoute(route);
                    setShowRouteDetailsModal(true);
                  }}
                  onOptimize={() => {
                    toast.success(`Route ${route.id} optimized!`);
                  }}
                />
              );
            })}
          </div>
        )}

        {/* View Mode: List (Компактный список) */}
        {viewMode === 'list' && (
          <div className="space-y-3">
            {sortedRoutes.map((route) => {
              const fromAirport = getAirportInfo(route.from);
              const toAirport = getAirportInfo(route.to);
              
              if (!fromAirport || !toAirport) return null;

              const { allianceBonus, finalProfit } = getAdjustedProfit(route);
              
              return (
                <RouteListItem
                  key={route.id}
                  route={{ ...route, dailyProfit: Math.round(finalProfit) }}
                  fromAirport={fromAirport}
                  toAirport={toAirport}
                  allianceBonus={allianceBonus.totalBonusPct > 0 ? allianceBonus : undefined}
                  onViewDetails={() => {
                    setSelectedRoute(route);
                    setShowRouteDetailsModal(true);
                  }}
                  onOptimize={() => {
                    toast.success(`Route ${route.id} optimized!`);
                  }}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Route Suggestions */}
      <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-white">AI Route Optimizer</h3>
            <p className="text-sm text-gray-400">Get personalized route recommendations</p>
          </div>
          <Button className="bg-purple-600 hover:bg-purple-700">
            Optimize Routes
          </Button>
        </div>
        <div className="bg-purple-500/10 rounded-lg p-4 border border-purple-500/20">
          <p className="text-sm text-purple-300">
            Based on your current fleet and market analysis, we recommend expanding to Asian markets. 
            Routes to Tokyo and Singapore could increase your revenue by up to 30%.
          </p>
        </div>
      </Card>

      {/* DEMO: Test Schedule Modal */}
      <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-white">🚀 Demo: Schedule Builder</h3>
            <p className="text-sm text-gray-400">Test the new route scheduling system (Visual Timeline)</p>
          </div>
          <Button 
            className="bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-700 hover:to-purple-700"
            onClick={() => {
              // Открываем Schedule Builder как отдельную страницу
              navigate('/flight-schedule-builder', {
                state: {
                  aircraft: mockAircraft[0],
                  route: {
                    from: 'UUDD',
                    to: 'ULLI',
                    distance: 635,
                    flightTime: 90,
                  }
                }
              });
            }}
          >
            Open Visual Scheduler
          </Button>
        </div>
      </Card>

      {/* New Route Modal */}
      <NewRouteModal
        open={showNewRouteModal}
        onOpenChange={setShowNewRouteModal}
        onCreateRoute={handleCreateRoute}
      />

      {/* Route Details Modal */}
      <RouteDetailsModal
        open={showRouteDetailsModal}
        onClose={() => setShowRouteDetailsModal(false)}
        route={selectedRoute}
        onEdit={(id) => {
          toast.info(`Editing route ${id}`);
          setShowRouteDetailsModal(false);
        }}
        onOptimize={(id) => {
          toast.success(`Route ${id} optimized!`);
        }}
        onDelete={(id) => {
          toast.success(`Route ${id} deleted!`);
          setShowRouteDetailsModal(false);
        }}
      />
      
      {/* Airport Details Modal */}
      <AirportOverlay
        open={showAirportModal}
        onOpenChange={setShowAirportModal}
        airport={selectedAirport}
        playerRoutes={selectedAirport ? routes.filter(r => r.from === selectedAirport.code || r.to === selectedAirport.code).length : 0}
      />
      
      {/* Route Schedule Modal */}
      <RouteScheduleModal
        isOpen={showScheduleModal}
        onClose={() => setShowScheduleModal(false)}
        route={scheduleRoute}
        availableAircraft={mockAircraft}
        onSave={(schedule) => {
          console.log('Schedule created:', schedule);
          toast.success('Flight schedule created!');
          setShowScheduleModal(false);
        }}
      />
    </div>
  );
}