import { useState } from 'react';
import { useNavigate } from 'react-router';
import { alliances } from '../data/gameData';
import { useGame } from '../contexts/GameContext';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { 
  Users, 
  Handshake, 
  TrendingUp, 
  MessageSquare,
  Award,
  Building2,
  Calendar,
  ArrowRight,
  CheckCircle,
  Clock,
  XCircle,
  Plus,
  Plane,
  DollarSign
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../components/ui/dialog';
import { toast } from 'sonner';

// Mock данные для кодшеринговых соглашений
const mockCodeshareAgreements = [
  {
    id: 'cs-1',
    fromAirline: 'Nordwind Airlines (NW)',
    toAirline: 'Lufthansa (LH)',
    routes: ['JFK → FRA', 'LAX → MUC'],
    revenueShare: 30,
    status: 'active' as const,
    startDate: '2024-01-15',
    monthlyRevenue: 245000,
  },
  {
    id: 'cs-2',
    fromAirline: 'Nordwind Airlines (NW)',
    toAirline: 'Singapore Airlines (SQ)',
    routes: ['JFK → SIN'],
    revenueShare: 25,
    status: 'pending' as const,
    startDate: '2024-02-01',
    monthlyRevenue: 0,
  },
  {
    id: 'cs-3',
    fromAirline: 'Air Canada (AC)',
    toAirline: 'Nordwind Airlines (NW)',
    routes: ['YYZ → JFK', 'YUL → JFK'],
    revenueShare: 35,
    status: 'active' as const,
    startDate: '2023-11-20',
    monthlyRevenue: 186000,
  },
];

// Mock данные активностей альянса
const mockAllianceActivity = [
  {
    id: 1,
    type: 'member_joined',
    message: 'Thai Airways joined the alliance',
    timestamp: '2024-02-14 10:32',
    icon: Users,
    color: 'text-green-400',
  },
  {
    id: 2,
    type: 'codeshare',
    message: 'New codeshare agreement between Lufthansa and Air Canada',
    timestamp: '2024-02-13 15:45',
    icon: Handshake,
    color: 'text-cyan-400',
  },
  {
    id: 3,
    type: 'achievement',
    message: 'Alliance reached 500M passengers milestone',
    timestamp: '2024-02-12 09:20',
    icon: Award,
    color: 'text-yellow-400',
  },
  {
    id: 4,
    type: 'route',
    message: 'United Airlines opened new route: SFO → NRT',
    timestamp: '2024-02-11 18:15',
    icon: Plane,
    color: 'text-blue-400',
  },
];

export function MyAlliance() {
  const navigate = useNavigate();
  const { gameState } = useGame();
  const [showCodeshareDialog, setShowCodeshareDialog] = useState(false);
  
  // Mock: предположим игрок в Star Alliance
  const userAllianceId = 'star-alliance';
  const alliance = alliances.find(a => a.id === userAllianceId);

  if (!alliance) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-4">You are not in an alliance</h2>
          <p className="text-gray-400 mb-6">Join an alliance to unlock exclusive benefits and collaboration opportunities</p>
          <Button 
            onClick={() => navigate('/alliances')}
            className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700"
          >
            Browse Alliances
          </Button>
        </div>
      </div>
    );
  }

  const handleCreateCodeshare = () => {
    toast.success('Codeshare request sent');
    setShowCodeshareDialog(false);
  };

  return (
    <div className="space-y-6">
      {/* Alliance Header */}
      <Card className="bg-gradient-to-br from-[#0f1420] to-[#1a1f2e] border-[#2a2f3e] p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-6">
            <div 
              className="w-24 h-24 rounded-2xl flex items-center justify-center text-5xl shadow-2xl"
              style={{ 
                backgroundColor: `${alliance.color}20`,
                boxShadow: `0 0 50px ${alliance.color}40`
              }}
            >
              {alliance.logo}
            </div>
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold text-white">{alliance.name}</h1>
                <Badge className="bg-cyan-500/20 text-cyan-400 border-cyan-500/50">
                  Member Since 2023
                </Badge>
              </div>
              <div className="flex items-center gap-4 text-gray-400 mb-2">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4" />
                  <span>{alliance.headquarters}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  <span>{alliance.members.length} Members</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-yellow-400" />
                <span className="text-yellow-400 font-semibold">12,340 Contribution Points</span>
              </div>
            </div>
          </div>

          <Button
            variant="outline"
            onClick={() => navigate(`/alliance/${alliance.id}`)}
            className="border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10"
          >
            View Alliance Details
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="bg-[#0f1420] border-b border-[#1a1f2e] w-full justify-start">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="members">Members</TabsTrigger>
          <TabsTrigger value="codeshare">Codeshare</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6 mt-6">
          {/* Active Benefits */}
          <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-cyan-400" />
              Active Benefits
            </h3>
            <div className="grid grid-cols-4 gap-4">
              <div className="bg-[#1a1f2e] rounded-lg p-4 border border-cyan-500/20">
                <div className="flex items-center gap-2 mb-2">
                  <Handshake className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs text-gray-400">Codeshare Bonus</span>
                </div>
                <div className="text-2xl font-bold text-white">+{alliance.benefits.codeshareBonus}%</div>
                <p className="text-xs text-gray-500 mt-1">Applied to all codeshare routes</p>
              </div>
              <div className="bg-[#1a1f2e] rounded-lg p-4 border border-purple-500/20">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-4 h-4 text-purple-400" />
                  <span className="text-xs text-gray-400">Reputation Bonus</span>
                </div>
                <div className="text-2xl font-bold text-white">+{alliance.benefits.reputationBonus}%</div>
                <p className="text-xs text-gray-500 mt-1">Faster reputation growth</p>
              </div>
              <div className="bg-[#1a1f2e] rounded-lg p-4 border border-green-500/20">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="w-4 h-4 text-green-400" />
                  <span className="text-xs text-gray-400">Fuel Discount</span>
                </div>
                <div className="text-2xl font-bold text-white">-{alliance.benefits.fuelDiscount}%</div>
                <p className="text-xs text-gray-500 mt-1">On all fuel purchases</p>
              </div>
              <div className="bg-[#1a1f2e] rounded-lg p-4 border border-blue-500/20">
                <div className="flex items-center gap-2 mb-2">
                  <Building2 className="w-4 h-4 text-blue-400" />
                  <span className="text-xs text-gray-400">Maintenance</span>
                </div>
                <div className="text-2xl font-bold text-white">-{alliance.benefits.maintenanceDiscount}%</div>
                <p className="text-xs text-gray-500 mt-1">Reduced maintenance costs</p>
              </div>
            </div>
          </Card>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-6">
            <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-sm font-medium text-gray-400">Monthly Codeshare Revenue</h4>
                <TrendingUp className="w-5 h-5 text-green-400" />
              </div>
              <div className="text-3xl font-bold text-white mb-1">$431,000</div>
              <p className="text-sm text-green-400">+15% from last month</p>
            </Card>

            <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-sm font-medium text-gray-400">Active Agreements</h4>
                <Handshake className="w-5 h-5 text-cyan-400" />
              </div>
              <div className="text-3xl font-bold text-white mb-1">8</div>
              <p className="text-sm text-gray-400">With 5 partner airlines</p>
            </Card>

            <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-sm font-medium text-gray-400">Contribution Rank</h4>
                <Award className="w-5 h-5 text-yellow-400" />
              </div>
              <div className="text-3xl font-bold text-white mb-1">#12</div>
              <p className="text-sm text-gray-400">Out of {alliance.members.length} members</p>
            </Card>
          </div>
        </TabsContent>

        {/* Members Tab */}
        <TabsContent value="members" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {alliance.members.map((member) => (
              <Card 
                key={member.airlineIata}
                className="bg-[#0f1420] border-[#1a1f2e] p-5 hover:border-cyan-500/30 transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-white text-lg">{member.airlineName}</h3>
                      {member.role === 'founder' && (
                        <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/50">
                          <Award className="w-3 h-3 mr-1" />
                          Founder
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-400">{member.airlineIata}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10"
                  >
                    <Handshake className="w-4 h-4 mr-2" />
                    Codeshare
                  </Button>
                </div>
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[#2a2f3e]">
                  <div>
                    <div className="text-xs text-gray-400 mb-1">Joined</div>
                    <div className="text-sm text-white font-medium">
                      {new Date(member.joinedDate).toLocaleDateString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-400 mb-1">Contribution</div>
                    <div className="text-sm text-cyan-400 font-semibold">
                      {member.contribution.toLocaleString()} pts
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Codeshare Tab */}
        <TabsContent value="codeshare" className="space-y-6 mt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-white">Codeshare Agreements</h3>
            <Button
              onClick={() => setShowCodeshareDialog(true)}
              className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Agreement
            </Button>
          </div>

          <div className="space-y-4">
            {mockCodeshareAgreements.map((agreement) => (
              <Card 
                key={agreement.id}
                className="bg-[#0f1420] border-[#1a1f2e] p-5"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-white">{agreement.fromAirline}</span>
                        <ArrowRight className="w-4 h-4 text-gray-500" />
                        <span className="font-semibold text-white">{agreement.toAirline}</span>
                      </div>
                      <Badge 
                        className={
                          agreement.status === 'active' 
                            ? 'bg-green-500/20 text-green-400 border-green-500/50'
                            : agreement.status === 'pending'
                              ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50'
                              : 'bg-red-500/20 text-red-400 border-red-500/50'
                        }
                      >
                        {agreement.status === 'active' && <CheckCircle className="w-3 h-3 mr-1" />}
                        {agreement.status === 'pending' && <Clock className="w-3 h-3 mr-1" />}
                        {agreement.status === 'expired' && <XCircle className="w-3 h-3 mr-1" />}
                        {agreement.status.toUpperCase()}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {agreement.routes.map((route, idx) => (
                        <Badge 
                          key={idx}
                          variant="outline"
                          className="bg-[#1a1f2e] border-[#2a2f3e] text-gray-300"
                        >
                          {route}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#2a2f3e]">
                  <div>
                    <div className="text-xs text-gray-400 mb-1">Revenue Share</div>
                    <div className="text-lg font-bold text-white">{agreement.revenueShare}%</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-400 mb-1">Start Date</div>
                    <div className="text-sm text-gray-300">{agreement.startDate}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-400 mb-1">Monthly Revenue</div>
                    <div className="text-lg font-bold text-green-400">
                      {agreement.monthlyRevenue > 0 
                        ? `$${agreement.monthlyRevenue.toLocaleString()}`
                        : 'Pending'
                      }
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Activity Tab */}
        <TabsContent value="activity" className="space-y-4 mt-6">
          <h3 className="text-xl font-bold text-white mb-4">Recent Activity</h3>
          {mockAllianceActivity.map((activity) => {
            const Icon = activity.icon;
            return (
              <Card 
                key={activity.id}
                className="bg-[#0f1420] border-[#1a1f2e] p-4 hover:border-cyan-500/20 transition-all"
              >
                <div className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-lg bg-[#1a1f2e] flex items-center justify-center ${activity.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <p className="text-white font-medium mb-1">{activity.message}</p>
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <Calendar className="w-3 h-3" />
                      <span>{activity.timestamp}</span>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </TabsContent>
      </Tabs>

      {/* Create Codeshare Dialog */}
      <Dialog open={showCodeshareDialog} onOpenChange={setShowCodeshareDialog}>
        <DialogContent className="bg-[#0f1420] border-[#1a1f2e] text-white">
          <DialogHeader>
            <DialogTitle>Create Codeshare Agreement</DialogTitle>
            <DialogDescription className="text-gray-400">
              Select a partner airline and routes for codeshare cooperation
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-400 mb-2 block">Partner Airline</label>
              <select className="w-full bg-[#1a1f2e] border border-[#2a2f3e] rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500">
                <option value="">Select airline...</option>
                {alliance.members.filter(m => m.airlineIata !== 'NW').map((member) => (
                  <option key={member.airlineIata} value={member.airlineIata}>
                    {member.airlineName} ({member.airlineIata})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-2 block">Routes (select multiple)</label>
              <select 
                multiple 
                className="w-full bg-[#1a1f2e] border border-[#2a2f3e] rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 h-32"
              >
                <option value="jfk-fra">JFK → FRA (Frankfurt)</option>
                <option value="jfk-lhr">JFK → LHR (London)</option>
                <option value="jfk-cdg">JFK → CDG (Paris)</option>
                <option value="lax-nrt">LAX → NRT (Tokyo)</option>
                <option value="lax-syd">LAX → SYD (Sydney)</option>
              </select>
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-2 block">Revenue Share (%)</label>
              <input
                type="number"
                min="0"
                max="50"
                defaultValue="30"
                className="w-full bg-[#1a1f2e] border border-[#2a2f3e] rounded-lg px-4 py-2 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>
            <div className="flex gap-3 pt-4">
              <Button
                className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700"
                onClick={handleCreateCodeshare}
              >
                Send Request
              </Button>
              <Button
                variant="outline"
                className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
                onClick={() => setShowCodeshareDialog(false)}
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
