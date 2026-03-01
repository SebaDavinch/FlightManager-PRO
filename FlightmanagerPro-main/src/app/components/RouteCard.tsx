import { useState } from 'react';
import { motion } from 'motion/react';
import { Plane, DollarSign, Users, TrendingUp, Clock, MapPin, Sparkles, Package } from 'lucide-react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { EditRouteDialog } from './EditRouteDialog';

interface RouteCardProps {
  route: {
    id: string;
    from: string;
    to: string;
    distance: number;
    aircraftModel: string;
    routeType?: 'passenger' | 'cargo';
    pricing: {
      economy: number;
      premiumEconomy: number;
      business: number;
      firstClass: number;
    };
    demand: {
      economy: number;
      premiumEconomy: number;
      business: number;
      firstClass: number;
    };
    loadFactor?: {
      economy: number;
      premiumEconomy: number;
      business: number;
      firstClass: number;
      overall: number;
    };
    cargo?: {
      capacity: number;
      demand: number;
      pricePerKg: number;
      loadFactor: number;
    };
    classNames?: {
      first: string;
      business: string;
      premiumEconomy: string;
      economy: string;
    };
    assignedAircraft?: Array<{
      id: string;
      registration: string;
      model: string;
      layoutSummary: string;
    }>;
    dailyProfit: number;
    status: 'active' | 'inactive';
    isNewRoute?: boolean; // Создан в этом ходе
  };
  fromAirport: {
    code: string;
    city: string;
    country: string;
    countryCode?: string;
    name: string;
  };
  toAirport: {
    code: string;
    city: string;
    country: string;
    countryCode?: string;
    name: string;
  };
  onViewDetails: () => void;
  onOptimize: () => void;
}

