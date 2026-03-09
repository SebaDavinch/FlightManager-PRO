import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import {
  Server,
  Users,
  Plane,
  DollarSign,
  TrendingUp,
  Activity,
  Globe,
  Clock,
  ArrowUp,
  ArrowDown,
  Ban,
  CreditCard,
  Mail,
  BarChart3,
  ServerCog,
  UserPlus,
  Shield,
  AlertTriangle,
  Wrench,
  Newspaper,
  Eye,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
  ExternalLink,
  MapPin,
  Route,
} from 'lucide-react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

// ===== Mock Data =====

const stats = {
  servers: { total: 5, online: 4, players: 1247, change: +12 },
  users: { total: 15432, active: 3891, new: 234, change: +8 },
  airlines: { total: 8926, active: 6543, premium: 892, change: +15 },
  revenue: { total: 245680, monthly: 45200, daily: 1520, change: +23 },
};

const playerActivityData = [
  { time: '00:00', players: 420 },
  { time: '04:00', players: 180 },
  { time: '08:00', players: 650 },
  { time: '12:00', players: 1100 },
  { time: '16:00', players: 1350 },
  { time: '20:00', players: 1580 },
  { time: '23:59', players: 1247 },
];

const revenueData = [
  { month: 'Jan', revenue: 32400 },
  { month: 'Feb', revenue: 35200 },
  { month: 'Mar', revenue: 38900 },
  { month: 'Apr', revenue: 42100 },
  { month: 'May', revenue: 45200 },
];

const serverDistribution = [
  { name: 'Europe', value: 450, color: '#06b6d4' },
  { name: 'Americas', value: 380, color: '#8b5cf6' },
  { name: 'Asia', value: 290, color: '#ec4899' },
  { name: 'Oceania', value: 127, color: '#f59e0b' },
];

const topAirlines = [
  { name: 'SkyWings International', logo: '🦅', iata: 'SW', server: 'EU-West-1', region: 'Europe', value: 12500000, routes: 245, aircraft: 87 },
  { name: 'Global Air Express', logo: '🌐', iata: 'GX', server: 'US-East-1', region: 'Americas', value: 11200000, routes: 198, aircraft: 72 },
  { name: 'Pacific Airways', logo: '🌊', iata: 'PA', server: 'Asia-1', region: 'Asia', value: 9800000, routes: 156, aircraft: 64 },
  { name: 'Euro Continental', logo: '🏔️', iata: 'EC', server: 'EU-West-1', region: 'Europe', value: 8900000, routes: 134, aircraft: 58 },
  { name: 'Asian Skies', logo: '🌸', iata: 'AS', server: 'Asia-1', region: 'Asia', value: 7600000, routes: 112, aircraft: 51 },
];

type ActivityType = 'server' | 'moderation' | 'payment' | 'email' | 'economy' | 'user' | 'news' | 'security' | 'system';

interface ActivityItem {
  id: string;
  action: string;
  type: ActivityType;
  time: string;
  timestamp: number;
  details: string;
}

const recentActivity: ActivityItem[] = [
  { id: 'a1', action: 'New server created', type: 'server', time: '2 minutes ago', timestamp: Date.now() - 120000, details: 'EU-West-3' },
  { id: 'a2', action: 'User banned', type: 'moderation', time: '15 minutes ago', timestamp: Date.now() - 900000, details: 'cheater_123' },
  { id: 'a3', action: 'Premium purchase', type: 'payment', time: '23 minutes ago', timestamp: Date.now() - 1380000, details: 'pilot_pro · $29.99' },
  { id: 'a4', action: 'Mass email sent', type: 'email', time: '1 hour ago', timestamp: Date.now() - 3600000, details: '15432 recipients' },
  { id: 'a5', action: 'Economy update', type: 'economy', time: '2 hours ago', timestamp: Date.now() - 7200000, details: 'Fuel prices +5%' },
  { id: 'a6', action: 'New user registered', type: 'user', time: '2 hours ago', timestamp: Date.now() - 7500000, details: 'aviation_fan_42' },
  { id: 'a7', action: 'News published', type: 'news', time: '3 hours ago', timestamp: Date.now() - 10800000, details: 'v0.1 Alpha Launch' },
  { id: 'a8', action: 'Security alert', type: 'security', time: '4 hours ago', timestamp: Date.now() - 14400000, details: 'Suspicious login from VPN' },
  { id: 'a9', action: 'Server restart', type: 'system', time: '5 hours ago', timestamp: Date.now() - 18000000, details: 'EU-West-1 maintenance' },
  { id: 'a10', action: 'User unbanned', type: 'moderation', time: '6 hours ago', timestamp: Date.now() - 21600000, details: 'false_positive_user' },
  { id: 'a11', action: 'New alliance created', type: 'user', time: '7 hours ago', timestamp: Date.now() - 25200000, details: 'Star Alliance (EU-West-1)' },
  { id: 'a12', action: 'Premium purchase', type: 'payment', time: '8 hours ago', timestamp: Date.now() - 28800000, details: 'sky_captain · $7.99' },
];

