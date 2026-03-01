import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import {
  Building2,
  Plane,
  MapPin,
  TrendingUp,
  Users,
  Trophy,
  Star,
  DollarSign,
  Route,
  Calendar,
  Globe,
  Flag,
  Award,
  Crown,
  Medal,
  BarChart3,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { motion } from 'motion/react';

export interface PlayerProfileData {
  airlineName: string;
  iataCode: string;
  icaoCode: string;
  logo: string;
  hq: string;
  rank: number;
  netWorth: number;
  cash: number;
  fleetSize: number;
  routeCount: number;
  totalPassengers: number;
  reputation: number;
  allianceName?: string;
  founded: string;
  serverId: string;
}

interface PlayerProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerData: PlayerProfileData | null;
  onReport?: () => void;
}

// Mock данные для флота игрока
const generateMockFleet = (fleetSize: number) => {
  const aircraftTypes = [
    { model: 'Boeing 737-800', range: '5,436 km', seats: 189 },
    { model: 'Airbus A320neo', range: '6,300 km', seats: 180 },
    { model: 'Boeing 787-9', range: '14,140 km', seats: 290 },
    { model: 'Airbus A350-900', range: '15,000 km', seats: 325 },
    { model: 'Boeing 777-300ER', range: '13,649 km', seats: 396 },
    { model: 'Airbus A330-300', range: '11,750 km', seats: 277 },
  ];

  return Array.from({ length: Math.min(fleetSize, 10) }, (_, i) => {
    const aircraft = aircraftTypes[Math.floor(Math.random() * aircraftTypes.length)];
    return {
      id: `ac-${i}`,
      registration: `N${Math.floor(Math.random() * 90000 + 10000)}`,
      ...aircraft,
      utilization: Math.floor(Math.random() * 40 + 60),
    };
  });
};

// Mock данные для маршрутов
const generateMockRoutes = () => {
  const routes = [
    { from: 'JFK', to: 'LHR', distance: '5,576 km', frequency: 'Daily' },
    { from: 'LAX', to: 'NRT', distance: '8,806 km', frequency: '5x/week' },
    { from: 'CDG', to: 'DXB', distance: '5,246 km', frequency: 'Daily' },
    { from: 'SYD', to: 'SIN', distance: '6,293 km', frequency: '3x/week' },
    { from: 'FRA', to: 'JFK', distance: '6,206 km', frequency: 'Daily' },
  ];

  return routes.slice(0, 5);
};

// Mock достижения
const generateAchievements = (reputation: number, netWorth: number) => {
  const achievements = [];
  
  if (netWorth > 1000000000) {
    achievements.push({ icon: Crown, name: 'Billionaire', color: 'text-yellow-400' });
  }
  if (reputation > 90) {
    achievements.push({ icon: Star, name: '5-Star Airline', color: 'text-purple-400' });
  }
  achievements.push({ icon: Trophy, name: 'Top 10 Ranking', color: 'text-cyan-400' });
  achievements.push({ icon: Award, name: 'Route Master', color: 'text-green-400' });
  
  return achievements;
};