// Реальные URL фотографий городов из Unsplash
const cityImages: Record<string, string> = {
  'Dubai': 'https://images.unsplash.com/photo-1651063820152-d3e7a27b4d2b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkdWJhaSUyMGJ1cmolMjBraGFsaWZhJTIwc2t5bGluZXxlbnwxfHx8fDE3NzEyMTkzMzR8MA&ixlib=rb-4.1.0&q=80&w=1080',
  'Hong Kong': 'https://images.unsplash.com/photo-1593994602882-15796926cd46?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxob25nJTIwa29uZyUyMHZpY3RvcmlhJTIwaGFyYm9yfGVufDF8fHx8MTc3MTI3MjkwOHww&ixlib=rb-4.1.0&q=80&w=1080',
  'New York': 'https://images.unsplash.com/photo-1661323109573-dac64fcd8b4b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxuZXclMjB5b3JrJTIwbWFuaGF0dGFuJTIwc2t5bGluZXxlbnwxfHx8fDE3NzEyMjY5MjV8MA&ixlib=rb-4.1.0&q=80&w=1080',
  'Los Angeles': 'https://images.unsplash.com/photo-1607505154912-59432ff1f615?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsb3MlMjBhbmdlbGVzJTIwZG93bnRvd24lMjBza3lsaW5lfGVufDF8fHx8MTc3MTI3MjkwOXww&ixlib=rb-4.1.0&q=80&w=1080',
  'London': 'https://images.unsplash.com/photo-1672243681582-cebc8c8466e1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsb25kb24lMjBiaWclMjBiZW4lMjBjaXR5c2NhcGV8ZW58MXx8fHwxNzcxMjcyOTA5fDA&ixlib=rb-4.1.0&q=80&w=1080',
  'Paris': 'https://images.unsplash.com/photo-1753146364600-4597b2b03dda?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwYXJpcyUyMGVpZmZlbCUyMHRvd2VyJTIwc2t5bGluZXxlbnwxfHx8fDE3NzEyNzI5MDl8MA&ixlib=rb-4.1.0&q=80&w=1080',
  'Moscow': 'https://images.unsplash.com/photo-1702989000592-dba16c934ec1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb3Njb3clMjBrcmVtbGluJTIwcmVkJTIwc3F1YXJlfGVufDF8fHx8MTc3MTI3MjkxMHww&ixlib=rb-4.1.0&q=80&w=1080',
  'Tokyo': 'https://images.unsplash.com/photo-1583915223588-7d88ebf23414?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0b2t5byUyMHNreWxpbmUlMjBuaWdodxlbnwxfHx8fDE3NzEyMDgxNDR8MA&ixlib=rb-4.1.0&q=80&w=1080',
  'Singapore': 'https://images.unsplash.com/photo-1727880676753-9ba90268d3ce?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzaW5nYXBvcmUlMjBtYXJpbmElMjBiYXklMjBza3lsaW5lfGVufDF8fHx8MTc3MTI3MjkxMHww&ixlib=rb-4.1.0&q=80&w=1080',
  'Chicago': 'https://images.unsplash.com/photo-1665285256267-10c02a362298?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaGljYWdvJTIwZG93bnRvd24lMjBza3lsaW5lfGVufDF8fHx8MTc3MTI3Mjk0NHww&ixlib=rb-4.1.0&q=80&w=1080',
  'Miami': 'https://images.unsplash.com/photo-1653795163974-2282e54207d9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtaWFtaSUyMGJlYWNoJTIwc2t5bGluZXxlbnwxfHx8fDE3NzEyNzI5NDR8MA&ixlib=rb-4.1.0&q=80&w=1080',
  'San Francisco': 'https://images.unsplash.com/photo-1495511167051-13bb07bde85b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzYW4lMjBmcmFuY2lzY28lMjBnb2xkZW4lMjBnYXRlfGVufDF8fHx8MTc3MTI2MTIxM3ww&ixlib=rb-4.1.0&q=80&w=1080',
  'Frankfurt': 'https://images.unsplash.com/photo-1564613655478-0e0ec220b23f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmcmFua2Z1cnQlMjBza3lsaW5lJTIwZmluYW5jaWFsfGVufDF8fHx8MTc3MTI3Mjk0NXww&ixlib=rb-4.1.0&q=80&w=1080',
  'Amsterdam': 'https://images.unsplash.com/photo-1598286612874-30b8a4cade3d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhbXN0ZXJkYW0lMjBjYW5hbHMlMjBjaXR5c2NhcGV8ZW58MXx8fHwxNzcxMjcyOTQ2fDA&ixlib=rb-4.1.0&q=80&w=1080',
  'Sydney': 'https://images.unsplash.com/photo-1523059623039-a9ed027e7fad?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzeWRuZXklMjBvcGVyYSUyMGhvdXNlfGVufDF8fHx8MTc3MTIyNzI2NHww&ixlib=rb-4.1.0&q=80&w=1080',
  'Seoul': 'https://images.unsplash.com/photo-1651836170607-0087a4b324e0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzZW91bCUyMHNreWxpbmUlMjB0b3dlcnxlbnwxfHx8fDE3NzEyNzI5NDZ8MA&ixlib=rb-4.1.0&q=80&w=1080',
  'Bangkok': 'https://images.unsplash.com/photo-1731239027673-1a5c6cd61380?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYW5na29rJTIwdGVtcGxlJTIwc2t5bGluZXxlbnwxfHx8fDE3NzEyNzI5NDd8MA&ixlib=rb-4.1.0&q=80&w=1080',
};

// Получить URL изображения города
const getCityImage = (city: string): string => {
  return cityImages[city] || `https://source.unsplash.com/800x600/?${city}-cityscape-skyline`;
};