const activityConfig: Record<ActivityType, { icon: React.ReactNode; dotColor: string; label: string }> = {
  server: { icon: <ServerCog className="w-4 h-4" />, dotColor: 'bg-cyan-500', label: 'Server' },
  moderation: { icon: <Ban className="w-4 h-4" />, dotColor: 'bg-rose-500', label: 'Moderation' },
  payment: { icon: <CreditCard className="w-4 h-4" />, dotColor: 'bg-emerald-500', label: 'Payment' },
  email: { icon: <Mail className="w-4 h-4" />, dotColor: 'bg-purple-500', label: 'Email' },
  economy: { icon: <BarChart3 className="w-4 h-4" />, dotColor: 'bg-amber-500', label: 'Economy' },
  user: { icon: <UserPlus className="w-4 h-4" />, dotColor: 'bg-blue-500', label: 'User' },
  news: { icon: <Newspaper className="w-4 h-4" />, dotColor: 'bg-orange-500', label: 'News' },
  security: { icon: <Shield className="w-4 h-4" />, dotColor: 'bg-red-500', label: 'Security' },
  system: { icon: <Wrench className="w-4 h-4" />, dotColor: 'bg-gray-400', label: 'System' },
};

// ===== Component =====

export function AdminDashboard() {
  const [activityFilter, setActivityFilter] = useState<ActivityType | 'all'>('all');
  const [activitySort, setActivitySort] = useState<'newest' | 'oldest'>('newest');
  const [showAllActivity, setShowAllActivity] = useState(false);

  const filteredActivity = recentActivity
    .filter((a) => activityFilter === 'all' || a.type === activityFilter)
    .sort((a, b) => activitySort === 'newest' ? b.timestamp - a.timestamp : a.timestamp - b.timestamp);

  const visibleActivity = showAllActivity ? filteredActivity : filteredActivity.slice(0, 5);

  const rankColors = ['from-amber-400 to-yellow-600', 'from-gray-300 to-gray-500', 'from-amber-600 to-orange-800', 'from-cyan-500 to-blue-600', 'from-cyan-500 to-blue-600'];

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {[
          { title: 'Active Servers', value: `${stats.servers.online}/${stats.servers.total}`, sub: `${stats.servers.players.toLocaleString()} players online`, change: stats.servers.change, icon: <Server className="w-6 h-6 text-white" />, gradient: 'from-cyan-500 to-blue-600', subColor: 'text-cyan-400' },
          { title: 'Total Users', value: stats.users.total.toLocaleString(), sub: `${stats.users.new} new today`, change: stats.users.change, icon: <Users className="w-6 h-6 text-white" />, gradient: 'from-purple-500 to-pink-600', subColor: 'text-purple-400' },
          { title: 'Airlines', value: stats.airlines.total.toLocaleString(), sub: `${stats.airlines.premium} premium`, change: stats.airlines.change, icon: <Plane className="w-6 h-6 text-white" />, gradient: 'from-orange-500 to-red-600', subColor: 'text-orange-400' },
          { title: 'Total Revenue', value: `$${(stats.revenue.total / 1000).toFixed(1)}k`, sub: `$${stats.revenue.daily} today`, change: stats.revenue.change, icon: <DollarSign className="w-6 h-6 text-white" />, gradient: 'from-emerald-500 to-green-600', subColor: 'text-emerald-400' },
        ].map((card, i) => (
          <motion.div key={card.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.1 }}>
            <Card className="relative overflow-hidden bg-gradient-to-br from-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-6">
              <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${card.gradient} opacity-5 rounded-full blur-2xl`} />
              <div className="relative">
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 bg-gradient-to-br ${card.gradient} rounded-xl flex items-center justify-center`}>{card.icon}</div>
                  <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                    <ArrowUp className="w-3 h-3 mr-1" />{card.change}%
                  </Badge>
                </div>
                <div className="text-3xl font-bold text-white mb-1">{card.value}</div>
                <div className="text-sm text-gray-400 mb-3">{card.title}</div>
                <div className={`flex items-center gap-2 text-xs ${card.subColor}`}>
                  <Activity className="w-3 h-3" /><span>{card.sub}</span>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <Card className="bg-gradient-to-br from-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-white">Player Activity</h3>
                <p className="text-sm text-gray-400">Last 24 hours</p>
              </div>
              <Activity className="w-5 h-5 text-cyan-400" />
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={playerActivityData}>
                <defs>
                  <linearGradient id="playerGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a1f2e" />
                <XAxis dataKey="time" stroke="#6b7280" style={{ fontSize: '12px' }} />
                <YAxis stroke="#6b7280" style={{ fontSize: '12px' }} />
                <Tooltip contentStyle={{ backgroundColor: '#0f1420', border: '1px solid #1a1f2e', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="players" stroke="#06b6d4" strokeWidth={2} fill="url(#playerGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
          <Card className="bg-gradient-to-br from-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-white">Revenue Trend</h3>
                <p className="text-sm text-gray-400">Last 5 months</p>
              </div>
              <DollarSign className="w-5 h-5 text-emerald-400" />
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a1f2e" />
                <XAxis dataKey="month" stroke="#6b7280" style={{ fontSize: '12px' }} />
                <YAxis stroke="#6b7280" style={{ fontSize: '12px' }} />
                <Tooltip contentStyle={{ backgroundColor: '#0f1420', border: '1px solid #1a1f2e', borderRadius: '8px' }} />
                <Bar dataKey="revenue" fill="url(#revenueGradient)" radius={[8, 8, 0, 0]} />
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#059669" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Server Distribution */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
          <Card className="bg-gradient-to-br from-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-white">Server Distribution</h3>
                <p className="text-sm text-gray-400">Players by region</p>
              </div>
              <Globe className="w-5 h-5 text-purple-400" />
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={serverDistribution} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={5} dataKey="value">
                  {serverDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f1420', border: '1px solid #1a1f2e', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-3 mt-4">
              {serverDistribution.map((region, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: region.color }} />
                  <div>
                    <div className="text-xs text-gray-400">{region.name}</div>
                    <div className="text-sm font-bold text-white">{region.value}</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>

        {/* Top Airlines */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} className="xl:col-span-2">
          <Card className="bg-gradient-to-br from-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-white">Top Airlines</h3>
                <p className="text-sm text-gray-400">By total value</p>
              </div>
              <TrendingUp className="w-5 h-5 text-emerald-400" />
            </div>

            <div className="space-y-3">
              {topAirlines.map((airline, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-[#141927]/50 border border-[#1a1f2e] hover:border-cyan-500/20 transition-colors"
                >
                  <div className="flex items-center gap-3.5">
                    {/* Rank badge */}
                    <div className={`w-9 h-9 bg-gradient-to-br ${rankColors[index] || rankColors[3]} rounded-lg flex items-center justify-center text-white font-bold text-xs shadow-lg shrink-0`}>
                      #{index + 1}
                    </div>
                    {/* Logo */}
                    <div className="w-10 h-10 bg-[#0a0d14] border border-[#1e2538] rounded-xl flex items-center justify-center text-lg shrink-0">
                      {airline.logo}
                    </div>
                    {/* Info */}
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-white text-sm">{airline.name}</span>
                        <span className="text-[10px] text-gray-600 font-mono">{airline.iata}</span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5">
                        <span className="flex items-center gap-1">
                          <Route className="w-3 h-3" />{airline.routes} routes
                        </span>
                        <span className="flex items-center gap-1">
                          <Plane className="w-3 h-3" />{airline.aircraft} aircraft
                        </span>
                        <span className="flex items-center gap-1">
                          <Globe className="w-3 h-3 text-cyan-400/50" />
                          <span className="text-cyan-400/60">{airline.server}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="font-bold text-emerald-400 text-sm">
                      ${(airline.value / 1000000).toFixed(1)}M
                    </div>
                    <Badge className="bg-[#0a0d14] text-gray-600 border-[#1e2538] border text-[9px] mt-0.5">
                      {airline.region}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Recent Activity */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}>
        <Card className="bg-gradient-to-br from-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-bold text-white">Recent Activity</h3>
              <p className="text-sm text-gray-400">System events and actions</p>
            </div>
            <div className="flex items-center gap-2">
              {/* Sort button */}
              <button
                onClick={() => setActivitySort(activitySort === 'newest' ? 'oldest' : 'newest')}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#1e2538] bg-[#0a0d14] text-xs text-gray-500 hover:text-gray-300 transition-all"
              >
                <ArrowUpDown className="w-3 h-3" />
                {activitySort === 'newest' ? 'Newest' : 'Oldest'}
              </button>
              <Clock className="w-5 h-5 text-cyan-400" />
            </div>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-1.5 mb-4 flex-wrap">
            <button
              onClick={() => setActivityFilter('all')}
              className={`px-2.5 py-1 rounded-lg text-[10px] border transition-all ${
                activityFilter === 'all'
                  ? 'bg-white/5 border-white/15 text-white'
                  : 'border-transparent text-gray-600 hover:text-gray-400'
              }`}
            >
              All
            </button>
            {(Object.entries(activityConfig) as [ActivityType, typeof activityConfig.server][]).map(([key, cfg]) => (
              <button
                key={key}
                onClick={() => setActivityFilter(key)}
                className={`px-2.5 py-1 rounded-lg text-[10px] border transition-all flex items-center gap-1 ${
                  activityFilter === key
                    ? 'bg-white/5 border-white/15 text-white'
                    : 'border-transparent text-gray-600 hover:text-gray-400'
                }`}
              >
                <div className={`w-1.5 h-1.5 rounded-full ${cfg.dotColor}`} />
                {cfg.label}
              </button>
            ))}
          </div>

          {/* Activity list */}
          <div className="space-y-2">
            <AnimatePresence mode="popLayout">
              {visibleActivity.map((activity) => {
                const cfg = activityConfig[activity.type];
                return (
                  <motion.div
                    key={activity.id}
                    layout
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="flex items-center gap-4 p-3.5 rounded-xl bg-[#141927]/50 border border-[#1a1f2e] hover:border-[#2a3148] transition-colors group"
                  >
                    {/* Icon */}
                    <div className={`w-9 h-9 rounded-xl bg-[#0a0d14] border border-[#1e2538] flex items-center justify-center text-gray-500 group-hover:text-gray-300 transition-colors shrink-0`}>
                      {cfg.icon}
                    </div>

                    {/* Dot */}
                    <div className={`w-2.5 h-2.5 rounded-full ${cfg.dotColor} shrink-0 shadow-sm`}
                      style={{ boxShadow: `0 0 6px ${cfg.dotColor.replace('bg-', '').includes('cyan') ? '#06b6d4' : cfg.dotColor.replace('bg-', '').includes('rose') ? '#f43f5e' : cfg.dotColor.replace('bg-', '').includes('emerald') ? '#10b981' : cfg.dotColor.replace('bg-', '').includes('purple') ? '#a855f7' : cfg.dotColor.replace('bg-', '').includes('amber') ? '#f59e0b' : cfg.dotColor.replace('bg-', '').includes('blue') ? '#3b82f6' : cfg.dotColor.replace('bg-', '').includes('orange') ? '#f97316' : cfg.dotColor.replace('bg-', '').includes('red') ? '#ef4444' : '#9ca3af'}40` }}
                    />

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-white font-medium">{activity.action}</div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        {activity.time} · {activity.details}
                      </div>
                    </div>

                    {/* Type badge */}
                    <Badge className="bg-[#0a0d14] text-gray-600 border-[#1e2538] border text-[9px] hidden sm:flex">
                      {cfg.label}
                    </Badge>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Show more/less */}
          {filteredActivity.length > 5 && (
            <div className="text-center mt-4">
              <button
                onClick={() => setShowAllActivity(!showAllActivity)}
                className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 mx-auto"
              >
                {showAllActivity ? (
                  <>Show Less <ChevronUp className="w-3 h-3" /></>
                ) : (
                  <>View All ({filteredActivity.length}) <ChevronDown className="w-3 h-3" /></>
                )}
              </button>
            </div>
          )}
        </Card>
      </motion.div>
    </div>
  );
}
