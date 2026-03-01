import { useContext, useEffect, useMemo, useState } from 'react';
import { GameContext } from '../contexts/GameContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Button } from '../components/ui/button';
import { ReportPlayerModal } from '../components/ReportPlayerModal';
import { PlayerProfileModal } from '../components/PlayerProfileModal';
import type { PlayerProfileData } from '../components/PlayerProfileModal';
import {
  Trophy,
  TrendingUp,
  DollarSign,
  Plane,
  Award,
  Medal,
  Crown,
  Star,
  ArrowUp,
  ArrowDown,
  Minus,
  Flag,
} from 'lucide-react';
import { motion } from 'motion/react';

interface LeaderboardEntry {
  airlineId?: string;
  rank: number;
  previousRank: number;
  airlineName: string;
  iataCode: string;
  icaoCode: string;
  logo: string;
  hq: string;
  value: number;
  fleet: number;
  routes: number;
  passengers: number;
  reputation: number;
  allianceName?: string;
}

export function Leaderboard() {
  const gameContext = useContext(GameContext);
  const [selectedTab, setSelectedTab] = useState('networth');
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportPlayerData, setReportPlayerData] = useState<{ name: string; id: string }>({ name: '', id: '' });
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [profilePlayerData, setProfilePlayerData] = useState<PlayerProfileData | null>(null);
  const [leaderboardData, setLeaderboardData] = useState<{
    networth: LeaderboardEntry[];
    revenue: LeaderboardEntry[];
    fleet: LeaderboardEntry[];
    reputation: LeaderboardEntry[];
  }>({ networth: [], revenue: [], fleet: [], reputation: [] });

  if (!gameContext) {
    return null;
  }

  const { gameState, currentUser } = gameContext;

  const currentAirline = useMemo(() => {
    try {
      const raw = localStorage.getItem('currentAirline');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const isCurrentAirlineEntry = (entry: LeaderboardEntry) => {
    const currentId = String(currentAirline?.id || '');
    if (currentId && String(entry.airlineId || '') === currentId) return true;
    const currentIcao = String(currentAirline?.icao_code || currentAirline?.icao || gameState.airline.icao || '').toUpperCase();
    const currentIata = String(currentAirline?.iata_code || currentAirline?.iata || gameState.airline.iata || '').toUpperCase();
    return (
      String(entry.icaoCode || '').toUpperCase() === currentIcao ||
      String(entry.iataCode || '').toUpperCase() === currentIata
    );
  };

  useEffect(() => {
    const loadLeaderboard = async () => {
      try {
        const currentServer = localStorage.getItem('currentServer') || '';
        const query = new URLSearchParams();
        if (currentServer) query.set('world_id', currentServer);
        const r = await fetch(`/api/v2/leaderboard?${query.toString()}`);
        if (!r.ok) return;
        const data = await r.json();

        const normalize = (items: any[], metric: 'networth' | 'revenue' | 'fleet' | 'reputation'): LeaderboardEntry[] =>
          (items || []).map((item: any) => ({
            rank: Number(item.rank || 0),
            previousRank: Number(item.previousRank || item.rank || 0),
            airlineName: String(item.airlineName || 'Unknown Airline'),
            iataCode: String(item.iataCode || ''),
            icaoCode: String(item.icaoCode || ''),
            logo: String(item.logo || '✈️'),
            hq: String(item.hq || 'N/A'),
            value:
              metric === 'networth'
                ? Number(item.netWorth || 0)
                : metric === 'revenue'
                  ? Number(item.dailyRevenue || 0)
                  : metric === 'fleet'
                    ? Number(item.fleet || 0)
                    : Number(item.reputation || 0),
            fleet: Number(item.fleet || 0),
            routes: Number(item.routes || 0),
            passengers: Number(item.passengers || 0),
            reputation: Number(item.reputation || 0),
            allianceName: item.allianceName,
            airlineId: String(item.airlineId || ''),
          }));

        setLeaderboardData({
          networth: normalize(data?.networth || [], 'networth'),
          revenue: normalize(data?.revenue || [], 'revenue'),
          fleet: normalize(data?.fleet || [], 'fleet'),
          reputation: normalize(data?.reputation || [], 'reputation'),
        });
      } catch (err) {
        console.error('Failed to load leaderboard:', err);
      }
    };

    loadLeaderboard();
  }, [currentUser?.id]);

  const handleReportPlayer = (playerName: string, playerId: string) => {
    setReportPlayerData({ name: playerName, id: playerId });
    setReportModalOpen(true);
  };

  const handleViewProfile = (entry: LeaderboardEntry) => {
    // Конвертируем LeaderboardEntry в PlayerProfileData
    const profileData: PlayerProfileData = {
      airlineName: entry.airlineName,
      iataCode: entry.iataCode,
      icaoCode: entry.icaoCode,
      logo: entry.logo,
      hq: entry.hq,
      rank: entry.rank,
      netWorth: entry.value,
      cash: entry.value * 0.8, // Mock: примерно 80% от net worth
      fleetSize: entry.fleet,
      routeCount: entry.routes,
      totalPassengers: entry.passengers,
      reputation: entry.reputation,
      allianceName: entry.allianceName,
      founded: `${2020 + Math.floor(Math.random() * 5)}`, // Mock: год основания
      serverId: 'Server-01', // Mock: ID сервера
    };
    setProfilePlayerData(profileData);
    setProfileModalOpen(true);
  };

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

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="w-6 h-6 text-yellow-400" />;
      case 2:
        return <Medal className="w-6 h-6 text-gray-400" />;
      case 3:
        return <Award className="w-6 h-6 text-amber-600" />;
      default:
        return <span className="text-xl font-bold text-gray-500">#{rank}</span>;
    }
  };

  const getRankChange = (current: number, previous: number) => {
    if (current < previous) {
      return (
        <div className="flex items-center gap-1 text-green-500">
          <ArrowUp className="w-4 h-4" />
          <span className="text-xs font-medium">{previous - current}</span>
        </div>
      );
    } else if (current > previous) {
      return (
        <div className="flex items-center gap-1 text-red-500">
          <ArrowDown className="w-4 h-4" />
          <span className="text-xs font-medium">{current - previous}</span>
        </div>
      );
    } else {
      return (
        <div className="flex items-center gap-1 text-gray-500">
          <Minus className="w-4 h-4" />
        </div>
      );
    }
  };

  const getRowStyle = (entry: LeaderboardEntry) => {
    const isCurrentAirline = isCurrentAirlineEntry(entry);
    
    if (entry.rank === 1) {
      return 'bg-gradient-to-r from-yellow-500/10 to-transparent border-l-4 border-yellow-500';
    } else if (entry.rank === 2) {
      return 'bg-gradient-to-r from-gray-400/10 to-transparent border-l-4 border-gray-400';
    } else if (entry.rank === 3) {
      return 'bg-gradient-to-r from-amber-600/10 to-transparent border-l-4 border-amber-600';
    } else if (isCurrentAirline) {
      return 'bg-gradient-to-r from-cyan-500/10 to-transparent border-l-4 border-cyan-500';
    }
    return 'border-l-4 border-transparent';
  };

  const getLogoGradient = (rank: number) => {
    switch (rank) {
      case 1:
        return 'bg-gradient-to-br from-yellow-400 to-yellow-600';
      case 2:
        return 'bg-gradient-to-br from-gray-300 to-gray-500';
      case 3:
        return 'bg-gradient-to-br from-amber-500 to-amber-700';
      default:
        return 'bg-gradient-to-br from-blue-500 to-cyan-600';
    }
  };

  const renderLeaderboardTable = (data: LeaderboardEntry[], valueKey: 'value' | 'fleet' | 'reputation') => {
    return (
      <div className="space-y-2">
        {data.map((entry, index) => {
          const isCurrentAirline = isCurrentAirlineEntry(entry);
          
          return (
            <motion.div
              key={entry.airlineName}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className={`${getRowStyle(entry)} hover:bg-white/5 transition-all group`}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    {/* Rank & Change */}
                    <div className="flex items-center gap-4 min-w-[100px]">
                      <div className="flex items-center justify-center w-12">
                        {getRankIcon(entry.rank)}
                      </div>
                      {getRankChange(entry.rank, entry.previousRank)}
                    </div>

                    {/* Airline Info */}
                    <div className="flex items-center gap-4 flex-1">
                      <div className={`w-12 h-12 ${getLogoGradient(entry.rank)} rounded-lg flex items-center justify-center overflow-hidden text-2xl shadow-lg`}>
                        {entry.logo?.startsWith('data:') ? (
                          <img src={entry.logo} alt={entry.airlineName} className="w-full h-full object-cover" />
                        ) : (
                          <span>{entry.logo}</span>
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className={`font-bold ${isCurrentAirline ? 'text-cyan-400' : 'text-white'}`}>
                            {entry.airlineName}
                          </span>
                          {isCurrentAirline && (
                            <Badge variant="outline" className="bg-cyan-500/20 text-cyan-400 border-cyan-500">
                              You
                            </Badge>
                          )}
                          {entry.allianceName && (
                            <Badge variant="outline" className="text-xs">
                              {entry.allianceName}
                            </Badge>
                          )}
                        </div>
                        <div className="text-xs text-gray-400 flex items-center gap-2">
                          <span>{entry.iataCode} / {entry.icaoCode}</span>
                          <span>•</span>
                          <span>HQ: {entry.hq}</span>
                        </div>
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="flex items-center gap-8 min-w-[400px]">
                      <div className="text-right">
                        <div className="text-xs text-gray-400">Value</div>
                        <div className="font-bold text-green-500">
                          {valueKey === 'value' ? formatCurrency(entry.value) : formatNumber(entry[valueKey])}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-gray-400">Fleet</div>
                        <div className="font-medium text-gray-300">{entry.fleet}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-gray-400">Routes</div>
                        <div className="font-medium text-gray-300">{entry.routes}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-gray-400">Reputation</div>
                        <div className="font-medium text-yellow-500">{entry.reputation}%</div>
                      </div>
                    </div>

                    {/* Report Button (not for own airline) */}
                    {!isCurrentAirline && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleReportPlayer(entry.airlineName, entry.icaoCode)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 hover:text-red-400 hover:bg-red-500/10"
                        title="Report player"
                      >
                        <Flag className="w-4 h-4" />
                      </Button>
                    )}

                    {/* Profile Button (not for own airline) */}
                    {!isCurrentAirline && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleViewProfile(entry)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 hover:text-blue-400 hover:bg-blue-500/10"
                        title="View profile"
                      >
                        <Plane className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    );
  };

  const currentAirlineRank = leaderboardData.networth.find((entry) => isCurrentAirlineEntry(entry))?.rank || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-yellow-400 via-yellow-500 to-amber-600 bg-clip-text text-transparent flex items-center gap-3">
          <Trophy className="w-10 h-10 text-yellow-500" />
          Leaderboard
        </h1>
        <p className="text-gray-400">
          Global rankings of airlines across all servers
        </p>
      </div>

      {/* Current Rank Card */}
      <Card className="bg-gradient-to-br from-cyan-500/10 via-blue-500/10 to-purple-500/10 border-cyan-500/30">
        <CardHeader>
          <CardTitle className="text-cyan-400">Your Current Ranking</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-5xl font-bold bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent">
                #{currentAirlineRank}
              </div>
              <div className="text-sm text-gray-400 mt-2">Overall Rank</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-500">{formatCurrency(gameState.cash)}</div>
              <div className="text-sm text-gray-400 mt-2">Net Worth</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-400">{gameState.fleet?.length || 0}</div>
              <div className="text-sm text-gray-400 mt-2">Fleet Size</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-400">{gameState.routes?.length || 0}</div>
              <div className="text-sm text-gray-400 mt-2">Routes</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Leaderboard Tabs */}
      <Card>
        <CardHeader>
          <CardTitle>Global Rankings</CardTitle>
          <CardDescription>Top 10 airlines ranked by different metrics</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="networth" value={selectedTab} onValueChange={setSelectedTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="networth" className="gap-2">
                <DollarSign className="w-4 h-4" />
                Net Worth
              </TabsTrigger>
              <TabsTrigger value="revenue" className="gap-2">
                <TrendingUp className="w-4 h-4" />
                Revenue
              </TabsTrigger>
              <TabsTrigger value="fleet" className="gap-2">
                <Plane className="w-4 h-4" />
                Fleet Size
              </TabsTrigger>
              <TabsTrigger value="reputation" className="gap-2">
                <Star className="w-4 h-4" />
                Reputation
              </TabsTrigger>
            </TabsList>

            <TabsContent value="networth" className="mt-6">
              {renderLeaderboardTable(leaderboardData.networth, 'value')}
            </TabsContent>

            <TabsContent value="revenue" className="mt-6">
              {renderLeaderboardTable(leaderboardData.revenue, 'value')}
            </TabsContent>

            <TabsContent value="fleet" className="mt-6">
              {renderLeaderboardTable(leaderboardData.fleet, 'fleet')}
            </TabsContent>

            <TabsContent value="reputation" className="mt-6">
              {renderLeaderboardTable(leaderboardData.reputation, 'reputation')}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Achievement Badges (Optional) */}
      <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="w-5 h-5 text-purple-400" />
            Top Achievements This Month
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-4 bg-white/5 rounded-lg">
              <Crown className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
              <div className="font-bold text-yellow-400">Market Leader</div>
              <div className="text-xs text-gray-400 mt-1">Most Revenue</div>
            </div>
            <div className="text-center p-4 bg-white/5 rounded-lg">
              <Plane className="w-8 h-8 text-blue-400 mx-auto mb-2" />
              <div className="font-bold text-blue-400">Fleet Commander</div>
              <div className="text-xs text-gray-400 mt-1">Largest Fleet</div>
            </div>
            <div className="text-center p-4 bg-white/5 rounded-lg">
              <Star className="w-8 h-8 text-purple-400 mx-auto mb-2" />
              <div className="font-bold text-purple-400">Customer Favorite</div>
              <div className="text-xs text-gray-400 mt-1">Highest Reputation</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Report Player Modal */}
      <ReportPlayerModal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        playerName={reportPlayerData.name}
        playerId={reportPlayerData.id}
      />

      {/* Player Profile Modal */}
      <PlayerProfileModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        playerData={profilePlayerData}
        onReport={() => {
          if (profilePlayerData) {
            handleReportPlayer(profilePlayerData.airlineName, profilePlayerData.icaoCode);
            setProfileModalOpen(false);
          }
        }}
      />
    </div>
  );
}