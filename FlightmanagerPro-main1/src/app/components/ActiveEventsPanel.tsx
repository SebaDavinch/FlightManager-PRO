import { motion, AnimatePresence } from 'motion/react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Calendar, TrendingUp, MapPin, Sparkles } from 'lucide-react';
import { GameEvent } from '../data/gameEvents';
import { useLanguage } from '../contexts/LanguageContext';

interface ActiveEventsPanelProps {
  events: GameEvent[];
}

export function ActiveEventsPanel({ events }: ActiveEventsPanelProps) {
  const { language } = useLanguage();

  if (events.length === 0) {
    return null;
  }

  const getEventTypeColor = (type: string) => {
    switch (type) {
      case 'sports':
        return 'from-blue-500 to-cyan-500';
      case 'cultural':
        return 'from-purple-500 to-pink-500';
      case 'business':
        return 'from-gray-500 to-slate-600';
      case 'festival':
        return 'from-orange-500 to-red-500';
      case 'seasonal':
        return 'from-green-500 to-emerald-500';
      case 'religious':
        return 'from-teal-500 to-cyan-600';
      default:
        return 'from-gray-500 to-gray-600';
    }
  };

  const getEventTypeName = (type: string) => {
    const types: Record<string, { en: string; ru: string }> = {
      sports: { en: 'Sports', ru: 'Спорт' },
      cultural: { en: 'Cultural', ru: 'Кул��тура' },
      business: { en: 'Business', ru: 'Бизнес' },
      festival: { en: 'Festival', ru: 'Фестиваль' },
      seasonal: { en: 'Seasonal', ru: 'Сезонное' },
      religious: { en: 'Religious', ru: 'Религиозное' },
    };
    return language === 'ru' ? types[type]?.ru : types[type]?.en;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/30">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">
            {language === 'ru' ? 'Активные события' : 'Active Events'}
          </h2>
          <p className="text-sm text-gray-400">
            {language === 'ru' 
              ? 'События влияют на спрос и цены на билеты' 
              : 'Events affect demand and ticket prices'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence mode="popLayout">
          {events.map((event, index) => (
            <motion.div
              key={event.id}
              layout
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -20 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
            >
              <Card className="group relative bg-gradient-to-br from-[#0a0d14] via-[#0f1420] to-[#0a0d14] border-[#1a1f2e] overflow-hidden hover:border-amber-500/40 transition-all duration-300">
                {/* Gradient background */}
                <div 
                  className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${getEventTypeColor(event.type)}`}
                />
                
                {/* Glow effect */}
                <div 
                  className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-300"
                  style={{ backgroundColor: event.color }}
                />

                <div className="relative p-5">
                  {/* Header with icon */}
                  <div className="flex items-start gap-3 mb-3">
                    <div 
                      className={`w-12 h-12 rounded-xl bg-gradient-to-br ${getEventTypeColor(event.type)} flex items-center justify-center text-2xl shadow-lg shrink-0`}
                    >
                      {event.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-bold text-white mb-1 truncate">
                        {language === 'ru' ? event.nameRu : event.name}
                      </h3>
                      <Badge className={`bg-gradient-to-r ${getEventTypeColor(event.type)} text-white border-0 text-xs`}>
                        {getEventTypeName(event.type)}
                      </Badge>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-sm text-gray-400 mb-4 line-clamp-2">
                    {language === 'ru' ? event.descriptionRu : event.description}
                  </p>

                  {/* Location */}
                  <div className="flex items-center gap-2 mb-3 p-2 rounded-lg bg-[#141927]/50 border border-[#1a1f2e]">
                    <MapPin className="w-4 h-4 text-cyan-400 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-gray-500">
                        {language === 'ru' ? 'Локация' : 'Location'}
                      </p>
                      <p className="text-sm font-semibold text-white truncate">
                        {event.cityName}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">
                        {language === 'ru' ? 'Аэропорты' : 'Airports'}
                      </p>
                      <p className="text-sm font-mono font-bold text-cyan-400">
                        {event.airportCodes.slice(0, 2).join(', ')}
                        {event.airportCodes.length > 2 && ` +${event.airportCodes.length - 2}`}
                      </p>
                    </div>
                  </div>

                  {/* Impact */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2 rounded-lg bg-gradient-to-br from-emerald-500/10 to-green-500/10 border border-emerald-500/20">
                      <div className="flex items-center gap-1 mb-1">
                        <TrendingUp className="w-3 h-3 text-emerald-400" />
                        <span className="text-xs text-emerald-300">
                          {language === 'ru' ? 'Спрос' : 'Demand'}
                        </span>
                      </div>
                      <p className="text-lg font-bold text-white">
                        +{Math.round((event.demandMultiplier - 1) * 100)}%
                      </p>
                    </div>

                    <div className="p-2 rounded-lg bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/20">
                      <div className="flex items-center gap-1 mb-1">
                        <Calendar className="w-3 h-3 text-amber-400" />
                        <span className="text-xs text-amber-300">
                          {language === 'ru' ? 'Цены' : 'Prices'}
                        </span>
                      </div>
                      <p className="text-lg font-bold text-white">
                        +{Math.round((event.priceMultiplier - 1) * 100)}%
                      </p>
                    </div>
                  </div>

                  {/* Date */}
                  <div className="mt-3 pt-3 border-t border-[#1a1f2e]">
                    <p className="text-xs text-gray-500 text-center">
                      {event.startDay}.{event.startMonth} - {event.endDay}.{event.endMonth}
                    </p>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}