export function PlayerProfileModal({ isOpen, onClose, playerData, onReport }: PlayerProfileModalProps) {
  const { t, language } = useLanguage();
  const [selectedTab, setSelectedTab] = useState('overview');

  if (!playerData) return null;

  const mockFleet = generateMockFleet(playerData.fleetSize);
  const mockRoutes = generateMockRoutes();
  const achievements = generateAchievements(playerData.reputation, playerData.netWorth);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) return { icon: Crown, color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500' };
    if (rank === 2) return { icon: Medal, color: 'text-gray-400', bg: 'bg-gray-500/10', border: 'border-gray-500' };
    if (rank === 3) return { icon: Award, color: 'text-amber-600', bg: 'bg-amber-500/10', border: 'border-amber-500' };
    return { icon: Trophy, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500' };
  };

  const rankBadge = getRankBadge(playerData.rank);
  const RankIcon = rankBadge.icon;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-gray-900 border-gray-700 text-white max-w-5xl max-h-[90vh] overflow-y-auto">
        {/* Header with Airline Logo and Basic Info */}
        <DialogHeader>
          <div className="flex items-start gap-6">
            {/* Logo */}
            <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center overflow-hidden text-5xl shadow-xl">
              {playerData.logo?.startsWith('data:') ? (
                <img src={playerData.logo} alt={playerData.airlineName} className="w-full h-full object-cover" />
              ) : (
                <span>{playerData.logo}</span>
              )}
            </div>

            {/* Airline Info */}
            <div className="flex-1">
              <div className="flex items-start justify-between">
                <div>
                  <DialogTitle className="text-3xl font-bold mb-2">{playerData.airlineName}</DialogTitle>
                  <div className="flex items-center gap-3 text-gray-400 mb-3">
                    <span className="font-mono text-lg">{playerData.iataCode}</span>
                    <span>•</span>
                    <span className="font-mono text-lg">{playerData.icaoCode}</span>
                    <span>•</span>
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      <span>HQ: {playerData.hq}</span>
                    </div>
                  </div>
                  
                  {/* Badges */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge className={`${rankBadge.bg} ${rankBadge.border} border`}>
                      <RankIcon className={`w-3 h-3 mr-1 ${rankBadge.color}`} />
                      <span className={rankBadge.color}>Rank #{playerData.rank}</span>
                    </Badge>
                    {playerData.allianceName && (
                      <Badge variant="outline" className="bg-purple-500/10 text-purple-400 border-purple-500">
                        <Users className="w-3 h-3 mr-1" />
                        {playerData.allianceName}
                      </Badge>
                    )}
                    <Badge variant="outline" className="bg-green-500/10 text-green-400 border-green-500">
                      <Calendar className="w-3 h-3 mr-1" />
                      Founded {playerData.founded}
                    </Badge>
                  </div>
                </div>

                {/* Report Button */}
                {onReport && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={onReport}
                    className="border-red-500/30 text-red-400 hover:bg-red-500/10 hover:border-red-500"
                  >
                    <Flag className="w-4 h-4 mr-2" />
                    Report
                  </Button>
                )}
              </div>
            </div>
          </div>
          <DialogDescription className="text-gray-400 mt-2">
            Profile details for {playerData.airlineName}
          </DialogDescription>
        </DialogHeader>

        {/* Stats Overview Cards */}
        <div className="grid grid-cols-4 gap-4 my-6">
          <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/30">
            <CardContent className="p-4 text-center">
              <DollarSign className="w-8 h-8 text-green-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-green-400">{formatCurrency(playerData.netWorth)}</div>
              <div className="text-xs text-gray-400 mt-1">Net Worth</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border-blue-500/30">
            <CardContent className="p-4 text-center">
              <Plane className="w-8 h-8 text-blue-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-blue-400">{playerData.fleetSize}</div>
              <div className="text-xs text-gray-400 mt-1">Aircraft</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/30">
            <CardContent className="p-4 text-center">
              <Route className="w-8 h-8 text-purple-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-purple-400">{playerData.routeCount}</div>
              <div className="text-xs text-gray-400 mt-1">Routes</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border-yellow-500/30">
            <CardContent className="p-4 text-center">
              <Star className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-yellow-400">{playerData.reputation}%</div>
              <div className="text-xs text-gray-400 mt-1">Reputation</div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs for detailed info */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">
              <BarChart3 className="w-4 h-4 mr-2" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="fleet">
              <Plane className="w-4 h-4 mr-2" />
              Fleet ({mockFleet.length})
            </TabsTrigger>
            <TabsTrigger value="routes">
              <Globe className="w-4 h-4 mr-2" />
              Routes ({mockRoutes.length})
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4 mt-4">
            {/* Achievements */}
            <Card className="bg-gray-800/30 border-gray-700">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-yellow-400" />
                  Achievements
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-4 gap-3">
                  {achievements.map((achievement, index) => {
                    const Icon = achievement.icon;
                    return (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex flex-col items-center p-3 bg-white/5 rounded-lg border border-gray-700"
                      >
                        <Icon className={`w-8 h-8 ${achievement.color} mb-2`} />
                        <div className="text-xs text-center text-gray-300">{achievement.name}</div>
                      </motion.div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Statistics */}
            <Card className="bg-gray-800/30 border-gray-700">
              <CardHeader>
                <CardTitle className="text-lg">Detailed Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                    <div className="flex items-center gap-3">
                      <DollarSign className="w-5 h-5 text-green-400" />
                      <span className="text-gray-300">Cash on Hand</span>
                    </div>
                    <span className="font-bold text-green-400">{formatCurrency(playerData.cash)}</span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Users className="w-5 h-5 text-blue-400" />
                      <span className="text-gray-300">Total Passengers Served</span>
                    </div>
                    <span className="font-bold text-blue-400">{formatNumber(playerData.totalPassengers)}</span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Globe className="w-5 h-5 text-purple-400" />
                      <span className="text-gray-300">Server</span>
                    </div>
                    <span className="font-bold text-purple-400">{playerData.serverId}</span>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                    <div className="flex items-center gap-3">
                      <TrendingUp className="w-5 h-5 text-cyan-400" />
                      <span className="text-gray-300">Average Fleet Utilization</span>
                    </div>
                    <span className="font-bold text-cyan-400">87%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Fleet Tab */}
          <TabsContent value="fleet" className="space-y-2 mt-4">
            {mockFleet.map((aircraft, index) => (
              <motion.div
                key={aircraft.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="bg-gray-800/30 border-gray-700 hover:bg-gray-800/50 transition-all">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-500/10 rounded-lg">
                          <Plane className="w-6 h-6 text-blue-400" />
                        </div>
                        <div>
                          <div className="font-bold text-white">{aircraft.model}</div>
                          <div className="text-sm text-gray-400">Registration: {aircraft.registration}</div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-6 text-sm">
                        <div className="text-right">
                          <div className="text-gray-400">Range</div>
                          <div className="font-medium text-cyan-400">{aircraft.range}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-gray-400">Seats</div>
                          <div className="font-medium text-purple-400">{aircraft.seats}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-gray-400">Utilization</div>
                          <div className="font-medium text-green-400">{aircraft.utilization}%</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
            
            {playerData.fleetSize > 10 && (
              <div className="text-center text-gray-500 text-sm py-2">
                + {playerData.fleetSize - 10} more aircraft
              </div>
            )}
          </TabsContent>

          {/* Routes Tab */}
          <TabsContent value="routes" className="space-y-2 mt-4">
            {mockRoutes.map((route, index) => (
              <motion.div
                key={`${route.from}-${route.to}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="bg-gray-800/30 border-gray-700 hover:bg-gray-800/50 transition-all">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-purple-500/10 rounded-lg">
                          <Route className="w-6 h-6 text-purple-400" />
                        </div>
                        <div>
                          <div className="font-bold text-white text-lg">
                            {route.from} → {route.to}
                          </div>
                          <div className="text-sm text-gray-400">Distance: {route.distance}</div>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <Badge variant="outline" className="bg-cyan-500/10 text-cyan-400 border-cyan-500">
                          {route.frequency}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
            
            <div className="text-center text-gray-500 text-sm py-2">
              Showing top 5 routes by revenue
            </div>
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-700">
          <Button
            variant="outline"
            onClick={onClose}
            className="border-gray-600 text-gray-300 hover:bg-gray-800"
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}