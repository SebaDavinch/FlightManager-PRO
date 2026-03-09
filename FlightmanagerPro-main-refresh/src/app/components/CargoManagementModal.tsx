import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { 
  Package, 
  Plane, 
  ShoppingCart,
  DollarSign,
  Building2,
  Wrench,
  TrendingUp,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { cargoAircraft, cargoTerminalLevels } from '../data/cargoData';

interface CargoManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CargoManagementModal({ isOpen, onClose }: CargoManagementModalProps) {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<'market' | 'fleet' | 'terminals'>('market');

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatWeight = (kg: number) => {
    return `${(kg / 1000).toFixed(1)} tons`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl max-h-[95vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-3xl font-bold bg-gradient-to-r from-orange-400 via-amber-500 to-yellow-500 bg-clip-text text-transparent flex items-center gap-3">
            <Package className="w-8 h-8 text-orange-400" />
            {language === 'ru' ? 'Управление грузоперевозками' : 'Cargo Management'}
          </DialogTitle>
          <DialogDescription className="text-sm text-gray-400 mt-2">
            {language === 'ru' 
              ? 'Покупка грузовых самолётов, создание cargo маршрутов и управление терминалами'
              : 'Purchase cargo aircraft, create cargo routes, and manage terminals'}
          </DialogDescription>
        </DialogHeader>

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="market">
              <ShoppingCart className="w-4 h-4 mr-2" />
              {language === 'ru' ? 'Рынок самолётов' : 'Aircraft Market'}
            </TabsTrigger>
            <TabsTrigger value="fleet">
              <Plane className="w-4 h-4 mr-2" />
              {language === 'ru' ? 'Мой флот' : 'My Fleet'}
            </TabsTrigger>
            <TabsTrigger value="terminals">
              <Building2 className="w-4 h-4 mr-2" />
              {language === 'ru' ? 'Cargo терминалы' : 'Cargo Terminals'}
            </TabsTrigger>
          </TabsList>

          {/* Aircraft Market Tab */}
          <TabsContent value="market" className="space-y-4 mt-6">
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4 mb-4">
              <p className="text-sm text-blue-300">
                {language === 'ru' 
                  ? '💡 Грузовые самолёты могут использоваться только для cargo маршрутов. Для начала работы постройте Cargo Terminal в аэропорту.'
                  : '💡 Cargo aircraft can only be used for cargo routes. Build a Cargo Terminal at an airport to start operations.'}
              </p>
            </div>

            <div className="grid gap-4">
              {cargoAircraft.map((aircraft) => (
                <div
                  key={aircraft.id}
                  className="relative overflow-hidden rounded-lg border border-gray-700 bg-gray-800/30 hover:border-orange-500/50 transition-all"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent" />
                  
                  <div className="relative grid md:grid-cols-[200px,1fr,auto] gap-6 p-6 items-center">
                    {/* Aircraft Image */}
                    <div className="relative h-32 rounded-lg overflow-hidden bg-gray-900">
                      <img
                        src={aircraft.imageUrl}
                        alt={`${aircraft.manufacturer} ${aircraft.model}`}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      <div className="absolute bottom-2 left-2 right-2">
                        <Badge className="bg-orange-500/20 text-orange-300 border-orange-500/30 text-xs">
                          {aircraft.productionStatus === 'active' ? 'In Production' : 'Used/Converted'}
                        </Badge>
                      </div>
                    </div>

                    {/* Aircraft Details */}
                    <div className="space-y-3">
                      <div>
                        <h3 className="text-xl font-bold text-white mb-1">
                          {aircraft.manufacturer} {aircraft.model}
                        </h3>
                        <p className="text-sm text-gray-400">{aircraft.variant}</p>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-gray-400">Cargo Capacity:</span>
                          <div className="font-semibold text-orange-400">
                            {formatWeight(aircraft.cargoCapability.maxWeight)}
                          </div>
                        </div>

                        <div>
                          <span className="text-gray-400">Range:</span>
                          <div className="font-semibold text-cyan-400">
                            {aircraft.range.toLocaleString()} km
                          </div>
                        </div>

                        <div>
                          <span className="text-gray-400">Fuel Cost:</span>
                          <div className="font-semibold text-yellow-400">
                            ${aircraft.fuelConsumption}/km
                          </div>
                        </div>

                        <div>
                          <span className="text-gray-400">Maintenance:</span>
                          <div className="font-semibold text-red-400">
                            {formatCurrency(aircraft.maintenanceCost)}/mo
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Purchase Options */}
                    <div className="flex flex-col gap-3 min-w-[200px]">
                      <div className="text-right">
                        <div className="text-xs text-gray-400 mb-1">Purchase Price</div>
                        <div className="text-2xl font-bold text-green-400">
                          {formatCurrency(aircraft.purchasePrice)}
                        </div>
                      </div>

                      <Button
                        size="sm"
                        className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                      >
                        <ShoppingCart className="w-4 h-4 mr-2" />
                        {language === 'ru' ? 'Купить' : 'Purchase'}
                      </Button>

                      <div className="pt-2 border-t border-gray-700">
                        <div className="text-xs text-gray-400 mb-2">Lease Option</div>
                        <div className="space-y-1 text-xs mb-2">
                          <div className="flex justify-between">
                            <span className="text-gray-500">Monthly:</span>
                            <span className="text-blue-400 font-semibold">
                              {formatCurrency(aircraft.leaseCost)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-500">Deposit:</span>
                            <span className="text-yellow-400 font-semibold">
                              {formatCurrency(aircraft.leaseDeposit)}
                            </span>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          className="w-full border-blue-500/30 text-blue-400 hover:bg-blue-500/10"
                        >
                          {language === 'ru' ? 'Лизинг' : 'Lease'}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* My Fleet Tab */}
          <TabsContent value="fleet" className="space-y-4 mt-6">
            <div className="text-center py-16 text-gray-500">
              <Plane className="w-16 h-16 mx-auto mb-4 opacity-20" />
              <p className="text-lg mb-2">
                {language === 'ru' ? 'У вас пока нет грузовых самолётов' : 'No cargo aircraft yet'}
              </p>
              <p className="text-sm">
                {language === 'ru' 
                  ? 'Приобретите самолёты на вкладке "Рынок самолётов"'
                  : 'Purchase aircraft from the Aircraft Market tab'}
              </p>
            </div>
          </TabsContent>

          {/* Cargo Terminals Tab */}
          <TabsContent value="terminals" className="space-y-4 mt-6">
            <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-4 mb-4">
              <p className="text-sm text-orange-300">
                {language === 'ru' 
                  ? '⚠️ Cargo Terminal обязателен для выполнения грузовых рейсов. Постройте терминал в аэропорту для начала cargo операций.'
                  : '⚠️ Cargo Terminal is required for cargo operations. Build a terminal at an airport to start cargo flights.'}
              </p>
            </div>

            {/* Terminal Levels */}
            <div className="grid gap-4">
              {Object.entries(cargoTerminalLevels).map(([level, specs]) => (
                <div
                  key={level}
                  className="relative overflow-hidden rounded-lg border border-gray-700 bg-gray-800/30 p-6 hover:border-orange-500/50 transition-all"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent" />
                  
                  <div className="relative flex items-start gap-6">
                    <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-orange-500 to-yellow-600 flex items-center justify-center flex-shrink-0">
                      <span className="text-2xl font-bold text-white">L{level}</span>
                    </div>

                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-white mb-2">
                        {language === 'ru' ? `Уровень ${level} - Грузовой терминал` : `Level ${level} Cargo Terminal`}
                      </h3>
                      <p className="text-sm text-gray-400 mb-4">{specs.description}</p>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div>
                          <div className="text-xs text-gray-500 mb-1">
                            {language === 'ru' ? 'Пропускная способность' : 'Capacity'}
                          </div>
                          <div className="text-sm font-semibold text-orange-400">
                            {formatWeight(specs.capacity)}/week
                          </div>
                        </div>

                        <div>
                          <div className="text-xs text-gray-500 mb-1">
                            {language === 'ru' ? 'Стоимость постройки' : 'Construction Cost'}
                          </div>
                          <div className="text-sm font-semibold text-green-400">
                            {formatCurrency(specs.constructionCost)}
                          </div>
                        </div>

                        <div>
                          <div className="text-xs text-gray-500 mb-1">
                            {language === 'ru' ? 'Операционные расходы' : 'Operating Cost'}
                          </div>
                          <div className="text-sm font-semibold text-red-400">
                            {formatCurrency(specs.operatingCostPerWeek)}/week
                          </div>
                        </div>

                        <div>
                          <div className="text-xs text-gray-500 mb-1">
                            {language === 'ru' ? 'Время постройки' : 'Construction Time'}
                          </div>
                          <div className="text-sm font-semibold text-cyan-400">
                            {specs.constructionTimeWeeks} weeks
                          </div>
                        </div>
                      </div>

                      <Button
                        size="sm"
                        className="bg-gradient-to-r from-orange-600 to-yellow-600 hover:from-orange-700 hover:to-yellow-700"
                      >
                        <Wrench className="w-4 h-4 mr-2" />
                        {language === 'ru' ? 'Построить терминал' : 'Build Terminal'}
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Active Terminals (placeholder) */}
            <div className="mt-8 pt-6 border-t border-gray-700">
              <h3 className="text-lg font-bold text-white mb-4">
                {language === 'ru' ? 'Мои терминалы' : 'My Terminals'}
              </h3>
              <div className="text-center py-12 text-gray-500">
                <Building2 className="w-16 h-16 mx-auto mb-4 opacity-20" />
                <p className="text-sm">
                  {language === 'ru' ? 'У вас пока нет cargo терминалов' : 'No cargo terminals built yet'}
                </p>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
