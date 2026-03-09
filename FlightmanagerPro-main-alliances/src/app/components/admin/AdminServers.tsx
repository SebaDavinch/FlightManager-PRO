import { useState } from 'react';
import { motion } from 'motion/react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { 
  Server, 
  Users, 
  Activity, 
  Settings, 
  Plus,
  Search,
  Power,
  RefreshCw,
  Trash2
} from 'lucide-react';
import { toast } from 'sonner';

// Mock server data
const mockServers = [
  {
    id: 'eu-west-1',
    name: 'Europe West 1',
    region: 'EU',
    status: 'online',
    players: 342,
    maxPlayers: 500,
    uptime: '99.8%',
    cpu: 45,
    memory: 62,
    created: '2024-01-15'
  },
  {
    id: 'us-east-1',
    name: 'US East 1',
    region: 'Americas',
    status: 'online',
    players: 289,
    maxPlayers: 500,
    uptime: '99.9%',
    cpu: 38,
    memory: 54,
    created: '2024-01-20'
  },
  {
    id: 'asia-1',
    name: 'Asia Pacific 1',
    region: 'Asia',
    status: 'online',
    players: 421,
    maxPlayers: 500,
    uptime: '99.7%',
    cpu: 67,
    memory: 71,
    created: '2024-02-01'
  },
  {
    id: 'eu-central-1',
    name: 'Europe Central 1',
    region: 'EU',
    status: 'online',
    players: 195,
    maxPlayers: 500,
    uptime: '100%',
    cpu: 29,
    memory: 43,
    created: '2024-02-10'
  },
  {
    id: 'oceania-1',
    name: 'Oceania 1',
    region: 'Oceania',
    status: 'maintenance',
    players: 0,
    maxPlayers: 300,
    uptime: '98.2%',
    cpu: 0,
    memory: 0,
    created: '2024-02-12'
  },
];

