import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { toast } from 'sonner';
import {
  Key,
  UserPlus,
  Globe,
  Shield,
  Lock,
  Unlock,
  Copy,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  Clock,
  Users,
  Settings,
  ToggleLeft,
  ToggleRight,
  RefreshCw,
  ExternalLink,
  AlertTriangle,
  Eye,
  EyeOff,
  Hash,
  Calendar,
  Download,
  Link2,
  X,
  Save,
  Info,
} from 'lucide-react';
import { DiscordIcon } from '../icons/DiscordIcon';

// ===== Types =====

interface InviteCode {
  id: string;
  code: string;
  createdBy: string;
  createdAt: string;
  expiresAt: string | null;
  maxUses: number;
  uses: number;
  isActive: boolean;
  note: string;
  worldRestriction: string | null; // null = any world
}

interface WorldRegConfig {
  id: string;
  name: string;
  region: string;
  registrationOpen: boolean;
  inviteOnly: boolean;
  maxPlayers: number;
  currentPlayers: number;
}

// ===== Mock Data =====

const mockInvites: InviteCode[] = [
  { id: 'inv-1', code: 'FMPRO-ALPHA-2026', createdBy: 'sebadavinch', createdAt: '2026-02-01T00:00:00Z', expiresAt: '2026-06-01T00:00:00Z', maxUses: 100, uses: 47, isActive: true, note: 'Alpha testers batch 1', worldRestriction: null },
  { id: 'inv-2', code: 'DISCORD-VIP-001', createdBy: 'sebadavinch', createdAt: '2026-02-15T00:00:00Z', expiresAt: null, maxUses: 50, uses: 23, isActive: true, note: 'Discord community VIPs', worldRestriction: null },
  { id: 'inv-3', code: 'CBT-EU-WEST', createdBy: 'AeroAdmin', createdAt: '2026-02-20T00:00:00Z', expiresAt: '2026-04-01T00:00:00Z', maxUses: 30, uses: 30, isActive: false, note: 'CBT for EU-West server', worldRestriction: 'eu-west-1' },
  { id: 'inv-4', code: 'PRESS-REVIEW-01', createdBy: 'sebadavinch', createdAt: '2026-02-28T00:00:00Z', expiresAt: '2026-03-15T00:00:00Z', maxUses: 10, uses: 3, isActive: true, note: 'Press & reviewer accounts', worldRestriction: null },
];

const mockWorlds: WorldRegConfig[] = [
  { id: 'eu-west-1', name: 'EU-West-1 (Alpha)', region: 'Europe', registrationOpen: true, inviteOnly: true, maxPlayers: 500, currentPlayers: 234 },
  { id: 'us-east-1', name: 'US-East-1', region: 'Americas', registrationOpen: true, inviteOnly: false, maxPlayers: 500, currentPlayers: 189 },
  { id: 'asia-1', name: 'Asia-Pacific-1', region: 'Asia', registrationOpen: false, inviteOnly: false, maxPlayers: 300, currentPlayers: 0 },
  { id: 'eu-west-2', name: 'EU-West-2 (CBT)', region: 'Europe', registrationOpen: true, inviteOnly: true, maxPlayers: 200, currentPlayers: 78 },
  { id: 'us-west-1', name: 'US-West-1', region: 'Americas', registrationOpen: false, inviteOnly: false, maxPlayers: 500, currentPlayers: 0 },
];

function generateCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const seg = () => Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `${seg()}-${seg()}-${seg()}`;
}

// ===== Main Component =====

