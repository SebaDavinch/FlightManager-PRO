import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import {
  Users,
  Shield,
  Crown,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Award,
  Target,
  TrendingUp,
  Megaphone,
  Wrench,
  DollarSign,
  Globe,
  Plane,
  UserMinus,
  UserPlus,
  Check,
  AlertTriangle,
  Sparkles,
  Settings,
  Plus,
  Trash2,
  Pencil,
  GripVertical,
  X,
  type LucideIcon,
} from 'lucide-react';
import { AllianceMember } from '../data/gameData';
import { toast } from 'sonner';

// ===== Permission definitions =====
interface Permission {
  id: string;
  label: string;
  description: string;
  icon: LucideIcon;
  color: string;
}

const ALL_PERMISSIONS: Permission[] = [
  { id: 'manage_members', label: 'Manage Members', description: 'Invite and remove alliance members', icon: UserPlus, color: 'text-cyan-400' },
  { id: 'manage_routes', label: 'Route Coordination', description: 'Manage codeshare agreements and route planning', icon: Target, color: 'text-blue-400' },
  { id: 'manage_finance', label: 'Finance Access', description: 'View and manage alliance treasury and fees', icon: DollarSign, color: 'text-emerald-400' },
  { id: 'manage_staff', label: 'Staff Management', description: 'Assign and remove staff from positions', icon: Briefcase, color: 'text-purple-400' },
  { id: 'manage_settings', label: 'Alliance Settings', description: 'Change alliance name, description, and policies', icon: Settings, color: 'text-orange-400' },
  { id: 'manage_marketing', label: 'Marketing', description: 'Run campaigns and manage alliance branding', icon: Megaphone, color: 'text-pink-400' },
  { id: 'view_analytics', label: 'View Analytics', description: 'Access alliance performance reports', icon: TrendingUp, color: 'text-indigo-400' },
  { id: 'manage_fleet', label: 'Fleet Coordination', description: 'Coordinate fleet sharing and maintenance', icon: Plane, color: 'text-sky-400' },
];

// ===== Icon registry for serialization =====
const ICON_OPTIONS: { id: string; icon: LucideIcon; label: string }[] = [
  { id: 'Crown', icon: Crown, label: 'Crown' },
  { id: 'Target', icon: Target, label: 'Target' },
  { id: 'DollarSign', icon: DollarSign, label: 'Dollar' },
  { id: 'Megaphone', icon: Megaphone, label: 'Megaphone' },
  { id: 'Plane', icon: Plane, label: 'Plane' },
  { id: 'Globe', icon: Globe, label: 'Globe' },
  { id: 'Award', icon: Award, label: 'Award' },
  { id: 'Wrench', icon: Wrench, label: 'Wrench' },
  { id: 'Shield', icon: Shield, label: 'Shield' },
  { id: 'Briefcase', icon: Briefcase, label: 'Briefcase' },
  { id: 'Users', icon: Users, label: 'Users' },
  { id: 'Sparkles', icon: Sparkles, label: 'Sparkles' },
  { id: 'TrendingUp', icon: TrendingUp, label: 'Trending' },
];

