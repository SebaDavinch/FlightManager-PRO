import { useState, useEffect, useMemo, useCallback, memo } from 'react';
import { MapContainer, TileLayer, CircleMarker, Tooltip, useMap } from 'react-leaflet';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Globe, Route, Search, X, Filter, ChevronDown, Check 
} from 'lucide-react';
import { LiveRoute } from '../data/mockAirlines';
import { airports as airportData } from '../data/airports';
import { useLanguage } from '../contexts/LanguageContext';
import { CurvedFlightPath } from '../components/CurvedFlightPath';
import { RouteSidebar } from '../components/RouteSidebar';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { useGame } from '../contexts/GameContext';

interface LiveMapApiRoute {
  id: string;
  airline_id: string;
  airline_name: string;
  airline_iata: string;
  airline_color: string;
  origin: string;
  destination: string;
  aircraft_type: string;
  status: 'active' | 'scheduled';
}

interface LiveMapApiAirline {
  id: string;
  name: string;
  iata_code: string;
  color?: string;
}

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
  onRouteClick 
}: { 
  routes: LiveRoute[]; 
  selectedAirline: string | null; 
  onRouteClick: (route: LiveRoute) => void;
}) => {
  return (
    <>
      {routes.map(route => (
        <CurvedFlightPath
          key={route.id}
          from={route.fromCoords}
          to={route.toCoords}
          color={route.airlineColor}
          weight={selectedAirline ? 2 : 1.2}
          opacity={selectedAirline ? 0.6 : 0.2}
          animate={false}
          gradient={true}
          onClick={() => onRouteClick(route)}
        />
      ))}
    </>
  );
});

