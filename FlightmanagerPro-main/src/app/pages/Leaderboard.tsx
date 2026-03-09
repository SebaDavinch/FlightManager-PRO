import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import {
  Trophy,
  Search,
  ArrowLeft,
  Home,
  Crown,
  TrendingUp,
  DollarSign,
  Plane,
  Route,
  Users,
  Star,
  Globe,
  ChevronDown,
  ChevronUp,
  Timer,
  ArrowUpDown,
  Sparkles,
  Medal,
  Filter,
  X,
  Eye,
  ExternalLink,
  BarChart3,
} from 'lucide-react';
import { Footer } from '../components/Footer';

// Ranking categories
type RankingCategory = 'netWorth' | 'revenue' | 'fleetSize' | 'routes' | 'passengers' | 'reputation';

interface LeaderboardEntry {
  rank: number;
  airlineName: string;
  iata: string;
  icao: string;
  ownerNickname: string;
  logo: string; // emoji placeholder
  serverId: string;
  serverName: string;
  serverRegion: string;
  regionColor: string;
  netWorth: number;
  monthlyRevenue: number;
  fleetSize: number;
  totalRoutes: number;
  totalPassengers: number;
  reputation: number;
  founded: string;
  allianceName?: string;
  allianceTag?: string;
  trend: 'up' | 'down' | 'stable';
  trendDelta: number;
  country: string;
}

const servers = [
  { id: 'all', name: 'All Servers', region: 'Global', color: 'cyan' },
  { id: 'eu-1', name: 'Europe Central', region: 'Europe', color: 'blue' },
  { id: 'us-east', name: 'US East Coast', region: 'Americas', color: 'purple' },
  { id: 'asia-1', name: 'Asia Pacific', region: 'Asia', color: 'orange' },
  { id: 'us-west', name: 'US West Coast', region: 'Americas', color: 'purple' },
  { id: 'sa-1', name: 'South America', region: 'Americas', color: 'purple' },
  { id: 'oceania', name: 'Oceania', region: 'Oceania', color: 'amber' },
];

const categoryConfig: Record<RankingCategory, { label: string; icon: any; color: string; format: (v: number) => string; suffix?: string }> = {
  netWorth: { label: 'Net Worth', icon: DollarSign, color: 'emerald', format: (v) => `$${(v / 1e6).toFixed(1)}M` },
  revenue: { label: 'Monthly Revenue', icon: TrendingUp, color: 'green', format: (v) => `$${(v / 1e6).toFixed(1)}M` },
  fleetSize: { label: 'Fleet Size', icon: Plane, color: 'cyan', format: (v) => `${v}`, suffix: ' aircraft' },
  routes: { label: 'Total Routes', icon: Route, color: 'blue', format: (v) => `${v}`, suffix: ' routes' },
  passengers: { label: 'Passengers', icon: Users, color: 'purple', format: (v) => v >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : `${(v / 1e3).toFixed(0)}K` },
  reputation: { label: 'Reputation', icon: Star, color: 'amber', format: (v) => `${v.toFixed(1)}`, suffix: ' / 100' },
};

