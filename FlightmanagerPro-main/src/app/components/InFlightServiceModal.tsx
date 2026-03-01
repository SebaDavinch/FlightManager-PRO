import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Switch } from './ui/switch';
import { IFSProfile, IFSClassConfig, MealQuality, mealOptions, BeverageConfig } from '../data/gameData';
import { UtensilsCrossed, Wine, Coffee, DollarSign, Info } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { cn } from './ui/utils';

interface InFlightServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (profile: IFSProfile) => void;
  existingProfile?: IFSProfile;
}

const defaultBeverageConfig: BeverageConfig = {
  nonAlcoholic: { enabled: false, quantity: 0, cost: 1 },
  softDrinks: { enabled: false, quantity: 0, cost: 2 },
  alcoholic: { enabled: false, quantity: 0, cost: 5 },
  liquors: { enabled: false, quantity: 0, cost: 10 },
};

const defaultClassConfig: IFSClassConfig = {
  meal: { quality: 'none', price: 0 },
  beverages: defaultBeverageConfig,
};

export function InFlightServiceModal({ isOpen, onClose, onSave, existingProfile }: InFlightServiceModalProps) {
  const { t } = useLanguage();
  const [profileName, setProfileName] = useState(existingProfile?.name || '');
  const [activeClass, setActiveClass] = useState<'economy' | 'premiumEconomy' | 'business' | 'firstClass'>('economy');
  
  // Track which classes are enabled
  const [enabledClasses, setEnabledClasses] = useState({
    firstClass: existingProfile?.firstClass ? true : false,
    business: existingProfile?.business ? true : true, // Business enabled by default
    premiumEconomy: existingProfile?.premiumEconomy ? true : false,
    economy: existingProfile?.economy ? true : true, // Economy enabled by default
  });
  
  const [firstClass, setFirstClass] = useState<IFSClassConfig>(existingProfile?.firstClass || defaultClassConfig);
  const [business, setBusiness] = useState<IFSClassConfig>(existingProfile?.business || defaultClassConfig);
  const [premiumEconomy, setPremiumEconomy] = useState<IFSClassConfig>(existingProfile?.premiumEconomy || defaultClassConfig);
  const [economy, setEconomy] = useState<IFSClassConfig>(existingProfile?.economy || defaultClassConfig);

  // Background images for meal types
  const mealBackgrounds: Record<MealQuality, string> = {
    'none': 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=400', // Empty airplane
    'one-meal': 'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=400', // Snacks
    'two-meals': 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400', // Sandwich
    'hot-meal': 'https://images.unsplash.com/photo-1684655531429-09beccf4adde?w=400', // Airline catering meal box
    '3-course': 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400', // Premium meal
    '5-course': 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400', // Gourmet
  };

  // Функция для получения переведенных названий типов питания
  const getMealName = (quality: MealQuality): string => {
    const nameMap: Record<MealQuality, string> = {
      'none': t('ifs.noMeal'),
      'one-meal': t('ifs.snack'),
      'two-meals': t('ifs.sandwich'),
      'hot-meal': t('ifs.hotMeal'),
      '3-course': t('ifs.premiumMeal'),
      '5-course': t('ifs.gourmet'),
    };
    return nameMap[quality] || quality;
  };

  const classConfigs = {
    firstClass: { config: firstClass, setter: setFirstClass, label: t('ifs.firstClass') || 'First Class', color: 'text-purple-400' },
    business: { config: business, setter: setBusiness, label: t('ifs.business') || 'Business', color: 'text-blue-400' },
    premiumEconomy: { config: premiumEconomy, setter: setPremiumEconomy, label: t('ifs.premiumEconomy') || 'Premium Economy', color: 'text-cyan-400' },
    economy: { config: economy, setter: setEconomy, label: t('ifs.economy') || 'Economy', color: 'text-gray-400' },
  };

  const currentClassConfig = classConfigs[activeClass];

  const updateMeal = (quality: MealQuality, price: number) => {
    currentClassConfig.setter({
      ...currentClassConfig.config,
      meal: { quality, price },
    });
  };

  const updateBeverage = (type: keyof BeverageConfig, field: 'enabled' | 'quantity' | 'cost', value: boolean | number) => {
    currentClassConfig.setter({
      ...currentClassConfig.config,
      beverages: {
        ...currentClassConfig.config.beverages,
        [type]: {
          ...currentClassConfig.config.beverages[type],
          [field]: value,
        },
      },
    });
  };

  const handleSave = () => {
    if (!profileName.trim()) return;

    const profile: IFSProfile = {
      id: existingProfile?.id || `ifs-${Date.now()}`,
      name: profileName,
      firstClass: enabledClasses.firstClass ? firstClass : undefined,
      business: enabledClasses.business ? business : undefined,
      premiumEconomy: enabledClasses.premiumEconomy ? premiumEconomy : undefined,
      economy: enabledClasses.economy ? economy : undefined,
      createdDate: existingProfile?.createdDate || new Date().toISOString(),
    };

    onSave(profile);
    onClose();
  };

  const calculateCostPerPassenger = (config: IFSClassConfig) => {
    const mealCost = mealOptions[config.meal.quality].cost;
    const beverageCost = 
      (config.beverages.nonAlcoholic.enabled ? config.beverages.nonAlcoholic.quantity * config.beverages.nonAlcoholic.cost : 0) +
      (config.beverages.softDrinks.enabled ? config.beverages.softDrinks.quantity * config.beverages.softDrinks.cost : 0) +
      (config.beverages.alcoholic.enabled ? config.beverages.alcoholic.quantity * config.beverages.alcoholic.cost : 0) +
      (config.beverages.liquors.enabled ? config.beverages.liquors.quantity * config.beverages.liquors.cost : 0);
    
    return mealCost + beverageCost;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <style>{`
        .ifs-active-class-button[data-class="firstClass"] span,
        .ifs-active-class-button[data-class="firstClass"] {
          color: rgb(192, 132, 252) !important;
        }
        .ifs-active-class-button[data-class="business"] span,
        .ifs-active-class-button[data-class="business"] {
          color: rgb(96, 165, 250) !important;
        }
        .ifs-active-class-button[data-class="premiumEconomy"] span,
        .ifs-active-class-button[data-class="premiumEconomy"] {
          color: rgb(34, 211, 238) !important;
        }
        .ifs-active-class-button[data-class="economy"] span,
        .ifs-active-class-button[data-class="economy"] {
          color: rgb(156, 163, 175) !important;
        }
        .meal-bg-transition {
          transition: background-image 0.5s ease-in-out;
        }
      `}</style>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
            {t('ifs.title')}
          </DialogTitle>
          <DialogDescription className="text-sm text-gray-500">
            {t('ifs.description')}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Profile Name */}
          <div>
            <Label htmlFor="profileName" className="text-sm font-medium">
              {t('ifs.profileName')}
            </Label>
            <Input
              id="profileName"
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              placeholder={t('ifs.profileNamePlaceholder')}
              className="mt-1.5"
            />
          </div>

          {/* Enable/Disable Classes */}
          <div className="bg-gradient-to-br from-cyan-500/5 to-purple-500/5 border border-cyan-500/20 rounded-lg p-4">
            <Label className="text-sm font-medium mb-3 block flex items-center gap-2">
              <Info className="w-4 h-4 text-cyan-400" />
              Select Classes for this Profile
            </Label>
            <p className="text-xs text-gray-500 mb-4">
              Choose which cabin classes to include. Only selected classes will be configurable.
            </p>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(classConfigs).map(([key, { label, color }]) => {
                const classKey = key as keyof typeof enabledClasses;
                const isEnabled = enabledClasses[classKey];
                
                return (
                  <div
                    key={key}
                    onClick={() => {
                      // Ensure at least one class is enabled
                      const enabledCount = Object.values(enabledClasses).filter(Boolean).length;
                      if (enabledCount === 1 && isEnabled) {
                        return; // Don't allow disabling the last class
                      }
                      
                      setEnabledClasses(prev => ({ ...prev, [classKey]: !prev[classKey] }));
                      
                      // Switch to another enabled class if current is being disabled
                      if (activeClass === key && isEnabled) {
                        const nextEnabled = Object.keys(enabledClasses).find(
                          k => k !== key && enabledClasses[k as keyof typeof enabledClasses]
                        );
                        if (nextEnabled) {
                          setActiveClass(nextEnabled as any);
                        }
                      }
                    }}
                    className={`relative p-3 rounded-lg border-2 cursor-pointer transition-all ${
                      isEnabled
                        ? 'bg-gradient-to-br from-cyan-500/10 to-purple-500/10 border-cyan-500/50'
                        : 'bg-[#0a0e1a] border-[#1a1f2e] hover:border-cyan-500/30'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                        isEnabled ? 'bg-cyan-500 border-cyan-500' : 'border-gray-600'
                      }`}>
                        {isEnabled && (
                          <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </div>
                      <span className={`text-sm font-medium ${isEnabled ? 'text-white' : color}`}>
                        {label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="text-xs text-amber-400 mt-3 flex items-center gap-1">
              <Info className="w-3 h-3" />
              At least one class must be enabled
            </p>
          </div>

          {/* Class Selector */}
          <div>
            <Label className="text-sm font-medium mb-2 block">{t('ifs.selectClass')}</Label>
            <div className="grid grid-cols-4 gap-2">
              {Object.entries(classConfigs).map(([key, { label, color }]) => {
                const classKey = key as keyof typeof enabledClasses;
                const isEnabled = enabledClasses[classKey];
                
                if (!isEnabled) return null; // Hide disabled classes
                
                return (
                  <Button
                    key={key}
                    variant={activeClass === key ? 'default' : 'outline'}
                    onClick={() => setActiveClass(key as any)}
                    className={activeClass === key ? 'w-full ifs-active-class-button' : 'w-full'}
                    data-class={key}
                  >
                    <span className={activeClass === key ? '' : color}>{label}</span>
                  </Button>
                );
              })}
            </div>
          </div>

          {/* Configuration Tabs */}
          <Tabs defaultValue="meals" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="meals">
                <UtensilsCrossed className="w-4 h-4 mr-2" />
                {t('ifs.meals')}
              </TabsTrigger>
              <TabsTrigger value="beverages">
                <Wine className="w-4 h-4 mr-2" />
                {t('ifs.beverages')}
              </TabsTrigger>
            </TabsList>

            {/* Meals Tab */}
            <TabsContent value="meals" className="space-y-4">
              <div className="relative overflow-hidden rounded-lg border border-gray-700 p-4">
                {/* Background Image with Gradient - with smooth transition */}
                <div 
                  key={currentClassConfig.config.meal.quality}
                  className="absolute inset-0 bg-cover bg-center opacity-30 animate-in fade-in duration-500"
                  style={{ backgroundImage: `url(${mealBackgrounds[currentClassConfig.config.meal.quality]})` }}
                />
                <div className="absolute inset-0 bg-gradient-to-br from-gray-900/70 via-gray-800/80 to-gray-900/75" />
                
                {/* Content */}
                <div className="relative">
                  <Label className="text-sm font-medium mb-3 block">{t('ifs.mealQuality')}</Label>
                  <Select
                    value={currentClassConfig.config.meal.quality}
                    onValueChange={(value) => updateMeal(value as MealQuality, currentClassConfig.config.meal.price)}
                  >
                    <SelectTrigger className="bg-gray-900/50 border-gray-600 text-white">
                      <SelectValue className="text-white" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.values(mealOptions).map((option) => (
                        <SelectItem key={option.quality} value={option.quality}>
                          {getMealName(option.quality)} {option.cost > 0 && `(Cost: $${option.cost})`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {currentClassConfig.config.meal.quality !== 'none' && (
                    <div className="mt-4">
                      <Label htmlFor="mealPrice" className="text-sm font-medium">
                        {t('ifs.chargePassengers')} <span className="text-gray-400 text-xs">({t('ifs.zeroForFree')})</span>
                      </Label>
                      <div className="relative mt-1.5">
                        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                          id="mealPrice"
                          type="number"
                          min="0"
                          value={currentClassConfig.config.meal.price}
                          onChange={(e) => updateMeal(currentClassConfig.config.meal.quality, parseFloat(e.target.value) || 0)}
                          className="pl-10"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </TabsContent>

            {/* Beverages Tab */}
            <TabsContent value="beverages" className="space-y-4">
              {/* Non-Alcoholic */}
              <div className="relative overflow-hidden rounded-lg border border-blue-500/30 p-4">
                {/* Background Image with Gradient */}
                <div 
                  className="absolute inset-0 bg-cover bg-center opacity-35"
                  style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1665727494461-16f109b4e503?w=400)' }}
                />
                <div className="absolute inset-0 bg-gradient-to-br from-blue-900/60 via-gray-900/75 to-gray-900/70" />
                
                {/* Content */}
                <div className="relative">
                  <div className="flex items-center justify-between mb-3">
                    <Label className="text-sm font-medium flex items-center gap-2">
                      <Coffee className="w-4 h-4 text-blue-400" />
                      {t('ifs.water')}
                    </Label>
                    <Switch
                      checked={currentClassConfig.config.beverages.nonAlcoholic.enabled}
                      onCheckedChange={(checked) => updateBeverage('nonAlcoholic', 'enabled', checked)}
                    />
                  </div>
                  {currentClassConfig.config.beverages.nonAlcoholic.enabled && (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-xs text-gray-400">{t('ifs.quantity')}</Label>
                        <Input
                          type="number"
                          min="0"
                          value={currentClassConfig.config.beverages.nonAlcoholic.quantity}
                          onChange={(e) => updateBeverage('nonAlcoholic', 'quantity', parseInt(e.target.value) || 0)}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-gray-400">{t('ifs.costPerItem')}</Label>
                        <Input
                          type="number"
                          min="0"
                          step="0.5"
                          value={currentClassConfig.config.beverages.nonAlcoholic.cost}
                          onChange={(e) => updateBeverage('nonAlcoholic', 'cost', parseFloat(e.target.value) || 0)}
                          className="mt-1"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Soft Drinks */}
              <div className="relative overflow-hidden rounded-lg border border-orange-500/30 p-4">
                {/* Background Image with Gradient */}
                <div 
                  className="absolute inset-0 bg-cover bg-center opacity-35"
                  style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1741519425149-e353fce02897?w=400)' }}
                />
                <div className="absolute inset-0 bg-gradient-to-br from-orange-900/60 via-gray-900/75 to-gray-900/70" />
                
                {/* Content */}
                <div className="relative">
                  <div className="flex items-center justify-between mb-3">
                    <Label className="text-sm font-medium flex items-center gap-2">
                      <Coffee className="w-4 h-4 text-orange-400" />
                      {t('ifs.softDrinks')}
                    </Label>
                    <Switch
                      checked={currentClassConfig.config.beverages.softDrinks.enabled}
                      onCheckedChange={(checked) => updateBeverage('softDrinks', 'enabled', checked)}
                    />
                  </div>
                  {currentClassConfig.config.beverages.softDrinks.enabled && (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-xs text-gray-400">{t('ifs.quantity')}</Label>
                        <Input
                          type="number"
                          min="0"
                          value={currentClassConfig.config.beverages.softDrinks.quantity}
                          onChange={(e) => updateBeverage('softDrinks', 'quantity', parseInt(e.target.value) || 0)}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-gray-400">{t('ifs.costPerItem')}</Label>
                        <Input
                          type="number"
                          min="0"
                          step="0.5"
                          value={currentClassConfig.config.beverages.softDrinks.cost}
                          onChange={(e) => updateBeverage('softDrinks', 'cost', parseFloat(e.target.value) || 0)}
                          className="mt-1"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Alcoholic */}
              <div className="relative overflow-hidden rounded-lg border border-red-500/30 p-4">
                {/* Background Image with Gradient */}
                <div 
                  className="absolute inset-0 bg-cover bg-center opacity-35"
                  style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1596977652341-2e1fe2ba5dcd?w=400)' }}
                />
                <div className="absolute inset-0 bg-gradient-to-br from-red-900/60 via-gray-900/75 to-gray-900/70" />
                
                {/* Content */}
                <div className="relative">
                  <div className="flex items-center justify-between mb-3">
                    <Label className="text-sm font-medium flex items-center gap-2">
                      <Wine className="w-4 h-4 text-red-400" />
                      {t('ifs.beerWineSpirits')}
                    </Label>
                    <Switch
                      checked={currentClassConfig.config.beverages.alcoholic.enabled}
                      onCheckedChange={(checked) => updateBeverage('alcoholic', 'enabled', checked)}
                    />
                  </div>
                  {currentClassConfig.config.beverages.alcoholic.enabled && (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-xs text-gray-400">{t('ifs.quantity')}</Label>
                        <Input
                          type="number"
                          min="0"
                          value={currentClassConfig.config.beverages.alcoholic.quantity}
                          onChange={(e) => updateBeverage('alcoholic', 'quantity', parseInt(e.target.value) || 0)}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-gray-400">{t('ifs.costPerItem')}</Label>
                        <Input
                          type="number"
                          min="0"
                          step="0.5"
                          value={currentClassConfig.config.beverages.alcoholic.cost}
                          onChange={(e) => updateBeverage('alcoholic', 'cost', parseFloat(e.target.value) || 0)}
                          className="mt-1"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Liquors */}
              <div className="relative overflow-hidden rounded-lg border border-amber-500/30 p-4">
                {/* Background Image with Gradient */}
                <div 
                  className="absolute inset-0 bg-cover bg-center opacity-35"
                  style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1511229577011-6b24bfc30871?w=400)' }}
                />
                <div className="absolute inset-0 bg-gradient-to-br from-amber-900/60 via-gray-900/75 to-gray-900/70" />
                
                {/* Content */}
                <div className="relative">
                  <div className="flex items-center justify-between mb-3">
                    <Label className="text-sm font-medium flex items-center gap-2">
                      <Wine className="w-4 h-4 text-amber-400" />
                      {t('ifs.liquors')}
                    </Label>
                    <Switch
                      checked={currentClassConfig.config.beverages.liquors.enabled}
                      onCheckedChange={(checked) => updateBeverage('liquors', 'enabled', checked)}
                    />
                  </div>
                  {currentClassConfig.config.beverages.liquors.enabled && (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-xs text-gray-400">{t('ifs.quantity')}</Label>
                        <Input
                          type="number"
                          min="0"
                          value={currentClassConfig.config.beverages.liquors.quantity}
                          onChange={(e) => updateBeverage('liquors', 'quantity', parseInt(e.target.value) || 0)}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-gray-400">{t('ifs.costPerItem')}</Label>
                        <Input
                          type="number"
                          min="0"
                          step="0.5"
                          value={currentClassConfig.config.beverages.liquors.cost}
                          onChange={(e) => updateBeverage('liquors', 'cost', parseFloat(e.target.value) || 0)}
                          className="mt-1"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </TabsContent>
          </Tabs>

          {/* Cost Summary */}
          <div className="rounded-lg border border-cyan-500/20 bg-cyan-500/5 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Info className="w-4 h-4 text-cyan-400" />
              <span className="text-sm font-medium text-cyan-400">{t('ifs.costSummary')}</span>
            </div>
            <div className="text-sm text-gray-300">
              {t('ifs.costPerPassenger')}: 
              <span className="font-bold text-cyan-400 ml-2">
                ${calculateCostPerPassenger(currentClassConfig.config).toFixed(2)}
              </span>
            </div>
            {currentClassConfig.config.meal.price > 0 && (
              <div className="text-sm text-gray-300 mt-1">
                {t('ifs.revenuePerPassenger')}: 
                <span className="font-bold text-green-400 ml-2">
                  ${currentClassConfig.config.meal.price.toFixed(2)}
                </span>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-700">
            <Button variant="outline" onClick={onClose}>
              {t('common.cancel')}
            </Button>
            <Button onClick={handleSave} disabled={!profileName.trim()}>
              {t('common.save')}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}