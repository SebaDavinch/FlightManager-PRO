import { motion } from 'motion/react';
import { 
  X, Plane, MapPin, DollarSign, TrendingUp, Users, Clock, 
  AlertCircle, Target, Award, Shield, Activity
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
  if (!route) return null;

  const fromAirport = airports.find(a => a.code === route.from);
  const toAirport = airports.find(a => a.code === route.to);

  // Calculate flight time based on distance (average speed ~850 km/h)
  const flightTimeHours = Math.floor(route.distance / 850);
  const flightTimeMinutes = Math.round((route.distance / 850 - flightTimeHours) * 60);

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
                <p className="text-xs text-gray-400 mb-1">Ticket Price</p>
                <p className="text-lg font-bold text-green-400">${route.pricing.economy}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-1">Status</p>
                <Badge className="bg-green-500/20 text-green-400 border-green-500/50">
                  {route.status}
                </Badge>
              </div>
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