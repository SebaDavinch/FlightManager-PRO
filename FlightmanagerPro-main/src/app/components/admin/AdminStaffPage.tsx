import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { toast } from 'sonner';
import {
  Shield,
  UserCog,
  Plus,
  Search,
  Edit3,
  Trash2,
  X,
  Save,
  Crown,
  Star,
  Eye,
  Users,
  Plane,
  DollarSign,
  Globe,
  Newspaper,
  Bot,
  Settings,
  Activity,
  FileText,
  CheckCircle2,
  XCircle,
  ChevronDown,
  ChevronUp,
  Copy,
  Mail,
  Clock,
  ToggleLeft,
  ToggleRight,
  AlertTriangle,
  Ban,
  MessageSquare,
  Wrench,
  Key,
  Lock,
  Unlock,
  BookOpen,
} from 'lucide-react';
import { DiscordIcon } from '../icons/DiscordIcon';

// ===== Types =====

type StaffRole = 'owner' | 'admin' | 'senior_mod' | 'moderator' | 'support' | 'developer' | 'content';

interface Permission {
  id: string;
  label: string;
  description: string;
  category: string;
  icon: React.ReactNode;
}

interface StaffMember {
  id: string;
  nickname: string;
  email: string;
  discordId: string;
  discordTag: string;
  avatar: string;
  role: StaffRole;
  permissions: string[];
  joinedAt: string;
  lastActive: string;
  isOnline: boolean;
  actions: number;
  notes: string;
}

// ===== Config =====

const roleConfig: Record<StaffRole, { label: string; color: string; icon: React.ReactNode; level: number }> = {
  owner: { label: 'Owner', color: 'red', icon: <Crown className="w-3.5 h-3.5" />, level: 100 },
  admin: { label: 'Administrator', color: 'amber', icon: <Shield className="w-3.5 h-3.5" />, level: 90 },
  senior_mod: { label: 'Senior Moderator', color: 'purple', icon: <Star className="w-3.5 h-3.5" />, level: 70 },
  moderator: { label: 'Moderator', color: 'blue', icon: <UserCog className="w-3.5 h-3.5" />, level: 50 },
  support: { label: 'Support Agent', color: 'cyan', icon: <MessageSquare className="w-3.5 h-3.5" />, level: 30 },
  developer: { label: 'Developer', color: 'emerald', icon: <Wrench className="w-3.5 h-3.5" />, level: 80 },
  content: { label: 'Content Manager', color: 'orange', icon: <FileText className="w-3.5 h-3.5" />, level: 40 },
};

