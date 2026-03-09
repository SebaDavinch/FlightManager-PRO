import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect } from 'react';
import { 
  X, Plane, MapPin, Globe, Building2, 
  ArrowRight, Activity, Route,
  Navigation, Network, Crown, DollarSign
} from 'lucide-react';
import { Badge } from './ui/badge';
import { LiveRoute } from '../data/mockAirlines';
import { Airport } from '../data/airports';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useGame } from '../contexts/GameContext';
import { 
  airports as gameAirports, 
  PlayerHub, 
  HUB_OPENING_COSTS, 
  HUB_MONTHLY_BASE_COST 
} from '../data/gameData';
import { toast } from 'sonner';

// City images for airport panels
const AIRPORT_IMAGES: Record<string, string> = {
  "New York": "https://images.unsplash.com/photo-1500632907344-a073709b2448?q=80&w=600&auto=format&fit=crop",
  "London": "https://images.unsplash.com/photo-1663957285421-af9ca450e2ce?q=80&w=600&auto=format&fit=crop",
  "Tokyo": "https://images.unsplash.com/photo-1740313503651-2dc67b10fe5f?q=80&w=600&auto=format&fit=crop",
  "Paris": "https://images.unsplash.com/photo-1610872019109-8d00b2b96f54?q=80&w=600&auto=format&fit=crop",
  "Dubai": "https://images.unsplash.com/photo-1693946953973-3d9ddaf7a977?q=80&w=600&auto=format&fit=crop",
  "Singapore": "https://images.unsplash.com/photo-1652798089727-93aae7b1cb49?q=80&w=600&auto=format&fit=crop",
  "Los Angeles": "https://images.unsplash.com/photo-1534190760961-74e8c1c5c3da?q=80&w=600&auto=format&fit=crop",
  "Chicago": "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?q=80&w=600&auto=format&fit=crop",
  "Sydney": "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?q=80&w=600&auto=format&fit=crop",
  "Istanbul": "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?q=80&w=600&auto=format&fit=crop",
  "Moscow": "https://images.unsplash.com/photo-1513326738677-b964603b136d?q=80&w=600&auto=format&fit=crop",
  "Seoul": "https://images.unsplash.com/photo-1534274988757-a28bf1a57c17?q=80&w=600&auto=format&fit=crop",
  "Bangkok": "https://images.unsplash.com/photo-1508009603885-50cf7c579365?q=80&w=600&auto=format&fit=crop",
  "Hong Kong": "https://images.unsplash.com/photo-1536599018102-9f803c140fc1?q=80&w=600&auto=format&fit=crop",
  "Miami": "https://images.unsplash.com/photo-1506966953602-c20cc11f75e3?q=80&w=600&auto=format&fit=crop",
  "São Paulo": "https://images.unsplash.com/photo-1543059080-f9b1272213d5?q=80&w=600&auto=format&fit=crop",
  "Cairo": "https://images.unsplash.com/photo-1572252009286-268acec5ca0a?q=80&w=600&auto=format&fit=crop",
  "Amsterdam": "https://images.unsplash.com/photo-1534351590666-13e3e96b5017?q=80&w=600&auto=format&fit=crop",
  "Frankfurt": "https://images.unsplash.com/photo-1467269204594-9661b134dd2b?q=80&w=600&auto=format&fit=crop",
};

const getDefaultImage = (city: string) => {
  const defaults = [
    "https://images.unsplash.com/photo-1641242190206-a7ce7fafb5ad?q=80&w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1519501025264-65ba15a82390?q=80&w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?q=80&w=600&auto=format&fit=crop",
  ];
  let hash = 0;
  for (let i = 0; i < city.length; i++) hash = city.charCodeAt(i) + ((hash << 5) - hash);
  return defaults[Math.abs(hash) % defaults.length];
};

