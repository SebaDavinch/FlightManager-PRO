import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { 
  Plane, 
  TrendingUp, 
  Users, 
  DollarSign, 
  Clock,
  Calendar,
  AlertCircle,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import { useTranslation } from '../hooks/useTranslation';

interface Flight {
  id: string;
  flightNumber: string;
  day: string;
  departureTime: string;
  arrivalTime: string;
  duration: number; // minutes
  loadFactor: number; // percentage
  revenue: number;
  profit: number;
  passengers: number;
  status: 'on-time' | 'delayed' | 'cancelled';
}

interface FlightStatisticsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  route: {
    from: string;
    to: string;
    distance: number;
    aircraftModel: string;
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
  totalFlights: number;
  weeklySchedule?: {
    totalFlightsPerWeek: number;
    averageFlightsPerDay: number;
  };
}

// Mock flight data generator
const generateFlightData = (routeFrom: string, routeTo: string, totalFlights: number): Flight[] => {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const flights: Flight[] = [];
  
  for (let i = 0; i < totalFlights; i++) {
    const dayIndex = i % 7;
    const baseHour = 6 + (i * 3) % 16; // Spread flights throughout the day
    const departureMinutes = baseHour * 60 + (Math.random() * 30);
    const durationMinutes = 90 + Math.random() * 60; // 1.5-2.5 hours
    
    const loadFactor = 70 + Math.random() * 25; // 70-95%
    const baseRevenue = 45000 + Math.random() * 15000;
    const revenue = Math.round(baseRevenue * (loadFactor / 100));
    const costs = revenue * 0.35; // 35% costs
    const profit = Math.round(revenue - costs);
    
    const passengers = Math.round(180 * (loadFactor / 100)); // Assuming 180 seats
    
    // Random status (mostly on-time)
    let status: 'on-time' | 'delayed' | 'cancelled' = 'on-time';
    const rand = Math.random();
    if (rand < 0.05) status = 'cancelled';
    else if (rand < 0.15) status = 'delayed';
    
    flights.push({
      id: `flight-${i}`,
      flightNumber: `N${(4000 + i).toString().padStart(4, '0')}`,
      day: days[dayIndex],
      departureTime: formatTime(departureMinutes),
      arrivalTime: formatTime(departureMinutes + durationMinutes),
      duration: Math.round(durationMinutes),
      loadFactor: Math.round(loadFactor),
      revenue,
      profit,
      passengers,
      status,
    });
  }
  
  return flights;
};

const formatTime = (minutes: number): string => {
  const hours = Math.floor(minutes / 60) % 24;
  const mins = Math.round(minutes % 60);
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
};

export function FlightStatisticsModal({
  open,
  onOpenChange,
  route,
  fromAirport,
  toAirport,
  totalFlights,
  weeklySchedule,
}: FlightStatisticsModalProps) {
  const { t } = useTranslation();
  
  const flights = generateFlightData(route.from, route.to, weeklySchedule?.totalFlightsPerWeek || totalFlights * 7);
  
  // Calculate totals
  const totalRevenue = flights.reduce((sum, f) => sum + f.revenue, 0);
  const totalProfit = flights.reduce((sum, f) => sum + f.profit, 0);
  const totalPassengers = flights.reduce((sum, f) => sum + f.passengers, 0);
  const averageLoadFactor = flights.reduce((sum, f) => sum + f.loadFactor, 0) / flights.length;
  
  const onTimeFlights = flights.filter(f => f.status === 'on-time').length;
  const delayedFlights = flights.filter(f => f.status === 'delayed').length;
  const cancelledFlights = flights.filter(f => f.status === 'cancelled').length;
  const onTimePercentage = (onTimeFlights / flights.length) * 100;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[#0a0e1a] border-cyan-500/20 max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Flight Statistics
          </DialogTitle>
          <div className="flex items-center gap-4 mt-2 text-sm">
            <div className="flex items-center gap-2">
              <Plane className="w-4 h-4 text-cyan-400" />
              <span className="text-gray-300">
                {fromAirport.city} ({route.from}) → {toAirport.city} ({route.to})
              </span>
            </div>
            <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/50">
              {route.aircraftModel}
            </Badge>
            <span className="text-gray-500">{route.distance} km</span>
          </div>
        </DialogHeader>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
          <Card className="bg-[#0f1420] border-cyan-500/20 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="w-4 h-4 text-cyan-400" />
              <p className="text-xs text-gray-400">Total Flights</p>
            </div>
            <p className="text-2xl font-bold text-cyan-400">{flights.length}</p>
            <p className="text-xs text-gray-500 mt-1">
              {weeklySchedule ? 'per week' : `${flights.length / 7}/day avg`}
            </p>
          </Card>

          <Card className="bg-[#0f1420] border-purple-500/20 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-4 h-4 text-purple-400" />
              <p className="text-xs text-gray-400">Passengers</p>
            </div>
            <p className="text-2xl font-bold text-purple-400">{totalPassengers.toLocaleString()}</p>
            <p className="text-xs text-gray-500 mt-1">{averageLoadFactor.toFixed(1)}% load factor</p>
          </Card>

          <Card className="bg-[#0f1420] border-green-500/20 p-4">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="w-4 h-4 text-green-400" />
              <p className="text-xs text-gray-400">Total Revenue</p>
            </div>
            <p className="text-2xl font-bold text-green-400">${(totalRevenue / 1000).toFixed(0)}K</p>
            <p className="text-xs text-gray-500 mt-1">${(totalRevenue / flights.length).toFixed(0)}/flight</p>
          </Card>

          <Card className="bg-[#0f1420] border-yellow-500/20 p-4">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-yellow-400" />
              <p className="text-xs text-gray-400">Total Profit</p>
            </div>
            <p className="text-2xl font-bold text-yellow-400">${(totalProfit / 1000).toFixed(0)}K</p>
            <p className="text-xs text-gray-500 mt-1">${(totalProfit / flights.length).toFixed(0)}/flight</p>
          </Card>
        </div>

        {/* On-Time Performance */}
        <Card className="bg-[#0f1420] border-[#1a1f2e] p-4 mt-4">
          <h3 className="text-sm font-bold text-white mb-3">On-Time Performance</h3>
          <div className="grid grid-cols-3 gap-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-400" />
              <div>
                <p className="text-lg font-bold text-green-400">{onTimeFlights}</p>
                <p className="text-xs text-gray-500">On-Time</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-400" />
              <div>
                <p className="text-lg font-bold text-amber-400">{delayedFlights}</p>
                <p className="text-xs text-gray-500">Delayed</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <XCircle className="w-4 h-4 text-red-400" />
              <div>
                <p className="text-lg font-bold text-red-400">{cancelledFlights}</p>
                <p className="text-xs text-gray-500">Cancelled</p>
              </div>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-gray-700">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-400">Overall Reliability</span>
              <span className={`font-bold ${onTimePercentage >= 90 ? 'text-green-400' : onTimePercentage >= 80 ? 'text-amber-400' : 'text-red-400'}`}>
                {onTimePercentage.toFixed(1)}%
              </span>
            </div>
          </div>
        </Card>

        {/* Flight List */}
        <Card className="bg-[#0f1420] border-[#1a1f2e] p-4 mt-4">
          <h3 className="text-sm font-bold text-white mb-3">Individual Flights</h3>
          
          {/* Header */}
          <div className="grid grid-cols-8 gap-2 pb-2 border-b border-gray-700 text-xs text-gray-400 font-medium">
            <div>Flight #</div>
            <div>Day</div>
            <div>Departure</div>
            <div>Arrival</div>
            <div className="text-center">Load</div>
            <div className="text-center">Pax</div>
            <div className="text-right">Revenue</div>
            <div className="text-right">Profit</div>
          </div>

          {/* Flight Rows */}
          <div className="space-y-1 mt-2 max-h-96 overflow-y-auto">
            {flights.map((flight) => (
              <div
                key={flight.id}
                className={`grid grid-cols-8 gap-2 py-2 px-2 rounded text-xs hover:bg-[#1a1f2e] transition-colors ${
                  flight.status === 'cancelled' ? 'opacity-50' : ''
                }`}
              >
                <div className="flex items-center gap-1">
                  <span className="font-mono text-cyan-400 font-medium">{flight.flightNumber}</span>
                  {flight.status === 'delayed' && (
                    <AlertCircle className="w-3 h-3 text-amber-400" />
                  )}
                  {flight.status === 'cancelled' && (
                    <XCircle className="w-3 h-3 text-red-400" />
                  )}
                </div>
                <div className="text-gray-400">{flight.day.slice(0, 3)}</div>
                <div className="text-gray-300 font-mono">{flight.departureTime}</div>
                <div className="text-gray-300 font-mono">{flight.arrivalTime}</div>
                <div className="text-center">
                  <Badge 
                    className={`text-[10px] ${
                      flight.loadFactor >= 85 
                        ? 'bg-green-500/20 text-green-400 border-green-500/50'
                        : flight.loadFactor >= 70
                        ? 'bg-amber-500/20 text-amber-400 border-amber-500/50'
                        : 'bg-red-500/20 text-red-400 border-red-500/50'
                    }`}
                  >
                    {flight.loadFactor}%
                  </Badge>
                </div>
                <div className="text-center text-gray-300">{flight.passengers}</div>
                <div className="text-right text-gray-300 font-mono">
                  ${(flight.revenue / 1000).toFixed(1)}K
                </div>
                <div className={`text-right font-mono font-medium ${
                  flight.profit > 0 ? 'text-green-400' : 'text-red-400'
                }`}>
                  ${(flight.profit / 1000).toFixed(1)}K
                </div>
              </div>
            ))}
          </div>
        </Card>
      </DialogContent>
    </Dialog>
  );
}