// Optimized Airports Layer
const AirportsLayer = memo(({
  airports,
  selectedOrigin,
  onAirportClick
}: {
  airports: { code: string, coords: [number, number] }[];
  selectedOrigin: string | null;
  onAirportClick: (code: string) => void;
}) => {
  const getCountryFlag = (country: string) => {
    switch (country) {
      case 'USA': return '🇺🇸';
      case 'Canada': return '🇨🇦';
      case 'Mexico': return '🇲🇽';
      case 'UK': return '🇬🇧';
      case 'France': return '🇫🇷';
      case 'Germany': return '🇩🇪';
      case 'Netherlands': return '🇳🇱';
      case 'Spain': return '🇪🇸';
      case 'Italy': return '🇮🇹';
      case 'Russia': return '🇷🇺';
      case 'Turkey': return '🇹🇷';
      case 'UAE': return '🇦🇪';
      case 'Japan': return '🇯🇵';
      case 'South Korea': return '🇰🇷';
      case 'Singapore': return '🇸🇬';
      case 'China': return '🇨🇳';
      case 'Thailand': return '🇹🇭';
      case 'Malaysia': return '🇲🇾';
      case 'India': return '🇮🇳';
      case 'Australia': return '🇦🇺';
      case 'New Zealand': return '🇳🇿';
      case 'Brazil': return '🇧🇷';
      case 'Argentina': return '🇦���';
      case 'Colombia': return '🇨🇴';
      case 'Peru': return '🇵🇪';
      case 'Chile': return '🇨🇱';
      case 'South Africa': return '🇿🇦';
      case 'Egypt': return '🇪🇬';
      case 'Ethiopia': return '🇪🇹';
      case 'Kenya': return '🇰🇪';
      case 'Nigeria': return '🇳🇬';
      default: return '✈️';
    }
  };

  return (
    <>
      {airports.map(airport => {
        const details = airportData.find(a => a.code === airport.code);
        const country = details?.country || '';
        const flag = getCountryFlag(country);
        const name = details?.name || airport.code;
        const city = details?.city || '';

        return (
          <CircleMarker
            key={airport.code}
            center={airport.coords}
            radius={selectedOrigin === airport.code ? 6 : 3}
            pathOptions={{
              fillColor: selectedOrigin === airport.code ? '#06b6d4' : '#fff',
              fillOpacity: selectedOrigin === airport.code ? 1 : 0.8,
              color: selectedOrigin === airport.code ? '#fff' : 'transparent',
              weight: selectedOrigin === airport.code ? 2 : 0
            }}
            eventHandlers={{
              click: () => onAirportClick(airport.code)
            }}
          >
            <Tooltip 
              direction="top" 
              offset={[0, -12]} 
              opacity={1}
              permanent={selectedOrigin === airport.code}
              interactive={true}
              className="custom-tooltip"
            >
              <div className="bg-[#1e2330] border border-[#2a2f3e] p-2 pr-2 rounded-lg shadow-2xl min-w-[300px] relative group">
                {/* Arrow Pointer */}
                <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-[#1e2330] border-r border-b border-[#2a2f3e] rotate-45" />
                
                <div className="flex items-center gap-3 relative z-10">
                  {/* File Icon / Flag Area (Thumbnail style) */}
                  <div className="w-12 h-12 rounded-lg bg-[#0a0d14] border border-[#2a2f3e] flex items-center justify-center text-3xl shadow-inner shrink-0 select-none">
                    {flag}
                  </div>
                  
                  {/* Text Content */}
                  <div className="flex flex-col flex-1 min-w-0 py-0.5">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-sm font-bold text-white truncate leading-none">{name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-[#06b6d4] bg-[#06b6d4]/10 px-1.5 py-0.5 rounded tracking-wide font-mono">
                          {airport.code}
                        </span>
                        <span className="text-xs text-gray-400 truncate leading-none">{city}, {country}</span>
                    </div>
                  </div>

                  {/* Close / Remove Button (Discord attachment style) */}
                  <div className="h-full flex items-center pl-2 border-l border-white/5 ml-1">
                    <button 
                        className="p-1.5 hover:bg-red-500/10 hover:text-red-400 text-gray-500 rounded-md transition-all group/btn"
                        onClick={(e) => {
                            e.stopPropagation(); // Prevent marker click
                            if (selectedOrigin === airport.code) {
                              onAirportClick(airport.code); // Deselect if selected
                            }
                        }}
                        title={selectedOrigin === airport.code ? "Deselect Airport" : "Close"}
                    >
                      <X className="w-4 h-4 transition-transform group-hover/btn:scale-110" />
                    </button>
                  </div>
                </div>
              </div>
            </Tooltip>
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
  const [airlines, setAirlines] = useState<LiveMapApiAirline[]>([]);
  const [selectedAirline, setSelectedAirline] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showRoutes, setShowRoutes] = useState(true);
  const [selectedRoute, setSelectedRoute] = useState<LiveRoute | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [mapView, setMapView] = useState<{center?: [number, number], zoom?: number}>({});
  const [selectedOrigin, setSelectedOrigin] = useState<string | null>(null);
  
  // New Filter States
  const [departureFilter, setDepartureFilter] = useState('');
  const [arrivalFilter, setArrivalFilter] = useState('');
  const [aircraftFilter, setAircraftFilter] = useState('');

  const mapApiRouteToLiveRoute = useCallback((route: LiveMapApiRoute): LiveRoute | null => {
    const fromAirport = airportData.find(a => a.code === route.origin);
    const toAirport = airportData.find(a => a.code === route.destination);
    if (!fromAirport || !toAirport) {
      return null;
    }

    const distance = Math.sqrt(
      Math.pow(fromAirport.lat - toAirport.lat, 2) +
      Math.pow(fromAirport.lng - toAirport.lng, 2)
    ) * 111;

    return {
      id: String(route.id),
      airlineId: String(route.airline_id),
      airlineName: route.airline_name || 'Unknown Airline',
      airlineIata: route.airline_iata || '??',
      airlineColor: route.airline_color || '#45B7D1',
      from: route.origin,
      to: route.destination,
      fromCoords: [fromAirport.lat, fromAirport.lng],
      toCoords: [toAirport.lat, toAirport.lng],
      aircraftType: route.aircraft_type || 'Unknown',
      distance,
      status: route.status || 'active',
    };
  }, []);

  // Initialize live map data from backend
  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const worldId = localStorage.getItem('currentServer') || gameState.server;
        const query = worldId ? `?world_id=${encodeURIComponent(worldId)}` : '';
        const response = await fetch(`/api/v2/live-map${query}`);
        if (!response.ok) {
          throw new Error(`Status ${response.status}`);
        }
        const data = await response.json();
        const mappedRoutes = ((data?.routes || []) as LiveMapApiRoute[])
          .map(mapApiRouteToLiveRoute)
          .filter(Boolean) as LiveRoute[];

        if (!mounted) return;
        setRoutes(mappedRoutes);
        setAirlines((data?.airlines || []) as LiveMapApiAirline[]);
      } catch (error) {
        console.error('Failed to load live map routes', error);
        if (mounted) {
          setRoutes([]);
          setAirlines([]);
        }
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [gameState.server, mapApiRouteToLiveRoute]);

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
        // Search for specific route (e.g. "LED OVB")
        const [from, to] = parts;
        filtered = filtered.filter(r => 
          (r.from === from && r.to === to) || 
          (r.from === to && r.to === from)
        );
      } else {
        // Search for airport or airline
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

  // Extract unique airports for markers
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
    setSelectedOrigin(prev => {
      if (prev === code) {
        return null;
      } else if (prev) {
        // Check for route
        const route = routes.find(r => 
          (r.from === prev && r.to === code) || 
          (r.from === code && r.to === prev)
        );
        
        if (route) {
          handleRouteClick(route);
          return null; // Reset selection after finding route
        }
        return code; // Switch selection to new airport
      } else {
        return code;
      }
    });
  }, [routes, handleRouteClick]);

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
    } else if (parts.length === 1 && parts[0].length === 3) {
      const airport = airports.find(a => a.code === parts[0]);
      if (airport) {
        setMapView({ center: airport.coords, zoom: 6 });
      }
    }
  }, [routes, airports]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch(searchQuery);
  };

  const stats = useMemo(() => {
    const totalDistance = routes.reduce((sum, route) => sum + route.distance, 0);
    return {
      routes: routes.length,
      totalDistance: Math.round(totalDistance),
    };
  }, [routes]);

  return (
    <div className="relative h-[calc(100vh-8rem)] w-full bg-[#0a0d14] overflow-hidden rounded-xl border border-[#1a1f2e]">
      {/* Global overrides for leaflet tooltip */}
      <style>
        {`
          .leaflet-tooltip.custom-tooltip {
            background-color: transparent !important;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
          }
          .leaflet-tooltip.custom-tooltip:before {
            display: none !important;
            border: none !important;
          }
        `}
      </style>

      {/* Filters Button & Dropdown */}
      <div className="absolute top-6 right-6 z-[2000] flex flex-col items-end">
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
                {/* Network / Airline Selection */}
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
                    {airlines.map((airline) => {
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
                            style={{ backgroundColor: airline.color || '#45B7D1', color: '#fff' }}
                          >
                            {airline.iata_code}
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
              placeholder="Search IATA (e.g. 'JFK' or 'LHR JFK')..."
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
          <span className="text-[10px] uppercase tracking-wider text-gray-500 font-medium">Try searching:</span>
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
            className="cursor-pointer hover:bg-green-500/20 hover:text-green-300 hover:border-green-500/30 text-xs text-gray-400 border-gray-700 bg-[#1a1f2e]/80 backdrop-blur transition-all"
            onClick={() => {
              setSearchQuery('SkyWings');
            }}
          >
            Airline Name
          </Badge>
        </div>

        {/* Airline Filters - REMOVED: Now inside the Filter Dropdown */}
        {/* <div className="mt-4 flex flex-wrap gap-2 justify-center pointer-events-auto">...</div> */}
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
              onRouteClick={handleRouteClick} 
            />
          )}

          <AirportsLayer 
            airports={airports} 
            selectedOrigin={selectedOrigin} 
            onAirportClick={onAirportClick} 
          />

          <ZoomControls />
        </MapContainer>
      </div>

      {/* Stats Footer (Minimal) */}
      <div className="absolute bottom-6 left-6 z-[1000] hidden md:block">
        <div className="flex gap-4">
          <Badge variant="outline" className="bg-[#1a1f2e]/80 border-[#2a2f3e] text-gray-300 backdrop-blur px-3 py-1.5 flex gap-2">
            <Globe className="w-3 h-3 text-cyan-400" />
            <span>{stats.totalDistance.toLocaleString()} km total routes</span>
          </Badge>
          <Badge variant="outline" className="bg-[#1a1f2e]/80 border-[#2a2f3e] text-gray-300 backdrop-blur px-3 py-1.5 flex gap-2">
            <Route className="w-3 h-3 text-purple-400" />
            <span>{stats.routes} active routes</span>
          </Badge>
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
