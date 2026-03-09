import { useState, useEffect, useMemo, useCallback, memo } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Globe, Route, Search, X, Filter, ChevronDown, Check, Plane, MapPin, Layers, Handshake
} from 'lucide-react';
import { 
  generateMockRoutes, 
  getWorldStats,
  LiveRoute,
  mockAirlines 
} from '../data/mockAirlines';
import { airports as airportData, Airport } from '../data/airports';
import { useLanguage } from '../contexts/LanguageContext';
import { CurvedFlightPath } from '../components/CurvedFlightPath';
import { RouteSidebar } from '../components/RouteSidebar';
import { AirportInfoPanel } from '../components/AirportInfoPanel';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { useGame } from '../contexts/GameContext';
import { alliances as defaultAlliances, Alliance } from '../data/gameData';
import { loadAllianceSettings } from '../utils/allianceBonuses';

// Map Controller to handle view changes
function MapController({ center, zoom }: { center?: [number, number], zoom?: number }) {
  const map = useMap();
  
  useEffect(() => {
    if (center && zoom) {
      map.setView(center, zoom, { animate: true });
    } else if (center) {
      map.panTo(center, { animate: true });
    } else if (zoom) {
      map.setZoom(zoom, { animate: true });
    }
  }, [center, zoom, map]);
  
  return null;
}

function ZoomControls() {
  const map = useMap();
  return (
    <div className="absolute top-1/2 right-6 -translate-y-1/2 flex flex-col gap-2 z-[1000]">
      <Card className="bg-[#1a1f2e]/90 backdrop-blur border-[#2a2f3e] p-2 flex flex-col gap-2">
        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-white" onClick={() => map.zoomIn()}>
          <div className="text-xl font-bold">+</div>
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-white" onClick={() => map.zoomOut()}>
          <div className="text-xl font-bold">-</div>
        </Button>
      </Card>
    </div>
  );
}

// Optimized Routes Layer
const RoutesLayer = memo(({ 
  routes, 
  selectedAirline,
  highlightAirport,
  onRouteClick 
}: { 
  routes: LiveRoute[]; 
  selectedAirline: string | null;
  highlightAirport: string | null;
  onRouteClick: (route: LiveRoute) => void;
}) => {
  return (
    <>
      {routes.map(route => {
        const isHighlighted = highlightAirport && (route.from === highlightAirport || route.to === highlightAirport);
        return (
          <CurvedFlightPath
            key={route.id}
            from={route.fromCoords}
            to={route.toCoords}
            color={isHighlighted ? '#06b6d4' : route.airlineColor}
            weight={isHighlighted ? 2.5 : selectedAirline ? 2 : 1.2}
            opacity={isHighlighted ? 0.8 : selectedAirline ? 0.6 : 0.2}
            animate={false}
            gradient={true}
            onClick={() => onRouteClick(route)}
          />
        );
      })}
    </>
  );
});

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
  return flags[country] || '✈️';
};

