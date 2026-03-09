import { useState, useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Icon, LatLngExpression } from 'leaflet';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { airports as allAirports } from '../data/airports';
import { MapPin, Plane, Clock, DollarSign, TrendingUp, X, Package, Users, Shield, AlertTriangle, CheckCircle, Swords, ChevronDown, ChevronUp } from 'lucide-react';
import { toast } from 'sonner';
import { CurvedFlightPath } from './CurvedFlightPath';
import { Tabs, TabsList, TabsTrigger } from './ui/tabs';
import { generateMockRoutes, mockAirlines, LiveRoute } from '../data/mockAirlines';
import 'leaflet/dist/leaflet.css';

interface NewRouteModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateRoute: (from: string, to: string, routeType?: 'passenger' | 'cargo') => void;
}

interface SelectedAirport {
  code: string;
  name: string;
  city: string;
  country: string;
  lat: number;
  lng: number;
}

// Calculate distance between two points using Haversine formula
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the Earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return Math.round(R * c);
}

// Custom icon for airports
const createAirportIcon = (isSelected: boolean, isOrigin?: boolean) => {
  return new Icon({
    iconUrl: `data:image/svg+xml;base64,${btoa(`
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="10" fill="${isSelected ? (isOrigin ? '#06b6d4' : '#8b5cf6') : '#1e293b'}" stroke="${isSelected ? (isOrigin ? '#06b6d4' : '#8b5cf6') : '#475569'}" stroke-width="2"/>
        <circle cx="12" cy="12" r="4" fill="white"/>
      </svg>
    `)}`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12],
  });
};

// Component to fit map bounds
function MapBounds({ from, to }: { from: SelectedAirport | null; to: SelectedAirport | null }) {
  const map = useMap();
  
  useEffect(() => {
    if (from && to) {
      map.fitBounds([
        [from.lat, from.lng],
        [to.lat, to.lng]
      ], { padding: [100, 100] });
    }
  }, [from, to, map]);

  return null;
}

