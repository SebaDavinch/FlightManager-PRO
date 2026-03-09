import { useParams, useNavigate } from 'react-router';
import { alliances } from '../data/gameData';
import { useGame } from '../contexts/GameContext';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { 
  ArrowLeft,
  Users, 
  Shield, 
  TrendingUp, 
  Fuel, 
  Wrench, 
  Building2,
  Calendar,
  Star,
  CheckCircle2,
  XCircle,
  Handshake,
  Award,
  Globe,
  Plane
} from 'lucide-react';
import { toast } from 'sonner';

export function AllianceDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { gameState } = useGame();
  
  const alliance = alliances.find(a => a.id === id);

  if (!alliance) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-2">Alliance not found</h2>
          <Button onClick={() => navigate('/alliances')}>
            Back to Alliances
          </Button>
        </div>
      </div>
    );
  }

  const meetsRequirements = gameState.reputation >= alliance.requirements.minReputation;

  const handleJoinRequest = () => {
    if (meetsRequirements) {
      toast.success(`Join request sent to ${alliance.name}`);
      navigate('/alliances');
    } else {
      toast.error('You do not meet the requirements');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={() => navigate('/alliances')}
          className="border-gray-600 text-gray-300 hover:bg-gray-800"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Alliances
        </Button>
      </div>

      {/* Alliance Hero Section */}
      <Card className="bg-gradient-to-br from-[#0f1420] to-[#1a1f2e] border-[#2a2f3e] p-8">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-6">
            <div 
              className="w-32 h-32 rounded-3xl flex items-center justify-center text-6xl shadow-2xl"
              style={{ 
                backgroundColor: `${alliance.color}20`,
                boxShadow: `0 0 60px ${alliance.color}40`
              }}
            >
              {alliance.logo}
            </div>
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-4xl font-bold text-white">{alliance.name}</h1>
                <Badge 
                  variant="outline"
                  className={
                    alliance.type === 'major' ? 'border-yellow-500/50 text-yellow-400' :
                    alliance.type === 'regional' ? 'border-blue-500/50 text-blue-400' :
                    'border-gray-500/50 text-gray-400'
                  }
                >
                  {alliance.type.toUpperCase()}
                </Badge>
              </div>
              <div className="flex items-center gap-4 text-gray-400 mb-2">
                <div className="flex items-center gap-2">
                  <Building2 className="w-5 h-5" />
                  <span>{alliance.headquarters}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  <span>Founded {alliance.founded}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 text-gray-400">
                <Users className="w-5 h-5" />
                <span>{alliance.members.length} Member Airlines</span>
              </div>
            </div>
          </div>

          <Button
            onClick={handleJoinRequest}
            disabled={!meetsRequirements}
            className={`px-8 ${
              meetsRequirements 
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700' 
                : 'bg-gray-700 cursor-not-allowed'
            }`}
          >
            {meetsRequirements ? 'Request to Join' : 'Requirements Not Met'}
          </Button>
        </div>

        {/* Benefits Grid */}
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-[#0a0e1a] rounded-xl p-4 border border-cyan-500/20">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center">
                <Handshake className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <div className="text-xs text-gray-400">Codeshare Bonus</div>
                <div className="text-2xl font-bold text-white">+{alliance.benefits.codeshareBonus}%</div>
              </div>
            </div>
          </div>
          <div className="bg-[#0a0e1a] rounded-xl p-4 border border-purple-500/20">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                <Star className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <div className="text-xs text-gray-400">Reputation Bonus</div>
                <div className="text-2xl font-bold text-white">+{alliance.benefits.reputationBonus}%</div>
              </div>
            </div>
          </div>
          <div className="bg-[#0a0e1a] rounded-xl p-4 border border-green-500/20">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                <Fuel className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <div className="text-xs text-gray-400">Fuel Discount</div>
                <div className="text-2xl font-bold text-white">-{alliance.benefits.fuelDiscount}%</div>
              </div>
            </div>
          </div>
          <div className="bg-[#0a0e1a] rounded-xl p-4 border border-blue-500/20">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                <Wrench className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <div className="text-xs text-gray-400">Maintenance Discount</div>
                <div className="text-2xl font-bold text-white">-{alliance.benefits.maintenanceDiscount}%</div>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Requirements Section */}
      <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
        <div className="flex items-center gap-2 mb-4">
          <Shield className="w-5 h-5 text-cyan-400" />
          <h2 className="text-xl font-bold text-white">Membership Requirements</h2>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-[#1a1f2e] rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-400">Reputation</span>
              {gameState.reputation >= alliance.requirements.minReputation ? (
                <CheckCircle2 className="w-5 h-5 text-green-400" />
              ) : (
                <XCircle className="w-5 h-5 text-red-400" />
              )}
            </div>
            <div className="flex items-baseline gap-2">
              <span className={`text-2xl font-bold ${
                gameState.reputation >= alliance.requirements.minReputation ? 'text-green-400' : 'text-red-400'
              }`}>
                {gameState.reputation}
              </span>
              <span className="text-gray-500">/ {alliance.requirements.minReputation}</span>
            </div>
          </div>
          <div className="bg-[#1a1f2e] rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-400">Fleet Size</span>
              <CheckCircle2 className="w-5 h-5 text-green-400" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-green-400">12</span>
              <span className="text-gray-500">/ {alliance.requirements.minFleetSize}</span>
            </div>
          </div>
          <div className="bg-[#1a1f2e] rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-400">Active Routes</span>
              <CheckCircle2 className="w-5 h-5 text-green-400" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-green-400">28</span>
              <span className="text-gray-500">/ {alliance.requirements.minRoutes}</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Member Airlines */}
      <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
        <div className="flex items-center gap-2 mb-6">
          <Users className="w-5 h-5 text-cyan-400" />
          <h2 className="text-xl font-bold text-white">Member Airlines</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {alliance.members.map((member) => (
            <div 
              key={member.airlineIata}
              className="bg-[#1a1f2e] rounded-lg p-4 hover:bg-[#2a2f3e] transition-all border border-[#2a2f3e] hover:border-cyan-500/30"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-white">{member.airlineName}</h3>
                    {member.role === 'founder' && (
                      <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/50">
                        <Award className="w-3 h-3 mr-1" />
                        Founder
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-gray-400">{member.airlineIata}</p>
                </div>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">Joined</span>
                <span className="text-gray-300">{new Date(member.joinedDate).getFullYear()}</span>
              </div>
              <div className="flex items-center justify-between text-sm mt-2">
                <span className="text-gray-400">Contribution</span>
                <span className="text-cyan-400 font-semibold">{member.contribution.toLocaleString()} pts</span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Alliance Stats */}
      <div className="grid grid-cols-3 gap-6">
        <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/20 flex items-center justify-center">
              <Globe className="w-6 h-6 text-cyan-400" />
            </div>
            <div>
              <div className="text-sm text-gray-400">Global Reach</div>
              <div className="text-2xl font-bold text-white">182 Countries</div>
            </div>
          </div>
          <p className="text-sm text-gray-400">Alliance operates in destinations worldwide</p>
        </Card>

        <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
              <Plane className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <div className="text-sm text-gray-400">Total Fleet</div>
              <div className="text-2xl font-bold text-white">4,567 Aircraft</div>
            </div>
          </div>
          <p className="text-sm text-gray-400">Combined fleet of all member airlines</p>
        </Card>

        <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-400" />
            </div>
            <div>
              <div className="text-sm text-gray-400">Annual Passengers</div>
              <div className="text-2xl font-bold text-white">721M</div>
            </div>
          </div>
          <p className="text-sm text-gray-400">Total passengers carried annually</p>
        </Card>
      </div>
    </div>
  );
}
