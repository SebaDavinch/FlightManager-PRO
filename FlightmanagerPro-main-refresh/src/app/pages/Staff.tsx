import { useState } from 'react';
import { useGame } from '../contexts/GameContext';
import { Card } from '../components/ui/card';
import { Slider } from '../components/ui/slider';
import { Badge } from '../components/ui/badge';
import { Users, TrendingUp, TrendingDown, DollarSign, AlertTriangle, CheckCircle, Info, BarChart3, Crown, Save, RotateCcw } from 'lucide-react';
import {
  calculateStaffStatus,
  getMarketRate,
  getRecommendedRange,
  getRoleDisplayName,
  getRoleIcon,
  StaffSalarySettings,
} from '../utils/staffCalculations';
import { StaffRole } from '../data/gameData';

// Mock data для других игроков (в будущем из PocketBase)
const getServerMarketData = (role: StaffRole) => {
  const marketRate = getMarketRate(role);
  
  // TODO: Заменить на реальные данные из PocketBase
  // const serverData = await pb.collection('staff_salaries').getList(1, 500, {
  //   filter: `server="${currentServerId}" && role="${role}"`,
  //   sort: '-salary'
  // });
  // const salaries = serverData.items.map(item => item.salary);
  // const serverAverage = salaries.reduce((a, b) => a + b, 0) / salaries.length;
  // const topPerformers = salaries[Math.floor(salaries.length * 0.1)];
  // const bottomPerformers = salaries[Math.floor(salaries.length * 0.9)];
  
  // Имитация данных других игроков на сервере
  return {
    serverAverage: marketRate,
    topPerformers: marketRate * 1.3, // Топ-10% игроков платят на 30% больше
    bottomPerformers: marketRate * 0.7, // Нижние 10% платят на 30% меньше
    yourRank: 0, // Будет рассчитан
    totalPlayers: 256, // Всего игроков на сервере (из pb.collection('airlines').getList())
    distribution: [
      { range: '$2k-$4k', count: 12, percent: 5 },
      { range: '$4k-$6k', count: 45, percent: 18 },
      { range: '$6k-$8k', count: 78, percent: 30 },
      { range: '$8k-$10k', count: 65, percent: 25 },
      { range: '$10k-$12k', count: 35, percent: 14 },
      { range: '$12k+', count: 21, percent: 8 },
    ],
  };
};

