import { useState } from "react";
import { useNavigate } from "react-router";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Globe, Users, Server, TrendingUp, Calendar, Plane, MapPin } from "lucide-react";
import { useGame } from "../contexts/GameContext";
import { airports, countryFlags } from "../data/gameData";

interface ServerInfo {
  id: string;
  name: string;
  region: string;
  flag: string;
  players: number;
  maxPlayers: number;
  economy: 'growing' | 'stable' | 'volatile';
  startDate: string;
  difficulty: 'easy' | 'medium' | 'hard';
  status: 'online' | 'full' | 'maintenance';
}

export function World() {
  const { gameState } = useGame();
  const [servers] = useState<ServerInfo[]>([
    {
      id: 'eu-1',
      name: 'Europe Central',
      region: 'Frankfurt, Germany',
      flag: '🇪🇺',
      players: 1847,
      maxPlayers: 2000,
      economy: 'growing',
      startDate: 'January 1, 2020',
      difficulty: 'medium',
      status: 'online',
    },
    {
      id: 'us-east',
      name: 'US East Coast',
      region: 'New York, USA',
      flag: '🇺🇸',
      players: 2000,
      maxPlayers: 2000,
      economy: 'stable',
      startDate: 'December 15, 2019',
      difficulty: 'hard',
      status: 'full',
    },
    {
      id: 'asia-1',
      name: 'Asia Pacific',
      region: 'Singapore',
      flag: '🇸🇬',
      players: 1523,
      maxPlayers: 2000,
      economy: 'volatile',
      startDate: 'January 10, 2020',
      difficulty: 'medium',
      status: 'online',
    },
    {
      id: 'us-west',
      name: 'US West Coast',
      region: 'Los Angeles, USA',
      flag: '🇺🇸',
      players: 1689,
      maxPlayers: 2000,
      economy: 'growing',
      startDate: 'December 20, 2019',
      difficulty: 'easy',
      status: 'online',
    },
    {
      id: 'sa-1',
      name: 'South America',
      region: 'São Paulo, Brazil',
      flag: '🇧🇷',
      players: 892,
      maxPlayers: 1500,
      economy: 'volatile',
      startDate: 'January 15, 2020',
      difficulty: 'medium',
      status: 'online',
    },
    {
      id: 'oceania',
      name: 'Oceania',
      region: 'Sydney, Australia',
      flag: '🇦🇺',
      players: 645,
      maxPlayers: 1500,
      economy: 'stable',
      startDate: 'January 5, 2020',
      difficulty: 'easy',
      status: 'online',
    },
  ]);

  const getEconomyColor = (economy: string) => {
    switch (economy) {
      case 'growing': return 'text-green-400 bg-green-500/10 border-green-500/30';
      case 'stable': return 'text-blue-400 bg-blue-500/10 border-blue-500/30';
      case 'volatile': return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
      default: return 'text-gray-400 bg-gray-500/10 border-gray-500/30';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'text-green-400 border-green-500/50';
      case 'medium': return 'text-amber-400 border-amber-500/50';
      case 'hard': return 'text-red-400 border-red-500/50';
      default: return 'text-gray-400 border-gray-500/50';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'full': return 'bg-amber-500';
      case 'maintenance': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const currentServer = servers.find(s => s.id === 'us-east') || servers[0];
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">Multiplayer Servers</h1>
        <p className="text-gray-400 mt-1">Choose your server and compete with airlines worldwide</p>
      </div>

      {/* Current Server */}
      <Card className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border-cyan-500/20 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-cyan-500/20 rounded-xl flex items-center justify-center text-2xl">
              {currentServer.flag}
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Currently Playing On</h3>
              <p className="text-cyan-400">{currentServer.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${getStatusColor(currentServer.status)}`} />
            <span className="text-sm text-gray-400">{currentServer.region}</span>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-4">
          <div className="bg-[#0f1420]/50 rounded-lg p-3">
            <div className="text-xs text-gray-400 mb-1">Your Rank</div>
            <div className="text-xl font-bold text-white">#247</div>
          </div>
          <div className="bg-[#0f1420]/50 rounded-lg p-3">
            <div className="text-xs text-gray-400 mb-1">Total Airlines</div>
            <div className="text-xl font-bold text-white">{currentServer.players.toLocaleString()}</div>
          </div>
          <div className="bg-[#0f1420]/50 rounded-lg p-3">
            <div className="text-xs text-gray-400 mb-1">Server Age</div>
            <div className="text-xl font-bold text-white">
              {Math.floor((new Date().getTime() - new Date(currentServer.startDate).getTime()) / (1000 * 60 * 60 * 24))}d
            </div>
          </div>
          <div className="bg-[#0f1420]/50 rounded-lg p-3">
            <div className="text-xs text-gray-400 mb-1">Difficulty</div>
            <Badge variant="outline" className={getDifficultyColor(currentServer.difficulty)}>
              {currentServer.difficulty}
            </Badge>
          </div>
        </div>
      </Card>

      {/* Server List */}
      <div>
        <h3 className="text-xl font-bold text-white mb-4">Available Servers</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {servers.map((server) => {
            const playerPercentage = (server.players / server.maxPlayers) * 100;
            const isCurrentServer = server.id === currentServer.id;

            return (
              <Card 
                key={server.id} 
                className={`bg-[#0f1420] border-[#1a1f2e] p-6 hover:border-cyan-500/30 transition-all ${
                  isCurrentServer ? 'border-cyan-500/50' : ''
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center text-3xl">
                      {server.flag}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-white">{server.name}</h4>
                        {isCurrentServer && (
                          <Badge className="bg-cyan-500/20 text-cyan-400 border-cyan-500/50 text-xs">
                            Playing
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-400 mt-1">{server.region}</p>
                    </div>
                  </div>
                  <div className={`w-3 h-3 rounded-full ${getStatusColor(server.status)}`} />
                </div>

                <div className="space-y-3 mb-4">
                  <div>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-gray-400">Players</span>
                      <span className="text-white font-bold">
                        {server.players.toLocaleString()} / {server.maxPlayers.toLocaleString()}
                      </span>
                    </div>
                    <div className="h-2 bg-[#1a1f2e] rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${
                          playerPercentage >= 90 ? 'bg-red-500' :
                          playerPercentage >= 70 ? 'bg-amber-500' :
                          'bg-green-500'
                        }`}
                        style={{ width: `${playerPercentage}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <div>
                        <div className="text-xs text-gray-400">Started</div>
                        <div className="text-sm text-white font-medium">{server.startDate}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-gray-400" />
                      <div>
                        <div className="text-xs text-gray-400">Economy</div>
                        <Badge variant="outline" className={`${getEconomyColor(server.economy)} text-xs`}>
                          {server.economy}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-[#1a1f2e]">
                  <Badge variant="outline" className={getDifficultyColor(server.difficulty)}>
                    {server.difficulty.toUpperCase()}
                  </Badge>
                  <Button 
                    size="sm"
                    disabled={server.status === 'full' || isCurrentServer}
                    className={isCurrentServer ? 'bg-gray-600' : 'bg-cyan-600 hover:bg-cyan-700'}
                  >
                    {isCurrentServer ? 'Current Server' : 
                     server.status === 'full' ? 'Server Full' : 
                     'Join Server'}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Server Features */}
      <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
        <h3 className="text-lg font-bold text-white mb-4">Multiplayer Features</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-start gap-3 p-4 bg-[#1a1f2e] rounded-lg">
            <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
              <Users className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white mb-1">Global Rankings</h4>
              <p className="text-xs text-gray-400">
                Compete with thousands of players worldwide and climb the leaderboards
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-4 bg-[#1a1f2e] rounded-lg">
            <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
              <Globe className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white mb-1">Dynamic Economy</h4>
              <p className="text-xs text-gray-400">
                Real-time market fluctuations based on player actions and demand
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-4 bg-[#1a1f2e] rounded-lg">
            <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
              <Server className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white mb-1">Synchronized Time</h4>
              <p className="text-xs text-gray-400">
                All players progress through the same timeline with seasonal events
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Leaderboard Preview */}
      <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white">Server Leaderboard</h3>
          <Button variant="outline" size="sm">View Full Rankings</Button>
        </div>
        <div className="space-y-2">
          {[
            { rank: 1, airline: 'Global Wings', netWorth: 842000000, country: '🇺🇸' },
            { rank: 2, airline: 'SkyMasters International', netWorth: 756000000, country: '🇬🇧' },
            { rank: 3, airline: 'Pacific Express', netWorth: 689000000, country: '🇯🇵' },
            { rank: 247, airline: gameState.airline.name, netWorth: gameState.cash, country: '🇺🇸', highlight: true },
          ].map((entry) => (
            <div 
              key={entry.rank} 
              className={`flex items-center justify-between p-3 rounded-lg ${
                entry.highlight ? 'bg-cyan-500/10 border border-cyan-500/30' : 'bg-[#1a1f2e]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold ${
                  entry.rank === 1 ? 'bg-amber-500/20 text-amber-400' :
                  entry.rank === 2 ? 'bg-gray-400/20 text-gray-400' :
                  entry.rank === 3 ? 'bg-orange-500/20 text-orange-400' :
                  'bg-[#0f1420] text-gray-400'
                }`}>
                  #{entry.rank}
                </div>
                <span className="text-xl">{entry.country}</span>
                <span className={`font-medium ${entry.highlight ? 'text-cyan-400' : 'text-white'}`}>
                  {entry.airline}
                </span>
              </div>
              <div className="text-right">
                <div className="text-sm font-bold text-green-400">
                  ${(entry.netWorth / 1000000).toFixed(1)}M
                </div>
                <div className="text-xs text-gray-400">Net Worth</div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Major Airports */}
      <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white">Major Airports</h3>
          <p className="text-sm text-gray-400">Click on any airport to view routes and market share</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {airports.slice(0, 12).map((airport) => (
            <button
              key={airport.code}
              onClick={() => navigate(`/airport/${airport.code}`)}
              className="flex items-center gap-4 p-4 bg-[#1a1f2e] rounded-lg hover:bg-[#252a3a] hover:border-cyan-500/30 border border-transparent transition-all group"
            >
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                {countryFlags[airport.countryCode]}
              </div>
              <div className="flex-1 text-left">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono font-bold text-white text-lg">{airport.code}</span>
                  <Badge variant="outline" className="text-xs text-gray-400 border-gray-600">
                    {airport.size}
                  </Badge>
                </div>
                <div className="text-sm text-gray-400 truncate">{airport.city}</div>
              </div>
              <MapPin className="w-5 h-5 text-gray-500 group-hover:text-cyan-400 transition-colors" />
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
}