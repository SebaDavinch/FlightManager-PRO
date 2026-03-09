import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Footer } from '../components/Footer';
import { useGame } from '../contexts/GameContext';
import { toast } from 'sonner';
import {
  Home,
  User,
  Mail,
  Settings,
  Bell,
  BellOff,
  Shield,
  Key,
  Globe,
  Save,
  Camera,
  Link2,
  Unlink,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  Smartphone,
  Monitor,
  Gamepad2,
  Newspaper,
  MessageSquare,
  Megaphone,
  Star,
  ToggleLeft,
  ToggleRight,
  ArrowLeft,
  Trash2,
  LogOut,
} from 'lucide-react';
import { DiscordIcon } from '../components/icons/DiscordIcon';
import { TelegramIcon } from '../components/icons/TelegramIcon';
import { GoogleIcon } from '../components/icons/GoogleIcon';
import { getProfile, updateProfile } from '../utils/profileApi';

type SettingsTab = 'profile' | 'notifications' | 'connections' | 'security';

function SettingsToggle({
  label,
  sublabel,
  active,
  onToggle,
}: {
  label: string;
  sublabel?: string;
  active: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center justify-between py-3">
      <div>
        <div className="text-sm text-white">{label}</div>
        {sublabel && <div className="text-xs text-gray-600 mt-0.5">{sublabel}</div>}
      </div>
      <button onClick={onToggle} className="shrink-0">
        {active ? (
          <ToggleRight className="w-7 h-7 text-cyan-400" />
        ) : (
          <ToggleLeft className="w-7 h-7 text-gray-700" />
        )}
      </button>
    </div>
  );
}

