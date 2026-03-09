import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Card } from '../components/ui/card';
import { Footer } from '../components/Footer';
import { useGame } from '../contexts/GameContext';
import { toast } from 'sonner';
import {
  Home,
  User,
  Mail,
  Calendar,
  Settings,
  Plane,
  DollarSign,
  Globe,
  Trophy,
  Star,
  Shield,
  Crown,
  Clock,
  MapPin,
  Route,
  BarChart3,
  Edit3,
  ExternalLink,
  Gamepad2,
  ArrowRight,
  Camera,
  Upload,
  X,
  TrendingUp,
  LogIn,
  ShoppingCart,
  MessageSquare,
  Handshake,
  Award,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
  Activity,
  Users,
  Target,
  Flame,
  CheckCircle2,
  History,
} from 'lucide-react';
import { DiscordIcon } from '../components/icons/DiscordIcon';
import { alliances as defaultAlliances, Alliance } from '../data/gameData';
import { getCurrentUserAllianceFromCollection } from '../utils/alliancesApi';

// ===== Activity Data =====

type ProfileActivityType = 'login' | 'airline' | 'route' | 'purchase' | 'achievement' | 'alliance' | 'finance' | 'aircraft';

interface ProfileActivity {
  id: string;
  action: string;
  type: ProfileActivityType;
  details: string;
  time: string;
  timestamp: number;
}

const activityIcons: Record<ProfileActivityType, { icon: React.ReactNode; color: string }> = {
  login: { icon: <LogIn className="w-4 h-4" />, color: 'cyan' },
  airline: { icon: <Plane className="w-4 h-4" />, color: 'blue' },
  route: { icon: <Route className="w-4 h-4" />, color: 'purple' },
  purchase: { icon: <ShoppingCart className="w-4 h-4" />, color: 'emerald' },
  achievement: { icon: <Award className="w-4 h-4" />, color: 'amber' },
  alliance: { icon: <Handshake className="w-4 h-4" />, color: 'pink' },
  finance: { icon: <DollarSign className="w-4 h-4" />, color: 'green' },
  aircraft: { icon: <Plane className="w-4 h-4" />, color: 'orange' },
};

const mockActivities: ProfileActivity[] = [
  { id: 'pa1', action: 'Logged in', type: 'login', details: 'Chrome on Windows', time: '5 minutes ago', timestamp: Date.now() - 300000 },
  { id: 'pa2', action: 'Purchased B737-800', type: 'aircraft', details: 'Fleet expanded to 12 aircraft', time: '2 hours ago', timestamp: Date.now() - 7200000 },
  { id: 'pa3', action: 'Created route JFK → LAX', type: 'route', details: '3,977 km · $450 ticket', time: '3 hours ago', timestamp: Date.now() - 10800000 },
  { id: 'pa4', action: 'Achievement unlocked', type: 'achievement', details: 'Millionaire - Earn $1M in revenue', time: '5 hours ago', timestamp: Date.now() - 18000000 },
  { id: 'pa5', action: 'Joined Star Alliance', type: 'alliance', details: 'Alliance rank: Member', time: '1 day ago', timestamp: Date.now() - 86400000 },
  { id: 'pa6', action: 'Revenue milestone', type: 'finance', details: 'Total revenue passed $5M', time: '1 day ago', timestamp: Date.now() - 90000000 },
  { id: 'pa7', action: 'Created route SVO → LED', type: 'route', details: '634 km · $120 ticket', time: '2 days ago', timestamp: Date.now() - 172800000 },
  { id: 'pa8', action: 'Logged in', type: 'login', details: 'Safari on iPhone', time: '2 days ago', timestamp: Date.now() - 180000000 },
  { id: 'pa9', action: 'Purchased A320neo', type: 'aircraft', details: 'Fleet expanded to 11 aircraft', time: '3 days ago', timestamp: Date.now() - 259200000 },
  { id: 'pa10', action: 'Airline founded', type: 'airline', details: 'Pacific Airways created on EU-West-1', time: '14 days ago', timestamp: Date.now() - 1209600000 },
];