export function RouteCard({ route, fromAirport, toAirport, onViewDetails, onOptimize }: RouteCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [currentRoute, setCurrentRoute] = useState(route);

  const handleSaveRoute = (updatedRoute: any) => {
    setCurrentRoute(updatedRoute);
    // Здесь можно добавить callback для обновления родительского состояния
    onOptimize(); // Вызываем существующий callback
  };

  // Рассчитываем общее количество пассажиров и вместимость
  const calculatePassengerStats = () => {
    if (currentRoute.routeType === 'cargo' || !currentRoute.loadFactor) {
      return null;
    }

    // Рассчитываем количество пассажиров на основе спроса и load factor
    const passengers = {
      economy: Math.round(currentRoute.demand.economy * currentRoute.loadFactor.economy / 100),
      premiumEconomy: Math.round(currentRoute.demand.premiumEconomy * currentRoute.loadFactor.premiumEconomy / 100),
      business: Math.round(currentRoute.demand.business * currentRoute.loadFactor.business / 100),
      firstClass: Math.round(currentRoute.demand.firstClass * currentRoute.loadFactor.firstClass / 100),
    };

    const totalPassengers = passengers.economy + passengers.premiumEconomy + passengers.business + passengers.firstClass;
    const totalCapacity = currentRoute.demand.economy + currentRoute.demand.premiumEconomy + currentRoute.demand.business + currentRoute.demand.firstClass;

    return {
      totalPassengers,
      totalCapacity,
      loadFactor: currentRoute.loadFactor.overall,
    };
  };

  const passengerStats = calculatePassengerStats();
  const classLabels = {
    first: currentRoute.classNames?.first || 'First Class',
    business: currentRoute.classNames?.business || 'Business Class',
    premiumEconomy: currentRoute.classNames?.premiumEconomy || 'Premium Economy',
    economy: currentRoute.classNames?.economy || 'Economy',
  };

  return (
    <>
      <EditRouteDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        route={currentRoute}
        fromAirport={fromAirport}
        toAirport={toAirport}
        onSave={handleSaveRoute}
      />
      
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
            background: 'linear-gradient(90deg, #06b6d4, #8b5cf6, #ec4899, #06b6d4)',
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
        <div className="relative h-full overflow-hidden rounded-2xl bg-[#0f1420] border-2 border-transparent transition-all duration-500 group-hover:shadow-2xl group-hover:shadow-cyan-500/20 group-hover:-translate-y-1">
          {/* Анимированный градиентный border */}
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-sm" />
          <div className="absolute inset-[2px] rounded-2xl bg-[#0f1420]" />

          {/* Shimmer Effect - переливающаяся полоса света */}
          <motion.div
            className="absolute inset-0 z-30 pointer-events-none"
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
          <div className="relative h-full flex flex-col">
            {/* Split Image Section с градиентным переходом */}
            <div className="relative h-48 overflow-hidden">
              {/* Left Image (Origin City) - расширенная с перекрытием */}
              <div className="absolute left-0 top-0 w-[70%] h-full overflow-hidden">
                <ImageWithFallback
                  src={getCityImage(fromAirport.city)}
                  alt={fromAirport.city}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  style={{
                    maskImage: 'linear-gradient(to right, black 30%, rgba(0,0,0,0.5) 60%, transparent 100%)',
                    WebkitMaskImage: 'linear-gradient(to right, black 30%, rgba(0,0,0,0.5) 60%, transparent 100%)',
                  }}
                />
              </div>

              {/* Right Image (Destination City) - расширенная с перекрытием */}
              <div className="absolute right-0 top-0 w-[70%] h-full overflow-hidden">
                <ImageWithFallback
                  src={getCityImage(toAirport.city)}
                  alt={toAirport.city}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  style={{
                    maskImage: 'linear-gradient(to left, black 30%, rgba(0,0,0,0.5) 60%, transparent 100%)',
                    WebkitMaskImage: 'linear-gradient(to left, black 30%, rgba(0,0,0,0.5) 60%, transparent 100%)',
                  }}
                />
              </div>

              {/* Дополнительный мягкий градиент для полного слияния */}
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 via-purple-500/20 to-purple-500/5 pointer-events-none" />

              {/* Затемнение снизу для читаемости текста */}
              <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-[#0f1420] to-transparent z-10" />

              {/* NEW ROUTE Badge - только для новых маршрутов */}
              {currentRoute.isNewRoute && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="absolute top-4 right-4 z-20"
                >
                  <div className="relative">
                    {/* Светящийся фон */}
                    <motion.div 
                      className="absolute inset-0 bg-gradient-to-r from-cyan-400/40 to-purple-400/40 blur-md rounded-lg"
                      animate={{
                        opacity: [0.4, 0.6, 0.4],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                    />
                    
                    {/* Основной badge */}
                    <div className="relative flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-cyan-500/20 via-purple-500/20 to-cyan-500/20 rounded-lg border border-cyan-400/30 shadow-lg backdrop-blur-sm">
                      <motion.div
                        animate={{
                          rotate: 360,
                        }}
                        transition={{
                          duration: 3,
                          repeat: Infinity,
                          ease: 'linear',
                        }}
                      >
                        <Sparkles className="w-4 h-4 text-cyan-400" />
                      </motion.div>
                      <span className="text-xs font-bold text-cyan-300 tracking-wide uppercase">
                        New Route
                      </span>
                    </div>
                  </div>

                  {/* Поясняющий текст под badge */}
                  <div className="mt-1 text-center">
                    <p className="text-[10px] text-cyan-400/80 bg-black/40 backdrop-blur-sm px-2 py-0.5 rounded">
                      Awaiting calculation
                    </p>
                  </div>
                </motion.div>
              )}

              {/* Информация о городе отправления - НА ПЕРЕДНЕМ ПЛАНЕ */}
              <div className="absolute bottom-4 left-4 z-20">
                <div className="flex items-center gap-2 mb-1">
                  <MapPin className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs text-cyan-300 font-medium">FROM</span>
                </div>
                <h3 className="text-xl font-bold text-white">{fromAirport.city}</h3>
                <p className="text-sm text-gray-300">{fromAirport.code}</p>
              </div>

              {/* Информация о городе назначния - НА ПЕРЕДНЕМ ПЛАНЕ */}
              <div className="absolute bottom-4 right-4 text-right z-20">
                <div className="flex items-center justify-end gap-2 mb-1">
                  <span className="text-xs text-purple-300 font-medium">TO</span>
                  <MapPin className="w-4 h-4 text-purple-400" />
                </div>
                <h3 className="text-xl font-bold text-white">{toAirport.city}</h3>
                <p className="text-sm text-gray-300">{toAirport.code}</p>
              </div>
            </div>

            {/* Нижняя часть: Статистика и информация */}
            <div className="p-6 space-y-4">
              {/* Статистика в строку */}
              <div className="grid grid-cols-4 gap-4">
                {/* Расстояние */}
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 rounded-xl p-3 border border-cyan-500/20"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <TrendingUp className="w-4 h-4 text-cyan-400" />
                    <span className="text-xs text-cyan-300">Distance</span>
                  </div>
                  <p className="text-lg font-bold text-white">{currentRoute.distance.toLocaleString()}</p>
                  <p className="text-xs text-gray-400">km</p>
                </motion.div>

                {/* Цена билета */}
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 rounded-xl p-3 border border-green-500/20"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <DollarSign className="w-4 h-4 text-green-400" />
                    <span className="text-xs text-green-300">Ticket</span>
                  </div>
                  <p className="text-lg font-bold text-white">${currentRoute.pricing.economy}</p>
                  <p className="text-xs text-gray-400">per seat</p>
                </motion.div>

                {/* Спрос */}
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-xl p-3 border border-purple-500/20"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Users className="w-4 h-4 text-purple-400" />
                    <span className="text-xs text-purple-300">Demand</span>
                  </div>
                  <p className="text-lg font-bold text-white">{currentRoute.demand.economy}</p>
                  <p className="text-xs text-gray-400">daily</p>
                </motion.div>

                {/* Прибыль */}
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 rounded-xl p-3 border border-yellow-500/20"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <DollarSign className="w-4 h-4 text-yellow-400" />
                    <span className="text-xs text-yellow-300">Profit</span>
                  </div>
                  <p className="text-lg font-bold text-green-400">+${currentRoute.dailyProfit.toLocaleString()}</p>
                  <p className="text-xs text-gray-400">daily</p>
                </motion.div>
              </div>

              {/* Информация о самолете и статусе */}
              <div className="flex items-center justify-between pt-4 border-t border-[#1a1f2e]">
                <div className="flex items-center gap-3">
                  <div className="bg-cyan-500/10 p-2 rounded-lg border border-cyan-500/20">
                    <Plane className="w-5 h-5 text-cyan-400" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Assigned Aircraft</p>
                    <p className="text-sm font-medium text-white">{currentRoute.aircraftModel}</p>
                    {currentRoute.assignedAircraft && currentRoute.assignedAircraft.length > 0 && (
                      <div className="mt-1 space-y-0.5">
                        {currentRoute.assignedAircraft.slice(0, 2).map((aircraft) => (
                          <p key={aircraft.id} className="text-[11px] text-gray-400">
                            {aircraft.registration} • {aircraft.layoutSummary}
                          </p>
                        ))}
                        {currentRoute.assignedAircraft.length > 2 && (
                          <p className="text-[11px] text-gray-500">+{currentRoute.assignedAircraft.length - 2} more aircraft</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Badge 
                    className={`${
                      currentRoute.status === 'active' 
                        ? 'bg-green-500/20 text-green-400 border-green-500/50' 
                        : 'bg-gray-500/20 text-gray-400 border-gray-500/50'
                    }`}
                  >
                    {currentRoute.status}
                  </Badge>
                </div>
              </div>

              {/* Load Factor Visualization */}
              {currentRoute.routeType === 'cargo' && currentRoute.cargo ? (
                // Cargo Load Factor with Enhanced Stats
                <>
                  {/* Cargo Summary Stats */}
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="p-4 bg-gradient-to-br from-orange-500/10 via-amber-500/10 to-yellow-500/10 rounded-xl border border-orange-500/30 shadow-lg"
                  >
                    <div className="flex items-center justify-between">
                      {/* Total Cargo */}
                      <div className="flex items-center gap-3">
                        <div className="bg-orange-500/20 p-2.5 rounded-lg border border-orange-500/30">
                          <Package className="w-5 h-5 text-orange-400" />
                        </div>
                        <div>
                          <p className="text-xs text-orange-300/70 mb-0.5">Cargo / Flight</p>
                          <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-bold text-white">
                              {(currentRoute.cargo.capacity * currentRoute.cargo.loadFactor / 100 / 1000).toFixed(1)}
                            </span>
                            <span className="text-sm text-gray-400">/ {(currentRoute.cargo.capacity / 1000).toFixed(1)} tons</span>
                          </div>
                        </div>
                      </div>

                      {/* Load Factor Badge */}
                      <div className="flex flex-col items-end gap-1">
                        <span className="text-xs text-orange-300/70">Load Factor</span>
                        <motion.div
                          initial={{ scale: 0.9 }}
                          animate={{ scale: 1 }}
                          transition={{ duration: 0.5, delay: 0.2 }}
                          className={`px-4 py-2 rounded-lg font-bold text-xl border-2 ${
                            currentRoute.cargo.loadFactor >= 80 
                              ? 'bg-green-500/20 text-green-400 border-green-500/50' 
                              : currentRoute.cargo.loadFactor >= 60 
                              ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50' 
                              : 'bg-red-500/20 text-red-400 border-red-500/50'
                          }`}
                        >
                          {currentRoute.cargo.loadFactor}%
                        </motion.div>
                      </div>
                    </div>

                    {/* Overall Progress Bar */}
                    <div className="mt-3">
                      <div className="relative h-2.5 bg-gray-800 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${currentRoute.cargo.loadFactor}%` }}
                          transition={{ duration: 1, delay: 0.3 }}
                          className={`h-full rounded-full ${
                            currentRoute.cargo.loadFactor >= 80 
                              ? 'bg-gradient-to-r from-green-500 via-emerald-500 to-green-500' 
                              : currentRoute.cargo.loadFactor >= 60 
                              ? 'bg-gradient-to-r from-yellow-500 via-orange-500 to-yellow-500' 
                              : 'bg-gradient-to-r from-red-500 via-orange-500 to-red-500'
                          }`}
                        />
                        {/* Светящийся эффект на прогресс-баре */}
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                          animate={{
                            x: ['-100%', '200%'],
                          }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: 'linear',
                          }}
                        />
                      </div>
                    </div>
                  </motion.div>
                </>
              ) : passengerStats ? (
                // Passenger Load Factor with Summary
                <>
                  {/* Passenger Summary Stats - Компактная сводка */}
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="p-4 bg-gradient-to-br from-indigo-500/10 via-blue-500/10 to-cyan-500/10 rounded-xl border border-blue-500/30 shadow-lg"
                  >
                    <div className="flex items-center justify-between">
                      {/* Total Passengers */}
                      <div className="flex items-center gap-3">
                        <div className="bg-blue-500/20 p-2.5 rounded-lg border border-blue-500/30">
                          <Users className="w-5 h-5 text-blue-400" />
                        </div>
                        <div>
                          <p className="text-xs text-blue-300/70 mb-0.5">Passengers / Flight</p>
                          <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-bold text-white">{passengerStats.totalPassengers}</span>
                            <span className="text-sm text-gray-400">/ {passengerStats.totalCapacity}</span>
                          </div>
                        </div>
                      </div>

                      {/* Load Factor Badge */}
                      <div className="flex flex-col items-end gap-1">
                        <span className="text-xs text-blue-300/70">Load Factor</span>
                        <motion.div
                          initial={{ scale: 0.9 }}
                          animate={{ scale: 1 }}
                          transition={{ duration: 0.5, delay: 0.2 }}
                          className={`px-4 py-2 rounded-lg font-bold text-xl border-2 ${
                            passengerStats.loadFactor >= 80 
                              ? 'bg-green-500/20 text-green-400 border-green-500/50' 
                              : passengerStats.loadFactor >= 60 
                              ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50' 
                              : 'bg-red-500/20 text-red-400 border-red-500/50'
                          }`}
                        >
                          {passengerStats.loadFactor}%
                        </motion.div>
                      </div>
                    </div>

                    {/* Overall Progress Bar */}
                    <div className="mt-3">
                      <div className="relative h-2.5 bg-gray-800 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${passengerStats.loadFactor}%` }}
                          transition={{ duration: 1, delay: 0.3 }}
                          className={`h-full rounded-full ${
                            passengerStats.loadFactor >= 80 
                              ? 'bg-gradient-to-r from-green-500 via-emerald-500 to-green-500' 
                              : passengerStats.loadFactor >= 60 
                              ? 'bg-gradient-to-r from-yellow-500 via-orange-500 to-yellow-500' 
                              : 'bg-gradient-to-r from-red-500 via-orange-500 to-red-500'
                          }`}
                        />
                        {/* Светящийся эффект на прогресс-баре */}
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                          animate={{
                            x: ['-100%', '200%'],
                          }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: 'linear',
                          }}
                        />
                      </div>
                    </div>
                  </motion.div>

                  {/* Detailed Load Factor by Class */}
                  {currentRoute.loadFactor && (
                    <div className="space-y-2 p-4 bg-blue-500/5 rounded-lg border border-blue-500/20">
                      <div className="flex items-center gap-2 mb-3">
                        <Users className="w-4 h-4 text-blue-400" />
                        <span className="text-sm font-semibold text-blue-300">Load Factor by Class</span>
                      </div>
                      
                      {/* Class Load Factors */}
                      <div className="space-y-2">
                        {/* First Class */}
                        {currentRoute.demand.firstClass > 0 && (
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-yellow-300">{classLabels.first}</span>
                              <span className="font-semibold text-yellow-400">{currentRoute.loadFactor.firstClass}%</span>
                            </div>
                            <div className="relative h-2 bg-gray-800 rounded-full overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${currentRoute.loadFactor.firstClass}%` }}
                                transition={{ duration: 0.8, delay: 0.1 }}
                                className={`h-full rounded-full ${
                                  currentRoute.loadFactor.firstClass >= 70 ? 'bg-gradient-to-r from-green-500 to-emerald-500' :
                                  currentRoute.loadFactor.firstClass >= 50 ? 'bg-gradient-to-r from-yellow-500 to-orange-500' :
                                  'bg-gradient-to-r from-red-500 to-orange-500'
                                }`}
                              />
                            </div>
                          </div>
                        )}
                        
                        {/* Business Class */}
                        {currentRoute.demand.business > 0 && (
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-cyan-300">{classLabels.business}</span>
                              <span className="font-semibold text-cyan-400">{currentRoute.loadFactor.business}%</span>
                            </div>
                            <div className="relative h-2 bg-gray-800 rounded-full overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${currentRoute.loadFactor.business}%` }}
                                transition={{ duration: 0.8, delay: 0.2 }}
                                className={`h-full rounded-full ${
                                  currentRoute.loadFactor.business >= 70 ? 'bg-gradient-to-r from-green-500 to-emerald-500' :
                                  currentRoute.loadFactor.business >= 50 ? 'bg-gradient-to-r from-yellow-500 to-orange-500' :
                                  'bg-gradient-to-r from-red-500 to-orange-500'
                                }`}
                              />
                            </div>
                          </div>
                        )}
                        
                        {/* Premium Economy */}
                        {currentRoute.demand.premiumEconomy > 0 && (
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-purple-300">{classLabels.premiumEconomy}</span>
                              <span className="font-semibold text-purple-400">{currentRoute.loadFactor.premiumEconomy}%</span>
                            </div>
                            <div className="relative h-2 bg-gray-800 rounded-full overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${currentRoute.loadFactor.premiumEconomy}%` }}
                                transition={{ duration: 0.8, delay: 0.3 }}
                                className={`h-full rounded-full ${
                                  currentRoute.loadFactor.premiumEconomy >= 70 ? 'bg-gradient-to-r from-green-500 to-emerald-500' :
                                  currentRoute.loadFactor.premiumEconomy >= 50 ? 'bg-gradient-to-r from-yellow-500 to-orange-500' :
                                  'bg-gradient-to-r from-red-500 to-orange-500'
                                }`}
                              />
                            </div>
                          </div>
                        )}
                        
                        {/* Economy */}
                        {currentRoute.demand.economy > 0 && (
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-blue-300">{classLabels.economy}</span>
                              <span className="font-semibold text-blue-400">{currentRoute.loadFactor.economy}%</span>
                            </div>
                            <div className="relative h-2 bg-gray-800 rounded-full overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${currentRoute.loadFactor.economy}%` }}
                                transition={{ duration: 0.8, delay: 0.4 }}
                                className={`h-full rounded-full ${
                                  currentRoute.loadFactor.economy >= 70 ? 'bg-gradient-to-r from-green-500 to-emerald-500' :
                                  currentRoute.loadFactor.economy >= 50 ? 'bg-gradient-to-r from-yellow-500 to-orange-500' :
                                  'bg-gradient-to-r from-red-500 to-orange-500'
                                }`}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </>
              ) : null}

              {/* Кнопки действий */}
              <div className="flex gap-2 pt-2">
                <Button
                  variant="outline"
                  className="flex-1 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/20 hover:border-cyan-500/50"
                  onClick={onViewDetails}
                >
                  View Details
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-purple-500/30 text-purple-300 hover:bg-purple-500/20 hover:border-purple-500/50"
                  onClick={() => setIsEditDialogOpen(true)}
                >
                  Edit Route
                </Button>
              </div>
            </div>

            {/* Анимированный уголок - декоративный элемент */}
            <motion.div
              className="absolute top-0 right-0 w-32 h-32 opacity-0 group-hover:opacity-20"
              style={{
                background: 'radial-gradient(circle at top right, #06b6d4, transparent)',
              }}
              animate={isHovered ? {
                scale: [1, 1.2, 1],
                opacity: [0.2, 0.3, 0.2],
              } : {}}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          </div>
        </div>
      </motion.div>
    </>
  );
}