// Generate mock leaderboard data
function generateMockData(): LeaderboardEntry[] {
  const airlines: Omit<LeaderboardEntry, 'rank'>[] = [
    { airlineName: 'Global Wings', iata: 'GW', icao: 'GLW', ownerNickname: 'SkyKing', logo: '🦅', serverId: 'eu-1', serverName: 'Europe Central', serverRegion: 'Europe', regionColor: 'blue', netWorth: 842000000, monthlyRevenue: 67000000, fleetSize: 127, totalRoutes: 89, totalPassengers: 4200000, reputation: 94.2, founded: 'Jan 2020', allianceName: 'Star Alliance', allianceTag: 'SA', trend: 'up', trendDelta: 3, country: '🇺🇸' },
    { airlineName: 'SkyMasters Intl', iata: 'SM', icao: 'SKM', ownerNickname: 'AviatorPro', logo: '✈️', serverId: 'eu-1', serverName: 'Europe Central', serverRegion: 'Europe', regionColor: 'blue', netWorth: 756000000, monthlyRevenue: 58000000, fleetSize: 112, totalRoutes: 76, totalPassengers: 3800000, reputation: 91.8, founded: 'Jan 2020', allianceName: 'oneworld', allianceTag: 'OW', trend: 'up', trendDelta: 1, country: '🇬🇧' },
    { airlineName: 'Pacific Express', iata: 'PX', icao: 'PAX', ownerNickname: 'TokyoFlyer', logo: '🌸', serverId: 'asia-1', serverName: 'Asia Pacific', serverRegion: 'Asia', regionColor: 'orange', netWorth: 689000000, monthlyRevenue: 52000000, fleetSize: 98, totalRoutes: 64, totalPassengers: 5100000, reputation: 88.4, founded: 'Feb 2020', trend: 'down', trendDelta: -2, country: '🇯🇵' },
    { airlineName: 'Eagle Air', iata: 'EA', icao: 'EAR', ownerNickname: 'FreeBird', logo: '🦅', serverId: 'us-east', serverName: 'US East Coast', serverRegion: 'Americas', regionColor: 'purple', netWorth: 634000000, monthlyRevenue: 49000000, fleetSize: 95, totalRoutes: 71, totalPassengers: 3500000, reputation: 90.1, founded: 'Dec 2019', allianceName: 'SkyTeam', allianceTag: 'ST', trend: 'up', trendDelta: 5, country: '🇺🇸' },
    { airlineName: 'Aurora Airlines', iata: 'AR', icao: 'AUR', ownerNickname: 'NorthStar', logo: '🌌', serverId: 'eu-1', serverName: 'Europe Central', serverRegion: 'Europe', regionColor: 'blue', netWorth: 598000000, monthlyRevenue: 44000000, fleetSize: 83, totalRoutes: 58, totalPassengers: 2900000, reputation: 92.7, founded: 'Jan 2020', allianceName: 'Star Alliance', allianceTag: 'SA', trend: 'stable', trendDelta: 0, country: '🇳🇴' },
    { airlineName: 'Condor Premium', iata: 'CP', icao: 'CPN', ownerNickname: 'LuftHans', logo: '🦅', serverId: 'eu-1', serverName: 'Europe Central', serverRegion: 'Europe', regionColor: 'blue', netWorth: 567000000, monthlyRevenue: 42000000, fleetSize: 77, totalRoutes: 55, totalPassengers: 2700000, reputation: 89.5, founded: 'Jan 2020', trend: 'up', trendDelta: 2, country: '🇩🇪' },
    { airlineName: 'Outback Airways', iata: 'OA', icao: 'OBA', ownerNickname: 'KangarooJet', logo: '🦘', serverId: 'oceania', serverName: 'Oceania', serverRegion: 'Oceania', regionColor: 'amber', netWorth: 423000000, monthlyRevenue: 31000000, fleetSize: 64, totalRoutes: 42, totalPassengers: 1800000, reputation: 86.3, founded: 'Jan 2020', trend: 'up', trendDelta: 8, country: '🇦🇺' },
    { airlineName: 'Samba Air', iata: 'SB', icao: 'SAB', ownerNickname: 'CarnavalPilot', logo: '🎭', serverId: 'sa-1', serverName: 'South America', serverRegion: 'Americas', regionColor: 'purple', netWorth: 312000000, monthlyRevenue: 24000000, fleetSize: 52, totalRoutes: 35, totalPassengers: 1500000, reputation: 83.9, founded: 'Feb 2020', allianceName: 'SkyTeam', allianceTag: 'ST', trend: 'up', trendDelta: 4, country: '🇧🇷' },
    { airlineName: 'Dragon Air Express', iata: 'DX', icao: 'DRX', ownerNickname: 'ShenLong', logo: '🐉', serverId: 'asia-1', serverName: 'Asia Pacific', serverRegion: 'Asia', regionColor: 'orange', netWorth: 521000000, monthlyRevenue: 39000000, fleetSize: 88, totalRoutes: 61, totalPassengers: 4800000, reputation: 87.1, founded: 'Jan 2020', allianceName: 'oneworld', allianceTag: 'OW', trend: 'down', trendDelta: -1, country: '🇨🇳' },
    { airlineName: 'FreedomJet', iata: 'FJ', icao: 'FRJ', ownerNickname: 'LibertyFlyer', logo: '🗽', serverId: 'us-west', serverName: 'US West Coast', serverRegion: 'Americas', regionColor: 'purple', netWorth: 489000000, monthlyRevenue: 36000000, fleetSize: 73, totalRoutes: 52, totalPassengers: 2400000, reputation: 85.6, founded: 'Dec 2019', trend: 'stable', trendDelta: 0, country: '🇺🇸' },
    { airlineName: 'Nordic Wings', iata: 'NW', icao: 'NWG', ownerNickname: 'VikingAir', logo: '⚔️', serverId: 'eu-1', serverName: 'Europe Central', serverRegion: 'Europe', regionColor: 'blue', netWorth: 445000000, monthlyRevenue: 33000000, fleetSize: 66, totalRoutes: 47, totalPassengers: 2200000, reputation: 91.0, founded: 'Jan 2020', allianceName: 'Star Alliance', allianceTag: 'SA', trend: 'up', trendDelta: 6, country: '🇸🇪' },
    { airlineName: 'Maple Leaf Air', iata: 'ML', icao: 'MLA', ownerNickname: 'CanuckPilot', logo: '🍁', serverId: 'us-east', serverName: 'US East Coast', serverRegion: 'Americas', regionColor: 'purple', netWorth: 398000000, monthlyRevenue: 29000000, fleetSize: 61, totalRoutes: 44, totalPassengers: 1900000, reputation: 88.2, founded: 'Jan 2020', trend: 'up', trendDelta: 3, country: '🇨🇦' },
    { airlineName: 'Desert Falcon', iata: 'DF', icao: 'DSF', ownerNickname: 'SandstormAce', logo: '🏜️', serverId: 'asia-1', serverName: 'Asia Pacific', serverRegion: 'Asia', regionColor: 'orange', netWorth: 378000000, monthlyRevenue: 28000000, fleetSize: 55, totalRoutes: 38, totalPassengers: 1600000, reputation: 84.7, founded: 'Feb 2020', trend: 'up', trendDelta: 7, country: '🇦🇪' },
    { airlineName: 'Alpine Express', iata: 'AX', icao: 'AEX', ownerNickname: 'SwissCheese', logo: '🏔️', serverId: 'eu-1', serverName: 'Europe Central', serverRegion: 'Europe', regionColor: 'blue', netWorth: 356000000, monthlyRevenue: 26000000, fleetSize: 48, totalRoutes: 33, totalPassengers: 1400000, reputation: 93.5, founded: 'Mar 2020', allianceName: 'Star Alliance', allianceTag: 'SA', trend: 'stable', trendDelta: 0, country: '🇨🇭' },
    { airlineName: 'Lotus Airlines', iata: 'LA', icao: 'LOT', ownerNickname: 'SaigonJet', logo: '🪷', serverId: 'asia-1', serverName: 'Asia Pacific', serverRegion: 'Asia', regionColor: 'orange', netWorth: 289000000, monthlyRevenue: 22000000, fleetSize: 43, totalRoutes: 29, totalPassengers: 2100000, reputation: 82.1, founded: 'Feb 2020', trend: 'up', trendDelta: 9, country: '🇻🇳' },
    { airlineName: 'Copa del Cielo', iata: 'CC', icao: 'CDC', ownerNickname: 'TangoAir', logo: '⚽', serverId: 'sa-1', serverName: 'South America', serverRegion: 'Americas', regionColor: 'purple', netWorth: 267000000, monthlyRevenue: 20000000, fleetSize: 40, totalRoutes: 27, totalPassengers: 1100000, reputation: 81.4, founded: 'Mar 2020', trend: 'down', trendDelta: -3, country: '🇦🇷' },
    { airlineName: 'Kiwi Air NZ', iata: 'KI', icao: 'KNZ', ownerNickname: 'AllBlacks', logo: '🥝', serverId: 'oceania', serverName: 'Oceania', serverRegion: 'Oceania', regionColor: 'amber', netWorth: 234000000, monthlyRevenue: 17000000, fleetSize: 35, totalRoutes: 24, totalPassengers: 900000, reputation: 87.8, founded: 'Feb 2020', trend: 'up', trendDelta: 4, country: '🇳🇿' },
    { airlineName: 'Sunset Airlines', iata: 'SS', icao: 'SUN', ownerNickname: 'CaliforniaDream', logo: '🌅', serverId: 'us-west', serverName: 'US West Coast', serverRegion: 'Americas', regionColor: 'purple', netWorth: 412000000, monthlyRevenue: 30000000, fleetSize: 59, totalRoutes: 41, totalPassengers: 2000000, reputation: 86.9, founded: 'Jan 2020', allianceName: 'oneworld', allianceTag: 'OW', trend: 'up', trendDelta: 2, country: '🇺🇸' },
    { airlineName: 'Monsoon Jet', iata: 'MJ', icao: 'MSJ', ownerNickname: 'MumbaiExpress', logo: '🌧️', serverId: 'asia-1', serverName: 'Asia Pacific', serverRegion: 'Asia', regionColor: 'orange', netWorth: 345000000, monthlyRevenue: 25000000, fleetSize: 50, totalRoutes: 36, totalPassengers: 3200000, reputation: 80.5, founded: 'Mar 2020', trend: 'up', trendDelta: 11, country: '🇮🇳' },
    { airlineName: 'Polar Express', iata: 'PE', icao: 'PLX', ownerNickname: 'ArcticFox', logo: '❄️', serverId: 'eu-1', serverName: 'Europe Central', serverRegion: 'Europe', regionColor: 'blue', netWorth: 310000000, monthlyRevenue: 23000000, fleetSize: 46, totalRoutes: 31, totalPassengers: 1300000, reputation: 90.3, founded: 'Feb 2020', trend: 'down', trendDelta: -1, country: '🇫🇮' },
  ];
  return airlines.map((a, i) => ({ ...a, rank: i + 1 }));
}

