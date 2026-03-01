import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import {
  ArrowLeft,
  MapPin,
  Plane,
  DollarSign,
  Calendar,
  CheckCircle,
  ChevronRight,
  Search,
  Package,
} from 'lucide-react';
import { toast } from 'sonner';
import { CargoPricingStep } from '../components/CargoPricingStep';

// Детальный расчет стоимости полета
interface FlightCostBreakdown {
  fuelCost: number;
  crewCost: number;
  airportFees: number;
  maintenanceCost: number;
  overhead: number;
  totalCost: number;
  costPerSeat: number;
}

const calculateFlightCost = (
  distance: number,
  aircraft: {
    fuelConsumption: number;
    seats: number | { economy: number; business: number; first: number; premiumEconomy: number };
    category: string;
  }
): FlightCostBreakdown => {
  // Вычисляем общее количество мест если seats это объект
  const totalSeats = typeof aircraft.seats === 'number' 
    ? aircraft.seats 
    : aircraft.seats.economy + aircraft.seats.business + aircraft.seats.first + aircraft.seats.premiumEconomy;

  // 1. Топливо (уже в $/км)
  const fuelCost = distance * aircraft.fuelConsumption;

  // 2. Зарплата экипажа (зависит от типа самолета и длины рейса)
  const flightHours = distance / 800; // средняя скорость 800 км/ч
  let crewSize = 2; // пилоты
  let hourlyRate = 150; // средняя ставка

  if (aircraft.category === 'wide-body' || aircraft.category === 'long-haul') {
    crewSize = 3; // добавляем второго пилота/инженера
    hourlyRate = 180;
  }

  // Бортпроводники: 1 на 50 пассажиров
  const cabinCrew = Math.ceil(totalSeats / 50);
  const cabinCrewRate = 35; // $/час

  const crewCost = 
    (crewSize * hourlyRate * flightHours) + 
    (cabinCrew * cabinCrewRate * flightHours);

  // 3. Аэропортовые сборы (зависят от дистанции и размера самолета)
  const landingFee = aircraft.category === 'wide-body' || aircraft.category === 'long-haul' 
    ? 2500 
    : 1500;
  const navigationFee = distance * 0.15; // навигационные сборы
  const groundHandling = totalSeats * 3; // наземное обслуживание
  const airportFees = (landingFee + navigationFee + groundHandling) * 2; // туда и обратно

  // 4. Обслуживание (износ самолета)
  const maintenanceCost = distance * 0.8; // примерная стоимость обслуживания на км

  // 5. Накладные расходы (страховка, администрация, и т.д.)
  const overhead = (fuelCost + crewCost + airportFees + maintenanceCost) * 0.15; // 15%

  const totalCost = fuelCost + crewCost + airportFees + maintenanceCost + overhead;
  const costPerSeat = totalCost / totalSeats;

  return {
    fuelCost,
    crewCost,
    airportFees,
    maintenanceCost,
    overhead,
    totalCost,
    costPerSeat,
  };
};

// Расчет рекомендованных цен на основе реальных расходов
const calculateRecommendedPrices = (
  distance: number,
  aircraft?: {
    fuelConsumption: number;
    seats: number | { economy: number; business: number; first: number; premiumEconomy: number };
    category: string;
    seatConfiguration?: {
      firstClass: number;
      business: number;
      premiumEconomy: number;
      economy: number;
    };
    aircraftType?: 'passenger' | 'cargo' | 'combi';
    cargoCapability?: {
      maxWeight: number;
      maxVolume: number;
    };
  },
  loadFactor: number = 0.85 // средняя загру��ка 85%
) => {
  // Если cargo самолёт, возвращаем нули для passenger цен
  if (aircraft?.aircraftType === 'cargo') {
    return {
      economy: 0,
      premiumEconomy: 0,
      business: 0,
      first: 0,
      costBreakdown: {
        fuelCost: 0,
        crewCost: 0,
        airportFees: 0,
        maintenanceCost: 0,
        overhead: 0,
        totalCost: 0,
        costPerSeat: 0,
      },
      breakeven: {
        economy: 0,
      },
    };
  }

  // Если самолет не выбран, используем средние ��начения
  const defaultAircraft = {
    fuelConsumption: 4.5,
    seats: 180,
    category: 'narrow-body' as const,
  };

  const selectedAircraft = aircraft || defaultAircraft;
  
  // Рассчитываем полную стоимость рейса
  const costBreakdown = calculateFlightCost(distance, selectedAircraft);

  // Вычисляем общее количество мест если seats это объект
  const totalSeats = typeof selectedAircraft.seats === 'number'
    ? selectedAircraft.seats
    : selectedAircraft.seats.economy + selectedAircraft.seats.business + selectedAircraft.seats.first + selectedAircraft.seats.premiumEconomy;

  // Распределение мест по классам (если нет конфигурации, используем стандарт)
  const seatConfig = aircraft?.seatConfiguration || {
    economy: Math.floor(totalSeats * 0.85),
    premiumEconomy: Math.floor(totalSeats * 0.08),
    business: Math.floor(totalSeats * 0.05),
    firstClass: Math.floor(totalSeats * 0.02),
  };

  // Прогнозируемое количество проданных билето�� с учетом loadFactor
  const soldSeats = {
    economy: Math.floor(seatConfig.economy * loadFactor),
    premiumEconomy: Math.floor(seatConfig.premiumEconomy * loadFactor),
    business: Math.floor(seatConfig.business * loadFactor),
    firstClass: Math.floor(seatConfig.firstClass * loadFactor),
  };

  const totalSoldSeats = Object.values(soldSeats).reduce((a, b) => a + b, 0);

  // Целевая прибыль: 25% от расходов
  const targetRevenue = costBreakdown.totalCost * 1.25;

  // Базовая цена Economy (цена безубыточности + маржа)
  // Распределяем доход по классам с разными коэффициентами
  const revenueDistribution = {
    economy: 1.0,      // базовый коэффициент
    premiumEconomy: 1.8,
    business: 3.5,
    firstClass: 6.0,
  };

  // Общий "вес" всех проданных мест
  const totalWeight = 
    soldSeats.economy * revenueDistribution.economy +
    soldSeats.premiumEconomy * revenueDistribution.premiumEconomy +
    soldSeats.business * revenueDistribution.business +
    soldSeats.firstClass * revenueDistribution.firstClass;

  // Базовая единица дохода
  const baseRevenueUnit = targetRevenue / totalWeight;

  // Рассчитываем цены
  const economy = Math.round(baseRevenueUnit * revenueDistribution.economy);
  const premiumEconomy = Math.round(baseRevenueUnit * revenueDistribution.premiumEconomy);
  const business = Math.round(baseRevenueUnit * revenueDistribution.business);
  const first = Math.round(baseRevenueUnit * revenueDistribution.firstClass);

  return {
    economy,
    premiumEconomy,
    business,
    first,
    costBreakdown, // возвращаем детализацию расходов
    breakeven: {
      economy: Math.round(costBreakdown.costPerSeat),
      premiumEconomy: Math.round(costBreakdown.costPerSeat * 1.5),
      business: Math.round(costBreakdown.costPerSeat * 2.5),
      first: Math.round(costBreakdown.costPerSeat * 4.0),
    },
  };
};

