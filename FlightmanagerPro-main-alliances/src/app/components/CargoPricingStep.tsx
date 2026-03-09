import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ArrowLeft, Package, DollarSign, ChevronRight } from 'lucide-react';

interface CargoPricingStepProps {
  distance: number;
  aircraft: any;
  cargoPricing?: {
    pricePerKg: number;
  };
  onUpdate: (pricePerKg: number) => void;
  onBack: () => void;
  onNext: () => void;
}

// Расчёт recommended cargo price
const calculateRecommendedCargoPrice = (distance: number, aircraft: any): number => {
  // Упрощённый расчёт на основе расстояния
  // Базовая цена: $1.50/kg + $0.001 за км
  const basePricePerKg = 1.5;
  const distancePricePerKg = distance * 0.001;
  
  return Math.round((basePricePerKg + distancePricePerKg) * 100) / 100;
};

export function CargoPricingStep({ 
  distance, 
  aircraft, 
  cargoPricing, 
  onUpdate, 
  onBack, 
  onNext 
}: CargoPricingStepProps) {
  const recommendedPrice = calculateRecommendedCargoPrice(distance, aircraft);
  const cargoCapacity = aircraft.cargoCapability?.maxWeight || 0;

  return (
    <Card className="bg-[#0f1420] border-[#1a1f2e] p-6">
      <div className="flex items-center gap-3 mb-2">
        <Package className="w-6 h-6 text-orange-400" />
        <h2 className="text-xl font-bold text-white">Set Cargo Pricing</h2>
      </div>
      <p className="text-sm text-gray-400 mb-6">
        Configure pricing per kilogram for cargo transport
      </p>

      {/* Cargo Capacity Info */}
      <div className="mb-6 p-4 bg-orange-500/10 border border-orange-500/30 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs text-orange-300 mb-1">Aircraft Cargo Capacity</div>
            <div className="text-2xl font-bold text-white">{cargoCapacity} tons</div>
          </div>
          <Package className="w-12 h-12 text-orange-400 opacity-20" />
        </div>
      </div>

      {/* Price Input */}
      <div className="p-6 bg-[#0a0e1a] border border-orange-500/30 rounded-lg">
        <label className="block text-sm font-medium text-gray-300 mb-3">
          Price per Kilogram
        </label>
        <div className="relative">
          <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <Input
            type="number"
            step="0.01"
            placeholder="0.00"
            value={cargoPricing?.pricePerKg || ''}
            onChange={(e) => onUpdate(parseFloat(e.target.value) || 0)}
            className="pl-12 h-14 text-lg bg-[#0f1420] border-[#1a1f2e] text-white"
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500">/kg</span>
        </div>
        
        {/* Recommended Price */}
        <div className="mt-4 flex items-center gap-3 text-sm">
          <span className="text-gray-500">Recommended:</span>
          <button
            onClick={() => onUpdate(recommendedPrice)}
            className="font-bold text-orange-400 hover:text-orange-300 transition-colors"
          >
            ${recommendedPrice.toFixed(2)}/kg
          </button>
          <span className="text-gray-600">•</span>
          <span className="text-gray-500">
            ${(recommendedPrice / distance * 1000).toFixed(3)}/kg/km
          </span>
        </div>
      </div>

      {/* Revenue Projection */}
      {cargoPricing && cargoPricing.pricePerKg > 0 && (
        <div className="mt-6 p-4 bg-gradient-to-r from-orange-500/10 to-amber-500/10 border border-orange-500/20 rounded-lg">
          <h3 className="text-sm font-bold text-white mb-3">📦 Revenue Projection</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <div className="text-xs text-gray-500 mb-1">50% Load</div>
              <div className="font-bold text-orange-400">
                ${((cargoCapacity * 1000 * 0.5) * cargoPricing.pricePerKg).toFixed(0)}
              </div>
              <div className="text-xs text-gray-600 mt-1">
                {(cargoCapacity * 0.5).toFixed(1)} tons
              </div>
            </div>

            <div>
              <div className="text-xs text-gray-500 mb-1">75% Load</div>
              <div className="font-bold text-amber-400">
                ${((cargoCapacity * 1000 * 0.75) * cargoPricing.pricePerKg).toFixed(0)}
              </div>
              <div className="text-xs text-gray-600 mt-1">
                {(cargoCapacity * 0.75).toFixed(1)} tons
              </div>
            </div>

            <div className="md:col-span-1">
              <div className="text-xs text-gray-500 mb-1">100% Load</div>
              <div className="font-bold text-green-400">
                ${((cargoCapacity * 1000) * cargoPricing.pricePerKg).toFixed(0)}
              </div>
              <div className="text-xs text-gray-600 mt-1">
                {cargoCapacity.toFixed(1)} tons
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Route Info */}
      <div className="mt-4 p-4 bg-[#0a0e1a] border border-[#1a1f2e] rounded-lg">
        <h3 className="text-sm font-bold text-white mb-3">🛫 Route Information</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-500">Distance:</span>
            <span className="ml-2 font-medium text-white">{distance} km</span>
          </div>
          <div>
            <span className="text-gray-500">Aircraft:</span>
            <span className="ml-2 font-medium text-white">
              {aircraft.manufacturer} {aircraft.model}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between mt-6">
        <Button
          variant="outline"
          onClick={onBack}
          className="border-[#1a1f2e] text-gray-400"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <Button
          onClick={onNext}
          className="bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700"
        >
          Next: Build Schedule
          <ChevronRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </Card>
  );
}
