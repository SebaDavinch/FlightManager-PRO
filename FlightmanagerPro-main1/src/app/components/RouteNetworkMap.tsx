import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { CurvedFlightPath } from './CurvedFlightPath';
import 'leaflet/dist/leaflet.css';
import { airports } from '../data/airports';
import { ChevronDown, Plane, TrendingUp, X } from 'lucide-react';
import { toast } from 'sonner';

interface RouteNetworkMapProps {
  routes?: Array<{
    from: string;
    to: string;
    status: 'active' | 'inactive';
  }>;
  hubAirport?: string;
}

// Mock route financial data
const routeStats: Record<string, { profit: number; aircraft: number; passengers: number }> = {
  'JFK-LAX': { profit: 45600, aircraft: 2, passengers: 12450 },
  'JFK-LHR': { profit: 38200, aircraft: 1, passengers: 8200 },
  'DME-LHR': { profit: 32100, aircraft: 1, passengers: 7500 },
  'JFK-CDG': { profit: 28900, aircraft: 1, passengers: 6800 },
  'LAX-JFK': { profit: 45600, aircraft: 2, passengers: 12450 },
  'LHR-JFK': { profit: 38200, aircraft: 1, passengers: 8200 },
  'LHR-DME': { profit: 32100, aircraft: 1, passengers: 7500 },
  'CDG-JFK': { profit: 28900, aircraft: 1, passengers: 6800 },
};

