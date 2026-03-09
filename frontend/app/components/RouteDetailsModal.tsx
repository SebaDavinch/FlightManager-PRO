import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { 
  X, Plane, MapPin, DollarSign, TrendingUp, Users, Clock, 
  AlertCircle, Target, Award, Shield, Activity, ChevronDown, ChevronUp,
  UtensilsCrossed, Wifi, ShoppingBag, Luggage, Star, Coffee, Handshake
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Card } from './ui/card';
import { airports, countryFlags } from '../data/gameData';
import { RouteDisplay } from './RouteDisplay';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { CurvedFlightPath } from './CurvedFlightPath';
import { getAllianceBonuses, preloadAllianceBonusesContext } from '../utils/allianceBonuses';
import { useGame } from '../contexts/GameContext';
import 'leaflet/dist/leaflet.css';

interface RouteDetailsModalProps {
  route: {
    id: string;
    from: string;
    to: string;
    distance: number;
    aircraftModel: string;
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
    isNewRoute?: boolean;
  } | null;
  open: boolean;
  onClose: () => void;
  onEdit?: (id: string) => void;
  onOptimize?: (id: string) => void;
  onDelete?: (id: string) => void;
}

interface Competitor {
  id: string;
  airlineName: string;
  airlineCode: string;
  logoUrl?: string;
  ticketPrice: number;
  frequency: number; // flights per day
  marketShare: number; // percentage
  rating: number; // 1-5 stars
}