// Mock данные
const mockAirports = [
  { code: 'UUDD', name: 'Domodedovo', city: 'Moscow', country: 'Russia' },
  { code: 'UUEE', name: 'Sheremetyevo', city: 'Moscow', country: 'Russia' },
  { code: 'ULLI', name: 'Pulkovo', city: 'St. Petersburg', country: 'Russia' },
  { code: 'UMKK', name: 'Khrabrovo', city: 'Kaliningrad', country: 'Russia' },
  { code: 'UNNT', name: 'Tolmachevo', city: 'Novosibirsk', country: 'Russia' },
  { code: 'USSS', name: 'Koltsovo', city: 'Yekaterinburg', country: 'Russia' },
  { code: 'URSS', name: 'Adler-Sochi', city: 'Sochi', country: 'Russia' },
  { code: 'EDDF', name: 'Frankfurt Airport', city: 'Frankfurt', country: 'Germany' },
  { code: 'EGLL', name: 'Heathrow', city: 'London', country: 'United Kingdom' },
  { code: 'KJFK', name: 'JFK International', city: 'New York', country: 'USA' },
];

// Хабы игрока (аэропорты где есть база операций)
const mockPlayerHubs = ['UUDD', 'UUEE']; // Moscow Domodedovo & Sheremetyevo

const mockAircraft = [
  {
    id: '1',
    registration: 'VQ-BEL',
    manufacturer: 'Boeing',
    model: '737-800',
    range: 5765,
    seats: { economy: 160, business: 12, first: 0, premiumEconomy: 0 },
    fuelConsumption: 4.5,
    category: 'narrow-body' as const,
    seatConfiguration: {
      economy: 160,
      premiumEconomy: 0,
      business: 12,
      firstClass: 0,
    },
  },
  {
    id: '2',
    registration: 'VQ-BFM',
    manufacturer: 'Airbus',
    model: 'A320neo',
    range: 6300,
    seats: { economy: 150, business: 12, first: 0, premiumEconomy: 0 },
    fuelConsumption: 4.5,
    category: 'narrow-body' as const,
    seatConfiguration: {
      economy: 150,
      premiumEconomy: 0,
      business: 12,
      firstClass: 0,
    },
  },
  {
    id: '3',
    registration: 'VQ-BKL',
    manufacturer: 'Boeing',
    model: '777-300ER',
    range: 13649,
    seats: { economy: 268, business: 42, first: 8, premiumEconomy: 24 },
    fuelConsumption: 4.5,
    category: 'wide-body' as const,
    seatConfiguration: {
      economy: 268,
      premiumEconomy: 24,
      business: 42,
      firstClass: 8,
    },
  },
  {
    id: 'cargo-1',
    registration: 'VQ-BFE',
    manufacturer: 'Boeing',
    model: '747-8F',
    range: 8130,
    seats: 0,
    fuelConsumption: 6.5,
    category: 'cargo' as const,
    aircraftType: 'cargo' as const,
    cargoCapability: {
      maxWeight: 140, // tons
      maxVolume: 858, // cubic meters
    },
  },
  {
    id: 'cargo-2',
    registration: 'VQ-BCG',
    manufacturer: 'Boeing',
    model: '777F',
    range: 9200,
    seats: 0,
    fuelConsumption: 5.8,
    category: 'cargo' as const,
    aircraftType: 'cargo' as const,
    cargoCapability: {
      maxWeight: 103, // tons
      maxVolume: 653, // cubic meters
    },
  },
];

interface RouteData {
  from: string;
  to: string;
  pricing: {
    economy: number;
    business: number;
    first: number;
    premiumEconomy: number;
  };
  cargoPricing?: {
    pricePerKg: number; // $/kg
  };
  aircraft: any;
  isRepositionFlight?: boolean; // ✈️ Перегоночный рейс без пассажиров
}

type Step = 'route' | 'pricing' | 'aircraft' | 'schedule';