export function NewRouteModal({ open, onOpenChange, onCreateRoute }: NewRouteModalProps) {
  const [fromAirport, setFromAirport] = useState<SelectedAirport | null>(null);
  const [toAirport, setToAirport] = useState<SelectedAirport | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [routeType, setRouteType] = useState<'passenger' | 'cargo'>('passenger');
  const [showCompetition, setShowCompetition] = useState(true);

  // Generate mock routes once
  const worldRoutes = useMemo(() => generateMockRoutes(), []);

  // Find competitors on the selected route
  const competitors = useMemo(() => {
    if (!fromAirport || !toAirport) return [];
    const from = fromAirport.code;
    const to = toAirport.code;
    return worldRoutes.filter(r =>
      (r.from === from && r.to === to) || (r.from === to && r.to === from)
    );
  }, [fromAirport, toAirport, worldRoutes]);

  // Competition level
  const competitionLevel = useMemo(() => {
    const count = competitors.length;
    if (count === 0) return { label: 'No Competition', color: 'emerald', icon: CheckCircle, desc: 'No airlines currently operate this route. Great opportunity!' };
    if (count <= 2) return { label: 'Low Competition', color: 'green', icon: Shield, desc: `${count} airline${count > 1 ? 's' : ''} operating. Room for a new entrant.` };
    if (count <= 4) return { label: 'Moderate Competition', color: 'amber', icon: AlertTriangle, desc: `${count} airlines competing. Consider pricing strategy carefully.` };
    return { label: 'High Competition', color: 'red', icon: Swords, desc: `${count} airlines on this route. Expect aggressive pricing wars.` };
  }, [competitors]);

  const handleAirportClick = (airport: typeof allAirports[0]) => {
    const selectedAirport: SelectedAirport = {
      code: airport.code,
      name: airport.name,
      city: airport.city,
      country: airport.country,
      lat: airport.lat,
      lng: airport.lng,
    };

    if (!fromAirport) {
      setFromAirport(selectedAirport);
      toast.success(`Origin: ${airport.code} - ${airport.city}`);
    } else if (!toAirport && airport.code !== fromAirport.code) {
      setToAirport(selectedAirport);
      toast.success(`Destination: ${airport.code} - ${airport.city}`);
    } else if (airport.code === fromAirport.code) {
      toast.error('Origin and destination must be different');
    }
  };

  const handleReset = () => {
    setFromAirport(null);
    setToAirport(null);
  };

  const handleCreate = () => {
    if (fromAirport && toAirport) {
      onCreateRoute(fromAirport.code, toAirport.code, routeType);
      handleReset();
      onOpenChange(false);
      toast.success(`Route created: ${fromAirport.code} → ${toAirport.code}`);
    }
  };

  const filteredAirports = searchQuery
    ? allAirports.filter(airport => 
        airport.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        airport.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
        airport.country.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : allAirports;

  const distance = fromAirport && toAirport 
    ? calculateDistance(fromAirport.lat, fromAirport.lng, toAirport.lat, toAirport.lng)
    : 0;

  const estimatedFlightTime = distance > 0 ? Math.round((distance / 800) * 60) : 0; // ~800 km/h average speed
  
  // Passenger metrics
  const estimatedTicketPrice = distance > 0 ? Math.round(distance * 0.12) : 0; // $0.12 per km
  const estimatedDemand = distance > 0 ? Math.round(300 + (distance / 50)) : 0;
  
  // Cargo metrics
  const estimatedCargoPrice = distance > 0 ? (distance * 0.008).toFixed(2) : '0.00'; // $0.008 per km per kg
  const estimatedCargoDemand = distance > 0 ? Math.round(50 + (distance / 100)) : 0; // tons

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-7xl h-[90vh] bg-[#0f1420] border-[#1a1f2e] text-white p-0 overflow-hidden">
        <div className="flex flex-col h-full">
          {/* Header */}
          <DialogHeader className="px-6 py-4 border-b border-[#1a1f2e]">
            <div className="flex items-center justify-between">
              <div>
                <DialogTitle className="text-2xl">Create New Route</DialogTitle>
                <DialogDescription className="text-gray-400 text-sm mt-1">
                  Click on two airports to create a route
                </DialogDescription>
              </div>
              <div className="flex items-center gap-3">
                {/* Route Type Selector */}
                <Tabs value={routeType} onValueChange={(val) => setRouteType(val as 'passenger' | 'cargo')}>
                  <TabsList className="bg-[#1a1f2e]">
                    <TabsTrigger value="passenger" className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
                      <Users className="w-4 h-4 mr-2" />
                      Passenger
                    </TabsTrigger>
                    <TabsTrigger value="cargo" className="data-[state=active]:bg-orange-500/20 data-[state=active]:text-orange-400">
                      <Package className="w-4 h-4 mr-2" />
                      Cargo
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
                
                {(fromAirport || toAirport) && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleReset}
                    className="border-gray-600 text-gray-300 hover:bg-gray-800"
                  >
                    <X className="w-4 h-4 mr-1" />
                    Reset
                  </Button>
                )}
              </div>
            </div>
          </DialogHeader>

          {/* Map Container */}
          <div className="flex-1 relative">
            <MapContainer
              center={[20, 0]}
              zoom={2}
              className="h-full w-full"
              style={{ background: '#0a0f1a' }}
              zoomControl={true}
            >
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              />

              {/* Airport Markers */}
              {filteredAirports.map((airport) => {
                const isFrom = fromAirport?.code === airport.code;
                const isTo = toAirport?.code === airport.code;
                const isSelected = isFrom || isTo;

                return (
                  <Marker
                    key={airport.code}
                    position={[airport.lat, airport.lng]}
                    icon={createAirportIcon(isSelected, isFrom)}
                    eventHandlers={{
                      click: () => handleAirportClick(airport),
                    }}
                  >
                    <Popup>
                      <div className="text-gray-900">
                        <div className="font-bold text-lg">{airport.code}</div>
                        <div className="text-sm">{airport.name}</div>
                        <div className="text-xs text-gray-600">{airport.city}, {airport.country}</div>
                        <div className="text-xs text-gray-500 mt-1">{airport.continent}</div>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}

              {/* Route Line */}
              {fromAirport && toAirport && (
                <CurvedFlightPath
                  from={[fromAirport.lat, fromAirport.lng]}
                  to={[toAirport.lat, toAirport.lng]}
                  color="#06b6d4"
                  weight={3}
                  opacity={0.8}
                  animate={true}
                  gradient={true}
                />
              )}

              {fromAirport && toAirport && <MapBounds from={fromAirport} to={toAirport} />}
            </MapContainer>

            {/* Search Box Overlay */}
            <div className="absolute top-4 left-4 z-[1000] bg-[#0f1420] rounded-lg shadow-2xl border border-[#2a2f3e]">
              <input
                type="text"
                placeholder="Search airports (code, city, country)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-80 px-4 py-2 bg-[#0f1420] border-none rounded-lg text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>
          </div>

          {/* Route Info Panel */}
          {fromAirport && toAirport && (
            <div className="border-t border-[#1a1f2e] bg-[#0a0f1a] max-h-[45vh] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
              {/* Route Stats Row */}
              <div className="px-6 py-4">
                <div className="flex items-center justify-between gap-6">
                  {/* Route Info */}
                  <div className="flex items-center gap-6 flex-1">
                    {/* From */}
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-cyan-500/10 rounded-xl flex items-center justify-center border border-cyan-500/30">
                        <MapPin className="w-6 h-6 text-cyan-400" />
                      </div>
                      <div>
                        <div className="text-xs text-gray-400">From</div>
                        <div className="text-lg font-bold text-white">{fromAirport.code}</div>
                        <div className="text-xs text-gray-400">{fromAirport.city}</div>
                      </div>
                    </div>

                    {/* Arrow */}
                    <Plane className="w-6 h-6 text-cyan-400 rotate-90" />

                    {/* To */}
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center border border-purple-500/30">
                        <MapPin className="w-6 h-6 text-purple-400" />
                      </div>
                      <div>
                        <div className="text-xs text-gray-400">To</div>
                        <div className="text-lg font-bold text-white">{toAirport.code}</div>
                        <div className="text-xs text-gray-400">{toAirport.city}</div>
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="flex items-center gap-6 ml-6 pl-6 border-l border-[#1a1f2e]">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Plane className="w-4 h-4 text-blue-400" />
                          <span className="text-xs text-gray-400">Distance</span>
                        </div>
                        <div className="text-lg font-bold text-blue-400">{distance.toLocaleString()} km</div>
                      </div>

                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Clock className="w-4 h-4 text-green-400" />
                          <span className="text-xs text-gray-400">Flight Time</span>
                        </div>
                        <div className="text-lg font-bold text-green-400">
                          {Math.floor(estimatedFlightTime / 60)}h {estimatedFlightTime % 60}m
                        </div>
                      </div>

                      {routeType === 'passenger' && (
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <DollarSign className="w-4 h-4 text-amber-400" />
                            <span className="text-xs text-gray-400">Est. Ticket Price</span>
                          </div>
                          <div className="text-lg font-bold text-amber-400">${estimatedTicketPrice}</div>
                        </div>
                      )}

                      {routeType === 'passenger' && (
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <TrendingUp className="w-4 h-4 text-purple-400" />
                            <span className="text-xs text-gray-400">Est. Demand</span>
                          </div>
                          <div className="text-lg font-bold text-purple-400">{estimatedDemand}</div>
                        </div>
                      )}

                      {routeType === 'cargo' && (
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <DollarSign className="w-4 h-4 text-amber-400" />
                            <span className="text-xs text-gray-400">Est. Cargo Price</span>
                          </div>
                          <div className="text-lg font-bold text-amber-400">${estimatedCargoPrice} per kg</div>
                        </div>
                      )}

                      {routeType === 'cargo' && (
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <TrendingUp className="w-4 h-4 text-purple-400" />
                            <span className="text-xs text-gray-400">Est. Cargo Demand</span>
                          </div>
                          <div className="text-lg font-bold text-purple-400">{estimatedCargoDemand} tons</div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Create Button */}
                  <Button
                    onClick={handleCreate}
                    className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 px-8"
                    size="lg"
                  >
                    Create Route
                  </Button>
                </div>
              </div>

              {/* Competition Analysis */}
              <div className="border-t border-[#1a1f2e]">
                <button
                  onClick={() => setShowCompetition(!showCompetition)}
                  className="w-full px-6 py-3 flex items-center justify-between hover:bg-white/[0.02] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Swords className="w-4 h-4 text-orange-400" />
                    <span className="text-sm font-bold text-white">Competition Analysis</span>
                    <Badge
                      className={`text-[10px] px-2 py-0.5 border-0 ${
                        competitionLevel.color === 'emerald' ? 'bg-emerald-500/20 text-emerald-400' :
                        competitionLevel.color === 'green' ? 'bg-green-500/20 text-green-400' :
                        competitionLevel.color === 'amber' ? 'bg-amber-500/20 text-amber-400' :
                        'bg-red-500/20 text-red-400'
                      }`}
                    >
                      {competitionLevel.label}
                    </Badge>
                    <span className="text-xs text-gray-500">
                      {competitors.length} operator{competitors.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                  {showCompetition ? (
                    <ChevronUp className="w-4 h-4 text-gray-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-gray-500" />
                  )}
                </button>

                {showCompetition && (
                  <div className="px-6 pb-4">
                    {/* Competition Level Banner */}
                    <div className={`rounded-xl p-3 mb-4 flex items-center gap-3 border ${
                      competitionLevel.color === 'emerald' ? 'bg-emerald-500/5 border-emerald-500/20' :
                      competitionLevel.color === 'green' ? 'bg-green-500/5 border-green-500/20' :
                      competitionLevel.color === 'amber' ? 'bg-amber-500/5 border-amber-500/20' :
                      'bg-red-500/5 border-red-500/20'
                    }`}>
                      <competitionLevel.icon className={`w-5 h-5 shrink-0 ${
                        competitionLevel.color === 'emerald' ? 'text-emerald-400' :
                        competitionLevel.color === 'green' ? 'text-green-400' :
                        competitionLevel.color === 'amber' ? 'text-amber-400' :
                        'text-red-400'
                      }`} />
                      <p className="text-xs text-gray-300">{competitionLevel.desc}</p>
                    </div>

                    {competitors.length > 0 ? (
                      <div className="space-y-2">
                        <div className="grid grid-cols-[1fr_auto_auto_auto] gap-4 px-3 pb-2 border-b border-[#1a1f2e]">
                          <span className="text-[10px] uppercase tracking-wider text-gray-500 font-bold">Airline</span>
                          <span className="text-[10px] uppercase tracking-wider text-gray-500 font-bold">Direction</span>
                          <span className="text-[10px] uppercase tracking-wider text-gray-500 font-bold">Aircraft</span>
                          <span className="text-[10px] uppercase tracking-wider text-gray-500 font-bold">Status</span>
                        </div>
                        {competitors.map((route) => {
                          const airline = mockAirlines.find(a => a.id === route.airlineId);
                          return (
                            <div
                              key={route.id}
                              className="grid grid-cols-[1fr_auto_auto_auto] gap-4 items-center px-3 py-2.5 rounded-lg bg-[#151925] hover:bg-[#1a1f2e] transition-colors"
                            >
                              {/* Airline */}
                              <div className="flex items-center gap-3 min-w-0">
                                <div
                                  className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 shadow-sm"
                                  style={{ backgroundColor: route.airlineColor, color: '#fff' }}
                                >
                                  {airline?.logo || route.airlineIata}
                                </div>
                                <div className="min-w-0">
                                  <div className="text-sm font-bold text-white truncate">{route.airlineName}</div>
                                  <div className="text-[10px] text-gray-500">{route.airlineIata}</div>
                                </div>
                              </div>

                              {/* Direction */}
                              <div className="text-xs text-gray-300 font-mono whitespace-nowrap">
                                {route.from} → {route.to}
                              </div>

                              {/* Aircraft */}
                              <Badge variant="outline" className="border-[#2a2f3e] text-gray-300 text-[10px] whitespace-nowrap">
                                {route.aircraftType}
                              </Badge>

                              {/* Status */}
                              <Badge className={`text-[10px] border-0 whitespace-nowrap ${
                                route.status === 'active' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
                              }`}>
                                {route.status === 'active' ? 'Active' : 'Scheduled'}
                              </Badge>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-center py-6">
                        <CheckCircle className="w-10 h-10 text-emerald-400/50 mx-auto mb-2" />
                        <p className="text-sm text-gray-400">No competitors on this route</p>
                        <p className="text-xs text-gray-600 mt-1">You'll be the first airline to operate {fromAirport.code} → {toAirport.code}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Selection Hints */}
          {!fromAirport && !toAirport && (
            <div className="px-6 py-4 border-t border-[#1a1f2e] bg-[#0a0f1a]">
              <div className="flex items-center gap-3 text-gray-400">
                <MapPin className="w-5 h-5 text-cyan-400" />
                <span>Click on an airport to select the <span className="text-cyan-400 font-bold">origin</span></span>
              </div>
            </div>
          )}

          {fromAirport && !toAirport && (
            <div className="px-6 py-4 border-t border-[#1a1f2e] bg-[#0a0f1a]">
              <div className="flex items-center gap-3 text-gray-400">
                <MapPin className="w-5 h-5 text-purple-400" />
                <span>Click on another airport to select the <span className="text-purple-400 font-bold">destination</span></span>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}