const COLOR_OPTIONS = [
  { id: 'yellow', color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/25' },
  { id: 'cyan', color: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/25' },
  { id: 'emerald', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/25' },
  { id: 'purple', color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/25' },
  { id: 'blue', color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/25' },
  { id: 'orange', color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/25' },
  { id: 'rose', color: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/25' },
  { id: 'indigo', color: 'text-indigo-400', bg: 'bg-indigo-500/10', border: 'border-indigo-500/25' },
  { id: 'pink', color: 'text-pink-400', bg: 'bg-pink-500/10', border: 'border-pink-500/25' },
  { id: 'sky', color: 'text-sky-400', bg: 'bg-sky-500/10', border: 'border-sky-500/25' },
];

function getColorSet(colorId: string) {
  return COLOR_OPTIONS.find(c => c.id === colorId) || COLOR_OPTIONS[1];
}

function getIconComponent(iconId: string): LucideIcon {
  return ICON_OPTIONS.find(o => o.id === iconId)?.icon || Briefcase;
}

// ===== Persisted position shape =====
interface SavedPosition {
  id: string;
  title: string;
  description: string;
  iconId: string;
  colorId: string;
  maxSlots: number;
  permissions: string[];
  requiredRole?: string[];
  isDefault?: boolean;
}

// Default positions
const DEFAULT_POSITIONS: SavedPosition[] = [
  { id: 'secretary-general', title: 'Secretary General', description: 'Overall alliance leadership. Represents the alliance in diplomatic matters and sets strategic direction.', iconId: 'Crown', colorId: 'yellow', maxSlots: 1, permissions: ['manage_members', 'manage_routes', 'manage_finance', 'manage_staff', 'manage_settings', 'manage_marketing', 'view_analytics', 'manage_fleet'], requiredRole: ['leader', 'founder'], isDefault: true },
  { id: 'operations-director', title: 'Operations Director', description: 'Oversees route coordination, codeshare agreements, and flight scheduling across the alliance.', iconId: 'Target', colorId: 'cyan', maxSlots: 2, permissions: ['manage_routes', 'view_analytics', 'manage_fleet'], requiredRole: ['leader', 'founder', 'officer'], isDefault: true },
  { id: 'finance-officer', title: 'Finance Officer', description: 'Manages alliance treasury, revenue sharing, membership fees, and financial reporting.', iconId: 'DollarSign', colorId: 'emerald', maxSlots: 1, permissions: ['manage_finance', 'view_analytics'], requiredRole: ['leader', 'founder', 'officer'], isDefault: true },
  { id: 'marketing-head', title: 'Marketing Head', description: 'Coordinates joint marketing campaigns, brand strategy, and public relations.', iconId: 'Megaphone', colorId: 'purple', maxSlots: 1, permissions: ['manage_marketing', 'view_analytics'], requiredRole: ['leader', 'founder', 'officer'], isDefault: true },
  { id: 'fleet-coordinator', title: 'Fleet Coordinator', description: 'Manages fleet standardization, aircraft sharing agreements, and maintenance coordination.', iconId: 'Plane', colorId: 'blue', maxSlots: 2, permissions: ['manage_fleet', 'view_analytics'], isDefault: true },
  { id: 'expansion-manager', title: 'Expansion Manager', description: 'Scouts new markets, evaluates potential members, and plans network expansion.', iconId: 'Globe', colorId: 'orange', maxSlots: 2, permissions: ['manage_members', 'view_analytics'], isDefault: true },
  { id: 'quality-inspector', title: 'Quality Inspector', description: 'Ensures service standards, monitors member compliance, and conducts audits.', iconId: 'Award', colorId: 'rose', maxSlots: 2, permissions: ['view_analytics'], isDefault: true },
  { id: 'tech-officer', title: 'Technology Officer', description: 'Manages IT integration, shared booking systems, and digital transformation.', iconId: 'Wrench', colorId: 'indigo', maxSlots: 1, permissions: ['manage_settings', 'view_analytics'], isDefault: true },
];

// ===== Staff assignment =====
interface StaffAssignment {
  positionId: string;
  memberIata: string;
  assignedDate: string;
}

interface AllianceStaffManagerProps {
  allianceId: string;
  members: AllianceMember[];
  isLeader: boolean;
  playerIata: string;
  allianceColor: string;
}

export function AllianceStaffManager({ allianceId, members, isLeader, playerIata, allianceColor }: AllianceStaffManagerProps) {
  const positionsKey = `fm_alliance_positions_${allianceId}`;
  const staffKey = `fm_alliance_staff_${allianceId}`;

  // Positions state
  const [positions, setPositions] = useState<SavedPosition[]>(() => {
    try {
      const saved = localStorage.getItem(positionsKey);
      return saved ? JSON.parse(saved) : DEFAULT_POSITIONS;
    } catch { return DEFAULT_POSITIONS; }
  });

  // Assignments state
  const [assignments, setAssignments] = useState<StaffAssignment[]>(() => {
    try {
      const saved = localStorage.getItem(staffKey);
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  // UI state
  const [expandedPosition, setExpandedPosition] = useState<string | null>(null);
  const [showAssignDialog, setShowAssignDialog] = useState(false);
  const [selectedPosition, setSelectedPosition] = useState<string | null>(null);
  const [showRemoveDialog, setShowRemoveDialog] = useState<{ positionId: string; memberIata: string } | null>(null);

  // Position editor state
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editingPosition, setEditingPosition] = useState<SavedPosition | null>(null);
  const [editForm, setEditForm] = useState({ title: '', description: '', iconId: 'Briefcase', colorId: 'cyan', maxSlots: 1, permissions: [] as string[], requiredRole: [] as string[] });

  // Create new position dialog
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [createForm, setCreateForm] = useState({ title: '', description: '', iconId: 'Briefcase', colorId: 'cyan', maxSlots: 1, permissions: [] as string[], requiredRole: [] as string[] });

  // Delete confirmation
  const [showDeleteDialog, setShowDeleteDialog] = useState<string | null>(null);

  // Persist
  useEffect(() => { localStorage.setItem(positionsKey, JSON.stringify(positions)); }, [positions, positionsKey]);
  useEffect(() => { localStorage.setItem(staffKey, JSON.stringify(assignments)); }, [assignments, staffKey]);

  // Helpers
  const getAssigned = (positionId: string) => {
    return assignments
      .filter(a => a.positionId === positionId)
      .map(a => { const m = members.find(mm => mm.airlineIata === a.memberIata); return m ? { ...a, member: m } : null; })
      .filter(Boolean) as (StaffAssignment & { member: AllianceMember })[];
  };

  const getAvailableMembers = (positionId: string) => {
    const pos = positions.find(p => p.id === positionId);
    if (!pos) return [];
    const taken = assignments.filter(a => a.positionId === positionId).map(a => a.memberIata);
    return members.filter(m => {
      if (taken.includes(m.airlineIata)) return false;
      if (pos.requiredRole && pos.requiredRole.length > 0 && !pos.requiredRole.includes(m.role)) return false;
      return true;
    });
  };

  const getMemberPositions = (memberIata: string) => {
    return assignments.filter(a => a.memberIata === memberIata).map(a => positions.find(p => p.id === a.positionId)).filter(Boolean) as SavedPosition[];
  };

  const handleAssign = (positionId: string, memberIata: string) => {
    const pos = positions.find(p => p.id === positionId);
    if (!pos) return;
    if (assignments.filter(a => a.positionId === positionId).length >= pos.maxSlots) {
      toast.error(`${pos.title} is fully staffed`); return;
    }
    const member = members.find(m => m.airlineIata === memberIata);
    setAssignments(prev => [...prev, { positionId, memberIata, assignedDate: new Date().toISOString() }]);
    toast.success(`${member?.airlineName || memberIata} assigned as ${pos.title}`);
    setShowAssignDialog(false);
  };

  const handleRemove = (positionId: string, memberIata: string) => {
    const pos = positions.find(p => p.id === positionId);
    const member = members.find(m => m.airlineIata === memberIata);
    setAssignments(prev => prev.filter(a => !(a.positionId === positionId && a.memberIata === memberIata)));
    toast.info(`${member?.airlineName || memberIata} removed from ${pos?.title || 'position'}`);
    setShowRemoveDialog(null);
  };

  // ===== Position management =====
  const openEditDialog = (pos: SavedPosition) => {
    setEditingPosition(pos);
    setEditForm({ title: pos.title, description: pos.description, iconId: pos.iconId, colorId: pos.colorId, maxSlots: pos.maxSlots, permissions: [...pos.permissions], requiredRole: [...(pos.requiredRole || [])] });
    setShowEditDialog(true);
  };

  const handleSaveEdit = () => {
    if (!editingPosition) return;
    if (!editForm.title.trim()) { toast.error('Title is required'); return; }
    setPositions(prev => prev.map(p => p.id === editingPosition.id ? { ...p, title: editForm.title.trim(), description: editForm.description.trim(), iconId: editForm.iconId, colorId: editForm.colorId, maxSlots: editForm.maxSlots, permissions: editForm.permissions, requiredRole: editForm.requiredRole.length > 0 ? editForm.requiredRole : undefined } : p));
    toast.success(`Position "${editForm.title.trim()}" updated`);
    setShowEditDialog(false);
    setEditingPosition(null);
  };

  const openCreateDialog = () => {
    setCreateForm({ title: '', description: '', iconId: 'Briefcase', colorId: 'cyan', maxSlots: 1, permissions: ['view_analytics'], requiredRole: [] });
    setShowCreateDialog(true);
  };

  const handleCreate = () => {
    if (!createForm.title.trim()) { toast.error('Title is required'); return; }
    if (positions.some(p => p.title.toLowerCase() === createForm.title.trim().toLowerCase())) { toast.error('A position with this name already exists'); return; }
    const newPos: SavedPosition = {
      id: `custom-${Date.now()}`,
      title: createForm.title.trim(),
      description: createForm.description.trim() || 'Custom alliance position.',
      iconId: createForm.iconId,
      colorId: createForm.colorId,
      maxSlots: createForm.maxSlots,
      permissions: createForm.permissions,
      requiredRole: createForm.requiredRole.length > 0 ? createForm.requiredRole : undefined,
    };
    setPositions(prev => [...prev, newPos]);
    toast.success(`Position "${newPos.title}" created`);
    setShowCreateDialog(false);
  };

  const handleDeletePosition = (posId: string) => {
    const pos = positions.find(p => p.id === posId);
    setAssignments(prev => prev.filter(a => a.positionId !== posId));
    setPositions(prev => prev.filter(p => p.id !== posId));
    toast.info(`Position "${pos?.title}" deleted`);
    setShowDeleteDialog(null);
    if (expandedPosition === posId) setExpandedPosition(null);
  };

  const handleResetDefaults = () => {
    setPositions(DEFAULT_POSITIONS);
    setAssignments([]);
    toast.success('Positions reset to defaults');
  };

  // Stats
  const totalSlots = positions.reduce((s, p) => s + p.maxSlots, 0);
  const filledSlots = assignments.length;
  const staffedMembers = new Set(assignments.map(a => a.memberIata)).size;

  // ===== Shared form renderer =====
  const renderPositionForm = (
    form: typeof editForm,
    setForm: (f: typeof editForm) => void,
  ) => {
    const cs = getColorSet(form.colorId);
    const IconComp = getIconComponent(form.iconId);
    return (
      <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
        {/* Preview */}
        <div className="flex items-center gap-3 p-3 rounded-xl bg-[#0a0d14] border border-[#141927]">
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${cs.bg} border ${cs.border}`}>
            <IconComp className={`w-5 h-5 ${cs.color}`} />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-white font-medium text-sm">{form.title || 'Position Title'}</span>
            <p className="text-[10px] text-gray-600 mt-0.5 line-clamp-1">{form.description || 'No description'}</p>
          </div>
          <Badge className={`${cs.bg} ${cs.color} border ${cs.border} text-[9px] px-1.5 py-0`}>
            0/{form.maxSlots}
          </Badge>
        </div>

        {/* Title */}
        <div>
          <label className="text-xs text-gray-400 mb-1.5 block">Position Title *</label>
          <input
            type="text" placeholder="e.g. Revenue Manager" value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })} maxLength={40}
            className="w-full bg-[#0a0d14] border border-[#1e2538] rounded-lg px-3 py-2 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
          />
        </div>

        {/* Description */}
        <div>
          <label className="text-xs text-gray-400 mb-1.5 block">Description</label>
          <textarea
            placeholder="What does this position do?" value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })} maxLength={200} rows={2}
            className="w-full bg-[#0a0d14] border border-[#1e2538] rounded-lg px-3 py-2 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:ring-1 focus:ring-cyan-500/50 resize-none"
          />
        </div>

        {/* Icon */}
        <div>
          <label className="text-xs text-gray-400 mb-1.5 block">Icon</label>
          <div className="flex flex-wrap gap-1.5">
            {ICON_OPTIONS.map(opt => {
              const I = opt.icon;
              return (
                <button key={opt.id} type="button" onClick={() => setForm({ ...form, iconId: opt.id })}
                  className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-all ${form.iconId === opt.id ? `${cs.bg} ${cs.color} border-white/30 scale-110` : 'bg-[#0a0d14] border-[#1e2538] text-gray-500 hover:border-gray-400'}`}
                  title={opt.label}
                >
                  <I className="w-4 h-4" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Color */}
        <div>
          <label className="text-xs text-gray-400 mb-1.5 block">Color</label>
          <div className="flex flex-wrap gap-1.5">
            {COLOR_OPTIONS.map(opt => (
              <button key={opt.id} type="button" onClick={() => setForm({ ...form, colorId: opt.id })}
                className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center transition-all ${opt.bg} ${form.colorId === opt.id ? 'border-white scale-110' : 'border-transparent opacity-60 hover:opacity-100'}`}
              >
                <div className={`w-3 h-3 rounded-full ${opt.color.replace('text-', 'bg-')}`} />
              </button>
            ))}
          </div>
        </div>

        {/* Max Slots */}
        <div>
          <label className="text-xs text-gray-400 mb-1.5 block">Max Slots</label>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map(n => (
              <button key={n} type="button" onClick={() => setForm({ ...form, maxSlots: n })}
                className={`w-9 h-9 rounded-lg border text-sm font-medium transition-all ${form.maxSlots === n ? `${cs.bg} ${cs.color} border-white/20` : 'bg-[#0a0d14] border-[#1e2538] text-gray-500 hover:border-gray-400'}`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        {/* Required Alliance Role */}
        <div>
          <label className="text-xs text-gray-400 mb-1.5 block">Required Alliance Role <span className="text-gray-600">(leave empty = any member)</span></label>
          <div className="flex flex-wrap gap-1.5">
            {(['leader', 'founder', 'officer', 'member'] as const).map(role => {
              const active = form.requiredRole.includes(role);
              return (
                <button key={role} type="button"
                  onClick={() => setForm({ ...form, requiredRole: active ? form.requiredRole.filter(r => r !== role) : [...form.requiredRole, role] })}
                  className={`px-3 py-1.5 rounded-lg border text-xs capitalize transition-all ${active ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400' : 'bg-[#0a0d14] border-[#1e2538] text-gray-500 hover:border-gray-400'}`}
                >
                  {active && <Check className="w-3 h-3 inline mr-1" />}
                  {role}
                </button>
              );
            })}
          </div>
        </div>

        {/* Permissions */}
        <div>
          <label className="text-xs text-gray-400 mb-1.5 block">Permissions</label>
          <div className="space-y-1.5">
            {ALL_PERMISSIONS.map(perm => {
              const active = form.permissions.includes(perm.id);
              const PIcon = perm.icon;
              return (
                <button key={perm.id} type="button"
                  onClick={() => setForm({ ...form, permissions: active ? form.permissions.filter(p => p !== perm.id) : [...form.permissions, perm.id] })}
                  className={`w-full flex items-center gap-3 p-2.5 rounded-lg border text-left transition-all ${active ? 'bg-cyan-500/[0.04] border-cyan-500/20' : 'bg-[#0a0d14] border-[#141927] hover:border-[#1e2538]'}`}
                >
                  <div className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 ${active ? 'bg-cyan-500/10' : 'bg-[#111827]'}`}>
                    <PIcon className={`w-3.5 h-3.5 ${active ? perm.color : 'text-gray-600'}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className={`text-xs font-medium ${active ? 'text-white' : 'text-gray-500'}`}>{perm.label}</div>
                    <div className="text-[10px] text-gray-600 line-clamp-1">{perm.description}</div>
                  </div>
                  <div className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-all ${active ? 'bg-cyan-500 border-cyan-500' : 'border-[#2a3040]'}`}>
                    {active && <Check className="w-3 h-3 text-white" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="bg-[#0c1018] border-[#1a1f2e] p-4 text-center">
          <div className="text-cyan-400 flex items-center justify-center mb-2"><Briefcase className="w-4 h-4" /></div>
          <div className="text-xl font-bold text-white">{positions.length}</div>
          <div className="text-[10px] text-gray-600">Positions</div>
        </Card>
        <Card className="bg-[#0c1018] border-[#1a1f2e] p-4 text-center">
          <div className="text-emerald-400 flex items-center justify-center mb-2"><Check className="w-4 h-4" /></div>
          <div className="text-xl font-bold text-white">{filledSlots}/{totalSlots}</div>
          <div className="text-[10px] text-gray-600">Filled</div>
        </Card>
        <Card className="bg-[#0c1018] border-[#1a1f2e] p-4 text-center">
          <div className="text-purple-400 flex items-center justify-center mb-2"><Users className="w-4 h-4" /></div>
          <div className="text-xl font-bold text-white">{staffedMembers}</div>
          <div className="text-[10px] text-gray-600">Active Staff</div>
        </Card>
        <Card className="bg-[#0c1018] border-[#1a1f2e] p-4 text-center">
          <div className="text-orange-400 flex items-center justify-center mb-2"><Sparkles className="w-4 h-4" /></div>
          <div className="text-xl font-bold text-white">{totalSlots - filledSlots}</div>
          <div className="text-[10px] text-gray-600">Vacant</div>
        </Card>
      </div>

      {/* Progress */}
      <Card className="bg-[#0c1018] border-[#1a1f2e] p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-gray-400">Staffing Completion</span>
          <span className="text-xs font-mono text-cyan-400">{totalSlots > 0 ? Math.round((filledSlots / totalSlots) * 100) : 0}%</span>
        </div>
        <div className="w-full bg-[#141927] rounded-full h-2">
          <div className="h-2 rounded-full transition-all duration-500" style={{ width: `${totalSlots > 0 ? (filledSlots / totalSlots) * 100 : 0}%`, background: `linear-gradient(90deg, ${allianceColor}, ${allianceColor}99)` }} />
        </div>
      </Card>

      {/* Positions */}
      <div className="space-y-3">
        {positions.map(position => {
          const assigned = getAssigned(position.id);
          const isFull = assigned.length >= position.maxSlots;
          const isExpanded = expandedPosition === position.id;
          const cs = getColorSet(position.colorId);
          const Icon = getIconComponent(position.iconId);

          return (
            <Card key={position.id} className={`bg-[#0c1018] border-[#1a1f2e] overflow-hidden transition-all ${isExpanded ? 'border-[#2a3040]' : ''}`}>
              {/* Header */}
              <div className="p-4 cursor-pointer hover:bg-white/[0.02] transition-colors" onClick={() => setExpandedPosition(isExpanded ? null : position.id)}>
                <div className="flex items-center gap-4">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${cs.bg} border ${cs.border}`}>
                    <Icon className={`w-5 h-5 ${cs.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-white font-medium text-sm">{position.title}</span>
                      <Badge className={`${cs.bg} ${cs.color} border ${cs.border} text-[9px] px-1.5 py-0`}>
                        {assigned.length}/{position.maxSlots}
                      </Badge>
                      {isFull && <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 border text-[9px] px-1.5 py-0">Staffed</Badge>}
                      {assigned.length === 0 && <Badge className="bg-orange-500/10 text-orange-400 border-orange-500/20 border text-[9px] px-1.5 py-0">Vacant</Badge>}
                    </div>
                    <p className="text-[10px] text-gray-600 mt-0.5 line-clamp-1">{position.description}</p>
                  </div>
                  {/* Assigned preview */}
                  <div className="flex items-center gap-1 shrink-0">
                    {assigned.map(a => (
                      <div key={a.memberIata} className="w-8 h-8 bg-[#141927] border border-[#1e2538] rounded-lg flex items-center justify-center text-[10px] font-mono text-gray-400" title={a.member.airlineName}>
                        {a.memberIata}
                      </div>
                    ))}
                    {Array.from({ length: position.maxSlots - assigned.length }).map((_, i) => (
                      <div key={`e-${i}`} className="w-8 h-8 bg-[#0a0d14] border border-dashed border-[#1e2538] rounded-lg flex items-center justify-center">
                        <span className="text-[10px] text-gray-700">?</span>
                      </div>
                    ))}
                  </div>
                  <div className="shrink-0">{isExpanded ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}</div>
                </div>
              </div>

              {/* Expanded */}
              {isExpanded && (
                <div className="px-4 pb-4 pt-0 border-t border-[#141927]">
                  <div className="pt-4 space-y-4">
                    <p className="text-xs text-gray-400 leading-relaxed">{position.description}</p>

                    {/* Permissions */}
                    <div>
                      <div className="text-[10px] text-gray-600 mb-2">Permissions</div>
                      <div className="flex flex-wrap gap-1.5">
                        {position.permissions.map(pid => {
                          const perm = ALL_PERMISSIONS.find(p => p.id === pid);
                          if (!perm) return null;
                          const PIcon = perm.icon;
                          return (
                            <span key={pid} className={`text-[10px] px-2 py-1 rounded-lg ${cs.bg} ${cs.color} border ${cs.border} flex items-center gap-1`}>
                              <PIcon className="w-3 h-3" />
                              {perm.label}
                            </span>
                          );
                        })}
                        {position.permissions.length === 0 && <span className="text-[10px] text-gray-600 italic">No permissions assigned</span>}
                      </div>
                    </div>

                    {/* Required role */}
                    {position.requiredRole && position.requiredRole.length > 0 && (
                      <div className="flex items-center gap-2 text-[10px] text-gray-600">
                        <Shield className="w-3 h-3" />
                        Required role: {position.requiredRole.join(', ')}
                      </div>
                    )}

                    {/* Assigned */}
                    {assigned.length > 0 && (
                      <div>
                        <div className="text-[10px] text-gray-600 mb-2">Assigned</div>
                        <div className="space-y-2">
                          {assigned.map(a => (
                            <div key={a.memberIata} className="flex items-center gap-3 bg-[#0a0d14] border border-[#141927] rounded-xl p-3">
                              <div className="w-9 h-9 bg-[#111827] border border-[#1e2538] rounded-lg flex items-center justify-center shrink-0 overflow-hidden">
                                {a.member.airlineLogo && a.member.airlineLogo.startsWith('data:') ? (
                                  <img src={a.member.airlineLogo} alt="" className="w-full h-full object-cover" />
                                ) : (
                                  <span className="text-xs font-mono text-gray-400">{a.memberIata}</span>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="text-sm text-white font-medium">{a.member.airlineName}</div>
                                <div className="text-[10px] text-gray-600">Since {new Date(a.assignedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                              </div>
                              {isLeader && (
                                <Button size="sm" variant="outline" className="border-red-500/20 text-red-400 hover:bg-red-500/10 text-[10px] h-7 px-2"
                                  onClick={e => { e.stopPropagation(); setShowRemoveDialog({ positionId: position.id, memberIata: a.memberIata }); }}>
                                  <UserMinus className="w-3 h-3 mr-1" /> Remove
                                </Button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-2">
                      {isLeader && !isFull && (
                        <Button size="sm" className="flex-1 gap-1.5 text-xs h-9" style={{ background: `linear-gradient(135deg, ${allianceColor}, ${allianceColor}cc)` }}
                          onClick={e => { e.stopPropagation(); setSelectedPosition(position.id); setShowAssignDialog(true); }}>
                          <UserPlus className="w-3.5 h-3.5" /> Assign Member
                        </Button>
                      )}
                      {isLeader && (
                        <>
                          <Button size="sm" variant="outline" className="gap-1 text-xs h-9 border-[#1e2538] text-gray-400 hover:text-white hover:border-cyan-500/30"
                            onClick={e => { e.stopPropagation(); openEditDialog(position); }}>
                            <Pencil className="w-3 h-3" /> Edit
                          </Button>
                          <Button size="sm" variant="outline" className="gap-1 text-xs h-9 border-red-500/20 text-red-400 hover:bg-red-500/10"
                            onClick={e => { e.stopPropagation(); setShowDeleteDialog(position.id); }}>
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </>
                      )}
                    </div>

                    {!isLeader && !isFull && (
                      <div className="text-[10px] text-gray-600 italic flex items-center gap-1.5">
                        <Shield className="w-3 h-3" /> Only alliance leaders can manage staff
                      </div>
                    )}
                  </div>
                </div>
              )}
            </Card>
          );
        })}

        {/* Create Position button */}
        {isLeader && (
          <button onClick={openCreateDialog}
            className="w-full p-4 rounded-xl border-2 border-dashed border-[#1e2538] hover:border-cyan-500/30 bg-[#0c1018] hover:bg-cyan-500/[0.02] transition-all flex items-center justify-center gap-2 text-sm text-gray-500 hover:text-cyan-400 group">
            <Plus className="w-4 h-4" />
            Create New Position
          </button>
        )}
      </div>

      {/* Member Overview */}
      <Card className="bg-[#0c1018] border-[#1a1f2e] p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-cyan-400" />
            Member Assignments Overview
          </h3>
          {isLeader && (
            <button onClick={handleResetDefaults} className="text-[10px] text-gray-600 hover:text-orange-400 transition-colors flex items-center gap-1" title="Reset all positions to defaults">
              <AlertTriangle className="w-3 h-3" /> Reset Defaults
            </button>
          )}
        </div>
        <div className="space-y-2">
          {members
            .sort((a, b) => {
              const order: Record<string, number> = { leader: 0, founder: 1, officer: 2, member: 3 };
              return (order[a.role] || 3) - (order[b.role] || 3);
            })
            .map(member => {
              const mPositions = getMemberPositions(member.airlineIata);
              const isPlayer = member.airlineIata === playerIata;
              return (
                <div key={member.airlineIata} className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${isPlayer ? 'bg-cyan-500/[0.04] border-cyan-500/15' : 'bg-[#0a0d14] border-[#141927]'}`}>
                  <div className="w-9 h-9 bg-[#111827] border border-[#1e2538] rounded-lg flex items-center justify-center shrink-0 overflow-hidden">
                    {member.airlineLogo && member.airlineLogo.startsWith('data:') ? (
                      <img src={member.airlineLogo} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-xs font-mono text-gray-400">{member.airlineIata}</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-white font-medium">{member.airlineName}</span>
                      {isPlayer && <span className="text-[8px] text-cyan-400 bg-cyan-500/10 px-1 py-0.5 rounded">YOU</span>}
                    </div>
                    <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                      <Badge className={`${member.role === 'leader' || member.role === 'founder' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' : member.role === 'officer' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' : 'bg-gray-500/10 text-gray-400 border-gray-500/20'} border text-[9px] px-1.5 py-0 gap-0.5`}>
                        {(member.role === 'leader' || member.role === 'founder') && <Crown className="w-2.5 h-2.5" />}
                        {member.role}
                      </Badge>
                      {mPositions.map(p => {
                        const pcs = getColorSet(p.colorId);
                        const PIcon = getIconComponent(p.iconId);
                        return (
                          <Badge key={p.id} className={`${pcs.bg} ${pcs.color} border ${pcs.border} text-[9px] px-1.5 py-0 gap-0.5`}>
                            <PIcon className="w-2.5 h-2.5" />
                            {p.title}
                          </Badge>
                        );
                      })}
                      {mPositions.length === 0 && <span className="text-[10px] text-gray-600 italic">No staff position</span>}
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      </Card>

      {/* ===== Dialogs ===== */}

      {/* Assign Dialog */}
      <Dialog open={showAssignDialog} onOpenChange={setShowAssignDialog}>
        <DialogContent className="bg-[#0f1420] border-[#1e2538] text-white max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><UserPlus className="w-5 h-5 text-cyan-400" /> Assign Member</DialogTitle>
            <DialogDescription className="text-gray-400">
              Select a member to assign as <strong className="text-white">{positions.find(p => p.id === selectedPosition)?.title}</strong>
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-1">
            {selectedPosition && getAvailableMembers(selectedPosition).map(member => {
              const mp = getMemberPositions(member.airlineIata);
              return (
                <div key={member.airlineIata}
                  className="flex items-center gap-3 p-3 bg-[#0a0d14] border border-[#141927] rounded-xl hover:border-cyan-500/20 cursor-pointer transition-all"
                  onClick={() => handleAssign(selectedPosition, member.airlineIata)}>
                  <div className="w-10 h-10 bg-[#111827] border border-[#1e2538] rounded-lg flex items-center justify-center shrink-0 overflow-hidden">
                    {member.airlineLogo && member.airlineLogo.startsWith('data:') ? (
                      <img src={member.airlineLogo} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-sm font-mono text-gray-400">{member.airlineIata}</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-white font-medium">{member.airlineName}</div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[10px] text-gray-600 capitalize">{member.role}</span>
                      {mp.length > 0 && <span className="text-[10px] text-gray-600">({mp.length} other position{mp.length !== 1 ? 's' : ''})</span>}
                    </div>
                  </div>
                  <Button size="sm" variant="ghost" className="text-cyan-400 hover:bg-cyan-500/10 h-8 px-2"><Check className="w-4 h-4" /></Button>
                </div>
              );
            })}
            {selectedPosition && getAvailableMembers(selectedPosition).length === 0 && (
              <div className="text-center py-8">
                <Users className="w-8 h-8 text-gray-700 mx-auto mb-2" />
                <p className="text-sm text-gray-500">No eligible members available</p>
                {positions.find(p => p.id === selectedPosition)?.requiredRole && (
                  <p className="text-[10px] text-gray-600 mt-1">Required role: {positions.find(p => p.id === selectedPosition)?.requiredRole?.join(', ')}</p>
                )}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Remove Confirmation */}
      <Dialog open={!!showRemoveDialog} onOpenChange={() => setShowRemoveDialog(null)}>
        <DialogContent className="bg-[#0f1420] border-[#1e2538] text-white max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-orange-400" /> Remove from Position</DialogTitle>
            <DialogDescription className="text-gray-400">
              Remove <strong className="text-white">{showRemoveDialog && members.find(m => m.airlineIata === showRemoveDialog.memberIata)?.airlineName}</strong> from <strong className="text-white">{showRemoveDialog && positions.find(p => p.id === showRemoveDialog.positionId)?.title}</strong>?
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 pt-2">
            <Button className="flex-1 bg-orange-600 hover:bg-orange-500 text-white" onClick={() => { if (showRemoveDialog) handleRemove(showRemoveDialog.positionId, showRemoveDialog.memberIata); }}>Remove</Button>
            <Button variant="outline" className="flex-1 border-[#1e2538] text-gray-400 hover:text-white" onClick={() => setShowRemoveDialog(null)}>Cancel</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Position Dialog */}
      <Dialog open={showEditDialog} onOpenChange={v => { setShowEditDialog(v); if (!v) setEditingPosition(null); }}>
        <DialogContent className="bg-[#0f1420] border-[#1e2538] text-white max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Pencil className="w-5 h-5 text-cyan-400" /> Edit Position</DialogTitle>
            <DialogDescription className="text-gray-400">
              Customize title, permissions, and appearance for <strong className="text-white">{editingPosition?.title}</strong>
            </DialogDescription>
          </DialogHeader>
          {renderPositionForm(editForm, setEditForm)}
          <div className="flex gap-3 pt-2 border-t border-[#1e2538]">
            <Button className="flex-1 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white" onClick={handleSaveEdit}>
              <Check className="w-4 h-4 mr-2" /> Save Changes
            </Button>
            <Button variant="outline" className="border-[#1e2538] text-gray-400 hover:text-white" onClick={() => { setShowEditDialog(false); setEditingPosition(null); }}>Cancel</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Create Position Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="bg-[#0f1420] border-[#1e2538] text-white max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Plus className="w-5 h-5 text-cyan-400" /> Create New Position</DialogTitle>
            <DialogDescription className="text-gray-400">Define a new staff position for your alliance</DialogDescription>
          </DialogHeader>
          {renderPositionForm(createForm, setCreateForm)}
          <div className="flex gap-3 pt-2 border-t border-[#1e2538]">
            <Button className="flex-1 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white disabled:opacity-40" onClick={handleCreate} disabled={!createForm.title.trim()}>
              <Plus className="w-4 h-4 mr-2" /> Create Position
            </Button>
            <Button variant="outline" className="border-[#1e2538] text-gray-400 hover:text-white" onClick={() => setShowCreateDialog(false)}>Cancel</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Position Dialog */}
      <Dialog open={!!showDeleteDialog} onOpenChange={() => setShowDeleteDialog(null)}>
        <DialogContent className="bg-[#0f1420] border-[#1e2538] text-white max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Trash2 className="w-5 h-5 text-red-400" /> Delete Position</DialogTitle>
            <DialogDescription className="text-gray-400">
              Delete <strong className="text-white">{positions.find(p => p.id === showDeleteDialog)?.title}</strong>? All staff assignments for this position will be removed.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 pt-2">
            <Button className="flex-1 bg-red-600 hover:bg-red-500 text-white" onClick={() => { if (showDeleteDialog) handleDeletePosition(showDeleteDialog); }}>
              <Trash2 className="w-4 h-4 mr-2" /> Delete
            </Button>
            <Button variant="outline" className="flex-1 border-[#1e2538] text-gray-400 hover:text-white" onClick={() => setShowDeleteDialog(null)}>Cancel</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
