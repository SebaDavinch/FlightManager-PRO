import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Users, MapPin, Gauge, DollarSign, Calendar, Wrench, 
  TrendingDown, Zap, Route, Trash2, Settings 
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';

interface AircraftDetailsModalProps {
  aircraft: {
    id: string;
    manufacturer: string;
    model: string;
    variant: string;
    seats: number;
    range: number;
    fuelConsumption: number;
    dailyCost: number;
    condition: number;
    age: number;
    status: 'available' | 'in-flight' | 'maintenance';
    assignedRoute?: string;
    purchasePrice?: number;
    yearIntroduced?: number;
  } | null;
  open: boolean;
  onClose: () => void;
  onSell?: (id: string) => void;
  onUpgrade?: (id: string) => void;
  onAssignRoute?: (id: string) => void;
  onMaintenance?: (id: string) => void;
  onGround?: (id: string) => void;
  onConfigureSeats?: (id: string) => void;
}

export function AircraftDetailsModal({ 
  aircraft, 
  open, 
  onClose, 
  onSell, 
  onUpgrade, 
  onAssignRoute,
  onMaintenance,
  onGround,
  onConfigureSeats
}: AircraftDetailsModalProps) {
  if (!aircraft) return null;

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'available':
        return {
          color: 'bg-emerald-500',
          gradient: 'from-emerald-500/20 to-emerald-600/10',
          border: 'border-emerald-500/30',
          label: 'Available',
          textColor: 'text-emerald-400'
        };
      case 'in-flight':
        return {
          color: 'bg-blue-500',
          gradient: 'from-blue-500/20 to-blue-600/10',
          border: 'border-blue-500/30',
          label: 'In Flight',
          textColor: 'text-blue-400'
        };
      case 'maintenance':
        return {
          color: 'bg-amber-500',
          gradient: 'from-amber-500/20 to-amber-600/10',
          border: 'border-amber-500/30',
          label: 'Maintenance',
          textColor: 'text-amber-400'
        };
      default:
        return {
          color: 'bg-gray-500',
          gradient: 'from-gray-500/20 to-gray-600/10',
          border: 'border-gray-500/30',
          label: 'Unknown',
          textColor: 'text-gray-400'
        };
    }
  };

  const getManufacturerGradient = (manufacturer: string) => {
    const gradients: Record<string, string> = {
      'Boeing': 'from-blue-400 via-blue-500 to-cyan-500',
      'Airbus': 'from-cyan-400 via-teal-500 to-blue-500',
      'Embraer': 'from-purple-400 via-purple-500 to-pink-500',
      'Bombardier': 'from-orange-400 via-red-500 to-pink-500',
    };
    return gradients[manufacturer] || 'from-gray-400 via-gray-500 to-slate-500';
  };

  const statusConfig = getStatusConfig(aircraft.status);
  const purchasePrice = aircraft.purchasePrice || 20000000;
  const yearIntroduced = aircraft.yearIntroduced || 1958;
  
  // Calculate resale value based on age and condition
  const resaleValue = Math.round(purchasePrice * (aircraft.condition / 100) * (1 - aircraft.age * 0.05));
  const depreciationPercent = Math.round(((purchasePrice - resaleValue) / purchasePrice) * 100);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-gradient-to-br from-[#0a0d14] via-[#0f1420] to-[#0a0d14] border-[#1a1f2e] p-0 overflow-hidden max-h-[90vh] overflow-y-auto">
        <DialogTitle className="sr-only">
          {aircraft.manufacturer} {aircraft.model} - Aircraft Details
        </DialogTitle>
        <DialogDescription className="sr-only">
          View detailed information about this aircraft including specifications, condition, and available actions
        </DialogDescription>
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
          }} />
        </div>

        <div className="relative">
          {/* Header Section */}
          <div className="relative px-6 pt-6 pb-8 bg-gradient-to-b from-[#141927]/80 to-transparent">
            {/* Aircraft Icon */}
            <div className="flex justify-center mb-6">
              <motion.div
                className={`w-24 h-24 rounded-3xl bg-gradient-to-br ${getManufacturerGradient(aircraft.manufacturer)} flex items-center justify-center shadow-2xl`}
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', duration: 0.6 }}
              >
                <motion.div
                  animate={{ 
                    rotate: [0, -10, 10, -10, 0],
                  }}
                  transition={{ 
                    duration: 2,
                    repeat: Infinity,
                    repeatDelay: 3
                  }}
                >
                  <svg viewBox="0 0 100 100" className="w-14 h-14 text-white">
                    <path
                      fill="currentColor"
                      d="M50 20L30 40H10L20 50L10 60H30L50 80L70 60H90L80 50L90 40H70L50 20Z"
                    />
                  </svg>
                </motion.div>
              </motion.div>
            </div>

            {/* Title and Status */}
            <div className="text-center mb-4">
              <h2 className="text-3xl font-bold text-white mb-2">
                {aircraft.manufacturer} {aircraft.model}
              </h2>
              <p className="text-gray-400 mb-3">{aircraft.variant}</p>
              <Badge className={`${statusConfig.color} text-white px-4 py-1.5`}>
                {statusConfig.label}
              </Badge>
            </div>
          </div>

          {/* Content Section */}
          <div className="px-6 pb-6 space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-xl bg-[#141927]/50 border border-[#1a1f2e]">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-violet-500/20 to-violet-600/10 border border-violet-500/20 flex items-center justify-center">
                    <Users className="w-5 h-5 text-violet-400" />
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">Capacity</div>
                    <div className="text-lg font-bold text-white">{aircraft.seats} passengers</div>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#141927]/50 border border-[#1a1f2e]">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-sky-500/20 to-sky-600/10 border border-sky-500/20 flex items-center justify-center">
                    <MapPin className="w-5 h-5 text-sky-400" />
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">Range</div>
                    <div className="text-lg font-bold text-white">{aircraft.range.toLocaleString()} km</div>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#141927]/50 border border-[#1a1f2e]">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500/20 to-amber-600/10 border border-amber-500/20 flex items-center justify-center">
                    <Gauge className="w-5 h-5 text-amber-400" />
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">Fuel Efficiency</div>
                    <div className="text-lg font-bold text-white">${aircraft.fuelConsumption}/km</div>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#141927]/50 border border-[#1a1f2e]">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500/20 to-emerald-600/10 border border-emerald-500/20 flex items-center justify-center">
                    <Wrench className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">Daily Maintenance</div>
                    <div className="text-lg font-bold text-white">${aircraft.dailyCost.toLocaleString()}</div>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#141927]/50 border border-[#1a1f2e]">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-rose-500/20 to-rose-600/10 border border-rose-500/20 flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-rose-400" />
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">Year Introduced</div>
                    <div className="text-lg font-bold text-white">{yearIntroduced}</div>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#141927]/50 border border-[#1a1f2e]">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500/20 to-cyan-600/10 border border-cyan-500/20 flex items-center justify-center">
                    <DollarSign className="w-5 h-5 text-cyan-400" />
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">Purchase Price</div>
                    <div className="text-lg font-bold text-white">${(purchasePrice / 1000000).toFixed(0)}M</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Aircraft Condition */}
            <div className="p-5 rounded-xl bg-gradient-to-br from-[#141927]/80 to-[#0a0d14]/50 border border-[#1a1f2e]">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Settings className="w-5 h-5 text-cyan-400" />
                  <span className="font-semibold text-white">Aircraft Condition</span>
                </div>
                <span className="text-2xl font-bold text-cyan-400">{aircraft.condition}%</span>
              </div>
              <Progress value={aircraft.condition} className="h-3 mb-2" />
              <p className="text-xs text-gray-500">
                {aircraft.condition >= 90 && "Excellent condition - no maintenance needed"}
                {aircraft.condition >= 70 && aircraft.condition < 90 && "Good condition - consider routine maintenance"}
                {aircraft.condition < 70 && "Poor condition - immediate maintenance recommended"}
              </p>
            </div>

            {/* Current Route */}
            {aircraft.assignedRoute && (
              <div className="p-5 rounded-xl bg-gradient-to-r from-blue-500/10 via-cyan-500/10 to-blue-500/10 border border-blue-500/30">
                <div className="flex items-center gap-2 mb-2">
                  <Route className="w-5 h-5 text-blue-400" />
                  <span className="font-semibold text-blue-300">Assigned Route</span>
                </div>
                <div className="text-xl font-bold text-white">{aircraft.assignedRoute}</div>
              </div>
            )}

            <Separator className="bg-[#1a1f2e]" />

            {/* Resale Value */}
            <div className="p-5 rounded-xl bg-gradient-to-br from-rose-900/20 to-red-900/10 border border-rose-500/20">
              <div className="flex items-center gap-2 mb-2">
                <TrendingDown className="w-5 h-5 text-rose-400" />
                <span className="font-semibold text-rose-300">Resale Value</span>
              </div>
              <p className="text-sm text-gray-400 mb-3">
                Current market value based on age, condition, and upgrades
              </p>
              <div className="flex items-baseline gap-3 mb-2">
                <div className="text-3xl font-bold text-emerald-400">
                  ${(resaleValue / 1000000).toFixed(1)}M
                </div>
                <div className="text-sm text-rose-400">
                  -{depreciationPercent}% from purchase
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3">
              {onConfigureSeats && (
                <Button 
                  onClick={() => {
                    onConfigureSeats(aircraft.id);
                  }}
                  className="bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Configure Seats
                </Button>
              )}

              {aircraft.status === 'available' && onAssignRoute && (
                <Button 
                  onClick={() => {
                    onAssignRoute(aircraft.id);
                    onClose();
                  }}
                  className="flex-1 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 shadow-lg"
                >
                  <Route className="w-4 h-4 mr-2" />
                  Assign Route
                </Button>
              )}

              {aircraft.status === 'in-flight' && onGround && (
                <Button 
                  onClick={() => {
                    onGround(aircraft.id);
                    onClose();
                  }}
                  variant="destructive"
                  className="flex-1"
                >
                  <X className="w-4 h-4 mr-2" />
                  Ground Aircraft
                </Button>
              )}

              {aircraft.condition < 90 && onMaintenance && (
                <Button 
                  onClick={() => {
                    onMaintenance(aircraft.id);
                    onClose();
                  }}
                  variant="outline"
                  className="flex-1 border-amber-500/50 text-amber-400 hover:bg-amber-500/10"
                >
                  <Wrench className="w-4 h-4 mr-2" />
                  Maintenance
                </Button>
              )}

              {onUpgrade && (
                <Button 
                  onClick={() => {
                    onUpgrade(aircraft.id);
                    onClose();
                  }}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500"
                >
                  <Zap className="w-4 h-4 mr-2" />
                  Upgrade
                </Button>
              )}
            </div>

            <div className="flex gap-3">
              {onSell && (
                <Button 
                  onClick={() => {
                    onSell(aircraft.id);
                    onClose();
                  }}
                  variant="outline"
                  className="flex-1 border-rose-500/50 text-rose-400 hover:bg-rose-500/10"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Sell Aircraft
                </Button>
              )}

              <Button 
                onClick={onClose}
                variant="outline"
                className="flex-1 border-[#1a1f2e] hover:bg-[#1a1f2e]"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}