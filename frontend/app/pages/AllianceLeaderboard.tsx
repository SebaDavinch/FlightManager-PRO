import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { alliances as defaultAlliances, Alliance } from '../data/gameData';
import { useGame } from '../contexts/GameContext';
import { AllianceRecord, getSessionAllianceId, listAlliancesFromCollection } from '../utils/alliancesApi';
import {
  Trophy,
  Users,
  Plane,
  Route,
  TrendingUp,
  DollarSign,
  Star,
  Crown,
  Shield,
  ChevronUp,
  ChevronDown,
  ArrowUpDown,
  Search,
  Eye,
  Handshake,
  Sparkles,
  Medal,
  MapPin,
  Globe,
  Calendar,
  ArrowLeft,
  BarChart3,
  Zap,
  Target,
  Flame,
} from 'lucide-react';

// ===== Types =====
type AllianceRankingCategory = 'totalContribution' | 'memberCount' | 'totalFleet' | 'totalRoutes' | 'avgReputation' | 'power';

interface AllianceLeaderboardEntry {
  rank: number;
  alliance: Alliance;
  totalContribution: number;
  memberCount: number;
  totalFleet: number;
  totalRoutes: number;
  avgReputation: number;
  power: number; // composite score
  trend: 'up' | 'down' | 'stable';
  trendDelta: number;
  totalHubs: number;
}

// ===== Config =====
const categoryConfig: Record<AllianceRankingCategory, { label: string; icon: any; color: string; format: (v: number) => string; description: string }> = {
  power: { label: 'Power Rating', icon: Zap, color: 'cyan', format: (v) => v.toLocaleString(), description: 'Composite score based on all metrics' },
  totalContribution: { label: 'Contribution', icon: DollarSign, color: 'emerald', format: (v) => v >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : `${(v / 1e3).toFixed(0)}K`, description: 'Total contribution points from all members' },
  memberCount: { label: 'Members', icon: Users, color: 'purple', format: (v) => `${v}`, description: 'Number of airline members' },
  totalFleet: { label: 'Total Fleet', icon: Plane, color: 'blue', format: (v) => `${v}`, description: 'Combined fleet size of all members' },
  totalRoutes: { label: 'Total Routes', icon: Route, color: 'orange', format: (v) => `${v}`, description: 'Combined route network' },
  avgReputation: { label: 'Avg Reputation', icon: Star, color: 'amber', format: (v) => `${v.toFixed(1)}%`, description: 'Average reputation across members' },
};

// ===== Generate Alliance Leaderboard Data =====
function generateAllianceData(allAlliances: Alliance[]): AllianceLeaderboardEntry[] {
  return allAlliances.map((alliance) => {
    const totalContribution = alliance.members.reduce((sum, m) => sum + m.contribution, 0);
    const totalFleet = alliance.members.reduce((sum, m) => sum + (m.fleet || 0), 0);
    const totalRoutes = alliance.members.reduce((sum, m) => sum + (m.routes || 0), 0);
    const memberCount = alliance.members.length;
    const totalHubs = alliance.members.filter(m => m.hub).length;
    // Mock avg reputation
    const avgReputation = 75 + Math.random() * 20;
    // Composite power = contribution * 0.3 + fleet * 100 * 0.25 + routes * 100 * 0.25 + memberCount * 1000 * 0.1 + avgReputation * 100 * 0.1
    const power = Math.round(
      totalContribution * 0.3 +
      totalFleet * 100 * 0.25 +
      totalRoutes * 100 * 0.25 +
      memberCount * 1000 * 0.1 +
      avgReputation * 100 * 0.1
    );

    const trends: ('up' | 'down' | 'stable')[] = ['up', 'up', 'stable', 'down'];
    const trend = trends[Math.floor(Math.random() * trends.length)];
    const trendDelta = trend === 'up' ? Math.floor(Math.random() * 5) + 1 : trend === 'down' ? -(Math.floor(Math.random() * 3) + 1) : 0;

    return {
      rank: 0,
      alliance,
      totalContribution,
      memberCount,
      totalFleet,
      totalRoutes,
      avgReputation,
      power,
      trend,
      trendDelta,
      totalHubs,
    };
  });
}