export function RouteCreator() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState<Step>('route');
  const [routeData, setRouteData] = useState<Partial<RouteData>>({
    pricing: {
      economy: 0,
      business: 0,
      first: 0,
      premiumEconomy: 0,
    },
  });

  const [fromSearch, setFromSearch] = useState('');
  const [toSearch, setToSearch] = useState('');
  const [selectedFrom, setSelectedFrom] = useState<typeof mockAirports[0] | null>(null);
  const [selectedTo, setSelectedTo] = useState<typeof mockAirports[0] | null>(null);

  // Фильтрация аэропортов
  const filteredFromAirports = mockAirports.filter(
    (a) =>
      a.code.toLowerCase().includes(fromSearch.toLowerCase()) ||
      a.city.toLowerCase().includes(fromSearch.toLowerCase()) ||
      a.name.toLowerCase().includes(fromSearch.toLowerCase())
  )
  // Сортируем: сначала hubs, потом остальные
  .sort((a, b) => {
    const aIsHub = mockPlayerHubs.includes(a.code);
    const bIsHub = mockPlayerHubs.includes(b.code);
    if (aIsHub && !bIsHub) return -1;
    if (!aIsHub && bIsHub) return 1;
    return 0;
  });

  const filteredToAirports = mockAirports.filter(
    (a) =>
      a.code.toLowerCase().includes(toSearch.toLowerCase()) ||
      a.city.toLowerCase().includes(toSearch.toLowerCase()) ||
      a.name.toLowerCase().includes(toSearch.toLowerCase())
  );

  // Расчет расстояния (заглушка)
  const calculateDistance = (from: string, to: string) => {
    const distances: Record<string, number> = {
      // Moscow routes
      'UUDD-ULLI': 635,
      'UUDD-UMKK': 1050,
      'UUDD-UNNT': 3303,
      'UUDD-USSS': 1667,
      'UUDD-URSS': 1360,
      'UUEE-ULLI': 635,
      'UUEE-UMKK': 1050,
      'UUEE-UNNT': 3303,
      'UUEE-USSS': 1667,
      'UUEE-URSS': 1360,
      // St. Petersburg routes
      'ULLI-UMKK': 550,
      'ULLI-UNNT': 3340,
      'ULLI-USSS': 1780,
      'ULLI-URSS': 1850,
      // Kaliningrad routes
      'UMKK-UNNT': 4200,
      'UMKK-USSS': 2500,
      'UMKK-URSS': 2200,
    };
    return distances[`${from}-${to}`] || distances[`${to}-${from}`] || 1000;
  };

  const handleStepComplete = () => {
    if (currentStep === 'route') {
      if (!selectedFrom || !selectedTo) {
        toast.error('Please select both airports');
        return;
      }
      if (selectedFrom.code === selectedTo.code) {
        toast.error('Departure and arrival airports must be different');
        return;
      }
      setRouteData({ ...routeData, from: selectedFrom.code, to: selectedTo.code });
      setCurrentStep('aircraft'); // ✅ Сначала самолет!
    } else if (currentStep === 'aircraft') {
      if (!routeData.aircraft) {
        toast.error('Please select an aircraft');
        return;
      }
      // ✅ Если reposition flight - пропускаем pricing и идём в schedule
      if (routeData.isRepositionFlight) {
        setCurrentStep('schedule');
      } else {
        // ✅ Иначе переходим в pricing
        setCurrentStep('pricing');
      }
    } else if (currentStep === 'pricing') {
      // Проверка в зависимости от типа самолёта
      if (routeData.aircraft?.aircraftType === 'cargo') {
        // Cargo pricing validation
        if (!routeData.cargoPricing?.pricePerKg || routeData.cargoPricing.pricePerKg <= 0) {
          toast.error('Please set cargo price per kg');
          return;
        }
      } else {
        // Passenger pricing validation
        const { economy, business, first, premiumEconomy } = routeData.pricing!;
        if (economy === 0 && business === 0 && first === 0 && premiumEconomy === 0) {
          toast.error('Please set at least one class price');
          return;
        }
      }
      setCurrentStep('schedule');
    }
  };

  const handleAircraftSelect = (aircraft: any) => {
    const distance = calculateDistance(routeData.from!, routeData.to!);
    if (aircraft.range < distance) {
      toast.error('Aircraft range is insufficient for this route');
      return;
    }
    setRouteData({ ...routeData, aircraft });
  };

  const handleOpenScheduleBuilder = () => {
    const distance = calculateDistance(routeData.from!, routeData.to!);
    const flightTime = Math.floor(distance / 800 * 60); // примерная скорость 800 км/ч

    navigate('/flight-schedule-builder', {
      state: {
        aircraft: routeData.aircraft,
        route: {
          from: routeData.from,
          to: routeData.to,
          distance,
          flightTime,
          isRepositionFlight: routeData.isRepositionFlight, // ✈️ Передаем флаг ferry flight
        },
        pricing: routeData.pricing,
      },
    });
  };

  // Progress Steps
  const steps = [
    { id: 'route', label: 'Route', icon: MapPin },
    { id: 'aircraft', label: 'Aircraft', icon: Plane },
    { id: 'pricing', label: 'Pricing', icon: DollarSign },
    { id: 'schedule', label: 'Schedule', icon: Calendar },
  ];

  const currentStepIndex = steps.findIndex((s) => s.id === currentStep);

  return (
    <div className="min-h-screen bg-[#0a0e1a] p-6">
      {/* Header */}
      <div className="mb-6">
        <Button
          variant="ghost"
          className="mb-4 text-gray-400 hover:text-white"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-cyan-500/10 via-purple-500/10 to-pink-500/10 border border-cyan-500/20 p-6">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Create New Route
          </h1>
          <p className="text-gray-400 mt-2">
            Set up your route step by step: destination, pricing, aircraft, and schedule
          </p>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="max-w-4xl mx-auto mb-8">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isCompleted = index < currentStepIndex;
            const isCurrent = index === currentStepIndex;
            const isSkipped = routeData.isRepositionFlight && step.id === 'pricing';

            return (
              <div key={step.id} className="flex items-center flex-1">
                <div className="flex flex-col items-center flex-1">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                      isSkipped
                        ? 'bg-gray-600/20 border-2 border-gray-600/50'
                        : isCompleted
                        ? 'bg-gradient-to-r from-cyan-600 to-purple-600'
                        : isCurrent
                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 ring-4 ring-purple-500/30'
                        : 'bg-[#1a1f2e] border-2 border-[#2a2f3e]'
                    }`}
                  >
                    {isSkipped ? (
                      <span className="text-xs font-bold text-gray-500">SKIP</span>
                    ) : isCompleted ? (
                      <CheckCircle className="w-6 h-6 text-white" />
                    ) : (
                      <Icon
                        className={`w-6 h-6 ${
                          isCurrent ? 'text-white' : 'text-gray-500'
                        }`}
                      />
                    )}
                  </div>
                  <span
                    className={`text-sm mt-2 font-medium ${
                      isSkipped ? 'text-gray-600 line-through' : isCurrent ? 'text-white' : 'text-gray-500'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`h-1 flex-1 mx-2 rounded-full transition-all ${
                      isCompleted
                        ? 'bg-gradient-to-r from-cyan-600 to-purple-600'
                        : 'bg-[#1a1f2e]'
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Step Content */}
      <div className="max-w-4xl mx-auto">
        {/* Step 1: Route Selection */}
        {currentStep === 'route' && (
          <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
            <h2 className="text-xl font-bold text-white mb-6">Select Route</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* From Airport */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  From
                </label>
                
                {/* Info Box */}
                <div className="mb-3 p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                  <p className="text-xs text-blue-300 font-medium mb-1">
                    💡 Hub airports shown first
                  </p>
                  <p className="text-xs text-gray-400">
                    You can create routes from any airport, but ensure your aircraft returns to a hub via multi-leg schedules (e.g., SVO→LED→KGD→LED→SVO)
                  </p>
                </div>
                
                <div className="relative">
                  <Search className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                  <Input
                    placeholder="Search airport..."
                    value={fromSearch}
                    onChange={(e) => setFromSearch(e.target.value)}
                    className="pl-10 bg-[#0a0e1a] border-[#1a1f2e] text-white"
                  />
                </div>

                {selectedFrom ? (
                  <div className={`mt-3 p-3 border rounded-lg ${
                    mockPlayerHubs.includes(selectedFrom.code)
                      ? 'bg-cyan-500/10 border-cyan-500/30'
                      : 'bg-purple-500/10 border-purple-500/30'
                  }`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <div className="font-bold text-white text-lg">
                            {selectedFrom.code}
                          </div>
                          {mockPlayerHubs.includes(selectedFrom.code) && (
                            <span className="px-2 py-0.5 bg-cyan-500/20 border border-cyan-500/40 rounded text-xs font-bold text-cyan-300">
                              HUB
                            </span>
                          )}
                        </div>
                        <div className={`text-sm ${
                          mockPlayerHubs.includes(selectedFrom.code) ? 'text-cyan-300' : 'text-purple-300'
                        }`}>
                          {selectedFrom.name}
                        </div>
                        <div className="text-xs text-gray-400">
                          {selectedFrom.city}, {selectedFrom.country}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedFrom(null)}
                        className="text-gray-400"
                      >
                        Change
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    {filteredFromAirports.length === 0 ? (
                      <div className="mt-3 p-4 bg-orange-500/10 border border-orange-500/30 rounded-lg text-center">
                        <p className="text-sm text-orange-300">
                          No airports found
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          Try a different search term
                        </p>
                      </div>
                    ) : (
                      <div className="mt-3 space-y-2 max-h-64 overflow-y-auto">
                        {filteredFromAirports.map((airport) => {
                          const isHub = mockPlayerHubs.includes(airport.code);
                          return (
                            <button
                              key={airport.code}
                              onClick={() => {
                                setSelectedFrom(airport);
                                setFromSearch('');
                              }}
                              className={`w-full p-3 bg-[#0a0e1a] hover:bg-[#1a1f2e] border rounded-lg text-left transition-colors ${
                                isHub ? 'border-cyan-500/30' : 'border-[#1a1f2e]'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <div className="font-bold text-white">{airport.code}</div>
                                {isHub && (
                                  <span className="px-2 py-0.5 bg-cyan-500/20 border border-cyan-500/40 rounded text-xs font-bold text-cyan-300">
                                    HUB
                                  </span>
                                )}
                              </div>
                              <div className="text-sm text-gray-300">{airport.name}</div>
                              <div className="text-xs text-gray-500">
                                {airport.city}, {airport.country}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* To Airport */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  To
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                  <Input
                    placeholder="Search airport..."
                    value={toSearch}
                    onChange={(e) => setToSearch(e.target.value)}
                    className="pl-10 bg-[#0a0e1a] border-[#1a1f2e] text-white"
                  />
                </div>

                {selectedTo ? (
                  <div className="mt-3 p-3 bg-purple-500/10 border border-purple-500/30 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white text-lg">
                          {selectedTo.code}
                        </div>
                        <div className="text-sm text-purple-300">
                          {selectedTo.name}
                        </div>
                        <div className="text-xs text-gray-400">
                          {selectedTo.city}, {selectedTo.country}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedTo(null)}
                        className="text-gray-400"
                      >
                        Change
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 space-y-2 max-h-64 overflow-y-auto">
                    {filteredToAirports.map((airport) => (
                      <button
                        key={airport.code}
                        onClick={() => {
                          setSelectedTo(airport);
                          setToSearch('');
                        }}
                        className="w-full p-3 bg-[#0a0e1a] hover:bg-[#1a1f2e] border border-[#1a1f2e] rounded-lg text-left transition-colors"
                      >
                        <div className="font-bold text-white">{airport.code}</div>
                        <div className="text-sm text-gray-300">{airport.name}</div>
                        <div className="text-xs text-gray-500">
                          {airport.city}, {airport.country}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Route Summary */}
            {selectedFrom && selectedTo && (
              <div className="mt-6 space-y-4">
                <div className="p-4 bg-gradient-to-r from-cyan-500/10 to-purple-500/10 border border-cyan-500/20 rounded-lg">
                  <div className="flex items-center justify-center gap-4 text-white">
                    <div className="text-center">
                      <div className="text-2xl font-bold">{selectedFrom.code}</div>
                      <div className="text-xs text-gray-400">{selectedFrom.city}</div>
                    </div>
                    <ChevronRight className="w-6 h-6 text-cyan-400" />
                    <div className="text-center">
                      <div className="text-2xl font-bold">{selectedTo.code}</div>
                      <div className="text-xs text-gray-400">{selectedTo.city}</div>
                    </div>
                  </div>
                  <div className="text-center mt-3 text-sm text-gray-400">
                    Distance: ~{calculateDistance(selectedFrom.code, selectedTo.code)} km
                  </div>
                </div>

                {/* Reposition Flight Toggle */}
                <div className="p-4 bg-[#0a0e1a] border border-[#1a1f2e] rounded-lg">
                  <label className="flex items-start gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={routeData.isRepositionFlight || false}
                      onChange={(e) => setRouteData({
                        ...routeData,
                        isRepositionFlight: e.target.checked,
                      })}
                      className="mt-1 w-4 h-4 rounded border-gray-600 bg-[#0f1420] text-cyan-500 focus:ring-2 focus:ring-cyan-500 focus:ring-offset-0"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-white group-hover:text-cyan-300 transition-colors">
                          Mark as Reposition Flight (Empty)
                        </span>
                        <span className="px-2 py-0.5 bg-yellow-500/20 border border-yellow-500/40 rounded text-xs font-bold text-yellow-300">
                          FERRY
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-1">
                        Aircraft flies empty to reposition for future flights. This will NOT count towards market demand and no passengers/cargo will be sold.
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        💡 Use this to move aircraft between hubs without affecting route demand calculations
                      </p>
                    </div>
                  </label>

                  {/* Warning if enabled */}
                  {routeData.isRepositionFlight && (
                    <div className="mt-3 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                      <div className="flex items-start gap-2">
                        <span className="text-yellow-400 text-lg">⚠️</span>
                        <div className="flex-1">
                          <p className="text-xs font-medium text-yellow-300">
                            Ferry Flight Mode Active
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            This flight will operate empty. You'll pay all operational costs (fuel, crew, fees) but generate zero revenue. Pricing step will be skipped.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="flex justify-end mt-6">
              <Button
                onClick={handleStepComplete}
                className="bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-700 hover:to-purple-700"
              >
                Next: Select Aircraft
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </Card>
        )}

        {/* Step 2: Pricing */}
        {currentStep === 'pricing' && (() => {
          const distance = calculateDistance(routeData.from!, routeData.to!)!;
          
          // ✅ Если cargo самолёт - показываем cargo pricing
          if (routeData.aircraft?.aircraftType === 'cargo') {
            return (
              <CargoPricingStep
                distance={distance}
                aircraft={routeData.aircraft}
                cargoPricing={routeData.cargoPricing}
                onUpdate={(pricePerKg) => setRouteData({
                  ...routeData,
                  cargoPricing: { pricePerKg }
                })}
                onBack={() => setCurrentStep('aircraft')}
                onNext={handleStepComplete}
              />
            );
          }

          // ✅ Иначе - passenger pricing
          const recommendedPrices = calculateRecommendedPrices(distance, routeData.aircraft);

          return (
            <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
              <h2 className="text-xl font-bold text-white mb-2">Set Ticket Prices</h2>
              <p className="text-sm text-gray-400 mb-6">
                Configure pricing for each cabin class. Leave at 0 to disable a class.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Economy */}
                <div className="p-4 bg-[#0a0e1a] border border-[#1a1f2e] rounded-lg">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Economy Class
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                    <Input
                      type="number"
                      placeholder="0"
                      value={routeData.pricing?.economy || ''}
                      onChange={(e) =>
                        setRouteData({
                          ...routeData,
                          pricing: {
                            ...routeData.pricing!,
                            economy: parseFloat(e.target.value) || 0,
                          },
                        })
                      }
                      className="pl-10 bg-[#0f1420] border-[#1a1f2e] text-white"
                    />
                  </div>
                  {/* Recommended Price */}
                  <div className="mt-2 flex items-center gap-2 text-xs">
                    <span className="text-gray-500">Recommended:</span>
                    <button
                      onClick={() => setRouteData({
                        ...routeData,
                        pricing: {
                          ...routeData.pricing!,
                          economy: recommendedPrices.economy,
                        },
                      })}
                      className="font-bold text-cyan-400 hover:text-cyan-300 transition-colors"
                    >
                      ${recommendedPrices.economy}
                    </button>
                    <span className="text-gray-600">•</span>
                    <span className="text-gray-500">${(recommendedPrices.economy / distance).toFixed(2)}/km</span>
                  </div>
                </div>

                {/* Premium Economy */}
                <div className="p-4 bg-[#0a0e1a] border border-[#1a1f2e] rounded-lg">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Premium Economy
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                    <Input
                      type="number"
                      placeholder="0"
                      value={routeData.pricing?.premiumEconomy || ''}
                      onChange={(e) =>
                        setRouteData({
                          ...routeData,
                          pricing: {
                            ...routeData.pricing!,
                            premiumEconomy: parseFloat(e.target.value) || 0,
                          },
                        })
                      }
                      className="pl-10 bg-[#0f1420] border-[#1a1f2e] text-white"
                    />
                  </div>
                  {/* Recommended Price */}
                  <div className="mt-2 flex items-center gap-2 text-xs">
                    <span className="text-gray-500">Recommended:</span>
                    <button
                      onClick={() => setRouteData({
                        ...routeData,
                        pricing: {
                          ...routeData.pricing!,
                          premiumEconomy: recommendedPrices.premiumEconomy,
                        },
                      })}
                      className="font-bold text-purple-400 hover:text-purple-300 transition-colors"
                    >
                      ${recommendedPrices.premiumEconomy}
                    </button>
                    <span className="text-gray-600">•</span>
                    <span className="text-gray-500">${(recommendedPrices.premiumEconomy / distance).toFixed(2)}/km</span>
                  </div>
                </div>

                {/* Business */}
                <div className="p-4 bg-[#0a0e1a] border border-[#1a1f2e] rounded-lg">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Business Class
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                    <Input
                      type="number"
                      placeholder="0"
                      value={routeData.pricing?.business || ''}
                      onChange={(e) =>
                        setRouteData({
                          ...routeData,
                          pricing: {
                            ...routeData.pricing!,
                            business: parseFloat(e.target.value) || 0,
                          },
                        })
                      }
                      className="pl-10 bg-[#0f1420] border-[#1a1f2e] text-white"
                    />
                  </div>
                  {/* Recommended Price */}
                  <div className="mt-2 flex items-center gap-2 text-xs">
                    <span className="text-gray-500">Recommended:</span>
                    <button
                      onClick={() => setRouteData({
                        ...routeData,
                        pricing: {
                          ...routeData.pricing!,
                          business: recommendedPrices.business,
                        },
                      })}
                      className="font-bold text-amber-400 hover:text-amber-300 transition-colors"
                    >
                      ${recommendedPrices.business}
                    </button>
                    <span className="text-gray-600">•</span>
                    <span className="text-gray-500">${(recommendedPrices.business / distance).toFixed(2)}/km</span>
                  </div>
                </div>

                {/* First */}
                <div className="p-4 bg-[#0a0e1a] border border-[#1a1f2e] rounded-lg">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    First Class
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                    <Input
                      type="number"
                      placeholder="0"
                      value={routeData.pricing?.first || ''}
                      onChange={(e) =>
                        setRouteData({
                          ...routeData,
                          pricing: {
                            ...routeData.pricing!,
                            first: parseFloat(e.target.value) || 0,
                          },
                        })
                      }
                      className="pl-10 bg-[#0f1420] border-[#1a1f2e] text-white"
                    />
                  </div>
                  {/* Recommended Price */}
                  <div className="mt-2 flex items-center gap-2 text-xs">
                    <span className="text-gray-500">Recommended:</span>
                    <button
                      onClick={() => setRouteData({
                        ...routeData,
                        pricing: {
                          ...routeData.pricing!,
                          first: recommendedPrices.first,
                        },
                      })}
                      className="font-bold text-pink-400 hover:text-pink-300 transition-colors"
                    >
                      ${recommendedPrices.first}
                    </button>
                    <span className="text-gray-600">•</span>
                    <span className="text-gray-500">${(recommendedPrices.first / distance).toFixed(2)}/km</span>
                  </div>
                </div>
              </div>

              {/* Quick Action: Apply All Recommended */}
              <div className="mt-6 p-4 bg-gradient-to-r from-cyan-500/10 to-purple-500/10 border border-cyan-500/20 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-white mb-1">Apply Recommended Prices</h3>
                    <p className="text-xs text-gray-400">
                      Based on {distance}km route distance and operational costs
                    </p>
                  </div>
                  <Button
                    onClick={() => setRouteData({
                      ...routeData,
                      pricing: recommendedPrices,
                    })}
                    className="bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-700 hover:to-purple-700 text-sm"
                  >
                    Apply All
                  </Button>
                </div>
              </div>

              {/* Cost Breakdown */}
              <div className="mt-4 p-4 bg-[#0a0e1a] border border-[#1a1f2e] rounded-lg">
                <h3 className="text-sm font-bold text-white mb-3">📊 Operational Cost Breakdown</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <div className="p-3 bg-[#0f1420] rounded-lg border border-[#1a1f2e]">
                    <div className="text-xs text-gray-500 mb-1">⛽ Fuel</div>
                    <div className="font-bold text-orange-400">
                      ${recommendedPrices.costBreakdown.fuelCost.toFixed(0)}
                    </div>
                    <div className="text-xs text-gray-600 mt-1">
                      {((recommendedPrices.costBreakdown.fuelCost / recommendedPrices.costBreakdown.totalCost) * 100).toFixed(0)}%
                    </div>
                  </div>

                  <div className="p-3 bg-[#0f1420] rounded-lg border border-[#1a1f2e]">
                    <div className="text-xs text-gray-500 mb-1">👨‍✈️ Crew</div>
                    <div className="font-bold text-blue-400">
                      ${recommendedPrices.costBreakdown.crewCost.toFixed(0)}
                    </div>
                    <div className="text-xs text-gray-600 mt-1">
                      {((recommendedPrices.costBreakdown.crewCost / recommendedPrices.costBreakdown.totalCost) * 100).toFixed(0)}%
                    </div>
                  </div>

                  <div className="p-3 bg-[#0f1420] rounded-lg border border-[#1a1f2e]">
                    <div className="text-xs text-gray-500 mb-1">🛫 Airport Fees</div>
                    <div className="font-bold text-purple-400">
                      ${recommendedPrices.costBreakdown.airportFees.toFixed(0)}
                    </div>
                    <div className="text-xs text-gray-600 mt-1">
                      {((recommendedPrices.costBreakdown.airportFees / recommendedPrices.costBreakdown.totalCost) * 100).toFixed(0)}%
                    </div>
                  </div>

                  <div className="p-3 bg-[#0f1420] rounded-lg border border-[#1a1f2e]">
                    <div className="text-xs text-gray-500 mb-1">🔧 Maintenance</div>
                    <div className="font-bold text-cyan-400">
                      ${recommendedPrices.costBreakdown.maintenanceCost.toFixed(0)}
                    </div>
                    <div className="text-xs text-gray-600 mt-1">
                      {((recommendedPrices.costBreakdown.maintenanceCost / recommendedPrices.costBreakdown.totalCost) * 100).toFixed(0)}%
                    </div>
                  </div>

                  <div className="p-3 bg-[#0f1420] rounded-lg border border-[#1a1f2e]">
                    <div className="text-xs text-gray-500 mb-1">📋 Overhead</div>
                    <div className="font-bold text-gray-400">
                      ${recommendedPrices.costBreakdown.overhead.toFixed(0)}
                    </div>
                    <div className="text-xs text-gray-600 mt-1">
                      {((recommendedPrices.costBreakdown.overhead / recommendedPrices.costBreakdown.totalCost) * 100).toFixed(0)}%
                    </div>
                  </div>

                  <div className="p-3 bg-gradient-to-br from-pink-500/20 to-purple-500/20 rounded-lg border border-pink-500/30">
                    <div className="text-xs text-gray-300 mb-1">💰 Total Cost</div>
                    <div className="font-bold text-pink-400">
                      ${recommendedPrices.costBreakdown.totalCost.toFixed(0)}
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      ${recommendedPrices.costBreakdown.costPerSeat.toFixed(0)}/seat
                    </div>
                  </div>
                </div>

                {/* Profit Margin Info */}
                <div className="mt-3 p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-400">Target Profit Margin:</span>
                    <span className="font-bold text-green-400">+25%</span>
                  </div>
                  <div className="flex items-center justify-between text-xs mt-1">
                    <span className="text-gray-400">Break-even price (Economy):</span>
                    <span className="font-medium text-gray-300">${recommendedPrices.breakeven.economy}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between mt-6">
                <Button
                  variant="outline"
                  onClick={() => setCurrentStep('aircraft')}
                  className="border-[#1a1f2e] text-gray-400"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
                <Button
                  onClick={handleStepComplete}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                >
                  Next: Build Schedule
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </Card>
          );
        })()}

        {/* Step 2: Aircraft Selection */}
        {currentStep === 'aircraft' && (
          <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
            <h2 className="text-xl font-bold text-white mb-2">Select Aircraft</h2>
            <p className="text-sm text-gray-400 mb-6">
              Choose an aircraft from your fleet with sufficient range
            </p>

            <div className="space-y-3">
              {mockAircraft.map((aircraft) => {
                const distance = calculateDistance(routeData.from!, routeData.to!);
                const canOperate = aircraft.range >= distance;
                const isSelected = routeData.aircraft?.id === aircraft.id;

                return (
                  <button
                    key={aircraft.id}
                    onClick={() => canOperate && handleAircraftSelect(aircraft)}
                    disabled={!canOperate}
                    className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                      isSelected
                        ? 'bg-cyan-500/20 border-cyan-500'
                        : canOperate
                        ? 'bg-[#0a0e1a] border-[#1a1f2e] hover:border-cyan-500/50'
                        : 'bg-[#0a0e1a] border-red-500/30 opacity-50 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <Plane
                            className={`w-5 h-5 ${
                              isSelected
                                ? 'text-cyan-400'
                                : canOperate
                                ? 'text-white'
                                : 'text-red-400'
                            }`}
                          />
                          <div>
                            <div className="font-bold text-white">
                              {aircraft.manufacturer} {aircraft.model}
                            </div>
                            <div className="text-sm text-gray-400">
                              {aircraft.registration}
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3">
                          <div className="text-xs">
                            <div className="text-gray-500">Range</div>
                            <div
                              className={`font-medium ${
                                canOperate ? 'text-white' : 'text-red-400'
                              }`}
                            >
                              {aircraft.range} km
                            </div>
                          </div>
                          
                          {/* Cargo aircraft показывают cargo capability */}
                          {aircraft.aircraftType === 'cargo' && aircraft.cargoCapability ? (
                            <>
                              <div className="text-xs">
                                <div className="text-gray-500">Type</div>
                                <div className="font-medium text-orange-400">
                                  Cargo Freighter
                                </div>
                              </div>
                              <div className="text-xs">
                                <div className="text-gray-500">Max Weight</div>
                                <div className="font-medium text-white">
                                  {aircraft.cargoCapability.maxWeight} tons
                                </div>
                              </div>
                              <div className="text-xs">
                                <div className="text-gray-500">Volume</div>
                                <div className="font-medium text-white">
                                  {aircraft.cargoCapability.maxVolume} m³
                                </div>
                              </div>
                            </>
                          ) : (
                            <>
                              {/* Passenger aircraft показывают seats */}
                              {aircraft.seats.economy > 0 && (
                                <div className="text-xs">
                                  <div className="text-gray-500">Economy</div>
                                  <div className="font-medium text-white">
                                    {aircraft.seats.economy}
                                  </div>
                                </div>
                              )}
                              {aircraft.seats.business > 0 && (
                                <div className="text-xs">
                                  <div className="text-gray-500">Business</div>
                                  <div className="font-medium text-white">
                                    {aircraft.seats.business}
                                  </div>
                                </div>
                              )}
                              {aircraft.seats.first > 0 && (
                                <div className="text-xs">
                                  <div className="text-gray-500">First</div>
                                  <div className="font-medium text-white">
                                    {aircraft.seats.first}
                                  </div>
                                </div>
                              )}
                            </>
                          )}
                        </div>

                        {!canOperate && (
                          <div className="mt-3 text-xs text-red-400">
                            Insufficient range for this route ({distance} km required)
                          </div>
                        )}
                      </div>

                      {isSelected && (
                        <CheckCircle className="w-6 h-6 text-cyan-400 flex-shrink-0" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between mt-6">
              <Button
                variant="outline"
                onClick={() => setCurrentStep('route')}
                className="border-[#1a1f2e] text-gray-400"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <Button
                onClick={handleStepComplete}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                Next: Set Pricing
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </Card>
        )}

        {/* Step 4: Schedule */}
        {currentStep === 'schedule' && (
          <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
            <h2 className="text-xl font-bold text-white mb-2">Ready to Build Schedule</h2>
            <p className="text-sm text-gray-400 mb-6">
              Open the visual schedule builder to plan your flight times
            </p>

            {/* Summary */}
            <div className="space-y-4 mb-6">
              <div className="p-4 bg-[#0a0e1a] border border-cyan-500/30 rounded-lg">
                <div className="flex items-center gap-3 mb-2">
                  <MapPin className="w-5 h-5 text-cyan-400" />
                  <span className="font-medium text-white">Route</span>
                  {routeData.isRepositionFlight && (
                    <span className="px-2 py-0.5 bg-yellow-500/20 border border-yellow-500/40 rounded text-xs font-bold text-yellow-300">
                      FERRY FLIGHT
                    </span>
                  )}
                </div>
                <div className="text-2xl font-bold text-white">
                  {routeData.from} → {routeData.to}
                </div>
                <div className="text-sm text-gray-400 mt-1">
                  {calculateDistance(routeData.from!, routeData.to!)} km
                </div>
              </div>

              <div className="p-4 bg-[#0a0e1a] border border-purple-500/30 rounded-lg">
                <div className="flex items-center gap-3 mb-2">
                  <Plane className="w-5 h-5 text-purple-400" />
                  <span className="font-medium text-white">Aircraft</span>
                </div>
                <div className="text-lg font-bold text-white">
                  {routeData.aircraft?.manufacturer} {routeData.aircraft?.model}
                </div>
                <div className="text-sm text-gray-400">
                  {routeData.aircraft?.registration}
                </div>
              </div>

              {/* Pricing - только если НЕ reposition flight */}
              {!routeData.isRepositionFlight && (
                <div className="p-4 bg-[#0a0e1a] border border-pink-500/30 rounded-lg">
                  <div className="flex items-center gap-3 mb-2">
                    <DollarSign className="w-5 h-5 text-pink-400" />
                    <span className="font-medium text-white">Pricing</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {routeData.pricing?.economy! > 0 && (
                      <div className="text-gray-300">
                        Economy: ${routeData.pricing.economy}
                      </div>
                    )}
                    {routeData.pricing?.business! > 0 && (
                      <div className="text-gray-300">
                        Business: ${routeData.pricing.business}
                      </div>
                    )}
                    {routeData.pricing?.premiumEconomy! > 0 && (
                      <div className="text-gray-300">
                        Premium: ${routeData.pricing.premiumEconomy}
                      </div>
                    )}
                    {routeData.pricing?.first! > 0 && (
                      <div className="text-gray-300">
                        First: ${routeData.pricing.first}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Reposition Flight Info */}
              {routeData.isRepositionFlight && (
                <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                  <div className="flex items-start gap-3">
                    <span className="text-yellow-400 text-2xl">✈️</span>
                    <div className="flex-1">
                      <h3 className="text-sm font-bold text-yellow-300 mb-1">
                        Reposition Flight (Empty)
                      </h3>
                      <p className="text-xs text-gray-400">
                        This aircraft will fly empty to reposition for future operations. No revenue will be generated, but all operational costs will apply.
                      </p>
                      <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                        <div className="p-2 bg-[#0a0e1a]/50 rounded">
                          <div className="text-gray-500">Passengers</div>
                          <div className="font-medium text-white">0</div>
                        </div>
                        <div className="p-2 bg-[#0a0e1a]/50 rounded">
                          <div className="text-gray-500">Revenue</div>
                          <div className="font-medium text-white">$0</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between">
              <Button
                variant="outline"
                onClick={() => setCurrentStep(routeData.isRepositionFlight ? 'aircraft' : 'pricing')}
                className="border-[#1a1f2e] text-gray-400"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <Button
                onClick={handleOpenScheduleBuilder}
                className="bg-gradient-to-r from-cyan-600 via-purple-600 to-pink-600 hover:from-cyan-700 hover:via-purple-700 hover:to-pink-700"
              >
                <Calendar className="w-4 h-4 mr-2" />
                Open Visual Scheduler
              </Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}