const allData = generateMockData();

export function Leaderboard() {
  const navigate = useNavigate();
  const [category, setCategory] = useState<RankingCategory>('netWorth');
  const [selectedServer, setSelectedServer] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortAsc, setSortAsc] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  const catConfig = categoryConfig[category];

  // Sort & filter data
  const sortedData = useMemo(() => {
    let data = [...allData];

    // Filter by server
    if (selectedServer !== 'all') {
      data = data.filter((d) => d.serverId === selectedServer);
    }

    // Filter by search
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      data = data.filter(
        (d) =>
          d.airlineName.toLowerCase().includes(q) ||
          d.ownerNickname.toLowerCase().includes(q) ||
          d.iata.toLowerCase().includes(q) ||
          d.icao.toLowerCase().includes(q) ||
          d.allianceName?.toLowerCase().includes(q) ||
          d.serverName.toLowerCase().includes(q)
      );
    }

    // Sort by category
    const key = category === 'revenue' ? 'monthlyRevenue' : category;
    data.sort((a, b) => {
      const aVal = (a as any)[key];
      const bVal = (b as any)[key];
      return sortAsc ? aVal - bVal : bVal - aVal;
    });

    // Re-rank
    return data.map((d, i) => ({ ...d, rank: i + 1 }));
  }, [category, selectedServer, searchQuery, sortAsc]);

  // Podium (top 3)
  const podium = sortedData.slice(0, 3);
  const rest = sortedData.slice(3);

  const getRankMedal = (rank: number) => {
    if (rank === 1) return { color: 'text-yellow-400', bg: 'bg-yellow-500/15 border-yellow-500/30', gradient: 'from-yellow-500/20 to-amber-500/10' };
    if (rank === 2) return { color: 'text-gray-300', bg: 'bg-gray-400/15 border-gray-400/30', gradient: 'from-gray-400/20 to-slate-500/10' };
    if (rank === 3) return { color: 'text-amber-600', bg: 'bg-amber-700/15 border-amber-700/30', gradient: 'from-amber-700/20 to-orange-700/10' };
    return { color: 'text-gray-500', bg: '', gradient: '' };
  };

  const getRegionBadge = (color: string) => {
    const colors: Record<string, string> = {
      blue: 'bg-blue-500/15 text-blue-400 border-blue-500/25',
      purple: 'bg-purple-500/15 text-purple-400 border-purple-500/25',
      orange: 'bg-orange-500/15 text-orange-400 border-orange-500/25',
      amber: 'bg-amber-500/15 text-amber-400 border-amber-500/25',
      cyan: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/25',
    };
    return colors[color] || colors.cyan;
  };

  const getTrendIcon = (entry: LeaderboardEntry) => {
    if (entry.trend === 'up') return <span className="text-emerald-400 text-xs flex items-center gap-0.5"><ChevronUp className="w-3 h-3" />+{entry.trendDelta}</span>;
    if (entry.trend === 'down') return <span className="text-red-400 text-xs flex items-center gap-0.5"><ChevronDown className="w-3 h-3" />{entry.trendDelta}</span>;
    return <span className="text-gray-500 text-xs">—</span>;
  };

  const getValue = (entry: LeaderboardEntry) => {
    switch (category) {
      case 'netWorth': return entry.netWorth;
      case 'revenue': return entry.monthlyRevenue;
      case 'fleetSize': return entry.fleetSize;
      case 'routes': return entry.totalRoutes;
      case 'passengers': return entry.totalPassengers;
      case 'reputation': return entry.reputation;
    }
  };

  // Stats summary
  const totalAirlines = sortedData.length;
  const totalServersShown = new Set(sortedData.map((d) => d.serverId)).size;
  const topValueFormatted = sortedData.length > 0 ? catConfig.format(getValue(sortedData[0])) : '—';

  return (
    <div className="min-h-screen bg-[#0a0d14] text-white">
      {/* Top navigation bar */}
      <nav className="sticky top-0 z-50 bg-[#0a0d14]/90 backdrop-blur-xl border-b border-[#1a1f2e]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/landing')} className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline text-sm">Back</span>
            </button>
            <div className="w-px h-5 bg-[#1a1f2e]" />
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-yellow-500 to-amber-600 rounded-lg flex items-center justify-center">
                <Trophy className="w-4 h-4 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-white text-sm">Global Leaderboard</h1>
                <p className="text-[10px] text-gray-500">Cross-Server Rankings</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate('/landing')} className="border-[#1e2538] text-gray-400 hover:text-white gap-1.5 hidden sm:flex">
              <Home className="w-3.5 h-3.5" />
              Home
            </Button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-yellow-500/10 border border-yellow-500/20 mb-4">
            <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
            <span className="text-xs text-yellow-400">Season 1 • Live Rankings</span>
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-yellow-400 via-amber-400 to-orange-400 bg-clip-text text-transparent mb-2">
            Global Leaderboard
          </h1>
          <p className="text-gray-400 max-w-lg mx-auto">
            Compare the best airlines across all servers. Rankings update every tick cycle.
          </p>
        </motion.div>

        {/* Summary stats */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-3 gap-3 mb-6"
        >
          {[
            { label: 'Airlines Ranked', value: totalAirlines, icon: <Plane className="w-4 h-4" />, color: 'cyan' },
            { label: 'Servers', value: totalServersShown, icon: <Globe className="w-4 h-4" />, color: 'blue' },
            { label: `Top ${catConfig.label}`, value: topValueFormatted, icon: <Crown className="w-4 h-4" />, color: 'yellow' },
          ].map((stat) => (
            <Card key={stat.label} className="bg-[#0f1420] border-[#1a1f2e] p-4">
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-${stat.color}-400`}>{stat.icon}</span>
                <span className="text-xs text-gray-500">{stat.label}</span>
              </div>
              <span className="text-xl font-bold text-white">{stat.value}</span>
            </Card>
          ))}
        </motion.div>

        {/* Category selector */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="mb-4"
        >
          <div className="flex flex-wrap gap-2">
            {(Object.entries(categoryConfig) as [RankingCategory, typeof categoryConfig[RankingCategory]][]).map(([key, cfg]) => {
              const Icon = cfg.icon;
              const isActive = category === key;
              return (
                <button
                  key={key}
                  onClick={() => setCategory(key)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm transition-all ${
                    isActive
                      ? `bg-${cfg.color}-500/15 text-${cfg.color}-400 border-${cfg.color}-500/30`
                      : 'bg-[#0f1420] border-[#1a1f2e] text-gray-500 hover:text-gray-300 hover:border-[#2a2f3e]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {cfg.label}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Search & Filters */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col sm:flex-row gap-3 mb-6"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <Input
              placeholder="Search airline, owner, IATA, alliance..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-[#0f1420] border-[#1a1f2e] text-white"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex gap-2">
            {/* Server filter */}
            <select
              value={selectedServer}
              onChange={(e) => setSelectedServer(e.target.value)}
              className="bg-[#0f1420] border border-[#1a1f2e] text-gray-300 text-sm rounded-lg px-3 py-2 outline-none focus:border-cyan-500/30 min-w-[160px]"
            >
              {servers.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>

            {/* Sort toggle */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSortAsc(!sortAsc)}
              className="border-[#1a1f2e] text-gray-400 hover:text-white gap-1.5 px-3"
              title={sortAsc ? 'Ascending' : 'Descending'}
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
              {sortAsc ? 'ASC' : 'DESC'}
            </Button>
          </div>
        </motion.div>

        {/* Podium — Top 3 */}
        {podium.length >= 3 && !searchQuery && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="mb-8"
          >
            <div className="grid grid-cols-3 gap-4 items-end">
              {/* 2nd place */}
              <PodiumCard entry={podium[1]} catConfig={catConfig} getValue={getValue} getRegionBadge={getRegionBadge} getTrendIcon={getTrendIcon} order={2} />
              {/* 1st place */}
              <PodiumCard entry={podium[0]} catConfig={catConfig} getValue={getValue} getRegionBadge={getRegionBadge} getTrendIcon={getTrendIcon} order={1} />
              {/* 3rd place */}
              <PodiumCard entry={podium[2]} catConfig={catConfig} getValue={getValue} getRegionBadge={getRegionBadge} getTrendIcon={getTrendIcon} order={3} />
            </div>
          </motion.div>
        )}

        {/* Rankings Table */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="bg-[#0f1420] border-[#1a1f2e] overflow-hidden">
            {/* Table header */}
            <div className="grid grid-cols-[60px_1fr_120px_140px_100px_80px] gap-2 px-4 py-3 border-b border-[#1a1f2e] text-xs text-gray-500 uppercase tracking-wider">
              <span className="text-center">#</span>
              <span>Airline</span>
              <span className="text-right">Server</span>
              <span className="text-right">{catConfig.label}</span>
              <span className="text-right">Trend</span>
              <span className="text-center">Info</span>
            </div>

            {/* Table body */}
            <div className="divide-y divide-[#1a1f2e]/50">
              {(searchQuery ? sortedData : rest).map((entry, idx) => {
                const medal = getRankMedal(entry.rank);
                const isExpanded = expandedRow === entry.icao + entry.serverId;
                const val = getValue(entry);
                return (
                  <div key={entry.icao + entry.serverId}>
                    <div
                      className={`grid grid-cols-[60px_1fr_120px_140px_100px_80px] gap-2 px-4 py-3 items-center transition-colors hover:bg-white/[0.02] ${
                        entry.rank <= 3 ? `bg-gradient-to-r ${medal.gradient}` : ''
                      }`}
                    >
                      {/* Rank */}
                      <div className="text-center">
                        {entry.rank <= 3 ? (
                          <div className={`inline-flex items-center justify-center w-8 h-8 rounded-full border ${medal.bg}`}>
                            {entry.rank === 1 ? <Crown className={`w-4 h-4 ${medal.color}`} /> : <span className={`font-bold ${medal.color}`}>{entry.rank}</span>}
                          </div>
                        ) : (
                          <span className="text-gray-500 font-mono">{entry.rank}</span>
                        )}
                      </div>

                      {/* Airline */}
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 bg-[#1a1f2e] rounded-xl flex items-center justify-center text-xl flex-shrink-0">
                          {entry.logo}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white truncate">{entry.airlineName}</span>
                            <span className="text-[10px] text-gray-600 font-mono">{entry.iata}</span>
                            <span className="text-base">{entry.country}</span>
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xs text-gray-500">by {entry.ownerNickname}</span>
                            {entry.allianceTag && (
                              <Badge className="bg-purple-500/10 text-purple-400 border-purple-500/20 border text-[9px] px-1 py-0">
                                {entry.allianceTag}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Server */}
                      <div className="text-right">
                        <Badge className={`${getRegionBadge(entry.regionColor)} border text-[10px]`}>
                          {entry.serverRegion}
                        </Badge>
                      </div>

                      {/* Value */}
                      <div className="text-right">
                        <span className={`font-bold text-${catConfig.color}-400`}>
                          {catConfig.format(val)}
                        </span>
                        {catConfig.suffix && <span className="text-xs text-gray-600">{catConfig.suffix}</span>}
                      </div>

                      {/* Trend */}
                      <div className="text-right">
                        {getTrendIcon(entry)}
                      </div>

                      {/* Expand */}
                      <div className="text-center">
                        <button
                          onClick={() => setExpandedRow(isExpanded ? null : entry.icao + entry.serverId)}
                          className={`p-1.5 rounded-lg transition-all ${isExpanded ? 'bg-cyan-500/10 text-cyan-400' : 'text-gray-600 hover:text-gray-300 hover:bg-white/5'}`}
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Expanded details */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-4 pt-1">
                            <div className="bg-[#0a0d14] border border-[#1a1f2e] rounded-xl p-4">
                              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                                {[
                                  { label: 'Net Worth', value: `$${(entry.netWorth / 1e6).toFixed(1)}M`, color: 'emerald' },
                                  { label: 'Revenue/mo', value: `$${(entry.monthlyRevenue / 1e6).toFixed(1)}M`, color: 'green' },
                                  { label: 'Fleet', value: `${entry.fleetSize} aircraft`, color: 'cyan' },
                                  { label: 'Routes', value: `${entry.totalRoutes}`, color: 'blue' },
                                  { label: 'Passengers', value: entry.totalPassengers >= 1e6 ? `${(entry.totalPassengers / 1e6).toFixed(1)}M` : `${(entry.totalPassengers / 1e3).toFixed(0)}K`, color: 'purple' },
                                  { label: 'Reputation', value: `${entry.reputation.toFixed(1)}/100`, color: 'amber' },
                                ].map((stat) => (
                                  <div key={stat.label} className="text-center p-2 rounded-lg bg-[#0f1420] border border-[#1a1f2e]">
                                    <div className="text-[10px] text-gray-500 mb-1">{stat.label}</div>
                                    <div className={`text-sm font-bold text-${stat.color}-400`}>{stat.value}</div>
                                  </div>
                                ))}
                              </div>
                              <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#1a1f2e]">
                                <div className="flex items-center gap-3 text-xs text-gray-500">
                                  <span>Founded: {entry.founded}</span>
                                  <span>•</span>
                                  <span>Server: {entry.serverName}</span>
                                  {entry.allianceName && (
                                    <>
                                      <span>•</span>
                                      <span>Alliance: {entry.allianceName}</span>
                                    </>
                                  )}
                                </div>
                                <span className="text-[10px] text-gray-600">{entry.icao} / {entry.iata}</span>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            {sortedData.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 text-gray-500">
                <Search className="w-8 h-8 mb-3 text-gray-600" />
                <p className="font-medium">No airlines found</p>
                <p className="text-sm mt-1">Try a different search or filter</p>
              </div>
            )}
          </Card>
        </motion.div>

        {/* Footer note */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-6 text-center text-xs text-gray-600"
        >
          <p>Rankings refresh every tick cycle • Data across {servers.length - 1} active servers • Season 1</p>
        </motion.div>
      </div>

      <Footer />
    </div>
  );
}

// Podium Card component for top 3
function PodiumCard({
  entry,
  catConfig,
  getValue,
  getRegionBadge,
  getTrendIcon,
  order,
}: {
  entry: LeaderboardEntry;
  catConfig: typeof categoryConfig[RankingCategory];
  getValue: (e: LeaderboardEntry) => number;
  getRegionBadge: (color: string) => string;
  getTrendIcon: (e: LeaderboardEntry) => JSX.Element;
  order: 1 | 2 | 3;
}) {
  const isFirst = order === 1;
  const medalColors = {
    1: { ring: 'ring-yellow-500/40', bg: 'from-yellow-500/10 to-amber-600/5', icon: 'text-yellow-400', badgeBg: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/25' },
    2: { ring: 'ring-gray-400/30', bg: 'from-gray-400/10 to-slate-500/5', icon: 'text-gray-300', badgeBg: 'bg-gray-400/15 text-gray-300 border-gray-400/25' },
    3: { ring: 'ring-amber-700/30', bg: 'from-amber-700/10 to-orange-800/5', icon: 'text-amber-600', badgeBg: 'bg-amber-700/15 text-amber-600 border-amber-700/25' },
  };
  const m = medalColors[order];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25 + order * 0.05 }}
    >
      <Card className={`bg-gradient-to-b ${m.bg} border-[#1a1f2e] p-4 text-center relative overflow-hidden ${isFirst ? 'ring-2 ' + m.ring : ''}`}>
        {/* Rank badge */}
        <div className="mb-3">
          {isFirst ? (
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-yellow-500/20 border-2 border-yellow-500/40 mx-auto">
              <Crown className="w-6 h-6 text-yellow-400" />
            </div>
          ) : (
            <div className={`inline-flex items-center justify-center w-10 h-10 rounded-full ${m.badgeBg} border mx-auto`}>
              <span className={`text-lg font-bold ${m.icon}`}>{order}</span>
            </div>
          )}
        </div>

        {/* Logo */}
        <div className={`w-14 h-14 ${isFirst ? 'w-16 h-16' : ''} bg-[#1a1f2e] rounded-2xl flex items-center justify-center text-3xl mx-auto mb-3`}>
          {entry.logo}
        </div>

        {/* Name */}
        <h3 className={`font-bold text-white ${isFirst ? 'text-lg' : 'text-sm'} truncate`}>{entry.airlineName}</h3>
        <div className="flex items-center justify-center gap-1 mt-1">
          <span className="text-base">{entry.country}</span>
          <span className="text-xs text-gray-500">by {entry.ownerNickname}</span>
        </div>

        {/* Server */}
        <div className="mt-2 flex justify-center">
          <Badge className={`${getRegionBadge(entry.regionColor)} border text-[10px]`}>
            {entry.serverName}
          </Badge>
        </div>

        {/* Value */}
        <div className={`mt-3 text-xl font-bold text-${catConfig.color}-400`}>
          {catConfig.format(getValue(entry))}
        </div>

        {/* Trend */}
        <div className="mt-1 flex justify-center">
          {getTrendIcon(entry)}
        </div>

        {/* Alliance */}
        {entry.allianceTag && (
          <div className="mt-2">
            <Badge className="bg-purple-500/10 text-purple-400 border-purple-500/20 border text-[9px]">
              {entry.allianceName}
            </Badge>
          </div>
        )}
      </Card>
    </motion.div>
  );
}
