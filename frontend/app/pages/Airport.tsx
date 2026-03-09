import { useParams, useNavigate } from 'react-router';
import { airports, countryFlags } from '../data/gameData';
import { useGame } from '../contexts/GameContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Plane, MapPin, TrendingUp, ArrowLeft, Navigation } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import Plot from 'react-plotly.js';

export function Airport() {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const { playerRoutes } = useGame();

  const airport = airports.find(a => a.code === code);

  if (!airport) {
    return (
      <div className="min-h-screen bg-[#0a0e1a] flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white mb-4">Airport Not Found</h1>
          <Button onClick={() => navigate('/world')} className="bg-cyan-500 hover:bg-cyan-600">
            Back to World
          </Button>
        </div>
      </div>
    );
  }

  // Фильтр маршрутов для этого аэропорта
  const routesFromAirport = playerRoutes.filter(route => route.from === airport.code);

  // Расчет market share - дол рынка по авиакомпаниям
  const airlineStats = routesFromAirport.reduce((acc, route) => {
    const key = route.airlineIata;
    if (!acc[key]) {
      acc[key] = {
        name: route.airlineName,
        iata: route.airlineIata,
        flights: 0,
        routes: 0,
      };
    }
    acc[key].flights += route.frequency;
    acc[key].routes += 1;
    return acc;
  }, {} as Record<string, { name: string; iata: string; flights: number; routes: number }>);

  const marketShareData = Object.values(airlineStats).map(airline => ({
    name: `${airline.name} (${airline.iata})`,
    value: airline.flights,
    routes: airline.routes,
  }));

  const COLORS = ['#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

  // Данные для графика по направлениям
  const topDestinations = routesFromAirport
    .reduce((acc, route) => {
      const destAirport = airports.find(a => a.code === route.to);
      const destName = destAirport?.city || route.to;
      
      if (!acc[route.to]) {
        acc[route.to] = {
          name: destName,
          code: route.to,
          flights: 0,
        };
      }
      acc[route.to].flights += route.frequency;
      return acc;
    }, {} as Record<string, { name: string; code: string; flights: number }>);

  const destinationData = Object.values(topDestinations)
    .sort((a, b) => b.flights - a.flights)
    .slice(0, 10);

  const totalFlights = routesFromAirport.reduce((sum, route) => sum + route.frequency, 0);
  const totalRoutes = routesFromAirport.length;
  const totalAirlines = Object.keys(airlineStats).length;

  return (
    <div className="min-h-screen bg-[#0a0e1a] p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button
            onClick={() => navigate('/world')}
            variant="ghost"
            className="text-gray-400 hover:text-white"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to World
          </Button>
        </div>

        {/* Airport Info Card */}
        <Card className="bg-gradient-to-br from-[#0f1420] to-[#1a1f2e] border-[#1a1f2e] p-8">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-6">
              <div className="w-20 h-20 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-cyan-500/20">
                <Plane className="w-10 h-10 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-5xl">{countryFlags[airport.countryCode]}</span>
                  <div>
                    <h1 className="text-4xl font-black text-white">{airport.code}</h1>
                    <p className="text-lg text-gray-400">{airport.name}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 mt-4">
                  <div className="flex items-center gap-2 text-gray-400">
                    <MapPin className="w-4 h-4" />
                    <span>{airport.city}, {airport.country}</span>
                  </div>
                  <div className="px-3 py-1 bg-cyan-500/10 border border-cyan-500/20 rounded-full">
                    <span className="text-sm font-medium text-cyan-400 uppercase">{airport.size} Airport</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8 pt-6 border-t border-[#1a1f2e]">
            <div className="bg-[#0a0e1a] rounded-lg p-4">
              <div className="text-sm text-gray-500 mb-1">Total Routes</div>
              <div className="text-3xl font-bold text-white">{totalRoutes}</div>
            </div>
            <div className="bg-[#0a0e1a] rounded-lg p-4">
              <div className="text-sm text-gray-500 mb-1">Daily Flights</div>
              <div className="text-3xl font-bold text-cyan-400">{totalFlights}</div>
            </div>
            <div className="bg-[#0a0e1a] rounded-lg p-4">
              <div className="text-sm text-gray-500 mb-1">Airlines Operating</div>
              <div className="text-3xl font-bold text-purple-400">{totalAirlines}</div>
            </div>
          </div>
        </Card>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Market Share 3D Pie Chart */}
          <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-cyan-400" />
              Market Share
            </h2>
            <div className="h-80">
              <Plot
                data={[
                  {
                    type: 'pie',
                    values: marketShareData.map(d => d.value),
                    labels: marketShareData.map(d => d.name),
                    marker: {
                      colors: COLORS,
                      line: {
                        color: '#0a0e1a',
                        width: 2
                      }
                    },
                    textposition: 'outside',
                    textinfo: 'label+percent',
                    hole: 0.3,
                    pull: marketShareData.map((_, i) => i === 0 ? 0.1 : 0),
                    hoverinfo: 'label+value+percent',
                    hoverlabel: {
                      bgcolor: '#0f1420',
                      bordercolor: '#1a1f2e',
                      font: { color: '#fff' }
                    },
                  }
                ]}
                layout={{
                  paper_bgcolor: 'rgba(0,0,0,0)',
                  plot_bgcolor: 'rgba(0,0,0,0)',
                  font: { color: '#9ca3af', size: 11 },
                  showlegend: false,
                  margin: { t: 20, b: 20, l: 20, r: 20 },
                  height: 320,
                }}
                config={{ 
                  displayModeBar: false,
                  responsive: true 
                }}
                style={{ width: '100%', height: '100%' }}
              />
            </div>
          </Card>

          {/* Top Destinations Bar Chart */}
          <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              <Navigation className="w-6 h-6 text-cyan-400" />
              Top Destinations
            </h2>
            <div className="h-80">
              <Plot
                data={[
                  {
                    type: 'bar',
                    x: destinationData.map(d => d.code),
                    y: destinationData.map(d => d.flights),
                    marker: {
                      color: destinationData.map((_, i) => COLORS[i % COLORS.length]),
                      line: {
                        color: '#0a0e1a',
                        width: 1.5
                      },
                      opacity: 0.9
                    },
                    hovertemplate: '<b>%{x}</b><br>%{y} flights/day<extra></extra>',
                    hoverlabel: {
                      bgcolor: '#0f1420',
                      bordercolor: '#1a1f2e',
                      font: { color: '#fff' }
                    },
                  }
                ]}
                layout={{
                  paper_bgcolor: 'rgba(0,0,0,0)',
                  plot_bgcolor: 'rgba(0,0,0,0)',
                  font: { color: '#9ca3af', size: 12 },
                  xaxis: {
                    gridcolor: '#1a1f2e',
                    zerolinecolor: '#1a1f2e',
                  },
                  yaxis: {
                    gridcolor: '#1a1f2e',
                    zerolinecolor: '#1a1f2e',
                    title: 'Flights per Day'
                  },
                  margin: { t: 20, b: 40, l: 50, r: 20 },
                  height: 320,
                }}
                config={{ 
                  displayModeBar: false,
                  responsive: true 
                }}
                style={{ width: '100%', height: '100%' }}
              />
            </div>
          </Card>
        </div>

        {/* Routes Table */}
        <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <Plane className="w-6 h-6 text-cyan-400" />
            All Routes from {airport.code}
          </h2>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#1a1f2e]">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-400">Airline</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-400">From</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-400">To</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-400">Distance</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-400">Frequency</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-400">Price</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-400">Demand</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-400">Daily Profit</th>
                </tr>
              </thead>
              <tbody>
                {routesFromAirport.map((route) => {
                  const destAirport = airports.find(a => a.code === route.to);
                  return (
                    <tr key={route.id} className="border-b border-[#1a1f2e] hover:bg-[#0a0e1a] transition-colors">
                      <td className="py-4 px-4">
                        <div>
                          <div className="font-medium text-white">{route.airlineName}</div>
                          <div className="text-sm text-gray-500">{route.airlineIata} / {route.airlineIcao}</div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{countryFlags[airport.countryCode]}</span>
                          <span className="font-mono font-bold text-white">{route.from}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{destAirport ? countryFlags[destAirport.countryCode] : '🌍'}</span>
                          <div>
                            <div className="font-mono font-bold text-white">{route.to}</div>
                            <div className="text-sm text-gray-500">{destAirport?.city}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-gray-300">{route.distance.toLocaleString()} km</span>
                      </td>
                      <td className="py-4 px-4">
                        <span className="font-bold text-cyan-400">{route.frequency}x/day</span>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-green-400">${route.ticketPrice}</span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-[#1a1f2e] rounded-full h-2">
                            <div 
                              className={`h-full rounded-full ${
                                route.demand >= 90 ? 'bg-green-500' :
                                route.demand >= 70 ? 'bg-yellow-500' :
                                'bg-red-500'
                              }`}
                              style={{ width: `${route.demand}%` }}
                            />
                          </div>
                          <span className="text-sm text-gray-400">{route.demand}%</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="font-bold text-green-400">${route.dailyProfit.toLocaleString()}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {routesFromAirport.length === 0 && (
            <div className="text-center py-12">
              <Plane className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No routes from this airport yet</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}