const allPermissions: Permission[] = [
  // Users
  { id: 'users.view', label: 'View Users', description: 'View user profiles and data', category: 'Users', icon: <Users className="w-3.5 h-3.5" /> },
  { id: 'users.edit', label: 'Edit Users', description: 'Modify user accounts', category: 'Users', icon: <Edit3 className="w-3.5 h-3.5" /> },
  { id: 'users.ban', label: 'Ban Users', description: 'Ban/unban users', category: 'Users', icon: <Ban className="w-3.5 h-3.5" /> },
  { id: 'users.delete', label: 'Delete Users', description: 'Permanently delete accounts', category: 'Users', icon: <Trash2 className="w-3.5 h-3.5" /> },
  // Worlds
  { id: 'worlds.view', label: 'View Worlds', description: 'View server information', category: 'Worlds', icon: <Globe className="w-3.5 h-3.5" /> },
  { id: 'worlds.manage', label: 'Manage Worlds', description: 'Start/stop/configure servers', category: 'Worlds', icon: <Settings className="w-3.5 h-3.5" /> },
  { id: 'worlds.create', label: 'Create Worlds', description: 'Create new game worlds', category: 'Worlds', icon: <Plus className="w-3.5 h-3.5" /> },
  // Airlines
  { id: 'airlines.view', label: 'View Airlines', description: 'View airline data', category: 'Airlines', icon: <Plane className="w-3.5 h-3.5" /> },
  { id: 'airlines.edit', label: 'Edit Airlines', description: 'Modify airline data', category: 'Airlines', icon: <Edit3 className="w-3.5 h-3.5" /> },
  // Finances
  { id: 'finances.view', label: 'View Finances', description: 'View financial reports', category: 'Finances', icon: <DollarSign className="w-3.5 h-3.5" /> },
  { id: 'finances.manage', label: 'Manage Finances', description: 'Adjust economy settings', category: 'Finances', icon: <DollarSign className="w-3.5 h-3.5" /> },
  // News
  { id: 'news.view', label: 'View News', description: 'View news articles', category: 'Content', icon: <Newspaper className="w-3.5 h-3.5" /> },
  { id: 'news.publish', label: 'Publish News', description: 'Create and publish articles', category: 'Content', icon: <Newspaper className="w-3.5 h-3.5" /> },
  { id: 'news.delete', label: 'Delete News', description: 'Remove articles', category: 'Content', icon: <Trash2 className="w-3.5 h-3.5" /> },
  // Pages
  { id: 'pages.manage', label: 'Manage Pages', description: 'Edit public pages', category: 'Content', icon: <FileText className="w-3.5 h-3.5" /> },
  // Wiki
  { id: 'wiki.view', label: 'View Wiki', description: 'View wiki articles and categories', category: 'Wiki', icon: <BookOpen className="w-3.5 h-3.5" /> },
  { id: 'wiki.edit', label: 'Edit Wiki', description: 'Edit existing wiki articles', category: 'Wiki', icon: <Edit3 className="w-3.5 h-3.5" /> },
  { id: 'wiki.publish', label: 'Publish Wiki', description: 'Create and publish new articles', category: 'Wiki', icon: <BookOpen className="w-3.5 h-3.5" /> },
  { id: 'wiki.delete', label: 'Delete Wiki', description: 'Remove wiki articles and categories', category: 'Wiki', icon: <Trash2 className="w-3.5 h-3.5" /> },
  { id: 'wiki.categories', label: 'Manage Wiki Categories', description: 'Create, edit and delete wiki categories', category: 'Wiki', icon: <Settings className="w-3.5 h-3.5" /> },
  // Discord
  { id: 'discord.manage', label: 'Manage Discord', description: 'Discord bot settings', category: 'Discord', icon: <Bot className="w-3.5 h-3.5" /> },
  // System
  { id: 'system.status', label: 'System Status', description: 'View system health', category: 'System', icon: <Activity className="w-3.5 h-3.5" /> },
  { id: 'system.settings', label: 'System Settings', description: 'Modify system configuration', category: 'System', icon: <Settings className="w-3.5 h-3.5" /> },
  // Staff
  { id: 'staff.view', label: 'View Staff', description: 'View staff list', category: 'Staff', icon: <Eye className="w-3.5 h-3.5" /> },
  { id: 'staff.manage', label: 'Manage Staff', description: 'Add/remove/edit staff', category: 'Staff', icon: <UserCog className="w-3.5 h-3.5" /> },
  // Registration
  { id: 'registration.manage', label: 'Registration Control', description: 'Manage registration settings', category: 'System', icon: <Key className="w-3.5 h-3.5" /> },
];

const roleDefaults: Record<StaffRole, string[]> = {
  owner: allPermissions.map((p) => p.id),
  admin: allPermissions.map((p) => p.id),
  developer: ['system.status', 'system.settings', 'worlds.view', 'worlds.manage', 'worlds.create', 'airlines.view', 'users.view', 'finances.view', 'news.view', 'staff.view', 'wiki.view'],
  senior_mod: ['users.view', 'users.edit', 'users.ban', 'airlines.view', 'airlines.edit', 'worlds.view', 'news.view', 'news.publish', 'staff.view', 'wiki.view', 'wiki.edit'],
  moderator: ['users.view', 'users.edit', 'users.ban', 'airlines.view', 'worlds.view', 'news.view', 'wiki.view'],
  content: ['news.view', 'news.publish', 'news.delete', 'pages.manage', 'wiki.view', 'wiki.edit', 'wiki.publish', 'wiki.delete', 'wiki.categories'],
  support: ['users.view', 'users.edit', 'airlines.view', 'worlds.view', 'wiki.view'],
};

// ===== Mock Data =====

