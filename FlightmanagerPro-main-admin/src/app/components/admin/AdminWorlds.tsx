import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import {
  Globe,
  Users,
  Activity,
  Settings,
  Plus,
  Search,
  Power,
  RefreshCw,
  Trash2,
  ChevronDown,
  ChevronUp,
  Plane,
  TrendingUp,
  Clock,
  Calendar,
  Gauge,
  Map,
  DollarSign,
  Shield,
  Edit,
  Eye,
  X,
  Save,
  Timer,
} from 'lucide-react';
import { toast } from 'sonner';

interface World {
  id: string;
  name: string;
  region: string;
  status: 'online' | 'maintenance' | 'offline';
  players: number;
  maxPlayers: number;
  airlines: number;
  totalFlights: number;
  uptime: string;
  cpu: number;
  memory: number;
  difficulty: string;
  tickRate: string;
  currentTurn: number;
  startYear: number;
  currentYear: number;
  economy: string;
  totalRevenue: number;
  avgReputation: number;
  createdDate: string;
  availableFrom: string;
  availableTo: string;
  version: string;
}

const mockWorlds: World[] = [
  {
    id: 'world-eu-1',
    name: 'Europe Express',
    region: 'Europe',
    status: 'online',
    players: 1247,
    maxPlayers: 2000,
    airlines: 892,
    totalFlights: 45230,
    uptime: '99.98%',
    cpu: 45,
    memory: 62,
    difficulty: 'Medium',
    tickRate: '30 min',
    currentTurn: 1847,
    startYear: 1990,
    currentYear: 2024,
    economy: 'Boom',
    totalRevenue: 12500000,
    avgReputation: 72,
    createdDate: '2023-01-15',
    availableFrom: '2025-01-01',
    availableTo: '2026-12-31',
    version: '0.1-alpha',
  },
  {
    id: 'world-us-1',
    name: 'American Hub',
    region: 'North America',
    status: 'online',
    players: 1856,
    maxPlayers: 2000,
    airlines: 1203,
    totalFlights: 67890,
    uptime: '99.95%',
    cpu: 72,
    memory: 78,
    difficulty: 'Hard',
    tickRate: '1 hour',
    currentTurn: 924,
    startYear: 1980,
    currentYear: 2024,
    economy: 'Stable',
    totalRevenue: 18900000,
    avgReputation: 68,
    createdDate: '2022-11-20',
    availableFrom: '2022-11-20',
    availableTo: '2027-06-30',
    version: '0.1-alpha',
  },
  {
    id: 'world-asia-1',
    name: 'Asia Pacific Sky',
    region: 'Asia Pacific',
    status: 'online',
    players: 934,
    maxPlayers: 1500,
    airlines: 645,
    totalFlights: 32100,
    uptime: '99.90%',
    cpu: 38,
    memory: 51,
    difficulty: 'Medium',
    tickRate: '30 min',
    currentTurn: 1432,
    startYear: 2000,
    currentYear: 2024,
    economy: 'Growing',
    totalRevenue: 8700000,
    avgReputation: 75,
    createdDate: '2023-03-10',
    availableFrom: '2023-03-10',
    availableTo: '2026-09-30',
    version: '0.1-alpha',
  },
  {
    id: 'world-global-1',
    name: 'Global Freeplay',
    region: 'Global',
    status: 'maintenance',
    players: 0,
    maxPlayers: 3000,
    airlines: 2100,
    totalFlights: 98450,
    uptime: '98.50%',
    cpu: 0,
    memory: 15,
    difficulty: 'Easy',
    tickRate: '15 min',
    currentTurn: 3214,
    startYear: 1970,
    currentYear: 2024,
    economy: 'Recession',
    totalRevenue: 25300000,
    avgReputation: 65,
    createdDate: '2022-06-01',
    availableFrom: '2022-06-01',
    availableTo: '2026-06-01',
    version: '0.1-alpha',
  },
  {
    id: 'world-sandbox',
    name: 'Sandbox (Dev)',
    region: 'Dev',
    status: 'offline',
    players: 0,
    maxPlayers: 50,
    airlines: 12,
    totalFlights: 340,
    uptime: '45.20%',
    cpu: 0,
    memory: 5,
    difficulty: 'Easy',
    tickRate: '5 min',
    currentTurn: 580,
    startYear: 2020,
    currentYear: 2024,
    economy: 'Testing',
    totalRevenue: 150000,
    avgReputation: 50,
    createdDate: '2024-01-01',
    availableFrom: '2024-01-01',
    availableTo: '2030-12-31',
    version: '0.1-alpha',
  },
];

