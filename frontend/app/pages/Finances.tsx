import { FinancesHelp } from "../components/GameHelpTooltip";
import { Card } from "../components/ui/card";
import { useGame } from "../contexts/GameContext";
import { TrendingUp, TrendingDown, DollarSign, Calendar, Plane, Users, Coffee, Monitor } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

export function Finances() {
  const { gameState } = useGame();

  const fuelHistory = gameState.fuelConsumptionHistory || [];
  const recentFuel = fuelHistory.slice(-6);
  const dailyFuelMarketCost = gameState.fuelReserves?.dailyFuelCostMarket || 0;
  const effectiveDailyExpenses = gameState.dailyExpenses + dailyFuelMarketCost;

  const monthlyData = recentFuel.length
    ? recentFuel.map((entry, index) => {
        const revenue = gameState.dailyProfit * 30;
        const expenses = (gameState.dailyExpenses + (entry.costMarket || 0)) * 30;
        return {
          month: entry.day || `P${index + 1}`,
          revenue,
          expenses,
          profit: revenue - expenses,
        };
      })
    : [
        { month: 'Jan', revenue: 4200000, expenses: 3800000, profit: 400000 },
        { month: 'Feb', revenue: 4500000, expenses: 3850000, profit: 650000 },
        { month: 'Mar', revenue: 4800000, expenses: 3900000, profit: 900000 },
        { month: 'Apr', revenue: 5100000, expenses: 3950000, profit: 1150000 },
        { month: 'May', revenue: 5400000, expenses: 4000000, profit: 1400000 },
        { month: 'Jun', revenue: 5700000, expenses: 4100000, profit: 1600000 },
      ];

  const nonFuelExpenses = Math.max(0, gameState.dailyExpenses);
  const expenseBreakdown = [
    { category: 'Fuel', amount: Math.round(dailyFuelMarketCost) },
    { category: 'Staff', amount: Math.round(nonFuelExpenses * 0.42) },
    { category: 'Maintenance', amount: Math.round(nonFuelExpenses * 0.28) },
    { category: 'Airport Fees', amount: Math.round(nonFuelExpenses * 0.18) },
    { category: 'Insurance', amount: Math.round(nonFuelExpenses * 0.12) },
  ].map((item) => ({
    ...item,
    percentage: effectiveDailyExpenses > 0 ? Math.max(1, Math.round((item.amount / effectiveDailyExpenses) * 100)) : 0,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-2">
        <div>
          <h1 className="text-3xl font-bold text-white">Financial Overview</h1>
          <p className="text-gray-400 mt-1">Monitor your airline's financial performance and projections</p>
        </div>
        <FinancesHelp />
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
            <p className="text-sm text-gray-400 mb-1">Monthly Operating Profit</p>
            <p className="text-2xl font-bold text-white">
              ${(gameState.dailyProfit * 30 / 1000000).toFixed(2)}M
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
              ${(effectiveDailyExpenses * 30 / 1000000).toFixed(2)}M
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
              ${((gameState.dailyProfit - effectiveDailyExpenses) * 30 / 1000000).toFixed(2)}M
            </p>
            <p className="text-xs text-gray-400 mt-2">
              This month's projection
            </p>
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profit Trend */}
        <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
          <h3 className="text-lg font-bold text-white mb-6">Operating Profit & Net Profit Trend</h3>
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
              <span className="text-sm text-gray-400">Operating Profit</span>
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
              ${effectiveDailyExpenses.toLocaleString()}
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
                <div className="text-xs text-gray-400">84%</div>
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
            <div className="text-sm text-gray-400 mb-2">Projected Annual Operating Profit</div>
            <div className="text-2xl font-bold text-purple-400">
              ${((gameState.dailyProfit * 365) / 1000000).toFixed(1)}M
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