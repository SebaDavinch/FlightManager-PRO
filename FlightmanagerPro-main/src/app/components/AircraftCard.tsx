import { motion } from 'motion/react';
import { Plane, Users, MapPin, Gauge, DollarSign, Calendar, Wrench, Clock, Settings, AlertTriangle, Activity, Package } from 'lucide-react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { getLifecycleStatus, getStatusColor, getStatusBgColor, calculateEfficiency, getLocalizedStatus } from '../utils/aircraftLifecycle';
import { ImageWithFallback } from './figma/ImageWithFallback';

// Реальные URL фотографий самолетов из Unsplash
const aircraftImages: Record<string, string> = {
  'Boeing 737': 'https://images.unsplash.com/photo-1685873781030-b24e44dc3cda?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  'Boeing 787': 'https://images.unsplash.com/photo-1717258679609-08aaf5bbe3cd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  'Boeing 777': 'https://images.unsplash.com/photo-1767868280592-90e34c041fd6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  'Boeing 747': 'https://images.unsplash.com/photo-1739584171292-3a53d4fe6440?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  'Boeing 767': 'https://images.unsplash.com/photo-1601172449745-ec49ac55ae13?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  'Airbus A320': 'https://images.unsplash.com/photo-1724600821056-8088d8140373?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  'Airbus A321': 'https://images.unsplash.com/photo-1698765735124-5306192d6afb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  'Airbus A330': 'https://images.unsplash.com/photo-1758813071125-d9677b4b5440?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  'Airbus A350': 'https://images.unsplash.com/photo-1756182680486-77d633e3e6a5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  'Airbus A380': 'https://images.unsplash.com/photo-1542450358-d9a5550f504c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  'Bombardier CRJ': 'https://images.unsplash.com/photo-1767486842699-a72cfc2b4dc5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  'Embraer E195': 'https://images.unsplash.com/photo-1562368352-38198e13b24c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  'Default': 'https://images.unsplash.com/photo-1765061042123-b7b42d9f4366?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
};

// Получить URL изображения самолета
const getAircraftImage = (manufacturer: string, model: string): string => {
  // Try exact manufacturer + model family first (e.g. "Boeing 747")
  const modelFamily = model.split('-')[0].replace(/[^A-Za-z0-9 ]/g, '');
  const exactKey = `${manufacturer} ${modelFamily}`;
  if (aircraftImages[exactKey]) return aircraftImages[exactKey];
  
  // Try manufacturer prefix (e.g. "Boeing 737" from "737-800BCF")
  const numericPart = model.match(/\d{3}/)?.[0];
  if (numericPart) {
    const numKey = `${manufacturer} ${numericPart}`;
    if (aircraftImages[numKey]) return aircraftImages[numKey];
  }
  
  // Fallback to generic manufacturer key
  const key = `${manufacturer} ${model.split('-')[0]}`;
  if (aircraftImages[key]) return aircraftImages[key];
  return aircraftImages['Default'];
};

interface AircraftCardProps {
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
    lifecycleStatus?: 'new' | 'good' | 'aging' | 'old' | 'retire';
    efficiency?: number;
    // Cargo support
    aircraftType?: 'passenger' | 'cargo' | 'combi';
    cargoCapability?: {
      maxWeight: number; // kg
      maxVolume: number; // cubic meters
    };
  };
  index?: number;
  onViewDetails?: (id: string) => void;
  onAssignRoute?: (id: string) => void;
  onGround?: (id: string) => void;
  onMaintain?: (id: string) => void;
  onSeatConfiguration?: (id: string) => void;
}