export function AdminServers() {
  const [servers, setServers] = useState(mockServers);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredServers = servers.filter(server =>
    server.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    server.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    server.region.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return { bg: 'bg-emerald-500/20', text: 'text-emerald-400', border: 'border-emerald-500/30', dot: 'bg-emerald-500' };
      case 'maintenance': return { bg: 'bg-amber-500/20', text: 'text-amber-400', border: 'border-amber-500/30', dot: 'bg-amber-500' };
      case 'offline': return { bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500/30', dot: 'bg-red-500' };
      default: return { bg: 'bg-gray-500/20', text: 'text-gray-400', border: 'border-gray-500/30', dot: 'bg-gray-500' };
    }
  };

  const getRegionColor = (region: string) => {
    switch (region) {
      case 'EU': return 'from-cyan-500 to-blue-600';
      case 'Americas': return 'from-purple-500 to-pink-600';
      case 'Asia': return 'from-orange-500 to-red-600';
      case 'Oceania': return 'from-emerald-500 to-green-600';
      default: return 'from-gray-500 to-slate-600';
    }
  };

  const getResourceColor = (value: number) => {
    if (value >= 80) return 'text-red-400';
    if (value >= 60) return 'text-amber-400';
    return 'text-emerald-400';
  };

  const handleRestart = (serverId: string) => {
    toast.success(`Server ${serverId} is restarting...`);
  };

  const handleStop = (serverId: string) => {
    toast.success(`Server ${serverId} stopped`);
  };

  const handleDelete = (serverId: string) => {
    toast.success(`Server ${serverId} deleted`);
    setServers(servers.filter(s => s.id !== serverId));
  };

  return (
    <div className="space-y-6">
      {/* Header with Actions */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Server Management</h2>
          <p className="text-gray-400 mt-1">Manage and monitor game servers</p>
        </div>
        <Button className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500">
          <Plus className="w-4 h-4 mr-2" />
          Create Server
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          placeholder="Search servers by name, ID, or region..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-11 bg-[#141927]/50 border-[#1a1f2e] text-white placeholder:text-gray-500"
        />
      </div>

      {/* Servers Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {filteredServers.map((server, index) => {
          const statusColors = getStatusColor(server.status);
          
          return (
            <motion.div
              key={server.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="bg-gradient-to-br from-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-6 hover:border-cyan-500/30 transition-colors">
                {/* Header */}
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className={`w-14 h-14 bg-gradient-to-br ${getRegionColor(server.region)} rounded-xl flex items-center justify-center shadow-lg`}>
                      <Server className="w-7 h-7 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">{server.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-xs border-cyan-500/40 text-cyan-300 bg-cyan-500/10">
                          {server.id}
                        </Badge>
                        <span className="text-xs text-gray-500">{server.region}</span>
                      </div>
                    </div>
                  </div>

                  <Badge className={`${statusColors.bg} ${statusColors.text} ${statusColors.border} border flex items-center gap-1.5`}>
                    <div className={`w-2 h-2 rounded-full ${statusColors.dot}`} />
                    {server.status}
                  </Badge>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  {/* Players */}
                  <div className="p-3 rounded-xl bg-[#141927]/50 border border-[#1a1f2e]">
                    <div className="flex items-center gap-2 mb-2">
                      <Users className="w-4 h-4 text-purple-400" />
                      <span className="text-xs text-gray-400">Players</span>
                    </div>
                    <div className="text-xl font-bold text-white">
                      {server.players}/{server.maxPlayers}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {Math.round((server.players / server.maxPlayers) * 100)}% capacity
                    </div>
                  </div>

                  {/* Uptime */}
                  <div className="p-3 rounded-xl bg-[#141927]/50 border border-[#1a1f2e]">
                    <div className="flex items-center gap-2 mb-2">
                      <Activity className="w-4 h-4 text-emerald-400" />
                      <span className="text-xs text-gray-400">Uptime</span>
                    </div>
                    <div className="text-xl font-bold text-white">{server.uptime}</div>
                    <div className="text-xs text-gray-500 mt-1">Last 30 days</div>
                  </div>
                </div>

                {/* Resources */}
                <div className="space-y-3 mb-6">
                  {/* CPU */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-gray-400">CPU Usage</span>
                      <span className={`text-xs font-bold ${getResourceColor(server.cpu)}`}>
                        {server.cpu}%
                      </span>
                    </div>
                    <div className="h-2 bg-[#0a0d14] rounded-full overflow-hidden">
                      <div 
                        className={`h-full bg-gradient-to-r ${
                          server.cpu >= 80 ? 'from-red-500 to-rose-600' :
                          server.cpu >= 60 ? 'from-amber-500 to-orange-600' :
                          'from-emerald-500 to-green-600'
                        } transition-all duration-500`}
                        style={{ width: `${server.cpu}%` }}
                      />
                    </div>
                  </div>

                  {/* Memory */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-gray-400">Memory Usage</span>
                      <span className={`text-xs font-bold ${getResourceColor(server.memory)}`}>
                        {server.memory}%
                      </span>
                    </div>
                    <div className="h-2 bg-[#0a0d14] rounded-full overflow-hidden">
                      <div 
                        className={`h-full bg-gradient-to-r ${
                          server.memory >= 80 ? 'from-red-500 to-rose-600' :
                          server.memory >= 60 ? 'from-amber-500 to-orange-600' :
                          'from-cyan-500 to-blue-600'
                        } transition-all duration-500`}
                        style={{ width: `${server.memory}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 border-[#1a1f2e] hover:border-cyan-500/50 hover:bg-cyan-500/10"
                  >
                    <Settings className="w-3.5 h-3.5 mr-2" />
                    Settings
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-[#1a1f2e] hover:border-amber-500/50 hover:bg-amber-500/10"
                    onClick={() => handleRestart(server.id)}
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-[#1a1f2e] hover:border-red-500/50 hover:bg-red-500/10"
                    onClick={() => handleStop(server.id)}
                  >
                    <Power className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-[#1a1f2e] hover:border-red-500/50 hover:bg-red-500/10"
                    onClick={() => handleDelete(server.id)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>

                {/* Created Date */}
                <div className="mt-4 pt-4 border-t border-[#1a1f2e]">
                  <span className="text-xs text-gray-500">Created: {server.created}</span>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {filteredServers.length === 0 && (
        <div className="text-center py-12">
          <Server className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400">No servers found</p>
        </div>
      )}
    </div>
  );
}