// Optimized Airports Layer with dynamic sizing
const AirportsLayer = memo(({
  airports,
  selectedOrigin,
  onAirportClick,
  routeCounts,
  showAllAirports,
  playerHubCodes,
  mainHubCode,
}: {
  airports: { code: string, coords: [number, number] }[];
  selectedOrigin: string | null;
  onAirportClick: (code: string) => void;
  routeCounts: Map<string, number>;
  showAllAirports: boolean;
  playerHubCodes: Set<string>;
  mainHubCode: string;
}) => {
  // Combine route airports with all DB airports if showAllAirports is on
  const displayAirports = useMemo(() => {
    if (!showAllAirports) return airports;
    const codeSet = new Set(airports.map(a => a.code));
    const extra = airportData
      .filter(a => !codeSet.has(a.code))
      .map(a => ({ code: a.code, coords: [a.lat, a.lng] as [number, number] }));
    return [...airports, ...extra];
  }, [airports, showAllAirports]);

  return (
    <>
      {displayAirports.map(airport => {
        const details = airportData.find(a => a.code === airport.code);
        const country = details?.country || '';
        const flag = getCountryFlag(country);
        const name = details?.name || airport.code;
        const city = details?.city || '';
        const count = routeCounts.get(airport.code) || 0;
        const isSelected = selectedOrigin === airport.code;
        const isMainHub = airport.code === mainHubCode;
        const isPlayerHub = playerHubCodes.has(airport.code);

        // Dynamic radius — player hubs are bigger
        const baseRadius = isMainHub ? 7 : isPlayerHub ? 6 
          : count >= 15 ? 5 : count >= 8 ? 4 : count >= 3 ? 3.5 : count > 0 ? 3 : 2;
        const radius = isSelected ? baseRadius + 2 : baseRadius;

        // Color priority: main hub > player hub > traffic tier
        const fillColor = isSelected ? '#06b6d4'
          : isMainHub ? '#a855f7'      // purple for main hub
          : isPlayerHub ? '#06b6d4'    // cyan for player hubs
          : count >= 15 ? '#f59e0b'
          : count >= 8 ? '#06b6d4'
          : count >= 3 ? '#a78bfa'
          : count > 0 ? '#ffffff'
          : '#4b5563';

        const strokeColor = isSelected ? '#fff'
          : isMainHub ? '#c084fc'
          : isPlayerHub ? '#22d3ee'
          : count >= 15 ? '#f59e0b'
          : 'transparent';

        const strokeWeight = isSelected ? 2 : (isMainHub || isPlayerHub) ? 2 : count >= 15 ? 1 : 0;

        return (
          <CircleMarker
            key={airport.code}
            center={airport.coords}
            radius={radius}
            pathOptions={{
              fillColor,
              fillOpacity: isSelected ? 1 : isMainHub ? 1 : isPlayerHub ? 0.95 : count > 0 ? 0.85 : 0.4,
              color: strokeColor,
              weight: strokeWeight,
            }}
            eventHandlers={{
              click: () => onAirportClick(airport.code)
            }}
          >
            <Popup 
              offset={[0, -8]}
              closeButton={false}
              autoPan={false}
              className="custom-popup"
            >
              <div className="bg-[#1e2330] border border-[#2a2f3e] p-2 pr-2 rounded-lg shadow-2xl min-w-[300px] relative group">
                {/* Arrow Pointer */}
                <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-[#1e2330] border-r border-b border-[#2a2f3e] rotate-45" />
                
                <div className="flex items-center gap-3 relative z-10">
                  {/* Flag */}
                  <div className="w-12 h-12 rounded-lg bg-[#0a0d14] border border-[#2a2f3e] flex items-center justify-center text-3xl shadow-inner shrink-0 select-none">
                    {flag}
                  </div>
                  
                  {/* Text Content */}
                  <div className="flex flex-col flex-1 min-w-0 py-0.5">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-sm font-bold text-white truncate leading-none">{name}</span>
                      {isMainHub && (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-400 border border-purple-500/30 whitespace-nowrap">MAIN HUB</span>
                      )}
                      {isPlayerHub && !isMainHub && (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 whitespace-nowrap">YOUR HUB</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-[#06b6d4] bg-[#06b6d4]/10 px-1.5 py-0.5 rounded tracking-wide font-mono">
                        {airport.code}
                      </span>
                      <span className="text-xs text-gray-400 truncate leading-none">{city}, {country}</span>
                      {count > 0 && (
                        <span className="text-[10px] text-gray-500 ml-auto whitespace-nowrap">
                          {count} flights
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Close Button */}
                  <div className="h-full flex items-center pl-2 border-l border-white/5 ml-1">
                    <button 
                      className="p-1.5 hover:bg-red-500/10 hover:text-red-400 text-gray-500 rounded-md transition-all group/btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isSelected) onAirportClick(airport.code);
                      }}
                      title={isSelected ? "Deselect Airport" : "Close"}
                    >
                      <X className="w-4 h-4 transition-transform group-hover/btn:scale-110" />
                    </button>
                  </div>
                </div>
              </div>
            </Popup>
          </CircleMarker>
        );
      })}
    </>
  );
});

export function LiveWorldMap() {
  const { language } = useLanguage();
  const { gameState } = useGame();
  const [routes, setRoutes] = useState<LiveRoute[]>([]);
  const [selectedAirline, setSelectedAirline] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showRoutes, setShowRoutes] = useState(true);
  const [showAllAirports, setShowAllAirports] = useState(true);
  const [selectedRoute, setSelectedRoute] = useState<LiveRoute | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [mapView, setMapView] = useState<{center?: [number, number], zoom?: number}>({});
  const [selectedOrigin, setSelectedOrigin] = useState<string | null>(null);
  
  // Airport info panel
  const [isAirportInfoOpen, setIsAirportInfoOpen] = useState(false);
  const [selectedAirportInfo, setSelectedAirportInfo] = useState<Airport | null>(null);
  
  // Filter States
  const [departureFilter, setDepartureFilter] = useState('');
  const [arrivalFilter, setArrivalFilter] = useState('');
  const [aircraftFilter, setAircraftFilter] = useState('');

  // Initialize data
  useEffect(() => {
    const generatedRoutes = generateMockRoutes();
    setRoutes(generatedRoutes);
  }, []);

  // Route counts per airport (for marker sizing)
  const routeCounts = useMemo(() => {
    const counts = new Map<string, number>();
    routes.forEach(r => {
      counts.set(r.from, (counts.get(r.from) || 0) + 1);
      counts.set(r.to, (counts.get(r.to) || 0) + 1);
    });
    return counts;
  }, [routes]);

  // Get unique aircraft types for the dropdown
  const aircraftTypes = useMemo(() => {
    return Array.from(new Set(routes.map(r => r.aircraftType))).sort();
  }, [routes]);

  // Filter routes based on search and selection
  const filteredRoutes = useMemo(() => {
    let filtered = routes;

    if (selectedAirline) {
      filtered = filtered.filter(r => r.airlineId === selectedAirline);
    }
    
    if (departureFilter) {
      const q = departureFilter.toUpperCase().trim();
      filtered = filtered.filter(r => r.from.includes(q));
    }

    if (arrivalFilter) {
      const q = arrivalFilter.toUpperCase().trim();
      filtered = filtered.filter(r => r.to.includes(q));
    }

    if (aircraftFilter && aircraftFilter !== 'All Aircraft') {
      filtered = filtered.filter(r => r.aircraftType === aircraftFilter);
    }

    if (searchQuery) {
      const query = searchQuery.toUpperCase().trim();
      const parts = query.split(' ');
      
      if (parts.length === 2) {
        const [from, to] = parts;
        filtered = filtered.filter(r => 
          (r.from === from && r.to === to) || 
          (r.from === to && r.to === from)
        );
      } else {
        filtered = filtered.filter(r => 
          r.airlineName.toUpperCase().includes(query) ||
          r.airlineIata.includes(query) ||
          r.from.includes(query) ||
          r.to.includes(query)
        );
      }
    }

    return filtered;
  }, [routes, selectedAirline, searchQuery, departureFilter, arrivalFilter, aircraftFilter]);

  // Extract unique airports for markers (from route data)
  const airports = useMemo(() => {
    const uniqueAirports = new Map<string, { code: string, coords: [number, number] }>();
    routes.forEach(route => {
      if (!uniqueAirports.has(route.from)) {
        uniqueAirports.set(route.from, { code: route.from, coords: route.fromCoords });
      }
      if (!uniqueAirports.has(route.to)) {
        uniqueAirports.set(route.to, { code: route.to, coords: route.toCoords });
      }
    });
    return Array.from(uniqueAirports.values());
  }, [routes]);

  const handleRouteClick = useCallback((route: LiveRoute) => {
    setSelectedRoute(route);
    setIsSidebarOpen(true);
  }, []);

  const onAirportClick = useCallback((code: string) => {
    // Open airport info panel
    const airport = airportData.find(a => a.code === code);
    if (airport) {
      setSelectedAirportInfo(airport);
      setIsAirportInfoOpen(true);
      setSelectedOrigin(code);
      // Zoom to airport
      setMapView({ center: [airport.lat, airport.lng], zoom: 5 });
    }
  }, []);

  const handleAirportNavigate = useCallback((code: string) => {
    const airport = airportData.find(a => a.code === code);
    if (airport) {
      setSelectedAirportInfo(airport);
      setSelectedOrigin(code);
      setMapView({ center: [airport.lat, airport.lng], zoom: 5 });
    }
  }, []);

  const performSearch = useCallback((query: string) => {
    const q = query.toUpperCase().trim();
    const parts = q.split(' ');
    
    if (parts.length === 2) {
      const [from, to] = parts;
      const route = routes.find(r => 
        (r.from === from && r.to === to) || 
        (r.from === to && r.to === from)
      );
      
      if (route) {
        setSelectedRoute(route);
        setIsSidebarOpen(true);
        const centerLat = (route.fromCoords[0] + route.toCoords[0]) / 2;
        const centerLng = (route.fromCoords[1] + route.toCoords[1]) / 2;
        setMapView({ center: [centerLat, centerLng], zoom: 4 });
      }
    } else if (parts.length === 1 && q.length >= 3) {
      // Search for airport by code or city name
      const airport = airportData.find(a => 
        a.code === q || a.city.toUpperCase().includes(q) || a.name.toUpperCase().includes(q)
      );
      if (airport) {
        setSelectedAirportInfo(airport);
        setIsAirportInfoOpen(true);
        setSelectedOrigin(airport.code);
        setMapView({ center: [airport.lat, airport.lng], zoom: 6 });
      }
    }
  }, [routes]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch(searchQuery);
  };

  // Player hub data for map markers
  const mainHubCode = gameState.airline.hubAirport || 'JFK';
  const playerHubCodes = useMemo(() => {
    const codes = new Set<string>([mainHubCode]);
    (gameState.hubs || []).forEach(h => codes.add(h.airportCode));
    return codes;
  }, [gameState.hubs, mainHubCode]);

  const stats = getWorldStats(routes);

  return (
    <div className="relative h-[calc(100vh-8rem)] w-full bg-[#0a0d14] overflow-hidden rounded-xl border border-[#1a1f2e]">
      {/* Global overrides for leaflet popup */}
      <style>
        {`
          .leaflet-popup.custom-popup .leaflet-popup-content-wrapper {
            background-color: transparent !important;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            border-radius: 0 !important;
          }
          .leaflet-popup.custom-popup .leaflet-popup-content {
            margin: 0 !important;
            width: auto !important;
          }
          .leaflet-popup.custom-popup .leaflet-popup-tip-container {
            display: none !important;
          }
          .leaflet-popup.custom-popup .leaflet-popup-close-button {
            display: none !important;
          }
        `}
      </style>

      {/* Airport Info Panel (Left Sidebar) */}
      <AirportInfoPanel
        isOpen={isAirportInfoOpen}
        onClose={() => {
          setIsAirportInfoOpen(false);
          setSelectedOrigin(null);
        }}
        airport={selectedAirportInfo}
        routes={routes}
        onRouteClick={(route) => {
          handleRouteClick(route);
        }}
        onAirportNavigate={handleAirportNavigate}
      />

      {/* Filters Button & Dropdown */}
      <div className="absolute top-6 right-6 z-[2000] flex flex-col items-end">
        <div className="flex items-center gap-2">
          {/* Show All Airports Toggle */}
          <motion.button
            onClick={() => setShowAllAirports(!showAllAirports)}
            className={`
              flex items-center gap-2 px-3 py-2.5 rounded-xl border backdrop-blur-md shadow-2xl transition-all duration-200
              ${showAllAirports
                ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                : 'bg-[#1a1f2e]/90 border-[#2a2f3e] text-gray-300 hover:bg-[#252b3b] hover:border-gray-600'
              }
            `}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <MapPin className="w-4 h-4" />
            <span className="font-medium text-sm hidden sm:inline">All Airports</span>
          </motion.button>

          <motion.button
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className={`
              flex items-center gap-2 px-4 py-2.5 rounded-xl border backdrop-blur-md shadow-2xl transition-all duration-200
              ${isFilterOpen 
                ? 'bg-blue-500/20 border-blue-500/50 text-blue-300' 
                : 'bg-[#1a1f2e]/90 border-[#2a2f3e] text-gray-300 hover:bg-[#252b3b] hover:border-gray-600'
              }
            `}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Filter className="w-4 h-4" />
            <span className="font-medium text-sm">Filters</span>
            <div className="w-[1px] h-4 bg-white/10 mx-1" />
            <span className="text-xs font-bold opacity-60">
              {filteredRoutes.length > 0 ? filteredRoutes.length : '0'} flights
            </span>
            <ChevronDown className={`w-3 h-3 ml-1 transition-transform duration-300 ${isFilterOpen ? 'rotate-180' : ''}`} />
          </motion.button>
        </div>

        <AnimatePresence>
          {isFilterOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="absolute top-full right-0 mt-3 w-80 bg-[#1a1f2e] border border-[#2a2f3e] rounded-2xl shadow-2xl overflow-hidden backdrop-blur-xl"
            >
              {/* Header */}
              <div className="p-4 border-b border-[#2a2f3e] flex justify-between items-center bg-[#151925]/50">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-blue-400" />
                  <span className="text-sm font-bold text-white">Active Filters</span>
                </div>
                <button 
                  onClick={() => setIsFilterOpen(false)}
                  className="p-1 hover:bg-white/5 rounded-lg transition-colors text-gray-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 space-y-5 max-h-[60vh] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
                {/* Airline Selection */}
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                      Operating Airline
                    </label>
                    {selectedAirline && (
                      <button 
                        onClick={() => setSelectedAirline(null)}
                        className="text-[10px] text-blue-400 hover:text-blue-300 font-medium"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2">
                    {mockAirlines.map((airline) => {
                      const isActive = selectedAirline === airline.id;
                      return (
                        <motion.button
                          key={airline.id}
                          onClick={() => setSelectedAirline(isActive ? null : airline.id)}
                          className={`
                            relative flex items-center gap-3 p-2.5 rounded-xl border text-left transition-all duration-200 group
                            ${isActive 
                              ? 'bg-blue-500/10 border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.15)]' 
                              : 'bg-[#151925] border-[#2a2f3e] hover:border-gray-600 hover:bg-[#1e2330]'
                            }
                          `}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <div 
                            className={`w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-bold shadow-sm transition-transform group-hover:scale-110 ${isActive ? 'scale-110' : ''}`}
                            style={{ backgroundColor: airline.color, color: '#fff' }}
                          >
                            {airline.iata}
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className={`text-xs font-bold truncate ${isActive ? 'text-white' : 'text-gray-300'}`}>
                              {airline.name}
                            </div>
                          </div>

                          {isActive && (
                            <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-blue-400 rounded-full shadow-[0_0_8px_rgba(96,165,250,0.8)]" />
                          )}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                {/* Filters Inputs */}
                <div>
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div>
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">
                        Departure
                      </label>
                      <input 
                        type="text"
                        value={departureFilter}
                        onChange={(e) => setDepartureFilter(e.target.value)}
                        placeholder="Any code..."
                        className="h-9 w-full bg-[#151925] border border-[#2a2f3e] rounded-lg px-3 text-gray-300 text-xs focus:outline-none focus:border-blue-500 transition-colors placeholder-gray-600"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">
                        Arrival
                      </label>
                      <input 
                        type="text"
                        value={arrivalFilter}
                        onChange={(e) => setArrivalFilter(e.target.value)}
                        placeholder="Any code..."
                        className="h-9 w-full bg-[#151925] border border-[#2a2f3e] rounded-lg px-3 text-gray-300 text-xs focus:outline-none focus:border-blue-500 transition-colors placeholder-gray-600"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">
                      Aircraft Type
                    </label>
                    <div className="relative">
                      <select
                        value={aircraftFilter}
                        onChange={(e) => setAircraftFilter(e.target.value)}
                        className="appearance-none h-9 w-full bg-[#151925] border border-[#2a2f3e] rounded-lg px-3 text-gray-300 text-xs focus:outline-none focus:border-blue-500 transition-colors cursor-pointer"
                      >
                        <option value="">All Aircraft</option>
                        {aircraftTypes.map(type => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-500 pointer-events-none" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="p-4 border-t border-[#2a2f3e] bg-[#151925]/50 flex justify-between items-center gap-3">
                <button 
                  onClick={() => {
                    setSelectedAirline(null);
                    setSearchQuery('');
                    setDepartureFilter('');
                    setArrivalFilter('');
                    setAircraftFilter('');
                  }}
                  className="flex-1 py-2 text-xs font-bold text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                >
                  Clear All
                </button>
                <button 
                  onClick={() => setIsFilterOpen(false)}
                  className="flex-[2] py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg transition-colors shadow-lg shadow-blue-900/20 flex items-center justify-center gap-2"
                >
                  <Check className="w-3 h-3" />
                  Apply Filters
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Search Bar Overlay */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 z-[1000] w-full max-w-4xl px-4 pointer-events-none">
        <form onSubmit={handleSearch} className="relative group pointer-events-auto">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="relative flex items-center bg-[#1a1f2e]/90 backdrop-blur-md border border-[#2a2f3e] rounded-xl shadow-2xl p-2 transition-all group-hover:border-blue-500/30">
            <Search className="w-5 h-5 text-gray-400 ml-3" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search airport, city, or route (e.g. 'JFK' or 'London' or 'LHR JFK')..."
              className="flex-1 bg-transparent border-none text-white placeholder-gray-500 focus-visible:ring-0 focus-visible:ring-offset-0 text-lg h-10"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors mr-2"
              >
                <X className="w-4 h-4 text-gray-400" />
              </button>
            )}
            
            <div className="h-8 w-[1px] bg-gray-700 mx-2" />
            
            <div className="flex gap-2 mr-1">
              <Button 
                type="button"
                variant={showRoutes ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setShowRoutes(!showRoutes)}
                className={`gap-2 ${showRoutes ? 'bg-purple-500/20 text-purple-300 hover:bg-purple-500/30' : 'text-gray-400 hover:text-white'}`}
              >
                <Route className="w-4 h-4" />
                <span className="hidden sm:inline">Routes</span>
              </Button>
            </div>
          </div>
        </form>

        {/* Example Search Chips */}
        <div className="mt-3 flex justify-center items-center gap-2 pointer-events-auto animate-in fade-in slide-in-from-top-2 duration-500 delay-150">
          <span className="text-[10px] uppercase tracking-wider text-gray-500 font-medium">Try:</span>
          <Badge 
            variant="outline" 
            className="cursor-pointer hover:bg-blue-500/20 hover:text-blue-300 hover:border-blue-500/30 text-xs text-gray-400 border-gray-700 bg-[#1a1f2e]/80 backdrop-blur transition-all"
            onClick={() => {
              setSearchQuery('LED OVB');
              setTimeout(() => performSearch('LED OVB'), 0);
            }}
          >
            LED OVB
          </Badge>
          <Badge 
            variant="outline" 
            className="cursor-pointer hover:bg-purple-500/20 hover:text-purple-300 hover:border-purple-500/30 text-xs text-gray-400 border-gray-700 bg-[#1a1f2e]/80 backdrop-blur transition-all"
            onClick={() => {
              setSearchQuery('JFK');
              setTimeout(() => performSearch('JFK'), 0);
            }}
          >
            JFK Airport
          </Badge>
          <Badge 
            variant="outline" 
            className="cursor-pointer hover:bg-amber-500/20 hover:text-amber-300 hover:border-amber-500/30 text-xs text-gray-400 border-gray-700 bg-[#1a1f2e]/80 backdrop-blur transition-all"
            onClick={() => {
              setSearchQuery('Dubai');
              setTimeout(() => performSearch('Dubai'), 0);
            }}
          >
            Dubai
          </Badge>
          <Badge 
            variant="outline" 
            className="cursor-pointer hover:bg-green-500/20 hover:text-green-300 hover:border-green-500/30 text-xs text-gray-400 border-gray-700 bg-[#1a1f2e]/80 backdrop-blur transition-all"
            onClick={() => {
              setSearchQuery('SkyWings');
            }}
          >
            SkyWings
          </Badge>
        </div>
      </div>

      {/* Map Container */}
      <div className="h-full w-full bg-[#0a0d14]">
        <MapContainer
          center={[30, 0]}
          zoom={3}
          style={{ height: '100%', width: '100%', background: '#0a0d14' }}
          zoomControl={false}
          minZoom={2}
          maxZoom={10}
          className="z-0"
          preferCanvas={true}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; CARTO'
            subdomains={['a', 'b', 'c', 'd']}
          />
          
          <MapController center={mapView.center} zoom={mapView.zoom} />

          {showRoutes && (
            <RoutesLayer 
              routes={filteredRoutes} 
              selectedAirline={selectedAirline}
              highlightAirport={selectedOrigin}
              onRouteClick={handleRouteClick} 
            />
          )}

          <AirportsLayer 
            airports={airports} 
            selectedOrigin={selectedOrigin} 
            onAirportClick={onAirportClick}
            routeCounts={routeCounts}
            showAllAirports={showAllAirports}
            playerHubCodes={playerHubCodes}
            mainHubCode={mainHubCode}
          />

          <ZoomControls />
        </MapContainer>
      </div>

      {/* Stats Footer */}
      <div className="absolute bottom-6 left-6 z-[1000] hidden md:block">
        <div className="flex gap-3">
          <Badge variant="outline" className="bg-[#1a1f2e]/80 border-[#2a2f3e] text-gray-300 backdrop-blur px-3 py-1.5 flex gap-2">
            <MapPin className="w-3 h-3 text-emerald-400" />
            <span>{airportData.length} airports</span>
          </Badge>
          <Badge variant="outline" className="bg-[#1a1f2e]/80 border-[#2a2f3e] text-gray-300 backdrop-blur px-3 py-1.5 flex gap-2">
            <Globe className="w-3 h-3 text-cyan-400" />
            <span>{stats.totalDistance.toLocaleString()} km network</span>
          </Badge>
          <Badge variant="outline" className="bg-[#1a1f2e]/80 border-[#2a2f3e] text-gray-300 backdrop-blur px-3 py-1.5 flex gap-2">
            <Route className="w-3 h-3 text-purple-400" />
            <span>{stats.routes} active flights</span>
          </Badge>

          {/* Legend */}
          <div className="flex items-center gap-3 ml-2 px-3 py-1.5 bg-[#1a1f2e]/80 border border-[#2a2f3e] backdrop-blur rounded-full">
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-purple-500 ring-2 ring-purple-400/40" />
              <span className="text-[10px] text-gray-400">Main Hub</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-cyan-400 ring-2 ring-cyan-400/40" />
              <span className="text-[10px] text-gray-400">Your Hub</span>
            </div>
            <div className="w-px h-3 bg-gray-700" />
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-amber-400" />
              <span className="text-[10px] text-gray-400">Major</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              <span className="text-[10px] text-gray-400">Intl</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-violet-400" />
              <span className="text-[10px] text-gray-400">Regional</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-1 h-1 rounded-full bg-gray-500" />
              <span className="text-[10px] text-gray-400">Inactive</span>
            </div>
          </div>
        </div>
      </div>

      <RouteSidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
        route={selectedRoute}
        allRoutes={routes}
      />
    </div>
  );
}