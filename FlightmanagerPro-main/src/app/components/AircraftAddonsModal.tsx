import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { 
  Wrench, 
  Shield, 
  Palette, 
  Wifi, 
  Zap, 
  GraduationCap, 
  TrendingDown, 
  TrendingUp,
  DollarSign,
  Clock,
  CheckCircle2,
  XCircle,
  Info,
  Sparkles
} from 'lucide-react';
import { toast } from 'sonner';

export interface AircraftAddon {
  id: string;
  name: string;
  description: string;
  icon: any;
  purchasePrice: number; // Разовая стоимость
  monthlyFee?: number; // Ежемесячные расходы (опционально)
  savings?: number; // Экономия в месяц (опционально)
  category: 'maintenance' | 'connectivity' | 'premium' | 'training' | 'delivery';
  benefits: string[];
  recommended?: boolean;
}

interface AircraftAddonsModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (selectedAddons: AircraftAddon[], totalCost: number) => void;
  aircraftModel: string;
  aircraftManufacturer: string;
  basePrice: number;
}

const AVAILABLE_ADDONS: AircraftAddon[] = [
  {
    id: 'premium-maintenance',
    name: 'Premium Maintenance Package',
    description: '5-year comprehensive maintenance plan with priority support',
    icon: Wrench,
    purchasePrice: 2500000,
    savings: 50000, // Экономит $50k/месяц на расходах
    category: 'maintenance',
    benefits: [
      'Reduces monthly maintenance costs by $50k',
      '24/7 priority technical support',
      'Extended parts warranty (5 years)',
      'Free engine inspections',
    ],
    recommended: true,
  },
  {
    id: 'extended-warranty',
    name: 'Extended Warranty',
    description: '10-year full coverage insurance plan',
    icon: Shield,
    purchasePrice: 1800000,
    monthlyFee: 0,
    category: 'maintenance',
    benefits: [
      'Zero repair costs for 10 years',
      'Engine replacement coverage',
      'Accident damage protection',
      'Transferable to new owner',
    ],
  },
  {
    id: 'premium-livery',
    name: 'Custom Premium Livery',
    description: 'Professional custom paint design with metallic finish',
    icon: Palette,
    purchasePrice: 750000,
    category: 'premium',
    benefits: [
      '+5% passenger satisfaction',
      'Unique brand recognition',
      'UV-resistant coating',
      'Free repaints (first 2 years)',
    ],
  },
  {
    id: 'wifi-system',
    name: 'In-Flight Wi-Fi System',
    description: 'Satellite-based high-speed internet connectivity',
    icon: Wifi,
    purchasePrice: 1200000,
    monthlyFee: 25000, // $25k/месяц абонентская плата
    category: 'connectivity',
    benefits: [
      '+15% premium class revenue',
      'Live streaming capability',
      'Free crew connectivity',
      'Global coverage',
    ],
    recommended: true,
  },
  {
    id: 'quick-delivery',
    name: 'Express Delivery',
    description: 'Accelerated production and delivery (3 months faster)',
    icon: Zap,
    purchasePrice: 500000,
    category: 'delivery',
    benefits: [
      'Delivery in 3 months instead of 6',
      'Start earning revenue sooner',
      'Priority production slot',
      'Dedicated project manager',
    ],
  },
  {
    id: 'pilot-training',
    name: 'Comprehensive Pilot Training',
    description: 'Type rating course for 10 pilots with simulator time',
    icon: GraduationCap,
    purchasePrice: 850000,
    category: 'training',
    benefits: [
      'Train 10 pilots (saves $120k)',
      'Full simulator certification',
      'Recurrent training (1 year)',
      'Emergency procedures course',
    ],
  },
];

