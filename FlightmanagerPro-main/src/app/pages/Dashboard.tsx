import { useTranslation } from "../hooks/useTranslation";
import { useGame } from "../contexts/GameContext";
import { Card } from "../components/ui/card";
import { TrendingUp, TrendingDown, Users, Plane, DollarSign, MapPin, Globe, ArrowRight, Package } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { RouteNetworkMap } from "../components/RouteNetworkMap";
import { RouteDisplay } from "../components/RouteDisplay";
import { HistoricalEventsPanel } from "../components/HistoricalEventsPanel";
import { WeatherDashboard } from "../components/WeatherPanel";
import { WeatherImpactPanel } from "../components/WeatherImpactPanel";
import { EndGameModal } from "../components/EndGameModal";
import { NewsWidget } from "../components/NewsWidget";
import { useState, useEffect } from "react";
import { Link } from "react-router";
import { processWeatherImpactForTurn } from "../utils/weatherImpactSystem";
import { Button } from "../components/ui/button";

export default function Dashboard() {
  const { t } = useTranslation();
  const { gameState, currentUser } = useGame();
  const [routeTab, setRouteTab] = useState<'profitable' | 'loss'>('profitable');
  const [aircraftTab, setAircraftTab] = useState<'profitable' | 'loss'>('profitable');
  const [showEndGameModal, setShowEndGameModal] = useState(false);
  const [dashboardData, setDashboardData] = useState<any>(null);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        if (!currentUser?.id) return;
        const currentServer = localStorage.getItem('currentServer') || undefined;
        const q = new URLSearchParams({ user_id: currentUser.id });
        if (currentServer) q.set('world_id', currentServer);
        const r = await fetch(`/api/v2/dashboard?${q.toString()}`);
        if (!r.ok) return;
        const data = await r.json();
        setDashboardData(data);
      } catch (err) {
        console.error('Failed to load real dashboard:', err);
      }
    };
    loadDashboard();
  }, [currentUser?.id]);

  const earningsData = (dashboardData?.earnings || []).map((e: any) => ({
    day: e.label,
    earnings: Number(e.income || 0),
    expenses: Number(e.expenses || 0),
  }));

  const routes = (dashboardData?.routes || []).map((r: any) => ({
    from: r.origin,
    to: r.destination,
    status: 'active' as const,
  }));

  const topProfitableRoutes = (dashboardData?.topRoutes?.profitable || []).map((r: any) => ({
    from: r.origin,
    to: r.destination,
    profit: Number(r.profit || 0),
  }));
  const topLossRoutes = (dashboardData?.topRoutes?.loss || []).map((r: any) => ({
    from: r.origin,
    to: r.destination,
    profit: Number(r.profit || 0),
  }));
  const topProfitableAircraft = dashboardData?.topAircraft?.profitable || [];
  const topLossAircraft = dashboardData?.topAircraft?.loss || [];

  const dailyProfit = Number(dashboardData?.stats?.dailyProfit ?? gameState.dailyProfit ?? 0);
  const dailyExpenses = Number(dashboardData?.stats?.dailyExpenses ?? gameState.dailyExpenses ?? 0);
  const cash = Number(dashboardData?.stats?.cash ?? gameState.cash ?? 0);
  const fleetCount = Number(dashboardData?.stats?.fleetCount ?? 0);
  const routesCount = Number(dashboardData?.stats?.routesCount ?? 0);
  const netProfit = dailyProfit - dailyExpenses;

  // Генерация погодных данных
  const [weatherImpact, setWeatherImpact] = useState(() => {
    return processWeatherImpactForTurn(
      0,
      gameState.date,
      [
        { id: 'route-1', origin: 'JFK', destination: 'LAX' },
        { id: 'route-2', origin: 'JFK', destination: 'LHR' },
        { id: 'route-3', origin: 'JFK', destination: 'CDG' },
        { id: 'route-4', origin: 'JFK', destination: 'MIA' },
        { id: 'route-5', origin: 'JFK', destination: 'ORD' },
        { id: 'route-6', origin: 'JFK', destination: 'SFO' },
        { id: 'route-7', origin: 'JFK', destination: 'DXB' },
        { id: 'route-8', origin: 'JFK', destination: 'FRA' },
      ]
    );
  });

  useEffect(() => {
    const newImpact = processWeatherImpactForTurn(
      0,
      gameState.date,
      [
        { id: 'route-1', origin: 'JFK', destination: 'LAX' },
        { id: 'route-2', origin: 'JFK', destination: 'LHR' },
        { id: 'route-3', origin: 'JFK', destination: 'CDG' },
        { id: 'route-4', origin: 'JFK', destination: 'MIA' },
        { id: 'route-5', origin: 'JFK', destination: 'ORD' },
        { id: 'route-6', origin: 'JFK', destination: 'SFO' },
        { id: 'route-7', origin: 'JFK', destination: 'DXB' },
        { id: 'route-8', origin: 'JFK', destination: 'FRA' },
      ]
    );
    setWeatherImpact(newImpact);
  }, [gameState.date.day, gameState.date.month, gameState.date.year]);

  return (
    <div className="space-y-3 md:space-y-4">
      {/* Test Button for End Game Modal */}
      <div className="flex justify-end">
        <Button
          onClick={() => setShowEndGameModal(true)}
          className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600"
        >
          🏆 Test End Game Screen
        </Button>
      </div>

      {/* Compact Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
        <Card className="bg-[#0f1420] border-[#1a1f2e] p-3 md:p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] md:text-xs text-gray-400">{t('dashboard.stats.dailyProfit')}</p>
              <p className="text-lg md:text-xl font-bold text-green-500 mt-1">
                +${dailyProfit.toLocaleString()}
              </p>
            </div>
            <div className="w-7 h-7 md:w-8 md:h-8 bg-green-500/10 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-3.5 h-3.5 md:w-4 md:h-4 text-green-500" />
            </div>
          </div>
        </Card>

        <Card className="bg-[#0f1420] border-[#1a1f2e] p-3 md:p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] md:text-xs text-gray-400">{t('dashboard.stats.totalRevenue')}</p>
              <p className="text-lg md:text-xl font-bold text-red-500 mt-1">
                -${dailyExpenses.toLocaleString()}
              </p>
            </div>
            <div className="w-7 h-7 md:w-8 md:h-8 bg-red-500/10 rounded-lg flex items-center justify-center">
              <TrendingDown className="w-3.5 h-3.5 md:w-4 md:h-4 text-red-500" />
            </div>
          </div>
        </Card>

        <Card className="bg-[#0f1420] border-[#1a1f2e] p-3 md:p-4 sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] md:text-xs text-gray-400">{t('dashboard.charts.profitMargin')}</p>
              <p className={`text-lg md:text-xl font-bold mt-1 ${netProfit >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                {netProfit >= 0 ? '+' : ''}${netProfit.toLocaleString()}
              </p>
            </div>
            <div className="w-7 h-7 md:w-8 md:h-8 bg-cyan-500/10 rounded-lg flex items-center justify-center">
              <DollarSign className="w-3.5 h-3.5 md:w-4 md:h-4 text-cyan-500" />
            </div>
          </div>
        </Card>
      </div>

      {/* News Widget - вариант 1: блок на Dashboard */}
      <NewsWidget />

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 md:gap-4">
        {/* Daily Performance Chart */}
        <Card className="bg-[#0f1420] border-[#1a1f2e] p-4">
          <h3 className="text-sm font-bold text-white mb-4">{t('dashboard.charts.passengerTrend')}</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={earningsData}>
              <defs>
                <linearGradient id="colorEarnings" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1f2e" />
              <XAxis dataKey="day" stroke="#6b7280" style={{ fontSize: '10px' }} />
              <YAxis stroke="#6b7280" style={{ fontSize: '10px' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#0f1420', 
                  border: '1px solid #1a1f2e',
                  borderRadius: '8px',
                  fontSize: '12px'
                }}
              />
              <Area 
                type="monotone" 
                dataKey="earnings" 
                stroke="#10b981" 
                fillOpacity={1} 
                fill="url(#colorEarnings)" 
              />
              <Area 
                type="monotone" 
                dataKey="expenses" 
                stroke="#ef4444" 
                fillOpacity={1} 
                fill="url(#colorExpenses)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* Fleet & Routes */}
        <Card className="bg-[#0f1420] border-[#1a1f2e] p-4">
          <h3 className="text-sm font-bold text-white mb-4">Operations</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-[#1a1f2e] rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center">
                  <Plane className="w-4 h-4 text-blue-400" />
                </div>
                <div>
                  <div className="text-xs text-gray-400">Aircraft</div>
                  <div className="text-sm font-bold text-white">{fleetCount} Total</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-green-400">{fleetCount} Active</div>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-[#1a1f2e] rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-cyan-500/10 rounded-lg flex items-center justify-center">
                  <MapPin className="w-4 h-4 text-cyan-400" />
                </div>
                <div>
                  <div className="text-xs text-gray-400">Routes</div>
                  <div className="text-sm font-bold text-white">{routesCount} Active</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-cyan-400">{dashboardData?.airline?.headquarters || gameState.airline.hubAirport || 'JFK'}</div>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-[#1a1f2e] rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-purple-500/10 rounded-lg flex items-center justify-center">
                  <Users className="w-4 h-4 text-purple-400" />
                </div>
                <div>
                  <div className="text-xs text-gray-400">Passengers</div>
                  <div className="text-sm font-bold text-white">{gameState.totalPassengers.toLocaleString()}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-gray-400">{gameState.reputation}% Rep</div>
              </div>
            </div>
            
            {/* Cargo Transported */}
            <div className="flex items-center justify-between p-3 bg-[#1a1f2e] rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-orange-500/10 rounded-lg flex items-center justify-center">
                  <Package className="w-4 h-4 text-orange-400" />
                </div>
                <div>
                  <div className="text-xs text-gray-400">Cargo Transported</div>
                  <div className="text-sm font-bold text-white">{(gameState.totalCargo || 0).toLocaleString()} tons</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-green-400">+{((gameState.totalCargo || 0) * 0.03).toFixed(1)}% Growth</div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Route Map - Compact */}
      <Card className="bg-[#0f1420] border-[#1a1f2e] p-4">
        <RouteNetworkMap routes={routes} hubAirport={gameState.airline.hubAirport || 'JFK'} />
      </Card>

      {/* Top Routes & Aircraft */}
      <Card className="bg-[#0f1420] border-[#1a1f2e] p-3 md:p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-white">{t('dashboard.sections.topRoutes')}</h3>
          <div className="flex gap-2">
            <button
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                routeTab === 'profitable' 
                  ? 'bg-green-500/20 text-green-400 border border-green-500/50' 
                  : 'text-gray-400 hover:text-gray-300'
              }`}
              onClick={() => setRouteTab('profitable')}
            >
              {t('dashboard.sections.profitable')}
            </button>
            <button
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                routeTab === 'loss' 
                  ? 'bg-red-500/20 text-red-400 border border-red-500/50' 
                  : 'text-gray-400 hover:text-gray-300'
              }`}
              onClick={() => setRouteTab('loss')}
            >
              {t('dashboard.sections.loss')}
            </button>
          </div>
        </div>
        <div className="space-y-2">
          {routeTab === 'profitable' ? (
            topProfitableRoutes.map((route, index) => (
              <div 
                key={route.from + route.to} 
                className="flex items-center gap-3 p-3 bg-[#1a1f2e] rounded-lg border border-[#2a2f3e] hover:border-cyan-500/30 transition-all"
              >
                <div className="flex items-center gap-3 flex-1">
                  <div className="text-lg font-bold text-gray-500">#{index + 1}</div>
                  <RouteDisplay origin={route.from} destination={route.to} className="flex-1" />
                </div>
                <div className="text-sm font-bold text-green-400">
                  +${route.profit.toLocaleString()}
                </div>
              </div>
            ))
          ) : (
            topLossRoutes.map((route, index) => (
              <div 
                key={route.from + route.to} 
                className="flex items-center gap-3 p-3 bg-[#1a1f2e] rounded-lg border border-[#2a2f3e] hover:border-red-500/30 transition-all"
              >
                <div className="flex items-center gap-3 flex-1">
                  <div className="text-lg font-bold text-gray-500">#{index + 1}</div>
                  <RouteDisplay origin={route.from} destination={route.to} className="flex-1" />
                </div>
                <div className="text-sm font-bold text-red-400">
                  ${route.profit.toLocaleString()}
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* Top Aircraft */}
      <Card className="bg-[#0f1420] border-[#1a1f2e] p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-white">{t('dashboard.sections.topAircraft')}</h3>
          <div className="flex gap-2">
            <button
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                aircraftTab === 'profitable' 
                  ? 'bg-green-500/20 text-green-400 border border-green-500/50' 
                  : 'text-gray-400 hover:text-gray-300'
              }`}
              onClick={() => setAircraftTab('profitable')}
            >
              {t('dashboard.sections.profitable')}
            </button>
            <button
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                aircraftTab === 'loss' 
                  ? 'bg-red-500/20 text-red-400 border border-red-500/50' 
                  : 'text-gray-400 hover:text-gray-300'
              }`}
              onClick={() => setAircraftTab('loss')}
            >
              {t('dashboard.sections.loss')}
            </button>
          </div>
        </div>
        <div className="space-y-2">
          {aircraftTab === 'profitable' ? (
            topProfitableAircraft.map((aircraft, index) => (
              <div 
                key={aircraft.registration} 
                className="flex items-center gap-3 p-3 bg-[#1a1f2e] rounded-lg border border-[#2a2f3e] hover:border-cyan-500/30 transition-all"
              >
                <div className="flex items-center gap-3 flex-1">
                  <div className="text-lg font-bold text-gray-500">#{index + 1}</div>
                  <div className="w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Plane className="w-4 h-4 text-blue-400" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-bold text-white">{aircraft.model}</div>
                    <div className="text-xs text-gray-400">{aircraft.registration} • {aircraft.flights || 0} {t('dashboard.sections.flights')}</div>
                  </div>
                </div>
                <div className="text-sm font-bold text-green-400">
                  +${aircraft.profit.toLocaleString()}
                </div>
              </div>
            ))
          ) : (
            topLossAircraft.map((aircraft, index) => (
              <div 
                key={aircraft.registration} 
                className="flex items-center gap-3 p-3 bg-[#1a1f2e] rounded-lg border border-[#2a2f3e] hover:border-red-500/30 transition-all"
              >
                <div className="flex items-center gap-3 flex-1">
                  <div className="text-lg font-bold text-gray-500">#{index + 1}</div>
                  <div className="w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Plane className="w-4 h-4 text-blue-400" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-bold text-white">{aircraft.model}</div>
                    <div className="text-xs text-gray-400">{aircraft.registration} • {aircraft.flights || 0} {t('dashboard.sections.flights')}</div>
                  </div>
                </div>
                <div className="text-sm font-bold text-red-400">
                  ${aircraft.profit.toLocaleString()}
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* Historical Events Panel */}
      <HistoricalEventsPanel gameDate={gameState.date} />

      {/* Weather Dashboard */}
      <WeatherDashboard gameDate={gameState.date} />

      {/* Weather Impact Panel */}
      <WeatherImpactPanel impactReport={weatherImpact} />

      {/* End Game Modal */}
      <EndGameModal
        isOpen={showEndGameModal}
        onClose={() => setShowEndGameModal(false)}
        stats={{
          airlineName: gameState.airline?.name || 'Unnamed Airline',
          airlineICAO: gameState.airline?.icao || 'XXXX',
          airlineIATA: gameState.airline?.iata || 'XX',
          playerName: gameState.airline?.ceoName || 'CEO',
          rank: 2,
          totalPlayers: 1247,
          
          // Financial Stats
          totalMoney: cash,
          totalRevenue: (gameState.totalProfit || 0) * 2.5,
          totalProfit: gameState.totalProfit || 0,
          netWorth: (gameState.money || 0) + ((gameState.totalProfit || 0) * 1.5),
          
          // Operations Stats
          totalPassengers: gameState.totalPassengers || 0,
          totalFlights: Math.floor((gameState.totalPassengers || 0) / 150),
          fleetSize: 18,
          totalRoutes: 24,
          
          // Performance Stats
          averageLoadFactor: 82,
          customerSatisfaction: gameState.reputation || 75,
          totalAirports: 42,
          
          // Achievements
          achievements: [
            { id: '1', name: 'First Million', icon: '💰', rarity: 'rare' as const },
            { id: '2', name: 'Fleet Master', icon: '✈️', rarity: 'epic' as const },
            { id: '3', name: 'Route King', icon: '🌍', rarity: 'legendary' as const },
            { id: '4', name: 'Perfect Score', icon: '⭐', rarity: 'epic' as const },
            { id: '5', name: 'Safety First', icon: '🛡️', rarity: 'rare' as const },
            { id: '6', name: 'Global Expansion', icon: '🌐', rarity: 'legendary' as const },
          ],
          
          // Time Stats
          gameDuration: '3 months, 15 days',
          serverName: 'Alpha Server',
          endDate: new Date().toLocaleDateString(),
        }}
      />
    </div>
  );
}