import { motion } from 'motion/react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Calendar, MapPin, TrendingUp, Clock, Sparkles } from 'lucide-react';
import { getActiveEventsForDate, getUpcomingEvents } from '../data/historicalEvents';
import { useLanguage } from '../contexts/LanguageContext';

interface HistoricalEventsPanelProps {
  gameDate: { day: number; month: number; year: number };
}

export function HistoricalEventsPanel({ gameDate }: HistoricalEventsPanelProps) {
  const { language } = useLanguage();
  
  const activeEvents = getActiveEventsForDate(gameDate);
  const upcomingEvents = getUpcomingEvents(gameDate, 30); // След 30 дней

  const categoryColors: Record<string, string> = {
    sports: '#3b82f6',
    culture: '#a855f7',
    festival: '#f59e0b',
    business: '#10b981',
    religious: '#ec4899',
  };

  const categoryLabels = {
    en: {
      sports: 'Sports',
      culture: 'Culture',
      festival: 'Festival',
      business: 'Business',
      religious: 'Religious',
    },
    ru: {
      sports: 'Спорт',
      culture: 'Культура',
      festival: 'Фестиваль',
      business: 'Бизнес',
      religious: 'Религия',
    },
  };

  if (activeEvents.length === 0 && upcomingEvents.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {/* Активные события */}
      {activeEvents.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <h3 className="text-lg font-bold text-white">
              {language === 'ru' ? 'Активные события' : 'Active Events'}
            </h3>
            <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/30">
              {activeEvents.length}
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeEvents.map(({ template, occurrence, daysRemaining }, index) => (
              <motion.div
                key={`${template.id}-${occurrence.year}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="relative overflow-hidden bg-gradient-to-br from-[#1a1f2e] to-[#0f1420] border-[#2a2f3e] hover:border-amber-500/50 transition-all group">
                  {/* Градиентный акцент */}
                  <div
                    className="absolute top-0 left-0 right-0 h-1"
                    style={{
                      background: `linear-gradient(90deg, ${categoryColors[template.category]}, ${categoryColors[template.category]}88)`,
                    }}
                  />

                  <div className="p-4">
                    {/* Заголовок */}
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 flex items-center justify-center flex-shrink-0 text-3xl group-hover:scale-110 transition-transform">
                        {template.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-white text-sm mb-1 line-clamp-2">
                          {template.name}
                        </h4>
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge
                            className="text-xs px-2 py-0.5"
                            style={{
                              backgroundColor: `${categoryColors[template.category]}20`,
                              color: categoryColors[template.category],
                              borderColor: `${categoryColors[template.category]}40`,
                            }}
                          >
                            {categoryLabels[language][template.category]}
                          </Badge>
                          <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/30 text-xs px-2 py-0.5">
                            <Clock className="w-3 h-3 mr-1" />
                            {daysRemaining}d
                          </Badge>
                        </div>
                      </div>
                    </div>

                    {/* Локация */}
                    <div className="flex items-center gap-2 mb-3 text-sm">
                      <MapPin className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                      <span className="text-gray-300 truncate">
                        {occurrence.city} ({occurrence.airportCode})
                      </span>
                      <span className="text-gray-500">{occurrence.country}</span>
                    </div>

                    {/* Влияние */}
                    <div className="flex items-center gap-2 text-sm">
                      <TrendingUp className="w-4 h-4 text-green-400" />
                      <span className="text-gray-400">
                        {language === 'ru' ? 'Спрос:' : 'Demand:'}{' '}
                        <span className="text-green-400 font-bold">
                          +{Math.round((template.baseDemandMultiplier - 1) * 100)}%
                        </span>
                      </span>
                    </div>

                    {/* Детали (если есть) */}
                    {occurrence.details && (
                      <div className="mt-2 pt-2 border-t border-[#2a2f3e]">
                        <p className="text-xs text-gray-500">{occurrence.details}</p>
                      </div>
                    )}
                  </div>

                  {/* Пульсирующий индикатор */}
                  <div className="absolute top-3 right-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Предстоящие события */}
      {upcomingEvents.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center">
              <Calendar className="w-4 h-4 text-white" />
            </div>
            <h3 className="text-lg font-bold text-white">
              {language === 'ru' ? 'Скоро' : 'Coming Soon'}
            </h3>
            <Badge className="bg-cyan-500/20 text-cyan-300 border-cyan-500/30">
              {upcomingEvents.length}
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {upcomingEvents.slice(0, 4).map(({ template, occurrence, daysUntil }, index) => (
              <motion.div
                key={`${template.id}-upcoming-${occurrence.year}`}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="bg-[#1a1f2e]/50 border-[#2a2f3e] hover:border-cyan-500/50 transition-all p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">{template.icon}</span>
                    <div className="flex-1 min-w-0">
                      <h5 className="text-xs font-bold text-white truncate">{template.name}</h5>
                      <p className="text-xs text-gray-400 truncate">
                        {occurrence.city} ({occurrence.airportCode})
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <Badge className="bg-cyan-500/20 text-cyan-300 border-cyan-500/30 text-xs">
                      {language === 'ru' ? 'Через' : 'In'} {daysUntil}d
                    </Badge>
                    <span className="text-xs text-gray-500">
                      {occurrence.year}
                    </span>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