export function AircraftAddonsModal({
  open,
  onClose,
  onConfirm,
  aircraftModel,
  aircraftManufacturer,
  basePrice,
}: AircraftAddonsModalProps) {
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);

  const toggleAddon = (addonId: string) => {
    setSelectedAddons(prev =>
      prev.includes(addonId)
        ? prev.filter(id => id !== addonId)
        : [...prev, addonId]
    );
  };

  const selectedAddonObjects = AVAILABLE_ADDONS.filter(addon =>
    selectedAddons.includes(addon.id)
  );

  const totalAddonCost = selectedAddonObjects.reduce(
    (sum, addon) => sum + addon.purchasePrice,
    0
  );

  const totalMonthlyCost = selectedAddonObjects.reduce(
    (sum, addon) => sum + (addon.monthlyFee || 0),
    0
  );

  const totalMonthlySavings = selectedAddonObjects.reduce(
    (sum, addon) => sum + (addon.savings || 0),
    0
  );

  const totalCost = basePrice + totalAddonCost;

  const handleConfirm = () => {
    if (selectedAddonObjects.length === 0) {
      toast.info('No add-ons selected', {
        description: 'Proceeding with base aircraft purchase',
      });
    }
    onConfirm(selectedAddonObjects, totalCost);
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'maintenance':
        return 'from-blue-500 to-cyan-600';
      case 'connectivity':
        return 'from-purple-500 to-pink-600';
      case 'premium':
        return 'from-amber-500 to-orange-600';
      case 'training':
        return 'from-green-500 to-emerald-600';
      case 'delivery':
        return 'from-red-500 to-rose-600';
      default:
        return 'from-gray-500 to-slate-600';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl bg-[#0a0e1a] border-[#1a1f2e] p-0 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-br from-cyan-500/10 via-purple-500/10 to-pink-500/10 border-b border-[#1a1f2e] p-6">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Configure Aircraft Add-ons
            </DialogTitle>
            <DialogDescription className="text-gray-400 mt-2">
              {aircraftManufacturer} {aircraftModel} • Base Price: ${(basePrice / 1000000).toFixed(1)}M
            </DialogDescription>
          </DialogHeader>

          {/* Info Banner */}
          <Card className="bg-cyan-500/10 border-cyan-500/20 p-3 mt-4">
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 text-cyan-400 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-cyan-300">
                Add-ons enhance your aircraft's capabilities and can reduce operating costs. 
                Monthly fees and savings will be reflected in your financial reports.
              </p>
            </div>
          </Card>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-280px)]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {AVAILABLE_ADDONS.map((addon) => {
              const Icon = addon.icon;
              const isSelected = selectedAddons.includes(addon.id);

              return (
                <Card
                  key={addon.id}
                  className={`relative p-4 cursor-pointer transition-all duration-200 ${
                    isSelected
                      ? 'bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border-cyan-500/50 shadow-lg shadow-cyan-500/20'
                      : 'bg-[#0f1420] border-[#1a1f2e] hover:border-[#2a2f3e] hover:bg-[#12161f]'
                  }`}
                  onClick={() => toggleAddon(addon.id)}
                >
                  {/* Selected Indicator */}
                  {isSelected && (
                    <div className="absolute top-3 right-3">
                      <CheckCircle2 className="w-6 h-6 text-cyan-400" />
                    </div>
                  )}

                  {/* Recommended Badge */}
                  {addon.recommended && !isSelected && (
                    <div className="absolute top-3 right-3">
                      <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30">
                        <Sparkles className="w-3 h-3 mr-1" />
                        Popular
                      </Badge>
                    </div>
                  )}

                  {/* Icon & Title */}
                  <div className="flex items-start gap-3 mb-3">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${getCategoryColor(addon.category)} flex items-center justify-center flex-shrink-0`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-white text-sm mb-1 pr-8">
                        {addon.name}
                      </h3>
                      <p className="text-xs text-gray-400 line-clamp-2">
                        {addon.description}
                      </p>
                    </div>
                  </div>

                  {/* Pricing */}
                  <div className="space-y-2 mb-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-400">Purchase:</span>
                      <span className="font-bold text-white">
                        ${(addon.purchasePrice / 1000000).toFixed(2)}M
                      </span>
                    </div>
                    
                    {addon.monthlyFee !== undefined && addon.monthlyFee > 0 && (
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1 text-red-400">
                          <TrendingUp className="w-3 h-3" />
                          <span>Monthly Fee:</span>
                        </div>
                        <span className="text-red-400 font-medium">
                          +${(addon.monthlyFee / 1000).toFixed(0)}k/mo
                        </span>
                      </div>
                    )}

                    {addon.savings !== undefined && addon.savings > 0 && (
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1 text-green-400">
                          <TrendingDown className="w-3 h-3" />
                          <span>Monthly Savings:</span>
                        </div>
                        <span className="text-green-400 font-medium">
                          -${(addon.savings / 1000).toFixed(0)}k/mo
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Benefits */}
                  <div className="space-y-1.5">
                    {addon.benefits.map((benefit, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <div className="w-1 h-1 rounded-full bg-cyan-400 mt-1.5 flex-shrink-0" />
                        <span className="text-xs text-gray-300 leading-tight">
                          {benefit}
                        </span>
                      </div>
                    ))}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Footer - Price Summary */}
        <div className="border-t border-[#1a1f2e] bg-[#0f1420] p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            {/* Base Price */}
            <div className="bg-[#0a0e1a] rounded-lg p-3">
              <div className="text-xs text-gray-400 mb-1">Base Aircraft</div>
              <div className="text-lg font-bold text-white">
                ${(basePrice / 1000000).toFixed(2)}M
              </div>
            </div>

            {/* Add-ons Cost */}
            <div className="bg-[#0a0e1a] rounded-lg p-3">
              <div className="text-xs text-gray-400 mb-1">
                Add-ons ({selectedAddons.length})
              </div>
              <div className="text-lg font-bold text-cyan-400">
                +${(totalAddonCost / 1000000).toFixed(2)}M
              </div>
            </div>

            {/* Total */}
            <div className="bg-gradient-to-br from-cyan-500/20 to-purple-500/20 rounded-lg p-3 border border-cyan-500/30">
              <div className="text-xs text-cyan-300 mb-1">Total Cost</div>
              <div className="text-xl font-bold text-white">
                ${(totalCost / 1000000).toFixed(2)}M
              </div>
            </div>
          </div>

          {/* Monthly Impact */}
          {(totalMonthlyCost > 0 || totalMonthlySavings > 0) && (
            <Card className="bg-[#0a0e1a] border-[#1a1f2e] p-3 mb-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">Monthly Operating Impact:</span>
                <div className="flex items-center gap-4">
                  {totalMonthlyCost > 0 && (
                    <div className="flex items-center gap-1 text-red-400">
                      <TrendingUp className="w-4 h-4" />
                      <span className="font-medium">
                        +${(totalMonthlyCost / 1000).toFixed(0)}k
                      </span>
                    </div>
                  )}
                  {totalMonthlySavings > 0 && (
                    <div className="flex items-center gap-1 text-green-400">
                      <TrendingDown className="w-4 h-4" />
                      <span className="font-medium">
                        -${(totalMonthlySavings / 1000).toFixed(0)}k
                      </span>
                    </div>
                  )}
                  <div className={`font-bold ${
                    totalMonthlySavings > totalMonthlyCost ? 'text-green-400' : 'text-red-400'
                  }`}>
                    Net: {totalMonthlySavings > totalMonthlyCost ? '-' : '+'}$
                    {(Math.abs(totalMonthlySavings - totalMonthlyCost) / 1000).toFixed(0)}k/mo
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1 border-[#1a1f2e] text-gray-400 hover:text-white"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              className="flex-1 bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-700 hover:to-purple-700"
              onClick={handleConfirm}
            >
              <DollarSign className="w-4 h-4 mr-2" />
              {selectedAddons.length > 0 
                ? `Confirm Purchase - $${(totalCost / 1000000).toFixed(2)}M`
                : `Continue Without Add-ons`
              }
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}