/**
 * ДИНАМИЧЕСКАЯ СИСТЕМА ВЛИЯНИЯ ПОГОДЫ НА РЕЙСЫ
 * Автоматическая отмена и задержка рейсов на основе погодных условий
 */

import { getWeatherForAirport, getWeatherForRoute, calculateWeatherImpact, weatherConditions, WeatherCondition } from '../data/weatherSystem';

export interface FlightStatus {
  flightId: string;
  routeId: string;
  origin: string;
  destination: string;
  status: 'scheduled' | 'delayed' | 'cancelled' | 'operating';
  delayMinutes?: number;
  reason?: string;
  weatherOrigin?: WeatherCondition;
  weatherDestination?: WeatherCondition;
  estimatedLoss?: number; // финансовые потери
}

export interface WeatherNotification {
  id: string;
  type: 'weather';
  severity: 'normal' | 'minor' | 'moderate' | 'severe' | 'extreme';
  title: string;
  titleRu: string;
  message: string;
  messageRu: string;
  airportCode: string;
  weather: WeatherCondition;
  timestamp: Date;
  affectedFlights: number;
  estimatedLoss: number;
  icon: string;
}

export interface WeatherImpactReport {
  turn: number;
  date: { day: number; month: number; year: number };
  affectedAirports: string[];
  totalDelays: number;
  totalCancellations: number;
  totalFinancialLoss: number;
  notifications: WeatherNotification[];
  flightStatuses: FlightStatus[];
  severeWeatherAirports: Array<{ code: string; weather: WeatherCondition }>;
}

/**
 * ГЕНЕРАЦИЯ ПОГОДЫ ДЛЯ ВСЕХ АКТИВНЫХ АЭРОПОРТОВ
 */
export function generateWeatherForTurn(
  turn: number,
  date: { day: number; month: number; year: number },
  activeAirports: string[]
): Map<string, WeatherCondition> {
  const weatherMap = new Map<string, WeatherCondition>();
  
  for (const airportCode of activeAirports) {
    const weather = getWeatherForAirport(airportCode, date.month);
    weatherMap.set(airportCode, weather);
  }
  
  return weatherMap;
}

/**
 * РАСЧЁТ ВЛИЯНИЯ ПОГОДЫ НА ВСЕ РЕЙСЫ
 */
export function calculateWeatherImpactOnFlights(
  routes: Array<{ id: string; origin: string; destination: string; aircraft?: string }>,
  weatherMap: Map<string, WeatherCondition>,
  date: { day: number; month: number; year: number }
): FlightStatus[] {
  const flightStatuses: FlightStatus[] = [];
  
  for (const route of routes) {
    const routeWeather = getWeatherForRoute(route.origin, route.destination, date.month);
    const worstWeather = routeWeather.worst;
    const impact = calculateWeatherImpact(worstWeather);
    
    let status: FlightStatus['status'] = 'scheduled';
    let delayMinutes: number | undefined;
    let reason: string | undefined;
    let estimatedLoss = 0;
    
    // Отмена рейса
    if (impact.isCancelled) {
      status = 'cancelled';
      reason = `Weather: ${worstWeather.name} at ${routeWeather.origin.severity >= routeWeather.destination.severity ? route.origin : route.destination}`;
      // Потери: возврат билетов + компенсации + репутация
      estimatedLoss = 50000 + Math.random() * 100000; // $50k-$150k
    }
    // Задержка рейса
    else if (impact.isDelayed) {
      status = 'delayed';
      // Задержка от 30 минут до 4 часов в зависимости от severity
      const severityDelayMap = {
        normal: 0,
        minor: 30 + Math.random() * 30, // 30-60 мин
        moderate: 60 + Math.random() * 60, // 1-2 часа
        severe: 120 + Math.random() * 120, // 2-4 часа
        extreme: 180 + Math.random() * 180, // 3-6 часов
      };
      delayMinutes = Math.round(severityDelayMap[worstWeather.severity]);
      reason = `Weather delay: ${worstWeather.name}`;
      // Потери: компенсации пассажирам + упущенная прибыль
      estimatedLoss = (delayMinutes / 60) * 5000; // $5k per hour
    }
    // Рейс выполняется, но с повышенными расходами
    else {
      status = 'operating';
      // Дополнительные расходы на топливо и обслуживание
      estimatedLoss = 1000 * (impact.fuelCost - 1) + 500 * (impact.maintenanceCost - 1);
    }
    
    flightStatuses.push({
      flightId: `${route.origin}${route.destination}-${Date.now()}-${Math.random()}`,
      routeId: route.id,
      origin: route.origin,
      destination: route.destination,
      status,
      delayMinutes,
      reason,
      weatherOrigin: routeWeather.origin,
      weatherDestination: routeWeather.destination,
      estimatedLoss: Math.round(estimatedLoss),
    });
  }
  
  return flightStatuses;
}

