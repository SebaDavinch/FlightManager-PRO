import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import {
  Settings, Bot, Bell, Shield, ChevronDown, ChevronRight, Hash,
  Plus, Check, X, Eye, EyeOff, RefreshCw, ExternalLink, Users,
  Crown, Megaphone, Trophy, Handshake, Globe, AlertTriangle, Fuel
} from 'lucide-react';
import { toast } from 'sonner';
import { Alliance } from '../data/gameData';

// Discord channel/role types
interface DiscordChannel {
  id: string;
  name: string;
  type: 'text' | 'voice' | 'category';
}

interface DiscordRole {
  id: string;
  name: string;
  color: string;
}

interface DiscordConfig {
  connected: boolean;
  serverId: string;
  serverName: string;
  botInviteUrl: string;
  channels: {
    leaderboard: string | null;
    roster: string | null;
    announcements: string | null;
    logs: string | null;
  };
  roles: {
    leader: string | null;
    officer: string | null;
    member: string | null;
  };
  autoCreate: boolean;
}

interface NotificationPrefs {
  codeshareEnabled: boolean;
  memberJoined: boolean;
  memberLeft: boolean;
  leadershipTransfer: boolean;
  facilityBuilt: boolean;
  fuelLow: boolean;
  allianceAnnouncement: boolean;
}

interface AllianceSettingsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  alliance: Alliance;
  isLeader: boolean;
}

// Mock Discord data
const mockDiscordChannels: DiscordChannel[] = [
  { id: '1', name: 'general', type: 'text' },
  { id: '2', name: 'alliance-chat', type: 'text' },
  { id: '3', name: 'announcements', type: 'text' },
  { id: '4', name: 'leaderboard', type: 'text' },
  { id: '5', name: 'alliance-roster', type: 'text' },
  { id: '6', name: 'logs', type: 'text' },
  { id: '7', name: 'Alliance HQ', type: 'category' },
  { id: '8', name: 'voice-lobby', type: 'voice' },
];

const mockDiscordRoles: DiscordRole[] = [
  { id: '1', name: 'Alliance Leader', color: '#FFD700' },
  { id: '2', name: 'Alliance Officer', color: '#3B82F6' },
  { id: '3', name: 'Alliance Member', color: '#10B981' },
  { id: '4', name: 'Everyone', color: '#6B7280' },
];