export function RouteDetailsModal({ 
  route, 
  open, 
  onClose,
  onEdit,
  onOptimize,
  onDelete
}: RouteDetailsModalProps) {
  const { gameState } = useGame();

  useEffect(() => {
    if (!open) return;
    void preloadAllianceBonusesContext(gameState.server || undefined, true);
  }, [open, gameState.server]);

  if (!route) return null;

  const [showIfsDetails, setShowIfsDetails] = useState(false);
  const [showCabinPricing, setShowCabinPricing] = useState(false);

  const fromAirport = airports.find(a => a.code === route.from);
  const toAirport = airports.find(a => a.code === route.to);

  // Calculate flight time based on distance (average speed ~850 km/h)
  const flightTimeHours = Math.floor(route.distance / 850);
  const flightTimeMinutes = Math.round((route.distance / 850 - flightTimeHours) * 60);

  // IFS mock financials (based on distance & cabin mix)
  const isLongHaul = route.distance > 4000;
  const isMediumHaul = route.distance > 1500 && route.distance <= 4000;
  const econPax = route.demand.economy;
  const bizPax = route.demand.business;
  const firstPax = route.demand.firstClass;
  const pePax = route.demand.premiumEconomy;

  const ifsRevenue = {
    food:       Math.round(econPax * (isLongHaul ? 28 : isMediumHaul ? 14 : 6)
                          + pePax * (isLongHaul ? 52 : isMediumHaul ? 28 : 12)
                          + bizPax * (isLongHaul ? 120 : isMediumHaul ? 65 : 28)
                          + firstPax * (isLongHaul ? 280 : isMediumHaul ? 140 : 60)),
    wifi:       Math.round((econPax * 0.35 + pePax * 0.55 + bizPax * 0.8 + firstPax * 0.95) * (isLongHaul ? 22 : isMediumHaul ? 14 : 8)),
    dutyFree:   Math.round((econPax * 0.08 + pePax * 0.15 + bizPax * 0.28 + firstPax * 0.45) * (isLongHaul ? 85 : isMediumHaul ? 55 : 30)),
    baggage:    Math.round(econPax * 0.42 * (isLongHaul ? 35 : isMediumHaul ? 28 : 18)),
    upgrades:   Math.round(econPax * 0.04 * (route.pricing.premiumEconomy - route.pricing.economy) * 0.6),
  };

  const totalIfsRevenue = Object.values(ifsRevenue).reduce((a, b) => a + b, 0);
  const totalIfsCost = Math.round(totalIfsRevenue * (isLongHaul ? 0.48 : isMediumHaul ? 0.44 : 0.38));
  const ifsNetProfit = totalIfsRevenue - totalIfsCost;
  const ifsMargin = Math.round((ifsNetProfit / totalIfsRevenue) * 100);

  const ifsItems = [
    { label: 'Food & Beverages', icon: UtensilsCrossed, color: 'text-amber-400', bgColor: 'bg-amber-500/10 border-amber-500/20', value: ifsRevenue.food },
    { label: 'Wi-Fi & Connectivity', icon: Wifi, color: 'text-blue-400', bgColor: 'bg-blue-500/10 border-blue-500/20', value: ifsRevenue.wifi },
    { label: 'Duty-Free Sales', icon: ShoppingBag, color: 'text-purple-400', bgColor: 'bg-purple-500/10 border-purple-500/20', value: ifsRevenue.dutyFree },
    { label: 'Extra Baggage', icon: Luggage, color: 'text-cyan-400', bgColor: 'bg-cyan-500/10 border-cyan-500/20', value: ifsRevenue.baggage },
    { label: 'Seat Upgrades', icon: Star, color: 'text-emerald-400', bgColor: 'bg-emerald-500/10 border-emerald-500/20', value: ifsRevenue.upgrades },
  ];

  // Cabin pricing config
  const cabinClasses = [
    { key: 'economy',       label: 'Economy',        short: 'Y',  color: 'text-gray-300',   bg: 'bg-gray-500/10 border-gray-500/20',     price: route.pricing.economy,        demand: route.demand.economy },
    { key: 'premiumEconomy',label: 'Prem. Economy',  short: 'W',  color: 'text-sky-400',    bg: 'bg-sky-500/10 border-sky-500/20',       price: route.pricing.premiumEconomy, demand: route.demand.premiumEconomy },
    { key: 'business',      label: 'Business',       short: 'C',  color: 'text-violet-400', bg: 'bg-violet-500/10 border-violet-500/20', price: route.pricing.business,       demand: route.demand.business },
    { key: 'firstClass',    label: 'First Class',    short: 'F',  color: 'text-amber-400',  bg: 'bg-amber-500/10 border-amber-500/20',   price: route.pricing.firstClass,     demand: route.demand.firstClass },
  ].filter(c => c.price > 0);

  // Mock competitors data
  const competitors: Competitor[] = [
    {
      id: '1',
      airlineName: 'SkyLink Airways',
      airlineCode: 'SKL',
      ticketPrice: route.pricing.economy + 20,
      frequency: 2,
      marketShare: 35,
      rating: 4.2
    },
    {
      id: '2',
      airlineName: 'Global Wings',
      airlineCode: 'GLW',
      ticketPrice: route.pricing.economy - 15,
      frequency: 3,
      marketShare: 28,
      rating: 3.8
    },
    {
      id: '3',
      airlineName: 'AeroConnect',
      airlineCode: 'ACN',
      ticketPrice: route.pricing.economy + 5,
      frequency: 1,
      marketShare: 15,
      rating: 4.5
    }
  ];

  // Calculate your market share (remaining percentage)
  const yourMarketShare = 100 - competitors.reduce((sum, c) => sum + c.marketShare, 0);
  const loadFactor = Math.round((route.demand.economy / 300) * 100); // Assuming ~300 seats
  const competitionLevel = competitors.length >= 3 ? 'High' : competitors.length >= 2 ? 'Medium' : 'Low';

  const getCompetitionColor = (level: string) => {
    switch (level) {
      case 'High': return 'text-red-400';
      case 'Medium': return 'text-amber-400';
      case 'Low': return 'text-green-400';
      default: return 'text-gray-400';
    }
  };

  const getLogoGradient = (airlineCode: string) => {
    const gradients = [
      'from-blue-400 to-cyan-500',
      'from-purple-400 to-pink-500',
      'from-green-400 to-emerald-500',
      'from-orange-400 to-red-500',
      'from-indigo-400 to-blue-500'
    ];
    const index = airlineCode.charCodeAt(0) % gradients.length;
    return gradients[index];
  };

  // Alliance bonus for this route
  const allianceBonus = getAllianceBonuses(route.from, route.to, gameState.airline.iata);
  const allianceProfitBonus = allianceBonus.totalBonusPct > 0
    ? Math.round(route.dailyProfit * allianceBonus.totalBonusPct / 100)
    : 0;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl max-h-[90vh] overflow-y-auto bg-[#0a0e1a] border-[#1a1f2e]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-white flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center">
              <Plane className="w-6 h-6 text-white" />
            </div>
            Route Details
          </DialogTitle>
          <DialogDescription className="text-gray-400 mt-2">
            Analysis and management for the route {route.from} to {route.to}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Route Overview */}
          <div className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/20 rounded-xl p-6">
            <RouteDisplay origin={route.from} destination={route.to} showArrow={true} />
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
              <div>
                <p className="text-xs text-gray-400 mb-1">Distance</p>
                <p className="text-lg font-bold text-cyan-400">{route.distance.toLocaleString()} km</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-1">Flight Time</p>
                <p className="text-lg font-bold text-white">{flightTimeHours}h {flightTimeMinutes}m</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-1">Lowest Fare</p>
                <p className="text-lg font-bold text-green-400">${route.pricing.economy}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-1">Status</p>
                <Badge className="bg-green-500/20 text-green-400 border-green-500/50">
                  {route.status}
                </Badge>
              </div>
            </div>

            {/* Cabin Pricing Breakdown */}
            <div className="mt-4">
              <button
                onClick={() => setShowCabinPricing(!showCabinPricing)}
                className="flex items-center gap-2 text-xs text-gray-400 hover:text-white transition-colors group"
              >
                <DollarSign className="w-3.5 h-3.5 text-cyan-500" />
                <span className="font-medium">Cabin Pricing Breakdown</span>
                {showCabinPricing
                  ? <ChevronUp className="w-3.5 h-3.5 group-hover:text-cyan-400 transition-colors" />
                  : <ChevronDown className="w-3.5 h-3.5 group-hover:text-cyan-400 transition-colors" />}
                <span className="text-gray-600">({cabinClasses.length} class{cabinClasses.length !== 1 ? 'es' : ''})</span>
              </button>

              {showCabinPricing && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2"
                >
                  {cabinClasses.map(cls => (
                    <div key={cls.key} className={`rounded-xl border p-3 ${cls.bg}`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className={`text-[10px] font-bold uppercase tracking-widest ${cls.color}`}>{cls.short}</span>
                        <span className="text-[10px] text-gray-500">{cls.demand} pax</span>
                      </div>
                      <p className="text-xs text-gray-400 mb-0.5">{cls.label}</p>
                      <p className={`text-lg font-bold ${cls.color}`}>${cls.price.toLocaleString()}</p>
                      <p className="text-[10px] text-gray-600 mt-1">
                        ~${(cls.price * cls.demand).toLocaleString()} /flight
                      </p>
                    </div>
                  ))}
                </motion.div>
              )}

              {/* Compact pills when collapsed */}
              {!showCabinPricing && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {cabinClasses.map(cls => (
                    <div key={cls.key} className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs ${cls.bg}`}>
                      <span className={`font-bold ${cls.color}`}>{cls.short}</span>
                      <span className="text-gray-400">${cls.price.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Performance Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="bg-[#0f1420] border-[#1a1f2e] p-4">
              <div className="flex items-center gap-3 mb-4">
                <DollarSign className="w-5 h-5 text-green-500" />
                <h3 className="font-bold text-white">Revenue</h3>
              </div>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-400 mb-1">Daily Profit</p>
                  <p className="text-2xl font-bold text-green-500">+${route.dailyProfit.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-400 mb-1">Monthly Estimate</p>
                  <p className="text-lg font-bold text-white">${(route.dailyProfit * 30).toLocaleString()}</p>
                </div>
              </div>
            </Card>

            <Card className="bg-[#0f1420] border-[#1a1f2e] p-4">
              <div className="flex items-center gap-3 mb-4">
                <Users className="w-5 h-5 text-purple-500" />
                <h3 className="font-bold text-white">Demand & Capacity</h3>
              </div>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between mb-2">
                    <p className="text-sm text-gray-400">Load Factor</p>
                    <p className="text-sm font-bold text-purple-400">{loadFactor}%</p>
                  </div>
                  <Progress value={loadFactor} className="h-2" />
                </div>
                <div>
                  <p className="text-sm text-gray-400 mb-1">Daily Passengers</p>
                  <p className="text-lg font-bold text-white">{route.demand.economy}</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Alliance Bonus Card */}
          {allianceBonus.inAlliance && allianceBonus.totalBonusPct > 0 && (
            <Card className="bg-gradient-to-r from-amber-500/[0.06] to-orange-500/[0.04] border-amber-500/20 p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/25 flex items-center justify-center">
                  <Handshake className="w-4.5 h-4.5 text-amber-400" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-white flex items-center gap-2">
                    Alliance Bonus
                    <Badge className="bg-amber-500/15 text-amber-400 border-amber-500/25 border text-[9px] px-1.5 py-0">
                      {allianceBonus.allianceName}
                    </Badge>
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Revenue boost from alliance partner network
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500">Bonus / day</p>
                  <p className="text-lg font-bold text-amber-400">+${allianceProfitBonus.toLocaleString()}</p>
                </div>
              </div>

              <div className="space-y-2">
                {allianceBonus.memberHubBonusPct > 0 && (
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-amber-500/[0.06] border border-amber-500/15">
                    <div className="flex items-center gap-2.5">
                      <MapPin className="w-3.5 h-3.5 text-amber-400" />
                      <div>
                        <span className="text-xs text-white">Member Hub Bonus</span>
                        <p className="text-[10px] text-gray-500">
                          Partner hub: <span className="text-amber-400 font-mono">{allianceBonus.memberHubCode}</span> — {allianceBonus.memberHubAirline}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-amber-400">+{allianceBonus.memberHubBonusPct}%</span>
                  </div>
                )}
                {allianceBonus.codeshareBonusPct > 0 && (
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-amber-500/[0.06] border border-amber-500/15">
                    <div className="flex items-center gap-2.5">
                      <Handshake className="w-3.5 h-3.5 text-amber-400" />
                      <div>
                        <span className="text-xs text-white">Codeshare Agreement</span>
                        <p className="text-[10px] text-gray-500">Partner sells tickets on your flight</p>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-amber-400">+{allianceBonus.codeshareBonusPct}%</span>
                  </div>
                )}
              </div>

              <div className="mt-3 pt-3 border-t border-amber-500/15 flex items-center justify-between">
                <span className="text-xs text-gray-500">Total alliance revenue bonus</span>
                <span className="text-sm font-bold text-amber-400">+{allianceBonus.totalBonusPct}%</span>
              </div>
            </Card>
          )}

          {/* IFS Financial Block */}
          <Card className="bg-[#0f1420] border-[#1a1f2e] overflow-hidden">
            {/* IFS Header */}
            <div className="p-4 border-b border-[#1a1f2e] bg-gradient-to-r from-amber-500/5 to-orange-500/5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                    <Coffee className="w-4.5 h-4.5 text-amber-400" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white">In-Flight Services (IFS)</h3>
                    <p className="text-xs text-gray-500 mt-0.5">Ancillary revenue from cabin services</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-xs text-gray-500">Net / flight</p>
                    <p className={`text-lg font-bold ${ifsNetProfit >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {ifsNetProfit >= 0 ? '+' : ''}${ifsNetProfit.toLocaleString()}
                    </p>
                  </div>
                  <button
                    onClick={() => setShowIfsDetails(!showIfsDetails)}
                    className="w-7 h-7 rounded-lg bg-[#1a1f2e] flex items-center justify-center hover:bg-[#2a3040] transition-colors"
                  >
                    {showIfsDetails
                      ? <ChevronUp className="w-3.5 h-3.5 text-gray-400" />
                      : <ChevronDown className="w-3.5 h-3.5 text-gray-400" />}
                  </button>
                </div>
              </div>

              {/* KPI row */}
              <div className="grid grid-cols-3 gap-3 mt-4">
                <div className="bg-[#0a0e1a] border border-[#1a1f2e] rounded-lg p-2.5 text-center">
                  <p className="text-[10px] text-gray-500 mb-0.5">IFS Revenue</p>
                  <p className="text-sm font-bold text-white">${totalIfsRevenue.toLocaleString()}</p>
                </div>
                <div className="bg-[#0a0e1a] border border-[#1a1f2e] rounded-lg p-2.5 text-center">
                  <p className="text-[10px] text-gray-500 mb-0.5">IFS Cost</p>
                  <p className="text-sm font-bold text-red-400">-${totalIfsCost.toLocaleString()}</p>
                </div>
                <div className="bg-[#0a0e1a] border border-[#1a1f2e] rounded-lg p-2.5 text-center">
                  <p className="text-[10px] text-gray-500 mb-0.5">Margin</p>
                  <p className={`text-sm font-bold ${ifsMargin >= 40 ? 'text-emerald-400' : ifsMargin >= 25 ? 'text-amber-400' : 'text-red-400'}`}>
                    {ifsMargin}%
                  </p>
                </div>
              </div>
            </div>

            {/* IFS Details — collapsible */}
            {showIfsDetails && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="p-4 space-y-2"
              >
                <p className="text-xs text-gray-500 mb-3 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5" />
                  Revenue breakdown per service category (per flight)
                </p>
                {ifsItems.map(item => {
                  const pct = Math.round((item.value / totalIfsRevenue) * 100);
                  return (
                    <div key={item.label} className={`flex items-center gap-3 p-2.5 rounded-lg border ${item.bgColor}`}>
                      <div className={`w-8 h-8 rounded-lg ${item.bgColor} border flex items-center justify-center flex-shrink-0`}>
                        <item.icon className={`w-4 h-4 ${item.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-medium text-white">{item.label}</span>
                          <span className={`text-xs font-bold ${item.color}`}>${item.value.toLocaleString()}</span>
                        </div>
                        <div className="w-full h-1 bg-[#1a1f2e] rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${item.color.replace('text-', 'bg-')}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                      <span className="text-[10px] text-gray-600 w-7 text-right flex-shrink-0">{pct}%</span>
                    </div>
                  );
                })}

                {/* IFS vs Ticket Revenue comparison */}
                <div className="mt-3 pt-3 border-t border-[#1a1f2e]">
                  <p className="text-xs text-gray-500 mb-2">IFS vs Ticket Revenue</p>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-[#1a1f2e] rounded-full overflow-hidden flex">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-l-full"
                        style={{ width: `${Math.round((route.dailyProfit / (route.dailyProfit + totalIfsRevenue)) * 100)}%` }}
                      />
                      <div
                        className="h-full bg-gradient-to-r from-amber-500 to-orange-500"
                        style={{ width: `${Math.round((totalIfsRevenue / (route.dailyProfit + totalIfsRevenue)) * 100)}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-4 mt-2">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-cyan-500" />
                      <span className="text-[10px] text-gray-400">Ticket Revenue</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                      <span className="text-[10px] text-gray-400">IFS Revenue ({Math.round((totalIfsRevenue / (route.dailyProfit + totalIfsRevenue)) * 100)}%)</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </Card>

          {/* Assigned Aircraft */}
          <Card className="bg-[#0f1420] border-[#1a1f2e] p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Plane className="w-5 h-5 text-blue-400" />
                <div>
                  <h3 className="font-bold text-white">Assigned Aircraft</h3>
                  <p className="text-sm text-gray-400 mt-1">{route.aircraftModel}</p>
                </div>
              </div>
              <Button variant="outline" size="sm">
                Change Aircraft
              </Button>
            </div>
          </Card>

          {/* Route Map */}
          {fromAirport && toAirport && (
            <Card className="bg-[#0f1420] border-[#1a1f2e] p-4">
              <div className="flex items-center gap-3 mb-4">
                <MapPin className="w-5 h-5 text-cyan-400" />
                <h3 className="font-bold text-white">Route Visualization</h3>
              </div>
              <div className="relative rounded-lg overflow-hidden border border-[#1a1f2e]" style={{ height: '300px' }}>
                <MapContainer
                  center={[
                    (fromAirport.lat + toAirport.lat) / 2,
                    (fromAirport.lng + toAirport.lng) / 2
                  ]}
                  zoom={3}
                  style={{ height: '100%', width: '100%', background: '#0f1420' }}
                  zoomControl={true}
                  attributionControl={false}
                >
                  <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  />

                  {/* Route Line */}
                  <CurvedFlightPath
                    from={[fromAirport.lat, fromAirport.lng]}
                    to={[toAirport.lat, toAirport.lng]}
                    color="#06b6d4"
                    weight={3}
                    opacity={0.8}
                    animate={true}
                    gradient={true}
                  />

                  {/* Origin Airport Marker */}
                  <CircleMarker
                    center={[fromAirport.lat, fromAirport.lng]}
                    radius={10}
                    pathOptions={{
                      fillColor: '#10b981',
                      fillOpacity: 1,
                      color: '#10b981',
                      weight: 3,
                      opacity: 0.8
                    }}
                  >
                    <Popup>
                      <div className="text-xs">
                        <div className="font-bold text-green-600">{fromAirport.code}</div>
                        <div className="text-gray-700">{fromAirport.city}</div>
                        <div className="text-gray-500">{fromAirport.name}</div>
                        <div className="text-xs text-gray-400 mt-1">Origin Airport</div>
                      </div>
                    </Popup>
                  </CircleMarker>

                  {/* Destination Airport Marker */}
                  <CircleMarker
                    center={[toAirport.lat, toAirport.lng]}
                    radius={10}
                    pathOptions={{
                      fillColor: '#06b6d4',
                      fillOpacity: 1,
                      color: '#06b6d4',
                      weight: 3,
                      opacity: 0.8
                    }}
                  >
                    <Popup>
                      <div className="text-xs">
                        <div className="font-bold text-cyan-600">{toAirport.code}</div>
                        <div className="text-gray-700">{toAirport.city}</div>
                        <div className="text-gray-500">{toAirport.name}</div>
                        <div className="text-xs text-gray-400 mt-1">Destination Airport</div>
                      </div>
                    </Popup>
                  </CircleMarker>
                </MapContainer>
              </div>
              
              {/* Map Legend */}
              <div className="flex items-center justify-center gap-6 mt-3 text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                  <span className="text-gray-400">Origin ({route.from})</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-cyan-500" />
                  <span className="text-gray-400">Destination ({route.to})</span>
                </div>
              </div>
            </Card>
          )}

          <Separator className="bg-[#1a1f2e]" />

          {/* Market Analysis */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Activity className="w-5 h-5 text-cyan-400" />
                Market Analysis
              </h3>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-400">Competition Level:</span>
                <span className={`text-sm font-bold ${getCompetitionColor(competitionLevel)}`}>
                  {competitionLevel}
                </span>
              </div>
            </div>

            {/* Your Market Share */}
            <Card className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border-cyan-500/20 p-4 mb-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center">
                    <Award className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">Your Market Share</p>
                    <p className="text-xl font-bold text-white">{yourMarketShare}%</p>
                  </div>
                </div>
                <Badge className="bg-cyan-500/20 text-cyan-400 border-cyan-500/50">
                  Leader
                </Badge>
              </div>
              <Progress value={yourMarketShare} className="h-2" />
            </Card>

            {/* Competitors List */}
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-gray-400 flex items-center gap-2">
                <Target className="w-4 h-4" />
                Competitors on this Route ({competitors.length})
              </h4>
              
              {competitors.map((competitor, index) => (
                <motion.div
                  key={competitor.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="bg-[#0f1420] border-[#1a1f2e] p-4 hover:border-cyan-500/30 transition-all">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 flex-1">
                        {/* Airline Logo */}
                        <div className={`w-12 h-12 bg-gradient-to-br ${getLogoGradient(competitor.airlineCode)} rounded-lg flex items-center justify-center`}>
                          <span className="text-white font-bold text-sm">{competitor.airlineCode}</span>
                        </div>

                        {/* Airline Info */}
                        <div className="flex-1">
                          <p className="font-bold text-white">{competitor.airlineName}</p>
                          <div className="flex items-center gap-4 mt-1">
                            <span className="text-xs text-gray-400">
                              {competitor.frequency} flight{competitor.frequency > 1 ? 's' : ''}/day
                            </span>
                            <div className="flex items-center gap-1">
                              {[...Array(5)].map((_, i) => (
                                <span
                                  key={i}
                                  className={`text-xs ${
                                    i < Math.floor(competitor.rating) ? 'text-amber-400' : 'text-gray-600'
                                  }`}
                                >
                                  ★
                                </span>
                              ))}
                              <span className="text-xs text-gray-400 ml-1">
                                {competitor.rating}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Price Comparison */}
                        <div className="text-right">
                          <p className="text-sm text-gray-400">Ticket Price</p>
                          <p className={`text-lg font-bold ${
                            competitor.ticketPrice > route.pricing.economy 
                              ? 'text-green-400' 
                              : competitor.ticketPrice < route.pricing.economy 
                              ? 'text-red-400' 
                              : 'text-white'
                          }`}>
                            ${competitor.ticketPrice}
                          </p>
                          {competitor.ticketPrice !== route.pricing.economy && (
                            <p className="text-xs text-gray-500">
                              {competitor.ticketPrice > route.pricing.economy ? '+' : ''}
                              ${competitor.ticketPrice - route.pricing.economy}
                            </p>
                          )}
                        </div>

                        {/* Market Share */}
                        <div className="text-right min-w-[80px]">
                          <p className="text-sm text-gray-400 mb-1">Share</p>
                          <p className="text-lg font-bold text-purple-400">{competitor.marketShare}%</p>
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>

          <Separator className="bg-[#1a1f2e]" />

          {/* Action Buttons */}
          <div className="flex items-center justify-between gap-3">
            <Button
              variant="outline"
              className="text-red-400 border-red-500/50 hover:bg-red-500/10"
              onClick={() => onDelete?.(route.id)}
            >
              Delete Route
            </Button>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => onEdit?.(route.id)}
              >
                Edit Route
              </Button>
              <Button
                className="bg-cyan-600 hover:bg-cyan-700"
                onClick={() => onOptimize?.(route.id)}
              >
                Optimize Route
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}