/**
 * ГЕНЕРАЦИЯ УВЕДОМЛЕНИЙ О ПОГОДНЫХ СОБЫТИЯХ
 */
export function generateWeatherNotifications(
  weatherMap: Map<string, WeatherCondition>,
  flightStatuses: FlightStatus[],
  turn: number
): WeatherNotification[] {
  const notifications: WeatherNotification[] = [];
  
  // Группировка рейсов по аэропортам
  const airportImpact = new Map<string, { delays: number; cancellations: number; loss: number }>();
  
  for (const flight of flightStatuses) {
    if (flight.status === 'delayed' || flight.status === 'cancelled') {
      // Влияние на origin
      const originData = airportImpact.get(flight.origin) || { delays: 0, cancellations: 0, loss: 0 };
      if (flight.status === 'delayed') originData.delays++;
      if (flight.status === 'cancelled') originData.cancellations++;
      originData.loss += flight.estimatedLoss || 0;
      airportImpact.set(flight.origin, originData);
      
      // Влияние на destination
      const destData = airportImpact.get(flight.destination) || { delays: 0, cancellations: 0, loss: 0 };
      if (flight.status === 'delayed') destData.delays++;
      if (flight.status === 'cancelled') destData.cancellations++;
      destData.loss += flight.estimatedLoss || 0;
      airportImpact.set(flight.destination, destData);
    }
  }
  
  // Создание уведомлений для аэропортов с серьёзными проблемами
  for (const [airportCode, impact] of airportImpact.entries()) {
    const weather = weatherMap.get(airportCode);
    if (!weather) continue;
    
    // Уведомление только для серьёзной погоды или больших потерь
    if (weather.severity === 'severe' || weather.severity === 'extreme' || impact.cancellations > 0) {
      const totalAffected = impact.delays + impact.cancellations;
      
      let title = '';
      let titleRu = '';
      let message = '';
      let messageRu = '';
      
      if (weather.severity === 'extreme') {
        title = `🚨 EXTREME WEATHER ALERT - ${airportCode}`;
        titleRu = `🚨 КРИТИЧЕСКАЯ ПОГОДА - ${airportCode}`;
        message = `${weather.icon} ${weather.name}: ${impact.cancellations} flights cancelled, ${impact.delays} delayed. Airport operations severely disrupted!`;
        messageRu = `${weather.icon} ${weather.nameRu}: ${impact.cancellations} рейсов отменено, ${impact.delays} задержано. Операции аэропорта серьёзно нарушены!`;
      } else if (weather.severity === 'severe') {
        title = `⚠️ Severe Weather - ${airportCode}`;
        titleRu = `⚠️ Опасная погода - ${airportCode}`;
        message = `${weather.icon} ${weather.name} conditions. ${impact.cancellations} cancellations, ${impact.delays} delays expected.`;
        messageRu = `${weather.icon} ${weather.nameRu}. Ожидается ${impact.cancellations} отмен, ${impact.delays} задержек.`;
      } else if (impact.cancellations > 0) {
        title = `❌ Flight Cancellations - ${airportCode}`;
        titleRu = `❌ Отмена рейсов - ${airportCode}`;
        message = `${weather.icon} ${weather.name}: ${impact.cancellations} flights cancelled due to weather.`;
        messageRu = `${weather.icon} ${weather.nameRu}: ${impact.cancellations} рейсов отменено из-за погоды.`;
      } else {
        continue; // Не создавать уведомление для незначительных задержек
      }
      
      notifications.push({
        id: `weather-${airportCode}-${turn}-${Date.now()}`,
        type: 'weather',
        severity: weather.severity,
        title,
        titleRu,
        message,
        messageRu,
        airportCode,
        weather,
        timestamp: new Date(),
        affectedFlights: totalAffected,
        estimatedLoss: Math.round(impact.loss),
        icon: weather.icon,
      });
    }
  }
  
  return notifications;
}

