import { useState } from 'react';
import { motion } from 'motion/react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Fuel,
  Users,
  Plane,
  Settings,
  Save,
  RotateCcw,
  Percent,
  BarChart3,
  ArrowUp,
  ArrowDown,
  AlertTriangle,
  CheckCircle2,
  Banknote,
  PiggyBank,
  Receipt,
  Calculator,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface EconomySetting {
  id: string;
  category: string;
  name: string;
  description: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
}

const economySettings: EconomySetting[] = [
  { id: 'fuel_base', category: 'Fuel', name: 'Base Fuel Price', description: 'Price per gallon of Jet-A1 fuel', value: 5.42, unit: '$/gal', min: 1, max: 15, step: 0.01, defaultValue: 5.42 },
  { id: 'fuel_volatility', category: 'Fuel', name: 'Fuel Price Volatility', description: 'Random fluctuation range per game tick', value: 3.5, unit: '%', min: 0, max: 20, step: 0.5, defaultValue: 3.5 },
  { id: 'ticket_base_dom', category: 'Tickets', name: 'Domestic Base Fare', description: 'Base ticket price for domestic routes', value: 120, unit: '$', min: 30, max: 500, step: 5, defaultValue: 120 },
  { id: 'ticket_base_intl', category: 'Tickets', name: 'International Base Fare', description: 'Base ticket price for international routes', value: 350, unit: '$', min: 100, max: 2000, step: 10, defaultValue: 350 },
  { id: 'demand_multiplier', category: 'Demand', name: 'Global Demand Multiplier', description: 'Overall passenger demand scaling factor', value: 1.0, unit: 'x', min: 0.1, max: 5.0, step: 0.1, defaultValue: 1.0 },
  { id: 'demand_seasonal', category: 'Demand', name: 'Seasonal Swing', description: 'How much seasons affect demand', value: 25, unit: '%', min: 0, max: 50, step: 1, defaultValue: 25 },
  { id: 'mx_cost_mult', category: 'Maintenance', name: 'Maintenance Cost Multiplier', description: 'Scaling factor for aircraft maintenance', value: 1.0, unit: 'x', min: 0.5, max: 3.0, step: 0.1, defaultValue: 1.0 },
  { id: 'mx_interval', category: 'Maintenance', name: 'C-Check Interval', description: 'Flights between major maintenance checks', value: 2500, unit: 'flights', min: 500, max: 10000, step: 100, defaultValue: 2500 },
  { id: 'loan_interest', category: 'Banking', name: 'Loan Interest Rate', description: 'Annual interest rate for bank loans', value: 6.5, unit: '%', min: 1, max: 25, step: 0.5, defaultValue: 6.5 },
  { id: 'starting_cash', category: 'Banking', name: 'Starting Capital', description: 'Cash given to new airlines', value: 10000000, unit: '$', min: 1000000, max: 100000000, step: 1000000, defaultValue: 10000000 },
  { id: 'airport_fee_mult', category: 'Fees', name: 'Airport Fee Multiplier', description: 'Landing & gate fee scaling', value: 1.0, unit: 'x', min: 0.1, max: 5.0, step: 0.1, defaultValue: 1.0 },
  { id: 'tax_rate', category: 'Fees', name: 'Tax Rate', description: 'Tax on airline profits', value: 15, unit: '%', min: 0, max: 50, step: 1, defaultValue: 15 },
];

const economyHistory = [
  { tick: 'T-30', fuel: 5.12, demand: 0.95, avgFare: 215 },
  { tick: 'T-25', fuel: 5.28, demand: 1.02, avgFare: 225 },
  { tick: 'T-20', fuel: 5.35, demand: 1.08, avgFare: 230 },
  { tick: 'T-15', fuel: 5.42, demand: 1.10, avgFare: 228 },
  { tick: 'T-10', fuel: 5.65, demand: 0.98, avgFare: 240 },
  { tick: 'T-5', fuel: 5.50, demand: 1.05, avgFare: 235 },
  { tick: 'Now', fuel: 5.42, demand: 1.00, avgFare: 232 },
];

