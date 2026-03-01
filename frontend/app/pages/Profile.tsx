import { useTranslation } from "../hooks/useTranslation";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { 
  User, 
  Mail, 
  Calendar, 
  Trophy, 
  Plane, 
  MapPin,
  TrendingUp,
  DollarSign,
  Users,
  Clock,
  Award,
  Star,
  CheckCircle2
} from "lucide-react";
import { useState, useEffect, useContext } from "react";
import { servers } from "../data/servers";
import { GameContext } from "../contexts/GameContext";

interface CompletedSession {
  id: string;
  airlineName: string;
  airlineLogo: string;
  serverName: string;
  serverId: string;
  period: string;
  completedDate: string;
  rank: number;
  totalPlayers: number;
  fleet: number;
  routes: number;
  passengers: string;
  revenue: string;
}

export default function Profile() {
  const { t } = useTranslation();
  const gameContext = useContext(GameContext);
  const [completedSessions, setCompletedSessions] = useState<CompletedSession[]>([]);
  const [achievementsCompleted, setAchievementsCompleted] = useState(3);
  const [totalAchievements, setTotalAchievements] = useState(15);
  const [backendUser, setBackendUser] = useState<any | null>(null);

  if (!gameContext) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  const { gameState, currentUser } = gameContext;
  const currentServer = servers.find(s => s.id === gameState.server);

  useEffect(() => {
    // Load completed sessions (mock data)
    setCompletedSessions([
      {
        id: '1',
        airlineName: 'SkyWings Airlines',
        airlineLogo: '✈️',
        serverName: 'Global Express',
        serverId: 'global-1',
        period: '2002 - 2025',
        completedDate: 'December 31, 2025',
        rank: 3,
        totalPlayers: 147,
        fleet: 42,
        routes: 156,
        passengers: '12.4M',
        revenue: '$2.4B'
      },
      {
        id: '2',
        airlineName: 'Atlas Aviation',
        airlineLogo: '🌍',
        serverName: 'Rapid Growth',
        serverId: 'rapid-1',
        period: '2018 - 2022',
        completedDate: 'June 15, 2022',
        rank: 1,
        totalPlayers: 89,
        fleet: 67,
        routes: 234,
        passengers: '26.9M',
        revenue: '$3.8B'
      },
      {
        id: '3',
        airlineName: 'Phoenix Air',
        airlineLogo: '🔥',
        serverName: 'Legacy Server Alpha',
        serverId: 'legacy-1',
        period: '2015 - 2020',
        completedDate: 'March 20, 2020',
        rank: 5,
        totalPlayers: 203,
        fleet: 28,
        routes: 87,
        passengers: '9.6M',
        revenue: '$1.2B'
      }
    ]);
  }, []);

  useEffect(() => {
    // Fetch user profile from backend if currentUser exists
    if (currentUser && currentUser.email) {
      (async () => {
        try {
          const res = await fetch(`/api/users?email=${encodeURIComponent(currentUser.email)}`);
          if (res.ok) {
            const json = await res.json();
            setBackendUser(json);
          }
        } catch (err) {
          console.error('Failed to load backend user', err);
        }
      })();
    }
  }, [currentUser]);

  const getRankBadgeColor = (rank: number) => {
    if (rank === 1) return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50';
    if (rank <= 3) return 'bg-orange-500/20 text-orange-400 border-orange-500/50';
    if (rank <= 10) return 'bg-cyan-500/20 text-cyan-400 border-cyan-500/50';
    return 'bg-gray-500/20 text-gray-400 border-gray-500/50';
  };

  const getRankIcon = (rank: number) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return '🏆';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">{t('nav.profile')}</h1>
          <p className="text-gray-400 mt-1">Your gaming history and achievements</p>
        </div>
        <Button variant="outline" className="border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10">
          <Trophy className="w-4 h-4 mr-2" />
          View All Achievements
        </Button>
      </div>

      {/* User Info Card */}
      <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
        <div className="flex items-start gap-6">
          <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-4xl font-bold text-white shadow-xl shadow-cyan-500/30">
            {currentUser?.nickname?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <h2 className="text-2xl font-bold text-white">{currentUser?.nickname || 'Guest'}</h2>
              <Badge className="bg-cyan-500/20 text-cyan-400 border-cyan-500/50">
                <Star className="w-3 h-3 mr-1" />
                Pro Player
              </Badge>
            </div>
            <div className="grid grid-cols-3 gap-6">
              <div className="flex items-center gap-2 text-gray-400">
                <Mail className="w-4 h-4 text-gray-500" />
                <span className="text-sm">{currentUser?.email || 'Not logged in'}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-400">
                <Calendar className="w-4 h-4 text-gray-500" />
                <span className="text-sm">
                  Joined {currentUser?.registeredDate 
                    ? new Date(currentUser.registeredDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
                    : 'Unknown'
                  }
                </span>
              </div>
              <div className="flex items-center gap-2 text-gray-400">
                <Trophy className="w-4 h-4 text-gray-500" />
                <span className="text-sm">{achievementsCompleted}/{totalAchievements} Achievements</span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Currently Playing */}
      {currentServer && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-xl font-bold text-white">Currently Playing</h2>
            <Badge className="bg-green-500/20 text-green-400 border-green-500/50 animate-pulse">
              <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
              Active
            </Badge>
          </div>
          <Card className="bg-gradient-to-br from-[#0f1420] to-[#1a1f2e] border-cyan-500/30 p-6 hover:border-cyan-500/50 transition-all">
            <div className="flex items-start gap-6">
              <div className="w-20 h-20 rounded-2xl bg-[#0a0e1a] flex items-center justify-center text-4xl border-2 border-cyan-500/30 shadow-xl shadow-cyan-500/20">
                {gameState.airline.logo}
              </div>
              <div className="flex-1">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-1">{gameState.airline.name}</h3>
                    <div className="flex items-center gap-3 text-sm">
                      <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/50">
                        {currentServer.name}
                      </Badge>
                      <span className="text-gray-400">Rank #{gameState.rank} of {gameState.totalPlayers}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-gray-500 mb-1">Time Remaining</div>
                    <div className="text-lg font-bold text-cyan-400 flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      {gameState.timeRemaining}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Server History */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-white">Server History</h2>
            <p className="text-sm text-gray-400">Your achievements across different game servers</p>
          </div>
          <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/50">
            <Award className="w-3 h-3 mr-1" />
            {completedSessions.length} Seasons Completed
          </Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {completedSessions.map((session) => (
            <Card 
              key={session.id}
              className="bg-[#0f1420] border-[#1a1f2e] p-5 hover:border-cyan-500/30 transition-all group"
            >
              {/* Header */}
              <div className="flex items-start gap-4 mb-4">
                <div className="w-16 h-16 rounded-xl bg-[#1a1f2e] flex items-center justify-center text-3xl border border-[#2a2f3e] group-hover:border-cyan-500/30 transition-colors">
                  {session.airlineLogo}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-bold text-white truncate mb-1">{session.airlineName}</h3>
                  <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/50 text-xs">
                    {session.serverName}
                  </Badge>
                </div>
                <div className="text-2xl">
                  {getRankIcon(session.rank)}
                </div>
              </div>

              {/* Period & Status */}
              <div className="space-y-2 mb-4 pb-4 border-b border-[#2a2f3e]">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">Period:</span>
                  <span className="text-gray-300">{session.period}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">Completed:</span>
                  <span className="text-green-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    {session.completedDate}
                  </span>
                </div>
              </div>

              {/* Rank */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-gray-500">Final Rank</span>
                  <Badge className={getRankBadgeColor(session.rank)}>
                    #{session.rank} of {session.totalPlayers}
                  </Badge>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#1a1f2e] rounded-lg p-3 border border-[#2a2f3e]">
                  <div className="flex items-center gap-2 text-gray-500 mb-1">
                    <Plane className="w-3 h-3" />
                    <span className="text-xs">Fleet</span>
                  </div>
                  <div className="text-lg font-bold text-cyan-400">{session.fleet}</div>
                </div>

                <div className="bg-[#1a1f2e] rounded-lg p-3 border border-[#2a2f3e]">
                  <div className="flex items-center gap-2 text-gray-500 mb-1">
                    <MapPin className="w-3 h-3" />
                    <span className="text-xs">Routes</span>
                  </div>
                  <div className="text-lg font-bold text-cyan-400">{session.routes}</div>
                </div>

                <div className="bg-[#1a1f2e] rounded-lg p-3 border border-[#2a2f3e]">
                  <div className="flex items-center gap-2 text-gray-500 mb-1">
                    <Users className="w-3 h-3" />
                    <span className="text-xs">Passengers</span>
                  </div>
                  <div className="text-lg font-bold text-green-400">{session.passengers}</div>
                </div>

                <div className="bg-[#1a1f2e] rounded-lg p-3 border border-[#2a2f3e]">
                  <div className="flex items-center gap-2 text-gray-500 mb-1">
                    <DollarSign className="w-3 h-3" />
                    <span className="text-xs">Revenue</span>
                  </div>
                  <div className="text-lg font-bold text-green-400">{session.revenue}</div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Quick Stats Summary */}
      <Card className="bg-gradient-to-br from-[#0f1420] to-[#1a1f2e] border-[#1a1f2e] p-6">
        <h3 className="text-lg font-bold text-white mb-4">Career Statistics</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div>
            <div className="text-sm text-gray-400 mb-1">Total Sessions</div>
            <div className="text-2xl font-bold text-white">{completedSessions.length + (currentServer ? 1 : 0)}</div>
          </div>
          <div>
            <div className="text-sm text-gray-400 mb-1">Average Rank</div>
            <div className="text-2xl font-bold text-cyan-400">
              #{Math.round(completedSessions.reduce((sum, s) => sum + s.rank, 0) / completedSessions.length)}
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-400 mb-1">Best Finish</div>
            <div className="text-2xl font-bold text-yellow-400 flex items-center gap-2">
              🥇 #1
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-400 mb-1">Achievements</div>
            <div className="text-2xl font-bold text-purple-400">{achievementsCompleted}/{totalAchievements}</div>
          </div>
        </div>
      </Card>
    </div>
  );
}