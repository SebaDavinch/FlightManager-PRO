import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import {
  Users,
  Search,
  Filter,
  Mail,
  Calendar,
  Plane,
  MapPin,
  DollarSign,
  TrendingUp,
  Shield,
  Ban,
  Eye,
  ChevronDown,
  ChevronUp,
  Star,
  Clock,
  AlertTriangle,
  CheckCircle2,
  MoreHorizontal,
  UserCog,
  Crown,
} from 'lucide-react';
import { toast } from 'sonner';

interface UserProfile {
  id: string;
  username: string;
  email: string;
  role: 'player' | 'moderator' | 'admin';
  status: 'active' | 'suspended' | 'banned';
  registeredDate: string;
  lastOnline: string;
  totalPlaytime: string;
  airlines: {
    name: string;
    icao: string;
    hub: string;
    worldId: string;
    worldName: string;
    cash: number;
    fleet: number;
    routes: number;
    reputation: number;
  }[];
  warnings: number;
  isPremium: boolean;
  discordId?: string;
}

const mockUsers: UserProfile[] = [
  {
    id: 'u1',
    username: 'SkyKing',
    email: 'skyking@example.com',
    role: 'player',
    status: 'active',
    registeredDate: '2023-06-15',
    lastOnline: '2 min ago',
    totalPlaytime: '1,240h',
    airlines: [
      { name: 'SkyWings Intl', icao: 'SKW', hub: 'KJFK', worldId: 'eu-1', worldName: 'Europe Express', cash: 45000000, fleet: 34, routes: 87, reputation: 92 },
      { name: 'Pacific Express', icao: 'PCE', hub: 'KLAX', worldId: 'us-1', worldName: 'American Hub', cash: 12000000, fleet: 12, routes: 28, reputation: 78 },
    ],
    warnings: 0,
    isPremium: true,
    discordId: 'SkyKing#1234',
  },
  {
    id: 'u2',
    username: 'AviatorPro',
    email: 'aviator@example.com',
    role: 'moderator',
    status: 'active',
    registeredDate: '2022-11-20',
    lastOnline: '15 min ago',
    totalPlaytime: '2,890h',
    airlines: [
      { name: 'Global Air', icao: 'GLA', hub: 'EGLL', worldId: 'eu-1', worldName: 'Europe Express', cash: 89000000, fleet: 67, routes: 145, reputation: 95 },
    ],
    warnings: 0,
    isPremium: true,
    discordId: 'AviatorPro#5678',
  },
  {
    id: 'u3',
    username: 'NewPilot22',
    email: 'newpilot@example.com',
    role: 'player',
    status: 'active',
    registeredDate: '2025-02-01',
    lastOnline: '3 hours ago',
    totalPlaytime: '45h',
    airlines: [
      { name: 'Fresh Air', icao: 'FRA', hub: 'EDDM', worldId: 'eu-1', worldName: 'Europe Express', cash: 8500000, fleet: 3, routes: 5, reputation: 45 },
    ],
    warnings: 1,
    isPremium: false,
  },
  {
    id: 'u4',
    username: 'CheaterX',
    email: 'cheater@example.com',
    role: 'player',
    status: 'banned',
    registeredDate: '2024-08-10',
    lastOnline: '30 days ago',
    totalPlaytime: '120h',
    airlines: [],
    warnings: 5,
    isPremium: false,
  },
  {
    id: 'u5',
    username: 'WarnedUser',
    email: 'warned@example.com',
    role: 'player',
    status: 'suspended',
    registeredDate: '2024-03-22',
    lastOnline: '2 days ago',
    totalPlaytime: '560h',
    airlines: [
      { name: 'Troubled Air', icao: 'TRA', hub: 'LTBA', worldId: 'eu-1', worldName: 'Europe Express', cash: 2300000, fleet: 8, routes: 15, reputation: 35 },
    ],
    warnings: 3,
    isPremium: false,
    discordId: 'WarnedUser#9999',
  },
  {
    id: 'u6',
    username: 'AdminMax',
    email: 'admin@flightmanager.pro',
    role: 'admin',
    status: 'active',
    registeredDate: '2022-01-01',
    lastOnline: 'Now',
    totalPlaytime: '5,200h',
    airlines: [
      { name: 'Test Airlines', icao: 'TST', hub: 'KJFK', worldId: 'sandbox', worldName: 'Sandbox', cash: 999999999, fleet: 150, routes: 300, reputation: 100 },
    ],
    warnings: 0,
    isPremium: true,
    discordId: 'AdminMax#0001',
  },
];

