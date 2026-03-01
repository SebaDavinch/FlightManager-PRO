import { useState } from 'react';
import { motion } from 'motion/react';
import { Plane, Users, MapPin, DollarSign, ShoppingCart, Clock, Zap, Fuel, Calendar, Package } from 'lucide-react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface AircraftMarketCardProps {
  aircraft: {
    id: string;
    manufacturer: string;
    model: string;
    seats: number;
    range: number;
    fuelConsumption: number;
    purchasePrice: number;
    leaseCost?: number;
    leaseDeposit?: number;
    category: string;
    status?: string;
    // Used aircraft specific
    condition?: number;
    age?: number;
    currentOwner?: string;
    discount?: number;
    discountPercent?: number;
    // Cargo support
    aircraftType?: 'passenger' | 'cargo' | 'combi';
    cargoCapability?: {
      maxWeight: number; // kg
      maxVolume: number; // cubic meters
    };
    variant?: string;
    image?: string;
  };
  type: 'new' | 'lease' | 'used';
  onPurchase?: () => void;
  onLease?: () => void;
}

// Реальные URL фотографий самолетов из Unsplash
const aircraftImages: Record<string, string> = {
  'Boeing 737': 'https://images.unsplash.com/photo-1685873781030-b24e44dc3cda?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxCb2VpbmclMjA3MzclMjBhaXJsaW5lciUyMGZsaWdodHxlbnwxfHx8fDE3NzEzMjcwMjh8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  'Boeing 787': 'https://images.unsplash.com/photo-1717258679609-08aaf5bbe3cd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxCb2VpbmclMjA3ODctOSUyMERyZWFtbGluZXIlMjBwcm9maWxlfGVufDF8fHx8MTc3MTMyNzAyMnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  'Boeing 777': 'https://images.unsplash.com/photo-1767868280592-90e34c041fd6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxCb2VpbmclMjA3NzctMzAwJTIwd2lkZWJvZHklMjBzaWRlfGVufDF8fHx8MTc3MTMyNzAyM3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  'Airbus A320': 'https://images.unsplash.com/photo-1724600821056-8088d8140373?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxBaXJidXMlMjBBMzIwJTIwZmFtaWx5JTIwamV0fGVufDF8fHx8MTc3MTMyNzAyOXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  'Airbus A321': 'https://images.unsplash.com/photo-1698765735124-5306192d6afb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxBaXJidXMlMjBBMzIxbmVvJTIwdGFrZW9mZnxlbnwxfHx8fDE3NzEzMjcwMjR8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  'Airbus A330': 'https://images.unsplash.com/photo-1758813071125-d9677b4b5440?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxBaXJidXMlMjBBMzMwLTkwMCUyMGZseWluZ3xlbnwxfHx8fDE3NzEzMjcwMjR8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  'Airbus A350': 'https://images.unsplash.com/photo-1756182680486-77d633e3e6a5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxBaXJidXMlMjBBMzUwLTkwMCUyMFhXQnxlbnwxfHx8fDE3NzEzMjcwMjV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  'Airbus A380': 'https://images.unsplash.com/photo-1542450358-d9a5550f504c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxBaXJidXMlMjBBMzgwJTIwbGFyZ2UlMjBhaXJjcmFmdHxlbnwxfHx8fDE3NzEzMjcwMjl8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  'Regional': 'https://images.unsplash.com/photo-1550096779-7321cab87d8f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxFbWJyYWVyJTIwcmVnaW9uYWwlMjBqZXQlMjBzaWRlfGVufDF8fHx8MTc3MTMyNzAyNnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  'Default': 'https://images.unsplash.com/photo-1765061042123-b7b42d9f4366?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3aGl0ZSUyMGNvbW1lcmNpYWwlMjBhaXJjcmFmdCUyMGJsdWUlMjBza3l8ZW58MXx8fHwxNzcxMzI3MDMwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
};

// Получить URL изображения самолета
const getAircraftImage = (manufacturer: string, model: string, category: string, explicitImage?: string): string => {
  if (explicitImage) return explicitImage;
  // Try to match by manufacturer and model prefix
  const key = `${manufacturer} ${model.split('-')[0]}`;
  if (aircraftImages[key]) return aircraftImages[key];
  
  // Try regional jets
  if (category === 'regional') return aircraftImages['Regional'];
  
  // Fallback
  return aircraftImages['Default'];
};

