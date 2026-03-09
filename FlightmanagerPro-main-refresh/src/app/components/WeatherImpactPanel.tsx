import { motion, AnimatePresence } from 'motion/react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { AlertTriangle, XCircle, Clock, DollarSign, Plane, CloudRain, TrendingDown } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { FlightStatus, WeatherImpactReport, formatCurrency, formatDelay, flightStatusColors } from '../utils/weatherImpactSystem';
import { useState } from 'react';

interface WeatherImpactPanelProps {
  impactReport: WeatherImpactReport;
}

export function WeatherImpactPanel({ impactReport }: WeatherImpactPanelProps) {
  const { language } = useLanguage();
  const [showAllFlights, setShowAllFlights] = useState(false);

  const problemFlights = impactReport.flightStatuses.filter(
    f => f.status === 'delayed' || f.status === 'cancelled'
  );

  const displayFlights = showAllFlights ? problemFlights : problemFlights.slice(0, 5);

  const labels = {
    title: {
      en: 'Weather Impact on Flights',
      ru: 'Влияние погоды на рейсы',
    },
    cancelled: {
      en: 'cancelled',
      ru: 'отменено',
    },
    delayed: {
      en: 'delayed',
      ru: 'задержано',
    },
    financialLosses: {
      en: 'Financial Losses',
      ru: 'Финансовые потери',
    },
    cause: {
      en: 'Cause',
      ru: 'Причина',
    },
    weatherConditions: {
      en: 'Weather Conditions',
      ru: 'Погодные условия',
    },
    showAll: {
      en: 'Show All',
      ru: 'Показать всё',
    },
    showLess: {
      en: 'Show Less',
      ru: 'Скрыть',
    },
    more: {
      en: 'more',
      ru: 'ещё',
    },
  };

  if (impactReport.totalDelays === 0 && impactReport.totalCancellations === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {/* Заголовок и статистика */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4 text-white" />
            </div>
            <h3 className="text-lg font-bold text-white">
              {labels.title[language]}
            </h3>
          </div>
          <div className="flex items-center gap-3">
            {impactReport.totalCancellations > 0 && (
              <Badge className="bg-red-500/20 text-red-300 border-red-500/30">
                <XCircle className="w-3 h-3 mr-1" />
                {impactReport.totalCancellations} {labels.cancelled[language]}
              </Badge>
            )}
            {impactReport.totalDelays > 0 && (
              <Badge className="bg-yellow-500/20 text-yellow-300 border-yellow-500/30">
                <Clock className="w-3 h-3 mr-1" />
                {impactReport.totalDelays} {labels.delayed[language]}
              </Badge>
            )}
          </div>
        </div>

        {/* Финансовые потери */}
        {impactReport.totalFinancialLoss > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="bg-gradient-to-br from-red-500/10 to-orange-500/10 border-red-500/30 p-4 mb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center">
                    <TrendingDown className="w-6 h-6 text-red-400" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-400 mb-1">
                      {labels.financialLosses[language]}
                    </p>
                    <p className="text-2xl font-bold text-red-400">
                      {formatCurrency(impactReport.totalFinancialLoss)}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500 mb-1">
                    {labels.cause[language]}
                  </p>
                  <p className="text-sm text-gray-300">
                    {labels.weatherConditions[language]}
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </div>

      {/* Список проблемных рейсов */}
      <div className="space-y-2">
        <AnimatePresence mode="popLayout">
          {displayFlights.map((flight, index) => (
            <motion.div
              key={flight.flightId}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ delay: index * 0.05 }}
            >
              <FlightStatusCard flight={flight} />
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Кнопка "Показать всё" */}
        {problemFlights.length > 5 && (
          <button
            onClick={() => setShowAllFlights(!showAllFlights)}
            className="w-full py-2 text-sm text-cyan-400 hover:text-cyan-300 transition-colors"
          >
            {showAllFlights 
              ? labels.showLess[language]
              : `${labels.showAll[language]} (${problemFlights.length - 5} ${labels.more[language]})`
            }
          </button>
        )}
      </div>

      {/* Аэропорты с опасной погодой */}
      {impactReport.severeWeatherAirports.length > 0 && (
        <SevereWeatherAlert airports={impactReport.severeWeatherAirports} />
      )}
    </div>
  );
}

function FlightStatusCard({ flight }: { flight: FlightStatus }) {
  const { language } = useLanguage();
  const colors = flightStatusColors[flight.status];

  const statusLabels = {
    en: { scheduled: 'Scheduled', operating: 'Operating', delayed: 'Delayed', cancelled: 'Cancelled' },
    ru: { scheduled: 'По расписанию', operating: 'Выполняется', delayed: 'Задержан', cancelled: 'Отменён' },
  };

  return (
    <Card className={`${colors.bg} ${colors.border} border p-4`}>
      <div className="flex items-start justify-between gap-4">
        {/* Маршрут */}
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-white">{flight.origin}</span>
              <Plane className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-bold text-white">{flight.destination}</span>
            </div>
            <Badge className={colors.badge}>
              {statusLabels[language][flight.status]}
            </Badge>
          </div>

          {/* Причина */}
          {flight.reason && (
            <p className="text-xs text-gray-400 mb-2">{flight.reason}</p>
          )}

          {/* Погодные условия */}
          <div className="flex items-center gap-4 flex-wrap">
            {flight.weatherOrigin && (
              <div className="flex items-center gap-2">
                <span className="text-lg">{flight.weatherOrigin.icon}</span>
                <div>
                  <p className="text-xs text-gray-500">{flight.origin}</p>
                  <p className="text-xs text-gray-300">
                    {language === 'ru' ? flight.weatherOrigin.nameRu : flight.weatherOrigin.name}
                  </p>
                </div>
              </div>
            )}
            {flight.weatherDestination && (
              <div className="flex items-center gap-2">
                <span className="text-lg">{flight.weatherDestination.icon}</span>
                <div>
                  <p className="text-xs text-gray-500">{flight.destination}</p>
                  <p className="text-xs text-gray-300">
                    {language === 'ru' ? flight.weatherDestination.nameRu : flight.weatherDestination.name}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Задержка и потери */}
        <div className="text-right">
          {flight.delayMinutes && (
            <div className="mb-2">
              <p className="text-xs text-gray-500">
                {language === 'ru' ? 'Задержка' : 'Delay'}
              </p>
              <p className={`text-sm font-bold ${colors.text}`}>
                +{formatDelay(flight.delayMinutes)}
              </p>
            </div>
          )}
          {flight.estimatedLoss && flight.estimatedLoss > 0 && (
            <div>
              <p className="text-xs text-gray-500">
                {language === 'ru' ? 'Потери' : 'Loss'}
              </p>
              <p className="text-sm font-bold text-red-400">
                {formatCurrency(flight.estimatedLoss)}
              </p>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

function SevereWeatherAlert({ 
  airports 
}: { 
  airports: Array<{ code: string; weather: any }> 
}) {
  const { language } = useLanguage();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      <Card className="bg-gradient-to-br from-purple-500/10 to-red-500/10 border-purple-500/30 p-4">
        <div className="flex items-center gap-2 mb-3">
          <CloudRain className="w-5 h-5 text-purple-400" />
          <h4 className="font-bold text-purple-300">
            {language === 'ru' ? 'Критические погодные условия' : 'Critical Weather Conditions'}
          </h4>
          <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30 ml-auto">
            {airports.length}
          </Badge>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {airports.map(({ code, weather }) => (
            <div
              key={code}
              className="flex items-center justify-between p-3 bg-[#1a1f2e]/50 rounded-lg border border-purple-500/20"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{weather.icon}</span>
                <div>
                  <div className="text-sm font-bold text-white">{code}</div>
                  <div className="text-xs text-gray-400">
                    {language === 'ru' ? weather.nameRu : weather.name}
                  </div>
                </div>
              </div>
              <Badge className="bg-red-500/20 text-red-300 border-red-500/30 text-xs">
                {weather.severity.toUpperCase()}
              </Badge>
            </div>
          ))}
        </div>
      </Card>
    </motion.div>
  );
}