export function AccountProfile() {
  const navigate = useNavigate();
  const { isAuthenticated, currentUser, isLoggedIn, gameState } = useGame();
  const [collectionAllianceCard, setCollectionAllianceCard] = useState<{
    id: string;
    name: string;
    tag: string;
    color: string;
    logo: string;
    logoUrl?: string;
    members: number;
    founded: number;
    myRole?: string;
  } | null>(null);

  // Avatar
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Activity
  const [activityFilter, setActivityFilter] = useState<ProfileActivityType | 'all'>('all');
  const [activitySort, setActivitySort] = useState<'newest' | 'oldest'>('newest');
  const [showAllActivity, setShowAllActivity] = useState(false);

  useEffect(() => {
    let active = true;
    const loadAlliance = async () => {
      try {
        const found = await getCurrentUserAllianceFromCollection(gameState?.server || undefined);
        if (!active || !found) {
          if (active) setCollectionAllianceCard(null);
          return;
        }

        const currentUserId = (() => {
          try {
            const raw = localStorage.getItem('pb_session');
            if (!raw) return '';
            const parsed = JSON.parse(raw) as { record?: { id?: string } };
            return String(parsed?.record?.id || '').trim();
          } catch {
            return '';
          }
        })();

        const memberDetails = (found.members_details || []).find((member) => String(member.user_id || '').trim() === currentUserId);
        const founded = found.founded_at ? new Date(found.founded_at).getFullYear() : new Date().getFullYear();
        const colorPalette = ['#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#ef4444'];
        const hash = Array.from(String(found.id || found.alliance_name || 'alliance')).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

        setCollectionAllianceCard({
          id: found.id,
          name: found.alliance_name || 'Alliance',
          tag: String(found.tag || 'AL').toUpperCase(),
          color: colorPalette[hash % colorPalette.length],
          logo: '🤝',
          logoUrl: found.logo_url || undefined,
          members: (found.members || []).length,
          founded: Number.isNaN(founded) ? new Date().getFullYear() : founded,
          myRole: memberDetails?.role,
        });
      } catch {
        if (active) setCollectionAllianceCard(null);
      }
    };

    void loadAlliance();
    return () => {
      active = false;
    };
  }, [gameState?.server]);

  if (!isAuthenticated || !currentUser) {
    navigate('/login');
    return null;
  }

  const registeredDate = new Date(currentUser.registeredDate);
  const daysSinceRegister = Math.floor((Date.now() - registeredDate.getTime()) / (1000 * 60 * 60 * 24));

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error('File too large. Max 2MB.');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatarPreview(reader.result as string);
      toast.success('Avatar updated');
    };
    reader.readAsDataURL(file);
  };

  const removeAvatar = () => {
    setAvatarPreview(null);
    toast.success('Avatar removed');
  };

  const filteredActivities = mockActivities
    .filter((a) => activityFilter === 'all' || a.type === activityFilter)
    .sort((a, b) => activitySort === 'newest' ? b.timestamp - a.timestamp : a.timestamp - b.timestamp);

  const visibleActivities = showAllActivity ? filteredActivities : filteredActivities.slice(0, 5);

  const currentAvatar = avatarPreview || (isLoggedIn && gameState.airline?.logo?.startsWith('data:') ? gameState.airline.logo : null);

  return (
    <div className="min-h-screen bg-[#060910] text-white">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-[#060910]/80 backdrop-blur-2xl border-b border-white/5">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => navigate('/landing')} className="text-gray-400 hover:text-white hover:bg-white/5 gap-1.5">
              <Home className="w-4 h-4" />
              <span className="hidden sm:inline">Home</span>
            </Button>
            <div className="h-5 w-px bg-[#1e2538]" />
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="text-sm font-bold text-white leading-tight">My Profile</div>
                <div className="text-[10px] text-gray-500">Flight Manager: PRO</div>
              </div>
            </div>
          </div>
          <Button size="sm" variant="outline" onClick={() => navigate('/account-settings')} className="border-[#1e2538] text-gray-400 hover:text-white hover:bg-white/5 gap-1.5">
            <Settings className="w-3.5 h-3.5" />
            Settings
          </Button>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Profile Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="bg-[#0c1018]/80 border-[#1a1f2e] overflow-hidden mb-6">
            {/* Banner */}
            <div className="h-28 bg-gradient-to-r from-cyan-600/20 via-blue-600/20 to-purple-600/20 relative">
              <div className="absolute inset-0 bg-gradient-to-t from-[#0c1018] to-transparent" />
            </div>

            <div className="px-6 pb-6 -mt-12 relative">
              <div className="flex flex-col sm:flex-row items-start gap-5">
                {/* Avatar with upload */}
                <div className="relative group">
                  <div className="w-20 h-20 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-xl shadow-cyan-500/20 border-4 border-[#0c1018] shrink-0 overflow-hidden">
                    {currentAvatar ? (
                      <img src={currentAvatar} alt="" className="w-full h-full object-cover" />
                    ) : isLoggedIn && gameState.airline?.logo && !gameState.airline.logo.startsWith('data:') ? (
                      <span className="text-3xl">{gameState.airline.logo}</span>
                    ) : (
                      <User className="w-8 h-8 text-white" />
                    )}
                  </div>
                  {/* Upload overlay */}
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute inset-0 bg-black/50 rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer border-4 border-transparent"
                  >
                    <Camera className="w-5 h-5 text-white" />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/gif"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                  {/* Remove button */}
                  {currentAvatar && (
                    <button
                      onClick={removeAvatar}
                      className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                <div className="flex-1 min-w-0 pt-2">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h1 className="text-2xl font-bold text-white">
                      {currentUser.nickname || currentUser.email.split('@')[0]}
                    </h1>
                    {currentUser.role === 'admin' && (
                      <Badge className="bg-red-500/10 text-red-400 border-red-500/20 border text-xs gap-1">
                        <Crown className="w-3 h-3" /> Admin
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-500 flex-wrap">
                    <span className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5" />
                      {currentUser.email}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      Joined {registeredDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      {daysSinceRegister} days
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-2 shrink-0">
                  <Button
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    variant="outline"
                    className="border-[#1e2538] text-gray-400 hover:text-white gap-1.5"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Avatar
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => navigate('/account-settings')}
                    variant="outline"
                    className="border-[#1e2538] text-gray-400 hover:text-white gap-1.5"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Airline info */}
        {isLoggedIn && gameState.airline && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mb-6">
            <h2 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
              <Plane className="w-5 h-5 text-cyan-400" />
              Active Airline
            </h2>
            <Card className="bg-[#0c1018]/80 border-[#1a1f2e] p-5">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-cyan-500/20 rounded-xl flex items-center justify-center shrink-0 overflow-hidden">
                  {gameState.airline.logo ? (
                    gameState.airline.logo.startsWith('data:') ? (
                      <img src={gameState.airline.logo} alt="" className="w-10 h-10 object-cover rounded-lg" />
                    ) : (
                      <span className="text-2xl">{gameState.airline.logo}</span>
                    )
                  ) : (
                    <Plane className="w-6 h-6 text-cyan-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-white font-bold text-lg">{gameState.airline.name}</div>
                  <div className="text-xs text-gray-500 flex items-center gap-3">
                    <span className="font-mono">{gameState.airline.iata} / {gameState.airline.icao}</span>
                    {gameState.airline.hubAirport && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> Hub: {gameState.airline.hubAirport}
                      </span>
                    )}
                  </div>
                </div>
                <Button size="sm" onClick={() => navigate('/')} className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white gap-1.5">
                  <Gamepad2 className="w-3.5 h-3.5" /> Play
                </Button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
                {[
                  { icon: <DollarSign className="w-4 h-4" />, label: 'Cash', value: `$${((gameState.cash || 10000000) / 1_000_000).toFixed(1)}M`, color: 'green' },
                  { icon: <Plane className="w-4 h-4" />, label: 'Fleet', value: `${gameState.fleet?.length || 0}`, color: 'blue' },
                  { icon: <Route className="w-4 h-4" />, label: 'Routes', value: `${gameState.routes?.length || 0}`, color: 'purple' },
                  { icon: <BarChart3 className="w-4 h-4" />, label: 'Reputation', value: `${gameState.reputation || 50}%`, color: 'amber' },
                ].map((stat) => (
                  <div key={stat.label} className={`bg-${stat.color}-500/5 border border-${stat.color}-500/15 rounded-xl p-3 text-center`}>
                    <div className={`text-${stat.color}-400 flex items-center justify-center mb-1`}>{stat.icon}</div>
                    <div className="text-white font-bold">{stat.value}</div>
                    <div className="text-[10px] text-gray-600">{stat.label}</div>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        )}

        {/* Alliance Info */}
        {(() => {
          if (collectionAllianceCard) {
            return (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="mb-6">
                <h2 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                  <Handshake className="w-5 h-5 text-pink-400" />
                  Alliance
                </h2>
                <Card
                  className="bg-[#0c1018]/80 border-[#1a1f2e] p-5 hover:border-cyan-500/20 transition-all cursor-pointer"
                  onClick={() => navigate('/alliances')}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className="w-14 h-14 rounded-xl flex items-center justify-center shrink-0 border overflow-hidden"
                      style={{ backgroundColor: `${collectionAllianceCard.color}10`, borderColor: `${collectionAllianceCard.color}25` }}
                    >
                      {collectionAllianceCard.logoUrl && !collectionAllianceCard.logoUrl.startsWith('https://example') ? (
                        <img src={collectionAllianceCard.logoUrl} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-2xl">{collectionAllianceCard.logo}</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-white font-bold">{collectionAllianceCard.name}</span>
                        <span className="text-[10px] font-mono text-gray-500 bg-[#1a1f2e] px-1.5 py-0.5 rounded">[{collectionAllianceCard.tag}]</span>
                        {collectionAllianceCard.myRole && (
                          <Badge className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20 border text-[9px] capitalize">{collectionAllianceCard.myRole}</Badge>
                        )}
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5 flex items-center gap-3">
                        <span>{collectionAllianceCard.members} members</span>
                        <span>Founded {collectionAllianceCard.founded}</span>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-gray-600 shrink-0" />
                  </div>
                </Card>
              </motion.div>
            );
          }

          return null;
        })()}

        {/* Connected Accounts */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mb-6">
          <h2 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
            <Globe className="w-5 h-5 text-purple-400" />
            Connected Accounts
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { name: 'Discord', icon: <DiscordIcon className="w-5 h-5" />, connected: true, username: 'sebadavinch#1234', color: '#5865F2' },
              { name: 'Google', icon: <Mail className="w-5 h-5" />, connected: false, username: '', color: '#EA4335' },
              { name: 'Telegram', icon: <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z"/></svg>, connected: false, username: '', color: '#26A5E4' },
            ].map((acc) => (
              <Card key={acc.name} className={`p-4 border transition-all ${acc.connected ? 'bg-[#0c1018]/80 border-[#1a1f2e]' : 'bg-[#0a0d14] border-[#141927] border-dashed'}`}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: acc.connected ? `${acc.color}15` : '#141927', color: acc.connected ? acc.color : '#4a5568' }}>
                    {acc.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-white">{acc.name}</div>
                    {acc.connected ? (
                      <div className="text-xs text-gray-500">{acc.username}</div>
                    ) : (
                      <div className="text-xs text-gray-600">Not connected</div>
                    )}
                  </div>
                  {acc.connected ? (
                    <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 border text-[9px]">Connected</Badge>
                  ) : (
                    <Button size="sm" variant="outline" onClick={() => navigate('/account-settings')} className="border-[#1e2538] text-gray-400 hover:text-white text-xs h-7">Connect</Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </motion.div>

        {/* Achievements */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mb-6">
          <h2 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            Achievements
          </h2>
          <Card className="bg-[#0c1018]/80 border-[#1a1f2e] p-5">
            <div className="flex items-center gap-4 flex-wrap">
              {[
                { icon: '✈️', name: 'First Flight', earned: true },
                { icon: '🌍', name: 'Global Network', earned: true },
                { icon: '💰', name: 'Millionaire', earned: true },
                { icon: '🏆', name: 'Top 10', earned: false },
                { icon: '⭐', name: 'Alliance Leader', earned: false },
                { icon: '🔥', name: '30 Day Streak', earned: false },
              ].map((ach) => (
                <div key={ach.name} className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border w-20 transition-all ${ach.earned ? 'bg-amber-500/5 border-amber-500/15' : 'bg-[#0a0d14] border-[#141927] opacity-40'}`}>
                  <span className="text-xl">{ach.icon}</span>
                  <span className="text-[10px] text-gray-400 text-center leading-tight">{ach.name}</span>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>

        {/* Player Statistics */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="mb-6">
          <h2 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-cyan-400" />
            Player Statistics
          </h2>
          <Card className="bg-[#0c1018]/80 border-[#1a1f2e] p-5">
            {/* Main career stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
              {[
                { icon: <Globe className="w-4 h-4" />, label: 'Seasons Played', value: '4', color: 'cyan' },
                { icon: <Trophy className="w-4 h-4" />, label: 'Best Finish', value: '#1', color: 'amber' },
                { icon: <Target className="w-4 h-4" />, label: 'Avg. Rank', value: '#3', color: 'purple' },
                { icon: <Flame className="w-4 h-4" />, label: 'Win Rate', value: '25%', color: 'orange' },
              ].map((stat) => (
                <div key={stat.label} className="bg-[#0a0d14] border border-[#1a1f2e] rounded-xl p-4 text-center">
                  <div className={`text-${stat.color}-400 flex items-center justify-center mb-2`}>{stat.icon}</div>
                  <div className="text-xl font-bold text-white">{stat.value}</div>
                  <div className="text-[10px] text-gray-500 mt-0.5">{stat.label}</div>
                </div>
              ))}
            </div>

            {/* Detailed stats */}
            <div className="border-t border-[#141927] pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5">
                {[
                  { label: 'Total Passengers Carried', value: '49.2M', icon: <Users className="w-3.5 h-3.5" />, color: 'text-blue-400' },
                  { label: 'Lifetime Revenue', value: '$7.4B', icon: <DollarSign className="w-3.5 h-3.5" />, color: 'text-green-400' },
                  { label: 'Aircraft Purchased', value: '137', icon: <Plane className="w-3.5 h-3.5" />, color: 'text-cyan-400' },
                  { label: 'Routes Created', value: '477', icon: <Route className="w-3.5 h-3.5" />, color: 'text-purple-400' },
                  { label: 'Alliances Joined', value: '3', icon: <Handshake className="w-3.5 h-3.5" />, color: 'text-pink-400' },
                  { label: 'Achievements Unlocked', value: '3 / 15', icon: <Award className="w-3.5 h-3.5" />, color: 'text-amber-400' },
                  { label: 'Total Flight Hours', value: '1.2M hrs', icon: <Clock className="w-3.5 h-3.5" />, color: 'text-indigo-400' },
                  { label: 'Airports Connected', value: '89', icon: <MapPin className="w-3.5 h-3.5" />, color: 'text-emerald-400' },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between py-1.5 border-b border-[#141927]/50 last:border-b-0">
                    <div className="flex items-center gap-2 text-gray-400">
                      <span className={row.color}>{row.icon}</span>
                      <span className="text-xs">{row.label}</span>
                    </div>
                    <span className="text-sm font-medium text-white">{row.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Airline History */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.38 }} className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <History className="w-5 h-5 text-blue-400" />
              Airline History
            </h2>
            <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20 border text-[10px]">
              3 Completed
            </Badge>
          </div>
          <div className="space-y-3">
            {[
              {
                id: 'h1',
                logo: '🌍',
                name: 'Atlas Aviation',
                iata: 'AA',
                server: 'Rapid Growth',
                serverTag: 'S2',
                period: 'Jan 2024 — Jun 2024',
                rank: 1,
                totalPlayers: 89,
                fleet: 67,
                routes: 234,
                passengers: '26.9M',
                revenue: '$3.8B',
                hub: 'FRA',
                status: 'completed' as const,
              },
              {
                id: 'h2',
                logo: '✈️',
                name: 'SkyWings Airlines',
                iata: 'SW',
                server: 'Global Express',
                serverTag: 'S1',
                period: 'Mar 2023 — Dec 2023',
                rank: 3,
                totalPlayers: 147,
                fleet: 42,
                routes: 156,
                passengers: '12.4M',
                revenue: '$2.4B',
                hub: 'JFK',
                status: 'completed' as const,
              },
              {
                id: 'h3',
                logo: '🔥',
                name: 'Phoenix Air',
                iata: 'PX',
                server: 'Legacy Alpha',
                serverTag: 'S0',
                period: 'Aug 2022 — Feb 2023',
                rank: 5,
                totalPlayers: 203,
                fleet: 28,
                routes: 87,
                passengers: '9.6M',
                revenue: '$1.2B',
                hub: 'SVO',
                status: 'completed' as const,
              },
            ].map((airline) => {
              const rankColor = airline.rank === 1
                ? 'from-yellow-500/20 to-yellow-600/5 border-yellow-500/30'
                : airline.rank <= 3
                  ? 'from-orange-500/10 to-orange-600/5 border-orange-500/20'
                  : 'from-[#0c1018]/80 to-[#0c1018]/80 border-[#1a1f2e]';
              const rankBadge = airline.rank === 1
                ? 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30'
                : airline.rank <= 3
                  ? 'bg-orange-500/15 text-orange-400 border-orange-500/30'
                  : 'bg-gray-500/15 text-gray-400 border-gray-500/30';
              const rankIcon = airline.rank === 1 ? '🥇' : airline.rank === 2 ? '🥈' : airline.rank === 3 ? '🥉' : '🏅';

              return (
                <Card
                  key={airline.id}
                  className={`bg-gradient-to-r ${rankColor} border p-5 hover:border-cyan-500/20 transition-all group`}
                >
                  {/* Header row */}
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-12 h-12 bg-[#0a0d14] rounded-xl flex items-center justify-center text-2xl border border-[#1e2538] group-hover:border-cyan-500/20 transition-colors shrink-0">
                      {airline.logo}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-white font-bold">{airline.name}</span>
                        <span className="text-[10px] font-mono text-gray-600 bg-[#0a0d14] px-1.5 py-0.5 rounded">{airline.iata}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                        <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20 border text-[9px] px-1.5 py-0">
                          {airline.server}
                        </Badge>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          Hub: {airline.hub}
                        </span>
                        <span className="hidden sm:inline">{airline.period}</span>
                      </div>
                      <span className="text-xs text-gray-500 sm:hidden mt-0.5 block">{airline.period}</span>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xl mb-1">{rankIcon}</div>
                      <Badge className={`${rankBadge} border text-[10px]`}>
                        #{airline.rank} / {airline.totalPlayers}
                      </Badge>
                    </div>
                  </div>

                  {/* Stats row */}
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { label: 'Fleet', value: airline.fleet, icon: <Plane className="w-3 h-3" />, color: 'text-blue-400' },
                      { label: 'Routes', value: airline.routes, icon: <Route className="w-3 h-3" />, color: 'text-purple-400' },
                      { label: 'Pax', value: airline.passengers, icon: <Users className="w-3 h-3" />, color: 'text-emerald-400' },
                      { label: 'Revenue', value: airline.revenue, icon: <DollarSign className="w-3 h-3" />, color: 'text-green-400' },
                    ].map((s) => (
                      <div key={s.label} className="bg-[#0a0d14]/60 rounded-lg p-2.5 text-center border border-[#141927]/50">
                        <div className={`${s.color} flex items-center justify-center mb-1`}>{s.icon}</div>
                        <div className="text-sm font-bold text-white">{s.value}</div>
                        <div className="text-[9px] text-gray-600">{s.label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Completed status */}
                  <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-[#141927]/50 text-xs text-gray-500">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span className="text-emerald-400">Season completed</span>
                  </div>
                </Card>
              );
            })}
          </div>
        </motion.div>

        {/* Recent Activity */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-cyan-400" />
              Recent Activity
            </h2>
            <button
              onClick={() => setActivitySort(activitySort === 'newest' ? 'oldest' : 'newest')}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#1e2538] bg-[#0a0d14] text-xs text-gray-500 hover:text-gray-300 transition-all"
            >
              <ArrowUpDown className="w-3 h-3" />
              {activitySort === 'newest' ? 'Newest' : 'Oldest'}
            </button>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-1.5 mb-4 flex-wrap">
            <button
              onClick={() => setActivityFilter('all')}
              className={`px-2.5 py-1 rounded-lg text-[10px] border transition-all ${
                activityFilter === 'all' ? 'bg-white/5 border-white/15 text-white' : 'border-transparent text-gray-600 hover:text-gray-400'
              }`}
            >
              All
            </button>
            {(Object.entries(activityIcons) as [ProfileActivityType, typeof activityIcons.login][]).map(([key, cfg]) => (
              <button
                key={key}
                onClick={() => setActivityFilter(key)}
                className={`px-2.5 py-1 rounded-lg text-[10px] border transition-all flex items-center gap-1 capitalize ${
                  activityFilter === key
                    ? `bg-${cfg.color}-500/10 border-${cfg.color}-500/25 text-${cfg.color}-400`
                    : 'border-transparent text-gray-600 hover:text-gray-400'
                }`}
              >
                {key}
              </button>
            ))}
          </div>

          <Card className="bg-[#0c1018]/80 border-[#1a1f2e] overflow-hidden">
            <div className="divide-y divide-[#141927]">
              <AnimatePresence mode="popLayout">
                {visibleActivities.map((act) => {
                  const cfg = activityIcons[act.type];
                  return (
                    <motion.div
                      key={act.id}
                      layout
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      className="flex items-center gap-4 p-4 hover:bg-[#0a0d14]/50 transition-colors"
                    >
                      {/* Icon */}
                      <div className={`w-9 h-9 rounded-xl bg-${cfg.color}-500/10 border border-${cfg.color}-500/20 flex items-center justify-center text-${cfg.color}-400 shrink-0`}>
                        {cfg.icon}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="text-sm text-white font-medium">{act.action}</div>
                        <div className="text-xs text-gray-500 mt-0.5">{act.details}</div>
                      </div>

                      {/* Time */}
                      <div className="text-xs text-gray-600 shrink-0 text-right">
                        {act.time}
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            {filteredActivities.length > 5 && (
              <div className="p-3 border-t border-[#141927] text-center">
                <button
                  onClick={() => setShowAllActivity(!showAllActivity)}
                  className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 mx-auto"
                >
                  {showAllActivity ? (
                    <>Show Less <ChevronUp className="w-3 h-3" /></>
                  ) : (
                    <>View All ({filteredActivities.length}) <ChevronDown className="w-3 h-3" /></>
                  )}
                </button>
              </div>
            )}

            {filteredActivities.length === 0 && (
              <div className="p-8 text-center text-gray-600">
                <Activity className="w-8 h-8 mx-auto mb-2 opacity-40" />
                <p className="text-sm">No activity found</p>
              </div>
            )}
          </Card>
        </motion.div>
      </div>

      <div className="border-t border-[#1a1f2e]/50 max-w-4xl mx-auto mt-8">
        <Footer />
      </div>
    </div>
  );
}