const getCityImage = (city: string) => {
  if (AIRPORT_IMAGES[city]) return AIRPORT_IMAGES[city];
  for (const [key, url] of Object.entries(AIRPORT_IMAGES)) {
    if (city.includes(key) || key.includes(city)) return url;
  }
  return getDefaultImage(city);
};

const getCountryFlag = (country: string) => {
  const flags: Record<string, string> = {
    'USA': '🇺🇸', 'Canada': '🇨🇦', 'Mexico': '🇲🇽', 'UK': '🇬🇧', 'France': '🇫🇷',
    'Germany': '🇩🇪', 'Netherlands': '🇳🇱', 'Spain': '🇪🇸', 'Italy': '🇮🇹', 'Russia': '🇷🇺',
    'Turkey': '🇹🇷', 'UAE': '🇦🇪', 'Japan': '🇯🇵', 'South Korea': '🇰🇷', 'Singapore': '🇸🇬',
    'China': '🇨🇳', 'Thailand': '🇹🇭', 'Malaysia': '🇲🇾', 'India': '🇮🇳', 'Australia': '🇦🇺',
    'New Zealand': '🇳🇿', 'Brazil': '🇧🇷', 'Argentina': '🇦🇷', 'Colombia': '🇨🇴', 'Peru': '🇵🇪',
    'Chile': '🇨🇱', 'South Africa': '🇿🇦', 'Egypt': '🇪🇬', 'Ethiopia': '🇪🇹', 'Kenya': '🇰🇪',
    'Nigeria': '🇳🇬', 'Sweden': '🇸🇪',
  };
  return flags[country] || '🌍';
};

interface AirportInfoPanelProps {
  isOpen: boolean;
  onClose: () => void;
  airport: Airport | null;
  routes: LiveRoute[];
  onRouteClick: (route: LiveRoute) => void;
  onAirportNavigate: (code: string) => void;
}

