import { useParams, useNavigate } from 'react-router';
import { alliances as defaultAlliances, Alliance, airports } from '../data/gameData';
import { useGame } from '../contexts/GameContext';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Users,
  Shield,
  TrendingUp,
  Building2,
  Calendar,
  Star,
  CheckCircle2,
  AlertTriangle,
  Handshake,
  Award,
  Globe,
  Plane,
  DollarSign,
  MapPin,
  Clock,
  Route,
  Crown,
  Settings,
  UserPlus,
  FileText,
  Hash,
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../components/ui/dialog';
import { toast } from 'sonner';

// Simple Route Map (same as in Alliances page)
function AllianceRouteMap({ members }: { members: any[] }) {
  const memberHubs = members
    .filter((m: any) => m.hub)
    .map((m: any) => {
      const airport = airports.find(a => a.code === m.hub);
      return airport ? { ...m, lat: airport.lat, lng: airport.lng, code: airport.code } : null;
    })
    .filter(Boolean) as any[];

  const toSVG = (lat: number, lng: number) => ({
    x: ((lng + 180) / 360) * 800,
    y: ((90 - lat) / 180) * 400,
  });

  return (
    <div className="relative bg-[#080c14] rounded-xl border border-[#1a1f2e] overflow-hidden">
      <svg viewBox="0 0 800 400" className="w-full h-auto" style={{ minHeight: 180 }}>
        {[...Array(9)].map((_, i) => (
          <line key={`h${i}`} x1={0} y1={i * 50} x2={800} y2={i * 50} stroke="#1a1f2e" strokeWidth={0.5} />
        ))}
        {[...Array(17)].map((_, i) => (
          <line key={`v${i}`} x1={i * 50} y1={0} x2={i * 50} y2={400} stroke="#1a1f2e" strokeWidth={0.5} />
        ))}
        {memberHubs.map((hub: any, i: number) =>
          memberHubs.slice(i + 1).map((hub2: any, j: number) => {
            const from = toSVG(hub.lat, hub.lng);
            const to = toSVG(hub2.lat, hub2.lng);
            return <line key={`r-${i}-${j}`} x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="rgba(6,182,212,0.15)" strokeWidth={1} strokeDasharray="4 4" />;
          })
        )}
        {memberHubs.map((hub: any) => {
          const pos = toSVG(hub.lat, hub.lng);
          return (
            <g key={hub.airlineIata}>
              <circle cx={pos.x} cy={pos.y} r={8} fill="rgba(6,182,212,0.15)" />
              <circle cx={pos.x} cy={pos.y} r={4} fill="rgba(6,182,212,0.4)" />
              <circle cx={pos.x} cy={pos.y} r={2.5} fill="#06b6d4" />
              <text x={pos.x} y={pos.y - 10} textAnchor="middle" fill="#9ca3af" fontSize={8} fontFamily="monospace">{hub.code}</text>
            </g>
          );
        })}
      </svg>
      {memberHubs.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center text-gray-600 text-sm">
          <Globe className="w-5 h-5 mr-2 opacity-40" />
          No hub data available
        </div>
      )}
    </div>
  );
}

