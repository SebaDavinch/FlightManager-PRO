import { useState } from "react";
import { useNavigate } from "react-router";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Globe, Users, Server, TrendingUp, Calendar, Plane, MapPin, Timer, Clock } from "lucide-react";
import { useGame } from "../contexts/GameContext";

interface ServerInfo {
  id: string;
  name: string;
  region: string;
  regionColor: string;
  flag: string;
  players: number;
  maxPlayers: number;
  economy: 'growing' | 'stable' | 'volatile';
  startDate: string;
  difficulty: 'easy' | 'medium' | 'hard';
  status: 'online' | 'offline' | 'full' | 'maintenance';
  tickRate: string;
  currentTurn: number;
}

export function World() {
  const { gameState } = useGame();
  const navigate = useNavigate();
  const [servers] = useState<ServerInfo[]>([
    {
      id: 'eu-1',
      name: 'Europe Central',
      region: 'Europe',
      regionColor: 'blue',
      flag: '🇪🇺',
      players: 1847,
      maxPlayers: 2000,
      economy: 'growing',
      startDate: 'January 1, 2020',
      difficulty: 'medium',
      status: 'online',
      tickRate: '30 min',
      currentTurn: 1847,
    },
    {
      id: 'us-east',
      name: 'US East Coast',
      region: 'Americas',
      regionColor: 'purple',
      flag: '🇺🇸',
      players: 2000,
      maxPlayers: 2000,
      economy: 'stable',
      startDate: 'December 15, 2019',
      difficulty: 'hard',
      status: 'full',
      tickRate: '1 hour',
      currentTurn: 924,
    },
    {
      id: 'asia-1',
      name: 'Asia Pacific',
      region: 'Asia',
      regionColor: 'orange',
      flag: '🇸🇬',
      players: 1523,
      maxPlayers: 2000,
      economy: 'volatile',
      startDate: 'January 10, 2020',
      difficulty: 'medium',
      status: 'online',
      tickRate: '30 min',
      currentTurn: 1432,
    },
    {
      id: 'us-west',
      name: 'US West Coast',
      region: 'Americas',
      regionColor: 'purple',
      flag: '🇺🇸',
      players: 1689,
      maxPlayers: 2000,
      economy: 'growing',
      startDate: 'December 20, 2019',
      difficulty: 'easy',
      status: 'online',
      tickRate: '15 min',
      currentTurn: 3214,
    },
    {
      id: 'sa-1',
      name: 'South America',
      region: 'Americas',
      regionColor: 'purple',
      flag: '🇧🇷',
      players: 892,
      maxPlayers: 1500,
      economy: 'volatile',
      startDate: 'January 15, 2020',
      difficulty: 'medium',
      status: 'offline',
      tickRate: '30 min',
      currentTurn: 0,
    },
    {
      id: 'oceania',
      name: 'Oceania',
      region: 'Oceania',
      regionColor: 'amber',
      flag: '🇦🇺',
      players: 645,
      maxPlayers: 1500,
      economy: 'stable',
      startDate: 'January 5, 2020',
      difficulty: 'easy',
      status: 'maintenance',
      tickRate: '1 hour',
      currentTurn: 580,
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

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'online': return { dot: 'bg-emerald-500', text: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', label: 'Online', pulse: true };
      case 'full': return { dot: 'bg-amber-500', text: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20', label: 'Full', pulse: false };
      case 'maintenance': return { dot: 'bg-amber-500', text: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20', label: 'Maintenance', pulse: false };
      case 'offline': return { dot: 'bg-red-500', text: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20', label: 'Offline', pulse: false };
      default: return { dot: 'bg-gray-500', text: 'text-gray-400', bg: 'bg-gray-500/10', border: 'border-gray-500/20', label: status, pulse: false };
    }
  };

  const getRegionBadge = (region: string, color: string) => {
    const colors: Record<string, string> = {
      blue: 'bg-blue-500/15 text-blue-400 border-blue-500/25',
      purple: 'bg-purple-500/15 text-purple-400 border-purple-500/25',
      orange: 'bg-orange-500/15 text-orange-400 border-orange-500/25',
      amber: 'bg-amber-500/15 text-amber-400 border-amber-500/25',
      cyan: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/25',
      emerald: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
    };
    return colors[color] || colors.cyan;
  };

  const currentServer = servers.find(s => s.id === 'us-east') || servers[0];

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
              <div className="flex items-center gap-2 mt-0.5">
                <p className="text-cyan-400">{currentServer.name}</p>
                <Badge className={`${getRegionBadge(currentServer.region, currentServer.regionColor)} border text-[10px]`}>
                  {currentServer.region}
                </Badge>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* Status badge */}
            {(() => {
              const sc = getStatusConfig(currentServer.status);
              return (
                <Badge className={`${sc.bg} ${sc.text} ${sc.border} border flex items-center gap-1.5`}>
                  <div className={`w-2 h-2 rounded-full ${sc.dot} ${sc.pulse ? 'animate-pulse' : ''}`} />
                  {sc.label}
                </Badge>
              );
            })()}
            {/* Tick info */}
            <div className="flex items-center gap-1.5 text-sm text-gray-400 bg-[#0f1420]/80 px-3 py-1.5 rounded-lg border border-[#1a1f2e]">
              <Timer className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-cyan-400/80">Turn {currentServer.currentTurn}</span>
              <span className="text-gray-600">·</span>
              <Clock className="w-3 h-3 text-gray-500" />
              <span className="text-gray-500">{currentServer.tickRate}/tick</span>
            </div>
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
            const sc = getStatusConfig(server.status);
            const isPlayable = server.status === 'online' && !isCurrentServer;

            return (
              <Card
                key={server.id}
                className={`bg-[#0f1420] border-[#1a1f2e] p-6 transition-all ${
                  server.status === 'offline' ? 'opacity-50' :
                  isCurrentServer ? 'border-cyan-500/50' :
                  'hover:border-cyan-500/30'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center text-3xl">
                      {server.flag}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-bold text-white">{server.name}</h4>
                        {isCurrentServer && (
                          <Badge className="bg-cyan-500/20 text-cyan-400 border-cyan-500/50 text-xs">
                            Playing
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        {/* Region colored badge */}
                        <Badge className={`${getRegionBadge(server.region, server.regionColor)} border text-[10px]`}>
                          {server.region}
                        </Badge>
                        {/* Status badge */}
                        <Badge className={`${sc.bg} ${sc.text} ${sc.border} border text-[10px] flex items-center gap-1`}>
                          <div className={`w-1.5 h-1.5 rounded-full ${sc.dot} ${sc.pulse ? 'animate-pulse' : ''}`} />
                          {sc.label}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Tick info */}
                <div className="flex items-center gap-2 mb-3 px-3 py-2 bg-[#141927]/60 rounded-lg border border-[#1a1f2e]">
                  <Timer className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="text-xs text-cyan-400/80">Turn {server.currentTurn}</span>
                  <span className="text-gray-700">·</span>
                  <Clock className="w-3 h-3 text-gray-600" />
                  <span className="text-xs text-gray-500">{server.tickRate}/tick</span>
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
                    disabled={!isPlayable}
                    className={
                      isCurrentServer ? 'bg-gray-600' :
                      server.status === 'offline' ? 'bg-gray-700 text-gray-500' :
                      server.status === 'full' || server.status === 'maintenance' ? 'bg-gray-700 text-gray-400' :
                      'bg-cyan-600 hover:bg-cyan-700'
                    }
                  >
                    {isCurrentServer ? 'Current Server' :
                     server.status === 'offline' ? 'Offline' :
                     server.status === 'full' ? 'Server Full' :
                     server.status === 'maintenance' ? 'Maintenance' :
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
                (entry as any).highlight
                  ? 'bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/30'
                  : 'bg-[#1a1f2e]'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className={`text-lg font-bold w-8 ${
                  entry.rank === 1 ? 'text-yellow-400' :
                  entry.rank === 2 ? 'text-gray-300' :
                  entry.rank === 3 ? 'text-amber-600' :
                  'text-gray-400'
                }`}>#{entry.rank}</span>
                <span className="text-lg">{entry.country}</span>
                <span className="font-bold text-white">{entry.airline}</span>
              </div>
              <span className="text-green-400 font-bold">${(entry.netWorth / 1000000).toFixed(1)}M</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