export function RouteNetworkMap({ routes = [], hubAirport = 'JFK' }: RouteNetworkMapProps) {
  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedAirports, setSelectedAirports] = useState<string[]>([]);
  const [routeInfo, setRouteInfo] = useState<{
    from: string;
    to: string;
    stats: { profit: number; aircraft: number; passengers: number } | null;
  } | null>(null);

  // Get unique cities from routes
  const cities = ['all', ...new Set(routes.map(r => r.from))].map(code => {
    if (code === 'all') return { code: 'all', name: 'All Cities' };
    const airport = airports.find(a => a.code === code);
    return { code, name: airport ? `${airport.city} (${code})` : code };
  });

  // Filter routes based on selected city
  const filteredRoutes = selectedCity === 'all' 
    ? routes 
    : routes.filter(r => r.from === selectedCity);

  // Get all unique airports used in filtered routes
  const usedAirports = new Set<string>();
  filteredRoutes.forEach(route => {
    usedAirports.add(route.from);
    usedAirports.add(route.to);
  });

  // Handle airport click
  const handleAirportClick = (code: string) => {
    if (selectedAirports.length === 0) {
      // First airport selected
      setSelectedAirports([code]);
      setRouteInfo(null);
    } else if (selectedAirports.length === 1) {
      // Second airport selected
      if (selectedAirports[0] === code) {
        // Same airport clicked - deselect
        setSelectedAirports([]);
        setRouteInfo(null);
      } else {
        // Different airport - check if route exists
        const from = selectedAirports[0];
        const to = code;
        
        // Check if there's an actual route between these airports
        const hasRoute = filteredRoutes.some(r => 
          (r.from === from && r.to === to) || (r.from === to && r.to === from)
        );
        
        if (!hasRoute) {
          // No route exists - ignore click or show warning
          toast.error(`No route between ${from} and ${to}`);
          return;
        }
        
        const routeKey1 = `${from}-${to}`;
        const routeKey2 = `${to}-${from}`;
        const stats = routeStats[routeKey1] || routeStats[routeKey2] || null;
        
        setSelectedAirports([from, to]);
        setRouteInfo({ from, to, stats });
      }
    } else {
      // Reset and start over
      setSelectedAirports([code]);
      setRouteInfo(null);
    }
  };

  // Close route info panel
  const closeRouteInfo = () => {
    setSelectedAirports([]);
    setRouteInfo(null);
  };

  return (
    <div className="space-y-3">
      {/* Header with Filter and Legend */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-white">Route Network</h3>
        
        <div className="flex items-center gap-4">
          {/* City Filter */}
          <div className="relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center gap-2 px-3 py-1.5 bg-[#1a1f2e] border border-[#2a2f3e] rounded-lg text-sm text-white hover:border-cyan-500/50 transition-all"
            >
              <span className="text-xs">
                {cities.find(c => c.code === selectedCity)?.name || 'All Cities'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
            </button>
            
            {isDropdownOpen && (
              <div className="absolute right-0 top-full mt-1 w-48 bg-[#0f1420] border border-[#2a2f3e] rounded-lg shadow-xl z-10 max-h-60 overflow-y-auto">
                {cities.map(city => (
                  <button
                    key={city.code}
                    onClick={() => {
                      setSelectedCity(city.code);
                      setIsDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-sm hover:bg-[#1a1f2e] transition-colors ${
                      selectedCity === city.code ? 'text-cyan-400 bg-cyan-500/10' : 'text-gray-300'
                    }`}
                  >
                    {city.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Legend */}
          <div className="flex items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
              <span className="text-gray-400">Hub</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-cyan-500" />
              <span className="text-gray-400">Active</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
              <span className="text-gray-400">Available</span>
            </div>
          </div>
        </div>
      </div>

      {/* Map */}
      <div className="relative rounded-lg overflow-visible border border-[#1a1f2e]" style={{ height: '300px' }}>
        <div className="absolute inset-0 rounded-lg overflow-hidden">
          <MapContainer
            center={[20, 0]}
            zoom={2}
            style={{ height: '100%', width: '100%', background: '#0f1420' }}
            zoomControl={false}
            attributionControl={false}
          >
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            />

            {/* Draw Routes */}
            {filteredRoutes.map((route, index) => {
              const fromAirport = airports.find(a => a.code === route.from);
              const toAirport = airports.find(a => a.code === route.to);

              if (!fromAirport || !toAirport) return null;

              const positions: [number, number][] = [
                [fromAirport.lat, fromAirport.lng],
                [toAirport.lat, toAirport.lng]
              ];

              // Check if this route is selected
              const isSelected = 
                selectedAirports.length === 2 &&
                ((selectedAirports[0] === route.from && selectedAirports[1] === route.to) ||
                 (selectedAirports[0] === route.to && selectedAirports[1] === route.from));

              return (
                <CurvedFlightPath
                  key={`${route.from}-${route.to}-${index}`}
                  from={[fromAirport.lat, fromAirport.lng]}
                  to={[toAirport.lat, toAirport.lng]}
                  color={isSelected ? '#10b981' : (route.status === 'active' ? '#06b6d4' : '#6b7280')}
                  weight={isSelected ? 3 : 2}
                  opacity={isSelected ? 1 : 0.7}
                  animate={false}
                  gradient={true}
                />
              );
            })}

            {/* Draw Airports */}
            {Array.from(usedAirports).map(code => {
              const airport = airports.find(a => a.code === code);
              if (!airport) return null;

              const isHub = code === hubAirport;
              const isOrigin = filteredRoutes.some(r => r.from === code);
              const isDestination = filteredRoutes.some(r => r.to === code);
              const isSelected = selectedAirports.includes(code);

              let color = '#ef4444'; // Available (red)
              if (isHub) {
                color = '#10b981'; // Hub (green)
              } else if (isOrigin && isDestination) {
                color = '#06b6d4'; // Active (cyan)
              } else if (isOrigin || isDestination) {
                color = '#06b6d4'; // Active (cyan)
              }

              // Highlight selected airports
              if (isSelected) {
                color = '#fbbf24'; // Yellow for selected
              }

              return (
                <CircleMarker
                  key={code}
                  center={[airport.lat, airport.lng]}
                  radius={isSelected ? 10 : (isHub ? 8 : 6)}
                  pathOptions={{
                    fillColor: color,
                    fillOpacity: 1,
                    color: color,
                    weight: isSelected ? 3 : 2,
                    opacity: 0.8
                  }}
                  eventHandlers={{
                    click: () => handleAirportClick(code)
                  }}
                >
                  <Popup>
                    <div className="text-xs">
                      <div className="font-bold">{airport.code}</div>
                      <div className="text-gray-600">{airport.city}</div>
                      <div className="text-gray-500 text-xs">{airport.country}</div>
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })}
          </MapContainer>
        </div>

        {/* Route Info Panel */}
        {routeInfo && (
          <div className="absolute top-4 right-4 bg-[#0f1420] border border-[#2a2f3e] rounded-lg shadow-xl z-[1000] w-72">
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#2a2f3e]">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-bold text-white">{routeInfo.from}</span>
                  <span className="text-gray-500">→</span>
                  <span className="text-sm font-bold text-white">{routeInfo.to}</span>
                </div>
              </div>
              <button
                onClick={closeRouteInfo}
                className="text-gray-400 hover:text-gray-300 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {routeInfo.stats ? (
              <div className="p-4 space-y-3">
                <div className="flex items-center justify-between p-2 bg-[#1a1f2e] rounded-lg">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-green-400" />
                    <span className="text-xs text-gray-400">Daily Profit</span>
                  </div>
                  <span className="text-sm font-bold text-green-400">
                    +${routeInfo.stats.profit.toLocaleString()}
                  </span>
                </div>

                <div className="flex items-center justify-between p-2 bg-[#1a1f2e] rounded-lg">
                  <div className="flex items-center gap-2">
                    <Plane className="w-4 h-4 text-cyan-400" />
                    <span className="text-xs text-gray-400">Aircraft</span>
                  </div>
                  <span className="text-sm font-bold text-white">
                    {routeInfo.stats.aircraft}
                  </span>
                </div>

                <div className="flex items-center justify-between p-2 bg-[#1a1f2e] rounded-lg">
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    <span className="text-xs text-gray-400">Passengers</span>
                  </div>
                  <span className="text-sm font-bold text-white">
                    {routeInfo.stats.passengers.toLocaleString()}
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-4">
                <div className="text-sm text-gray-400 text-center">
                  No active route between these airports
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}