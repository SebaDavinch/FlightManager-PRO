import { useState } from 'react';
import { motion } from 'motion/react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';
import { Plane, DollarSign, Clock, AlertCircle, Users, Calendar, CalendarClock, ArrowRight, Coffee, Wifi, UsbIcon, Zap, Tv, Utensils, Wine, Star, Sparkles, Plus, BarChart3 } from 'lucide-react';
import { Badge } from './ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/tabs';
import { useNavigate } from 'react-router';
import { Card } from './ui/card';
import { toast } from 'sonner';
import { useGame } from '../contexts/GameContext';
import { InFlightServiceModal } from './InFlightServiceModal';
import { FlightStatisticsModal } from './FlightStatisticsModal';

// Fleet aircraft for assignment
interface FleetAircraftInfo {
  id: string;
  manufacturer: string;
  model: string;
  seats: number;
  range: number;
  status: 'available' | 'in-flight' | 'maintenance';
  assignedRoutes: string[]; // Route IDs this aircraft is assigned to
}

interface EditRouteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  route: {
    id: string;
    from: string;
    to: string;
    distance: number;
    aircraftModel: string;
    assignedAircraftIds?: string[]; // Multiple aircraft can be assigned
    pricing: {
      economy: number;
      premiumEconomy: number;
      business: number;
      firstClass: number;
    };
    demand: {
      economy: number;
      premiumEconomy: number;
      business: number;
      firstClass: number;
    };
    dailyProfit: number;
    status: 'active' | 'inactive';
    weeklySchedule?: {
      averageFlightsPerDay: number;
      totalFlightsPerWeek: number;
    };
    ifs?: RouteIFS;
  };
  fromAirport: {
    code: string;
    city: string;
    country: string;
  };
  toAirport: {
    code: string;
    city: string;
    country: string;
  };
  fleetAircraft?: FleetAircraftInfo[]; // Pass fleet data for assignment
  onSave: (updatedRoute: any) => void;
}

// IFS Configuration per Route
interface RouteIFS {
  economy: {
    mealService: 'none' | 'snack' | 'light' | 'full';
    beverageService: 'basic' | 'standard' | 'premium';
    entertainment: boolean;
    wifi: boolean;
    amenityKit: boolean;
  };
  premiumEconomy: {
    mealService: 'none' | 'snack' | 'light' | 'full' | 'premium';
    beverageService: 'standard' | 'premium' | 'full';
    entertainment: boolean;
    wifi: boolean;
    amenityKit: boolean;
    extraSnacks: boolean;
  };
  business: {
    mealService: 'full' | 'premium' | 'gourmet';
    beverageService: 'premium' | 'full' | 'champagne';
    entertainment: boolean;
    wifi: boolean;
    amenityKit: boolean;
    loungeAccess: boolean;
    priorityBoarding: boolean;
  };
  firstClass: {
    mealService: 'premium' | 'gourmet' | 'onDemand';
    beverageService: 'full' | 'champagne' | 'premium';
    entertainment: boolean;
    wifi: boolean;
    amenityKit: boolean;
    loungeAccess: boolean;
    priorityBoarding: boolean;
    chauffeur: boolean;
    bedding: boolean;
  };
}

// Доступные модели самолетов для выбора
const availableAircraft = [
  { model: 'Boeing 737-800', seats: 189, range: 5436 },
  { model: 'Boeing 777-300ER', seats: 396, range: 13649 },
  { model: 'Boeing 787-9', seats: 290, range: 14140 },
  { model: 'Airbus A320neo', seats: 194, range: 6300 },
  { model: 'Airbus A350-900', seats: 325, range: 15000 },
  { model: 'Airbus A380-800', seats: 544, range: 14800 },
];

// Mock fleet data if not provided
const DEFAULT_FLEET: FleetAircraftInfo[] = [
  { id: 'f1', manufacturer: 'Boeing', model: '737-800', seats: 189, range: 5436, status: 'available', assignedRoutes: [] },
  { id: 'f2', manufacturer: 'Boeing', model: '737-800', seats: 189, range: 5436, status: 'in-flight', assignedRoutes: ['r1', 'r2'] },
  { id: 'f3', manufacturer: 'Boeing', model: '777-300ER', seats: 396, range: 13649, status: 'available', assignedRoutes: ['r3'] },
  { id: 'f4', manufacturer: 'Boeing', model: '787-9', seats: 290, range: 14140, status: 'available', assignedRoutes: [] },
  { id: 'f5', manufacturer: 'Airbus', model: 'A320neo', seats: 194, range: 6300, status: 'in-flight', assignedRoutes: ['r1'] },
  { id: 'f6', manufacturer: 'Airbus', model: 'A350-900', seats: 325, range: 15000, status: 'available', assignedRoutes: ['r4', 'r5', 'r6'] },
  { id: 'f7', manufacturer: 'Airbus', model: 'A380-800', seats: 544, range: 14800, status: 'maintenance', assignedRoutes: [] },
];