export function AdminFinancesPage() {
  const [settings, setSettings] = useState(economySettings);
  const [hasChanges, setHasChanges] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState<string | null>('Fuel');

  const categories = Array.from(new Set(settings.map((s) => s.category)));

  const updateSetting = (id: string, value: number) => {
    setSettings((prev) => prev.map((s) => (s.id === id ? { ...s, value } : s)));
    setHasChanges(true);
  };

  const resetAll = () => {
    setSettings((prev) => prev.map((s) => ({ ...s, value: s.defaultValue })));
    setHasChanges(true);
    toast.info('Settings reset to defaults');
  };

  const saveChanges = () => {
    setHasChanges(false);
    toast.success('Economy settings saved');
  };

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case 'Fuel': return <Fuel className="w-4 h-4" />;
      case 'Tickets': return <Receipt className="w-4 h-4" />;
      case 'Demand': return <Users className="w-4 h-4" />;
      case 'Maintenance': return <Settings className="w-4 h-4" />;
      case 'Banking': return <PiggyBank className="w-4 h-4" />;
      case 'Fees': return <Banknote className="w-4 h-4" />;
      default: return <DollarSign className="w-4 h-4" />;
    }
  };

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'Fuel': return 'from-orange-500 to-red-500';
      case 'Tickets': return 'from-blue-500 to-cyan-500';
      case 'Demand': return 'from-purple-500 to-pink-500';
      case 'Maintenance': return 'from-amber-500 to-orange-500';
      case 'Banking': return 'from-emerald-500 to-green-500';
      case 'Fees': return 'from-rose-500 to-red-500';
      default: return 'from-gray-500 to-slate-500';
    }
  };

  const changedCount = settings.filter((s) => s.value !== s.defaultValue).length;

  return (
    <div className="space-y-6">
      {/* Header with save/reset */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Financial Settings</h2>
          <p className="text-gray-400 mt-1">Configure in-game economy parameters</p>
        </div>
        <div className="flex items-center gap-3">
          {changedCount > 0 && (
            <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30 border">
              {changedCount} changed
            </Badge>
          )}
          <Button variant="outline" size="sm" className="border-[#1a1f2e] hover:border-gray-600 text-gray-400" onClick={resetAll}>
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset Defaults
          </Button>
          <Button
            size="sm"
            disabled={!hasChanges}
            onClick={saveChanges}
            className="bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 disabled:opacity-50"
          >
            <Save className="w-4 h-4 mr-2" />
            Save Changes
          </Button>
        </div>
      </div>

      {/* Economy Overview Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="bg-gradient-to-br from-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-white">Fuel Price Trend</h3>
                <p className="text-xs text-gray-400">Last 30 game ticks</p>
              </div>
              <Fuel className="w-5 h-5 text-orange-400" />
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={economyHistory}>
                <defs>
                  <linearGradient id="fuelGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a1f2e" />
                <XAxis dataKey="tick" stroke="#6b7280" style={{ fontSize: '11px' }} />
                <YAxis stroke="#6b7280" style={{ fontSize: '11px' }} domain={['auto', 'auto']} />
                <Tooltip contentStyle={{ backgroundColor: '#0f1420', border: '1px solid #1a1f2e', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="fuel" stroke="#f97316" strokeWidth={2} fill="url(#fuelGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="bg-gradient-to-br from-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-white">Avg Fare & Demand</h3>
                <p className="text-xs text-gray-400">Last 30 game ticks</p>
              </div>
              <BarChart3 className="w-5 h-5 text-cyan-400" />
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={economyHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a1f2e" />
                <XAxis dataKey="tick" stroke="#6b7280" style={{ fontSize: '11px' }} />
                <YAxis yAxisId="left" stroke="#6b7280" style={{ fontSize: '11px' }} />
                <YAxis yAxisId="right" orientation="right" stroke="#6b7280" style={{ fontSize: '11px' }} />
                <Tooltip contentStyle={{ backgroundColor: '#0f1420', border: '1px solid #1a1f2e', borderRadius: '8px' }} />
                <Line yAxisId="left" type="monotone" dataKey="avgFare" stroke="#06b6d4" strokeWidth={2} dot={false} />
                <Line yAxisId="right" type="monotone" dataKey="demand" stroke="#8b5cf6" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>
      </div>

      {/* Settings by Category */}
      <div className="space-y-4">
        {categories.map((category, catIndex) => {
          const catSettings = settings.filter((s) => s.category === category);
          const isExpanded = expandedCategory === category;

          return (
            <motion.div key={category} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + catIndex * 0.05 }}>
              <Card className="bg-gradient-to-br from-[#0f1420] to-[#0a0d14] border-[#1a1f2e] overflow-hidden">
                {/* Category Header */}
                <div
                  className="p-4 flex items-center justify-between cursor-pointer hover:bg-[#141927]/30 transition-colors"
                  onClick={() => setExpandedCategory(isExpanded ? null : category)}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 bg-gradient-to-br ${getCategoryColor(category)} rounded-xl flex items-center justify-center text-white`}>
                      {getCategoryIcon(category)}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white">{category}</h3>
                      <p className="text-xs text-gray-500">{catSettings.length} settings</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {catSettings.some((s) => s.value !== s.defaultValue) && (
                      <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30 border text-xs">Modified</Badge>
                    )}
                    {isExpanded ? <ChevronUp className="w-5 h-5 text-gray-500" /> : <ChevronDown className="w-5 h-5 text-gray-500" />}
                  </div>
                </div>

                {/* Settings */}
                {isExpanded && (
                  <div className="border-t border-[#1a1f2e]">
                    {catSettings.map((setting) => {
                      const isModified = setting.value !== setting.defaultValue;

                      return (
                        <div key={setting.id} className="px-5 py-4 border-b border-[#1a1f2e]/50 last:border-0 hover:bg-[#141927]/20 transition-colors">
                          <div className="flex items-center justify-between gap-6">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-sm font-medium text-white">{setting.name}</span>
                                {isModified && (
                                  <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20 border text-xs">
                                    Changed
                                  </Badge>
                                )}
                              </div>
                              <p className="text-xs text-gray-500">{setting.description}</p>
                            </div>
                            <div className="flex items-center gap-3 shrink-0">
                              <div className="flex items-center gap-2">
                                <Input
                                  type="number"
                                  value={setting.value}
                                  onChange={(e) => updateSetting(setting.id, Number(e.target.value))}
                                  min={setting.min}
                                  max={setting.max}
                                  step={setting.step}
                                  className="w-32 bg-[#0a0d14] border-[#1a1f2e] text-white text-right"
                                />
                                <span className="text-xs text-gray-500 w-12">{setting.unit}</span>
                              </div>
                              {isModified && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => updateSetting(setting.id, setting.defaultValue)}
                                  className="text-gray-500 hover:text-white"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                </Button>
                              )}
                            </div>
                          </div>
                          {/* Range bar */}
                          <div className="mt-3">
                            <input
                              type="range"
                              min={setting.min}
                              max={setting.max}
                              step={setting.step}
                              value={setting.value}
                              onChange={(e) => updateSetting(setting.id, Number(e.target.value))}
                              className="w-full h-1.5 bg-[#1a1f2e] rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-cyan-500 [&::-webkit-slider-thumb]:cursor-pointer"
                            />
                            <div className="flex items-center justify-between text-xs text-gray-600 mt-1">
                              <span>{setting.min} {setting.unit}</span>
                              <span className="text-gray-500">Default: {setting.defaultValue} {setting.unit}</span>
                              <span>{setting.max} {setting.unit}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}