export function AccountSettings() {
  const navigate = useNavigate();
  const { isAuthenticated, currentUser } = useGame();

  // Profile state
  const [nickname, setNickname] = useState(currentUser?.nickname || currentUser?.email.split('@')[0] || '');
  const [email] = useState(currentUser?.email || '');
  const [bio, setBio] = useState('');
  const [timezone, setTimezone] = useState('UTC');

  // Notifications state
  const [notifNewsPush, setNotifNewsPush] = useState(true);
  const [notifNewsEmail, setNotifNewsEmail] = useState(false);
  const [notifEventsPush, setNotifEventsPush] = useState(true);
  const [notifEventsEmail, setNotifEventsEmail] = useState(false);
  const [notifMaintenancePush, setNotifMaintenancePush] = useState(true);
  const [notifMaintenanceEmail, setNotifMaintenanceEmail] = useState(true);
  const [notifGameAlerts, setNotifGameAlerts] = useState(true);
  const [notifAllianceMessages, setNotifAllianceMessages] = useState(true);
  const [notifMarketUpdates, setNotifMarketUpdates] = useState(false);
  const [notifDiscordDM, setNotifDiscordDM] = useState(false);
  const [notifTelegramBot, setNotifTelegramBot] = useState(false);
  const [notifLoading, setNotifLoading] = useState(true);
  const [notifSaving, setNotifSaving] = useState(false);

  // Connections state
  const [discordConnected, setDiscordConnected] = useState(true);
  const [googleConnected, setGoogleConnected] = useState(false);
  const [telegramConnected, setTelegramConnected] = useState(false);

  // Active tab
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');

  useEffect(() => {
    let mounted = true;

    const loadProfile = async () => {
      try {
        setNotifLoading(true);
        const response = await getProfile();
        if (!mounted) return;

        const profile = response?.profile || {};
        const notifications = profile.notifications || {};
        const connections = profile.connections || {};

        setNotifNewsPush(Boolean(notifications.newsPush ?? true));
        setNotifNewsEmail(Boolean(notifications.newsEmail ?? false));
        setNotifEventsPush(Boolean(notifications.eventsPush ?? true));
        setNotifEventsEmail(Boolean(notifications.eventsEmail ?? false));
        setNotifMaintenancePush(Boolean(notifications.maintenancePush ?? true));
        setNotifMaintenanceEmail(Boolean(notifications.maintenanceEmail ?? true));
        setNotifGameAlerts(Boolean(notifications.gameAlerts ?? true));
        setNotifAllianceMessages(Boolean(notifications.allianceMessages ?? true));
        setNotifMarketUpdates(Boolean(notifications.marketUpdates ?? false));
        setNotifDiscordDM(Boolean(notifications.discordDM ?? false));
        setNotifTelegramBot(Boolean(notifications.telegramBot ?? false));

        setDiscordConnected(Boolean(connections?.discord?.connected));
        setTelegramConnected(Boolean(connections?.telegram?.connected));
        setGoogleConnected(Boolean(connections?.google?.connected));
      } catch {
        if (!mounted) return;
      } finally {
        if (mounted) setNotifLoading(false);
      }
    };

    void loadProfile();
    return () => {
      mounted = false;
    };
  }, []);

  const handleSaveNotifications = async () => {
    try {
      setNotifSaving(true);
      await updateProfile({
        notifications: {
          newsPush: notifNewsPush,
          newsEmail: notifNewsEmail,
          eventsPush: notifEventsPush,
          eventsEmail: notifEventsEmail,
          maintenancePush: notifMaintenancePush,
          maintenanceEmail: notifMaintenanceEmail,
          gameAlerts: notifGameAlerts,
          allianceMessages: notifAllianceMessages,
          marketUpdates: notifMarketUpdates,
          discordDM: notifDiscordDM,
          telegramBot: notifTelegramBot,
        },
      });
      toast.success('Notification preferences saved');
    } catch {
      toast.error('Failed to save notification preferences');
    } finally {
      setNotifSaving(false);
    }
  };

  if (!isAuthenticated || !currentUser) {
    navigate('/login');
    return null;
  }

  const tabs: { id: SettingsTab; label: string; icon: React.ReactNode }[] = [
    { id: 'profile', label: 'Profile', icon: <User className="w-4 h-4" /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" /> },
    { id: 'connections', label: 'Connections', icon: <Link2 className="w-4 h-4" /> },
    { id: 'security', label: 'Security', icon: <Shield className="w-4 h-4" /> },
  ];

  const handleSaveProfile = () => {
    toast.success('Profile updated successfully');
  };

  return (
    <div className="min-h-screen bg-[#060910] text-white">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-[#060910]/80 backdrop-blur-2xl border-b border-white/5">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/landing')}
              className="text-gray-400 hover:text-white hover:bg-white/5 gap-1.5"
            >
              <Home className="w-4 h-4" />
              <span className="hidden sm:inline">Home</span>
            </Button>
            <div className="h-5 w-px bg-[#1e2538]" />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/account')}
              className="text-gray-400 hover:text-white hover:bg-white/5 gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              Profile
            </Button>
            <div className="h-5 w-px bg-[#1e2538]" />
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-lg flex items-center justify-center">
                <Settings className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="text-sm font-bold text-white leading-tight">Settings</div>
                <div className="text-[10px] text-gray-500">Flight Manager: PRO</div>
              </div>
            </div>
          </div>
          <Badge className="bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 text-xs">
            v0.1 Alpha
          </Badge>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar tabs */}
          <div className="lg:w-56 shrink-0">
            <div className="sticky top-24 space-y-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition-all ${
                    activeTab === tab.id
                      ? 'bg-gradient-to-r from-cyan-600/15 to-blue-600/15 border border-cyan-500/20 text-white'
                      : 'text-gray-400 hover:bg-[#0c1018] hover:text-gray-200'
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.15 }}
            >
              {/* ===== PROFILE TAB ===== */}
              {activeTab === 'profile' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-bold text-white mb-1">Profile Settings</h2>
                    <p className="text-sm text-gray-500">Manage your public profile information.</p>
                  </div>

                  {/* Avatar */}
                  <Card className="bg-[#0c1018]/80 border-[#1a1f2e] p-5">
                    <div className="flex items-center gap-5">
                      <div className="relative">
                        <div className="w-20 h-20 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl flex items-center justify-center">
                          <User className="w-8 h-8 text-white" />
                        </div>
                        <button className="absolute -bottom-1 -right-1 w-7 h-7 bg-[#0c1018] border border-[#1e2538] rounded-lg flex items-center justify-center text-gray-400 hover:text-white transition-colors">
                          <Camera className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div>
                        <div className="text-white font-medium">{nickname}</div>
                        <div className="text-xs text-gray-500 mt-0.5">JPG, PNG or GIF. Max 2MB.</div>
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-[#1e2538] text-gray-400 hover:text-white text-xs mt-2 h-7"
                        >
                          Upload Avatar
                        </Button>
                      </div>
                    </div>
                  </Card>

                  {/* Basic info */}
                  <Card className="bg-[#0c1018]/80 border-[#1a1f2e] p-5 space-y-4">
                    <div>
                      <label className="text-xs text-gray-400 mb-1.5 block">Display Name</label>
                      <Input
                        value={nickname}
                        onChange={(e) => setNickname(e.target.value)}
                        placeholder="Your display name"
                        className="bg-[#0a0d14] border-[#1e2538] text-white"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-gray-400 mb-1.5 block">Email</label>
                      <Input
                        value={email}
                        disabled
                        className="bg-[#0a0d14] border-[#1e2538] text-gray-500"
                      />
                      <p className="text-[10px] text-gray-600 mt-1">
                        Email cannot be changed. Contact support if needed.
                      </p>
                    </div>

                    <div>
                      <label className="text-xs text-gray-400 mb-1.5 block">Bio</label>
                      <textarea
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        rows={3}
                        placeholder="Tell others about yourself..."
                        className="w-full bg-[#0a0d14] border border-[#1e2538] text-white rounded-lg px-3 py-2 text-sm resize-none outline-none focus:border-cyan-500/30 placeholder:text-gray-600"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-gray-400 mb-1.5 block">Timezone</label>
                      <select
                        value={timezone}
                        onChange={(e) => setTimezone(e.target.value)}
                        className="w-full bg-[#0a0d14] border border-[#1e2538] text-gray-300 text-sm rounded-lg px-3 py-2 outline-none max-w-xs"
                      >
                        <option value="UTC">UTC (GMT+0)</option>
                        <option value="US/Eastern">US Eastern (GMT-5)</option>
                        <option value="US/Pacific">US Pacific (GMT-8)</option>
                        <option value="Europe/London">London (GMT+0)</option>
                        <option value="Europe/Moscow">Moscow (GMT+3)</option>
                        <option value="Asia/Tokyo">Tokyo (GMT+9)</option>
                      </select>
                    </div>
                  </Card>

                  <div className="flex justify-end">
                    <Button
                      onClick={handleSaveProfile}
                      className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white gap-1.5"
                    >
                      <Save className="w-4 h-4" />
                      Save Changes
                    </Button>
                  </div>
                </div>
              )}

              {/* ===== NOTIFICATIONS TAB ===== */}
              {activeTab === 'notifications' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-bold text-white mb-1">Notification Preferences</h2>
                    <p className="text-sm text-gray-500">Choose how and what you want to be notified about.</p>
                    <p className="text-xs text-gray-600 mt-1">
                      {notifLoading ? 'Syncing notification settings...' : 'Notification settings synced with your account'}
                    </p>
                  </div>

                  {/* Project News */}
                  <Card className="bg-[#0c1018]/80 border-[#1a1f2e] p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <Newspaper className="w-4 h-4 text-cyan-400" />
                      <h3 className="text-white font-semibold text-sm">Project News</h3>
                    </div>
                    <div className="space-y-1 divide-y divide-[#141927]">
                      <SettingsToggle
                        label="Push notifications"
                        sublabel="Receive in-browser push notifications for news"
                        active={notifNewsPush}
                        onToggle={() => setNotifNewsPush(!notifNewsPush)}
                      />
                      <SettingsToggle
                        label="Email notifications"
                        sublabel="Get important news via email"
                        active={notifNewsEmail}
                        onToggle={() => setNotifNewsEmail(!notifNewsEmail)}
                      />
                    </div>
                  </Card>

                  {/* Events */}
                  <Card className="bg-[#0c1018]/80 border-[#1a1f2e] p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <Star className="w-4 h-4 text-purple-400" />
                      <h3 className="text-white font-semibold text-sm">Events & Challenges</h3>
                    </div>
                    <div className="space-y-1 divide-y divide-[#141927]">
                      <SettingsToggle
                        label="Event notifications"
                        sublabel="New events and challenges"
                        active={notifEventsPush}
                        onToggle={() => setNotifEventsPush(!notifEventsPush)}
                      />
                      <SettingsToggle
                        label="Event email reminders"
                        sublabel="Reminders before events end"
                        active={notifEventsEmail}
                        onToggle={() => setNotifEventsEmail(!notifEventsEmail)}
                      />
                    </div>
                  </Card>

                  {/* Maintenance */}
                  <Card className="bg-[#0c1018]/80 border-[#1a1f2e] p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <AlertTriangle className="w-4 h-4 text-amber-400" />
                      <h3 className="text-white font-semibold text-sm">Maintenance & Downtime</h3>
                    </div>
                    <div className="space-y-1 divide-y divide-[#141927]">
                      <SettingsToggle
                        label="Push notifications"
                        sublabel="Get notified before maintenance starts"
                        active={notifMaintenancePush}
                        onToggle={() => setNotifMaintenancePush(!notifMaintenancePush)}
                      />
                      <SettingsToggle
                        label="Email notifications"
                        sublabel="Receive maintenance schedule by email"
                        active={notifMaintenanceEmail}
                        onToggle={() => setNotifMaintenanceEmail(!notifMaintenanceEmail)}
                      />
                    </div>
                  </Card>

                  {/* Game Notifications */}
                  <Card className="bg-[#0c1018]/80 border-[#1a1f2e] p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <Gamepad2 className="w-4 h-4 text-emerald-400" />
                      <h3 className="text-white font-semibold text-sm">In-Game Notifications</h3>
                    </div>
                    <div className="space-y-1 divide-y divide-[#141927]">
                      <SettingsToggle
                        label="Game alerts"
                        sublabel="Important in-game alerts (route issues, aircraft problems)"
                        active={notifGameAlerts}
                        onToggle={() => setNotifGameAlerts(!notifGameAlerts)}
                      />
                      <SettingsToggle
                        label="Alliance messages"
                        sublabel="Messages from your alliance members"
                        active={notifAllianceMessages}
                        onToggle={() => setNotifAllianceMessages(!notifAllianceMessages)}
                      />
                      <SettingsToggle
                        label="Market updates"
                        sublabel="Fuel price changes and market events"
                        active={notifMarketUpdates}
                        onToggle={() => setNotifMarketUpdates(!notifMarketUpdates)}
                      />
                    </div>
                  </Card>

                  {/* External Notifications */}
                  <Card className="bg-[#0c1018]/80 border-[#1a1f2e] p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <MessageSquare className="w-4 h-4 text-indigo-400" />
                      <h3 className="text-white font-semibold text-sm">External Channels</h3>
                    </div>
                    <div className="space-y-1 divide-y divide-[#141927]">
                      <SettingsToggle
                        label="Discord DM notifications"
                        sublabel="Receive notifications via Discord bot DMs"
                        active={notifDiscordDM}
                        onToggle={() => {
                          if (!discordConnected) {
                            toast.error('Connect Discord first');
                            return;
                          }
                          setNotifDiscordDM(!notifDiscordDM);
                        }}
                      />
                      <SettingsToggle
                        label="Telegram bot notifications"
                        sublabel="Receive notifications via Telegram bot"
                        active={notifTelegramBot}
                        onToggle={() => {
                          if (!telegramConnected) {
                            toast.error('Connect Telegram first');
                            return;
                          }
                          setNotifTelegramBot(!notifTelegramBot);
                        }}
                      />
                    </div>
                  </Card>

                  <div className="flex justify-end">
                    <Button
                      onClick={handleSaveNotifications}
                      disabled={notifSaving || notifLoading}
                      className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white gap-1.5 disabled:opacity-60"
                    >
                      <Save className="w-4 h-4" />
                      {notifSaving ? 'Saving...' : 'Save Notifications'}
                    </Button>
                  </div>
                </div>
              )}

              {/* ===== CONNECTIONS TAB ===== */}
              {activeTab === 'connections' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-bold text-white mb-1">Connected Accounts</h2>
                    <p className="text-sm text-gray-500">Link external accounts for login, notifications, and social features.</p>
                  </div>

                  {/* Discord */}
                  <Card className={`border p-5 transition-all ${
                    discordConnected
                      ? 'bg-[#5865F2]/5 border-[#5865F2]/20'
                      : 'bg-[#0c1018]/80 border-[#1a1f2e]'
                  }`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                        discordConnected ? 'bg-[#5865F2]/15 text-[#5865F2]' : 'bg-[#141927] text-gray-600'
                      }`}>
                        <DiscordIcon className="w-6 h-6" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-white font-semibold">Discord</span>
                          {discordConnected && (
                            <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 border text-[9px] gap-0.5">
                              <CheckCircle2 className="w-2.5 h-2.5" /> Connected
                            </Badge>
                          )}
                        </div>
                        {discordConnected ? (
                          <div className="text-xs text-gray-500 mt-0.5">
                            sebadavinch#1234 — Used for login, notifications, and community features
                          </div>
                        ) : (
                          <div className="text-xs text-gray-600 mt-0.5">
                            Connect Discord for login, DM notifications, and community features
                          </div>
                        )}
                      </div>
                      <Button
                        size="sm"
                        onClick={() => {
                          setDiscordConnected(!discordConnected);
                          toast.success(discordConnected ? 'Discord disconnected' : 'Discord connected');
                        }}
                        className={discordConnected
                          ? 'border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/20 gap-1.5'
                          : 'bg-[#5865F2] hover:bg-[#4752C4] text-white gap-1.5'
                        }
                        variant={discordConnected ? 'outline' : 'default'}
                      >
                        {discordConnected ? <Unlink className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
                        {discordConnected ? 'Disconnect' : 'Connect'}
                      </Button>
                    </div>
                    {discordConnected && (
                      <div className="mt-4 pt-4 border-t border-[#5865F2]/10 flex items-center gap-3 flex-wrap">
                        <Badge className="bg-[#141927] text-gray-400 border-[#1e2538] border text-[10px]">
                          OAuth Login
                        </Badge>
                        <Badge className="bg-[#141927] text-gray-400 border-[#1e2538] border text-[10px]">
                          DM Notifications
                        </Badge>
                        <Badge className="bg-[#141927] text-gray-400 border-[#1e2538] border text-[10px]">
                          Server Sync
                        </Badge>
                      </div>
                    )}
                  </Card>

                  {/* Google */}
                  <Card className={`border p-5 transition-all ${
                    googleConnected
                      ? 'bg-red-500/5 border-red-500/10'
                      : 'bg-[#0c1018]/80 border-[#1a1f2e]'
                  }`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                        googleConnected ? 'bg-red-500/10 text-red-400' : 'bg-[#141927] text-gray-600'
                      }`}>
                        <GoogleIcon className="w-6 h-6" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-white font-semibold">Google</span>
                          {googleConnected && (
                            <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 border text-[9px] gap-0.5">
                              <CheckCircle2 className="w-2.5 h-2.5" /> Connected
                            </Badge>
                          )}
                        </div>
                        <div className="text-xs text-gray-600 mt-0.5">
                          {googleConnected
                            ? 'player@gmail.com — Used for alternative login'
                            : 'Connect Google for quick sign-in via Google account'}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => {
                          setGoogleConnected(!googleConnected);
                          toast.success(googleConnected ? 'Google disconnected' : 'Google connected');
                        }}
                        className={googleConnected
                          ? 'border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/20 gap-1.5'
                          : 'bg-white hover:bg-gray-100 text-gray-800 gap-1.5'
                        }
                        variant={googleConnected ? 'outline' : 'default'}
                      >
                        {googleConnected ? <Unlink className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
                        {googleConnected ? 'Disconnect' : 'Connect'}
                      </Button>
                    </div>
                  </Card>

                  {/* Telegram */}
                  <Card className={`border p-5 transition-all ${
                    telegramConnected
                      ? 'bg-[#26A5E4]/5 border-[#26A5E4]/15'
                      : 'bg-[#0c1018]/80 border-[#1a1f2e]'
                  }`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                        telegramConnected ? 'bg-[#26A5E4]/15 text-[#26A5E4]' : 'bg-[#141927] text-gray-600'
                      }`}>
                        <TelegramIcon className="w-6 h-6" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-white font-semibold">Telegram</span>
                          {telegramConnected && (
                            <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 border text-[9px] gap-0.5">
                              <CheckCircle2 className="w-2.5 h-2.5" /> Connected
                            </Badge>
                          )}
                        </div>
                        <div className="text-xs text-gray-600 mt-0.5">
                          {telegramConnected
                            ? '@sebadavinch — Receive notifications via Telegram bot'
                            : 'Connect Telegram to get notifications via our bot'}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => {
                          setTelegramConnected(!telegramConnected);
                          toast.success(telegramConnected ? 'Telegram disconnected' : 'Telegram connected');
                        }}
                        className={telegramConnected
                          ? 'border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/20 gap-1.5'
                          : 'bg-[#26A5E4] hover:bg-[#1e96d4] text-white gap-1.5'
                        }
                        variant={telegramConnected ? 'outline' : 'default'}
                      >
                        {telegramConnected ? <Unlink className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
                        {telegramConnected ? 'Disconnect' : 'Connect'}
                      </Button>
                    </div>
                    {!telegramConnected && (
                      <div className="mt-3 pt-3 border-t border-[#1a1f2e]">
                        <p className="text-[11px] text-gray-600">
                          To connect Telegram, open <span className="text-[#26A5E4]">@FMPROBot</span> in Telegram and send <code className="bg-[#141927] px-1.5 py-0.5 rounded text-cyan-400">/connect</code>
                        </p>
                      </div>
                    )}
                  </Card>
                </div>
              )}

              {/* ===== SECURITY TAB ===== */}
              {activeTab === 'security' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-bold text-white mb-1">Security Settings</h2>
                    <p className="text-sm text-gray-500">Manage your account security and password.</p>
                  </div>

                  {/* Change Password */}
                  <Card className="bg-[#0c1018]/80 border-[#1a1f2e] p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <Key className="w-4 h-4 text-amber-400" />
                      <h3 className="text-white font-semibold text-sm">Change Password</h3>
                    </div>
                    <div className="space-y-3 max-w-sm">
                      <div>
                        <label className="text-xs text-gray-400 mb-1.5 block">Current Password</label>
                        <Input
                          type="password"
                          placeholder="Enter current password"
                          className="bg-[#0a0d14] border-[#1e2538] text-white"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-gray-400 mb-1.5 block">New Password</label>
                        <Input
                          type="password"
                          placeholder="Enter new password"
                          className="bg-[#0a0d14] border-[#1e2538] text-white"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-gray-400 mb-1.5 block">Confirm New Password</label>
                        <Input
                          type="password"
                          placeholder="Confirm new password"
                          className="bg-[#0a0d14] border-[#1e2538] text-white"
                        />
                      </div>
                      <Button
                        size="sm"
                        onClick={() => toast.success('Password updated')}
                        className="bg-amber-600/20 text-amber-400 border border-amber-500/30 hover:bg-amber-600/30 gap-1.5"
                      >
                        <Key className="w-3.5 h-3.5" />
                        Update Password
                      </Button>
                    </div>
                  </Card>

                  {/* Active Sessions */}
                  <Card className="bg-[#0c1018]/80 border-[#1a1f2e] p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <Monitor className="w-4 h-4 text-blue-400" />
                      <h3 className="text-white font-semibold text-sm">Active Sessions</h3>
                    </div>
                    <div className="space-y-3">
                      {[
                        { device: 'Chrome on Windows', location: 'Moscow, Russia', current: true, time: 'Active now' },
                        { device: 'Safari on iPhone', location: 'Moscow, Russia', current: false, time: '2 hours ago' },
                      ].map((session, i) => (
                        <div key={i} className="flex items-center gap-3 p-3 bg-[#0a0d14] rounded-xl border border-[#141927]">
                          <div className={`w-2 h-2 rounded-full shrink-0 ${
                            session.current ? 'bg-emerald-500' : 'bg-gray-600'
                          }`} />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm text-white flex items-center gap-2">
                              {session.device}
                              {session.current && (
                                <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 border text-[8px]">
                                  Current
                                </Badge>
                              )}
                            </div>
                            <div className="text-[11px] text-gray-600">{session.location} • {session.time}</div>
                          </div>
                          {!session.current && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-red-400 hover:bg-red-500/10 text-xs h-7"
                              onClick={() => toast.success('Session terminated')}
                            >
                              <LogOut className="w-3 h-3" />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </Card>

                  {/* Danger Zone */}
                  <Card className="bg-red-500/5 border-red-500/15 p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <AlertTriangle className="w-4 h-4 text-red-400" />
                      <h3 className="text-red-400 font-semibold text-sm">Danger Zone</h3>
                    </div>
                    <p className="text-sm text-gray-500 mb-4">
                      Deleting your account is permanent. All your data, airlines, and progress will be lost.
                    </p>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-red-500/30 text-red-400 hover:bg-red-500/10 gap-1.5"
                      onClick={() => toast.error('Account deletion is disabled in alpha')}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete Account
                    </Button>
                  </Card>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>

      <div className="border-t border-[#1a1f2e]/50 max-w-4xl mx-auto mt-8">
        <Footer />
      </div>
    </div>
  );
}
