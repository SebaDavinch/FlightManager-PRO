import { motion } from 'motion/react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { CloudRain, AlertTriangle, Wind, Thermometer, TrendingUp, TrendingDown, XCircle, Clock } from 'lucide-react';
import { getWeatherForAirport, calculateWeatherImpact } from '../data/weatherSystem';
import { useLanguage } from '../contexts/LanguageContext';

interface WeatherPanelProps {
  airportCode: string;
  month: number;
  showImpact?: boolean;
}

export function WeatherPanel({ airportCode, month, showImpact = true }: WeatherPanelProps) {
  const { language } = useLanguage();
  const weather = getWeatherForAirport(airportCode, month);
  const impact = calculateWeatherImpact(weather);

  const severityColors = {
    normal: {
      border: 'border-green-500/30',
      bg: 'bg-green-500/10',
      text: 'text-green-400',
      badge: 'bg-green-500/20 text-green-300 border-green-500/30',
    },
    minor: {
      border: 'border-yellow-500/30',
      bg: 'bg-yellow-500/10',
      text: 'text-yellow-400',
      badge: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
    },
    moderate: {
      border: 'border-orange-500/30',
      bg: 'bg-orange-500/10',
      text: 'text-orange-400',
      badge: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
    },
    severe: {
      border: 'border-red-500/30',
      bg: 'bg-red-500/10',
      text: 'text-red-400',
      badge: 'bg-red-500/20 text-red-300 border-red-500/30',
    },
    extreme: {
      border: 'border-purple-500/30',
      bg: 'bg-purple-500/10',
      text: 'text-purple-400',
      badge: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
    },
  };

  const severityLabels = {
    en: { normal: 'Normal', minor: 'Minor', moderate: 'Moderate', severe: 'Severe', extreme: 'Extreme' },
    ru: { normal: 'Нормально', minor: 'Незначительно', moderate: 'Умеренно', severe: 'Серьёзно', extreme: 'Критично' },
  };

  const delayLabel = {
    en: 'Delays Expected',
    ru: 'Возможны задержки',
  };

  const cancellationLabel = {
    en: 'Cancellation Risk',
    ru: 'Риск отмен',
  };

  const fuelLabel = {
    en: 'Fuel Consumption',
    ru: 'Расход топлива',
  };

  const demandLabel = {
    en: 'Demand',
    ru: 'Спрос',
  };

  const colors = severityColors[weather.severity];

  return (
    <Card className={`bg-gradient-to-br ${weather.bgGradient} border-[#2a2f3e] ${colors.border} p-4`}>
      {/* Заголовок */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="text-4xl">{weather.icon}</div>
          <div>
            <h4 className="font-bold text-white text-sm">
              {language === 'ru' ? weather.nameRu : weather.name}
            </h4>
            <p className="text-xs text-gray-400">{airportCode}</p>
          </div>
        </div>
        <Badge className={colors.badge}>
          {severityLabels[language][weather.severity]}
        </Badge>
      </div>

      {/* Влияние на операции */}
      {showImpact && (
        <div className="space-y-2">
          {/* Задержки */}
          {impact.isDelayed && (
            <div className="flex items-center gap-2 text-xs text-yellow-400">
              <Clock className="w-4 h-4" />
              <span>{delayLabel[language]}</span>
              <span className="ml-auto font-bold">{Math.round(weather.delayProbability * 100)}%</span>
            </div>
          )}

          {/* Отмены */}
          {impact.isCancelled && (
            <div className="flex items-center gap-2 text-xs text-red-400">
              <XCircle className="w-4 h-4" />
              <span>{cancellationLabel[language]}</span>
              <span className="ml-auto font-bold">{Math.round(weather.cancellationProbability * 100)}%</span>
            </div>
          )}

          {/* Расход топлива */}
          {weather.fuelConsumptionMultiplier > 1.0 && (
            <div className="flex items-center gap-2 text-xs text-orange-400">
              <TrendingUp className="w-4 h-4" />
              <span>{fuelLabel[language]}</span>
              <span className="ml-auto font-bold">
                +{Math.round((weather.fuelConsumptionMultiplier - 1) * 100)}%
              </span>
            </div>
          )}

          {/* Спрос пассажиров */}
          {weather.passengersMultiplier < 1.0 && (
            <div className="flex items-center gap-2 text-xs text-cyan-400">
              <TrendingDown className="w-4 h-4" />
              <span>{demandLabel[language]}</span>
              <span className="ml-auto font-bold">
                {Math.round((weather.passengersMultiplier - 1) * 100)}%
              </span>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

interface WeatherDashboardProps {
  gameDate: { day: number; month: number; year: number };
  userAirports?: string[]; // Аэропорты пользователя
}

export function WeatherDashboard({ gameDate, userAirports = ['JFK', 'LHR', 'DME', 'CDG'] }: WeatherDashboardProps) {
  const { language } = useLanguage();

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
          <CloudRain className="w-4 h-4 text-white" />
        </div>
        <h3 className="text-lg font-bold text-white">
          {language === 'ru' ? 'Погодные условия' : 'Weather Conditions'}
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        {userAirports.map((airportCode, index) => (
          <motion.div
            key={airportCode}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <WeatherPanel airportCode={airportCode} month={gameDate.month} />
          </motion.div>
        ))}
      </div>

      {/* Предупреждения */}
      <WeatherAlerts gameDate={gameDate} userAirports={userAirports} />
    </div>
  );
}

function WeatherAlerts({ gameDate, userAirports }: { gameDate: { day: number; month: number; year: number }; userAirports: string[] }) {
  const { language } = useLanguage();
  
  const alerts = userAirports
    .map(code => {
      const weather = getWeatherForAirport(code, gameDate.month);
      const impact = calculateWeatherImpact(weather);
      return { code, weather, impact };
    })
    .filter(({ weather }) => ['severe', 'extreme'].includes(weather.severity));

  if (alerts.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      <Card className="bg-gradient-to-br from-red-500/10 to-orange-500/10 border-red-500/30 p-4">
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle className="w-5 h-5 text-red-400" />
          <h4 className="font-bold text-red-300">
            {language === 'ru' ? 'Погодные предупреждения' : 'Weather Alerts'}
          </h4>
          <Badge className="bg-red-500/20 text-red-300 border-red-500/30 ml-auto">
            {alerts.length}
          </Badge>
        </div>
        <div className="space-y-2">
          {alerts.map(({ code, weather, impact }) => (
            <div
              key={code}
              className="flex items-center justify-between p-3 bg-[#1a1f2e]/50 rounded-lg border border-red-500/20"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{weather.icon}</span>
                <div>
                  <div className="text-sm font-bold text-white">
                    {code} - {language === 'ru' ? weather.nameRu : weather.name}
                  </div>
                  <div className="text-xs text-gray-400">
                    {language === 'ru' ? 'Серьёзное влияние на операции' : 'Significant operational impact'}
                  </div>
                </div>
              </div>
              {impact.isCancelled && (
                <Badge className="bg-red-500/20 text-red-300 border-red-500/30">
                  {language === 'ru' ? 'Отмены' : 'Cancellations'}
                </Badge>
              )}
            </div>
          ))}
        </div>
      </Card>
    </motion.div>
  );
}