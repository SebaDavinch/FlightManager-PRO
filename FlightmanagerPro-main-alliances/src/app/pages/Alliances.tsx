import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { alliances as defaultAlliances, Alliance, AllianceMember } from '../data/gameData';
import { useGame } from '../contexts/GameContext';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import {
  Users,
  User,
  Shield,
  TrendingUp,
  Building2,
  Calendar,
  Star,
  Plus,
  Handshake,
  Eye,
  Search,
  Crown,
  MapPin,
  Plane,
  DollarSign,
  Globe,
  Camera,
  X,
  LogOut,
  Settings,
  UserPlus,
  Route,
  Clock,
  Award,
  Hash,
  FileText,
  AlertTriangle,
  CheckCircle2,
  Trophy,
  Briefcase,
  ArrowRightLeft,
  ScrollText,
  Megaphone,
  ToggleRight,
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../components/ui/dialog';
import { toast } from 'sonner';
import { AllianceWorldMap } from '../components/AllianceWorldMap';
import { AllianceStaffManager } from '../components/AllianceStaffManager';
import { AllianceSettingsModal } from '../components/AllianceSettingsModal';
import { loadAllianceSettings, saveAllianceSettings, AllianceSettings } from '../utils/allianceBonuses';

// ===== Create Alliance Cost =====
const ALLIANCE_CREATION_COST = 5_000_000;

// ===== Alliance Bonuses Card Component =====
function AllianceBonusesCard({ alliance, isLeader }: { alliance: Alliance; isLeader: boolean }) {
  const [settings, setSettings] = useState<AllianceSettings>(() =>
    loadAllianceSettings(alliance.id)
  );

  const toggleCodeshare = () => {
    const newSettings = { ...settings, codeshareEnabled: !settings.codeshareEnabled };
    setSettings(newSettings);
    saveAllianceSettings(alliance.id, newSettings);
    if (newSettings.codeshareEnabled) {
      toast.success('Codeshare agreement enabled', {
        description: 'Routes to partner hubs now receive +5% extra revenue',
      });
    } else {
      toast.info('Codeshare agreement disabled');
    }
  };

  const partnerHubs = alliance.members.filter(m => m.hub).length;

  return (
    <Card className="bg-[#0c1018] border-[#1a1f2e] p-5">
      <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
        <TrendingUp className="w-4 h-4 text-emerald-400" />
        Alliance Bonuses
      </h3>

      <div className="space-y-3">
        {/* Member Hub Bonus — always active */}
        <div className="flex items-start gap-3 p-3 rounded-xl bg-emerald-500/[0.04] border border-emerald-500/15">
          <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center shrink-0 mt-0.5">
            <MapPin className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm text-white font-medium">Member Hub Bonus</span>
              <Badge className="bg-emerald-500/15 text-emerald-400 border-emerald-500/25 border text-[9px] px-1.5 py-0">
                Always Active
              </Badge>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed mb-2">
              Routes flying to or from any alliance partner's hub receive <strong className="text-emerald-400">+8% revenue</strong> from
              connecting passenger traffic. If both endpoints are partner hubs: <strong className="text-emerald-400">+12%</strong>.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {alliance.members.filter(m => m.hub).map(m => (
                <span key={m.airlineIata} className="text-[10px] bg-[#111827] border border-[#1e2538] rounded-md px-2 py-0.5 text-gray-400">
                  <span className="text-emerald-400 font-mono">{m.hub}</span> — {m.airlineName}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Codeshare Agreement — toggleable */}
        <div className={`flex items-start gap-3 p-3 rounded-xl border transition-all ${
          settings.codeshareEnabled
            ? 'bg-amber-500/[0.04] border-amber-500/15'
            : 'bg-[#0a0d14] border-[#141927]'
        }`}>
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
            settings.codeshareEnabled
              ? 'bg-amber-500/10 border border-amber-500/25'
              : 'bg-[#111827] border border-[#1e2538]'
          }`}>
            <Handshake className={`w-4 h-4 ${settings.codeshareEnabled ? 'text-amber-400' : 'text-gray-500'}`} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-3 mb-1">
              <div className="flex items-center gap-2">
                <span className="text-sm text-white font-medium">Codeshare Agreement</span>
                {settings.codeshareEnabled ? (
                  <Badge className="bg-amber-500/15 text-amber-400 border-amber-500/25 border text-[9px] px-1.5 py-0">
                    Enabled
                  </Badge>
                ) : (
                  <Badge className="bg-gray-500/10 text-gray-500 border-gray-500/20 border text-[9px] px-1.5 py-0">
                    Disabled
                  </Badge>
                )}
              </div>
              {/* Toggle */}
              {isLeader ? (
                <button
                  onClick={toggleCodeshare}
                  className={`relative w-11 h-6 rounded-full transition-all shrink-0 ${
                    settings.codeshareEnabled
                      ? 'bg-amber-500'
                      : 'bg-[#1a1f2e]'
                  }`}
                >
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-sm ${
                    settings.codeshareEnabled ? 'left-6' : 'left-1'
                  }`} />
                </button>
              ) : (
                <span className="text-[10px] text-gray-600">Leader only</span>
              )}
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">
              Share flight codes with alliance partners. Routes touching a partner hub get an
              additional <strong className={settings.codeshareEnabled ? 'text-amber-400' : 'text-gray-500'}>+5% revenue</strong> on
              top of the Member Hub Bonus. Partners sell tickets on your flights, feeding more
              passengers into your network.
            </p>
            {settings.codeshareEnabled && partnerHubs > 0 && (
              <div className="mt-2 flex items-center gap-2 text-[10px]">
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-amber-400">
                  Active with {partnerHubs} partner hub{partnerHubs !== 1 ? 's' : ''}
                  — up to +13% revenue on qualifying routes
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}

export function Alliances() {
  const navigate = useNavigate();
  const { gameState, updateGameState, currentUser } = useGame();
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showJoinDialog, setShowJoinDialog] = useState(false);
  const [showLeaveDialog, setShowLeaveDialog] = useState(false);
  const [selectedAllianceId, setSelectedAllianceId] = useState<string | null>(null);
  const [showTransferDialog, setShowTransferDialog] = useState(false);
  const [transferTarget, setTransferTarget] = useState<AllianceMember | null>(null);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  // User alliance state (localStorage-based)
  const [userAllianceId, setUserAllianceId] = useState<string | null>(() => {
    return localStorage.getItem('fm_user_alliance') || null;
  });
  const [customAlliances, setCustomAlliances] = useState<Alliance[]>(() => {
    const saved = localStorage.getItem('fm_custom_alliances');
    return saved ? JSON.parse(saved) : [];
  });

  // Create form state
  const [formName, setFormName] = useState('');
  const [formTag, setFormTag] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formColor, setFormColor] = useState('#06b6d4');
  const [formLogo, setFormLogo] = useState('');
  const [formLogoUrl, setFormLogoUrl] = useState<string | null>(null);
  const [formLogoType, setFormLogoType] = useState<'emoji' | 'upload'>('emoji');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // All alliances combined
  const allAlliances = [...defaultAlliances, ...customAlliances];
  const userAlliance = userAllianceId ? allAlliances.find(a => a.id === userAllianceId) : null;

  // Persist
  useEffect(() => {
    if (userAllianceId) {
      localStorage.setItem('fm_user_alliance', userAllianceId);
    } else {
      localStorage.removeItem('fm_user_alliance');
    }
  }, [userAllianceId]);

  useEffect(() => {
    localStorage.setItem('fm_custom_alliances', JSON.stringify(customAlliances));
  }, [customAlliances]);

  // Filtered alliances for browse
  const filteredAlliances = allAlliances.filter(a => {
    const q = searchQuery.toLowerCase();
    return a.name.toLowerCase().includes(q) || a.tag.toLowerCase().includes(q);
  });

  // === Handlers ===
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Max file size is 2MB');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormLogoUrl(reader.result as string);
      toast.success('Logo uploaded');
    };
    reader.readAsDataURL(file);
  };

  const handleCreateAlliance = () => {
    if (!formName.trim() || formName.length < 3) {
      toast.error('Alliance name must be at least 3 characters');
      return;
    }
    if (!formTag.trim() || formTag.length < 2 || formTag.length > 5) {
      toast.error('Tag must be 2-5 characters');
      return;
    }
    if (gameState.cash < ALLIANCE_CREATION_COST) {
      toast.error(`Insufficient funds. You need $${(ALLIANCE_CREATION_COST / 1_000_000).toFixed(0)}M`);
      return;
    }

    const newAlliance: Alliance = {
      id: `custom-${Date.now()}`,
      name: formName.trim(),
      tag: formTag.toUpperCase().trim(),
      logo: formLogo || '🛩️',
      logoUrl: formLogoType === 'upload' ? formLogoUrl || undefined : undefined,
      color: formColor,
      description: formDescription.trim() || 'A new airline alliance.',
      founded: gameState.date.year,
      headquarters: gameState.airline.hubAirport || 'Unknown',
      members: [
        {
          airlineIata: gameState.airline.iata,
          airlineName: gameState.airline.name,
          airlineLogo: gameState.airline.logo,
          ownerName: currentUser?.nickname || currentUser?.email?.split('@')[0] || 'Player',
          role: 'leader',
          joinedDate: `${gameState.date.year}-${String(gameState.date.month).padStart(2, '0')}-${String(gameState.date.day).padStart(2, '0')}`,
          contribution: 0,
          routes: gameState.routes?.length || 0,
          fleet: gameState.fleet?.length || 0,
          hub: gameState.airline.hubAirport,
        },
      ],
      benefits: {
        codeshareBonus: 5,
        reputationBonus: 3,
        fuelDiscount: 2,
        maintenanceDiscount: 3,
      },
      requirements: {
        minReputation: 30,
        minFleetSize: 3,
        minRoutes: 5,
      },
      type: 'custom',
      creationCost: ALLIANCE_CREATION_COST,
    };

    setCustomAlliances(prev => [...prev, newAlliance]);
    setUserAllianceId(newAlliance.id);
    updateGameState({ cash: gameState.cash - ALLIANCE_CREATION_COST });
    toast.success(`Alliance "${newAlliance.name}" created! -$${(ALLIANCE_CREATION_COST / 1_000_000).toFixed(0)}M`);
    setShowCreateDialog(false);
    resetForm();
  };

  const handleJoinAlliance = (allianceId: string) => {
    const alliance = allAlliances.find(a => a.id === allianceId);
    if (!alliance) return;

    // Add player as member
    const updatedAlliance = {
      ...alliance,
      members: [
        ...alliance.members,
        {
          airlineIata: gameState.airline.iata,
          airlineName: gameState.airline.name,
          airlineLogo: gameState.airline.logo,
          ownerName: currentUser?.nickname || currentUser?.email?.split('@')[0] || 'Player',
          role: 'member' as const,
          joinedDate: `${gameState.date.year}-${String(gameState.date.month).padStart(2, '0')}-${String(gameState.date.day).padStart(2, '0')}`,
          contribution: 0,
          routes: gameState.routes?.length || 0,
          fleet: gameState.fleet?.length || 0,
          hub: gameState.airline.hubAirport,
        },
      ],
    };

    // If it's a custom alliance, update it
    if (customAlliances.find(a => a.id === allianceId)) {
      setCustomAlliances(prev => prev.map(a => a.id === allianceId ? updatedAlliance : a));
    }

    setUserAllianceId(allianceId);
    toast.success(`Joined ${alliance.name}!`);
    setShowJoinDialog(false);
  };

  const handleLeaveAlliance = () => {
    if (!userAlliance) return;
    setUserAllianceId(null);
    toast.info(`Left ${userAlliance.name}`);
    setShowLeaveDialog(false);
  };

  const resetForm = () => {
    setFormName('');
    setFormTag('');
    setFormDescription('');
    setFormColor('#06b6d4');
    setFormLogo('');
    setFormLogoUrl(null);
    setFormLogoType('emoji');
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'leader': return 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30';
      case 'officer': return 'bg-purple-500/15 text-purple-400 border-purple-500/30';
      case 'founder': return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
      default: return 'bg-gray-500/15 text-gray-400 border-gray-500/30';
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'leader': return <Crown className="w-3 h-3" />;
      case 'officer': return <Shield className="w-3 h-3" />;
      case 'founder': return <Award className="w-3 h-3" />;
      default: return <Users className="w-3 h-3" />;
    }
  };

  // ============================================
  // RENDER: My Alliance View (if user is in one)
  // ============================================
  if (userAlliance) {
    const isLeader = userAlliance.members.some(
      m => m.airlineIata === gameState.airline.iata && (m.role === 'leader' || m.role === 'founder')
    );

    return (
      <div className="space-y-6">
        {/* Alliance Header */}
        <Card className="bg-gradient-to-br from-[#0c1018] to-[#111827] border-[#1a1f2e] overflow-hidden">
          {/* Banner gradient */}
          <div
            className="h-24 relative"
            style={{
              background: `linear-gradient(135deg, ${userAlliance.color}20, ${userAlliance.color}08, transparent)`,
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-[#0c1018] to-transparent" />
          </div>

          <div className="px-6 pb-6 -mt-10 relative">
            <div className="flex flex-col sm:flex-row items-start gap-5">
              {/* Logo */}
              <div
                className="w-20 h-20 rounded-2xl flex items-center justify-center shadow-2xl border-4 border-[#0c1018] shrink-0 overflow-hidden"
                style={{ backgroundColor: `${userAlliance.color}15`, boxShadow: `0 0 40px ${userAlliance.color}30` }}
              >
                {userAlliance.logoUrl && !userAlliance.logoUrl.startsWith('https://example') ? (
                  <img src={userAlliance.logoUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-4xl">{userAlliance.logo}</span>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 flex-wrap mb-1">
                  <h1 className="text-2xl font-bold text-white">{userAlliance.name}</h1>
                  <Badge className="bg-white/5 text-gray-300 border-white/10 border font-mono text-xs">
                    [{userAlliance.tag}]
                  </Badge>
                </div>
                <p className="text-sm text-gray-500 mb-2 line-clamp-2">{userAlliance.description}</p>
                <div className="flex items-center gap-4 text-xs text-gray-500 flex-wrap">
                  <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {userAlliance.members.length} members</span>
                  <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Founded {userAlliance.founded}</span>
                  <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {userAlliance.headquarters}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {isLeader && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setShowSettingsModal(true)}
                    className="border-[#1e2538] text-gray-400 hover:text-white hover:bg-white/5 w-8 h-8 p-0"
                  >
                    <Settings className="w-4 h-4" />
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => navigate('/alliance-leaderboard')}
                  className="border-amber-500/30 text-amber-400 hover:bg-amber-500/10 gap-1.5"
                >
                  <Trophy className="w-3.5 h-3.5" />
                  Leaderboard
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowLeaveDialog(true)}
                  className="border-red-500/30 text-red-400 hover:bg-red-500/10 gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Leave
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="bg-[#0c1018] border border-[#1a1f2e] p-1 rounded-xl w-full sm:w-auto">
            <TabsTrigger value="overview" className="rounded-lg text-xs data-[state=active]:bg-white/5">Overview</TabsTrigger>
            <TabsTrigger value="members" className="rounded-lg text-xs data-[state=active]:bg-white/5">Members</TabsTrigger>
            <TabsTrigger value="staff" className="rounded-lg text-xs data-[state=active]:bg-white/5">
              <Briefcase className="w-3 h-3 mr-1" />
              Staff
            </TabsTrigger>
            <TabsTrigger value="map" className="rounded-lg text-xs data-[state=active]:bg-white/5">Route Map</TabsTrigger>
            <TabsTrigger value="logs" className="rounded-lg text-xs data-[state=active]:bg-white/5">
              <ScrollText className="w-3 h-3 mr-1" />
              Logs
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-5 mt-5">
            {/* Stats row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { icon: <Users className="w-4 h-4" />, label: 'Members', value: userAlliance.members.length, color: 'cyan' },
                { icon: <Plane className="w-4 h-4" />, label: 'Total Fleet', value: userAlliance.members.reduce((s, m) => s + (m.fleet || 0), 0) || '—', color: 'blue' },
                { icon: <Route className="w-4 h-4" />, label: 'Total Routes', value: userAlliance.members.reduce((s, m) => s + (m.routes || 0), 0) || '—', color: 'purple' },
                { icon: <Globe className="w-4 h-4" />, label: 'Hubs', value: userAlliance.members.filter(m => m.hub).length || '—', color: 'emerald' },
              ].map(s => (
                <Card key={s.label} className="bg-[#0c1018] border-[#1a1f2e] p-4 text-center">
                  <div className={`text-${s.color}-400 flex items-center justify-center mb-2`}>{s.icon}</div>
                  <div className="text-xl font-bold text-white">{s.value}</div>
                  <div className="text-[10px] text-gray-600">{s.label}</div>
                </Card>
              ))}
            </div>

            {/* Description */}
            <Card className="bg-[#0c1018] border-[#1a1f2e] p-5">
              <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                <FileText className="w-4 h-4 text-gray-400" />
                About
              </h3>
              <p className="text-sm text-gray-400 leading-relaxed">{userAlliance.description}</p>
            </Card>

            {/* Alliance Bonuses & Settings */}
            <AllianceBonusesCard
              alliance={userAlliance}
              isLeader={isLeader}
            />
          </TabsContent>

          {/* Members Tab */}
          <TabsContent value="members" className="space-y-3 mt-5">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-bold text-white">{userAlliance.members.length} Members</h3>
              {isLeader && (
                <Button size="sm" className="bg-cyan-600 hover:bg-cyan-500 text-white gap-1.5 text-xs h-8">
                  <UserPlus className="w-3.5 h-3.5" />
                  Invite
                </Button>
              )}
            </div>

            <div className="space-y-2">
              {userAlliance.members
                .sort((a, b) => {
                  const order = { leader: 0, founder: 1, officer: 2, member: 3 };
                  return (order[a.role] || 3) - (order[b.role] || 3);
                })
                .map(member => (
                  <Card key={member.airlineIata} className="bg-[#0c1018] border-[#1a1f2e] p-4 hover:border-cyan-500/20 transition-all">
                    <div className="flex items-center gap-4">
                      {/* Avatar */}
                      <div className="w-11 h-11 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-[#1e2538] rounded-xl flex items-center justify-center shrink-0 overflow-hidden">
                        {member.airlineLogo && member.airlineLogo.startsWith('data:') ? (
                          <img src={member.airlineLogo} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-lg">{member.airlineLogo || '✈️'}</span>
                        )}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-white font-medium text-sm">{member.airlineName}</span>
                          <span className="text-[10px] font-mono text-gray-600">{member.airlineIata}</span>
                          <Badge className={`${getRoleBadge(member.role)} border text-[9px] px-1.5 py-0 gap-0.5`}>
                            {getRoleIcon(member.role)}
                            {member.role}
                          </Badge>
                        </div>
                        {member.ownerName && (
                          <div className="flex items-center gap-1 mt-0.5 text-[10px] text-gray-500">
                            <User className="w-3 h-3" />
                            <span>{member.ownerName}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-3 mt-1 text-[10px] text-gray-600">
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> Joined {new Date(member.joinedDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
                          {member.hub && (
                            <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {member.hub}</span>
                          )}
                          {member.fleet != null && (
                            <span className="flex items-center gap-1"><Plane className="w-3 h-3" /> {member.fleet}</span>
                          )}
                          {member.routes != null && (
                            <span className="flex items-center gap-1"><Route className="w-3 h-3" /> {member.routes}</span>
                          )}
                        </div>
                      </div>

                      {/* Transfer Leadership (only for leader, on non-self members) */}
                      {isLeader && member.airlineIata !== gameState.airline.iata && member.role !== 'leader' && member.role !== 'founder' && (
                        <button
                          onClick={() => { setTransferTarget(member); setShowTransferDialog(true); }}
                          className="shrink-0 w-8 h-8 rounded-lg bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-yellow-400 hover:bg-yellow-500/20 transition-all"
                          title="Transfer leadership"
                        >
                          <ArrowRightLeft className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </Card>
                ))}
            </div>
          </TabsContent>

          {/* Staff Tab */}
          <TabsContent value="staff" className="mt-5">
            <AllianceStaffManager
              allianceId={userAlliance.id}
              members={userAlliance.members}
              isLeader={isLeader}
              playerIata={gameState.airline.iata}
              allianceColor={userAlliance.color}
            />
          </TabsContent>

          {/* Route Map Tab */}
          <TabsContent value="map" className="mt-5 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Globe className="w-4 h-4 text-cyan-400" />
              Alliance Network Map
            </h3>
            <AllianceWorldMap members={userAlliance.members} allianceColor={userAlliance.color} />
          </TabsContent>

          {/* Logs Tab */}
          <TabsContent value="logs" className="mt-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <ScrollText className="w-4 h-4 text-cyan-400" />
                Alliance Activity Log
              </h3>
            </div>

            <Card className="bg-[#0c1018] border-[#1a1f2e] p-0 overflow-hidden">
              <div className="divide-y divide-[#141927]">
                {(() => {
                  const now = new Date();
                  const fmtDate = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' ' + d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
                  const fmtRel = (d: Date) => {
                    const days = Math.floor((now.getTime() - d.getTime()) / 864e5);
                    if (days === 0) return 'Today';
                    if (days === 1) return 'Yesterday';
                    if (days < 7) return `${days}d ago`;
                    return `${Math.floor(days / 7)}w ago`;
                  };
                  type L = { id: string; icon: React.ReactNode; color: string; title: string; desc: string; actor: string; date: Date; badge?: string; bc?: string };
                  const logs: L[] = [];

                  logs.push({ id: 'cr', icon: <Plus className="w-3.5 h-3.5" />, color: 'cyan', title: 'Alliance Created', desc: `${userAlliance.name} [${userAlliance.tag}] founded. HQ: ${userAlliance.headquarters}`, actor: 'System', date: new Date(now.getTime() - 30 * 864e5), badge: 'Genesis', bc: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/25' });

                  userAlliance.members.forEach((m, i) => {
                    logs.push({ id: `j-${m.airlineIata}`, icon: <UserPlus className="w-3.5 h-3.5" />, color: 'emerald', title: `${m.airlineName} joined`, desc: `Joined as ${m.role}${m.hub ? ` · Hub: ${m.hub}` : ''} · ${m.fleet ?? 0} aircraft · ${m.routes ?? 0} routes`, actor: m.airlineName, date: new Date(now.getTime() - (28 - i * 3) * 864e5), badge: (m.role === 'leader' || m.role === 'founder') ? 'Founder' : 'Member', bc: (m.role === 'leader' || m.role === 'founder') ? 'bg-yellow-500/15 text-yellow-400 border-yellow-500/25' : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25' });
                  });

                  userAlliance.members.filter(m => m.hub).forEach((m, i) => {
                    logs.push({ id: `h-${m.airlineIata}`, icon: <Building2 className="w-3.5 h-3.5" />, color: 'purple', title: `Hub registered: ${m.hub}`, desc: `${m.airlineName} registered ${m.hub} as alliance hub (+8% revenue)`, actor: m.airlineName, date: new Date(now.getTime() - (25 - i * 4) * 864e5) });
                  });

                  const cs = loadAllianceSettings(userAlliance.id);
                  if (cs.codeshareEnabled) {
                    logs.push({ id: 'cs', icon: <Handshake className="w-3.5 h-3.5" />, color: 'amber', title: 'Codeshare Agreement Activated', desc: 'Qualifying routes now receive +5% bonus revenue from partner sales', actor: userAlliance.members.find(m => m.role === 'leader' || m.role === 'founder')?.airlineName || 'Leader', date: new Date(now.getTime() - 12 * 864e5), badge: 'Codeshare', bc: 'bg-amber-500/15 text-amber-400 border-amber-500/25' });
                  }

                  userAlliance.members.filter(m => m.contribution > 0).forEach(m => {
                    logs.push({ id: `c-${m.airlineIata}`, icon: <Trophy className="w-3.5 h-3.5" />, color: 'yellow', title: 'Contribution milestone', desc: `${m.airlineName} reached ${m.contribution.toLocaleString()} pts`, actor: m.airlineName, date: new Date(now.getTime() - 5 * 864e5), badge: `${m.contribution.toLocaleString()} pts`, bc: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/25' });
                  });

                  const tr = userAlliance.members.reduce((s, m) => s + (m.routes || 0), 0);
                  if (tr > 5) {
                    logs.push({ id: 'rm', icon: <Route className="w-3.5 h-3.5" />, color: 'blue', title: `Network: ${tr} combined routes`, desc: 'Growing connectivity boosts passenger flow for all members', actor: 'System', date: new Date(now.getTime() - 3 * 864e5), badge: 'Milestone', bc: 'bg-blue-500/15 text-blue-400 border-blue-500/25' });
                  }

                  logs.push({ id: 'wr', icon: <Megaphone className="w-3.5 h-3.5" />, color: 'cyan', title: 'Weekly Alliance Report', desc: `Members: ${userAlliance.members.length} · Fleet: ${userAlliance.members.reduce((s, m) => s + (m.fleet || 0), 0)} · Hubs: ${userAlliance.members.filter(m => m.hub).length} · Operational`, actor: 'System', date: new Date(now.getTime() - 1 * 864e5) });

                  const cm: Record<string, { bg: string; tx: string }> = { cyan: { bg: 'bg-cyan-500/10', tx: 'text-cyan-400' }, emerald: { bg: 'bg-emerald-500/10', tx: 'text-emerald-400' }, purple: { bg: 'bg-purple-500/10', tx: 'text-purple-400' }, amber: { bg: 'bg-amber-500/10', tx: 'text-amber-400' }, yellow: { bg: 'bg-yellow-500/10', tx: 'text-yellow-400' }, blue: { bg: 'bg-blue-500/10', tx: 'text-blue-400' } };
                  const sorted = logs.sort((a, b) => b.date.getTime() - a.date.getTime());

                  return sorted.map((l, idx) => {
                    const c = cm[l.color] || cm.cyan;
                    return (
                      <div key={l.id} className="flex gap-4 px-5 py-4 hover:bg-white/[0.015] transition-colors">
                        <div className="flex flex-col items-center shrink-0 pt-0.5">
                          <div className={`w-8 h-8 rounded-lg ${c.bg} flex items-center justify-center ${c.tx}`}>{l.icon}</div>
                          {idx < sorted.length - 1 && <div className="w-px flex-1 bg-[#1a1f2e] mt-2" />}
                        </div>
                        <div className="flex-1 min-w-0 pb-1">
                          <div className="flex items-center gap-2 flex-wrap mb-0.5">
                            <span className="text-sm text-white font-medium">{l.title}</span>
                            {l.badge && <Badge className={`${l.bc} border text-[9px] px-1.5 py-0`}>{l.badge}</Badge>}
                          </div>
                          <p className="text-xs text-gray-500 leading-relaxed mb-1.5">{l.desc}</p>
                          <div className="flex items-center gap-3 text-[10px] text-gray-600">
                            <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{fmtDate(l.date)}</span>
                            <span className="text-gray-700">·</span>
                            <span>{fmtRel(l.date)}</span>
                            <span className="text-gray-700">·</span>
                            <span className={c.tx}>{l.actor}</span>
                          </div>
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Leave Dialog */}
        <Dialog open={showLeaveDialog} onOpenChange={setShowLeaveDialog}>
          <DialogContent className="bg-[#0f1420] border-[#1e2538] text-white max-w-sm">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-400" />
                Leave Alliance
              </DialogTitle>
              <DialogDescription className="text-gray-400">
                Are you sure you want to leave <strong className="text-white">{userAlliance.name}</strong>? You will lose all alliance benefits.
              </DialogDescription>
            </DialogHeader>
            <div className="flex gap-3 pt-2">
              <Button
                className="flex-1 bg-red-600 hover:bg-red-500 text-white"
                onClick={handleLeaveAlliance}
              >
                Leave Alliance
              </Button>
              <Button
                variant="outline"
                className="flex-1 border-[#1e2538] text-gray-400 hover:text-white"
                onClick={() => setShowLeaveDialog(false)}
              >
                Cancel
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Transfer Leadership Dialog */}
        <Dialog open={showTransferDialog} onOpenChange={setShowTransferDialog}>
          <DialogContent className="bg-[#0f1420] border-[#1e2538] text-white max-w-sm">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <ArrowRightLeft className="w-5 h-5 text-yellow-400" />
                Transfer Leadership
              </DialogTitle>
              <DialogDescription className="text-gray-400">
                Transfer alliance leadership to <strong className="text-white">{transferTarget?.airlineName}</strong>? You will become a regular member.
              </DialogDescription>
            </DialogHeader>

            {transferTarget && (
              <div className="bg-[#0a0d14] rounded-lg p-3 border border-[#141927] flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-yellow-500/10 to-amber-500/10 border border-yellow-500/20 rounded-lg flex items-center justify-center">
                  <Crown className="w-5 h-5 text-yellow-400" />
                </div>
                <div className="flex-1">
                  <div className="text-sm text-white font-medium">{transferTarget.airlineName}</div>
                  <div className="text-[10px] text-gray-500 font-mono">{transferTarget.airlineIata} {transferTarget.hub && `· Hub: ${transferTarget.hub}`}</div>
                </div>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <Button
                className="flex-1 bg-yellow-600 hover:bg-yellow-500 text-white"
                onClick={() => {
                  if (!transferTarget || !userAlliance) return;
                  // For now show toast — in full implementation would update custom alliance members
                  toast.success(`Leadership transferred to ${transferTarget.airlineName}`, {
                    description: 'You are now a regular member of the alliance',
                  });
                  setShowTransferDialog(false);
                  setTransferTarget(null);
                }}
              >
                <Crown className="w-4 h-4 mr-2" />
                Transfer Leadership
              </Button>
              <Button
                variant="outline"
                className="flex-1 border-[#1e2538] text-gray-400 hover:text-white"
                onClick={() => { setShowTransferDialog(false); setTransferTarget(null); }}
              >
                Cancel
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Alliance Settings Modal */}
        <AllianceSettingsModal
          open={showSettingsModal}
          onOpenChange={setShowSettingsModal}
          alliance={userAlliance}
          isLeader={isLeader}
        />
      </div>
    );
  }

  // ============================================
  // RENDER: Browse Alliances (not in any alliance)
  // ============================================
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Alliances</h1>
          <p className="text-sm text-gray-500 mt-1">Join an alliance or create your own for $5M</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => navigate('/alliance-leaderboard')}
            className="border-amber-500/30 text-amber-400 hover:bg-amber-500/10 gap-2"
          >
            <Trophy className="w-4 h-4" />
            Leaderboard
          </Button>
          <Button
            onClick={() => setShowCreateDialog(true)}
            className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white gap-2"
          >
            <Plus className="w-4 h-4" />
            Create Alliance
            <Badge className="bg-white/10 text-white/80 border-none text-[10px] ml-1">
              $5M
            </Badge>
          </Button>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          type="text"
          placeholder="Search alliances by name or tag..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="w-full bg-[#0c1018] border border-[#1a1f2e] rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:ring-1 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all"
        />
      </div>

      {/* Alliance List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredAlliances.map(alliance => (
          <Card
            key={alliance.id}
            className="bg-[#0c1018] border-[#1a1f2e] hover:border-cyan-500/20 transition-all group overflow-hidden"
          >
            {/* Top color bar */}
            <div className="h-1" style={{ backgroundColor: `${alliance.color}40` }} />

            <div className="p-5">
              {/* Header */}
              <div className="flex items-start gap-4 mb-4">
                <div
                  className="w-14 h-14 rounded-xl flex items-center justify-center shrink-0 border overflow-hidden"
                  style={{
                    backgroundColor: `${alliance.color}10`,
                    borderColor: `${alliance.color}25`,
                  }}
                >
                  {alliance.logoUrl && !alliance.logoUrl.startsWith('https://example') ? (
                    <img src={alliance.logoUrl} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-2xl">{alliance.logo}</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-0.5">
                    <h3 className="text-white font-bold">{alliance.name}</h3>
                    <span className="text-[10px] font-mono text-gray-500 bg-[#1a1f2e] px-1.5 py-0.5 rounded">[{alliance.tag}]</span>
                  </div>
                  <p className="text-xs text-gray-500 line-clamp-1">{alliance.description}</p>
                </div>
                {alliance.type === 'major' && (
                  <Badge className="bg-yellow-500/10 text-yellow-400 border-yellow-500/20 border text-[9px] shrink-0">
                    {alliance.type}
                  </Badge>
                )}
              </div>

              {/* Stats */}
              <div className="flex items-center gap-4 text-xs text-gray-500 mb-4">
                <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {alliance.members.length} members</span>
                <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {alliance.founded}</span>
                <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {alliance.headquarters}</span>
              </div>

              {/* Members preview */}
              <div className="flex items-center gap-1.5 mb-4">
                {alliance.members.slice(0, 6).map(m => (
                  <div
                    key={m.airlineIata}
                    className="w-8 h-8 bg-[#1a1f2e] border border-[#2a2f3e] rounded-lg flex items-center justify-center text-[10px] font-mono text-gray-400"
                    title={m.airlineName}
                  >
                    {m.airlineIata}
                  </div>
                ))}
                {alliance.members.length > 6 && (
                  <div className="w-8 h-8 bg-[#1a1f2e] border border-[#2a2f3e] rounded-lg flex items-center justify-center text-[10px] text-gray-500">
                    +{alliance.members.length - 6}
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <Button
                  className="flex-1 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white gap-1.5 text-xs h-9"
                  onClick={() => {
                    setSelectedAllianceId(alliance.id);
                    setShowJoinDialog(true);
                  }}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Join Alliance
                </Button>
                <Button
                  variant="outline"
                  className="border-[#1e2538] text-gray-400 hover:text-white gap-1.5 text-xs h-9"
                  onClick={() => navigate(`/alliance/${alliance.id}`)}
                >
                  <Eye className="w-3.5 h-3.5" />
                  Details
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {filteredAlliances.length === 0 && (
        <div className="text-center py-16">
          <Globe className="w-12 h-12 text-gray-700 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-500 mb-2">No alliances found</h3>
          <p className="text-sm text-gray-600 mb-4">Try a different search or create your own alliance</p>
          <Button onClick={() => setShowCreateDialog(true)} className="bg-cyan-600 hover:bg-cyan-500 text-white gap-2">
            <Plus className="w-4 h-4" />
            Create Alliance
          </Button>
        </div>
      )}

      {/* Join Alliance Dialog */}
      <Dialog open={showJoinDialog} onOpenChange={setShowJoinDialog}>
        <DialogContent className="bg-[#0f1420] border-[#1e2538] text-white max-w-sm">
          <DialogHeader>
            <DialogTitle>Join Alliance</DialogTitle>
            <DialogDescription className="text-gray-400">
              Join <strong className="text-white">{allAlliances.find(a => a.id === selectedAllianceId)?.name}</strong>?
            </DialogDescription>
          </DialogHeader>

          {selectedAllianceId && (() => {
            const a = allAlliances.find(al => al.id === selectedAllianceId);
            if (!a) return null;
            const meetsRep = gameState.reputation >= a.requirements.minReputation;
            const meetsFleet = (gameState.fleet?.length || 0) >= a.requirements.minFleetSize;
            const meetsRoutes = (gameState.routes?.length || 0) >= a.requirements.minRoutes;
            const meetsAll = meetsRep && meetsFleet && meetsRoutes;

            return (
              <div className="space-y-4">
                {/* Requirements check */}
                <div className="space-y-2">
                  {[
                    { label: 'Reputation', current: gameState.reputation, required: a.requirements.minReputation, met: meetsRep },
                    { label: 'Fleet Size', current: gameState.fleet?.length || 0, required: a.requirements.minFleetSize, met: meetsFleet },
                    { label: 'Active Routes', current: gameState.routes?.length || 0, required: a.requirements.minRoutes, met: meetsRoutes },
                  ].map(r => (
                    <div key={r.label} className="flex items-center justify-between text-sm bg-[#0a0d14] rounded-lg px-3 py-2 border border-[#141927]">
                      <span className="text-gray-400">{r.label}</span>
                      <div className="flex items-center gap-2">
                        <span className={r.met ? 'text-green-400' : 'text-red-400'}>
                          {r.current} / {r.required}
                        </span>
                        {r.met ? (
                          <CheckCircle2 className="w-4 h-4 text-green-400" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-red-400" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex gap-3">
                  <Button
                    className="flex-1 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white disabled:opacity-40"
                    onClick={() => handleJoinAlliance(selectedAllianceId)}
                    disabled={!meetsAll}
                  >
                    {meetsAll ? 'Join Alliance' : 'Requirements Not Met'}
                  </Button>
                  <Button variant="outline" className="border-[#1e2538] text-gray-400" onClick={() => setShowJoinDialog(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>

      {/* Create Alliance Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={(open) => { setShowCreateDialog(open); if (!open) resetForm(); }}>
        <DialogContent className="bg-[#0f1420] border-[#1e2538] text-white max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5 text-cyan-400" />
              Create New Alliance
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Establish your own airline alliance. Cost: <strong className="text-yellow-400">${(ALLIANCE_CREATION_COST / 1_000_000).toFixed(0)}M</strong>
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
            {/* Name */}
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">Alliance Name *</label>
              <input
                type="text"
                placeholder="Pacific Sky Alliance"
                value={formName}
                onChange={e => setFormName(e.target.value)}
                maxLength={40}
                className="w-full bg-[#0a0d14] border border-[#1e2538] rounded-lg px-3 py-2 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
              />
            </div>

            {/* Tag */}
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block flex items-center gap-1">
                <Hash className="w-3 h-3" />
                Alliance Tag * <span className="text-gray-600">(2-5 chars)</span>
              </label>
              <input
                type="text"
                placeholder="PSA"
                value={formTag}
                onChange={e => setFormTag(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5))}
                maxLength={5}
                className="w-full bg-[#0a0d14] border border-[#1e2538] rounded-lg px-3 py-2 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:ring-1 focus:ring-cyan-500/50 font-mono tracking-wider"
              />
            </div>

            {/* Description */}
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block flex items-center gap-1">
                <FileText className="w-3 h-3" />
                Description
              </label>
              <textarea
                placeholder="Tell other players about your alliance goals..."
                value={formDescription}
                onChange={e => setFormDescription(e.target.value)}
                maxLength={200}
                rows={3}
                className="w-full bg-[#0a0d14] border border-[#1e2538] rounded-lg px-3 py-2 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:ring-1 focus:ring-cyan-500/50 resize-none"
              />
              <span className="text-[10px] text-gray-600">{formDescription.length}/200</span>
            </div>

            {/* Logo */}
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">Alliance Logo</label>
              <div className="flex gap-2 mb-3">
                <button
                  type="button"
                  onClick={() => setFormLogoType('emoji')}
                  className={`flex-1 px-3 py-2 rounded-lg border text-xs transition-all ${
                    formLogoType === 'emoji'
                      ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400'
                      : 'bg-[#0a0d14] border-[#1e2538] text-gray-500 hover:border-cyan-500/20'
                  }`}
                >
                  Emoji
                </button>
                <button
                  type="button"
                  onClick={() => setFormLogoType('upload')}
                  className={`flex-1 px-3 py-2 rounded-lg border text-xs transition-all flex items-center justify-center gap-1.5 ${
                    formLogoType === 'upload'
                      ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400'
                      : 'bg-[#0a0d14] border-[#1e2538] text-gray-500 hover:border-cyan-500/20'
                  }`}
                >
                  <Camera className="w-3.5 h-3.5" />
                  Upload
                </button>
              </div>

              {formLogoType === 'emoji' ? (
                <input
                  type="text"
                  placeholder="🛩️"
                  value={formLogo}
                  onChange={e => setFormLogo(e.target.value)}
                  maxLength={2}
                  className="w-full bg-[#0a0d14] border border-[#1e2538] rounded-lg px-3 py-3 text-2xl text-center text-white placeholder:text-gray-600 focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
                />
              ) : (
                <div>
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full bg-[#0a0d14] border border-dashed border-[#1e2538] rounded-lg p-6 flex flex-col items-center gap-2 cursor-pointer hover:border-cyan-500/30 transition-all"
                  >
                    {formLogoUrl ? (
                      <div className="relative">
                        <img src={formLogoUrl} alt="Logo" className="w-16 h-16 rounded-xl object-cover" />
                        <button
                          onClick={(e) => { e.stopPropagation(); setFormLogoUrl(null); }}
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center"
                        >
                          <X className="w-3 h-3 text-white" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <Camera className="w-6 h-6 text-gray-600" />
                        <span className="text-xs text-gray-500">Click to upload logo (max 2MB)</span>
                      </>
                    )}
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/gif,image/webp"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </div>
              )}
            </div>

            {/* Color */}
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">Alliance Color</label>
              <div className="flex gap-2 flex-wrap">
                {['#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#ef4444', '#f97316'].map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setFormColor(c)}
                    className={`w-8 h-8 rounded-lg border-2 transition-all ${formColor === c ? 'border-white scale-110' : 'border-transparent opacity-60 hover:opacity-100'}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            {/* Preview */}
            {(formName || formTag || formLogo || formLogoUrl) && (
              <div className="bg-[#0a0d14] border border-[#1e2538] rounded-xl p-4">
                <div className="text-[10px] text-gray-600 mb-2">Preview</div>
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center overflow-hidden border"
                    style={{ backgroundColor: `${formColor}15`, borderColor: `${formColor}30` }}
                  >
                    {formLogoType === 'upload' && formLogoUrl ? (
                      <img src={formLogoUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-2xl">{formLogo || '️'}</span>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-white font-bold text-sm">{formName || 'Alliance Name'}</span>
                      {formTag && (
                        <span className="text-[10px] font-mono text-gray-500 bg-[#1a1f2e] px-1.5 py-0.5 rounded">[{formTag}]</span>
                      )}
                    </div>
                    <div className="text-[10px] text-gray-500">1 member · Founded {gameState.date.year}</div>
                  </div>
                </div>
              </div>
            )}

            {/* Cost warning */}
            <div className={`flex items-center gap-3 p-3 rounded-lg border ${
              gameState.cash >= ALLIANCE_CREATION_COST
                ? 'bg-green-500/5 border-green-500/15'
                : 'bg-red-500/5 border-red-500/15'
            }`}>
              <DollarSign className={`w-5 h-5 shrink-0 ${
                gameState.cash >= ALLIANCE_CREATION_COST ? 'text-green-400' : 'text-red-400'
              }`} />
              <div>
                <div className="text-xs text-gray-300">
                  Creation cost: <strong className="text-yellow-400">${(ALLIANCE_CREATION_COST / 1_000_000).toFixed(0)}M</strong>
                </div>
                <div className={`text-[10px] ${
                  gameState.cash >= ALLIANCE_CREATION_COST ? 'text-green-400' : 'text-red-400'
                }`}>
                  Your balance: ${(gameState.cash / 1_000_000).toFixed(1)}M
                  {gameState.cash < ALLIANCE_CREATION_COST && ' — Insufficient funds'}
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2 border-t border-[#1e2538]">
            <Button
              className="flex-1 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white disabled:opacity-40"
              onClick={handleCreateAlliance}
              disabled={!formName.trim() || !formTag.trim() || gameState.cash < ALLIANCE_CREATION_COST}
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Alliance — ${(ALLIANCE_CREATION_COST / 1_000_000).toFixed(0)}M
            </Button>
            <Button
              variant="outline"
              className="border-[#1e2538] text-gray-400 hover:text-white"
              onClick={() => { setShowCreateDialog(false); resetForm(); }}
            >
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}