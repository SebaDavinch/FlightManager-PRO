import { useParams, useNavigate } from 'react-router';
import { Alliance, AllianceMember } from '../data/gameData';
import { useGame } from '../contexts/GameContext';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { useState } from 'react';
import {
  ArrowLeft,
  Users,
  Shield,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  Award,
  Globe,
  MapPin,
  Crown,
  UserPlus,
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../components/ui/dialog';
import { toast } from 'sonner';
import { AllianceWorldMap } from '../components/AllianceWorldMap';
import { useEffect } from 'react';
import { listAlliancesFromCollection, AllianceRecord, getSessionAllianceId, joinAllianceInCollection } from '../utils/alliancesApi';

export function AllianceDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { gameState } = useGame();
  const [showJoinDialog, setShowJoinDialog] = useState(false);
  const [collectionAlliance, setCollectionAlliance] = useState<Alliance | null>(null);

  const buildTagFromName = (name: string) => {
    const chars = name
      .toUpperCase()
      .replace(/[^A-Z0-9\s]/g, '')
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part[0])
      .join('')
      .slice(0, 4);
    if (chars.length >= 2) return chars;
    const compact = name.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3);
    return compact || 'AL';
  };

  const mapCollectionAllianceToView = (record: AllianceRecord): Alliance => {
    const members = (record.members_details || []).map((member) => ({
      airlineIata: (member.airline_iata || buildTagFromName(member.airline_name || member.username || 'AL')).slice(0, 3),
      airlineName: member.airline_name || member.username || member.email || 'Airline',
      airlineLogo: member.airline_logo || '✈️',
      ownerName: member.username || member.email?.split('@')[0] || 'Player',
      role: (member.role || 'member') as AllianceMember['role'],
      joinedDate: member.joined_date || `${new Date().getFullYear()}-01-01`,
      contribution: 0,
      hub: member.hub || undefined,
      routes: 0,
      fleet: 0,
    }));

    const founded = record.founded_at ? new Date(record.founded_at).getFullYear() : new Date().getFullYear();

    return {
      id: record.id,
      name: record.alliance_name || 'Alliance',
      tag: (record.tag || buildTagFromName(record.alliance_name || 'Alliance')).toUpperCase(),
      logo: '🤝',
      color: '#06b6d4',
      description: record.alliance_desc || 'Player alliance.',
      founded: Number.isNaN(founded) ? new Date().getFullYear() : founded,
      headquarters: members.find((m) => m.hub)?.hub || gameState.airline.hubAirport || 'N/A',
      members,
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
      creationCost: 5000000,
    };
  };

  const alliance = collectionAlliance;
  const userAllianceId = getSessionAllianceId();
  const isInThisAlliance = userAllianceId === id;
  const isInAnyAlliance = !!userAllianceId;

  useEffect(() => {
    let alive = true;
    const load = async () => {
      if (!id) return;
      try {
        const records = await listAlliancesFromCollection(gameState.server || undefined);
        if (!alive) return;
        const found = (records || []).find((r) => r.id === id);
        if (found) {
          setCollectionAlliance(mapCollectionAllianceToView(found));
        }
      } catch {
        if (alive) setCollectionAlliance(null);
      }
    };
    load();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, gameState.server]);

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

  const handleJoin = async () => {
    const meetsRep = gameState.reputation >= alliance.requirements.minReputation;
    const meetsFleet = (gameState.fleet?.length || 0) >= alliance.requirements.minFleetSize;
    const meetsRoutes = (gameState.routes?.length || 0) >= alliance.requirements.minRoutes;
    if (meetsRep && meetsFleet && meetsRoutes) {
      try {
        await joinAllianceInCollection(alliance.id);
        toast.success(`Joined ${alliance.name}`);
        setShowJoinDialog(false);
        navigate('/my-alliance');
      } catch {
        toast.error('Failed to join alliance');
      }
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
        <AllianceWorldMap members={alliance.members} allianceColor={alliance.color} />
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