export function AirportInfoPanel({ 
  isOpen, onClose, airport, routes, onRouteClick, onAirportNavigate 
}: AirportInfoPanelProps) {
  const { gameState, updateGameState } = useGame();
  const [showHubConfirm, setShowHubConfirm] = useState(false);

  // Reset confirm state when airport changes
  useEffect(() => {
    setShowHubConfirm(false);
  }, [airport?.code]);

  if (!airport) return null;

  // Routes from/to this airport
  const airportRoutes = routes.filter(r => r.from === airport.code || r.to === airport.code);
  const departures = routes.filter(r => r.from === airport.code);
  const arrivals = routes.filter(r => r.to === airport.code);

  // Connected airports
  const connectedAirports = new Set<string>();
  airportRoutes.forEach(r => {
    if (r.from === airport.code) connectedAirports.add(r.to);
    if (r.to === airport.code) connectedAirports.add(r.from);
  });

  // Airlines operating here
  const airlines = new Map<string, { name: string; iata: string; color: string; count: number }>();
  airportRoutes.forEach(r => {
    const existing = airlines.get(r.airlineId);
    if (existing) {
      existing.count++;
    } else {
      airlines.set(r.airlineId, { name: r.airlineName, iata: r.airlineIata, color: r.airlineColor, count: 1 });
    }
  });

  // Hub tier (based on routes, visual only)
  const tier = airportRoutes.length >= 15 ? 'Major Hub' 
    : airportRoutes.length >= 8 ? 'International' 
    : airportRoutes.length >= 3 ? 'Regional' 
    : 'Local';

  const tierColor = tier === 'Major Hub' ? 'text-amber-400 bg-amber-500/10 border-amber-500/30'
    : tier === 'International' ? 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30'
    : tier === 'Regional' ? 'text-violet-400 bg-violet-500/10 border-violet-500/30'
    : 'text-gray-400 bg-gray-500/10 border-gray-500/30';

  // Hub status
  const isMainHub = gameState.airline.hubAirport === airport.code;
  const existingHubs = gameState.hubs || [];
  const playerHub = existingHubs.find(h => h.airportCode === airport.code);
  const isPlayerHub = isMainHub || !!playerHub;

  // Get airport size from gameData for cost calculation
  const gameAirport = gameAirports.find(a => a.code === airport.code);
  const airportSize = gameAirport?.size || 'regional';
  const openingCost = HUB_OPENING_COSTS[airportSize] || 300000;
  const monthlyBaseCost = HUB_MONTHLY_BASE_COST[airportSize] || 12000;

  const handleOpenHub = () => {
    if (gameState.cash < openingCost) {
      toast.error('Insufficient funds', { 
        description: `You need $${openingCost.toLocaleString()} to open a hub here.` 
      });
      return;
    }

    const newHub: PlayerHub = {
      id: `hub-${Date.now()}`,
      airportCode: airport.code,
      airportName: airport.name,
      city: airport.city,
      country: airport.country,
      isMainHub: false,
      openedDate: { ...gameState.date },
      facilities: [],
      totalInvested: openingCost,
      monthlyBaseCost: monthlyBaseCost,
    };

    updateGameState({
      hubs: [...existingHubs, newHub],
      cash: gameState.cash - openingCost,
    });

    toast.success(`Hub opened at ${airport.code}!`, {
      description: `${airport.city}, ${airport.country} — $${openingCost.toLocaleString()} | $${monthlyBaseCost.toLocaleString()}/mo`,
    });
    setShowHubConfirm(false);
  };

  const facilityCount = playerHub?.facilities.length || 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="absolute top-0 left-0 bottom-0 z-[2000] w-[380px] max-w-[90vw] bg-[#0f1420]/95 backdrop-blur-xl border-r border-[#1e2538] shadow-2xl shadow-black/50 flex flex-col overflow-hidden"
          initial={{ x: -400, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -400, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        >
          {/* Hero Image */}
          <div className="relative h-44 flex-shrink-0 overflow-hidden">
            <ImageWithFallback
              src={getCityImage(airport.city)}
              alt={airport.city}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0f1420] via-[#0f1420]/40 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0f1420]/30 to-transparent" />
            
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-3 right-3 p-2 bg-black/40 backdrop-blur-sm rounded-lg text-white/80 hover:text-white hover:bg-black/60 transition-all"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Hub badge overlay */}
            {isPlayerHub && (
              <div className="absolute top-3 left-3">
                <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg backdrop-blur-sm text-xs font-bold ${
                  isMainHub
                    ? 'bg-purple-500/30 text-purple-300 border border-purple-500/40'
                    : 'bg-cyan-500/30 text-cyan-300 border border-cyan-500/40'
                }`}>
                  {isMainHub ? <Crown className="w-3 h-3" /> : <Network className="w-3 h-3" />}
                  {isMainHub ? 'Main Hub' : 'Your Hub'}
                </div>
              </div>
            )}

            {/* Airport Code Overlay */}
            <div className="absolute bottom-3 left-4 right-4">
              <div className="flex items-end gap-3">
                <div className="text-5xl select-none">{getCountryFlag(airport.country)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-3xl font-black text-white tracking-tight">{airport.code}</span>
                    <Badge className={`text-[10px] border ${tierColor}`}>{tier}</Badge>
                  </div>
                  <p className="text-sm text-gray-300 truncate">{airport.name}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
            {/* Hub Action Section */}
            {!isMainHub && (
              <div className="p-4 border-b border-[#1e2538]">
                {isPlayerHub && playerHub ? (
                  // Already a hub — show status
                  <div className="bg-cyan-500/10 rounded-xl p-3 border border-cyan-500/20">
                    <div className="flex items-center gap-2 mb-1">
                      <Network className="w-4 h-4 text-cyan-400" />
                      <span className="text-sm font-bold text-cyan-400">Your Hub</span>
                      <span className="text-[10px] text-gray-500 ml-auto">
                        {facilityCount} facilit{facilityCount === 1 ? 'y' : 'ies'} built
                      </span>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-gray-400">
                        Base cost: <span className="text-red-400">${playerHub.monthlyBaseCost.toLocaleString()}/mo</span>
                      </span>
                      <a href="/routes" className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors">
                        Manage →
                      </a>
                    </div>
                  </div>
                ) : showHubConfirm ? (
                  // Confirmation modal
                  <div className="bg-[#141927] rounded-xl border border-cyan-500/30 overflow-hidden">
                    <div className="p-3 bg-cyan-500/5 border-b border-cyan-500/20">
                      <div className="flex items-center gap-2">
                        <Network className="w-4 h-4 text-cyan-400" />
                        <span className="text-sm font-bold text-white">Open Hub at {airport.code}?</span>
                      </div>
                    </div>
                    <div className="p-3 space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-400">Opening cost</span>
                        <span className={`font-bold ${gameState.cash >= openingCost ? 'text-white' : 'text-red-400'}`}>
                          ${openingCost.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-400">Monthly cost</span>
                        <span className="text-red-400">${monthlyBaseCost.toLocaleString()}/mo</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-400">Airport class</span>
                        <span className="text-white capitalize">{airportSize}</span>
                      </div>
                      <div className="h-px bg-[#1e2538] my-1" />
                      <p className="text-[10px] text-gray-500">
                        Opening a hub here lets you originate flights directly from {airport.code} without repositioning from your main hub. Build infrastructure later for additional bonuses.
                      </p>
                      <div className="flex gap-2 pt-1">
                        <button
                          onClick={() => setShowHubConfirm(false)}
                          className="flex-1 px-3 py-2 text-xs text-gray-400 hover:text-white bg-[#1a1f2e] rounded-lg transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={handleOpenHub}
                          disabled={gameState.cash < openingCost}
                          className="flex-1 px-3 py-2 text-xs font-medium bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
                        >
                          <DollarSign className="w-3 h-3" />
                          Open Hub
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  // Open hub button
                  <button
                    onClick={() => setShowHubConfirm(true)}
                    className="w-full flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/20 hover:border-cyan-500/40 transition-all group"
                  >
                    <div className="w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center flex-shrink-0 group-hover:bg-cyan-500/30 transition-colors">
                      <Network className="w-5 h-5 text-cyan-400" />
                    </div>
                    <div className="flex-1 text-left">
                      <span className="text-sm font-bold text-white">Open Hub Here</span>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] text-cyan-400">${openingCost.toLocaleString()}</span>
                        <span className="text-[10px] text-gray-600">|</span>
                        <span className="text-[10px] text-gray-400">${monthlyBaseCost.toLocaleString()}/mo</span>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-gray-500 group-hover:text-cyan-400 transition-colors" />
                  </button>
                )}
              </div>
            )}

            {/* Info Grid */}
            <div className="p-4 border-b border-[#1e2538]">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#141927] rounded-xl p-3 border border-[#1e2538]">
                  <div className="flex items-center gap-2 mb-1">
                    <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                    <span className="text-[10px] text-gray-500 uppercase tracking-wider">Location</span>
                  </div>
                  <p className="text-sm text-white">{airport.city}</p>
                  <p className="text-xs text-gray-400">{airport.country}</p>
                </div>
                <div className="bg-[#141927] rounded-xl p-3 border border-[#1e2538]">
                  <div className="flex items-center gap-2 mb-1">
                    <Globe className="w-3.5 h-3.5 text-violet-400" />
                    <span className="text-[10px] text-gray-500 uppercase tracking-wider">Region</span>
                  </div>
                  <p className="text-sm text-white">{airport.continent}</p>
                  <p className="text-xs text-gray-400">{airport.lat.toFixed(2)}N, {airport.lng.toFixed(2)}E</p>
                </div>
                <div className="bg-[#141927] rounded-xl p-3 border border-[#1e2538]">
                  <div className="flex items-center gap-2 mb-1">
                    <Route className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-[10px] text-gray-500 uppercase tracking-wider">Connections</span>
                  </div>
                  <p className="text-2xl font-black text-white">{connectedAirports.size}</p>
                  <p className="text-xs text-gray-400">airports</p>
                </div>
                <div className="bg-[#141927] rounded-xl p-3 border border-[#1e2538]">
                  <div className="flex items-center gap-2 mb-1">
                    <Activity className="w-3.5 h-3.5 text-amber-400" />
                    <span className="text-[10px] text-gray-500 uppercase tracking-wider">Flights</span>
                  </div>
                  <p className="text-2xl font-black text-white">{airportRoutes.length}</p>
                  <div className="flex gap-2 text-[10px]">
                    <span className="text-emerald-400">{departures.length} dep</span>
                    <span className="text-blue-400">{arrivals.length} arr</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Airlines Operating */}
            {airlines.size > 0 && (
              <div className="p-4 border-b border-[#1e2538]">
                <div className="flex items-center gap-2 mb-3">
                  <Building2 className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs font-bold text-gray-300 uppercase tracking-wider">Operating Airlines</span>
                  <Badge variant="outline" className="text-[10px] border-gray-700 text-gray-500 ml-auto">{airlines.size}</Badge>
                </div>
                <div className="flex flex-wrap gap-2">
                  {Array.from(airlines.values()).sort((a, b) => b.count - a.count).map(airline => (
                    <div
                      key={airline.iata}
                      className="flex items-center gap-2 px-3 py-1.5 bg-[#141927] rounded-lg border border-[#1e2538] hover:border-[#2a3548] transition-colors"
                    >
                      <div 
                        className="w-5 h-5 rounded flex items-center justify-center text-[8px] font-black text-white"
                        style={{ backgroundColor: airline.color }}
                      >
                        {airline.iata}
                      </div>
                      <span className="text-xs text-gray-300">{airline.name}</span>
                      <span className="text-[10px] text-gray-600">{airline.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Routes from this airport */}
            <div className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <Plane className="w-4 h-4 text-purple-400" />
                <span className="text-xs font-bold text-gray-300 uppercase tracking-wider">Routes</span>
                <Badge variant="outline" className="text-[10px] border-gray-700 text-gray-500 ml-auto">{airportRoutes.length}</Badge>
              </div>
              
              {airportRoutes.length === 0 ? (
                <div className="text-center py-6 text-gray-600 text-sm">
                  No active routes at this airport
                </div>
              ) : (
                <div className="space-y-1.5 max-h-[300px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent pr-1">
                  {airportRoutes.map(route => {
                    const isDeparture = route.from === airport.code;
                    const otherCode = isDeparture ? route.to : route.from;
                    return (
                      <motion.button
                        key={route.id}
                        className="w-full flex items-center gap-3 p-2.5 rounded-xl bg-[#141927] border border-[#1e2538] hover:border-[#2a3548] text-left transition-all group"
                        onClick={() => onRouteClick(route)}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                      >
                        <div 
                          className="w-2 h-8 rounded-full flex-shrink-0"
                          style={{ backgroundColor: route.airlineColor }}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-white">{airport.code}</span>
                            <ArrowRight className="w-3 h-3 text-gray-600" />
                            <span className="text-xs font-bold text-cyan-400">{otherCode}</span>
                            <span className="text-[10px] text-gray-600 ml-1">{route.aircraftType}</span>
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[10px] text-gray-500">{route.airlineName}</span>
                            <span className="text-[10px] text-gray-600">{route.distance.toLocaleString()} km</span>
                          </div>
                        </div>
                        <Navigation 
                          className="w-3.5 h-3.5 text-gray-600 group-hover:text-cyan-400 transition-colors flex-shrink-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            onAirportNavigate(otherCode);
                          }}
                        />
                      </motion.button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}