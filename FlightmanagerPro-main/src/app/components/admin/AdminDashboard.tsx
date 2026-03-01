import { motion } from 'motion/react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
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
  ArrowDown
} from 'lucide-react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

// Mock data
const stats = {
  servers: {
    total: 5,
    online: 4,
    players: 1247,
    change: +12
  },
  users: {
    total: 15432,
    active: 3891,
    new: 234,
    change: +8
  },
  airlines: {
    total: 8926,
    active: 6543,
    premium: 892,
    change: +15
  },
  revenue: {
    total: 245680,
    monthly: 45200,
    daily: 1520,
    change: +23
  }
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
  { name: 'SkyWings International', value: 12500000, routes: 245, aircraft: 87 },
  { name: 'Global Air Express', value: 11200000, routes: 198, aircraft: 72 },
  { name: 'Pacific Airways', value: 9800000, routes: 156, aircraft: 64 },
  { name: 'Euro Continental', value: 8900000, routes: 134, aircraft: 58 },
  { name: 'Asian Skies', value: 7600000, routes: 112, aircraft: 51 },
];

const recentActivity = [
  { action: 'New server created', server: 'EU-West-3', time: '2 minutes ago', type: 'server' },
  { action: 'User banned', user: 'cheater_123', time: '15 minutes ago', type: 'moderation' },
  { action: 'Premium purchase', user: 'pilot_pro', amount: '$29.99', time: '23 minutes ago', type: 'payment' },
  { action: 'Mass email sent', recipients: 15432, time: '1 hour ago', type: 'email' },
  { action: 'Economy update', change: 'Fuel prices +5%', time: '2 hours ago', type: 'economy' },
];