export function AdminRegistrationPage() {
  // Global settings
  const [globalRegistration, setGlobalRegistration] = useState(true);
  const [globalInviteOnly, setGlobalInviteOnly] = useState(true);
  const [requireDiscord, setRequireDiscord] = useState(true);
  const [requireEmail, setRequireEmail] = useState(true);
  const [maxAccountsPerIP, setMaxAccountsPerIP] = useState(3);

  // Worlds
  const [worlds, setWorlds] = useState(mockWorlds);

  // Invites
  const [invites, setInvites] = useState(mockInvites);
  const [showCreateInvite, setShowCreateInvite] = useState(false);

  // Create invite form
  const [newCode, setNewCode] = useState(generateCode());
  const [newMaxUses, setNewMaxUses] = useState(50);
  const [newExpiry, setNewExpiry] = useState('');
  const [newNote, setNewNote] = useState('');
  const [newWorldRestriction, setNewWorldRestriction] = useState<string>('any');

  const toggleWorldReg = (id: string) => {
    setWorlds((prev) => prev.map((w) => (w.id === id ? { ...w, registrationOpen: !w.registrationOpen } : w)));
  };

  const toggleWorldInvite = (id: string) => {
    setWorlds((prev) => prev.map((w) => (w.id === id ? { ...w, inviteOnly: !w.inviteOnly } : w)));
  };

  const handleCreateInvite = () => {
    if (!newCode.trim()) { toast.error('Code is required'); return; }
    const inv: InviteCode = {
      id: `inv-${Date.now()}`,
      code: newCode,
      createdBy: 'sebadavinch',
      createdAt: new Date().toISOString(),
      expiresAt: newExpiry || null,
      maxUses: newMaxUses,
      uses: 0,
      isActive: true,
      note: newNote,
      worldRestriction: newWorldRestriction === 'any' ? null : newWorldRestriction,
    };
    setInvites((prev) => [inv, ...prev]);
    setShowCreateInvite(false);
    setNewCode(generateCode());
    setNewMaxUses(50);
    setNewExpiry('');
    setNewNote('');
    setNewWorldRestriction('any');
    toast.success('Invite code created');
  };

  const toggleInvite = (id: string) => {
    setInvites((prev) => prev.map((i) => (i.id === id ? { ...i, isActive: !i.isActive } : i)));
  };

  const deleteInvite = (id: string) => {
    setInvites((prev) => prev.filter((i) => i.id !== id));
    toast.success('Invite deleted');
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success('Code copied to clipboard');
  };

  const totalInviteUses = invites.reduce((s, i) => s + i.uses, 0);
  const activeInvites = invites.filter((i) => i.isActive).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white">Registration Management</h2>
        <p className="text-sm text-gray-500 mt-1">
          Control who can register, manage invite codes, and configure world-specific access.
        </p>
      </div>

      {/* Global Settings */}
      <Card className="bg-[#0c1018]/80 border-[#1a1f2e] p-6">
        <div className="flex items-center gap-2 mb-5">
          <Settings className="w-5 h-5 text-cyan-400" />
          <h3 className="text-white font-bold">Global Settings</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Global Registration */}
          <div className={`p-4 rounded-xl border transition-all ${globalRegistration ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-red-500/5 border-red-500/20'}`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <UserPlus className={`w-4 h-4 ${globalRegistration ? 'text-emerald-400' : 'text-red-400'}`} />
                <span className="text-sm text-white font-medium">Registration</span>
              </div>
              <button onClick={() => setGlobalRegistration(!globalRegistration)}>
                {globalRegistration ? <ToggleRight className="w-7 h-7 text-emerald-400" /> : <ToggleLeft className="w-7 h-7 text-red-400" />}
              </button>
            </div>
            <p className="text-[11px] text-gray-600">
              {globalRegistration ? 'New accounts can be created' : 'All registration is disabled'}
            </p>
          </div>

          {/* Invite Only */}
          <div className={`p-4 rounded-xl border transition-all ${globalInviteOnly ? 'bg-amber-500/5 border-amber-500/20' : 'bg-[#0a0d14] border-[#1e2538]'}`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Key className={`w-4 h-4 ${globalInviteOnly ? 'text-amber-400' : 'text-gray-600'}`} />
                <span className="text-sm text-white font-medium">Invite Only</span>
              </div>
              <button onClick={() => setGlobalInviteOnly(!globalInviteOnly)}>
                {globalInviteOnly ? <ToggleRight className="w-7 h-7 text-amber-400" /> : <ToggleLeft className="w-7 h-7 text-gray-700" />}
              </button>
            </div>
            <p className="text-[11px] text-gray-600">
              {globalInviteOnly ? 'Invite code required to register' : 'Open registration (no invite needed)'}
            </p>
          </div>

          {/* Require Discord */}
          <div className={`p-4 rounded-xl border transition-all ${requireDiscord ? 'bg-indigo-500/5 border-indigo-500/20' : 'bg-[#0a0d14] border-[#1e2538]'}`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <DiscordIcon className={`w-4 h-4 ${requireDiscord ? 'text-[#5865F2]' : 'text-gray-600'}`} />
                <span className="text-sm text-white font-medium">Require Discord</span>
              </div>
              <button onClick={() => setRequireDiscord(!requireDiscord)}>
                {requireDiscord ? <ToggleRight className="w-7 h-7 text-[#5865F2]" /> : <ToggleLeft className="w-7 h-7 text-gray-700" />}
              </button>
            </div>
            <p className="text-[11px] text-gray-600">
              {requireDiscord ? 'Discord account required for registration' : 'Discord is optional'}
            </p>
          </div>
        </div>

        {/* CBT Info Banner */}
        {globalInviteOnly && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className="mt-4"
          >
            <div className="bg-amber-500/5 border border-amber-500/15 rounded-xl p-4 flex items-start gap-3">
              <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-amber-400 text-xs font-semibold mb-0.5">Closed Beta Mode Active</div>
                <p className="text-[11px] text-gray-500 leading-relaxed">
                  Only players with a valid invite code can create accounts. Distribute codes through Discord or directly.
                  Each code tracks usage and can be limited to specific worlds.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </Card>

      {/* World Registration */}
      <Card className="bg-[#0c1018]/80 border-[#1a1f2e] p-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-blue-400" />
            <h3 className="text-white font-bold">World Registration</h3>
          </div>
          <Badge className="bg-[#141927] text-gray-500 border-[#1e2538] border text-xs">
            {worlds.filter((w) => w.registrationOpen).length}/{worlds.length} open
          </Badge>
        </div>

        <div className="space-y-3">
          {worlds.map((world) => (
            <div
              key={world.id}
              className={`p-4 rounded-xl border transition-all ${
                world.registrationOpen
                  ? 'bg-[#0a0d14] border-[#1e2538]'
                  : 'bg-[#0a0d14] border-[#141927] opacity-60'
              }`}
            >
              <div className="flex items-center gap-4 flex-wrap">
                {/* Name + Region */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-white font-medium text-sm">{world.name}</span>
                    <Badge className="bg-[#141927] text-gray-500 border-[#1e2538] border text-[9px]">
                      {world.region}
                    </Badge>
                  </div>
                  <div className="text-xs text-gray-600">
                    {world.currentPlayers}/{world.maxPlayers} players
                    {world.currentPlayers >= world.maxPlayers && (
                      <span className="text-red-400 ml-2">FULL</span>
                    )}
                  </div>
                </div>

                {/* Player bar */}
                <div className="w-24 h-1.5 bg-[#141927] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      world.currentPlayers / world.maxPlayers > 0.9
                        ? 'bg-red-500'
                        : world.currentPlayers / world.maxPlayers > 0.7
                        ? 'bg-amber-500'
                        : 'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.min(100, (world.currentPlayers / world.maxPlayers) * 100)}%` }}
                  />
                </div>

                {/* Invite Only toggle */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleWorldInvite(world.id)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[10px] transition-all ${
                      world.inviteOnly
                        ? 'bg-amber-500/10 border-amber-500/25 text-amber-400'
                        : 'border-[#1e2538] text-gray-600 hover:text-gray-400'
                    }`}
                    disabled={!world.registrationOpen}
                  >
                    <Key className="w-3 h-3" />
                    Invite
                  </button>
                </div>

                {/* Open/Close toggle */}
                <button onClick={() => toggleWorldReg(world.id)}>
                  {world.registrationOpen ? (
                    <ToggleRight className="w-7 h-7 text-emerald-400" />
                  ) : (
                    <ToggleLeft className="w-7 h-7 text-gray-700" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Invite Codes */}
      <Card className="bg-[#0c1018]/80 border-[#1a1f2e] p-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Key className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="text-white font-bold">Invite Codes</h3>
              <p className="text-xs text-gray-600">{activeInvites} active · {totalInviteUses} total uses</p>
            </div>
          </div>
          <Button
            onClick={() => setShowCreateInvite(true)}
            size="sm"
            className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            New Code
          </Button>
        </div>

        <div className="space-y-2">
          {invites.map((inv) => {
            const isExpired = inv.expiresAt && new Date(inv.expiresAt) < new Date();
            const isFull = inv.uses >= inv.maxUses;
            const isDisabled = !inv.isActive || isExpired || isFull;

            return (
              <div
                key={inv.id}
                className={`p-4 rounded-xl border transition-all ${
                  isDisabled
                    ? 'bg-[#0a0d14] border-[#141927] opacity-50'
                    : 'bg-[#0a0d14] border-[#1e2538]'
                }`}
              >
                <div className="flex items-center gap-4 flex-wrap">
                  {/* Code */}
                  <div className="flex items-center gap-2">
                    <code className="bg-[#141927] px-3 py-1.5 rounded-lg text-sm font-mono text-amber-400 border border-[#1e2538]">
                      {inv.code}
                    </code>
                    <button
                      onClick={() => copyCode(inv.code)}
                      className="p-1.5 rounded-lg text-gray-600 hover:text-white hover:bg-white/5 transition-all"
                      title="Copy"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Usage bar */}
                  <div className="flex items-center gap-2 flex-1 min-w-[120px]">
                    <div className="flex-1 h-1.5 bg-[#141927] rounded-full overflow-hidden max-w-[100px]">
                      <div
                        className={`h-full rounded-full ${isFull ? 'bg-red-500' : 'bg-amber-500'}`}
                        style={{ width: `${Math.min(100, (inv.uses / inv.maxUses) * 100)}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-gray-500 shrink-0">{inv.uses}/{inv.maxUses}</span>
                  </div>

                  {/* Badges */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {inv.worldRestriction && (
                      <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20 border text-[9px] gap-0.5">
                        <Globe className="w-2.5 h-2.5" />
                        {worlds.find((w) => w.id === inv.worldRestriction)?.name.split(' ')[0] || inv.worldRestriction}
                      </Badge>
                    )}
                    {isExpired && (
                      <Badge className="bg-red-500/10 text-red-400 border-red-500/20 border text-[9px]">Expired</Badge>
                    )}
                    {isFull && (
                      <Badge className="bg-gray-500/10 text-gray-400 border-gray-500/20 border text-[9px]">Full</Badge>
                    )}
                  </div>

                  {/* Meta */}
                  <div className="text-[10px] text-gray-600 hidden md:block">
                    {inv.note && <span className="mr-2">{inv.note}</span>}
                    <span>by {inv.createdBy}</span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => toggleInvite(inv.id)}
                      className="p-1.5 rounded-lg text-gray-600 hover:text-amber-400 hover:bg-amber-500/10 transition-all"
                    >
                      {inv.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      onClick={() => deleteInvite(inv.id)}
                      className="p-1.5 rounded-lg text-gray-600 hover:text-red-400 hover:bg-red-500/10 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Create Invite Dialog */}
      <AnimatePresence>
        {showCreateInvite && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowCreateInvite(false)}
          >
            <motion.div
              className="w-full max-w-md bg-[#0f1420] border border-[#1e2538] rounded-2xl shadow-2xl overflow-hidden"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-5 border-b border-[#1a1f2e] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center">
                    <Key className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h2 className="text-white font-semibold">Create Invite Code</h2>
                    <p className="text-xs text-gray-500">Generate a new registration invite</p>
                  </div>
                </div>
                <button onClick={() => setShowCreateInvite(false)} className="text-gray-500 hover:text-white p-1.5 rounded-lg hover:bg-white/5">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <label className="text-xs text-gray-400 mb-1.5 flex items-center justify-between">
                    <span>Invite Code</span>
                    <button onClick={() => setNewCode(generateCode())} className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1">
                      <RefreshCw className="w-3 h-3" /> Generate
                    </button>
                  </label>
                  <Input value={newCode} onChange={(e) => setNewCode(e.target.value.toUpperCase())} className="bg-[#0a0d14] border-[#1e2538] text-amber-400 font-mono" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-gray-400 mb-1.5 block">Max Uses</label>
                    <Input type="number" value={newMaxUses} onChange={(e) => setNewMaxUses(Number(e.target.value))} className="bg-[#0a0d14] border-[#1e2538] text-white" />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 mb-1.5 block">Expires</label>
                    <Input type="date" value={newExpiry} onChange={(e) => setNewExpiry(e.target.value)} className="bg-[#0a0d14] border-[#1e2538] text-white" />
                  </div>
                </div>

                <div>
                  <label className="text-xs text-gray-400 mb-1.5 block">World Restriction</label>
                  <select
                    value={newWorldRestriction}
                    onChange={(e) => setNewWorldRestriction(e.target.value)}
                    className="w-full bg-[#0a0d14] border border-[#1e2538] text-gray-300 text-sm rounded-lg px-3 py-2 outline-none"
                  >
                    <option value="any">Any world</option>
                    {worlds.map((w) => (
                      <option key={w.id} value={w.id}>{w.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs text-gray-400 mb-1.5 block">Note</label>
                  <Input value={newNote} onChange={(e) => setNewNote(e.target.value)} placeholder="e.g. Discord giveaway batch" className="bg-[#0a0d14] border-[#1e2538] text-white" />
                </div>
              </div>

              <div className="p-5 border-t border-[#1a1f2e] flex items-center justify-end gap-3">
                <Button variant="ghost" size="sm" onClick={() => setShowCreateInvite(false)} className="text-gray-400">Cancel</Button>
                <Button size="sm" onClick={handleCreateInvite} className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white gap-1.5">
                  <Key className="w-3.5 h-3.5" />
                  Create Code
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