const mockStaff: StaffMember[] = [
  {
    id: 'staff-1',
    nickname: 'sebadavinch',
    email: 'seba@fmpro.dev',
    discordId: '123456789',
    discordTag: 'sebadavinch#0001',
    avatar: '',
    role: 'owner',
    permissions: allPermissions.map((p) => p.id),
    joinedAt: '2025-01-01T00:00:00Z',
    lastActive: '2026-03-01T12:00:00Z',
    isOnline: true,
    actions: 1247,
    notes: 'Project founder',
  },
  {
    id: 'staff-2',
    nickname: 'AeroAdmin',
    email: 'admin@fmpro.dev',
    discordId: '234567890',
    discordTag: 'AeroAdmin#1234',
    avatar: '',
    role: 'admin',
    permissions: roleDefaults.admin,
    joinedAt: '2025-03-15T00:00:00Z',
    lastActive: '2026-03-01T10:30:00Z',
    isOnline: true,
    actions: 856,
    notes: '',
  },
  {
    id: 'staff-3',
    nickname: 'DevPilot',
    email: 'dev@fmpro.dev',
    discordId: '345678901',
    discordTag: 'DevPilot#5678',
    avatar: '',
    role: 'developer',
    permissions: roleDefaults.developer,
    joinedAt: '2025-06-01T00:00:00Z',
    lastActive: '2026-02-28T22:00:00Z',
    isOnline: false,
    actions: 412,
    notes: 'Backend developer',
  },
  {
    id: 'staff-4',
    nickname: 'SkyMod',
    email: 'mod@fmpro.dev',
    discordId: '456789012',
    discordTag: 'SkyMod#9012',
    avatar: '',
    role: 'senior_mod',
    permissions: roleDefaults.senior_mod,
    joinedAt: '2025-08-20T00:00:00Z',
    lastActive: '2026-03-01T09:15:00Z',
    isOnline: true,
    actions: 673,
    notes: '',
  },
  {
    id: 'staff-5',
    nickname: 'NewsWriter',
    email: 'news@fmpro.dev',
    discordId: '567890123',
    discordTag: 'NewsWriter#3456',
    avatar: '',
    role: 'content',
    permissions: roleDefaults.content,
    joinedAt: '2025-11-10T00:00:00Z',
    lastActive: '2026-02-27T18:00:00Z',
    isOnline: false,
    actions: 189,
    notes: 'Writes patch notes and events',
  },
  {
    id: 'staff-6',
    nickname: 'HelpDesk',
    email: 'support@fmpro.dev',
    discordId: '678901234',
    discordTag: 'HelpDesk#7890',
    avatar: '',
    role: 'support',
    permissions: roleDefaults.support,
    joinedAt: '2025-12-01T00:00:00Z',
    lastActive: '2026-03-01T11:00:00Z',
    isOnline: true,
    actions: 324,
    notes: '',
  },
];

// ===== Subcomponents =====

