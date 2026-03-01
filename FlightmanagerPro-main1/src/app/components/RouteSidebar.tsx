import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Plane, ArrowLeft, Activity, 
  TrendingUp, Signal, DollarSign
} from 'lucide-react';
import { Badge } from './ui/badge';
import { LiveRoute } from '../data/mockAirlines';
import { airports } from '../data/airports';

const CITY_IMAGES: Record<string, string> = {
  // Major Hubs
  "London": "https://images.unsplash.com/photo-1663957285421-af9ca450e2ce?q=80&w=1080&auto=format&fit=crop",
  "New York": "https://images.unsplash.com/photo-1500632907344-a073709b2448?q=80&w=1080&auto=format&fit=crop",
  "Tokyo": "https://images.unsplash.com/photo-1740313503651-2dc67b10fe5f?q=80&w=1080&auto=format&fit=crop",
  "Paris": "https://images.unsplash.com/photo-1610872019109-8d00b2b96f54?q=80&w=1080&auto=format&fit=crop",
  "Dubai": "https://images.unsplash.com/photo-1693946953973-3d9ddaf7a977?q=80&w=1080&auto=format&fit=crop",
  "Singapore": "https://images.unsplash.com/photo-1652798089727-93aae7b1cb49?q=80&w=1080&auto=format&fit=crop",
  
  // Generic Fallbacks (will be rotated based on city name hash)
  "default1": "https://images.unsplash.com/photo-1641242190206-a7ce7fafb5ad?q=80&w=1080&auto=format&fit=crop",
  "default2": "https://images.unsplash.com/photo-1519501025264-65ba15a82390?q=80&w=1080&auto=format&fit=crop", // City night rain
  "default3": "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?q=80&w=1080&auto=format&fit=crop", // Chicago fake
  "default4": "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?q=80&w=1080&auto=format&fit=crop", // NY fake
};

const getCityImage = (city: string) => {
  // Direct match
  if (CITY_IMAGES[city]) return CITY_IMAGES[city];
  
  // Check if any key is a substring (e.g. "New York City" -> "New York")
  const partialMatch = Object.keys(CITY_IMAGES).find(k => city.includes(k));
  if (partialMatch) return CITY_IMAGES[partialMatch];

  // Deterministic fallback based on string char codes
  const hash = city.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const fallbacks = ["default1", "default2", "default3", "default4"];
  return CITY_IMAGES[fallbacks[hash % fallbacks.length]];
};

interface RouteSidebarProps {
  route: LiveRoute | null;
  allRoutes?: LiveRoute[];
  onClose: () => void;
  isOpen: boolean;
}

