import { useState, useContext } from 'react';
import { motion } from 'motion/react';
import { MapPin, TrendingUp, DollarSign, Users, Plane, Package, Fuel, Sparkles, Handshake } from 'lucide-react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { EditRouteDialog } from './EditRouteDialog';
import { calculateFuelSavings } from '../utils/fuelPriceSystem';
import { aircraftDatabase } from '../data/gameData';
import { GameContext } from '../contexts/GameContext';

interface AllianceBonusInfo {
  totalBonusPct: number;
  memberHubCode: string | null;
  memberHubAirline: string | null;
  codeshareBonusPct: number;
  codeshareEnabled: boolean;
  allianceName: string;
}

interface RouteCardProps {
  route: {
    id: string;
    from: string;
    to: string;
    distance: number;
    aircraftModel: string;
    routeType?: 'passenger' | 'cargo';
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
    loadFactor?: {
      economy: number;
      premiumEconomy: number;
      business: number;
      firstClass: number;
      overall: number;
    };
    cargo?: {
      capacity: number;
      demand: number;
      pricePerKg: number;
      loadFactor: number;
    };
    dailyProfit: number;
    status: 'active' | 'inactive';
    isNewRoute?: boolean;
  };
  fromAirport: {
    code: string;
    city: string;
    country: string;
    countryCode?: string;
    name: string;
  };
  toAirport: {
    code: string;
    city: string;
    country: string;
    countryCode?: string;
    name: string;
  };
  onViewDetails: () => void;
  onOptimize: () => void;
  allianceBonus?: AllianceBonusInfo;
}

const cityImages: Record<string, string> = {
  'Dubai': 'https://images.unsplash.com/photo-1651063820152-d3e7a27b4d2b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  'Hong Kong': 'https://images.unsplash.com/photo-1593994602882-15796926cd46?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  'New York': 'https://images.unsplash.com/photo-1661323109573-dac64fcd8b4b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  'Los Angeles': 'https://images.unsplash.com/photo-1607505154912-59432ff1f615?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  'London': 'https://images.unsplash.com/photo-1672243681582-cebc8c8466e1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  'Paris': 'https://images.unsplash.com/photo-1753146364600-4597b2b03dda?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  'Moscow': 'https://images.unsplash.com/photo-1702989000592-dba16c934ec1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  'Tokyo': 'https://images.unsplash.com/photo-1583915223588-7d88ebf23414?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  'Singapore': 'https://images.unsplash.com/photo-1727880676753-9ba90268d3ce?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  'Chicago': 'https://images.unsplash.com/photo-1665285256267-10c02a362298?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  'Miami': 'https://images.unsplash.com/photo-1653795163974-2282e54207d9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  'San Francisco': 'https://images.unsplash.com/photo-1495511167051-13bb07bde85b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  'Frankfurt': 'https://images.unsplash.com/photo-1564613655478-0e0ec220b23f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  'Amsterdam': 'https://images.unsplash.com/photo-1598286612874-30b8a4cade3d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  'Sydney': 'https://images.unsplash.com/photo-1523059623039-a9ed027e7fad?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  'Seoul': 'https://images.unsplash.com/photo-1651836170607-0087a4b324e0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  'Bangkok': 'https://images.unsplash.com/photo-1731239027673-1a5c6cd61380?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
};

const getCityImage = (city: string): string =>
  cityImages[city] || `https://images.unsplash.com/photo-1436491865332-7a61a109cc05?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080`;