// ===== Rank Medal =====
const getRankMedal = (rank: number) => {
  if (rank === 1) return { emoji: '', color: 'text-yellow-400', bg: 'bg-gradient-to-br from-yellow-500/20 to-amber-500/10 border-yellow-500/30', ring: 'ring-yellow-500/30' };
  if (rank === 2) return { emoji: '', color: 'text-gray-300', bg: 'bg-gradient-to-br from-gray-400/20 to-slate-400/10 border-gray-400/30', ring: 'ring-gray-400/30' };
  if (rank === 3) return { emoji: '', color: 'text-amber-600', bg: 'bg-gradient-to-br from-amber-700/20 to-orange-700/10 border-amber-700/30', ring: 'ring-amber-700/30' };
  return { emoji: '', color: 'text-gray-500', bg: 'bg-[#141927] border-[#1a1f2e]', ring: '' };
};

// ===== Component =====
export function AllianceLeaderboard() {
  const navigate = useNavigate();
  const { gameState } = useGame();
  const [category, setCategory] = useState<AllianceRankingCategory>('power');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortAsc, setSortAsc] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [collectionAlliances, setCollectionAlliances] = useState<Alliance[]>([]);

  const buildTagFromName = (name: string) => {
    const chars = name
      .toUpperCase()
      .replace(/[^A-Z0-9\s]/g, '')
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part[0])
      .join('')
      .slice(0, 4);
    if (chars.length >= 2) return chars;
    const compact = name.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3);
    return compact || 'AL';
  };

  const mapCollectionAllianceToView = (record: AllianceRecord): Alliance => {
    const members = (record.members_details || []).map((member) => ({
      airlineIata: (member.airline_iata || buildTagFromName(member.airline_name || member.username || 'AL')).slice(0, 3),
      airlineName: member.airline_name || member.username || member.email || 'Airline',
      airlineLogo: member.airline_logo || '✈️',
      ownerName: member.username || member.email?.split('@')[0] || 'Player',
      role: (member.role || 'member') as 'leader' | 'officer' | 'member' | 'founder',
      joinedDate: member.joined_date || `${new Date().getFullYear()}-01-01`,
      contribution: 0,
      hub: member.hub || undefined,
      routes: 0,
      fleet: 0,
    }));
    const founded = record.founded_at ? new Date(record.founded_at).getFullYear() : new Date().getFullYear();
    const palette = ['#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#ef4444'];
    const hash = Array.from(String(record.id || record.alliance_name || 'alliance')).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

    return {
      id: record.id,
      name: record.alliance_name || 'Alliance',
      tag: (record.tag || buildTagFromName(record.alliance_name || 'Alliance')).toUpperCase(),
      logo: '🤝',
      logoUrl: record.logo_url || undefined,
      color: palette[hash % palette.length],
      description: record.alliance_desc || 'Player alliance.',
      founded: Number.isNaN(founded) ? new Date().getFullYear() : founded,
      headquarters: members.find((m) => m.hub)?.hub || gameState.airline.hubAirport || 'N/A',
      members,
      benefits: { codeshareBonus: 5, reputationBonus: 3, fuelDiscount: 2, maintenanceDiscount: 3 },
      requirements: { minReputation: 30, minFleetSize: 3, minRoutes: 5 },
      type: 'custom',
      creationCost: 5000000,
    };
  };

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const records = await listAlliancesFromCollection(gameState.server || undefined);
        if (!active) return;
        setCollectionAlliances((records || []).map(mapCollectionAllianceToView));
      } catch {
        if (active) setCollectionAlliances([]);
      }
    };

    void load();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState.server]);

  const allAlliances = useMemo(() => {
    return [...defaultAlliances, ...collectionAlliances].reduce<Alliance[]>((acc, alliance) => {
      if (acc.some((existing) => existing.id === alliance.id)) return acc;
      acc.push(alliance);
      return acc;
    }, []);
  }, [collectionAlliances]);

  const rawData = useMemo(() => generateAllianceData(allAlliances), [allAlliances]);

  const sortedData = useMemo(() => {
    let data = [...rawData];

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      data = data.filter(d =>
        d.alliance.name.toLowerCase().includes(q) ||
        d.alliance.tag.toLowerCase().includes(q) ||
        d.alliance.members.some(m => m.airlineName.toLowerCase().includes(q))
      );
    }

    data.sort((a, b) => {
      const aVal = a[category];
      const bVal = b[category];
      return sortAsc ? (aVal as number) - (bVal as number) : (bVal as number) - (aVal as number);
    });

    return data.map((d, i) => ({ ...d, rank: i + 1 }));
  }, [rawData, category, searchQuery, sortAsc]);

  const podium = sortedData.slice(0, 3);
  const rest = sortedData.slice(3);
  const catConfig = categoryConfig[category];
  const CatIcon = catConfig.icon;

  const userAllianceId = getSessionAllianceId();

  const getTrendIcon = (entry: AllianceLeaderboardEntry) => {
    if (entry.trend === 'up') return <span className="text-emerald-400 text-xs flex items-center gap-0.5"><ChevronUp className="w-3 h-3" />+{entry.trendDelta}</span>;
    if (entry.trend === 'down') return <span className="text-red-400 text-xs flex items-center gap-0.5"><ChevronDown className="w-3 h-3" />{entry.trendDelta}</span>;
    return <span className="text-gray-500 text-xs">-</span>;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/alliances')}
            className="text-gray-400 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2">
              <Trophy className="w-7 h-7 text-amber-400" />
              Alliance Leaderboard
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">Top alliances ranked by performance</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="text"
              placeholder="Search alliances..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 bg-[#0f1420] border border-[#1a1f2e] rounded-lg text-sm text-white placeholder-gray-600 focus:outline-none focus:border-cyan-500/50 w-56"
            />
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSortAsc(!sortAsc)}
            className="border-[#1a1f2e] text-gray-400 hover:text-white"
          >
            <ArrowUpDown className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
        {(Object.keys(categoryConfig) as AllianceRankingCategory[]).map((key) => {
          const cfg = categoryConfig[key];
          const Icon = cfg.icon;
          const isActive = category === key;
          return (
            <button
              key={key}
              onClick={() => setCategory(key)}
              className={`
                flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all shrink-0
                ${isActive
                  ? `bg-${cfg.color}-500/15 text-${cfg.color}-400 border border-${cfg.color}-500/30 shadow-lg shadow-${cfg.color}-500/10`
                  : 'bg-[#0f1420] text-gray-400 border border-[#1a1f2e] hover:border-gray-600 hover:text-gray-200'
                }
              `}
            >
              <Icon className="w-4 h-4" />
              {cfg.label}
            </button>
          );
        })}
      </div>

      {/* Podium - Top 3 */}
      {podium.length >= 3 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[podium[1], podium[0], podium[2]].map((entry) => {
            if (!entry) return null;
            const medal = getRankMedal(entry.rank);
            const isFirst = entry.rank === 1;
            return (
              <motion.div
                key={entry.alliance.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: entry.rank * 0.1, duration: 0.4 }}
                className={isFirst ? 'md:-mt-4 md:order-2' : entry.rank === 2 ? 'md:order-1' : 'md:order-3'}
              >
                <Card
                  className={`
                    relative overflow-hidden border p-6 cursor-pointer hover:scale-[1.02] transition-all duration-300
                    ${medal.bg}
                    ${entry.alliance.id === userAllianceId ? 'ring-2 ring-cyan-500/50' : ''}
                  `}
                  onClick={() => navigate(`/alliance/${entry.alliance.id}`)}
                >
                  {/* Glow */}
                  {isFirst && (
                    <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 via-transparent to-amber-500/5" />
                  )}

                  <div className="relative z-10">
                    {/* Rank */}
                    <div className="flex items-center justify-between mb-4">
                      <div className={`text-3xl font-black ${medal.color}`}>
                        #{entry.rank}
                      </div>
                      {isFirst && <Crown className="w-6 h-6 text-yellow-400 animate-pulse" />}
                      {entry.rank === 2 && <Medal className="w-5 h-5 text-gray-300" />}
                      {entry.rank === 3 && <Medal className="w-5 h-5 text-amber-600" />}
                    </div>

                    {/* Alliance Info */}
                    <div className="flex items-center gap-3 mb-4">
                      <div
                        className="w-14 h-14 rounded-xl flex items-center justify-center border shrink-0"
                        style={{ backgroundColor: `${entry.alliance.color}15`, borderColor: `${entry.alliance.color}30` }}
                      >
                        {entry.alliance.logoUrl && !entry.alliance.logoUrl.startsWith('https://example') ? (
                          <img src={entry.alliance.logoUrl} alt="" className="w-full h-full object-cover rounded-xl" />
                        ) : (
                          <span className="text-2xl">{entry.alliance.logo}</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-white font-bold truncate">{entry.alliance.name}</div>
                        <div className="flex items-center gap-2">
                          <span
                            className="text-xs font-mono px-1.5 py-0.5 rounded border"
                            style={{ color: entry.alliance.color, borderColor: `${entry.alliance.color}40`, backgroundColor: `${entry.alliance.color}10` }}
                          >
                            [{entry.alliance.tag}]
                          </span>
                          <Badge className="text-[9px] bg-white/5 text-gray-400 border-white/10 border capitalize">
                            {entry.alliance.type}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    {/* Score */}
                    <div className="mb-3">
                      <div className="text-xs text-gray-500 mb-1">{catConfig.label}</div>
                      <div className={`text-2xl font-black text-${catConfig.color}-400`}>
                        {catConfig.format(entry[category] as number)}
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-2">
                      <div className="text-center py-2 bg-white/[0.03] rounded-lg">
                        <div className="text-xs text-gray-500 mb-0.5"><Users className="w-3 h-3 inline" /></div>
                        <div className="text-sm font-bold text-white">{entry.memberCount}</div>
                      </div>
                      <div className="text-center py-2 bg-white/[0.03] rounded-lg">
                        <div className="text-xs text-gray-500 mb-0.5"><Plane className="w-3 h-3 inline" /></div>
                        <div className="text-sm font-bold text-white">{entry.totalFleet}</div>
                      </div>
                      <div className="text-center py-2 bg-white/[0.03] rounded-lg">
                        <div className="text-xs text-gray-500 mb-0.5"><Route className="w-3 h-3 inline" /></div>
                        <div className="text-sm font-bold text-white">{entry.totalRoutes}</div>
                      </div>
                    </div>

                    {/* Trend */}
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5">
                      <span className="text-xs text-gray-500">Trend</span>
                      {getTrendIcon(entry)}
                    </div>
                  </div>

                  {/* Your alliance marker */}
                  {entry.alliance.id === userAllianceId && (
                    <div className="absolute top-2 right-2">
                      <Badge className="bg-cyan-500/15 text-cyan-400 border-cyan-500/30 border text-[9px]">
                        Your Alliance
                      </Badge>
                    </div>
                  )}
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Table - Remaining alliances */}
      {rest.length > 0 && (
        <Card className="bg-[#0a0d14] border-[#1a1f2e] overflow-hidden">
          {/* Table Header */}
          <div className="hidden lg:grid grid-cols-12 gap-3 px-5 py-3 bg-[#0f1420] border-b border-[#1a1f2e] text-xs text-gray-500 font-medium">
            <div className="col-span-1">Rank</div>
            <div className="col-span-3">Alliance</div>
            <div className="col-span-2 text-right">{catConfig.label}</div>
            <div className="col-span-1 text-center">Members</div>
            <div className="col-span-1 text-center">Fleet</div>
            <div className="col-span-1 text-center">Routes</div>
            <div className="col-span-1 text-center">Hubs</div>
            <div className="col-span-1 text-center">Trend</div>
            <div className="col-span-1 text-center">Details</div>
          </div>

          {/* Rows */}
          <div className="divide-y divide-[#141927]">
            <AnimatePresence>
              {rest.map((entry, idx) => {
                const isExpanded = expandedId === entry.alliance.id;
                const isUserAlliance = entry.alliance.id === userAllianceId;
                return (
                  <motion.div
                    key={entry.alliance.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.03 }}
                  >
                    {/* Main Row */}
                    <div
                      className={`
                        grid grid-cols-12 gap-3 px-5 py-4 items-center cursor-pointer transition-all
                        ${isUserAlliance ? 'bg-cyan-500/[0.04] hover:bg-cyan-500/[0.07]' : 'hover:bg-[#0f1420]'}
                      `}
                      onClick={() => setExpandedId(isExpanded ? null : entry.alliance.id)}
                    >
                      {/* Rank */}
                      <div className="col-span-2 lg:col-span-1 flex items-center gap-2">
                        <span className="text-gray-400 font-bold text-lg">#{entry.rank}</span>
                      </div>

                      {/* Alliance */}
                      <div className="col-span-7 lg:col-span-3 flex items-center gap-3 min-w-0">
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center border shrink-0"
                          style={{ backgroundColor: `${entry.alliance.color}10`, borderColor: `${entry.alliance.color}25` }}
                        >
                          <span className="text-lg">{entry.alliance.logo}</span>
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-white font-bold text-sm truncate">{entry.alliance.name}</span>
                            {isUserAlliance && (
                              <span className="text-[8px] text-cyan-400 bg-cyan-500/10 px-1 py-0.5 rounded">YOU</span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span
                              className="text-[10px] font-mono px-1 py-0.5 rounded"
                              style={{ color: entry.alliance.color, backgroundColor: `${entry.alliance.color}10` }}
                            >
                              [{entry.alliance.tag}]
                            </span>
                            <span className="text-[10px] text-gray-600">Est. {entry.alliance.founded}</span>
                          </div>
                        </div>
                      </div>

                      {/* Score */}
                      <div className="col-span-3 lg:col-span-2 text-right">
                        <span className={`text-sm font-bold text-${catConfig.color}-400`}>
                          {catConfig.format(entry[category] as number)}
                        </span>
                      </div>

                      {/* Members - desktop */}
                      <div className="hidden lg:flex col-span-1 justify-center">
                        <span className="text-sm text-gray-300">{entry.memberCount}</span>
                      </div>

                      {/* Fleet - desktop */}
                      <div className="hidden lg:flex col-span-1 justify-center">
                        <span className="text-sm text-gray-300">{entry.totalFleet}</span>
                      </div>

                      {/* Routes - desktop */}
                      <div className="hidden lg:flex col-span-1 justify-center">
                        <span className="text-sm text-gray-300">{entry.totalRoutes}</span>
                      </div>

                      {/* Hubs - desktop */}
                      <div className="hidden lg:flex col-span-1 justify-center">
                        <span className="text-sm text-gray-300">{entry.totalHubs}</span>
                      </div>

                      {/* Trend - desktop */}
                      <div className="hidden lg:flex col-span-1 justify-center">
                        {getTrendIcon(entry)}
                      </div>

                      {/* View button - desktop */}
                      <div className="hidden lg:flex col-span-1 justify-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-gray-500 hover:text-cyan-400 p-1 h-auto"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/alliance/${entry.alliance.id}`);
                          }}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Expanded Detail */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25 }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 py-4 bg-[#0c0f18] border-t border-[#141927]">
                            {/* Description */}
                            {entry.alliance.description && (
                              <p className="text-sm text-gray-400 mb-4 italic">"{entry.alliance.description}"</p>
                            )}

                            {/* Stats Grid */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 mb-4">
                              {[
                                { label: 'Power', value: entry.power.toLocaleString(), icon: <Zap className="w-3.5 h-3.5" />, color: 'text-cyan-400' },
                                { label: 'Contribution', value: categoryConfig.totalContribution.format(entry.totalContribution), icon: <DollarSign className="w-3.5 h-3.5" />, color: 'text-emerald-400' },
                                { label: 'Members', value: `${entry.memberCount}`, icon: <Users className="w-3.5 h-3.5" />, color: 'text-purple-400' },
                                { label: 'Fleet', value: `${entry.totalFleet}`, icon: <Plane className="w-3.5 h-3.5" />, color: 'text-blue-400' },
                                { label: 'Routes', value: `${entry.totalRoutes}`, icon: <Route className="w-3.5 h-3.5" />, color: 'text-orange-400' },
                                { label: 'Avg Rep.', value: `${entry.avgReputation.toFixed(1)}%`, icon: <Star className="w-3.5 h-3.5" />, color: 'text-amber-400' },
                              ].map(stat => (
                                <div key={stat.label} className="bg-[#0f1420] rounded-xl p-3 border border-[#1a1f2e]">
                                  <div className={`flex items-center gap-1.5 mb-1 ${stat.color}`}>
                                    {stat.icon}
                                    <span className="text-[10px] text-gray-500">{stat.label}</span>
                                  </div>
                                  <div className="text-sm font-bold text-white">{stat.value}</div>
                                </div>
                              ))}
                            </div>

                            {/* Top Members */}
                            <div>
                              <div className="text-xs text-gray-500 mb-2 font-medium">Top Members</div>
                              <div className="flex flex-wrap gap-2">
                                {entry.alliance.members.slice(0, 6).map(m => (
                                  <div
                                    key={m.airlineIata}
                                    className="flex items-center gap-1.5 bg-[#141927] rounded-lg px-2.5 py-1.5 border border-[#1a1f2e]"
                                  >
                                    {m.role === 'founder' || m.role === 'leader' ? (
                                      <Crown className="w-3 h-3 text-yellow-400" />
                                    ) : m.role === 'officer' ? (
                                      <Shield className="w-3 h-3 text-purple-400" />
                                    ) : null}
                                    <span className="text-xs font-mono text-cyan-400">{m.airlineIata}</span>
                                    <span className="text-xs text-gray-400">{m.airlineName}</span>
                                    {m.fleet && <span className="text-[9px] text-gray-600">({m.fleet})</span>}
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-2 mt-4 pt-3 border-t border-[#141927]">
                              <Button
                                size="sm"
                                onClick={(e) => { e.stopPropagation(); navigate(`/alliance/${entry.alliance.id}`); }}
                                className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white gap-1.5"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                View Alliance
                              </Button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* No results */}
          {sortedData.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-gray-500">
              <Search className="w-12 h-12 mb-3 opacity-20" />
              <p className="text-lg">No alliances found</p>
              <p className="text-sm text-gray-600">Try a different search term</p>
            </div>
          )}
        </Card>
      )}

      {/* Summary Bar */}
      <Card className="bg-[#0a0d14] border-[#1a1f2e] p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-cyan-400" />
              <span className="text-sm text-gray-400">{sortedData.length} alliances</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-purple-400" />
              <span className="text-sm text-gray-400">{sortedData.reduce((s, d) => s + d.memberCount, 0)} total members</span>
            </div>
            <div className="flex items-center gap-2">
              <Plane className="w-4 h-4 text-blue-400" />
              <span className="text-sm text-gray-400">{sortedData.reduce((s, d) => s + d.totalFleet, 0).toLocaleString()} combined fleet</span>
            </div>
          </div>
          <div className="text-xs text-gray-600">
            Ranked by: <span className={`text-${catConfig.color}-400 font-medium`}>{catConfig.label}</span>
          </div>
        </div>
      </Card>
    </div>
  );
}