export default function Staff() {
  const { gameState, updateGameState } = useGame();
  
  // Загружаем сохраненные настройки или дефолтные
  const initialSettings: StaffSalarySettings = gameState.staffSettings || {
    pilots: getMarketRate('pilot'),
    mechanics: getMarketRate('mechanic'),
    groundStaff: getMarketRate('ground-staff'),
  };

  const [salarySettings, setSalarySettings] = useState<StaffSalarySettings>(initialSettings);
  const [savedSettings, setSavedSettings] = useState<StaffSalarySettings>(initialSettings);
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);

  const fleet = gameState.fleet || [];
  const activeRoutes = (gameState.routes || []).filter(r => r.status === 'active').length;
  
  const staffStatus = calculateStaffStatus(fleet, activeRoutes, salarySettings);
  const savedStaffStatus = calculateStaffStatus(fleet, activeRoutes, savedSettings);

  // Проверяем есть ли несохраненные изменения
  const hasUnsavedChanges = 
    salarySettings.pilots !== savedSettings.pilots ||
    salarySettings.mechanics !== savedSettings.mechanics ||
    salarySettings.groundStaff !== savedSettings.groundStaff;

  const costDifference = staffStatus.totalMonthlyCost - savedStaffStatus.totalMonthlyCost;

  const updateSalary = (role: StaffRole, value: number) => {
    const key = role === 'pilot' ? 'pilots'
      : role === 'mechanic' ? 'mechanics'
      : 'groundStaff';
    
    setSalarySettings(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSave = () => {
    // Сохраняем в GameContext
    updateGameState({
      staffSettings: salarySettings,
    });

    setSavedSettings(salarySettings);
    setShowSaveSuccess(true);

    // Скрываем уведомление через 3 секунды
    setTimeout(() => {
      setShowSaveSuccess(false);
    }, 3000);
  };

  const handleReset = () => {
    const marketSettings: StaffSalarySettings = {
      pilots: getMarketRate('pilot'),
      mechanics: getMarketRate('mechanic'),
      groundStaff: getMarketRate('ground-staff'),
    };
    setSalarySettings(marketSettings);
  };

  const handleCancel = () => {
    setSalarySettings(savedSettings);
  };

  const getEfficiencyColor = (efficiency: number) => {
    if (efficiency >= 90) return 'text-green-400';
    if (efficiency >= 75) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getMoraleColor = (morale: number) => {
    if (morale >= 80) return 'text-green-400';
    if (morale >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0f1e] via-[#141b2e] to-[#0a0f1e] p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
              <Users className="w-8 h-8 text-cyan-400" />
              Staff Management
            </h1>
            <p className="text-gray-400">
              Automated hiring • Adjust salaries to control quality and costs
            </p>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Total Staff */}
          <Card className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border-cyan-500/20 p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-cyan-500/20 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <div className="text-sm text-gray-400">Total Staff</div>
                <div className="text-2xl font-bold text-white">
                  {staffStatus.categories.reduce((sum, cat) => sum + cat.current, 0)}
                </div>
              </div>
            </div>
          </Card>

          {/* Monthly Cost */}
          <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/20 p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <div className="text-sm text-gray-400">Monthly Cost</div>
                <div className="text-2xl font-bold text-white">
                  ${(staffStatus.totalMonthlyCost / 1000).toFixed(0)}k
                </div>
              </div>
            </div>
          </Card>

          {/* Overall Efficiency */}
          <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/20 p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <div className="text-sm text-gray-400">Efficiency</div>
                <div className={`text-2xl font-bold ${getEfficiencyColor(staffStatus.overallEfficiency)}`}>
                  {staffStatus.overallEfficiency}%
                </div>
              </div>
            </div>
          </Card>

          {/* Status */}
          <Card className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 border-amber-500/20 p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-amber-500/20 rounded-lg flex items-center justify-center">
                {staffStatus.warnings.length > 0 ? (
                  <AlertTriangle className="w-5 h-5 text-amber-400" />
                ) : (
                  <CheckCircle className="w-5 h-5 text-green-400" />
                )}
              </div>
              <div>
                <div className="text-sm text-gray-400">Status</div>
                <div className="text-lg font-bold text-white">
                  {staffStatus.warnings.length > 0 ? 'Issues' : 'Optimal'}
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Warnings */}
        {staffStatus.warnings.length > 0 && (
          <Card className="bg-amber-500/10 border-amber-500/30 p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-400 mt-0.5" />
              <div className="flex-1">
                <h3 className="text-sm font-bold text-amber-400 mb-2">Warnings</h3>
                <ul className="space-y-1">
                  {staffStatus.warnings.map((warning, idx) => (
                    <li key={idx} className="text-sm text-amber-300/80">
                      • {warning}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>
        )}

        {/* Info Box */}
        <Card className="bg-cyan-500/5 border-cyan-500/20 p-4">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-cyan-400 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-gray-300">
                <span className="font-semibold text-cyan-400">Automatic Hiring:</span> Staff is automatically hired based on your fleet size and routes. 
                Adjust salaries to attract better talent. Higher salaries = higher efficiency and morale.
              </p>
            </div>
          </div>
        </Card>

        {/* Sticky Save Bar - показывается когда есть несохраненные изменения */}
        {hasUnsavedChanges && (
          <Card className="bg-gradient-to-r from-amber-500/20 to-orange-500/20 border-amber-500/30 p-4 sticky top-4 z-10 shadow-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
                <div>
                  <h4 className="font-bold text-white text-sm">Unsaved Changes</h4>
                  <p className="text-xs text-gray-400">
                    Monthly cost difference: 
                    <span className={`ml-1 font-bold ${costDifference > 0 ? 'text-red-400' : 'text-green-400'}`}>
                      {costDifference > 0 ? '+' : ''}${(costDifference / 1000).toFixed(1)}k/month
                    </span>
                  </p>
                </div>
                {showSaveSuccess && (
                  <Badge className="bg-green-500/20 text-green-400 border-green-500/30 animate-pulse">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Settings Saved!
                  </Badge>
                )}
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleCancel}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-700/50 text-gray-300 border border-gray-600/50 rounded-lg hover:bg-gray-700 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  Cancel
                </button>
                <button
                  onClick={handleReset}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-lg hover:bg-blue-500/30 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset to Market
                </button>
                <button
                  onClick={handleSave}
                  className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all shadow-lg shadow-green-500/20"
                >
                  <Save className="w-4 h-4" />
                  Save Changes
                </button>
              </div>
            </div>
          </Card>
        )}

        {/* Market Comparison */}
        <Card className="bg-gradient-to-br from-purple-500/5 to-pink-500/5 border-purple-500/20 p-6">
          <div className="flex items-center gap-3 mb-6">
            <BarChart3 className="w-6 h-6 text-purple-400" />
            <div>
              <h3 className="text-lg font-bold text-white">Server Market Comparison</h3>
              <p className="text-sm text-gray-400">How your salaries compare to 256 other airlines</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(staffStatus.categories.map((category) => {
              const marketData = getServerMarketData(category.role);
              const yourSalary = category.averageSalary;
              
              // Рассчитываем ваш ранг (приблизительно)
              const percentile = ((yourSalary - marketData.bottomPerformers) / 
                (marketData.topPerformers - marketData.bottomPerformers)) * 100;
              const rank = Math.max(1, Math.min(marketData.totalPlayers, 
                Math.round(marketData.totalPlayers * (1 - percentile / 100))));
              
              const isTopTier = percentile >= 70;
              const isBottomTier = percentile <= 30;

              return (
                <div key={category.role} className="space-y-4">
                  {/* Role Header */}
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{getRoleIcon(category.role)}</span>
                    <div>
                      <h4 className="font-bold text-white text-sm">
                        {getRoleDisplayName(category.role)}
                      </h4>
                      <p className="text-xs text-gray-400">
                        Your rank: #{rank} of {marketData.totalPlayers}
                      </p>
                    </div>
                    {isTopTier && (
                      <Crown className="w-4 h-4 text-amber-400 ml-auto" />
                    )}
                  </div>

                  {/* Comparison Bar */}
                  <div className="space-y-2">
                    <div className="relative h-2 bg-gray-800 rounded-full overflow-hidden">
                      {/* Bottom performers zone */}
                      <div 
                        className="absolute h-full bg-red-500/30"
                        style={{ width: '30%', left: 0 }}
                      />
                      {/* Middle zone */}
                      <div 
                        className="absolute h-full bg-yellow-500/30"
                        style={{ width: '40%', left: '30%' }}
                      />
                      {/* Top performers zone */}
                      <div 
                        className="absolute h-full bg-green-500/30"
                        style={{ width: '30%', left: '70%' }}
                      />
                      
                      {/* Your position marker */}
                      <div 
                        className="absolute top-1/2 -translate-y-1/2 w-1 h-4 bg-cyan-400 shadow-lg shadow-cyan-400/50"
                        style={{ 
                          left: `${Math.max(2, Math.min(98, percentile))}%`,
                          transition: 'left 0.3s ease'
                        }}
                      >
                        <div className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap">
                          <div className="text-xs font-bold text-cyan-400">You</div>
                        </div>
                      </div>
                    </div>

                    {/* Legend */}
                    <div className="flex items-center justify-between text-xs">
                      <div className="text-red-400">
                        ${marketData.bottomPerformers.toLocaleString()}
                      </div>
                      <div className="text-yellow-400">
                        ${marketData.serverAverage.toLocaleString()}
                      </div>
                      <div className="text-green-400">
                        ${marketData.topPerformers.toLocaleString()}
                      </div>
                    </div>
                  </div>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-gray-800/50 rounded p-2">
                      <div className="text-xs text-gray-400">Your Salary</div>
                      <div className="text-sm font-bold text-cyan-400">
                        ${yourSalary.toLocaleString()}
                      </div>
                    </div>
                    <div className="bg-gray-800/50 rounded p-2">
                      <div className="text-xs text-gray-400">Server Avg</div>
                      <div className="text-sm font-bold text-gray-300">
                        ${marketData.serverAverage.toLocaleString()}
                      </div>
                    </div>
                    <div className="bg-gray-800/50 rounded p-2">
                      <div className="text-xs text-gray-400">vs Average</div>
                      <div className={`text-sm font-bold ${
                        yourSalary > marketData.serverAverage 
                          ? 'text-green-400' 
                          : yourSalary < marketData.serverAverage 
                            ? 'text-red-400' 
                            : 'text-gray-400'
                      }`}>
                        {yourSalary > marketData.serverAverage ? '+' : ''}
                        {((yourSalary - marketData.serverAverage) / marketData.serverAverage * 100).toFixed(0)}%
                      </div>
                    </div>
                    <div className="bg-gray-800/50 rounded p-2">
                      <div className="text-xs text-gray-400">Percentile</div>
                      <div className={`text-sm font-bold ${
                        isTopTier ? 'text-green-400' : isBottomTier ? 'text-red-400' : 'text-yellow-400'
                      }`}>
                        {percentile.toFixed(0)}th
                      </div>
                    </div>
                  </div>

                  {/* Status Badge */}
                  {isTopTier && (
                    <Badge className="bg-gradient-to-r from-amber-500/20 to-yellow-500/20 text-amber-400 border-amber-500/30 w-full justify-center">
                      <Crown className="w-3 h-3 mr-1" />
                      Top 30% - Elite Wages
                    </Badge>
                  )}
                  {isBottomTier && (
                    <Badge className="bg-red-500/20 text-red-400 border-red-500/30 w-full justify-center">
                      <TrendingDown className="w-3 h-3 mr-1" />
                      Bottom 30% - At Risk
                    </Badge>
                  )}
                  {!isTopTier && !isBottomTier && (
                    <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 w-full justify-center">
                      Market Average
                    </Badge>
                  )}
                </div>
              );
            }))}
          </div>
        </Card>

        {/* Staff Categories */}
        <div className="space-y-4">
          {staffStatus.categories.map((category) => {
            const range = getRecommendedRange(category.role);
            const salaryPercent = ((category.averageSalary - range.min) / (range.max - range.min)) * 100;
            const isAboveMarket = category.averageSalary > range.market;
            const isBelowMarket = category.averageSalary < range.market * 0.9;

            return (
              <Card key={category.role} className="bg-[#1a1f2e] border-[#2a2f3e] p-6">
                <div className="space-y-4">
                  {/* Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="text-3xl">{getRoleIcon(category.role)}</div>
                      <div>
                        <h3 className="text-lg font-bold text-white">
                          {getRoleDisplayName(category.role)}
                        </h3>
                        <p className="text-sm text-gray-400">
                          {category.current} employed • ${(category.totalMonthlyCost / 1000).toFixed(1)}k/month
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      {/* Efficiency Badge */}
                      <div className="text-center">
                        <div className="text-xs text-gray-400 mb-1">Efficiency</div>
                        <Badge className={`${getEfficiencyColor(category.efficiency)} bg-transparent border-current`}>
                          {category.efficiency}%
                        </Badge>
                      </div>
                      
                      {/* Morale Badge */}
                      <div className="text-center">
                        <div className="text-xs text-gray-400 mb-1">Morale</div>
                        <Badge className={`${getMoraleColor(category.morale)} bg-transparent border-current`}>
                          {category.morale}%
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {/* Salary Slider */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-400">Average Salary</span>
                      <div className="flex items-center gap-2">
                        <span className="text-white font-bold">
                          ${category.averageSalary.toLocaleString()}/month
                        </span>
                        {isAboveMarket && (
                          <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-xs">
                            <TrendingUp className="w-3 h-3 mr-1" />
                            Above Market
                          </Badge>
                        )}
                        {isBelowMarket && (
                          <Badge className="bg-red-500/20 text-red-400 border-red-500/30 text-xs">
                            <TrendingDown className="w-3 h-3 mr-1" />
                            Below Market
                          </Badge>
                        )}
                      </div>
                    </div>

                    <Slider
                      value={[category.averageSalary]}
                      onValueChange={(value) => updateSalary(category.role, value[0])}
                      min={range.min}
                      max={range.max}
                      step={100}
                      className="w-full"
                    />

                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>${range.min.toLocaleString()}</span>
                      <span className="text-cyan-400">Market: ${range.market.toLocaleString()}</span>
                      <span>${range.max.toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Salary Level Indicator */}
                  <div className="grid grid-cols-4 gap-2">
                    <div className={`text-center p-2 rounded ${salaryPercent < 25 ? 'bg-red-500/20 border border-red-500/30' : 'bg-gray-800/30'}`}>
                      <div className="text-xs text-gray-400">Junior</div>
                      <div className={`text-xs font-bold ${salaryPercent < 25 ? 'text-red-400' : 'text-gray-600'}`}>
                        50-70%
                      </div>
                    </div>
                    <div className={`text-center p-2 rounded ${salaryPercent >= 25 && salaryPercent < 50 ? 'bg-yellow-500/20 border border-yellow-500/30' : 'bg-gray-800/30'}`}>
                      <div className="text-xs text-gray-400">Standard</div>
                      <div className={`text-xs font-bold ${salaryPercent >= 25 && salaryPercent < 50 ? 'text-yellow-400' : 'text-gray-600'}`}>
                        70-85%
                      </div>
                    </div>
                    <div className={`text-center p-2 rounded ${salaryPercent >= 50 && salaryPercent < 75 ? 'bg-cyan-500/20 border border-cyan-500/30' : 'bg-gray-800/30'}`}>
                      <div className="text-xs text-gray-400">Senior</div>
                      <div className={`text-xs font-bold ${salaryPercent >= 50 && salaryPercent < 75 ? 'text-cyan-400' : 'text-gray-600'}`}>
                        85-95%
                      </div>
                    </div>
                    <div className={`text-center p-2 rounded ${salaryPercent >= 75 ? 'bg-green-500/20 border border-green-500/30' : 'bg-gray-800/30'}`}>
                      <div className="text-xs text-gray-400">Expert</div>
                      <div className={`text-xs font-bold ${salaryPercent >= 75 ? 'text-green-400' : 'text-gray-600'}`}>
                        95-100%
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Impact Explanation */}
        <Card className="bg-[#1a1f2e] border-[#2a2f3e] p-6">
          <h3 className="text-lg font-bold text-white mb-4">How Salaries Affect Performance</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-sm font-bold text-red-400 mb-2">Low Salaries (Below Market)</h4>
              <ul className="space-y-1 text-sm text-gray-300">
                <li>• Lower efficiency (50-85%)</li>
                <li>• Poor morale and high turnover</li>
                <li>• More flight delays and cancellations</li>
                <li>• Increased maintenance issues</li>
                <li>• Negative passenger reviews</li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-bold text-green-400 mb-2">High Salaries (Above Market)</h4>
              <ul className="space-y-1 text-sm text-gray-300">
                <li>• Higher efficiency (90-100%)</li>
                <li>• Excellent morale and retention</li>
                <li>• Fewer delays and issues</li>
                <li>• Better aircraft maintenance</li>
                <li>• Improved passenger satisfaction</li>
              </ul>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}