export function RouteCard({ route, fromAirport, toAirport, onViewDetails, onOptimize, allianceBonus }: RouteCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [currentRoute, setCurrentRoute] = useState(route);
  const gameContext = useContext(GameContext);
  const gameState = gameContext?.gameState;
  const fuelPriceData = gameContext?.fuelPriceData;

  const fuelSavingsData = (() => {
    if (!gameState || currentRoute.status !== 'active') return null;
    const aircraftId = (currentRoute as any).aircraftId || currentRoute.aircraftModel || '';
    const aircraft = aircraftDatabase.find(
      a => a.id === aircraftId || a.model === aircraftId || a.model === currentRoute.aircraftModel
    );
    if (!aircraft) return null;
    const fuelConsumptionPer100km = aircraft.fuelConsumption * 100;
    const marketPrice = fuelPriceData?.currentPrice || gameState.fuelPrice?.currentPrice || 0;
    const avgPurchasePrice = gameState.fuelReserves?.avgPurchasePrice || 0;
    const reserveGallons = gameState.fuelReserves?.currentGallons || 0;
    if (marketPrice <= 0) return null;
    return calculateFuelSavings(currentRoute.distance, fuelConsumptionPer100km, marketPrice, avgPurchasePrice, reserveGallons);
  })();

  const handleSaveRoute = (updatedRoute: any) => {
    setCurrentRoute(updatedRoute);
    onOptimize();
  };

  const calculatePassengerStats = () => {
    if (currentRoute.routeType === 'cargo' || !currentRoute.loadFactor) return null;
    const passengers = {
      economy: Math.round(currentRoute.demand.economy * currentRoute.loadFactor.economy / 100),
      premiumEconomy: Math.round(currentRoute.demand.premiumEconomy * currentRoute.loadFactor.premiumEconomy / 100),
      business: Math.round(currentRoute.demand.business * currentRoute.loadFactor.business / 100),
      firstClass: Math.round(currentRoute.demand.firstClass * currentRoute.loadFactor.firstClass / 100),
    };
    const totalPassengers = passengers.economy + passengers.premiumEconomy + passengers.business + passengers.firstClass;
    const totalCapacity = currentRoute.demand.economy + currentRoute.demand.premiumEconomy + currentRoute.demand.business + currentRoute.demand.firstClass;
    return { totalPassengers, totalCapacity, loadFactor: currentRoute.loadFactor.overall };
  };

  const passengerStats = calculatePassengerStats();

  return (
    <>
      <EditRouteDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        route={currentRoute}
        fromAirport={fromAirport}
        toAirport={toAirport}
        onSave={handleSaveRoute}
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        whileHover={{ y: -5 }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="group relative"
      >
        <motion.div
          className="absolute -inset-[1px] rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{ background: 'linear-gradient(90deg, #06b6d4, #8b5cf6, #ec4899, #06b6d4)', backgroundSize: '200% 200%' }}
          animate={isHovered ? { backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] } : {}}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
        />

        <div className="relative h-full overflow-hidden rounded-2xl bg-[#0f1420] border-2 border-transparent transition-all duration-500 group-hover:shadow-2xl group-hover:shadow-cyan-500/20">
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-sm" />
          <div className="absolute inset-[2px] rounded-2xl bg-[#0f1420]" />

          <motion.div
            className="absolute inset-0 z-30 pointer-events-none"
            initial={{ x: '-100%' }}
            animate={isHovered ? { x: '200%' } : { x: '-100%' }}
            transition={{ duration: 1.5, ease: 'easeInOut' }}
          >
            <div className="h-full w-1/3 bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-12" />
          </motion.div>

          <div className="relative h-full flex flex-col">
            {/* Split Image Header */}
            <div className="relative h-48 overflow-hidden">
              <div className="absolute left-0 top-0 w-[70%] h-full overflow-hidden">
                <ImageWithFallback
                  src={getCityImage(fromAirport.city)}
                  alt={fromAirport.city}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  style={{
                    maskImage: 'linear-gradient(to right, black 30%, rgba(0,0,0,0.5) 60%, transparent 100%)',
                    WebkitMaskImage: 'linear-gradient(to right, black 30%, rgba(0,0,0,0.5) 60%, transparent 100%)',
                  }}
                />
              </div>
              <div className="absolute right-0 top-0 w-[70%] h-full overflow-hidden">
                <ImageWithFallback
                  src={getCityImage(toAirport.city)}
                  alt={toAirport.city}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  style={{
                    maskImage: 'linear-gradient(to left, black 30%, rgba(0,0,0,0.5) 60%, transparent 100%)',
                    WebkitMaskImage: 'linear-gradient(to left, black 30%, rgba(0,0,0,0.5) 60%, transparent 100%)',
                  }}
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 via-purple-500/20 to-purple-500/5 pointer-events-none" />
              <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-[#0f1420] to-transparent z-10" />

              {currentRoute.isNewRoute && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="absolute top-4 right-4 z-20"
                >
                  <div className="relative">
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-cyan-400/40 to-purple-400/40 blur-md rounded-lg"
                      animate={{ opacity: [0.4, 0.6, 0.4] }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                    />
                    <div className="relative flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-cyan-500/20 via-purple-500/20 to-cyan-500/20 rounded-lg border border-cyan-400/30 shadow-lg backdrop-blur-sm">
                      <motion.div animate={{ rotate: 360 }} transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}>
                        <Sparkles className="w-4 h-4 text-cyan-400" />
                      </motion.div>
                      <span className="text-xs font-bold text-cyan-300 tracking-wide uppercase">New Route</span>
                    </div>
                  </div>
                  <div className="mt-1 text-center">
                    <p className="text-[10px] text-cyan-400/80 bg-black/40 backdrop-blur-sm px-2 py-0.5 rounded">Awaiting calculation</p>
                  </div>
                </motion.div>
              )}

              <div className="absolute bottom-4 left-4 z-20">
                <div className="flex items-center gap-2 mb-1">
                  <MapPin className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs text-cyan-300 font-medium">FROM</span>
                </div>
                <h3 className="text-xl font-bold text-white">{fromAirport.city}</h3>
                <p className="text-sm text-gray-300">{fromAirport.code}</p>
              </div>

              <div className="absolute bottom-4 right-4 text-right z-20">
                <div className="flex items-center justify-end gap-2 mb-1">
                  <span className="text-xs text-purple-300 font-medium">TO</span>
                  <MapPin className="w-4 h-4 text-purple-400" />
                </div>
                <h3 className="text-xl font-bold text-white">{toAirport.city}</h3>
                <p className="text-sm text-gray-300">{toAirport.code}</p>
              </div>
            </div>

            {/* Stats + Info */}
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-4 gap-4">
                <motion.div whileHover={{ scale: 1.05 }} className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 rounded-xl p-3 border border-cyan-500/20">
                  <div className="flex items-center gap-2 mb-1">
                    <TrendingUp className="w-4 h-4 text-cyan-400" />
                    <span className="text-xs text-cyan-300">Distance</span>
                  </div>
                  <p className="text-lg font-bold text-white">{currentRoute.distance.toLocaleString()}</p>
                  <p className="text-xs text-gray-400">km</p>
                </motion.div>

                <motion.div whileHover={{ scale: 1.05 }} className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 rounded-xl p-3 border border-green-500/20">
                  <div className="flex items-center gap-2 mb-1">
                    <DollarSign className="w-4 h-4 text-green-400" />
                    <span className="text-xs text-green-300">Ticket</span>
                  </div>
                  <p className="text-lg font-bold text-white">${currentRoute.pricing.economy}</p>
                  <p className="text-xs text-gray-400">per seat</p>
                </motion.div>

                <motion.div whileHover={{ scale: 1.05 }} className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-xl p-3 border border-purple-500/20">
                  <div className="flex items-center gap-2 mb-1">
                    <Users className="w-4 h-4 text-purple-400" />
                    <span className="text-xs text-purple-300">Passengers</span>
                  </div>
                  <p className="text-lg font-bold text-white">
                    {currentRoute.demand.economy + currentRoute.demand.premiumEconomy + currentRoute.demand.business + currentRoute.demand.firstClass}
                  </p>
                  <p className="text-xs text-gray-400">daily</p>
                </motion.div>

                <motion.div whileHover={{ scale: 1.05 }} className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 rounded-xl p-3 border border-yellow-500/20">
                  <div className="flex items-center gap-2 mb-1">
                    <DollarSign className="w-4 h-4 text-yellow-400" />
                    <span className="text-xs text-yellow-300">Profit</span>
                  </div>
                  <p className="text-lg font-bold text-green-400">+${currentRoute.dailyProfit.toLocaleString()}</p>
                  <p className="text-xs text-gray-400">daily</p>
                </motion.div>
              </div>

              {/* Aircraft + Status */}
              <div className="flex items-center justify-between pt-4 border-t border-[#1a1f2e]">
                <div className="flex items-center gap-3">
                  <div className="bg-cyan-500/10 p-2 rounded-lg border border-cyan-500/20">
                    <Plane className="w-5 h-5 text-cyan-400" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Assigned Aircraft</p>
                    <p className="text-sm font-medium text-white">{currentRoute.aircraftModel}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {allianceBonus && allianceBonus.totalBonusPct > 0 && (
                    <Badge
                      className="bg-amber-500/15 text-amber-400 border-amber-500/30 border gap-1 text-[10px] px-2 py-0.5"
                      title={`${allianceBonus.allianceName}: +${allianceBonus.totalBonusPct}% profit bonus`}
                    >
                      <Handshake className="w-3 h-3" />
                      +{allianceBonus.totalBonusPct}%
                    </Badge>
                  )}
                  <Badge className={currentRoute.status === 'active' ? 'bg-green-500/20 text-green-400 border-green-500/50' : 'bg-gray-500/20 text-gray-400 border-gray-500/50'}>
                    {currentRoute.status}
                  </Badge>
                </div>
              </div>

              {/* Load Factor */}
              {currentRoute.routeType === 'cargo' && currentRoute.cargo ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="p-4 bg-gradient-to-br from-orange-500/10 via-amber-500/10 to-yellow-500/10 rounded-xl border border-orange-500/30"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="bg-orange-500/20 p-2.5 rounded-lg border border-orange-500/30">
                        <Package className="w-5 h-5 text-orange-400" />
                      </div>
                      <div>
                        <p className="text-xs text-orange-300/70 mb-0.5">Cargo / Flight</p>
                        <div className="flex items-baseline gap-2">
                          <span className="text-2xl font-bold text-white">
                            {(currentRoute.cargo.capacity * currentRoute.cargo.loadFactor / 100 / 1000).toFixed(1)}
                          </span>
                          <span className="text-sm text-gray-400">/ {(currentRoute.cargo.capacity / 1000).toFixed(1)} tons</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-xs text-orange-300/70">Load Factor</span>
                      <div className={`px-4 py-2 rounded-lg font-bold text-xl border-2 ${
                        currentRoute.cargo.loadFactor >= 80 ? 'bg-green-500/20 text-green-400 border-green-500/50' :
                        currentRoute.cargo.loadFactor >= 60 ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50' :
                        'bg-red-500/20 text-red-400 border-red-500/50'
                      }`}>
                        {currentRoute.cargo.loadFactor}%
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 h-2.5 bg-gray-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${currentRoute.cargo.loadFactor}%` }}
                      transition={{ duration: 1, delay: 0.3 }}
                      className={`h-full rounded-full ${
                        currentRoute.cargo.loadFactor >= 80 ? 'bg-gradient-to-r from-green-500 via-emerald-500 to-green-500' :
                        currentRoute.cargo.loadFactor >= 60 ? 'bg-gradient-to-r from-yellow-500 via-orange-500 to-yellow-500' :
                        'bg-gradient-to-r from-red-500 via-orange-500 to-red-500'
                      }`}
                    />
                  </div>
                </motion.div>
              ) : passengerStats ? (
                <>
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="p-4 bg-gradient-to-br from-indigo-500/10 via-blue-500/10 to-cyan-500/10 rounded-xl border border-blue-500/30"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="bg-blue-500/20 p-2.5 rounded-lg border border-blue-500/30">
                          <Users className="w-5 h-5 text-blue-400" />
                        </div>
                        <div>
                          <p className="text-xs text-blue-300/70 mb-0.5">Passengers / Flight</p>
                          <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-bold text-white">{passengerStats.totalPassengers}</span>
                            <span className="text-sm text-gray-400">/ {passengerStats.totalCapacity}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className="text-xs text-blue-300/70">Load Factor</span>
                        <div className={`px-4 py-2 rounded-lg font-bold text-xl border-2 ${
                          passengerStats.loadFactor >= 80 ? 'bg-green-500/20 text-green-400 border-green-500/50' :
                          passengerStats.loadFactor >= 60 ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50' :
                          'bg-red-500/20 text-red-400 border-red-500/50'
                        }`}>
                          {passengerStats.loadFactor}%
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 h-2.5 bg-gray-800 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${passengerStats.loadFactor}%` }}
                        transition={{ duration: 1, delay: 0.3 }}
                        className={`h-full rounded-full ${
                          passengerStats.loadFactor >= 80 ? 'bg-gradient-to-r from-green-500 via-emerald-500 to-green-500' :
                          passengerStats.loadFactor >= 60 ? 'bg-gradient-to-r from-yellow-500 via-orange-500 to-yellow-500' :
                          'bg-gradient-to-r from-red-500 via-orange-500 to-red-500'
                        }`}
                      />
                    </div>
                  </motion.div>

                  {currentRoute.loadFactor && (
                    <div className="space-y-2 p-4 bg-blue-500/5 rounded-lg border border-blue-500/20">
                      <div className="flex items-center gap-2 mb-3">
                        <Users className="w-4 h-4 text-blue-400" />
                        <span className="text-sm font-semibold text-blue-300">Load Factor by Class</span>
                      </div>
                      <div className="space-y-2">
                        {currentRoute.demand.firstClass > 0 && (
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-yellow-300">First Class</span>
                              <span className="font-semibold text-yellow-400">{currentRoute.loadFactor.firstClass}%</span>
                            </div>
                            <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                              <motion.div initial={{ width: 0 }} animate={{ width: `${currentRoute.loadFactor.firstClass}%` }} transition={{ duration: 0.8, delay: 0.1 }}
                                className={`h-full rounded-full ${currentRoute.loadFactor.firstClass >= 70 ? 'bg-gradient-to-r from-green-500 to-emerald-500' : currentRoute.loadFactor.firstClass >= 50 ? 'bg-gradient-to-r from-yellow-500 to-orange-500' : 'bg-gradient-to-r from-red-500 to-orange-500'}`} />
                            </div>
                          </div>
                        )}
                        {currentRoute.demand.business > 0 && (
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-cyan-300">Business Class</span>
                              <span className="font-semibold text-cyan-400">{currentRoute.loadFactor.business}%</span>
                            </div>
                            <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                              <motion.div initial={{ width: 0 }} animate={{ width: `${currentRoute.loadFactor.business}%` }} transition={{ duration: 0.8, delay: 0.2 }}
                                className={`h-full rounded-full ${currentRoute.loadFactor.business >= 70 ? 'bg-gradient-to-r from-green-500 to-emerald-500' : currentRoute.loadFactor.business >= 50 ? 'bg-gradient-to-r from-yellow-500 to-orange-500' : 'bg-gradient-to-r from-red-500 to-orange-500'}`} />
                            </div>
                          </div>
                        )}
                        {currentRoute.demand.premiumEconomy > 0 && (
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-purple-300">Premium Economy</span>
                              <span className="font-semibold text-purple-400">{currentRoute.loadFactor.premiumEconomy}%</span>
                            </div>
                            <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                              <motion.div initial={{ width: 0 }} animate={{ width: `${currentRoute.loadFactor.premiumEconomy}%` }} transition={{ duration: 0.8, delay: 0.3 }}
                                className={`h-full rounded-full ${currentRoute.loadFactor.premiumEconomy >= 70 ? 'bg-gradient-to-r from-green-500 to-emerald-500' : currentRoute.loadFactor.premiumEconomy >= 50 ? 'bg-gradient-to-r from-yellow-500 to-orange-500' : 'bg-gradient-to-r from-red-500 to-orange-500'}`} />
                            </div>
                          </div>
                        )}
                        {currentRoute.demand.economy > 0 && (
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-blue-300">Economy</span>
                              <span className="font-semibold text-blue-400">{currentRoute.loadFactor.economy}%</span>
                            </div>
                            <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                              <motion.div initial={{ width: 0 }} animate={{ width: `${currentRoute.loadFactor.economy}%` }} transition={{ duration: 0.8, delay: 0.4 }}
                                className={`h-full rounded-full ${currentRoute.loadFactor.economy >= 70 ? 'bg-gradient-to-r from-green-500 to-emerald-500' : currentRoute.loadFactor.economy >= 50 ? 'bg-gradient-to-r from-yellow-500 to-orange-500' : 'bg-gradient-to-r from-red-500 to-orange-500'}`} />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </>
              ) : null}

              {/* Fuel Savings */}
              {fuelSavingsData && fuelSavingsData.savings > 0 && fuelSavingsData.useOwnFuel && (
                <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-green-500/5 to-emerald-500/5 rounded-xl border border-green-500/20">
                  <div className="bg-green-500/15 p-2 rounded-lg border border-green-500/20">
                    <Fuel className="w-4 h-4 text-green-400" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-green-400 font-medium">Fuel Savings</span>
                      <span className="text-[10px] text-gray-500">{Math.round(fuelSavingsData.gallonsNeeded).toLocaleString()} gal/flight</span>
                    </div>
                    <div className="flex items-baseline gap-2 mt-0.5">
                      <span className="text-sm text-green-400 font-bold">-${Math.round(fuelSavingsData.savings).toLocaleString()}</span>
                      <span className="text-[10px] text-green-500">({fuelSavingsData.savingsPercent.toFixed(1)}% vs market)</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-gray-500">Market</div>
                    <div className="text-xs text-gray-400 line-through">${Math.round(fuelSavingsData.marketCost).toLocaleString()}</div>
                    <div className="text-xs text-green-400 font-bold">${Math.round(fuelSavingsData.ownFuelCost).toLocaleString()}</div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-2 pt-2">
                <Button
                  variant="outline"
                  className="flex-1 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/20 hover:border-cyan-500/50"
                  onClick={onViewDetails}
                >
                  View Details
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-purple-500/30 text-purple-300 hover:bg-purple-500/20 hover:border-purple-500/50"
                  onClick={() => setIsEditDialogOpen(true)}
                >
                  Edit Route
                </Button>
              </div>
            </div>

            <motion.div
              className="absolute top-0 right-0 w-32 h-32 opacity-0 group-hover:opacity-20"
              style={{ background: 'radial-gradient(circle at top right, #06b6d4, transparent)' }}
              animate={isHovered ? { scale: [1, 1.2, 1], opacity: [0.2, 0.3, 0.2] } : {}}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            />
          </div>
        </div>
      </motion.div>
    </>
  );
}