export function AdminUsersPage() {
  const [users, setUsers] = useState(mockUsers);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedUser, setExpandedUser] = useState<string | null>(null);
  const [filterRole, setFilterRole] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const filteredUsers = users.filter((u) => {
    const matchSearch =
      u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchRole = filterRole === 'all' || u.role === filterRole;
    const matchStatus = filterStatus === 'all' || u.status === filterStatus;
    return matchSearch && matchRole && matchStatus;
  });

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'moderator': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      default: return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active': return { color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30', icon: <CheckCircle2 className="w-3 h-3" /> };
      case 'suspended': return { color: 'bg-amber-500/20 text-amber-400 border-amber-500/30', icon: <AlertTriangle className="w-3 h-3" /> };
      case 'banned': return { color: 'bg-red-500/20 text-red-400 border-red-500/30', icon: <Ban className="w-3 h-3" /> };
      default: return { color: 'bg-gray-500/20 text-gray-400 border-gray-500/30', icon: null };
    }
  };

  const handleBan = (userId: string) => {
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, status: 'banned' as const } : u)));
    toast.success('User banned');
  };

  const handleUnban = (userId: string) => {
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, status: 'active' as const, warnings: 0 } : u)));
    toast.success('User unbanned');
  };

  const handleWarn = (userId: string) => {
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, warnings: u.warnings + 1 } : u)));
    toast.success('Warning issued');
  };

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: 'Total Users', value: users.length, color: 'cyan' },
          { label: 'Active', value: users.filter((u) => u.status === 'active').length, color: 'emerald' },
          { label: 'Premium', value: users.filter((u) => u.isPremium).length, color: 'amber' },
          { label: 'Suspended', value: users.filter((u) => u.status === 'suspended').length, color: 'orange' },
          { label: 'Banned', value: users.filter((u) => u.status === 'banned').length, color: 'red' },
        ].map((stat) => (
          <Card key={stat.label} className="bg-gradient-to-br from-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-4 text-center">
            <div className={`text-2xl font-bold text-${stat.color}-400`}>{stat.value}</div>
            <div className="text-xs text-gray-500 mt-1">{stat.label}</div>
          </Card>
        ))}
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search by username, email, or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-11 bg-[#141927]/50 border-[#1a1f2e] text-white placeholder:text-gray-500"
          />
        </div>
        <div className="flex gap-2">
          {['all', 'player', 'moderator', 'admin'].map((role) => (
            <Button
              key={role}
              variant="outline"
              size="sm"
              onClick={() => setFilterRole(role)}
              className={`border-[#1a1f2e] capitalize ${filterRole === role ? 'bg-cyan-500/10 border-cyan-500/50 text-cyan-400' : 'text-gray-400 hover:border-gray-600'}`}
            >
              {role}
            </Button>
          ))}
        </div>
        <div className="flex gap-2">
          {['all', 'active', 'suspended', 'banned'].map((status) => (
            <Button
              key={status}
              variant="outline"
              size="sm"
              onClick={() => setFilterStatus(status)}
              className={`border-[#1a1f2e] capitalize ${filterStatus === status ? 'bg-cyan-500/10 border-cyan-500/50 text-cyan-400' : 'text-gray-400 hover:border-gray-600'}`}
            >
              {status}
            </Button>
          ))}
        </div>
      </div>

      {/* Users List */}
      <div className="space-y-3">
        {filteredUsers.map((user, index) => {
          const isExpanded = expandedUser === user.id;
          const statusBadge = getStatusBadge(user.status);

          return (
            <motion.div key={user.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.03 }}>
              <Card className="bg-gradient-to-br from-[#0f1420] to-[#0a0d14] border-[#1a1f2e] overflow-hidden hover:border-cyan-500/20 transition-colors">
                {/* Main Row */}
                <div className="p-4 cursor-pointer" onClick={() => setExpandedUser(isExpanded ? null : user.id)}>
                  <div className="flex items-center gap-4">
                    {/* Avatar */}
                    <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center text-white font-bold shrink-0">
                      {user.username.charAt(0).toUpperCase()}
                    </div>

                    {/* User Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-white">{user.username}</span>
                        {user.isPremium && (
                          <Crown className="w-4 h-4 text-amber-400" />
                        )}
                        <Badge className={`${getRoleColor(user.role)} border text-xs`}>
                          {user.role}
                        </Badge>
                        <Badge className={`${statusBadge.color} border text-xs flex items-center gap-1`}>
                          {statusBadge.icon}
                          {user.status}
                        </Badge>
                        {user.warnings > 0 && (
                          <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30 border text-xs">
                            {user.warnings} warning{user.warnings > 1 ? 's' : ''}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-xs text-gray-400">
                        <span className="flex items-center gap-1">
                          <Mail className="w-3 h-3" />
                          {user.email}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {user.lastOnline}
                        </span>
                        <span className="flex items-center gap-1">
                          <Plane className="w-3 h-3" />
                          {user.airlines.length} airline{user.airlines.length !== 1 ? 's' : ''}
                        </span>
                        <span>{user.totalPlaytime} playtime</span>
                      </div>
                    </div>

                    {/* Expand indicator */}
                    <div className="shrink-0 text-gray-500">
                      {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </div>
                  </div>
                </div>

                {/* Expanded details */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-4 pt-2 border-t border-[#1a1f2e]">
                        {/* User details */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4 mt-3">
                          <div className="p-3 bg-[#141927]/50 border border-[#1a1f2e] rounded-xl">
                            <div className="text-xs text-gray-500 mb-1">Registered</div>
                            <div className="text-sm font-bold text-white">{user.registeredDate}</div>
                          </div>
                          <div className="p-3 bg-[#141927]/50 border border-[#1a1f2e] rounded-xl">
                            <div className="text-xs text-gray-500 mb-1">Total Playtime</div>
                            <div className="text-sm font-bold text-white">{user.totalPlaytime}</div>
                          </div>
                          <div className="p-3 bg-[#141927]/50 border border-[#1a1f2e] rounded-xl">
                            <div className="text-xs text-gray-500 mb-1">Discord</div>
                            <div className="text-sm font-bold text-white">{user.discordId || 'Not linked'}</div>
                          </div>
                          <div className="p-3 bg-[#141927]/50 border border-[#1a1f2e] rounded-xl">
                            <div className="text-xs text-gray-500 mb-1">User ID</div>
                            <div className="text-sm font-bold text-white font-mono">{user.id}</div>
                          </div>
                        </div>

                        {/* Airlines */}
                        {user.airlines.length > 0 && (
                          <div className="mb-4">
                            <h4 className="text-sm font-bold text-white mb-3">Airlines</h4>
                            <div className="space-y-2">
                              {user.airlines.map((airline) => (
                                <div key={airline.icao} className="p-3 bg-[#141927]/50 border border-[#1a1f2e] rounded-xl flex items-center gap-4">
                                  <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg flex items-center justify-center text-white font-bold text-xs shrink-0">
                                    {airline.icao}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                      <span className="text-sm font-bold text-white">{airline.name}</span>
                                      <Badge variant="outline" className="border-gray-700 text-gray-400 text-xs">{airline.worldName}</Badge>
                                    </div>
                                    <div className="flex items-center gap-3 text-xs text-gray-400">
                                      <span className="flex items-center gap-1">
                                        <MapPin className="w-3 h-3" />
                                        {airline.hub}
                                      </span>
                                      <span className="flex items-center gap-1">
                                        <Plane className="w-3 h-3" />
                                        {airline.fleet} aircraft
                                      </span>
                                      <span className="flex items-center gap-1">
                                        <MapPin className="w-3 h-3" />
                                        {airline.routes} routes
                                      </span>
                                      <span className="flex items-center gap-1">
                                        <Star className="w-3 h-3 text-amber-400" />
                                        {airline.reputation}%
                                      </span>
                                    </div>
                                  </div>
                                  <div className="text-right shrink-0">
                                    <div className="text-sm font-bold text-emerald-400">
                                      ${(airline.cash / 1_000_000).toFixed(1)}M
                                    </div>
                                    <div className="text-xs text-gray-500">Balance</div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Actions */}
                        <div className="flex items-center gap-3 pt-3 border-t border-[#1a1f2e]">
                          <Button variant="outline" size="sm" className="border-[#1a1f2e] hover:border-cyan-500/50 hover:bg-cyan-500/10">
                            <UserCog className="w-3.5 h-3.5 mr-2" />
                            Edit Profile
                          </Button>
                          <Button variant="outline" size="sm" className="border-[#1a1f2e] hover:border-amber-500/50 hover:bg-amber-500/10" onClick={() => handleWarn(user.id)}>
                            <AlertTriangle className="w-3.5 h-3.5 mr-2" />
                            Warn
                          </Button>
                          {user.status === 'banned' ? (
                            <Button variant="outline" size="sm" className="border-emerald-500/30 hover:border-emerald-500/50 hover:bg-emerald-500/10 text-emerald-400" onClick={() => handleUnban(user.id)}>
                              <CheckCircle2 className="w-3.5 h-3.5 mr-2" />
                              Unban
                            </Button>
                          ) : (
                            <Button variant="outline" size="sm" className="border-red-500/30 hover:border-red-500/50 hover:bg-red-500/10 text-red-400" onClick={() => handleBan(user.id)}>
                              <Ban className="w-3.5 h-3.5 mr-2" />
                              Ban User
                            </Button>
                          )}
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

      {filteredUsers.length === 0 && (
        <div className="text-center py-12">
          <Users className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400">No users found</p>
        </div>
      )}
    </div>
  );
}