export function AllianceDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { gameState } = useGame();
  const [showJoinDialog, setShowJoinDialog] = useState(false);

  // Load custom alliances
  const customAlliances: Alliance[] = (() => {
    try {
      const saved = localStorage.getItem('fm_custom_alliances');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  })();

  const allAlliances = [...defaultAlliances, ...customAlliances];
  const alliance = allAlliances.find(a => a.id === id);
  const userAllianceId = localStorage.getItem('fm_user_alliance');
  const isInThisAlliance = userAllianceId === id;
  const isInAnyAlliance = !!userAllianceId;

  if (!alliance) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Globe className="w-12 h-12 text-gray-700 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-400 mb-2">Alliance not found</h2>
          <Button variant="outline" onClick={() => navigate('/alliances')} className="border-[#1e2538] text-gray-400 hover:text-white">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Alliances
          </Button>
        </div>
      </div>
    );
  }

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

  const handleJoin = () => {
    const meetsRep = gameState.reputation >= alliance.requirements.minReputation;
    const meetsFleet = (gameState.fleet?.length || 0) >= alliance.requirements.minFleetSize;
    const meetsRoutes = (gameState.routes?.length || 0) >= alliance.requirements.minRoutes;
    if (meetsRep && meetsFleet && meetsRoutes) {
      localStorage.setItem('fm_user_alliance', alliance.id);
      toast.success(`Joined ${alliance.name}!`);
      navigate('/alliances');
    } else {
      toast.error('You do not meet the requirements');
    }
  };

  return (
    <div className="space-y-6">
      {/* Back button */}
      <Button
        variant="outline"
        size="sm"
        onClick={() => navigate('/alliances')}
        className="border-[#1e2538] text-gray-400 hover:text-white gap-1.5"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back
      </Button>

      {/* Alliance Header */}
      <Card className="bg-gradient-to-br from-[#0c1018] to-[#111827] border-[#1a1f2e] overflow-hidden">
        <div className="h-20 relative" style={{ background: `linear-gradient(135deg, ${alliance.color}20, ${alliance.color}05, transparent)` }}>
          <div className="absolute inset-0 bg-gradient-to-t from-[#0c1018] to-transparent" />
        </div>
        <div className="px-6 pb-6 -mt-8 relative">
          <div className="flex flex-col sm:flex-row items-start gap-5">
            <div
              className="w-20 h-20 rounded-2xl flex items-center justify-center shadow-2xl border-4 border-[#0c1018] shrink-0 overflow-hidden"
              style={{ backgroundColor: `${alliance.color}15`, boxShadow: `0 0 40px ${alliance.color}30` }}
            >
              {alliance.logoUrl && !alliance.logoUrl.startsWith('https://example') ? (
                <img src={alliance.logoUrl} alt="" className="w-full h-full object-cover" />
              ) : (
                <span className="text-4xl">{alliance.logo}</span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 flex-wrap mb-1">
                <h1 className="text-2xl font-bold text-white">{alliance.name}</h1>
                <Badge className="bg-white/5 text-gray-300 border-white/10 border font-mono text-xs">[{alliance.tag}]</Badge>
                <Badge className={`border text-[10px] ${
                  alliance.type === 'major' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                  alliance.type === 'custom' ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' :
                  'bg-blue-500/10 text-blue-400 border-blue-500/20'
                }`}>
                  {alliance.type === 'custom' ? 'Player Alliance' : alliance.type}
                </Badge>
              </div>
              <p className="text-sm text-gray-500 mb-2">{alliance.description}</p>
              <div className="flex items-center gap-4 text-xs text-gray-500 flex-wrap">
                <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {alliance.members.length} members</span>
                <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Founded {alliance.founded}</span>
                <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {alliance.headquarters}</span>
              </div>
            </div>
            <div className="shrink-0">
              {isInThisAlliance ? (
                <Badge className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20 border text-xs">Your Alliance</Badge>
              ) : !isInAnyAlliance ? (
                <Button
                  onClick={() => setShowJoinDialog(true)}
                  className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white gap-1.5"
                >
                  <UserPlus className="w-4 h-4" />
                  Join Alliance
                </Button>
              ) : (
                <Badge className="bg-gray-500/10 text-gray-400 border-gray-500/20 border text-xs">Leave current alliance first</Badge>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Benefits */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Codeshare Bonus', value: `+${alliance.benefits.codeshareBonus}%`, icon: <Handshake className="w-4 h-4" />, color: 'cyan' },
          { label: 'Reputation', value: `+${alliance.benefits.reputationBonus}%`, icon: <Star className="w-4 h-4" />, color: 'purple' },
          { label: 'Fuel Discount', value: `-${alliance.benefits.fuelDiscount}%`, icon: <DollarSign className="w-4 h-4" />, color: 'green' },
          { label: 'Maintenance', value: `-${alliance.benefits.maintenanceDiscount}%`, icon: <Settings className="w-4 h-4" />, color: 'blue' },
        ].map(b => (
          <Card key={b.label} className={`bg-[#0c1018] border-[#1a1f2e] p-4`}>
            <div className={`text-${b.color}-400 flex items-center gap-1.5 mb-2`}>
              {b.icon}
              <span className="text-[10px]">{b.label}</span>
            </div>
            <div className="text-xl font-bold text-white">{b.value}</div>
          </Card>
        ))}
      </div>

      {/* Requirements */}
      <Card className="bg-[#0c1018] border-[#1a1f2e] p-5">
        <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
          <Shield className="w-4 h-4 text-cyan-400" />
          Membership Requirements
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { label: 'Reputation', current: gameState.reputation, required: alliance.requirements.minReputation },
            { label: 'Fleet Size', current: gameState.fleet?.length || 0, required: alliance.requirements.minFleetSize },
            { label: 'Active Routes', current: gameState.routes?.length || 0, required: alliance.requirements.minRoutes },
          ].map(r => {
            const met = r.current >= r.required;
            return (
              <div key={r.label} className="bg-[#0a0d14] rounded-lg p-3 border border-[#141927]">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-gray-400">{r.label}</span>
                  {met ? <CheckCircle2 className="w-4 h-4 text-green-400" /> : <AlertTriangle className="w-4 h-4 text-red-400" />}
                </div>
                <div className="flex items-baseline gap-1">
                  <span className={`text-xl font-bold ${met ? 'text-green-400' : 'text-red-400'}`}>{r.current}</span>
                  <span className="text-gray-600 text-sm">/ {r.required}</span>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Route Map */}
      <Card className="bg-[#0c1018] border-[#1a1f2e] p-5">
        <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
          <Globe className="w-4 h-4 text-cyan-400" />
          Alliance Network
        </h3>
        <AllianceRouteMap members={alliance.members} />
      </Card>

      {/* Members */}
      <Card className="bg-[#0c1018] border-[#1a1f2e] p-5">
        <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
          <Users className="w-4 h-4 text-cyan-400" />
          {alliance.members.length} Member Airlines
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {alliance.members
            .sort((a, b) => {
              const order: Record<string, number> = { leader: 0, founder: 1, officer: 2, member: 3 };
              return (order[a.role] || 3) - (order[b.role] || 3);
            })
            .map(member => (
              <div key={member.airlineIata} className="bg-[#0a0d14] border border-[#141927] rounded-xl p-4 hover:border-cyan-500/15 transition-all">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#111827] border border-[#1e2538] rounded-lg flex items-center justify-center shrink-0 overflow-hidden">
                    {member.airlineLogo && member.airlineLogo.startsWith('data:') ? (
                      <img src={member.airlineLogo} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-sm font-mono text-gray-400">{member.airlineIata}</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm text-white font-medium">{member.airlineName}</span>
                      <Badge className={`${getRoleBadge(member.role)} border text-[9px] px-1.5 py-0 gap-0.5`}>
                        {getRoleIcon(member.role)}
                        {member.role}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3 text-[10px] text-gray-600 mt-0.5">
                      <span>Joined {new Date(member.joinedDate).getFullYear()}</span>
                      <span>{member.contribution.toLocaleString()} pts</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
        </div>
      </Card>

      {/* Join Dialog */}
      <Dialog open={showJoinDialog} onOpenChange={setShowJoinDialog}>
        <DialogContent className="bg-[#0f1420] border-[#1e2538] text-white max-w-sm">
          <DialogHeader>
            <DialogTitle>Join {alliance.name}</DialogTitle>
            <DialogDescription className="text-gray-400">
              Check requirements and confirm to join this alliance.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            {[
              { label: 'Reputation', current: gameState.reputation, required: alliance.requirements.minReputation },
              { label: 'Fleet Size', current: gameState.fleet?.length || 0, required: alliance.requirements.minFleetSize },
              { label: 'Active Routes', current: gameState.routes?.length || 0, required: alliance.requirements.minRoutes },
            ].map(r => {
              const met = r.current >= r.required;
              return (
                <div key={r.label} className="flex items-center justify-between text-sm bg-[#0a0d14] rounded-lg px-3 py-2 border border-[#141927]">
                  <span className="text-gray-400">{r.label}</span>
                  <div className="flex items-center gap-2">
                    <span className={met ? 'text-green-400' : 'text-red-400'}>{r.current} / {r.required}</span>
                    {met ? <CheckCircle2 className="w-4 h-4 text-green-400" /> : <AlertTriangle className="w-4 h-4 text-red-400" />}
                  </div>
                </div>
              );
            })}
            <div className="flex gap-3 pt-2">
              <Button
                className="flex-1 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white disabled:opacity-40"
                onClick={handleJoin}
                disabled={
                  gameState.reputation < alliance.requirements.minReputation ||
                  (gameState.fleet?.length || 0) < alliance.requirements.minFleetSize ||
                  (gameState.routes?.length || 0) < alliance.requirements.minRoutes
                }
              >
                Join Alliance
              </Button>
              <Button variant="outline" className="border-[#1e2538] text-gray-400" onClick={() => setShowJoinDialog(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