export function AircraftCard({ aircraft, index = 0, onViewDetails, onAssignRoute, onGround, onMaintain, onSeatConfiguration }: AircraftCardProps) {
  // Calculate lifecycle status if not provided
  const lifecycleStatus = aircraft.lifecycleStatus || getLifecycleStatus(aircraft.age, aircraft.condition);
  const efficiency = aircraft.efficiency || calculateEfficiency(aircraft.age);
  const lifecycleColor = getStatusColor(lifecycleStatus);
  const lifecycleBgColor = getStatusBgColor(lifecycleStatus);
  const lifecycleLabel = getLocalizedStatus(lifecycleStatus, 'en');
  
  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'available':
        return {
          color: 'bg-emerald-500',
          gradient: 'from-emerald-500/20 to-emerald-600/10',
          border: 'border-emerald-500/30',
          label: 'Available',
          icon: '✓'
        };
      case 'in-flight':
        return {
          color: 'bg-blue-500',
          gradient: 'from-blue-500/20 to-blue-600/10',
          border: 'border-blue-500/30',
          label: 'In Flight',
          icon: '✈'
        };
      case 'maintenance':
        return {
          color: 'bg-amber-500',
          gradient: 'from-amber-500/20 to-amber-600/10',
          border: 'border-amber-500/30',
          label: 'Maintenance',
          icon: '⚠'
        };
      default:
        return {
          color: 'bg-gray-500',
          gradient: 'from-gray-500/20 to-gray-600/10',
          border: 'border-gray-500/30',
          label: 'Unknown',
          icon: '?'
        };
    }
  };

  const getConditionConfig = (condition: number) => {
    if (condition >= 90) return { color: 'text-emerald-400', bgColor: 'bg-emerald-500/20', borderColor: 'border-emerald-500/30' };
    if (condition >= 70) return { color: 'text-amber-400', bgColor: 'bg-amber-500/20', borderColor: 'border-amber-500/30' };
    return { color: 'text-red-400', bgColor: 'bg-red-500/20', borderColor: 'border-red-500/30' };
  };

  const getManufacturerGradient = (manufacturer: string) => {
    const gradients: Record<string, string> = {
      'Boeing': 'from-blue-500 via-blue-600 to-cyan-600',
      'Airbus': 'from-cyan-500 via-teal-600 to-blue-600',
      'Embraer': 'from-purple-500 via-purple-600 to-pink-600',
      'Bombardier': 'from-orange-500 via-red-600 to-pink-600',
    };
    return gradients[manufacturer] || 'from-gray-500 via-gray-600 to-slate-600';
  };

  const statusConfig = getStatusConfig(aircraft.status);
  const conditionConfig = getConditionConfig(aircraft.condition);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      onClick={() => onViewDetails?.(aircraft.id)}
      className="cursor-pointer"
    >
      <Card className="group relative bg-gradient-to-br from-[#0a0d14] via-[#0f1420] to-[#0a0d14] border-[#1a1f2e] overflow-hidden hover:border-cyan-500/40 transition-all duration-300">
        {/* Background Aircraft Image */}
        <div className="absolute inset-0 overflow-hidden">
          <ImageWithFallback
            src={getAircraftImage(aircraft.manufacturer, aircraft.model)}
            alt={`${aircraft.manufacturer} ${aircraft.model}`}
            className="w-full h-full object-cover opacity-10 transition-all duration-700 group-hover:scale-110 group-hover:opacity-20"
          />
          {/* Dark gradient overlay для читаемости текста */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#0a0d14]/95 via-[#0f1420]/90 to-[#0a0d14]/95" />
        </div>

        {/* Glow Effect */}
        <div className={`absolute inset-0 bg-gradient-to-br ${statusConfig.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10`} />

        <div className="relative p-6 z-20">
          {/* Header Section */}
          <div className="flex items-start justify-between mb-5">
            <div className="flex items-center gap-4">
              {/* Aircraft Icon with Gradient */}
              <motion.div 
                className={`relative w-16 h-16 bg-gradient-to-br ${getManufacturerGradient(aircraft.manufacturer)} rounded-2xl flex items-center justify-center shadow-lg`}
                whileHover={{ rotate: [0, -5, 5, -5, 0], transition: { duration: 0.5 } }}
              >
                <div className="absolute inset-0 bg-white/10 rounded-2xl backdrop-blur-sm" />
                <Plane className="w-8 h-8 text-white relative z-10" />
                {/* Shine Effect */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent rounded-2xl"
                  animate={{
                    x: ['-100%', '200%'],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    repeatDelay: 5,
                    ease: 'linear'
                  }}
                />
              </motion.div>

              {/* Aircraft Info */}
              <div>
                <h3 className="text-xl font-bold text-white mb-1 tracking-tight">
                  {aircraft.manufacturer} {aircraft.model}
                </h3>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs font-medium border-cyan-500/40 text-cyan-300 bg-cyan-500/10">
                    {aircraft.variant}
                  </Badge>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500">
                    <Calendar className="w-3 h-3" />
                    <span>{aircraft.age} {aircraft.age === 1 ? 'year' : 'years'}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Status Indicator */}
            <motion.div 
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r ${statusConfig.gradient} border ${statusConfig.border}`}
              animate={{
                opacity: [0.8, 1, 0.8],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut'
              }}
            >
              <div className={`w-2 h-2 rounded-full ${statusConfig.color} shadow-lg`} style={{
                boxShadow: `0 0 8px ${statusConfig.color}`
              }} />
              <span className="text-xs font-semibold text-white">{statusConfig.label}</span>
            </motion.div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-3 mb-5">
            {/* Capacity - Shows seats for passenger or cargo weight for cargo aircraft */}
            <div className="flex items-center gap-3 p-3 rounded-xl bg-[#141927]/50 border border-[#1a1f2e] hover:border-cyan-500/20 transition-colors">
              <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${aircraft.aircraftType === 'cargo' ? 'from-orange-500/20 to-orange-600/10 border-orange-500/20' : 'from-violet-500/20 to-violet-600/10 border-violet-500/20'} border flex items-center justify-center`}>
                {aircraft.aircraftType === 'cargo' ? (
                  <Package className="w-5 h-5 text-orange-400" />
                ) : (
                  <Users className="w-5 h-5 text-violet-400" />
                )}
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-0.5">
                  {aircraft.aircraftType === 'cargo' ? 'Cargo Capacity' : 'Capacity'}
                </div>
                <div className="text-sm font-bold text-white">
                  {aircraft.aircraftType === 'cargo' && aircraft.cargoCapability
                    ? `${(aircraft.cargoCapability.maxWeight / 1000).toFixed(1)} tons`
                    : `${aircraft.seats} seats`}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-[#141927]/50 border border-[#1a1f2e] hover:border-cyan-500/20 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-sky-500/20 to-sky-600/10 border border-sky-500/20 flex items-center justify-center">
                <MapPin className="w-5 h-5 text-sky-400" />
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-0.5">Range</div>
                <div className="text-sm font-bold text-white">{aircraft.range.toLocaleString()} km</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-[#141927]/50 border border-[#1a1f2e] hover:border-cyan-500/20 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500/20 to-amber-600/10 border border-amber-500/20 flex items-center justify-center">
                <Gauge className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-0.5">Fuel Cost</div>
                <div className="text-sm font-bold text-white">${aircraft.fuelConsumption}/km</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-[#141927]/50 border border-[#1a1f2e] hover:border-cyan-500/20 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500/20 to-emerald-600/10 border border-emerald-500/20 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-0.5">Daily Cost</div>
                <div className="text-sm font-bold text-white">${aircraft.dailyCost.toLocaleString()}</div>
              </div>
            </div>
          </div>

          {/* Condition Bar */}
          <div className={`mb-4 p-4 rounded-xl border ${conditionConfig.borderColor} ${conditionConfig.bgColor}`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Wrench className={`w-4 h-4 ${conditionConfig.color}`} />
                <span className="text-sm font-medium text-gray-300">Aircraft Condition</span>
              </div>
              <span className={`text-sm font-bold ${conditionConfig.color}`}>
                {aircraft.condition}%
              </span>
            </div>
            <Progress 
              value={aircraft.condition} 
              className="h-2 bg-[#0a0d14]"
            />
          </div>

          {/* Lifecycle Status */}
          <div className={`mb-4 p-4 rounded-xl border ${lifecycleBgColor}`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                {(lifecycleStatus === 'retire' || lifecycleStatus === 'old') && (
                  <AlertTriangle className={`w-4 h-4 ${lifecycleColor}`} />
                )}
                {lifecycleStatus !== 'retire' && lifecycleStatus !== 'old' && (
                  <Activity className={`w-4 h-4 ${lifecycleColor}`} />
                )}
                <span className="text-sm font-medium text-gray-300">Lifecycle Status</span>
              </div>
              <Badge className={`${lifecycleBgColor} ${lifecycleColor} border-0`}>
                {lifecycleLabel}
              </Badge>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-400">Efficiency</span>
              <span className={`font-bold ${lifecycleColor}`}>{efficiency}%</span>
            </div>
            <Progress 
              value={efficiency} 
              className="h-2 bg-[#0a0d14] mt-2"
            />
          </div>

          {/* Warning for old aircraft */}
          {(lifecycleStatus === 'retire' || lifecycleStatus === 'old') && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-4 p-3 rounded-xl bg-gradient-to-r from-red-500/10 via-orange-500/10 to-red-500/10 border border-red-500/30"
            >
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-400" />
                <span className="text-xs font-medium text-red-300">
                  {lifecycleStatus === 'retire' ? 'Urgent: Replace this aircraft!' : 'Consider replacing soon'}
                </span>
              </div>
            </motion.div>
          )}

          {/* Assigned Route */}
          {aircraft.assignedRoute && (
            <motion.div 
              className="mb-4 p-4 rounded-xl bg-gradient-to-r from-blue-500/10 via-cyan-500/10 to-blue-500/10 border border-blue-500/30"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              <div className="flex items-center gap-2 mb-1">
                <Clock className="w-4 h-4 text-blue-400" />
                <div className="text-xs font-medium text-blue-300">Current Route</div>
              </div>
              <div className="text-base font-bold text-white">{aircraft.assignedRoute}</div>
            </motion.div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2">
            {onSeatConfiguration && aircraft.aircraftType !== 'cargo' && (
              <Button 
                variant="outline" 
                size="sm" 
                className="flex-1 border-[#1a1f2e] hover:border-purple-500/50 hover:bg-purple-500/10 transition-all"
                onClick={(e) => {
                  e.stopPropagation();
                  onSeatConfiguration(aircraft.id);
                }}
              >
                <Settings className="w-3.5 h-3.5 mr-2" />
                Configure
              </Button>
            )}
            
            <Button 
              variant="outline" 
              size="sm" 
              className="flex-1 border-[#1a1f2e] hover:border-cyan-500/50 hover:bg-cyan-500/10 transition-all"
              onClick={(e) => {
                e.stopPropagation();
                onViewDetails?.(aircraft.id);
              }}
            >
              <Plane className="w-3.5 h-3.5 mr-2" />
              Details
            </Button>
            
            {aircraft.status === 'available' && onAssignRoute && (
              <Button 
                size="sm" 
                className="flex-1 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 shadow-lg shadow-cyan-500/20"
                onClick={(e) => {
                  e.stopPropagation();
                  onAssignRoute(aircraft.id);
                }}
              >
                <MapPin className="w-3.5 h-3.5 mr-2" />
                Assign Route
              </Button>
            )}
            
            {aircraft.status === 'in-flight' && onGround && (
              <Button 
                size="sm" 
                className="flex-1 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500"
                onClick={(e) => {
                  e.stopPropagation();
                  onGround(aircraft.id);
                }}
              >
                Ground
              </Button>
            )}
            
            {aircraft.condition < 90 && onMaintain && (
              <Button 
                variant="outline" 
                size="sm" 
                className="border-amber-500/50 text-amber-400 hover:bg-amber-500/10 hover:border-amber-500"
                onClick={(e) => {
                  e.stopPropagation();
                  onMaintain(aircraft.id);
                }}
              >
                <Wrench className="w-3.5 h-3.5 mr-2" />
                Maintain
              </Button>
            )}
          </div>
        </div>
      </Card>
    </motion.div>
  );
}