export function AdminWorlds() {
  const [worlds, setWorlds] = useState(mockWorlds);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedWorld, setExpandedWorld] = useState<string | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingWorld, setEditingWorld] = useState<World | null>(null);

  // Create form
  const [newName, setNewName] = useState('');
  const [newRegion, setNewRegion] = useState('Europe');
  const [newDifficulty, setNewDifficulty] = useState('Medium');
  const [newMaxPlayers, setNewMaxPlayers] = useState(500);
  const [newStartYear, setNewStartYear] = useState(2000);
  const [newTickRate, setNewTickRate] = useState('30 min');
  const [newAvailableFrom, setNewAvailableFrom] = useState('');
  const [newAvailableTo, setNewAvailableTo] = useState('');
  const [newEconomy, setNewEconomy] = useState('Stable');

  const filteredWorlds = worlds.filter(
    (w) =>
      w.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.region.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return { bg: 'bg-emerald-500/20', text: 'text-emerald-400', border: 'border-emerald-500/30', dot: 'bg-emerald-500' };
      case 'maintenance': return { bg: 'bg-amber-500/20', text: 'text-amber-400', border: 'border-amber-500/30', dot: 'bg-amber-500' };
      case 'offline': return { bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500/30', dot: 'bg-red-500' };
      default: return { bg: 'bg-gray-500/20', text: 'text-gray-400', border: 'border-gray-500/30', dot: 'bg-gray-500' };
    }
  };

  const getRegionGradient = (region: string) => {
    switch (region) {
      case 'Europe': return 'from-blue-500 to-cyan-500';
      case 'North America': return 'from-purple-500 to-pink-500';
      case 'Asia Pacific': return 'from-orange-500 to-red-500';
      case 'Global': return 'from-emerald-500 to-teal-500';
      case 'Dev': return 'from-gray-500 to-slate-500';
      default: return 'from-cyan-500 to-blue-500';
    }
  };

  const getRegionBadgeColor = (region: string) => {
    switch (region) {
      case 'Europe': return 'bg-blue-500/15 text-blue-400 border-blue-500/25';
      case 'North America': return 'bg-purple-500/15 text-purple-400 border-purple-500/25';
      case 'Asia Pacific': return 'bg-orange-500/15 text-orange-400 border-orange-500/25';
      case 'Global': return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25';
      case 'Dev': return 'bg-gray-500/15 text-gray-400 border-gray-500/25';
      default: return 'bg-cyan-500/15 text-cyan-400 border-cyan-500/25';
    }
  };

  const handleSaveEdit = () => {
    if (!editingWorld) return;
    setWorlds((prev) => prev.map((w) => (w.id === editingWorld.id ? editingWorld : w)));
    setEditingWorld(null);
    toast.success(`World "${editingWorld.name}" updated`);
  };

  const getEconomyColor = (economy: string) => {
    switch (economy) {
      case 'Boom': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case 'Growing': return 'text-green-400 bg-green-500/10 border-green-500/20';
      case 'Stable': return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
      case 'Recession': return 'text-red-400 bg-red-500/10 border-red-500/20';
      default: return 'text-gray-400 bg-gray-500/10 border-gray-500/20';
    }
  };

  const getResourceColor = (value: number) => {
    if (value >= 80) return 'from-red-500 to-rose-600';
    if (value >= 60) return 'from-amber-500 to-orange-600';
    return 'from-emerald-500 to-green-600';
  };

  const handleAction = (action: string, worldId: string) => {
    const world = worlds.find((w) => w.id === worldId);
    switch (action) {
      case 'restart':
        toast.success(`Restarting ${world?.name}...`);
        break;
      case 'stop':
        toast.success(`Stopping ${world?.name}...`);
        setWorlds((prev) => prev.map((w) => (w.id === worldId ? { ...w, status: 'offline' as const, players: 0, cpu: 0 } : w)));
        break;
      case 'start':
        toast.success(`Starting ${world?.name}...`);
        setWorlds((prev) => prev.map((w) => (w.id === worldId ? { ...w, status: 'online' as const } : w)));
        break;
      case 'delete':
        toast.success(`World ${world?.name} deleted`);
        setWorlds((prev) => prev.filter((w) => w.id !== worldId));
        break;
    }
  };

  const handleCreateWorld = () => {
    if (!newName.trim()) { toast.error('World name is required'); return; }
    if (!newAvailableFrom || !newAvailableTo) { toast.error('Availability dates are required'); return; }

    const newWorld: World = {
      id: `world-${Date.now()}`,
      name: newName,
      region: newRegion,
      status: 'offline',
      players: 0,
      maxPlayers: newMaxPlayers,
      airlines: 0,
      totalFlights: 0,
      uptime: '0%',
      cpu: 0,
      memory: 0,
      difficulty: newDifficulty,
      tickRate: newTickRate,
      currentTurn: 0,
      startYear: newStartYear,
      currentYear: newStartYear,
      economy: newEconomy,
      totalRevenue: 0,
      avgReputation: 0,
      createdDate: new Date().toISOString().split('T')[0],
      availableFrom: newAvailableFrom,
      availableTo: newAvailableTo,
      version: '0.1-alpha',
    };
    setWorlds((prev) => [...prev, newWorld]);
    setShowCreateDialog(false);
    setNewName('');
    setNewAvailableFrom('');
    setNewAvailableTo('');
    toast.success(`World "${newName}" created`);
  };

  const totalPlayers = worlds.reduce((sum, w) => sum + w.players, 0);
  const totalAirlines = worlds.reduce((sum, w) => sum + w.airlines, 0);
  const onlineWorlds = worlds.filter((w) => w.status === 'online').length;

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Worlds', value: worlds.length, sub: `${onlineWorlds} online`, icon: <Globe className="w-5 h-5" />, color: 'cyan' },
          { label: 'Total Players', value: totalPlayers.toLocaleString(), sub: 'Online now', icon: <Users className="w-5 h-5" />, color: 'purple' },
          { label: 'Total Airlines', value: totalAirlines.toLocaleString(), sub: 'Across all worlds', icon: <Plane className="w-5 h-5" />, color: 'orange' },
          {
            label: 'Total Revenue',
            value: `$${(worlds.reduce((s, w) => s + w.totalRevenue, 0) / 1_000_000).toFixed(1)}M`,
            sub: 'In-game economy',
            icon: <DollarSign className="w-5 h-5" />,
            color: 'emerald',
          },
        ].map((stat) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="bg-gradient-to-br from-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className={`w-9 h-9 bg-${stat.color}-500/20 rounded-lg flex items-center justify-center text-${stat.color}-400`}>
                  {stat.icon}
                </div>
                <span className="text-sm text-gray-400">{stat.label}</span>
              </div>
              <div className="text-2xl font-bold text-white">{stat.value}</div>
              <div className="text-xs text-gray-500 mt-1">{stat.sub}</div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Search & Actions */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search worlds..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-11 bg-[#141927]/50 border-[#1a1f2e] text-white placeholder:text-gray-500"
          />
        </div>
        <Button
          onClick={() => setShowCreateDialog(true)}
          className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create World
        </Button>
      </div>

      {/* World Cards */}
      <div className="space-y-4">
        {filteredWorlds.map((world, index) => {
          const status = getStatusColor(world.status);
          const isExpanded = expandedWorld === world.id;

          return (
            <motion.div key={world.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
              <Card className="bg-gradient-to-br from-[#0f1420] to-[#0a0d14] border-[#1a1f2e] overflow-hidden hover:border-cyan-500/20 transition-colors">
                {/* Main Row */}
                <div className="p-5">
                  <div className="flex items-center gap-5">
                    {/* Icon */}
                    <div className={`w-14 h-14 bg-gradient-to-br ${getRegionGradient(world.region)} rounded-xl flex items-center justify-center shadow-lg shrink-0`}>
                      <Globe className="w-7 h-7 text-white" />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="text-lg font-bold text-white truncate">{world.name}</h3>
                        <Badge className={`${status.bg} ${status.text} ${status.border} border flex items-center gap-1.5 shrink-0`}>
                          <div className={`w-2 h-2 rounded-full ${status.dot} ${world.status === 'online' ? 'animate-pulse' : ''}`} />
                          {world.status}
                        </Badge>
                        <Badge variant="outline" className="border-gray-700 text-gray-400 text-xs shrink-0">
                          v{world.version}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-400 flex-wrap">
                        <Badge className={`${getRegionBadgeColor(world.region)} border text-[10px]`}>
                          {world.region}
                        </Badge>
                        <span className="flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5" />
                          {world.players}/{world.maxPlayers}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Plane className="w-3.5 h-3.5" />
                          {world.airlines} airlines
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Timer className="w-3.5 h-3.5 text-cyan-400" />
                          <span className="text-cyan-400/80">Turn {world.currentTurn}</span>
                          <span className="text-gray-600">({world.tickRate}/tick)</span>
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" />
                          {world.startYear}–{world.currentYear}
                        </span>
                        <Badge className={`${getEconomyColor(world.economy)} border text-xs`}>
                          {world.economy}
                        </Badge>
                      </div>
                    </div>

                    {/* Resource bars */}
                    <div className="hidden lg:flex flex-col gap-2 w-32 shrink-0">
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="text-gray-500">CPU</span>
                          <span className="text-gray-400">{world.cpu}%</span>
                        </div>
                        <div className="h-1.5 bg-[#0a0d14] rounded-full overflow-hidden">
                          <div className={`h-full bg-gradient-to-r ${getResourceColor(world.cpu)} rounded-full`} style={{ width: `${world.cpu}%` }} />
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="text-gray-500">RAM</span>
                          <span className="text-gray-400">{world.memory}%</span>
                        </div>
                        <div className="h-1.5 bg-[#0a0d14] rounded-full overflow-hidden">
                          <div className={`h-full bg-gradient-to-r ${getResourceColor(world.memory)} rounded-full`} style={{ width: `${world.memory}%` }} />
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 shrink-0">
                      <Button variant="outline" size="sm" className="border-[#1a1f2e] hover:border-cyan-500/50 hover:bg-cyan-500/10" onClick={() => setExpandedWorld(isExpanded ? null : world.id)}>
                        <Eye className="w-3.5 h-3.5 mr-1.5" />
                        Details
                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5 ml-1" /> : <ChevronDown className="w-3.5 h-3.5 ml-1" />}
                      </Button>
                      <Button variant="outline" size="sm" className="border-[#1a1f2e] hover:border-amber-500/50 hover:bg-amber-500/10" onClick={() => handleAction('restart', world.id)}>
                        <RefreshCw className="w-3.5 h-3.5" />
                      </Button>
                      <Button variant="outline" size="sm" className="border-[#1a1f2e] hover:border-red-500/50 hover:bg-red-500/10" onClick={() => handleAction(world.status === 'offline' ? 'start' : 'stop', world.id)}>
                        <Power className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Expanded Details */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
                      <div className="px-5 pb-5 pt-2 border-t border-[#1a1f2e]">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                          {[
                            { label: 'Total Flights', value: world.totalFlights.toLocaleString(), icon: <Plane className="w-4 h-4 text-blue-400" /> },
                            { label: 'Uptime', value: world.uptime, icon: <Activity className="w-4 h-4 text-emerald-400" /> },
                            { label: 'Avg Reputation', value: `${world.avgReputation}%`, icon: <TrendingUp className="w-4 h-4 text-purple-400" /> },
                            { label: 'Economy Volume', value: `$${(world.totalRevenue / 1_000_000).toFixed(1)}M`, icon: <DollarSign className="w-4 h-4 text-green-400" /> },
                            { label: 'Difficulty', value: world.difficulty, icon: <Shield className="w-4 h-4 text-orange-400" /> },
                            { label: 'Tick Rate', value: world.tickRate, icon: <Timer className="w-4 h-4 text-cyan-400" /> },
                            { label: 'Available', value: `${world.availableFrom} → ${world.availableTo}`, icon: <Calendar className="w-4 h-4 text-pink-400" /> },
                            { label: 'Server Version', value: world.version, icon: <Settings className="w-4 h-4 text-gray-400" /> },
                          ].map((item) => (
                            <div key={item.label} className="p-3 bg-[#141927]/50 border border-[#1a1f2e] rounded-xl">
                              <div className="flex items-center gap-2 mb-1">
                                {item.icon}
                                <span className="text-xs text-gray-500">{item.label}</span>
                              </div>
                              <div className="text-sm font-bold text-white truncate">{item.value}</div>
                            </div>
                          ))}
                        </div>

                        {/* Status Control */}
                        <div className="mt-4 pt-4 border-t border-[#1a1f2e]">
                          <label className="text-xs text-gray-500 mb-2 block">Change Status</label>
                          <div className="flex items-center gap-2 mb-4">
                            {(['online', 'maintenance', 'offline'] as const).map((s) => {
                              const sc = getStatusColor(s);
                              return (
                                <button
                                  key={s}
                                  onClick={() => {
                                    setWorlds((prev) => prev.map((w) => w.id === world.id ? { ...w, status: s, ...(s === 'offline' ? { players: 0, cpu: 0 } : {}) } : w));
                                    toast.success(`${world.name} set to ${s}`);
                                  }}
                                  className={`px-3 py-1.5 rounded-lg border text-xs capitalize flex items-center gap-1.5 transition-all ${
                                    world.status === s
                                      ? `${sc.bg} ${sc.text} ${sc.border}`
                                      : 'border-[#1e2538] text-gray-600 hover:text-gray-400 bg-[#0a0d14]'
                                  }`}
                                >
                                  <div className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                                  {s}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <Button variant="outline" size="sm" className="border-[#1a1f2e] hover:border-cyan-500/50 hover:bg-cyan-500/10" onClick={() => setEditingWorld({ ...world })}>
                            <Edit className="w-3.5 h-3.5 mr-2" />
                            Edit Settings
                          </Button>
                          <Button variant="outline" size="sm" className="border-[#1a1f2e] hover:border-purple-500/50 hover:bg-purple-500/10">
                            <Users className="w-3.5 h-3.5 mr-2" />
                            View Players
                          </Button>
                          <Button variant="outline" size="sm" className="border-[#1a1f2e] hover:border-orange-500/50 hover:bg-orange-500/10">
                            <Activity className="w-3.5 h-3.5 mr-2" />
                            View Logs
                          </Button>
                          <div className="flex-1" />
                          <Button variant="outline" size="sm" className="border-red-500/30 hover:border-red-500/50 hover:bg-red-500/10 text-red-400" onClick={() => handleAction('delete', world.id)}>
                            <Trash2 className="w-3.5 h-3.5 mr-2" />
                            Delete World
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {filteredWorlds.length === 0 && (
        <div className="text-center py-12">
          <Globe className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400">No worlds found</p>
        </div>
      )}

      {/* Create World Dialog */}
      <AnimatePresence>
        {showCreateDialog && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowCreateDialog(false)}
          >
            <motion.div
              className="w-full max-w-lg bg-[#0f1420] border border-[#1e2538] rounded-2xl shadow-2xl overflow-hidden"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="p-5 border-b border-[#1a1f2e] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center">
                    <Globe className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h2 className="text-white font-semibold">Create New World</h2>
                    <p className="text-xs text-gray-500">Configure a new game world</p>
                  </div>
                </div>
                <button onClick={() => setShowCreateDialog(false)} className="text-gray-500 hover:text-white p-1.5 rounded-lg hover:bg-white/5">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Form */}
              <div className="p-5 space-y-4">
                <div>
                  <label className="text-xs text-gray-400 mb-1.5 block">World Name *</label>
                  <Input
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Europe Express Season 2"
                    className="bg-[#0a0d14] border-[#1e2538] text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-gray-400 mb-1.5 block">Region</label>
                    <select
                      value={newRegion}
                      onChange={(e) => setNewRegion(e.target.value)}
                      className="w-full bg-[#0a0d14] border border-[#1e2538] text-gray-300 text-sm rounded-lg px-3 py-2 outline-none"
                    >
                      <option value="Europe">Europe</option>
                      <option value="North America">North America</option>
                      <option value="Asia Pacific">Asia Pacific</option>
                      <option value="Global">Global</option>
                      <option value="Dev">Dev / Sandbox</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 mb-1.5 block">Difficulty</label>
                    <select
                      value={newDifficulty}
                      onChange={(e) => setNewDifficulty(e.target.value)}
                      className="w-full bg-[#0a0d14] border border-[#1e2538] text-gray-300 text-sm rounded-lg px-3 py-2 outline-none"
                    >
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                      <option value="Realistic">Realistic</option>
                    </select>
                  </div>
                </div>

                {/* Dates */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-gray-400 mb-1.5 flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> Available From *
                    </label>
                    <Input
                      type="date"
                      value={newAvailableFrom}
                      onChange={(e) => setNewAvailableFrom(e.target.value)}
                      className="bg-[#0a0d14] border-[#1e2538] text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 mb-1.5 flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> Available To *
                    </label>
                    <Input
                      type="date"
                      value={newAvailableTo}
                      onChange={(e) => setNewAvailableTo(e.target.value)}
                      className="bg-[#0a0d14] border-[#1e2538] text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs text-gray-400 mb-1.5 block">Max Players</label>
                    <Input
                      type="number"
                      value={newMaxPlayers}
                      onChange={(e) => setNewMaxPlayers(Number(e.target.value))}
                      className="bg-[#0a0d14] border-[#1e2538] text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 mb-1.5 block">Start Year</label>
                    <Input
                      type="number"
                      value={newStartYear}
                      onChange={(e) => setNewStartYear(Number(e.target.value))}
                      className="bg-[#0a0d14] border-[#1e2538] text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 mb-1.5 flex items-center gap-1">
                      <Timer className="w-3 h-3" /> Tick Rate
                    </label>
                    <select
                      value={newTickRate}
                      onChange={(e) => setNewTickRate(e.target.value)}
                      className="w-full bg-[#0a0d14] border border-[#1e2538] text-gray-300 text-sm rounded-lg px-3 py-2 outline-none"
                    >
                      <option value="5 min">5 min</option>
                      <option value="15 min">15 min</option>
                      <option value="30 min">30 min</option>
                      <option value="1 hour">1 hour</option>
                      <option value="2 hours">2 hours</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs text-gray-400 mb-1.5 block">Starting Economy</label>
                  <div className="flex items-center gap-2">
                    {['Boom', 'Growing', 'Stable', 'Recession'].map((eco) => (
                      <button
                        key={eco}
                        onClick={() => setNewEconomy(eco)}
                        className={`px-3 py-1.5 rounded-lg border text-xs transition-all ${
                          newEconomy === eco
                            ? `${getEconomyColor(eco)} border`
                            : 'border-[#1e2538] text-gray-600 hover:text-gray-400 bg-[#0a0d14]'
                        }`}
                      >
                        {eco}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="p-5 border-t border-[#1a1f2e] flex items-center justify-end gap-3">
                <Button variant="ghost" size="sm" onClick={() => setShowCreateDialog(false)} className="text-gray-400">
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={handleCreateWorld}
                  className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Create World
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit World Dialog */}
      <AnimatePresence>
        {editingWorld && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setEditingWorld(null)}
          >
            <motion.div
              className="w-full max-w-lg bg-[#0f1420] border border-[#1e2538] rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-5 border-b border-[#1a1f2e] flex items-center justify-between sticky top-0 bg-[#0f1420] z-10">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 bg-gradient-to-br ${getRegionGradient(editingWorld.region)} rounded-xl flex items-center justify-center`}>
                    <Edit className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h2 className="text-white font-semibold">Edit World Settings</h2>
                    <p className="text-xs text-gray-500">{editingWorld.name}</p>
                  </div>
                </div>
                <button onClick={() => setEditingWorld(null)} className="text-gray-500 hover:text-white p-1.5 rounded-lg hover:bg-white/5">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <label className="text-xs text-gray-400 mb-1.5 block">World Name</label>
                  <Input value={editingWorld.name} onChange={(e) => setEditingWorld({ ...editingWorld, name: e.target.value })} className="bg-[#0a0d14] border-[#1e2538] text-white" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-gray-400 mb-1.5 block">Region</label>
                    <select value={editingWorld.region} onChange={(e) => setEditingWorld({ ...editingWorld, region: e.target.value })} className="w-full bg-[#0a0d14] border border-[#1e2538] text-gray-300 text-sm rounded-lg px-3 py-2 outline-none">
                      <option value="Europe">Europe</option>
                      <option value="North America">North America</option>
                      <option value="Asia Pacific">Asia Pacific</option>
                      <option value="Global">Global</option>
                      <option value="Dev">Dev / Sandbox</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 mb-1.5 block">Difficulty</label>
                    <select value={editingWorld.difficulty} onChange={(e) => setEditingWorld({ ...editingWorld, difficulty: e.target.value })} className="w-full bg-[#0a0d14] border border-[#1e2538] text-gray-300 text-sm rounded-lg px-3 py-2 outline-none">
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                      <option value="Realistic">Realistic</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs text-gray-400 mb-1.5 block">Status</label>
                  <div className="flex items-center gap-2">
                    {(['online', 'maintenance', 'offline'] as const).map((s) => {
                      const sc = getStatusColor(s);
                      return (
                        <button key={s} onClick={() => setEditingWorld({ ...editingWorld, status: s })} className={`px-3 py-1.5 rounded-lg border text-xs capitalize flex items-center gap-1.5 transition-all ${editingWorld.status === s ? `${sc.bg} ${sc.text} ${sc.border}` : 'border-[#1e2538] text-gray-600 hover:text-gray-400 bg-[#0a0d14]'}`}>
                          <div className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                          {s}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-gray-400 mb-1.5 flex items-center gap-1"><Calendar className="w-3 h-3" /> Available From</label>
                    <Input type="date" value={editingWorld.availableFrom} onChange={(e) => setEditingWorld({ ...editingWorld, availableFrom: e.target.value })} className="bg-[#0a0d14] border-[#1e2538] text-white" />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 mb-1.5 flex items-center gap-1"><Calendar className="w-3 h-3" /> Available To</label>
                    <Input type="date" value={editingWorld.availableTo} onChange={(e) => setEditingWorld({ ...editingWorld, availableTo: e.target.value })} className="bg-[#0a0d14] border-[#1e2538] text-white" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-gray-400 mb-1.5 block">Max Players</label>
                    <Input type="number" value={editingWorld.maxPlayers} onChange={(e) => setEditingWorld({ ...editingWorld, maxPlayers: Number(e.target.value) })} className="bg-[#0a0d14] border-[#1e2538] text-white" />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 mb-1.5 flex items-center gap-1"><Timer className="w-3 h-3" /> Tick Rate</label>
                    <select value={editingWorld.tickRate} onChange={(e) => setEditingWorld({ ...editingWorld, tickRate: e.target.value })} className="w-full bg-[#0a0d14] border border-[#1e2538] text-gray-300 text-sm rounded-lg px-3 py-2 outline-none">
                      <option value="5 min">5 min</option>
                      <option value="15 min">15 min</option>
                      <option value="30 min">30 min</option>
                      <option value="1 hour">1 hour</option>
                      <option value="2 hours">2 hours</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs text-gray-400 mb-1.5 block">Economy</label>
                  <div className="flex items-center gap-2">
                    {['Boom', 'Growing', 'Stable', 'Recession'].map((eco) => (
                      <button key={eco} onClick={() => setEditingWorld({ ...editingWorld, economy: eco })} className={`px-3 py-1.5 rounded-lg border text-xs transition-all ${editingWorld.economy === eco ? `${getEconomyColor(eco)} border` : 'border-[#1e2538] text-gray-600 hover:text-gray-400 bg-[#0a0d14]'}`}>
                        {eco}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-5 border-t border-[#1a1f2e] flex items-center justify-end gap-3 sticky bottom-0 bg-[#0f1420]">
                <Button variant="ghost" size="sm" onClick={() => setEditingWorld(null)} className="text-gray-400">Cancel</Button>
                <Button size="sm" onClick={handleSaveEdit} className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white gap-1.5">
                  <Save className="w-3.5 h-3.5" />
                  Save Changes
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}