// Embed Preview Component
function EmbedPreview({ type, alliance, collapsed, onToggle }: { type: 'leaderboard' | 'roster'; alliance: Alliance; collapsed: boolean; onToggle: () => void }) {
  const color = type === 'leaderboard' ? '#FFD700' : alliance.color;

  return (
    <div className="mt-3">
      <button onClick={onToggle} className="flex items-center gap-2 text-[11px] text-gray-500 hover:text-gray-300 mb-2 transition-colors">
        {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        <Eye className="w-3 h-3" />
        Embed Preview
      </button>
      {!collapsed && (
        <div className="rounded-lg overflow-hidden bg-[#2f3136] border-l-4 p-4" style={{ borderLeftColor: color }}>
          {type === 'leaderboard' ? (
            <>
              <div className="flex items-center gap-2 mb-2">
                <Trophy className="w-4 h-4 text-yellow-400" />
                <span className="text-white text-sm font-bold">Alliance Leaderboard</span>
              </div>
              <div className="space-y-1.5">
                {[
                  { rank: 1, name: 'Star Alliance', score: '156,420', emoji: '🥇' },
                  { rank: 2, name: 'Oneworld', score: '148,230', emoji: '🥈' },
                  { rank: 3, name: 'SkyTeam', score: '142,890', emoji: '🥉' },
                  { rank: 4, name: alliance.name, score: '89,120', emoji: '4.' },
                ].map(r => (
                  <div key={r.rank} className={`flex items-center justify-between text-[11px] px-2 py-1 rounded ${r.name === alliance.name ? 'bg-white/5' : ''}`}>
                    <span className="text-gray-300"><span className="mr-2">{r.emoji}</span>{r.name}</span>
                    <span className="text-gray-500 font-mono">{r.score} pts</span>
                  </div>
                ))}
              </div>
              <div className="mt-2 pt-2 border-t border-white/5 text-[10px] text-gray-500">
                Updated every 30 minutes | Flight Manager: PRO
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded flex items-center justify-center text-sm" style={{ backgroundColor: `${color}20` }}>
                  {alliance.logo}
                </div>
                <div>
                  <span className="text-white text-sm font-bold">{alliance.name}</span>
                  <span className="text-gray-500 text-[10px] ml-2">[{alliance.tag}]</span>
                </div>
              </div>
              <div className="text-[11px] text-gray-400 mb-2">{alliance.description}</div>
              <div className="space-y-1 mb-2">
                <div className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">Members ({alliance.members.length})</div>
                {alliance.members.slice(0, 3).map(m => (
                  <div key={m.airlineIata} className="flex items-center gap-2 text-[11px]">
                    <span className="text-gray-500">{m.role === 'leader' || m.role === 'founder' ? '👑' : '✈️'}</span>
                    <span className="text-white">{m.airlineName}</span>
                    <span className="text-gray-600 font-mono">{m.airlineIata}</span>
                    {m.ownerName && <span className="text-gray-500">({m.ownerName})</span>}
                  </div>
                ))}
                {alliance.members.length > 3 && (
                  <div className="text-[10px] text-gray-500">+{alliance.members.length - 3} more</div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-white/5">
                <div className="text-[10px]"><span className="text-gray-500">Members:</span> <span className="text-cyan-400">{alliance.members.length}</span></div>
                <div className="text-[10px]"><span className="text-gray-500">Founded:</span> <span className="text-gray-300">{alliance.founded}</span></div>
                <div className="text-[10px]"><span className="text-gray-500">HQ:</span> <span className="text-gray-300">{alliance.headquarters}</span></div>
                <div className="text-[10px]"><span className="text-gray-500">Type:</span> <span className="text-gray-300">{alliance.type}</span></div>
              </div>
              <div className="mt-2 pt-2 border-t border-white/5 text-[10px] text-gray-500">
                Live sync from Flight Manager: PRO
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export function AllianceSettingsModal({ open, onOpenChange, alliance, isLeader }: AllianceSettingsModalProps) {
  const [discordConfig, setDiscordConfig] = useState<DiscordConfig>(() => {
    const saved = localStorage.getItem(`discord_config_${alliance.id}`);
    if (saved) try { return JSON.parse(saved); } catch { /* ignore */ }
    return {
      connected: false,
      serverId: '',
      serverName: '',
      botInviteUrl: 'https://discord.com/api/oauth2/authorize?client_id=FM_BOT_ID&permissions=268437504&scope=bot%20applications.commands',
      channels: { leaderboard: null, roster: null, announcements: null, logs: null },
      roles: { leader: null, officer: null, member: null },
      autoCreate: false,
    };
  });

  const [notifPrefs, setNotifPrefs] = useState<NotificationPrefs>(() => {
    const saved = localStorage.getItem(`alliance_notifs_${alliance.id}`);
    if (saved) try { return JSON.parse(saved); } catch { /* ignore */ }
    return {
      codeshareEnabled: true,
      memberJoined: true,
      memberLeft: true,
      leadershipTransfer: true,
      facilityBuilt: false,
      fuelLow: true,
      allianceAnnouncement: true,
    };
  });

  const [collapsedPreviews, setCollapsedPreviews] = useState<Record<string, boolean>>({});
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    channels: true, roles: true, notifications: true,
  });

  const availableChannels = mockDiscordChannels.filter(c => c.type === 'text');
  const availableRoles = mockDiscordRoles;

  const saveDiscordConfig = (updated: DiscordConfig) => {
    setDiscordConfig(updated);
    localStorage.setItem(`discord_config_${alliance.id}`, JSON.stringify(updated));
  };

  const saveNotifPrefs = (updated: NotificationPrefs) => {
    setNotifPrefs(updated);
    localStorage.setItem(`alliance_notifs_${alliance.id}`, JSON.stringify(updated));
  };

  const handleConnectBot = () => {
    saveDiscordConfig({ ...discordConfig, connected: true, serverName: 'My Discord Server', serverId: 'mock-server-123' });
    toast.success('Discord bot connected!', { description: 'Bot has joined your server' });
  };

  const handleDisconnect = () => {
    saveDiscordConfig({ ...discordConfig, connected: false, serverName: '', serverId: '', channels: { leaderboard: null, roster: null, announcements: null, logs: null }, roles: { leader: null, officer: null, member: null } });
    toast.success('Discord bot disconnected');
  };

  const handleAutoCreate = async (type: 'channels' | 'roles') => {
    if (type === 'channels') {
      saveDiscordConfig({
        ...discordConfig,
        channels: {
          leaderboard: '4',
          roster: '5',
          announcements: '3',
          logs: '6',
        },
      });
      toast.success('Channels auto-configured!');
    } else {
      saveDiscordConfig({
        ...discordConfig,
        roles: { leader: '1', officer: '2', member: '3' },
      });
      toast.success('Roles auto-configured!');
    }
  };

  const toggleSection = (key: string) => setExpandedSections(p => ({ ...p, [key]: !p[key] }));
  const togglePreview = (key: string) => setCollapsedPreviews(p => ({ ...p, [key]: !p[key] }));

  const ChannelSelect = ({ value, onChange, label }: { value: string | null; onChange: (v: string | null) => void; label: string }) => (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-1.5 min-w-[120px]">
        <Hash className="w-3 h-3 text-gray-500" />
        <span className="text-xs text-gray-400">{label}</span>
      </div>
      <select
        value={value || ''}
        onChange={e => onChange(e.target.value || null)}
        className="flex-1 bg-[#0c1018] border border-[#1e2538] rounded-lg px-3 py-1.5 text-xs text-white focus:border-cyan-500 focus:outline-none"
      >
        <option value="">Not set</option>
        {availableChannels.map(c => (
          <option key={c.id} value={c.id}>#{c.name}</option>
        ))}
      </select>
    </div>
  );

  const RoleSelect = ({ value, onChange, label }: { value: string | null; onChange: (v: string | null) => void; label: string }) => (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-1.5 min-w-[120px]">
        <Shield className="w-3 h-3 text-gray-500" />
        <span className="text-xs text-gray-400">{label}</span>
      </div>
      <select
        value={value || ''}
        onChange={e => onChange(e.target.value || null)}
        className="flex-1 bg-[#0c1018] border border-[#1e2538] rounded-lg px-3 py-1.5 text-xs text-white focus:border-cyan-500 focus:outline-none"
      >
        <option value="">Not set</option>
        {availableRoles.map(r => (
          <option key={r.id} value={r.id}>@{r.name}</option>
        ))}
      </select>
    </div>
  );

  const NotifToggle = ({ label, icon, checked, onChange, description }: { label: string; icon: React.ReactNode; checked: boolean; onChange: (v: boolean) => void; description?: string }) => (
    <div className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-white/[0.02] transition-colors">
      <div className="flex items-center gap-3">
        <div className="w-7 h-7 rounded-lg bg-[#0c1018] border border-[#1e2538] flex items-center justify-center text-gray-400">{icon}</div>
        <div>
          <span className="text-xs text-white">{label}</span>
          {description && <p className="text-[10px] text-gray-600">{description}</p>}
        </div>
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`relative w-9 h-5 rounded-full transition-colors ${checked ? 'bg-cyan-600' : 'bg-[#1e2538]'}`}
      >
        <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${checked ? 'translate-x-4.5 left-0.5' : 'left-0.5'}`}
          style={{ transform: checked ? 'translateX(16px)' : 'translateX(0)' }}
        />
      </button>
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-[#0f1420] border-[#1a1f2e] text-white max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-white">
            <Settings className="w-5 h-5 text-gray-400" />
            Alliance Settings
          </DialogTitle>
          <DialogDescription className="text-gray-500">
            Configure {alliance.name} settings, Discord integration, and notifications
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="discord" className="w-full mt-2">
          <TabsList className="bg-[#0c1018] border border-[#1a1f2e] p-1 rounded-xl w-full">
            <TabsTrigger value="discord" className="rounded-lg text-xs data-[state=active]:bg-white/5 flex-1 gap-1.5">
              <Bot className="w-3 h-3" />
              Discord
            </TabsTrigger>
            <TabsTrigger value="notifications" className="rounded-lg text-xs data-[state=active]:bg-white/5 flex-1 gap-1.5">
              <Bell className="w-3 h-3" />
              Notifications
            </TabsTrigger>
            <TabsTrigger value="general" className="rounded-lg text-xs data-[state=active]:bg-white/5 flex-1 gap-1.5">
              <Settings className="w-3 h-3" />
              General
            </TabsTrigger>
          </TabsList>

          {/* DISCORD TAB */}
          <TabsContent value="discord" className="space-y-4 mt-4">
            {/* Connection Status */}
            <Card className={`p-4 border ${discordConfig.connected ? 'bg-[#5865F2]/5 border-[#5865F2]/30' : 'bg-[#0c1018] border-[#1e2538]'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${discordConfig.connected ? 'bg-[#5865F2]/20' : 'bg-[#1e2538]'}`}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill={discordConfig.connected ? '#5865F2' : '#6B7280'}>
                      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z" />
                    </svg>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">Discord Bot</span>
                      <Badge className={`text-[9px] ${discordConfig.connected ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-gray-500/20 text-gray-400 border-gray-500/30'} border`}>
                        {discordConfig.connected ? 'Connected' : 'Not Connected'}
                      </Badge>
                    </div>
                    {discordConfig.connected ? (
                      <p className="text-[11px] text-gray-500">Server: {discordConfig.serverName}</p>
                    ) : (
                      <p className="text-[11px] text-gray-500">Integrate FM:PRO bot to sync alliance data to your Discord</p>
                    )}
                  </div>
                </div>
                {discordConfig.connected ? (
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" className="text-xs h-8 border-[#1e2538] text-gray-400 gap-1.5" onClick={() => toast.info('Syncing...')}>
                      <RefreshCw className="w-3 h-3" /> Sync
                    </Button>
                    <Button size="sm" variant="outline" className="text-xs h-8 border-red-500/30 text-red-400 hover:bg-red-500/10" onClick={handleDisconnect}>
                      Disconnect
                    </Button>
                  </div>
                ) : (
                  <Button size="sm" className="bg-[#5865F2] hover:bg-[#4752C4] text-white gap-1.5 text-xs h-8" onClick={handleConnectBot}>
                    <ExternalLink className="w-3 h-3" /> Add Bot
                  </Button>
                )}
              </div>
            </Card>

            {discordConfig.connected && (
              <>
                {/* Channel Configuration */}
                <Card className="bg-[#0c1018] border-[#1e2538] overflow-hidden">
                  <button onClick={() => toggleSection('channels')} className="w-full px-4 py-3 flex items-center justify-between hover:bg-white/[0.02] transition-colors">
                    <div className="flex items-center gap-2">
                      <Hash className="w-4 h-4 text-gray-500" />
                      <span className="text-sm font-bold text-white">Channel Configuration</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline" className="text-[10px] h-6 px-2 border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10"
                        onClick={(e) => { e.stopPropagation(); handleAutoCreate('channels'); }}>
                        <Plus className="w-3 h-3 mr-1" /> Auto-setup
                      </Button>
                      <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${expandedSections.channels ? 'rotate-180' : ''}`} />
                    </div>
                  </button>
                  {expandedSections.channels && (
                    <div className="px-4 pb-4 space-y-3 border-t border-[#1a1f2e] pt-3">
                      <ChannelSelect label="Leaderboard" value={discordConfig.channels.leaderboard}
                        onChange={v => saveDiscordConfig({ ...discordConfig, channels: { ...discordConfig.channels, leaderboard: v } })} />
                      <EmbedPreview type="leaderboard" alliance={alliance} collapsed={!!collapsedPreviews['leaderboard']} onToggle={() => togglePreview('leaderboard')} />

                      <div className="border-t border-[#1a1f2e] pt-3" />
                      <ChannelSelect label="Alliance Roster" value={discordConfig.channels.roster}
                        onChange={v => saveDiscordConfig({ ...discordConfig, channels: { ...discordConfig.channels, roster: v } })} />
                      <EmbedPreview type="roster" alliance={alliance} collapsed={!!collapsedPreviews['roster']} onToggle={() => togglePreview('roster')} />

                      <div className="border-t border-[#1a1f2e] pt-3" />
                      <ChannelSelect label="Announcements" value={discordConfig.channels.announcements}
                        onChange={v => saveDiscordConfig({ ...discordConfig, channels: { ...discordConfig.channels, announcements: v } })} />
                      <ChannelSelect label="Activity Logs" value={discordConfig.channels.logs}
                        onChange={v => saveDiscordConfig({ ...discordConfig, channels: { ...discordConfig.channels, logs: v } })} />

                      <div className="mt-3 p-2 rounded-lg bg-cyan-500/5 border border-cyan-500/10 text-[10px] text-gray-500">
                        Don't see your channel? Use <span className="text-cyan-400">"Auto-setup"</span> to let the bot create and configure channels automatically.
                      </div>
                    </div>
                  )}
                </Card>

                {/* Role Configuration */}
                <Card className="bg-[#0c1018] border-[#1e2538] overflow-hidden">
                  <button onClick={() => toggleSection('roles')} className="w-full px-4 py-3 flex items-center justify-between hover:bg-white/[0.02] transition-colors">
                    <div className="flex items-center gap-2">
                      <Shield className="w-4 h-4 text-gray-500" />
                      <span className="text-sm font-bold text-white">Role Mapping</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline" className="text-[10px] h-6 px-2 border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10"
                        onClick={(e) => { e.stopPropagation(); handleAutoCreate('roles'); }}>
                        <Plus className="w-3 h-3 mr-1" /> Auto-setup
                      </Button>
                      <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${expandedSections.roles ? 'rotate-180' : ''}`} />
                    </div>
                  </button>
                  {expandedSections.roles && (
                    <div className="px-4 pb-4 space-y-3 border-t border-[#1a1f2e] pt-3">
                      <RoleSelect label="Leader Role" value={discordConfig.roles.leader}
                        onChange={v => saveDiscordConfig({ ...discordConfig, roles: { ...discordConfig.roles, leader: v } })} />
                      <RoleSelect label="Officer Role" value={discordConfig.roles.officer}
                        onChange={v => saveDiscordConfig({ ...discordConfig, roles: { ...discordConfig.roles, officer: v } })} />
                      <RoleSelect label="Member Role" value={discordConfig.roles.member}
                        onChange={v => saveDiscordConfig({ ...discordConfig, roles: { ...discordConfig.roles, member: v } })} />
                      <div className="mt-3 p-2 rounded-lg bg-amber-500/5 border border-amber-500/10 text-[10px] text-gray-500">
                        Roles are synced automatically when members join or change rank in-game.
                      </div>
                    </div>
                  )}
                </Card>
              </>
            )}

            {!discordConfig.connected && (
              <Card className="bg-[#0c1018] border-[#1e2538] p-6 text-center">
                <Bot className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                <h3 className="text-sm font-bold text-white mb-1">Connect Your Discord Server</h3>
                <p className="text-[11px] text-gray-500 max-w-sm mx-auto mb-4">
                  Add the Flight Manager: PRO bot to your Discord server to sync alliance leaderboards, roster embeds, and activity logs in real-time.
                </p>
                <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto text-left mb-4">
                  {[
                    { icon: <Trophy className="w-3 h-3" />, label: 'Live leaderboard embeds' },
                    { icon: <Users className="w-3 h-3" />, label: 'Roster with staff & owners' },
                    { icon: <Megaphone className="w-3 h-3" />, label: 'Announcement broadcasts' },
                    { icon: <Globe className="w-3 h-3" />, label: 'Activity log feed' },
                  ].map(f => (
                    <div key={f.label} className="flex items-center gap-2 text-[10px] text-gray-400">
                      <span className="text-cyan-400">{f.icon}</span>
                      {f.label}
                    </div>
                  ))}
                </div>
                <Button className="bg-[#5865F2] hover:bg-[#4752C4] text-white gap-2" onClick={handleConnectBot}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z" />
                  </svg>
                  Add FM:PRO Bot to Discord
                </Button>
              </Card>
            )}
          </TabsContent>

          {/* NOTIFICATIONS TAB */}
          <TabsContent value="notifications" className="space-y-4 mt-4">
            <Card className="bg-[#0c1018] border-[#1e2538] overflow-hidden">
              <div className="px-4 py-3 border-b border-[#1a1f2e]">
                <span className="text-sm font-bold text-white">Alliance Notifications</span>
                <p className="text-[10px] text-gray-500">Choose which alliance events trigger notifications in your bell</p>
              </div>
              <div className="p-2 space-y-1">
                <NotifToggle
                  label="Codeshare Enabled/Disabled"
                  icon={<Handshake className="w-3.5 h-3.5" />}
                  checked={notifPrefs.codeshareEnabled}
                  onChange={v => saveNotifPrefs({ ...notifPrefs, codeshareEnabled: v })}
                  description="When alliance codeshare is toggled on or off"
                />
                <NotifToggle
                  label="Member Joined"
                  icon={<Users className="w-3.5 h-3.5" />}
                  checked={notifPrefs.memberJoined}
                  onChange={v => saveNotifPrefs({ ...notifPrefs, memberJoined: v })}
                  description="When a new airline joins the alliance"
                />
                <NotifToggle
                  label="Member Left"
                  icon={<X className="w-3.5 h-3.5" />}
                  checked={notifPrefs.memberLeft}
                  onChange={v => saveNotifPrefs({ ...notifPrefs, memberLeft: v })}
                  description="When a member leaves the alliance"
                />
                <NotifToggle
                  label="Leadership Transfer"
                  icon={<Crown className="w-3.5 h-3.5" />}
                  checked={notifPrefs.leadershipTransfer}
                  onChange={v => saveNotifPrefs({ ...notifPrefs, leadershipTransfer: v })}
                  description="When alliance leadership changes"
                />
                <NotifToggle
                  label="Alliance Announcements"
                  icon={<Megaphone className="w-3.5 h-3.5" />}
                  checked={notifPrefs.allianceAnnouncement}
                  onChange={v => saveNotifPrefs({ ...notifPrefs, allianceAnnouncement: v })}
                  description="Official broadcasts from alliance leaders"
                />
                <NotifToggle
                  label="Fuel Tank Low"
                  icon={<Fuel className="w-3.5 h-3.5" />}
                  checked={notifPrefs.fuelLow}
                  onChange={v => saveNotifPrefs({ ...notifPrefs, fuelLow: v })}
                  description="Alert when your fuel reserves drop below 20%"
                />
              </div>
            </Card>
          </TabsContent>

          {/* GENERAL TAB */}
          <TabsContent value="general" className="space-y-4 mt-4">
            <Card className="bg-[#0c1018] border-[#1e2538] p-4">
              <h3 className="text-sm font-bold text-white mb-3">Alliance Info</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-[10px] text-gray-500">Name</Label>
                  <Input value={alliance.name} disabled className="bg-[#111827] border-[#1e2538] text-white mt-1 text-xs h-9" />
                </div>
                <div>
                  <Label className="text-[10px] text-gray-500">Tag</Label>
                  <Input value={`[${alliance.tag}]`} disabled className="bg-[#111827] border-[#1e2538] text-white mt-1 text-xs h-9" />
                </div>
                <div>
                  <Label className="text-[10px] text-gray-500">Founded</Label>
                  <Input value={String(alliance.founded)} disabled className="bg-[#111827] border-[#1e2538] text-white mt-1 text-xs h-9" />
                </div>
                <div>
                  <Label className="text-[10px] text-gray-500">Members</Label>
                  <Input value={`${alliance.members.length} members`} disabled className="bg-[#111827] border-[#1e2538] text-white mt-1 text-xs h-9" />
                </div>
              </div>
            </Card>

            {isLeader && (
              <Card className="bg-red-500/5 border-red-500/20 p-4">
                <h3 className="text-sm font-bold text-red-400 mb-2 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  Danger Zone
                </h3>
                <p className="text-[11px] text-gray-500 mb-3">These actions are irreversible.</p>
                <Button variant="outline" size="sm" className="border-red-500/30 text-red-400 hover:bg-red-500/10 text-xs">
                  Disband Alliance
                </Button>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