export function EditRouteDialog({ open, onOpenChange, route, fromAirport, toAirport, fleetAircraft, onSave }: EditRouteDialogProps) {
  const navigate = useNavigate();
  const { ifsProfiles, saveIFSProfile } = useGame();
  const fleet = fleetAircraft || DEFAULT_FLEET;
  const [aircraftModel, setAircraftModel] = useState(route.aircraftModel);
  const [assignedAircraftIds, setAssignedAircraftIds] = useState<string[]>(route.assignedAircraftIds || []);
  const [isActive, setIsActive] = useState(route.status === 'active');
  const [isIFSModalOpen, setIsIFSModalOpen] = useState(false);
  const [isFlightStatsModalOpen, setIsFlightStatsModalOpen] = useState(false);
  const [selectedProfileId, setSelectedProfileId] = useState<string>('');
  
  // ✅ Вычисляем frequency из weeklySchedule если есть, иначе дефолт
  const [frequency, setFrequency] = useState(() => {
    // Проверяем есть ли weeklySchedule в route
    const routeData = route as any;
    if (routeData.weeklySchedule?.averageFlightsPerDay) {
      return Math.ceil(routeData.weeklySchedule.averageFlightsPerDay);
    }
    return 2; // default flights per day
  });
  
  // Цены для каждого класса
  const [pricing, setPricing] = useState({
    economy: route.pricing.economy,
    premiumEconomy: route.pricing.premiumEconomy,
    business: route.pricing.business,
    firstClass: route.pricing.firstClass,
  });

  // IFS Configuration - Default based on flight duration
  const flightDurationHours = route.distance / 850; // Average speed 850 km/h
  
  const getDefaultIFS = (): RouteIFS => {
    // Short haul (<3h): Basic service
    if (flightDurationHours < 3) {
      return {
        economy: { mealService: 'snack', beverageService: 'basic', entertainment: false, wifi: false, amenityKit: false },
        premiumEconomy: { mealService: 'light', beverageService: 'standard', entertainment: true, wifi: false, amenityKit: false, extraSnacks: true },
        business: { mealService: 'full', beverageService: 'premium', entertainment: true, wifi: true, amenityKit: true, loungeAccess: true, priorityBoarding: true },
        firstClass: { mealService: 'premium', beverageService: 'champagne', entertainment: true, wifi: true, amenityKit: true, loungeAccess: true, priorityBoarding: true, chauffeur: false, bedding: false },
      };
    }
    // Medium haul (3-6h): Standard service
    else if (flightDurationHours < 6) {
      return {
        economy: { mealService: 'light', beverageService: 'standard', entertainment: true, wifi: false, amenityKit: false },
        premiumEconomy: { mealService: 'full', beverageService: 'premium', entertainment: true, wifi: true, amenityKit: true, extraSnacks: true },
        business: { mealService: 'premium', beverageService: 'full', entertainment: true, wifi: true, amenityKit: true, loungeAccess: true, priorityBoarding: true },
        firstClass: { mealService: 'gourmet', beverageService: 'premium', entertainment: true, wifi: true, amenityKit: true, loungeAccess: true, priorityBoarding: true, chauffeur: true, bedding: false },
      };
    }
    // Long haul (>6h): Premium service
    else {
      return {
        economy: { mealService: 'full', beverageService: 'standard', entertainment: true, wifi: true, amenityKit: false },
        premiumEconomy: { mealService: 'full', beverageService: 'premium', entertainment: true, wifi: true, amenityKit: true, extraSnacks: true },
        business: { mealService: 'gourmet', beverageService: 'champagne', entertainment: true, wifi: true, amenityKit: true, loungeAccess: true, priorityBoarding: true },
        firstClass: { mealService: 'onDemand', beverageService: 'premium', entertainment: true, wifi: true, amenityKit: true, loungeAccess: true, priorityBoarding: true, chauffeur: true, bedding: true },
      };
    }
  };

  const [ifs, setIfs] = useState<RouteIFS>(route.ifs || getDefaultIFS());

  // Map IFSProfile to RouteIFS format
  const mapIFSProfileToRouteIFS = (profile: any): RouteIFS => {
    // Helper: Map meal quality to meal service
    const mapMealQuality = (quality: string, classType: 'economy' | 'premiumEconomy' | 'business' | 'firstClass'): any => {
      const mapping: Record<string, Record<string, string>> = {
        economy: {
          'none': 'none',
          'one-meal': 'snack',
          'two-meals': 'light',
          'hot-meal': 'full',
          '3-course': 'full',
          '5-course': 'full'
        },
        premiumEconomy: {
          'none': 'none',
          'one-meal': 'snack',
          'two-meals': 'light',
          'hot-meal': 'full',
          '3-course': 'premium',
          '5-course': 'premium'
        },
        business: {
          'none': 'full',
          'one-meal': 'full',
          'two-meals': 'full',
          'hot-meal': 'full',
          '3-course': 'premium',
          '5-course': 'gourmet'
        },
        firstClass: {
          'none': 'premium',
          'one-meal': 'premium',
          'two-meals': 'premium',
          'hot-meal': 'premium',
          '3-course': 'gourmet',
          '5-course': 'onDemand'
        }
      };
      return mapping[classType][quality] || 'none';
    };

    // Helper: Map beverages to beverage service level
    const mapBeverages = (beverages: any, classType: 'economy' | 'premiumEconomy' | 'business' | 'firstClass'): any => {
      if (classType === 'economy') {
        if (beverages.liquors?.enabled || beverages.alcoholic?.enabled) return 'premium';
        if (beverages.softDrinks?.enabled) return 'standard';
        return 'basic';
      } else if (classType === 'premiumEconomy') {
        if (beverages.liquors?.enabled) return 'full';
        if (beverages.alcoholic?.enabled) return 'premium';
        return 'standard';
      } else if (classType === 'business') {
        if (beverages.liquors?.enabled && beverages.alcoholic?.enabled) return 'champagne';
        if (beverages.liquors?.enabled) return 'full';
        return 'premium';
      } else { // firstClass
        if (beverages.liquors?.enabled && beverages.alcoholic?.enabled) return 'premium';
        if (beverages.liquors?.enabled) return 'champagne';
        return 'full';
      }
    };

    // Determine service levels based on meal quality and beverages
    const hasHighQualityService = (classConfig: any): boolean => {
      return classConfig.meal.quality === '3-course' || classConfig.meal.quality === '5-course';
    };

    return {
      economy: {
        mealService: mapMealQuality(profile.economy.meal.quality, 'economy'),
        beverageService: mapBeverages(profile.economy.beverages, 'economy'),
        entertainment: hasHighQualityService(profile.economy),
        wifi: hasHighQualityService(profile.economy) && (profile.economy.beverages.alcoholic?.enabled || profile.economy.beverages.liquors?.enabled),
        amenityKit: false
      },
      premiumEconomy: {
        mealService: mapMealQuality(profile.premiumEconomy.meal.quality, 'premiumEconomy'),
        beverageService: mapBeverages(profile.premiumEconomy.beverages, 'premiumEconomy'),
        entertainment: profile.premiumEconomy.meal.quality !== 'none',
        wifi: hasHighQualityService(profile.premiumEconomy),
        amenityKit: hasHighQualityService(profile.premiumEconomy),
        extraSnacks: profile.premiumEconomy.beverages.softDrinks?.enabled || false
      },
      business: {
        mealService: mapMealQuality(profile.business.meal.quality, 'business'),
        beverageService: mapBeverages(profile.business.beverages, 'business'),
        entertainment: true,
        wifi: true,
        amenityKit: true,
        loungeAccess: hasHighQualityService(profile.business),
        priorityBoarding: true
      },
      firstClass: {
        mealService: mapMealQuality(profile.firstClass.meal.quality, 'firstClass'),
        beverageService: mapBeverages(profile.firstClass.beverages, 'firstClass'),
        entertainment: true,
        wifi: true,
        amenityKit: true,
        loungeAccess: true,
        priorityBoarding: true,
        chauffeur: profile.firstClass.meal.quality === '5-course' || profile.firstClass.meal.quality === 'onDemand',
        bedding: profile.firstClass.meal.quality === '5-course' || profile.firstClass.meal.quality === 'onDemand'
      }
    };
  };

  const selectedAircraft = availableAircraft.find(a => a.model === aircraftModel);
  // Route can fly if at least one assigned aircraft can reach, or if model-based fallback works
  const canFlyRoute = assignedAircraftIds.length > 0
    ? assignedAircraftIds.some(id => {
        const ac = fleet.find(f => f.id === id);
        return ac ? ac.range >= route.distance : false;
      })
    : selectedAircraft ? selectedAircraft.range >= route.distance : false;

  // Calculate IFS costs per passenger
  const calculateIFSCost = () => {
    let totalCost = 0;
    
    // Economy
    const econCost = 
      (ifs.economy.mealService === 'none' ? 0 : ifs.economy.mealService === 'snack' ? 3 : ifs.economy.mealService === 'light' ? 8 : 15) +
      (ifs.economy.beverageService === 'basic' ? 2 : ifs.economy.beverageService === 'standard' ? 4 : 6) +
      (ifs.economy.entertainment ? 2 : 0) +
      (ifs.economy.wifi ? 5 : 0) +
      (ifs.economy.amenityKit ? 8 : 0);
    totalCost += econCost * route.demand.economy;
    
    // Premium Economy
    const peconCost = 
      (ifs.premiumEconomy.mealService === 'none' ? 0 : ifs.premiumEconomy.mealService === 'snack' ? 5 : ifs.premiumEconomy.mealService === 'light' ? 12 : ifs.premiumEconomy.mealService === 'full' ? 20 : 30) +
      (ifs.premiumEconomy.beverageService === 'standard' ? 5 : ifs.premiumEconomy.beverageService === 'premium' ? 10 : 15) +
      (ifs.premiumEconomy.entertainment ? 3 : 0) +
      (ifs.premiumEconomy.wifi ? 5 : 0) +
      (ifs.premiumEconomy.amenityKit ? 12 : 0) +
      (ifs.premiumEconomy.extraSnacks ? 5 : 0);
    totalCost += peconCost * route.demand.premiumEconomy;
    
    // Business
    const bizCost = 
      (ifs.business.mealService === 'full' ? 35 : ifs.business.mealService === 'premium' ? 60 : 100) +
      (ifs.business.beverageService === 'premium' ? 20 : ifs.business.beverageService === 'full' ? 40 : 60) +
      (ifs.business.entertainment ? 5 : 0) +
      (ifs.business.wifi ? 10 : 0) +
      (ifs.business.amenityKit ? 25 : 0) +
      (ifs.business.loungeAccess ? 30 : 0) +
      (ifs.business.priorityBoarding ? 5 : 0);
    totalCost += bizCost * route.demand.business;
    
    // First Class
    const firstCost = 
      (ifs.firstClass.mealService === 'premium' ? 100 : ifs.firstClass.mealService === 'gourmet' ? 180 : 250) +
      (ifs.firstClass.beverageService === 'full' ? 50 : ifs.firstClass.beverageService === 'champagne' ? 100 : 150) +
      (ifs.firstClass.entertainment ? 10 : 0) +
      (ifs.firstClass.wifi ? 15 : 0) +
      (ifs.firstClass.amenityKit ? 50 : 0) +
      (ifs.firstClass.loungeAccess ? 50 : 0) +
      (ifs.firstClass.priorityBoarding ? 10 : 0) +
      (ifs.firstClass.chauffeur ? 100 : 0) +
      (ifs.firstClass.bedding ? 75 : 0);
    totalCost += firstCost * route.demand.firstClass;
    
    return Math.round(totalCost * frequency);
  };

  const handleSave = () => {
    const updatedRoute = {
      ...route,
      aircraftModel,
      assignedAircraftIds,
      pricing,
      ifs, // Save IFS configuration
      status: isActive ? 'active' : 'inactive',
      dailyProfit: calculateProfit(),
    };
    onSave(updatedRoute);
    onOpenChange(false);
    toast.success('Route updated successfully!');
  };

  // Toggle aircraft assignment
  const toggleAircraftAssignment = (aircraftId: string) => {
    setAssignedAircraftIds(prev => 
      prev.includes(aircraftId)
        ? prev.filter(id => id !== aircraftId)
        : [...prev, aircraftId]
    );
  };

  const calculateProfit = () => {
    // Упрощенный расчет прибыли с новыми ценами и учетом IFS
    const selectedAircraftData = availableAircraft.find(a => a.model === aircraftModel);
    if (!selectedAircraftData) return 0;
    
    const revenue = (
      pricing.economy * route.demand.economy +
      pricing.premiumEconomy * route.demand.premiumEconomy +
      pricing.business * route.demand.business +
      pricing.firstClass * route.demand.firstClass
    ) * frequency * 0.85; // 85% load factor
    const fuelCost = route.distance * 0.5 * frequency;
    const operatingCost = selectedAircraftData.seats * 10 * frequency;
    const ifsCost = calculateIFSCost();
    
    return Math.round(revenue - fuelCost - operatingCost - ifsCost);
  };
  
  // Рассчитать рекомендуемую цену для класса
  const getSuggestedPrice = (classType: 'economy' | 'premiumEconomy' | 'business' | 'firstClass') => {
    const basePrice = route.distance * 0.12; // $0.12 за км базовая цена
    const multipliers = {
      economy: 1,
      premiumEconomy: 1.5,
      business: 3,
      firstClass: 5,
    };
    return Math.round(basePrice * multipliers[classType]);
  };

  // Применить рекомендуемые цены для всех классов
  const applyRecommendedPrices = () => {
    setPricing({
      economy: getSuggestedPrice('economy'),
      premiumEconomy: getSuggestedPrice('premiumEconomy'),
      business: getSuggestedPrice('business'),
      firstClass: getSuggestedPrice('firstClass'),
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-[#0f1420] border-2 border-cyan-500/30 text-white">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
            Edit Route
          </DialogTitle>
          <DialogDescription className="text-gray-400">
            Configure route settings, pricing, and in-flight services
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="general" className="mt-4">
          <TabsList className="grid w-full grid-cols-3 bg-[#1a1f2e] border border-cyan-500/20">
            <TabsTrigger value="general" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-500 data-[state=active]:to-purple-500">
              <Plane className="w-4 h-4 mr-2" />
              General
            </TabsTrigger>
            <TabsTrigger value="pricing" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-500 data-[state=active]:to-purple-500">
              <DollarSign className="w-4 h-4 mr-2" />
              Pricing
            </TabsTrigger>
            <TabsTrigger value="ifs" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-500 data-[state=active]:to-purple-500">
              <Coffee className="w-4 h-4 mr-2" />
              In-Flight Service
            </TabsTrigger>
          </TabsList>

          {/* GENERAL TAB */}
          <TabsContent value="general" className="space-y-6 mt-6">
            {/* Route Info Header */}
            <div className="bg-gradient-to-r from-cyan-500/10 to-purple-500/10 rounded-xl p-4 border border-cyan-500/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <p className="text-xs text-cyan-300 mb-1">FROM</p>
                    <p className="text-lg font-bold">{fromAirport.code}</p>
                    <p className="text-sm text-gray-400">{fromAirport.city}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-[2px] w-12 bg-gradient-to-r from-cyan-500 to-purple-500" />
                    <Plane className="w-5 h-5 text-purple-400 rotate-90" />
                    <div className="h-[2px] w-12 bg-gradient-to-r from-purple-500 to-pink-500" />
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-purple-300 mb-1">TO</p>
                    <p className="text-lg font-bold">{toAirport.code}</p>
                    <p className="text-sm text-gray-400">{toAirport.city}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-400">Distance</p>
                  <p className="text-xl font-bold text-cyan-400">{route.distance.toLocaleString()} km</p>
                </div>
              </div>
            </div>

            {/* Aircraft Assignment - Multi-select from fleet */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium text-gray-300">
                  Assigned Aircraft
                </Label>
                <Badge className="bg-cyan-500/20 text-cyan-300 border-cyan-500/40">
                  {assignedAircraftIds.length} assigned
                </Badge>
              </div>

              {/* Assigned Aircraft Summary */}
              {assignedAircraftIds.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {assignedAircraftIds.map(id => {
                    const ac = fleet.find(f => f.id === id);
                    if (!ac) return null;
                    return (
                      <Badge
                        key={id}
                        className="bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-cyan-300 border-cyan-500/40 px-2.5 py-1 cursor-pointer hover:bg-red-500/20 hover:text-red-300 hover:border-red-500/40 transition-colors"
                        onClick={() => toggleAircraftAssignment(id)}
                      >
                        <Plane className="w-3 h-3 mr-1.5" />
                        {ac.manufacturer} {ac.model}
                        <span className="ml-1.5 text-gray-500">#{id.slice(-2)}</span>
                        <span className="ml-1 text-xs opacity-60">✕</span>
                      </Badge>
                    );
                  })}
                </div>
              )}

              {/* Fleet Aircraft List */}
              <div className="bg-[#0a0e1a] rounded-xl border border-[#1a1f2e] max-h-[240px] overflow-y-auto">
                {fleet.map((ac) => {
                  const canFly = ac.range >= route.distance;
                  const isAssigned = assignedAircraftIds.includes(ac.id);
                  const otherRouteCount = ac.assignedRoutes.filter(r => r !== route.id).length;
                  
                  return (
                    <div
                      key={ac.id}
                      onClick={() => {
                        if (!canFly || ac.status === 'maintenance') return;
                        toggleAircraftAssignment(ac.id);
                        // Also update model to the latest assigned
                        if (!isAssigned) {
                          setAircraftModel(ac.model);
                        }
                      }}
                      className={`flex items-center gap-3 px-3 py-2.5 border-b border-[#1a1f2e] last:border-b-0 transition-all ${
                        !canFly || ac.status === 'maintenance'
                          ? 'opacity-40 cursor-not-allowed'
                          : isAssigned
                            ? 'bg-cyan-500/10 cursor-pointer'
                            : 'hover:bg-[#1a1f2e] cursor-pointer'
                      }`}
                    >
                      {/* Checkbox */}
                      <div className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                        isAssigned
                          ? 'bg-cyan-500 border-cyan-500'
                          : 'border-gray-600'
                      }`}>
                        {isAssigned && (
                          <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </div>

                      {/* Aircraft Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-white font-medium truncate">
                            {ac.manufacturer} {ac.model}
                          </span>
                          <span className="text-xs text-gray-600">#{ac.id.slice(-2)}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-gray-500">{ac.seats} seats</span>
                          <span className="text-xs text-gray-700">•</span>
                          <span className={`text-xs ${canFly ? 'text-green-500' : 'text-red-400'}`}>
                            {ac.range.toLocaleString()} km
                          </span>
                        </div>
                      </div>

                      {/* Status & Route Count */}
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {otherRouteCount > 0 && (
                          <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30 text-xs px-1.5 py-0.5">
                            {otherRouteCount} route{otherRouteCount > 1 ? 's' : ''}
                          </Badge>
                        )}
                        <Badge className={`text-xs px-1.5 py-0.5 ${
                          ac.status === 'available'
                            ? 'bg-green-500/20 text-green-400 border-green-500/30'
                            : ac.status === 'in-flight'
                              ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                              : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                        }`}>
                          {ac.status === 'in-flight' ? 'Flying' : ac.status === 'maintenance' ? 'MX' : 'Ready'}
                        </Badge>
                      </div>
                    </div>
                  );
                })}
              </div>

              <p className="text-xs text-gray-600">
                Assign multiple aircraft to build a schedule around your fleet. Aircraft flying other routes can still be shared.
              </p>
            </div>

            {/* Flight Schedule */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-300">
                Flight Schedule
              </Label>
              
              {/* Flight Schedule Card */}
              <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                      <CalendarClock className="w-5 h-5 text-purple-400" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {(route as any).weeklySchedule ? `${(route as any).weeklySchedule.totalFlightsPerWeek} Flights` : 'Simple Schedule'}
                      </p>
                      <p className="text-xs text-gray-400">
                        {(route as any).weeklySchedule ? 'Grid-based weekly planning' : 'Basic frequency setting'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Daily Frequency Display */}
                <div className="bg-[#0f1420] border border-purple-500/20 rounded-lg p-3 mb-3">
                  <p className="text-xs text-gray-400 mb-2">Daily Frequency</p>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-purple-400" />
                    <p className="text-2xl font-bold text-purple-400">
                      {(route as any).weeklySchedule 
                        ? (route as any).weeklySchedule.averageFlightsPerDay.toFixed(1)
                        : frequency
                      }
                    </p>
                    <p className="text-sm text-gray-400">flights per day</p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    onClick={() => {
                      onOpenChange(false);
                      navigate(`/flight-schedule-builder?route=${route.id}`);
                    }}
                    className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-medium"
                  >
                    <CalendarClock className="w-4 h-4 mr-2" />
                    {(route as any).weeklySchedule ? 'Edit Schedule' : 'Create Schedule'}
                  </Button>
                  
                  {(route as any).weeklySchedule && (
                    <Button
                      onClick={() => setIsFlightStatsModalOpen(true)}
                      variant="outline"
                      className="w-full bg-cyan-500/10 border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/20"
                    >
                      <BarChart3 className="w-4 h-4 mr-2" />
                      View Statistics
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Route Status */}
            <div className="flex items-center justify-between p-4 bg-[#1a1f2e] rounded-xl border border-gray-700">
              <div className="space-y-1">
                <Label htmlFor="status" className="text-sm font-medium text-gray-300">
                  Route Status
                </Label>
                <p className="text-xs text-gray-500">
                  {isActive ? 'Route is currently active and operating' : 'Route is paused and not operating'}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Badge className={isActive ? 'bg-green-500/20 text-green-400 border-green-500/50' : 'bg-gray-500/20 text-gray-400 border-gray-500/50'}>
                  {isActive ? 'Active' : 'Inactive'}
                </Badge>
                <Switch
                  id="status"
                  checked={isActive}
                  onCheckedChange={setIsActive}
                />
              </div>
            </div>

            {/* Estimated Profit */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-gradient-to-r from-yellow-500/10 to-orange-500/10 rounded-xl p-4 border border-yellow-500/20"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-yellow-300 mb-1">Estimated Daily Profit</p>
                  <p className="text-xs text-gray-400">Based on 85% load factor</p>
                </div>
                <div className="text-right">
                  <p className={`text-2xl font-bold ${calculateProfit() > 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {calculateProfit() > 0 ? '+' : ''}{calculateProfit().toLocaleString()} $
                  </p>
                  <p className="text-xs text-gray-400">
                    {calculateProfit() > route.dailyProfit ? '↑' : '↓'} {Math.abs(calculateProfit() - route.dailyProfit).toLocaleString()} from current
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                className="flex-1 bg-gray-500/10 border-gray-500/30 text-gray-300 hover:bg-gray-500/20"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                className="flex-1 bg-gradient-to-r from-cyan-500 to-purple-500 text-white hover:from-cyan-600 hover:to-purple-600"
                onClick={handleSave}
                disabled={!canFlyRoute}
              >
                Save Changes
              </Button>
            </div>
          </TabsContent>

          {/* PRICING TAB */}
          <TabsContent value="pricing" className="space-y-6 mt-6">
            {/* Ticket Pricing by Class */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium text-gray-300">
                  Ticket Pricing by Class
                </Label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={applyRecommendedPrices}
                  className="text-xs bg-purple-500/10 border-purple-500/30 text-purple-300 hover:bg-purple-500/20"
                >
                  Apply Recommended Prices
                </Button>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                {/* Economy Class */}
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 rounded-xl p-4 border border-blue-500/20"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <div className="bg-blue-500/20 p-1.5 rounded-lg">
                      <Users className="w-4 h-4 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-blue-300">Economy</p>
                      <p className="text-xs text-gray-400">{route.demand.economy} demand</p>
                    </div>
                  </div>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400" />
                    <Input
                      type="number"
                      value={pricing.economy}
                      onChange={(e) => setPricing({ ...pricing, economy: Number(e.target.value) })}
                      className="pl-10 bg-[#1a1f2e] border-blue-500/30 text-white focus:border-blue-500"
                      min={0}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    Suggested: ${getSuggestedPrice('economy')}
                  </p>
                </motion.div>

                {/* Premium Economy Class */}
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-xl p-4 border border-purple-500/20"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <div className="bg-purple-500/20 p-1.5 rounded-lg">
                      <Users className="w-4 h-4 text-purple-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-purple-300">Premium Economy</p>
                      <p className="text-xs text-gray-400">{route.demand.premiumEconomy} demand</p>
                    </div>
                  </div>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-400" />
                    <Input
                      type="number"
                      value={pricing.premiumEconomy}
                      onChange={(e) => setPricing({ ...pricing, premiumEconomy: Number(e.target.value) })}
                      className="pl-10 bg-[#1a1f2e] border-purple-500/30 text-white focus:border-purple-500"
                      min={0}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    Suggested: ${getSuggestedPrice('premiumEconomy')}
                  </p>
                </motion.div>

                {/* Business Class */}
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className="bg-gradient-to-br from-red-500/10 to-orange-500/10 rounded-xl p-4 border border-red-500/20"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <div className="bg-red-500/20 p-1.5 rounded-lg">
                      <Users className="w-4 h-4 text-red-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-red-300">Business</p>
                      <p className="text-xs text-gray-400">{route.demand.business} demand</p>
                    </div>
                  </div>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-red-400" />
                    <Input
                      type="number"
                      value={pricing.business}
                      onChange={(e) => setPricing({ ...pricing, business: Number(e.target.value) })}
                      className="pl-10 bg-[#1a1f2e] border-red-500/30 text-white focus:border-red-500"
                      min={0}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    Suggested: ${getSuggestedPrice('business')}
                  </p>
                </motion.div>

                {/* First Class */}
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className="bg-gradient-to-br from-amber-500/10 to-yellow-500/10 rounded-xl p-4 border border-amber-500/20"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <div className="bg-amber-500/20 p-1.5 rounded-lg">
                      <Users className="w-4 h-4 text-amber-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-amber-300">First Class</p>
                      <p className="text-xs text-gray-400">{route.demand.firstClass} demand</p>
                    </div>
                  </div>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-400" />
                    <Input
                      type="number"
                      value={pricing.firstClass}
                      onChange={(e) => setPricing({ ...pricing, firstClass: Number(e.target.value) })}
                      className="pl-10 bg-[#1a1f2e] border-amber-500/30 text-white focus:border-amber-500"
                      min={0}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    Suggested: ${getSuggestedPrice('firstClass')}
                  </p>
                </motion.div>
              </div>
            </div>
          </TabsContent>

          {/* IFS TAB */}
          <TabsContent value="ifs" className="space-y-4 mt-6">
            <p className="text-sm text-gray-400">Configure in-flight services for this route. Services automatically impact profit and customer satisfaction.</p>
            
            {/* IFS Profile Selector */}
            <Card className="bg-gradient-to-br from-[#1a2332] to-[#0f1420] border border-cyan-500/30 p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-base font-bold text-white">IFS Profiles</h3>
                </div>
                <Button
                  size="sm"
                  onClick={() => setIsIFSModalOpen(true)}
                  className="bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 shadow-lg shadow-cyan-500/20"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create New
                </Button>
              </div>
              
              {ifsProfiles.length > 0 ? (
                <div className="space-y-3">
                  <Select value={selectedProfileId} onValueChange={setSelectedProfileId}>
                    <SelectTrigger className="h-11 bg-[#0a0e1a] border-cyan-500/30 text-white hover:border-cyan-500/50 transition-colors">
                      <SelectValue placeholder="Select a profile to apply..." />
                    </SelectTrigger>
                    <SelectContent className="bg-[#1a1f2e] border-cyan-500/30">
                      {ifsProfiles.map((profile) => (
                        <SelectItem key={profile.id} value={profile.id} className="text-white hover:bg-cyan-500/20 focus:bg-cyan-500/20">
                          <div className="flex items-center gap-2">
                            <Coffee className="w-4 h-4 text-cyan-400" />
                            <span className="font-medium">{profile.name}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  
                  {selectedProfileId && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <Button
                        onClick={() => {
                          const profile = ifsProfiles.find(p => p.id === selectedProfileId);
                          if (profile) {
                            // Map IFS Profile format to RouteIFS format
                            const mappedIFS = mapIFSProfileToRouteIFS(profile);
                            setIfs(mappedIFS);
                            toast.success(`Applied profile: ${profile.name}`);
                            setSelectedProfileId('');
                          }
                        }}
                        className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold shadow-lg shadow-green-500/20"
                      >
                        <Sparkles className="w-4 h-4 mr-2" />
                        Apply Selected Profile
                      </Button>
                    </motion.div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8 px-4 bg-[#0a0e1a]/50 rounded-lg border border-dashed border-cyan-500/20">
                  <Coffee className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-sm text-gray-400 mb-1">No profiles yet. Create your first IFS profile!</p>
                  <p className="text-xs text-gray-500">Profiles let you quickly apply service configurations</p>
                </div>
              )}
            </Card>
            
            {/* IFS Cost Display */}
            <Card className="bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border border-yellow-500/20 p-3">
              <div className="flex justify-between">
                <span className="text-sm text-yellow-300">Daily IFS Cost:</span>
                <span className="text-lg font-bold text-yellow-400">${calculateIFSCost().toLocaleString()}</span>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
        
        {/* IFS Profile Creation Modal */}
        <InFlightServiceModal 
          isOpen={isIFSModalOpen}
          onClose={() => setIsIFSModalOpen(false)}
          onSave={(profile) => {
            saveIFSProfile(profile);
            setIsIFSModalOpen(false);
            toast.success(`IFS Profile "${profile.name}" created!`);
          }}
        />
        
        {/* Flight Statistics Modal */}
        <FlightStatisticsModal
          open={isFlightStatsModalOpen}
          onOpenChange={setIsFlightStatsModalOpen}
          route={{
            from: route.from,
            to: route.to,
            distance: route.distance,
            aircraftModel: aircraftModel,
          }}
          fromAirport={fromAirport}
          toAirport={toAirport}
          totalFlights={frequency}
          weeklySchedule={(route as any).weeklySchedule}
        />
      </DialogContent>
    </Dialog>
  );
}