// Цветовые схемы для разных типов карточек
const getCardColors = (type: 'new' | 'lease' | 'used') => {
  switch (type) {
    case 'new':
      return {
        gradient: '#06b6d4, #8b5cf6, #ec4899, #06b6d4',
        glow: 'group-hover:shadow-cyan-500/20',
        badge: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/50',
        button: 'bg-cyan-600 hover:bg-cyan-700',
        icon: 'from-cyan-500 to-blue-600',
      };
    case 'lease':
      return {
        gradient: '#3b82f6, #6366f1, #8b5cf6, #3b82f6',
        glow: 'group-hover:shadow-blue-500/20',
        badge: 'bg-blue-500/20 text-blue-400 border-blue-500/50',
        button: 'bg-blue-600 hover:bg-blue-700',
        icon: 'from-blue-500 to-indigo-600',
      };
    case 'used':
      return {
        gradient: '#f59e0b, #ef4444, #ec4899, #f59e0b',
        glow: 'group-hover:shadow-amber-500/20',
        badge: 'bg-amber-500/20 text-amber-400 border-amber-500/50',
        button: 'bg-amber-600 hover:bg-amber-700',
        icon: 'from-amber-500 to-orange-600',
      };
  }
};

export function AircraftMarketCard({ aircraft, type, onPurchase, onLease }: AircraftMarketCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const colors = getCardColors(type);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ y: -5 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative"
    >
      {/* Анимованный градиентный бордер */}
      <motion.div
        className="absolute -inset-[1px] rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background: `linear-gradient(90deg, ${colors.gradient})`,
          backgroundSize: '200% 200%',
        }}
        animate={isHovered ? {
          backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
        } : {}}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: 'linear',
        }}
      />

      {/* Основная карточка */}
      <div className={`relative h-full overflow-hidden rounded-2xl bg-[#0f1420] border border-[#1a1f2e] transition-all duration-500 group-hover:shadow-2xl ${colors.glow}`}>
        {/* Background Aircraft Image */}
        <div className="absolute inset-0 overflow-hidden">
          <ImageWithFallback
            src={getAircraftImage(aircraft.manufacturer, aircraft.model, aircraft.category, aircraft.image)}
            alt={`${aircraft.manufacturer} ${aircraft.model}`}
            className="w-full h-full object-cover opacity-60 transition-all duration-700 group-hover:scale-110 group-hover:opacity-70"
          />
          {/* Dark gradient overlay для читаемости текста */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#0f1420]/80 via-[#0f1420]/70 to-[#0f1420]/85" />
          {/* Colored gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-transparent via-black/10 to-black/20" />
        </div>

        {/* Shimmer Effect - переливающаяся полоса света */}
        <motion.div
          className="absolute inset-0 z-10 pointer-events-none"
          initial={{ x: '-100%' }}
          animate={isHovered ? { x: '200%' } : { x: '-100%' }}
          transition={{
            duration: 1.5,
            ease: 'easeInOut',
          }}
        >
          <div className="h-full w-1/3 bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-12" />
        </motion.div>

        {/* Контент карточки */}
        <div className="relative p-6 flex flex-col h-full z-20">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h3 className="text-xl font-bold text-white">
                {aircraft.manufacturer} {aircraft.model}
              </h3>
              {type === 'used' && aircraft.age && (
                <p className="text-sm text-gray-400 mt-1">
                  {aircraft.age}y old • {aircraft.currentOwner}
                </p>
              )}
              <Badge className={`mt-2 ${colors.badge}`}>
                {aircraft.category}
              </Badge>
            </div>
            <div className={`w-14 h-14 bg-gradient-to-br ${colors.icon} rounded-xl flex items-center justify-center flex-shrink-0`}>
              <Plane className="w-7 h-7 text-white" />
            </div>
          </div>

          {/* Discount Badge for Used Aircraft */}
          {type === 'used' && aircraft.discountPercent && (
            <div className="absolute top-4 right-4 z-20">
              <Badge className="bg-green-500/20 text-green-400 border-green-500/50">
                {aircraft.discountPercent}% OFF
              </Badge>
            </div>
          )}

          {/* Aircraft Specs */}
          <div className="space-y-3 mb-4 flex-1">
            {/* Capacity - Shows seats for passenger or cargo weight for cargo aircraft */}
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2 text-gray-400">
                {aircraft.aircraftType === 'cargo' ? (
                  <Package className="w-4 h-4" />
                ) : (
                  <Users className="w-4 h-4" />
                )}
                <span>{aircraft.aircraftType === 'cargo' ? 'Cargo Capacity' : 'Seats'}</span>
              </div>
              <span className="text-white font-bold">
                {aircraft.aircraftType === 'cargo' && aircraft.cargoCapability
                  ? `${(aircraft.cargoCapability.maxWeight / 1000).toFixed(1)} tons`
                  : `${aircraft.seats} seats`}
              </span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2 text-gray-400">
                <MapPin className="w-4 h-4" />
                <span>Range</span>
              </div>
              <span className="text-white font-bold">{aircraft.range.toLocaleString()} km</span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2 text-gray-400">
                <Fuel className="w-4 h-4" />
                <span>Fuel Cost</span>
              </div>
              <span className="text-white font-bold">${aircraft.fuelConsumption}/km</span>
            </div>

            {/* Condition Bar for Used Aircraft */}
            {type === 'used' && aircraft.condition && (
              <div className="pt-3 border-t border-[#1a1f2e]">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-gray-400">Condition</span>
                  <span className={`font-bold ${
                    aircraft.condition >= 80 ? 'text-green-400' :
                    aircraft.condition >= 60 ? 'text-amber-400' :
                    'text-red-400'
                  }`}>
                    {aircraft.condition}%
                  </span>
                </div>
                <div className="h-2 bg-[#1a1f2e] rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${
                      aircraft.condition >= 80 ? 'bg-green-500' :
                      aircraft.condition >= 60 ? 'bg-amber-500' :
                      'bg-red-500'
                    }`}
                    style={{ width: `${aircraft.condition}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Pricing Section */}
          <div className="border-t border-[#1a1f2e] pt-4 mt-auto">
            {type === 'lease' ? (
              <>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-400">Deposit Required</span>
                  <span className="font-bold text-amber-400">
                    ${(aircraft.leaseDeposit! / 1000000).toFixed(1)}M
                  </span>
                </div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-gray-400">Monthly Payment</span>
                  <span className="font-bold text-white">
                    ${(aircraft.leaseCost! / 1000).toFixed(0)}k/mo
                  </span>
                </div>
                <div className="p-2 bg-blue-500/10 rounded text-xs text-blue-300 text-center mb-4">
                  12 months ($${((aircraft.leaseCost! * 12) / 1000000).toFixed(1)}M total)
                </div>
              </>
            ) : type === 'used' ? (
              <>
                <div className="flex items-baseline gap-2 mb-1">
                  <div className="text-2xl font-bold text-white">
                    ${(aircraft.purchasePrice / 1000000).toFixed(0)}M
                  </div>
                  {aircraft.discount && (
                    <div className="text-sm text-gray-400 line-through">
                      ${((aircraft.purchasePrice + aircraft.discount) / 1000000).toFixed(0)}M
                    </div>
                  )}
                </div>
                {aircraft.discount && (
                  <div className="text-xs text-green-400 mb-4">
                    Save ${(aircraft.discount / 1000000).toFixed(1)}M
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="text-2xl font-bold text-white mb-1">
                  ${(aircraft.purchasePrice / 1000000).toFixed(0)}M
                </div>
                <div className="text-xs text-gray-400 mb-4">Purchase Price</div>
              </>
            )}

            {/* Action Button */}
            <Button 
              onClick={type === 'lease' ? onLease : onPurchase}
              className={`w-full ${colors.button}`}
            >
              {type === 'lease' ? (
                <>
                  <Clock className="w-4 h-4 mr-2" />
                  Lease Now
                </>
              ) : (
                <>
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  {type === 'used' ? 'Buy Now' : 'Purchase'}
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}