function PermissionsEditor({
  permissions,
  onChange,
  role,
}: {
  permissions: string[];
  onChange: (perms: string[]) => void;
  role: StaffRole;
}) {
  const categories = [...new Set(allPermissions.map((p) => p.category))];

  const toggle = (permId: string) => {
    if (role === 'owner') return;
    onChange(
      permissions.includes(permId)
        ? permissions.filter((p) => p !== permId)
        : [...permissions, permId]
    );
  };

  const toggleCategory = (cat: string) => {
    if (role === 'owner') return;
    const catPerms = allPermissions.filter((p) => p.category === cat).map((p) => p.id);
    const allEnabled = catPerms.every((p) => permissions.includes(p));
    if (allEnabled) {
      onChange(permissions.filter((p) => !catPerms.includes(p)));
    } else {
      onChange([...new Set([...permissions, ...catPerms])]);
    }
  };

  const applyDefaults = () => {
    if (role === 'owner') return;
    onChange(roleDefaults[role] || []);
    toast.success('Applied default permissions');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-400 font-medium">Permissions ({permissions.length}/{allPermissions.length})</span>
        <Button
          size="sm"
          variant="ghost"
          onClick={applyDefaults}
          className="text-xs text-gray-500 hover:text-cyan-400 h-6"
          disabled={role === 'owner'}
        >
          Reset to defaults
        </Button>
      </div>

      {categories.map((cat) => {
        const catPerms = allPermissions.filter((p) => p.category === cat);
        const enabledCount = catPerms.filter((p) => permissions.includes(p.id)).length;
        const allEnabled = enabledCount === catPerms.length;

        return (
          <div key={cat} className="bg-[#0a0d14] border border-[#1e2538] rounded-xl overflow-hidden">
            <button
              onClick={() => toggleCategory(cat)}
              className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-[#141927]/50 transition-colors"
              disabled={role === 'owner'}
            >
              <div className="flex items-center gap-2">
                <span className="text-xs text-white font-medium">{cat}</span>
                <Badge className="bg-[#141927] text-gray-500 border-[#1e2538] border text-[9px]">
                  {enabledCount}/{catPerms.length}
                </Badge>
              </div>
              {allEnabled ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              ) : enabledCount > 0 ? (
                <div className="w-3.5 h-3.5 rounded-full border-2 border-amber-400/50 bg-amber-400/20" />
              ) : (
                <XCircle className="w-3.5 h-3.5 text-gray-700" />
              )}
            </button>
            <div className="px-4 pb-3 space-y-1">
              {catPerms.map((perm) => {
                const enabled = permissions.includes(perm.id);
                return (
                  <button
                    key={perm.id}
                    onClick={() => toggle(perm.id)}
                    disabled={role === 'owner'}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-left transition-all ${
                      enabled
                        ? 'bg-emerald-500/5 text-emerald-400/80'
                        : 'text-gray-600 hover:text-gray-400'
                    }`}
                  >
                    {enabled ? (
                      <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                    ) : (
                      <div className="w-3 h-3 rounded-full border border-gray-700 shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <span className="text-[11px]">{perm.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ===== Main Component =====

export function AdminStaffPage() {
  const [staff, setStaff] = useState<StaffMember[]>(mockStaff);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState<StaffRole | 'all'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingPerms, setEditingPerms] = useState<string | null>(null);

  // Add form
  const [addNickname, setAddNickname] = useState('');
  const [addEmail, setAddEmail] = useState('');
  const [addDiscordTag, setAddDiscordTag] = useState('');
  const [addRole, setAddRole] = useState<StaffRole>('moderator');
  const [addNotes, setAddNotes] = useState('');

  const filtered = staff
    .filter((s) => {
      if (filterRole !== 'all' && s.role !== filterRole) return false;
      if (search) {
        const q = search.toLowerCase();
        return s.nickname.toLowerCase().includes(q) || s.email.toLowerCase().includes(q) || s.discordTag.toLowerCase().includes(q);
      }
      return true;
    })
    .sort((a, b) => roleConfig[b.role].level - roleConfig[a.role].level);

  const handleAdd = () => {
    if (!addNickname.trim() || !addDiscordTag.trim()) {
      toast.error('Nickname and Discord tag are required');
      return;
    }
    const newMember: StaffMember = {
      id: `staff-${Date.now()}`,
      nickname: addNickname,
      email: addEmail,
      discordId: Date.now().toString(),
      discordTag: addDiscordTag,
      avatar: '',
      role: addRole,
      permissions: roleDefaults[addRole] || [],
      joinedAt: new Date().toISOString(),
      lastActive: new Date().toISOString(),
      isOnline: false,
      actions: 0,
      notes: addNotes,
    };
    setStaff((prev) => [...prev, newMember]);
    setShowAddDialog(false);
    setAddNickname('');
    setAddEmail('');
    setAddDiscordTag('');
    setAddRole('moderator');
    setAddNotes('');
    toast.success(`${addNickname} added as ${roleConfig[addRole].label}`);
  };

  const handleRemove = (id: string) => {
    const member = staff.find((s) => s.id === id);
    if (member?.role === 'owner') {
      toast.error("Can't remove the owner");
      return;
    }
    setStaff((prev) => prev.filter((s) => s.id !== id));
    toast.success('Staff member removed');
  };

  const handleRoleChange = (id: string, role: StaffRole) => {
    setStaff((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, role, permissions: roleDefaults[role] || s.permissions } : s
      )
    );
    toast.success(`Role updated to ${roleConfig[role].label}`);
  };

  const handlePermissionsChange = (id: string, perms: string[]) => {
    setStaff((prev) => prev.map((s) => (s.id === id ? { ...s, permissions: perms } : s)));
  };

  const formatDate = (d: string) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  const roleCounts = Object.fromEntries(
    Object.keys(roleConfig).map((r) => [r, staff.filter((s) => s.role === r).length])
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Staff Management</h2>
          <p className="text-sm text-gray-500 mt-1">
            Manage team members, roles, and permissions. {staff.length} staff members.
          </p>
        </div>
        <Button
          onClick={() => setShowAddDialog(true)}
          className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white gap-1.5"
        >
          <Plus className="w-4 h-4" />
          Add Staff
        </Button>
      </div>

      {/* Role badges row */}
      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={() => setFilterRole('all')}
          className={`px-3 py-1.5 rounded-lg border text-xs transition-all ${
            filterRole === 'all'
              ? 'bg-white/5 border-white/20 text-white'
              : 'border-[#1e2538] text-gray-600 hover:text-gray-400'
          }`}
        >
          All ({staff.length})
        </button>
        {(Object.entries(roleConfig) as [StaffRole, typeof roleConfig.owner][]).map(([key, cfg]) => (
          <button
            key={key}
            onClick={() => setFilterRole(key)}
            className={`px-3 py-1.5 rounded-lg border text-xs transition-all flex items-center gap-1.5 ${
              filterRole === key
                ? `bg-${cfg.color}-500/10 border-${cfg.color}-500/30 text-${cfg.color}-400`
                : 'border-[#1e2538] text-gray-600 hover:text-gray-400'
            }`}
          >
            {cfg.icon}
            {cfg.label} ({roleCounts[key] || 0})
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search staff..."
          className="pl-10 bg-[#0c1018] border-[#1e2538] text-white"
        />
      </div>

      {/* Staff List */}
      <div className="space-y-3">
        {filtered.map((member) => {
          const rCfg = roleConfig[member.role];
          const isExpanded = expandedId === member.id;
          const isEditingPerms = editingPerms === member.id;

          return (
            <motion.div key={member.id} layout>
              <Card className="bg-[#0c1018]/80 border-[#1a1f2e] overflow-hidden">
                {/* Main Row */}
                <div className="p-4 sm:p-5 flex items-center gap-4">
                  {/* Avatar */}
                  <div className="relative shrink-0">
                    <div className={`w-11 h-11 bg-gradient-to-br from-${rCfg.color}-500 to-${rCfg.color}-700 rounded-xl flex items-center justify-center text-white font-bold text-sm`}>
                      {member.nickname.slice(0, 2).toUpperCase()}
                    </div>
                    <div className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-[#0c1018] ${
                      member.isOnline ? 'bg-emerald-500' : 'bg-gray-600'
                    }`} />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-0.5">
                      <span className="text-white font-semibold text-sm">{member.nickname}</span>
                      <Badge className={`bg-${rCfg.color}-500/10 text-${rCfg.color}-400 border-${rCfg.color}-500/20 border text-[9px] gap-0.5`}>
                        {rCfg.icon}
                        {rCfg.label}
                      </Badge>
                      {member.isOnline && (
                        <span className="text-[9px] text-emerald-400">Online</span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-gray-600 flex-wrap">
                      <span className="flex items-center gap-1">
                        <DiscordIcon className="w-3 h-3" /> {member.discordTag}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Joined {formatDate(member.joinedAt)}
                      </span>
                      <span>{member.actions} actions</span>
                      <span>{member.permissions.length} perms</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => setEditingPerms(isEditingPerms ? null : member.id)}
                      className={`p-2 rounded-lg transition-all ${
                        isEditingPerms
                          ? 'bg-cyan-500/10 text-cyan-400'
                          : 'text-gray-600 hover:text-cyan-400 hover:bg-cyan-500/10'
                      }`}
                      title="Edit Permissions"
                    >
                      <Key className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setExpandedId(isExpanded ? null : member.id)}
                      className="p-2 rounded-lg text-gray-600 hover:text-gray-300 hover:bg-white/5 transition-all"
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                    {member.role !== 'owner' && (
                      <button
                        onClick={() => handleRemove(member.id)}
                        className="p-2 rounded-lg text-gray-600 hover:text-red-400 hover:bg-red-500/10 transition-all"
                        title="Remove"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Expanded: Details + Role Change */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 pt-0 border-t border-[#1a1f2e] space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
                          <div className="bg-[#0a0d14] rounded-xl p-3 border border-[#141927]">
                            <div className="text-[10px] text-gray-600 mb-1">Email</div>
                            <div className="text-xs text-gray-400 font-mono">{member.email}</div>
                          </div>
                          <div className="bg-[#0a0d14] rounded-xl p-3 border border-[#141927]">
                            <div className="text-[10px] text-gray-600 mb-1">Last Active</div>
                            <div className="text-xs text-gray-400">{formatDate(member.lastActive)}</div>
                          </div>
                          <div className="bg-[#0a0d14] rounded-xl p-3 border border-[#141927]">
                            <div className="text-[10px] text-gray-600 mb-1">Notes</div>
                            <div className="text-xs text-gray-400">{member.notes || 'No notes'}</div>
                          </div>
                        </div>

                        {/* Role selector */}
                        {member.role !== 'owner' && (
                          <div>
                            <label className="text-xs text-gray-400 mb-2 block">Change Role</label>
                            <div className="flex items-center gap-2 flex-wrap">
                              {(Object.entries(roleConfig) as [StaffRole, typeof roleConfig.owner][])
                                .filter(([k]) => k !== 'owner')
                                .map(([key, cfg]) => (
                                  <button
                                    key={key}
                                    onClick={() => handleRoleChange(member.id, key)}
                                    className={`px-3 py-1.5 rounded-lg border text-xs transition-all flex items-center gap-1.5 ${
                                      member.role === key
                                        ? `bg-${cfg.color}-500/10 border-${cfg.color}-500/30 text-${cfg.color}-400`
                                        : 'border-[#1e2538] text-gray-600 hover:text-gray-400 bg-[#0a0d14]'
                                    }`}
                                  >
                                    {cfg.icon}
                                    {cfg.label}
                                  </button>
                                ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}

                  {/* Permissions Editor */}
                  {isEditingPerms && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 pt-0 border-t border-[#1a1f2e] mt-0">
                        <div className="mt-4">
                          <PermissionsEditor
                            permissions={member.permissions}
                            onChange={(perms) => handlePermissionsChange(member.id, perms)}
                            role={member.role}
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            </motion.div>
          );
        })}

        {filtered.length === 0 && (
          <div className="text-center py-12 text-gray-600">
            <UserCog className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p className="text-sm">No staff found</p>
          </div>
        )}
      </div>

      {/* Add Staff Dialog */}
      <AnimatePresence>
        {showAddDialog && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowAddDialog(false)}
          >
            <motion.div
              className="w-full max-w-lg bg-[#0f1420] border border-[#1e2538] rounded-2xl shadow-2xl overflow-hidden"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-5 border-b border-[#1a1f2e] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-gradient-to-br from-red-500 to-orange-600 rounded-xl flex items-center justify-center">
                    <UserCog className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h2 className="text-white font-semibold">Add Staff Member</h2>
                    <p className="text-xs text-gray-500">Invite a new team member</p>
                  </div>
                </div>
                <button onClick={() => setShowAddDialog(false)} className="text-gray-500 hover:text-white p-1.5 rounded-lg hover:bg-white/5">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <label className="text-xs text-gray-400 mb-1.5 block">Nickname *</label>
                  <Input value={addNickname} onChange={(e) => setAddNickname(e.target.value)} placeholder="Staff nickname" className="bg-[#0a0d14] border-[#1e2538] text-white" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1.5 block">Discord Tag *</label>
                  <Input value={addDiscordTag} onChange={(e) => setAddDiscordTag(e.target.value)} placeholder="username#0000" className="bg-[#0a0d14] border-[#1e2538] text-white" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1.5 block">Email</label>
                  <Input value={addEmail} onChange={(e) => setAddEmail(e.target.value)} placeholder="email@example.com" className="bg-[#0a0d14] border-[#1e2538] text-white" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1.5 block">Role</label>
                  <select
                    value={addRole}
                    onChange={(e) => setAddRole(e.target.value as StaffRole)}
                    className="w-full bg-[#0a0d14] border border-[#1e2538] text-gray-300 text-sm rounded-lg px-3 py-2 outline-none"
                  >
                    {(Object.entries(roleConfig) as [StaffRole, typeof roleConfig.owner][])
                      .filter(([k]) => k !== 'owner')
                      .map(([key, cfg]) => (
                        <option key={key} value={key}>{cfg.label}</option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1.5 block">Notes</label>
                  <Input value={addNotes} onChange={(e) => setAddNotes(e.target.value)} placeholder="Optional notes" className="bg-[#0a0d14] border-[#1e2538] text-white" />
                </div>
              </div>

              <div className="p-5 border-t border-[#1a1f2e] flex items-center justify-end gap-3">
                <Button variant="ghost" size="sm" onClick={() => setShowAddDialog(false)} className="text-gray-400">Cancel</Button>
                <Button size="sm" onClick={handleAdd} className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white gap-1.5">
                  <Plus className="w-3.5 h-3.5" />
                  Add Member
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}