export function RouteSidebar({ route, allRoutes = [], onClose, isOpen }: RouteSidebarProps) {
  if (!route) return null;

  // Find airport details
  const originAirport = airports.find(a => a.code === route.from) || { city: route.from, name: route.from, country: '' };
  const destAirport = airports.find(a => a.code === route.to) || { city: route.to, name: route.to, country: '' };
  
  const cityImage = getCityImage(destAirport.city);

  // Mock times
  const std = "12:00";
  const sta = "15:30";
  const atd = "12:15";
  const eta = "15:45";

  // Mock market data
  const paxDemand = Math.floor(route.distance / 10) + Math.floor(Math.random() * 100);
  const isHighDemand = paxDemand > 400;

  // Find competitors
  const competitors = allRoutes.filter(r => 
    (r.from === route.from && r.to === route.to) || 
    (r.from === route.to && r.to === route.from) // Include return flights for now as "operating this direction" broadly
  ).filter((v, i, a) => a.findIndex(t => t.airlineId === v.airlineId) === i); // Unique airlines

  // If list is small, generate mock entries for UI demonstration
  const displayRoutes = competitors.length > 0 ? competitors : [route];
  
  // Ensure we have at least 3-4 entries to show the list UI properly
  const listItems = [...displayRoutes];
  if (listItems.length < 3) {
      // Create fake competitors based on the current one but with different airlines/stats
      const fakes = [
          { ...route, id: 'fake1', airlineName: 'SkyWings', airlineIata: 'SW', airlineColor: '#FF6B6B', aircraftType: 'A320neo' },
          { ...route, id: 'fake2', airlineName: 'Nordic Air', airlineIata: 'NA', airlineColor: '#BB8FCE', aircraftType: 'B737-800' },
          { ...route, id: 'fake3', airlineName: 'Asian Airways', airlineIata: 'AA', airlineColor: '#FFA07A', aircraftType: 'A350-900' }
      ].filter(f => f.airlineId !== route.airlineId).slice(0, 3 - listItems.length);
      listItems.push(...fakes);
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ x: -450, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -450, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30, mass: 0.8 }}
          className="absolute top-4 left-4 bottom-4 w-[400px] bg-[#1B1F2B] rounded-2xl shadow-2xl z-[2000] flex flex-col overflow-hidden border border-[#2E3545]"
        >
          {/* Header Image Section */}
          <div className="relative h-48 w-full shrink-0 group">
            <div 
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
              style={{ backgroundImage: `url(${cityImage})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-[#1B1F2B]" />
            
            {/* Navigation Header */}
            <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10">
              <button 
                onClick={onClose}
                className="flex items-center gap-2 px-3 py-1.5 bg-[#1B1F2B]/60 hover:bg-[#1B1F2B]/80 backdrop-blur-md rounded-lg text-white text-xs font-medium transition-colors border border-white/10"
              >
                <ArrowLeft className="w-3 h-3" />
                All Flights
              </button>
              
              <button 
                onClick={onClose}
                className="w-8 h-8 flex items-center justify-center bg-[#1B1F2B]/60 hover:bg-[#1B1F2B]/80 backdrop-blur-md rounded-full text-white transition-colors border border-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-none px-5 pb-6 -mt-6 relative z-20">
            
            {/* Route Header Card */}
            <div className="bg-[#151922] rounded-2xl p-5 border border-[#2E3545] shadow-lg mb-4">
              <div className="flex justify-between items-center">
                {/* Origin */}
                <div className="text-left">
                  <div className="text-4xl font-black text-white tracking-tight">{route.from}</div>
                  <Badge className="mt-2 bg-[#1B2B45] text-[#4A9EFF] border-[#2B4568] hover:bg-[#1B2B45] text-[10px] px-1.5 h-5 rounded font-bold tracking-wide">
                    DEPARTURE
                  </Badge>
                  <div className="text-sm text-gray-400 mt-2 font-medium truncate max-w-[100px] leading-tight">
                    {originAirport.city}
                  </div>
                </div>

                {/* Flight Icon */}
                <div className="flex flex-col items-center justify-center -mt-4">
                  <Plane className="w-6 h-6 text-white/40 rotate-90" />
                  <div className="h-px w-16 bg-gradient-to-r from-transparent via-white/10 to-transparent mt-2" />
                </div>

                {/* Destination */}
                <div className="text-right">
                  <div className="text-4xl font-black text-white tracking-tight">{route.to}</div>
                  <Badge className="mt-2 ml-auto bg-[#173829] text-[#2ECC71] border-[#1E4D36] hover:bg-[#173829] text-[10px] px-1.5 h-5 rounded font-bold tracking-wide flex w-fit">
                    ARRIVAL
                  </Badge>
                  <div className="text-sm text-gray-400 mt-2 font-medium truncate max-w-[100px] leading-tight ml-auto">
                    {destAirport.city}
                  </div>
                </div>
              </div>
            </div>

            {/* Market Data */}
            <div className="grid grid-cols-1 gap-3 mb-6">
              <div className="bg-[#151922] p-4 rounded-2xl border border-[#2E3545] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-[#1B2B45] p-2 rounded-lg">
                    <Activity className="w-5 h-5 text-[#4A9EFF]" />
                  </div>
                  <div>
                    <div className="text-[10px] uppercase text-gray-500 font-bold tracking-wider">Market Demand</div>
                    <div className={`text-xs mt-0.5 flex items-center gap-1 font-bold ${isHighDemand ? 'text-[#2ECC71]' : 'text-[#F59E0B]'}`}>
                      <TrendingUp className="w-3 h-3" />
                      {isHighDemand ? 'High Demand' : 'Moderate Demand'}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-baseline gap-1 justify-end">
                    <span className="text-2xl font-bold text-white tracking-tighter">{paxDemand}</span>
                  </div>
                  <span className="text-[10px] text-gray-500 font-medium">pax/day</span>
                </div>
              </div>
            </div>

            {/* Operating Airlines List */}
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-3 px-1">
                <Signal className="w-4 h-4 text-gray-400" />
                <h3 className="text-xs font-bold text-gray-300 uppercase tracking-wider">Operating Airlines</h3>
              </div>
              
              <div className="space-y-3">
                {listItems.map((item, idx) => {
                  // Generate random specific data for the list view
                  const dailyProfit = Math.floor(Math.random() * 15000) + 5000;
                  const flightCount = Math.floor(Math.random() * 5) + 1;
                  const reg = `${String.fromCharCode(65+Math.floor(Math.random()*26))}${String.fromCharCode(65+Math.floor(Math.random()*26))}-${Math.floor(Math.random()*9000)+1000}`;
                  
                  // Calculate mock market share based on frequency roughly
                  const share = Math.min(Math.round((flightCount / (listItems.length * 2.5)) * 100) + Math.floor(Math.random() * 5), 100);
                  
                  return (
                    <div key={idx} className="bg-[#151922] p-4 rounded-xl border border-[#2E3545] hover:border-gray-600 transition-colors group">
                      {/* Top Row: Airline Info */}
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-[10px] shadow-lg shrink-0"
                            style={{ backgroundColor: item.airlineColor }}
                          >
                            {item.airlineIata}
                          </div>
                          <div className="overflow-hidden">
                            <div className="text-white font-bold text-sm truncate">{item.airlineName}</div>
                            <div className="text-[10px] text-gray-500 font-mono truncate">
                              {item.aircraftType} • <span className="text-gray-400">{reg}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Middle Row: Market Share */}
                      <div className="mb-3 px-1">
                        <div className="flex justify-between items-center mb-1.5">
                          <span className="text-[9px] uppercase text-gray-500 font-bold tracking-wider">Market Share</span>
                          <span className="text-[10px] text-white font-bold">{share}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-[#1B1F2B] rounded-full overflow-hidden border border-white/5">
                          <div 
                            className="h-full rounded-full transition-all duration-500"
                            style={{ 
                              width: `${share}%`,
                              backgroundColor: item.airlineColor 
                            }}
                          />
                        </div>
                      </div>

                      {/* Bottom Row: Stats */}
                      <div className="flex items-center justify-between pt-3 border-t border-[#2E3545] border-dashed">
                        <div className="flex flex-col">
                          <span className="text-[9px] uppercase text-gray-500 font-bold mb-0.5">Frequency</span>
                          <span className="text-xs font-bold text-gray-300">{flightCount} flights/day</span>
                        </div>
                        
                        <div className="flex flex-col items-end">
                          <span className="text-[9px] uppercase text-gray-500 font-bold mb-0.5">Daily Profit</span>
                          <div className="flex items-center gap-0.5 text-[#2ECC71]">
                            <DollarSign className="w-3 h-3" />
                            <span className="text-sm font-bold">{dailyProfit.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
