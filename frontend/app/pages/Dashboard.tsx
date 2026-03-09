import { useMemo, useState } from "react";
import { Card } from "../components/ui/card";
import { useGame } from "../contexts/GameContext";
import { useLanguage } from "../contexts/LanguageContext";
import { t } from "../locales/translations";
import { TrendingUp, TrendingDown, DollarSign, Plane, MapPin, Users, BarChart3, Building2 } from "lucide-react";
import { ResponsiveContainer, CartesianGrid, XAxis, YAxis, Tooltip, LineChart, Line, ReferenceLine } from "recharts";
import { RouteNetworkMap } from "../components/RouteNetworkMap";
import { RouteDisplay } from "../components/RouteDisplay";

// Dashboard page component
export default function Dashboard() {
  const { language } = useLanguage();
  const { gameState } = useGame();
  const [routeTab, setRouteTab] = useState<'profitable' | 'loss'>('profitable');
  const [aircraftTab, setAircraftTab] = useState<'profitable' | 'loss'>('profitable');
  const [chartTab, setChartTab] = useState<'revenue' | 'passengers' | 'valuation'>('revenue');

  const earningsData = useMemo(() => {
    const history = gameState.fuelConsumptionHistory || [];
    const recent = history.slice(-6);
    if (!recent.length) {
      return [
        { day: 'Day 1', earnings: -120000, expenses: 390000 },
        { day: 'Day 2', earnings: -45000, expenses: 395000 },
        { day: 'Day 3', earnings: 80000, expenses: 400000 },
        { day: 'Day 4', earnings: 210000, expenses: 405000 },
        { day: 'Day 5', earnings: 560000, expenses: 410000 },
        { day: 'Day 6', earnings: 575600, expenses: 389683 },
      ];
    }

    return recent.map((entry, index) => {
      const label = entry.day || `Day ${index + 1}`;
      const marketFuelCost = entry.costMarket || 0;
      const reserveFuelCost = entry.costReserves || 0;
      const expenses = Math.round(gameState.dailyExpenses + marketFuelCost + reserveFuelCost);
      const earnings = Math.round(gameState.dailyProfit - marketFuelCost);
      return { day: label, earnings, expenses };
    });
  }, [gameState.dailyExpenses, gameState.dailyProfit, gameState.fuelConsumptionHistory]);

  const passengerData = [
    { day: 'Day 1', passengers: 1240 },
    { day: 'Day 2', passengers: 1385 },
    { day: 'Day 3', passengers: 1520 },
    { day: 'Day 4', passengers: 1610 },
    { day: 'Day 5', passengers: 1745 },
    { day: 'Day 6', passengers: 1890 },
  ];

  const valuationData = [
    { day: 'Day 1', value: -2400000 },
    { day: 'Day 2', value: -1800000 },
    { day: 'Day 3', value: -500000 },
    { day: 'Day 4', value: 1200000 },
    { day: 'Day 5', value: 4600000 },
    { day: 'Day 6', value: 8900000 },
  ];

  const routes = [
    { from: 'JFK', to: 'LAX', status: 'active' as const },
    { from: 'JFK', to: 'LHR', status: 'active' as const },
    { from: 'DME', to: 'LHR', status: 'active' as const },
    { from: 'JFK', to: 'CDG', status: 'active' as const },
  ];

  const topProfitableRoutes = [
    { from: 'JFK', fromName: 'New York', to: 'LAX', toName: 'Los Angeles', country: 'US', profit: 45600 },
    { from: 'LHR', fromName: 'London', to: 'CDG', toName: 'Paris', country: 'GB', profit: 38200 },
    { from: 'DME', fromName: 'Moscow', to: 'SVO', toName: 'Moscow', country: 'RU', profit: 32100 },
  ];

  const topLossRoutes = [
    { from: 'JFK', fromName: 'New York', to: 'SYD', toName: 'Sydney', country: 'US', profit: -12400 },
    { from: 'FRA', fromName: 'Frankfurt', to: 'DXB', toName: 'Dubai', country: 'DE', profit: -8900 },
    { from: 'AMS', fromName: 'Amsterdam', to: 'NRT', toName: 'Tokyo', country: 'NL', profit: -6500 },
  ];

  const topProfitableAircraft = [
    { model: 'Boeing 737-800', registration: 'N12345', profit: 18500, flights: 24 },
    { model: 'Airbus A320neo', registration: 'N67890', profit: 16200, flights: 22 },
    { model: 'Boeing 787-9', registration: 'N11223', profit: 14800, flights: 18 },
  ];

  const topLossAircraft = [
    { model: 'Airbus A380', registration: 'N99887', profit: -5400, flights: 8 },
    { model: 'Boeing 747-8', registration: 'N44556', profit: -3200, flights: 6 },
    { model: 'Airbus A340', registration: 'N77889', profit: -2100, flights: 4 },
  ];

  const dailyFuelMarketCost = gameState.fuelReserves?.dailyFuelCostMarket || 0;
  const netProfit = gameState.dailyProfit - gameState.dailyExpenses - dailyFuelMarketCost;

  // Get fleet and route counts from game state
  const fleetCount = (gameState.fleet || []).length;
  const activeFleet = (gameState.fleet || []).filter((a: any) => a.status === 'active' || !a.status).length;
  const activeRoutes = (gameState.routes || []).length;

  return (
    <div className="space-y-3 md:space-y-4">
      {/* Compact Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
        <Card className="bg-[#0f1420] border-[#1a1f2e] p-3 md:p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] md:text-xs text-gray-400">{t('dashboard.stats.dailyProfit', language)}</p>
              <p className="text-lg md:text-xl font-bold text-green-500 mt-1">
                +${(gameState.dailyProfit).toLocaleString()}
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
              <p className="text-[10px] md:text-xs text-gray-400">Daily Expenses</p>
              <p className="text-lg md:text-xl font-bold text-red-500 mt-1">
                -${(gameState.dailyExpenses).toLocaleString()}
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
              <p className="text-[10px] md:text-xs text-gray-400">{t('dashboard.charts.profitMargin', language)}</p>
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

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 md:gap-4">
        {/* Performance Trend Chart */}
        <Card className="bg-[#0f1420] border-[#1a1f2e] p-4">
          {/* Chart Tabs */}
          <div className="flex items-center gap-1 mb-4">
            <button
              onClick={() => setChartTab('revenue')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                chartTab === 'revenue'
                  ? 'bg-green-500/20 text-green-400 border border-green-500/40'
                  : 'text-gray-400 hover:text-gray-300 hover:bg-[#1a1f2e]'
              }`}
            >
              <DollarSign className="w-3 h-3" />
              Profit & Expenses
            </button>
            <button
              onClick={() => setChartTab('passengers')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                chartTab === 'passengers'
                  ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40'
                  : 'text-gray-400 hover:text-gray-300 hover:bg-[#1a1f2e]'
              }`}
            >
              <Users className="w-3 h-3" />
              Passenger Traffic
            </button>
            <button
              onClick={() => setChartTab('valuation')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                chartTab === 'valuation'
                  ? 'bg-purple-500/20 text-purple-400 border border-purple-500/40'
                  : 'text-gray-400 hover:text-gray-300 hover:bg-[#1a1f2e]'
              }`}
            >
              <Building2 className="w-3 h-3" />
              Company Value
            </button>
          </div>

          {/* Profit & Expenses Chart */}
          {chartTab === 'revenue' && (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={earningsData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a1f2e" />
                  <XAxis dataKey="day" stroke="#6b7280" style={{ fontSize: '10px' }} />
                  <YAxis stroke="#6b7280" style={{ fontSize: '10px' }} />
                  <ReferenceLine y={0} stroke="#374151" strokeDasharray="3 3" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#0f1420', 
                      border: '1px solid #1a1f2e',
                      borderRadius: '8px',
                      fontSize: '12px'
                    }}
                    formatter={(value: number, name: string) => ['$' + value.toLocaleString(), name]}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="earnings" 
                    stroke="#10b981" 
                    strokeWidth={2}
                    dot={false}
                    name="Profit"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="expenses" 
                    stroke="#ef4444" 
                    strokeWidth={2}
                    dot={false}
                    name="Expenses"
                  />
                </LineChart>
              </ResponsiveContainer>
              <div className="flex items-center gap-4 mt-3">
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                  <span className="text-[10px] text-gray-400">Profit</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
                  <span className="text-[10px] text-gray-400">Expenses</span>
                </div>
              </div>
            </>
          )}

          {/* Passenger Traffic Chart */}
          {chartTab === 'passengers' && (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={passengerData}>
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
                    formatter={(value: number, name: string) => [value.toLocaleString() + ' pax', name]}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="passengers" 
                    stroke="#06b6d4" 
                    strokeWidth={2}
                    dot={false}
                    name="Passengers"
                  />
                </LineChart>
              </ResponsiveContainer>
              <div className="flex items-center gap-4 mt-3">
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-cyan-500" />
                  <span className="text-[10px] text-gray-400">Passengers transported</span>
                </div>
              </div>
            </>
          )}

          {/* Company Valuation Chart */}
          {chartTab === 'valuation' && (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={valuationData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a1f2e" />
                  <XAxis dataKey="day" stroke="#6b7280" style={{ fontSize: '10px' }} />
                  <YAxis stroke="#6b7280" style={{ fontSize: '10px' }} tickFormatter={(v) => `$${(v / 1000000).toFixed(0)}M`} />
                  <ReferenceLine y={0} stroke="#374151" strokeDasharray="3 3" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#0f1420', 
                      border: '1px solid #1a1f2e',
                      borderRadius: '8px',
                      fontSize: '12px'
                    }}
                    formatter={(value: number, name: string) => ['$' + (value / 1000000).toFixed(2) + 'M', name]}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="value" 
                    stroke="#a855f7" 
                    strokeWidth={2}
                    dot={false}
                    name="Total Value"
                  />
                </LineChart>
              </ResponsiveContainer>
              <div className="flex items-center gap-4 mt-3">
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-purple-500" />
                  <span className="text-[10px] text-gray-400">Total Value</span>
                </div>
              </div>
            </>
          )}
        </Card>

        {/* Operations */}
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
                <div className="text-xs text-green-400">{activeFleet} Active</div>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-[#1a1f2e] rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-cyan-500/10 rounded-lg flex items-center justify-center">
                  <MapPin className="w-4 h-4 text-cyan-400" />
                </div>
                <div>
                  <div className="text-xs text-gray-400">Routes</div>
                  <div className="text-sm font-bold text-white">{activeRoutes} Active</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-cyan-400">{gameState.airline.hubAirport || 'IMO'}</div>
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
          </div>
        </Card>
      </div>

      {/* Route Map */}
      <Card className="bg-[#0f1420] border-[#1a1f2e] p-4">
        <RouteNetworkMap routes={routes} hubAirport={gameState.airline.hubAirport || 'JFK'} />
      </Card>

      {/* Top Routes & Top Aircraft — side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 md:gap-4">
        {/* Top Routes */}
        <Card className="bg-[#0f1420] border-[#1a1f2e] p-3 md:p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-white">{t('dashboard.sections.topRoutes', language)}</h3>
            <div className="flex gap-2">
              <button
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                  routeTab === 'profitable' 
                    ? 'bg-green-500/20 text-green-400 border border-green-500/50' 
                    : 'text-gray-400 hover:text-gray-300'
                }`}
                onClick={() => setRouteTab('profitable')}
              >
                {t('dashboard.sections.profitable', language)}
              </button>
              <button
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                  routeTab === 'loss' 
                    ? 'bg-red-500/20 text-red-400 border border-red-500/50' 
                    : 'text-gray-400 hover:text-gray-300'
                }`}
                onClick={() => setRouteTab('loss')}
              >
                {t('dashboard.sections.loss', language)}
              </button>
            </div>
          </div>
          <div className="space-y-2">
            {routeTab === 'profitable' ? (
              topProfitableRoutes.length > 0 ? (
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
                <div className="p-4 text-sm text-gray-500 bg-[#1a1f2e] rounded-lg">
                  No profitable routes yet.
                </div>
              )
            ) : (
              topLossRoutes.length > 0 ? (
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
              ) : (
                <div className="p-4 text-sm text-gray-500 bg-[#1a1f2e] rounded-lg">
                  No loss-making routes.
                </div>
              )
            )}
          </div>
        </Card>

        {/* Top Aircraft */}
        <Card className="bg-[#0f1420] border-[#1a1f2e] p-3 md:p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-white">{t('dashboard.sections.topAircraft', language)}</h3>
            <div className="flex gap-2">
              <button
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                  aircraftTab === 'profitable' 
                    ? 'bg-green-500/20 text-green-400 border border-green-500/50' 
                    : 'text-gray-400 hover:text-gray-300'
                }`}
                onClick={() => setAircraftTab('profitable')}
              >
                {t('dashboard.sections.profitable', language)}
              </button>
              <button
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                  aircraftTab === 'loss' 
                    ? 'bg-red-500/20 text-red-400 border border-red-500/50' 
                    : 'text-gray-400 hover:text-gray-300'
                }`}
                onClick={() => setAircraftTab('loss')}
              >
                {t('dashboard.sections.loss', language)}
              </button>
            </div>
          </div>
          <div className="space-y-2">
            {aircraftTab === 'profitable' ? (
              gameState.fleet && gameState.fleet.length > 0 ? (
                gameState.fleet.slice(0, 5).map((aircraft: any, index: number) => (
                  <div 
                    key={aircraft.registration || aircraft.id || index} 
                    className="flex items-center gap-3 p-3 bg-[#1a1f2e] rounded-lg border border-[#2a2f3e] hover:border-cyan-500/30 transition-all"
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <div className="text-lg font-bold text-gray-500">#{index + 1}</div>
                      <div className="w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Plane className="w-4 h-4 text-blue-400" />
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-bold text-white">{aircraft.model || aircraft.type}</div>
                        <div className="text-xs text-gray-400">{aircraft.registration} • {aircraft.flights || 0} {t('dashboard.sections.flights', language)}</div>
                      </div>
                    </div>
                    <div className="text-sm font-bold text-green-400">
                      +${(aircraft.totalProfit || aircraft.profit || 0).toLocaleString()}
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-4 text-sm text-gray-500 bg-[#1a1f2e] rounded-lg">
                  No aircraft in fleet yet.
                </div>
              )
            ) : (
              <div className="p-4 text-sm text-gray-500 bg-[#1a1f2e] rounded-lg">
                No loss-making aircraft.
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}