export function AdminDashboard() {
  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {/* Servers */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="relative overflow-hidden bg-gradient-to-br from-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-6">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-cyan-500/10 to-transparent rounded-full blur-2xl" />
            
            <div className="relative">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center">
                  <Server className="w-6 h-6 text-white" />
                </div>
                <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                  <ArrowUp className="w-3 h-3 mr-1" />
                  {stats.servers.change}%
                </Badge>
              </div>
              
              <div>
                <div className="text-3xl font-bold text-white mb-1">{stats.servers.online}/{stats.servers.total}</div>
                <div className="text-sm text-gray-400 mb-3">Active Servers</div>
                <div className="flex items-center gap-2 text-xs text-cyan-400">
                  <Users className="w-3 h-3" />
                  <span>{stats.servers.players.toLocaleString()} players online</span>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Users */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="relative overflow-hidden bg-gradient-to-br from-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-6">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-500/10 to-transparent rounded-full blur-2xl" />
            
            <div className="relative">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                  <ArrowUp className="w-3 h-3 mr-1" />
                  {stats.users.change}%
                </Badge>
              </div>
              
              <div>
                <div className="text-3xl font-bold text-white mb-1">{stats.users.total.toLocaleString()}</div>
                <div className="text-sm text-gray-400 mb-3">Total Users</div>
                <div className="flex items-center gap-2 text-xs text-purple-400">
                  <Activity className="w-3 h-3" />
                  <span>{stats.users.new} new today</span>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Airlines */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="relative overflow-hidden bg-gradient-to-br from-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-6">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-500/10 to-transparent rounded-full blur-2xl" />
            
            <div className="relative">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center">
                  <Plane className="w-6 h-6 text-white" />
                </div>
                <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                  <ArrowUp className="w-3 h-3 mr-1" />
                  {stats.airlines.change}%
                </Badge>
              </div>
              
              <div>
                <div className="text-3xl font-bold text-white mb-1">{stats.airlines.total.toLocaleString()}</div>
                <div className="text-sm text-gray-400 mb-3">Airlines</div>
                <div className="flex items-center gap-2 text-xs text-orange-400">
                  <TrendingUp className="w-3 h-3" />
                  <span>{stats.airlines.premium} premium</span>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Revenue */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="relative overflow-hidden bg-gradient-to-br from-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-6">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-emerald-500/10 to-transparent rounded-full blur-2xl" />
            
            <div className="relative">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-white" />
                </div>
                <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                  <ArrowUp className="w-3 h-3 mr-1" />
                  {stats.revenue.change}%
                </Badge>
              </div>
              
              <div>
                <div className="text-3xl font-bold text-white mb-1">${(stats.revenue.total / 1000).toFixed(1)}k</div>
                <div className="text-sm text-gray-400 mb-3">Total Revenue</div>
                <div className="flex items-center gap-2 text-xs text-emerald-400">
                  <DollarSign className="w-3 h-3" />
                  <span>${stats.revenue.daily} today</span>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Player Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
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
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a1f2e" />
                <XAxis dataKey="time" stroke="#6b7280" style={{ fontSize: '12px' }} />
                <YAxis stroke="#6b7280" style={{ fontSize: '12px' }} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#0f1420', 
                    border: '1px solid #1a1f2e',
                    borderRadius: '8px'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="players" 
                  stroke="#06b6d4" 
                  strokeWidth={2}
                  fill="url(#playerGradient)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>

        {/* Revenue Trend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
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
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#0f1420', 
                    border: '1px solid #1a1f2e',
                    borderRadius: '8px'
                  }}
                />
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
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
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
                <Pie
                  data={serverDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {serverDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#0f1420', 
                    border: '1px solid #1a1f2e',
                    borderRadius: '8px'
                  }}
                />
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
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="xl:col-span-2"
        >
          <Card className="bg-gradient-to-br from-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-white">Top Airlines</h3>
                <p className="text-sm text-gray-400">By total value</p>
              </div>
              <TrendingUp className="w-5 h-5 text-orange-400" />
            </div>
            
            <div className="space-y-3">
              {topAirlines.map((airline, index) => (
                <div 
                  key={index}
                  className="flex items-center justify-between p-3 rounded-xl bg-[#141927]/50 border border-[#1a1f2e] hover:border-cyan-500/30 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                      #{index + 1}
                    </div>
                    <div>
                      <div className="font-medium text-white">{airline.name}</div>
                      <div className="text-xs text-gray-400">
                        {airline.routes} routes • {airline.aircraft} aircraft
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-emerald-400">
                      ${(airline.value / 1000000).toFixed(1)}M
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
      >
        <Card className="bg-gradient-to-br from-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-white">Recent Activity</h3>
              <p className="text-sm text-gray-400">System events and actions</p>
            </div>
            <Clock className="w-5 h-5 text-cyan-400" />
          </div>
          
          <div className="space-y-3">
            {recentActivity.map((activity, index) => {
              const getActivityColor = (type: string) => {
                switch (type) {
                  case 'server': return 'from-cyan-500 to-blue-600';
                  case 'moderation': return 'from-red-500 to-rose-600';
                  case 'payment': return 'from-emerald-500 to-green-600';
                  case 'email': return 'from-purple-500 to-pink-600';
                  case 'economy': return 'from-orange-500 to-amber-600';
                  default: return 'from-gray-500 to-slate-600';
                }
              };

              return (
                <div 
                  key={index}
                  className="flex items-center gap-4 p-3 rounded-xl bg-[#141927]/50 border border-[#1a1f2e]"
                >
                  <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${getActivityColor(activity.type)}`} />
                  <div className="flex-1">
                    <div className="text-sm text-white">{activity.action}</div>
                    <div className="text-xs text-gray-400 mt-0.5">
                      {activity.time}
                      {activity.user && ` • ${activity.user}`}
                      {activity.server && ` • ${activity.server}`}
                      {activity.amount && ` • ${activity.amount}`}
                      {activity.recipients && ` • ${activity.recipients} recipients`}
                      {activity.change && ` • ${activity.change}`}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