/**
 * ПОЛНЫЙ РАСЧЁТ ВЛИЯНИЯ ПОГОДЫ НА ХОД
 */
export function processWeatherImpactForTurn(
  turn: number,
  date: { day: number; month: number; year: number },
  routes: Array<{ id: string; origin: string; destination: string; aircraft?: string }>
): WeatherImpactReport {
  // 1. Получить все уникальные аэропорты
  const activeAirports = Array.from(
    new Set(routes.flatMap(r => [r.origin, r.destination]))
  );
  
  // 2. Сгенерировать погоду для всех аэропортов
  const weatherMap = generateWeatherForTurn(turn, date, activeAirports);
  
  // 3. Рассчитать влияние на все рейсы
  const flightStatuses = calculateWeatherImpactOnFlights(routes, weatherMap, date);
  
  // 4. Сгенерировать уведомления
  const notifications = generateWeatherNotifications(weatherMap, flightStatuses, turn);
  
  // 5. Статистика
  const totalDelays = flightStatuses.filter(f => f.status === 'delayed').length;
  const totalCancellations = flightStatuses.filter(f => f.status === 'cancelled').length;
  const totalFinancialLoss = flightStatuses.reduce((sum, f) => sum + (f.estimatedLoss || 0), 0);
  
  // 6. Список аэропортов с опасной погодой
  const severeWeatherAirports = Array.from(weatherMap.entries())
    .filter(([_, weather]) => weather.severity === 'severe' || weather.severity === 'extreme')
    .map(([code, weather]) => ({ code, weather }));
  
  return {
    turn,
    date,
    affectedAirports: activeAirports,
    totalDelays,
    totalCancellations,
    totalFinancialLoss,
    notifications,
    flightStatuses,
    severeWeatherAirports,
  };
}

/**
 * ФОРМАТИРОВАНИЕ ФИНАНСОВЫХ ПОТЕРЬ
 */
export function formatCurrency(amount: number): string {
  if (amount >= 1000000) {
    return `$${(amount / 1000000).toFixed(1)}M`;
  } else if (amount >= 1000) {
    return `$${(amount / 1000).toFixed(0)}K`;
  }
  return `$${amount.toFixed(0)}`;
}

/**
 * ПОЛУЧИТЬ ОПИСАНИЕ ЗАДЕРЖКИ
 */
export function formatDelay(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  
  if (hours > 0 && mins > 0) {
    return `${hours}h ${mins}m`;
  } else if (hours > 0) {
    return `${hours}h`;
  } else {
    return `${mins}m`;
  }
}

/**
 * ЦВЕТА ПО СТАТУСУ РЕЙСА
 */
export const flightStatusColors = {
  scheduled: {
    bg: 'bg-gray-500/10',
    border: 'border-gray-500/30',
    text: 'text-gray-400',
    badge: 'bg-gray-500/20 text-gray-300 border-gray-500/30',
  },
  operating: {
    bg: 'bg-green-500/10',
    border: 'border-green-500/30',
    text: 'text-green-400',
    badge: 'bg-green-500/20 text-green-300 border-green-500/30',
  },
  delayed: {
    bg: 'bg-yellow-500/10',
    border: 'border-yellow-500/30',
    text: 'text-yellow-400',
    badge: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
  },
  cancelled: {
    bg: 'bg-red-500/10',
    border: 'border-red-500/30',
    text: 'text-red-400',
    badge: 'bg-red-500/20 text-red-300 border-red-500/30',
  },
};
