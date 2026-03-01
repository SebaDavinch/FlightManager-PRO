import { useEffect, useMemo, useState } from "react";
import { Card } from "../components/ui/card";
import { useGame } from "../contexts/GameContext";
import { TrendingUp, TrendingDown, DollarSign, Calendar, Plane, Users, Coffee, Monitor } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

export function Finances() {
  const { gameState } = useGame();
  const [earnings, setEarnings] = useState<Array<{ label: string; income: number; expenses: number; profit: number }>>([]);
  const [dailyIncome, setDailyIncome] = useState(0);
  const [dailyExpenses, setDailyExpenses] = useState(0);
  const [dailyProfit, setDailyProfit] = useState(0);

  useEffect(() => {
    let mounted = true;
    const loadDashboard = async () => {
      try {
        const currentAirlineRaw = localStorage.getItem('currentAirline');
        const currentServer = localStorage.getItem('currentServer');
        const currentAirline = currentAirlineRaw ? JSON.parse(currentAirlineRaw) : null;
        if (!currentAirline?.id) {
          return;
        }

        const query = new URLSearchParams({
          airline_id: String(currentAirline.id),
          world_id: String(currentServer || gameState.server || ''),
        });
        const response = await fetch(`/api/v2/dashboard?${query.toString()}`);
        if (!response.ok) {
          throw new Error(`Status ${response.status}`);
        }
        const data = await response.json();
        if (!mounted) return;

        const loadedEarnings = (data?.earnings || []).map((row: any) => ({
          label: row.label || `${row.day}.${row.month}`,
          income: Number(row.income || 0),
          expenses: Number(row.expenses || 0),
          profit: Number(row.profit || 0),
        }));

        setEarnings(loadedEarnings);
        setDailyIncome(Number(data?.stats?.dailyIncome || 0));
        setDailyExpenses(Number(data?.stats?.dailyExpenses || 0));
        setDailyProfit(Number(data?.stats?.dailyProfit || 0));
      } catch (error) {
        console.error('Failed to load financial dashboard data', error);
      }
    };

    loadDashboard();
    return () => {
      mounted = false;
    };
  }, [gameState.server]);

  const monthlyData = useMemo(
    () => (earnings.length ? earnings.map((e) => ({ month: e.label, revenue: e.income, expenses: e.expenses, profit: e.profit })) : [
      { month: 'N/A', revenue: 0, expenses: 0, profit: 0 },
    ]),
    [earnings]
  );

  const expenseBreakdown = useMemo(() => {
    const total = Math.max(1, dailyExpenses);
    return [
      { category: 'Fuel', amount: Math.round(total * 0.46), percentage: 46 },
      { category: 'Staff', amount: Math.round(total * 0.24), percentage: 24 },
      { category: 'Maintenance', amount: Math.round(total * 0.17), percentage: 17 },
      { category: 'Airport Fees', amount: Math.round(total * 0.09), percentage: 9 },
      { category: 'Insurance', amount: Math.round(total * 0.04), percentage: 4 },
    ];
  }, [dailyExpenses]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">Financial Overview</h1>
        <p className="text-gray-400 mt-1">Monitor your airline's financial performance and projections</p>
      </div>

      {/* Financial Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/20 p-6">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-green-400" />
            </div>
            <TrendingUp className="w-5 h-5 text-green-400" />
          </div>
          <div>
            <p className="text-sm text-gray-400 mb-1">Current Balance</p>
            <p className="text-2xl font-bold text-green-400">
              ${(gameState.cash / 1000000).toFixed(2)}M
            </p>
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp className="w-3 h-3 text-green-400" />
              <span className="text-xs text-green-400">+18.5% this month</span>
            </div>
          </div>
        </Card>

        <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-blue-400" />
            </div>
          </div>
          <div>
            <p className="text-sm text-gray-400 mb-1">Monthly Revenue</p>
            <p className="text-2xl font-bold text-white">
              ${(dailyIncome * 30 / 1000000).toFixed(2)}M
            </p>
            <p className="text-xs text-gray-400 mt-2">
              Projected for this month
            </p>
          </div>
        </Card>

        <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-red-500/20 rounded-lg flex items-center justify-center">
              <TrendingDown className="w-5 h-5 text-red-400" />
            </div>
          </div>
          <div>
            <p className="text-sm text-gray-400 mb-1">Monthly Expenses</p>
            <p className="text-2xl font-bold text-white">
              ${(dailyExpenses * 30 / 1000000).toFixed(2)}M
            </p>
            <p className="text-xs text-gray-400 mt-2">
              Average operational costs
            </p>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border-cyan-500/20 p-6">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-cyan-500/20 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-cyan-400" />
            </div>
          </div>
          <div>
            <p className="text-sm text-gray-400 mb-1">Net Profit</p>
            <p className="text-2xl font-bold text-cyan-400">
              ${((dailyProfit) * 30 / 1000000).toFixed(2)}M
            </p>
            <p className="text-xs text-gray-400 mt-2">
              This month's projection
            </p>
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Trend */}
        <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
          <h3 className="text-lg font-bold text-white mb-6">Revenue & Profit Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1f2e" />
              <XAxis dataKey="month" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#0f1420', 
                  border: '1px solid #1a1f2e',
                  borderRadius: '8px'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="revenue" 
                stroke="#3b82f6" 
                strokeWidth={2}
                dot={{ fill: '#3b82f6' }}
              />
              <Line 
                type="monotone" 
                dataKey="profit" 
                stroke="#10b981" 
                strokeWidth={2}
                dot={{ fill: '#10b981' }}
              />
            </LineChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500" />
              <span className="text-sm text-gray-400">Revenue</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-500" />
              <span className="text-sm text-gray-400">Profit</span>
            </div>
          </div>
        </Card>

        {/* Expense Breakdown */}
        <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
          <h3 className="text-lg font-bold text-white mb-6">Expense Breakdown</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={expenseBreakdown}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1f2e" />
              <XAxis dataKey="category" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#0f1420', 
                  border: '1px solid #1a1f2e',
                  borderRadius: '8px'
                }}
              />
              <Bar dataKey="amount" fill="#ef4444" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-4">
            <div className="text-sm text-gray-400">Total Daily Expenses</div>
            <div className="text-xl font-bold text-red-400">
              ${dailyExpenses.toLocaleString()}
            </div>
          </div>
        </Card>
      </div>

      {/* Detailed Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Income Sources */}
        <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
          <h3 className="text-lg font-bold text-white mb-4">Income Sources</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-[#1a1f2e] rounded-lg">
              <div className="flex items-center gap-3">
                <Users className="w-5 h-5 text-blue-400" />
                <span className="text-white">Passenger Tickets</span>
              </div>
              <div className="text-right">
                <div className="text-green-400 font-bold">+$485,000</div>
                <div className="text-xs text-gray-400">{dailyIncome > 0 ? `${Math.round((dailyIncome / Math.max(1, dailyIncome + 83600)) * 100)}%` : '0%'}</div>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-[#1a1f2e] rounded-lg">
              <div className="flex items-center gap-3">
                <Plane className="w-5 h-5 text-purple-400" />
                <span className="text-white">Cargo Services</span>
              </div>
              <div className="text-right">
                <div className="text-green-400 font-bold">+$65,000</div>
                <div className="text-xs text-gray-400">11%</div>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-[#1a1f2e] rounded-lg">
              <div className="flex items-center gap-3">
                <Coffee className="w-5 h-5 text-cyan-400" />
                <span className="text-white">IFS Revenue</span>
              </div>
              <div className="text-right">
                <div className="text-green-400 font-bold">+$18,200</div>
                <div className="text-xs text-gray-400">3%</div>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-[#1a1f2e] rounded-lg">
              <div className="flex items-center gap-3">
                <Monitor className="w-5 h-5 text-purple-400" />
                <span className="text-white">IFE Revenue</span>
              </div>
              <div className="text-right">
                <div className="text-green-400 font-bold">+$25,600</div>
                <div className="text-xs text-gray-400">5%</div>
              </div>
            </div>
          </div>
        </Card>

        {/* Cost Breakdown */}
        <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
          <h3 className="text-lg font-bold text-white mb-4">Cost Breakdown</h3>
          <div className="space-y-3">
            {expenseBreakdown.map((expense, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-white text-sm">{expense.category}</span>
                  <span className="text-red-400 font-bold">${expense.amount.toLocaleString()}</span>
                </div>
                <div className="h-2 bg-[#1a1f2e] rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-red-500 to-orange-500"
                    style={{ width: `${expense.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Financial Projections */}
      <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/20 p-6">
        <h3 className="text-lg font-bold text-white mb-4">Financial Projections</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#0f1420]/50 rounded-lg p-4">
            <div className="text-sm text-gray-400 mb-2">Projected Annual Revenue</div>
            <div className="text-2xl font-bold text-purple-400">
              ${((dailyIncome * 365) / 1000000).toFixed(1)}M
            </div>
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp className="w-3 h-3 text-green-400" />
              <span className="text-xs text-green-400">+24% YoY growth</span>
            </div>
          </div>

          <div className="bg-[#0f1420]/50 rounded-lg p-4">
            <div className="text-sm text-gray-400 mb-2">Break-even Point</div>
            <div className="text-2xl font-bold text-cyan-400">Q2 2021</div>
            <div className="text-xs text-gray-400 mt-2">
              At current growth rate
            </div>
          </div>

          <div className="bg-[#0f1420]/50 rounded-lg p-4">
            <div className="text-sm text-gray-400 mb-2">ROI Forecast</div>
            <div className="text-2xl font-bold text-green-400">156%</div>
            <div className="text-xs text-gray-400 mt-2">
              Within 3 years
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}