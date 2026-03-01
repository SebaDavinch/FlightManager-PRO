/**
 * СИСТЕМА ПОГОДЫ ДЛЯ FLIGHT MANAGER: PRO
 * Реалистичное влияние погодных условий на авиаперевозки
 */

export interface WeatherCondition {
  id: string;
  name: string;
  nameRu: string;
  icon: string;
  severity: 'normal' | 'minor' | 'moderate' | 'severe' | 'extreme';
  
  // Влияние на операции
  delayProbability: number; // 0-1, вероятность задержки
  cancellationProbability: number; // 0-1, вероятность отмены
  fuelConsumptionMultiplier: number; // 1.0 = нормально, 1.2 = +20%
  passengersMultiplier: number; // влияние на желание пассажиров лететь
  maintenanceCostMultiplier: number; // износ самолета
  
  // Визуальные эффекты
  color: string;
  bgGradient: string;
}

export const weatherConditions: Record<string, WeatherCondition> = {
  clear: {
    id: 'clear',
    name: 'Clear Sky',
    nameRu: 'Ясно',
    icon: '☀️',
    severity: 'normal',
    delayProbability: 0.0,
    cancellationProbability: 0.0,
    fuelConsumptionMultiplier: 1.0,
    passengersMultiplier: 1.0,
    maintenanceCostMultiplier: 1.0,
    color: '#fbbf24',
    bgGradient: 'from-yellow-500/10 to-orange-500/10',
  },
  
  partlyCloudy: {
    id: 'partlyCloudy',
    name: 'Partly Cloudy',
    nameRu: 'Переменная облачность',
    icon: '⛅',
    severity: 'normal',
    delayProbability: 0.05,
    cancellationProbability: 0.0,
    fuelConsumptionMultiplier: 1.02,
    passengersMultiplier: 0.98,
    maintenanceCostMultiplier: 1.0,
    color: '#94a3b8',
    bgGradient: 'from-slate-500/10 to-gray-500/10',
  },
  
  cloudy: {
    id: 'cloudy',
    name: 'Cloudy',
    nameRu: 'Облачно',
    icon: '☁️',
    severity: 'normal',
    delayProbability: 0.1,
    cancellationProbability: 0.0,
    fuelConsumptionMultiplier: 1.05,
    passengersMultiplier: 0.95,
    maintenanceCostMultiplier: 1.0,
    color: '#64748b',
    bgGradient: 'from-slate-600/10 to-gray-600/10',
  },
  
  lightRain: {
    id: 'lightRain',
    name: 'Light Rain',
    nameRu: 'Небольшой дождь',
    icon: '🌦️',
    severity: 'minor',
    delayProbability: 0.15,
    cancellationProbability: 0.02,
    fuelConsumptionMultiplier: 1.08,
    passengersMultiplier: 0.92,
    maintenanceCostMultiplier: 1.05,
    color: '#60a5fa',
    bgGradient: 'from-blue-500/10 to-cyan-500/10',
  },
  
  rain: {
    id: 'rain',
    name: 'Rain',
    nameRu: 'Дождь',
    icon: '🌧️',
    severity: 'moderate',
    delayProbability: 0.25,
    cancellationProbability: 0.05,
    fuelConsumptionMultiplier: 1.12,
    passengersMultiplier: 0.85,
    maintenanceCostMultiplier: 1.08,
    color: '#3b82f6',
    bgGradient: 'from-blue-600/10 to-blue-700/10',
  },
  
  heavyRain: {
    id: 'heavyRain',
    name: 'Heavy Rain',
    nameRu: 'Сильный дождь',
    icon: '⛈️',
    severity: 'severe',
    delayProbability: 0.45,
    cancellationProbability: 0.15,
    fuelConsumptionMultiplier: 1.18,
    passengersMultiplier: 0.75,
    maintenanceCostMultiplier: 1.15,
    color: '#1e40af',
    bgGradient: 'from-blue-800/10 to-indigo-800/10',
  },
  
  thunderstorm: {
    id: 'thunderstorm',
    name: 'Thunderstorm',
    nameRu: 'Гроза',
    icon: '⚡',
    severity: 'severe',
    delayProbability: 0.6,
    cancellationProbability: 0.25,
    fuelConsumptionMultiplier: 1.25,
    passengersMultiplier: 0.65,
    maintenanceCostMultiplier: 1.2,
    color: '#7c3aed',
    bgGradient: 'from-purple-700/10 to-violet-800/10',
  },
  
  lightSnow: {
    id: 'lightSnow',
    name: 'Light Snow',
    nameRu: 'Небольшой снег',
    icon: '🌨️',
    severity: 'minor',
    delayProbability: 0.2,
    cancellationProbability: 0.03,
    fuelConsumptionMultiplier: 1.1,
    passengersMultiplier: 0.88,
    maintenanceCostMultiplier: 1.08,
    color: '#cbd5e1',
    bgGradient: 'from-slate-300/10 to-blue-200/10',
  },
  
  snow: {
    id: 'snow',
    name: 'Snow',
    nameRu: 'Снег',
    icon: '❄️',
    severity: 'moderate',
    delayProbability: 0.35,
    cancellationProbability: 0.1,
    fuelConsumptionMultiplier: 1.15,
    passengersMultiplier: 0.8,
    maintenanceCostMultiplier: 1.12,
    color: '#e0f2fe',
    bgGradient: 'from-cyan-200/10 to-blue-300/10',
  },
  
  heavySnow: {
    id: 'heavySnow',
    name: 'Heavy Snow',
    nameRu: 'Сильный снег',
    icon: '🌨️',
    severity: 'severe',
    delayProbability: 0.55,
    cancellationProbability: 0.3,
    fuelConsumptionMultiplier: 1.22,
    passengersMultiplier: 0.65,
    maintenanceCostMultiplier: 1.18,
    color: '#f0f9ff',
    bgGradient: 'from-sky-100/10 to-slate-200/10',
  },
  
  blizzard: {
    id: 'blizzard',
    name: 'Blizzard',
    nameRu: 'Метель',
    icon: '🌬️',
    severity: 'extreme',
    delayProbability: 0.75,
    cancellationProbability: 0.5,
    fuelConsumptionMultiplier: 1.35,
    passengersMultiplier: 0.5,
    maintenanceCostMultiplier: 1.3,
    color: '#f8fafc',
    bgGradient: 'from-slate-100/10 to-gray-200/10',
  },
  
  fog: {
    id: 'fog',
    name: 'Fog',
    nameRu: 'Туман',
    icon: '🌫️',
    severity: 'moderate',
    delayProbability: 0.4,
    cancellationProbability: 0.12,
    fuelConsumptionMultiplier: 1.08,
    passengersMultiplier: 0.82,
    maintenanceCostMultiplier: 1.05,
    color: '#d1d5db',
    bgGradient: 'from-gray-400/10 to-slate-400/10',
  },
  
  denseFog: {
    id: 'denseFog',
    name: 'Dense Fog',
    nameRu: 'Густой туман',
    icon: '🌫️',
    severity: 'severe',
    delayProbability: 0.65,
    cancellationProbability: 0.35,
    fuelConsumptionMultiplier: 1.12,
    passengersMultiplier: 0.7,
    maintenanceCostMultiplier: 1.1,
    color: '#9ca3af',
    bgGradient: 'from-gray-500/10 to-slate-500/10',
  },
  
  strongWind: {
    id: 'strongWind',
    name: 'Strong Wind',
    nameRu: 'Сильный ветер',
    icon: '💨',
    severity: 'moderate',
    delayProbability: 0.3,
    cancellationProbability: 0.08,
    fuelConsumptionMultiplier: 1.18,
    passengersMultiplier: 0.85,
    maintenanceCostMultiplier: 1.1,
    color: '#06b6d4',
    bgGradient: 'from-cyan-500/10 to-sky-500/10',
  },
  
  hurricane: {
    id: 'hurricane',
    name: 'Hurricane',
    nameRu: 'Ураган',
    icon: '🌀',
    severity: 'extreme',
    delayProbability: 0.9,
    cancellationProbability: 0.7,
    fuelConsumptionMultiplier: 1.5,
    passengersMultiplier: 0.3,
    maintenanceCostMultiplier: 1.5,
    color: '#dc2626',
    bgGradient: 'from-red-600/10 to-orange-600/10',
  },
  
  sandstorm: {
    id: 'sandstorm',
    name: 'Sandstorm',
    nameRu: 'Песчаная буря',
    icon: '🏜️',
    severity: 'severe',
    delayProbability: 0.7,
    cancellationProbability: 0.4,
    fuelConsumptionMultiplier: 1.2,
    passengersMultiplier: 0.6,
    maintenanceCostMultiplier: 1.4,
    color: '#d97706',
    bgGradient: 'from-amber-600/10 to-yellow-700/10',
  },
  
  heatwave: {
    id: 'heatwave',
    name: 'Heatwave',
    nameRu: 'Аномальная жара',
    icon: '🔥',
    severity: 'moderate',
    delayProbability: 0.2,
    cancellationProbability: 0.05,
    fuelConsumptionMultiplier: 1.15,
    passengersMultiplier: 0.9,
    maintenanceCostMultiplier: 1.12,
    color: '#f97316',
    bgGradient: 'from-orange-600/10 to-red-500/10',
  },
  
  iceStorm: {
    id: 'iceStorm',
    name: 'Ice Storm',
    nameRu: 'Ледяной дождь',
    icon: '🧊',
    severity: 'extreme',
    delayProbability: 0.8,
    cancellationProbability: 0.6,
    fuelConsumptionMultiplier: 1.3,
    passengersMultiplier: 0.4,
    maintenanceCostMultiplier: 1.35,
    color: '#38bdf8',
    bgGradient: 'from-sky-400/10 to-cyan-300/10',
  },
};

/**
 * КЛИМАТИЧЕСКИЕ ЗОНЫ
 */
export interface ClimateZone {
  id: string;
  name: string;
  airportCodes: string[]; // Список аэропортов в этой зоне
  
  // Сезонная вероятность погоды (0-1)
  weatherProbability: {
    winter: Record<string, number>; // декабрь-февраль
    spring: Record<string, number>; // март-май
    summer: Record<string, number>; // июнь-август
    autumn: Record<string, number>; // сентябрь-ноябрь
  };
}

export const climateZones: ClimateZone[] = [
  // СЕВЕРНАЯ ЕВРОПА
  {
    id: 'northern-europe',
    name: 'Northern Europe',
    airportCodes: ['LHR', 'CDG', 'AMS', 'FRA', 'MAN', 'CPH', 'OSL', 'ARN', 'HEL', 'DUB'],
    weatherProbability: {
      winter: { snow: 0.3, lightSnow: 0.25, rain: 0.2, fog: 0.15, cloudy: 0.08, clear: 0.02 },
      spring: { rain: 0.35, lightRain: 0.25, cloudy: 0.2, partlyCloudy: 0.15, clear: 0.05 },
      summer: { partlyCloudy: 0.35, clear: 0.3, cloudy: 0.2, lightRain: 0.15 },
      autumn: { rain: 0.4, cloudy: 0.25, fog: 0.15, lightRain: 0.15, clear: 0.05 },
    },
  },
  
  // СРЕДИЗЕМНОМОРЬЕ
  {
    id: 'mediterranean',
    name: 'Mediterranean',
    airportCodes: ['FCO', 'BCN', 'MAD', 'ATH', 'IST', 'LIS', 'VCE', 'MXP', 'VIE'],
    weatherProbability: {
      winter: { rain: 0.25, lightRain: 0.2, cloudy: 0.25, partlyCloudy: 0.2, clear: 0.1 },
      spring: { clear: 0.35, partlyCloudy: 0.3, cloudy: 0.2, lightRain: 0.15 },
      summer: { clear: 0.6, partlyCloudy: 0.25, heatwave: 0.1, cloudy: 0.05 },
      autumn: { partlyCloudy: 0.35, rain: 0.25, cloudy: 0.2, clear: 0.2 },
    },
  },
  
  // СЕВЕРНАЯ АМЕРИКА (ВОСТОК)
  {
    id: 'north-america-east',
    name: 'North America East',
    airportCodes: ['JFK', 'EWR', 'BOS', 'ORD', 'ATL', 'MIA', 'IAD', 'PHL', 'DTW'],
    weatherProbability: {
      winter: { heavySnow: 0.2, snow: 0.25, lightSnow: 0.2, iceStorm: 0.1, cloudy: 0.15, clear: 0.1 },
      spring: { rain: 0.3, thunderstorm: 0.15, lightRain: 0.25, partlyCloudy: 0.2, clear: 0.1 },
      summer: { clear: 0.4, partlyCloudy: 0.25, thunderstorm: 0.2, heatwave: 0.15 },
      autumn: { partlyCloudy: 0.3, rain: 0.25, cloudy: 0.2, lightRain: 0.15, clear: 0.1 },
    },
  },
  
  // СЕВЕРНАЯ АМЕРИКА (ЗАПАД)
  {
    id: 'north-america-west',
    name: 'North America West',
    airportCodes: ['LAX', 'SFO', 'SEA', 'PDX', 'SAN', 'LAS', 'PHX', 'DEN'],
    weatherProbability: {
      winter: { rain: 0.3, lightRain: 0.2, cloudy: 0.2, snow: 0.15, clear: 0.15 },
      spring: { partlyCloudy: 0.35, clear: 0.3, lightRain: 0.2, rain: 0.15 },
      summer: { clear: 0.6, partlyCloudy: 0.25, heatwave: 0.1, cloudy: 0.05 },
      autumn: { clear: 0.35, partlyCloudy: 0.3, cloudy: 0.2, lightRain: 0.15 },
    },
  },
  
  // АЗИЯ (ВОСТОЧНАЯ)
  {
    id: 'east-asia',
    name: 'East Asia',
    airportCodes: ['NRT', 'HND', 'ICN', 'PEK', 'PVG', 'HKG', 'TPE', 'KIX'],
    weatherProbability: {
      winter: { snow: 0.25, lightSnow: 0.2, cloudy: 0.25, clear: 0.2, strongWind: 0.1 },
      spring: { rain: 0.3, lightRain: 0.25, partlyCloudy: 0.2, clear: 0.15, fog: 0.1 },
      summer: { rain: 0.25, heavyRain: 0.15, thunderstorm: 0.15, heatwave: 0.2, partlyCloudy: 0.25 },
      autumn: { clear: 0.3, partlyCloudy: 0.3, rain: 0.2, hurricane: 0.1, cloudy: 0.1 },
    },
  },
  
  // БЛИЖНИЙ ВОСТОК
  {
    id: 'middle-east',
    name: 'Middle East',
    airportCodes: ['DXB', 'DOH', 'AUH', 'JED', 'RUH', 'CAI', 'TLV'],
    weatherProbability: {
      winter: { clear: 0.5, partlyCloudy: 0.3, lightRain: 0.15, cloudy: 0.05 },
      spring: { clear: 0.6, partlyCloudy: 0.25, sandstorm: 0.1, heatwave: 0.05 },
      summer: { clear: 0.5, heatwave: 0.35, partlyCloudy: 0.1, sandstorm: 0.05 },
      autumn: { clear: 0.55, partlyCloudy: 0.25, sandstorm: 0.15, heatwave: 0.05 },
    },
  },
  
  // ЮГО-ВОСТОЧНАЯ АЗИЯ
  {
    id: 'southeast-asia',
    name: 'Southeast Asia',
    airportCodes: ['SIN', 'BKK', 'KUL', 'CGK', 'MNL', 'HAN'],
    weatherProbability: {
      winter: { rain: 0.3, lightRain: 0.25, partlyCloudy: 0.25, thunderstorm: 0.15, clear: 0.05 },
      spring: { thunderstorm: 0.3, heavyRain: 0.25, rain: 0.2, partlyCloudy: 0.15, clear: 0.1 },
      summer: { thunderstorm: 0.35, heavyRain: 0.3, rain: 0.2, cloudy: 0.1, partlyCloudy: 0.05 },
      autumn: { rain: 0.35, heavyRain: 0.25, thunderstorm: 0.2, partlyCloudy: 0.15, clear: 0.05 },
    },
  },
  
  // ОКЕАНИЯ
  {
    id: 'oceania',
    name: 'Oceania',
    airportCodes: ['SYD', 'MEL', 'BNE', 'AKL', 'PER'],
    weatherProbability: {
      winter: { partlyCloudy: 0.35, rain: 0.25, clear: 0.2, lightRain: 0.15, cloudy: 0.05 },
      spring: { clear: 0.4, partlyCloudy: 0.3, lightRain: 0.2, rain: 0.1 },
      summer: { clear: 0.45, partlyCloudy: 0.3, heatwave: 0.15, thunderstorm: 0.1 },
      autumn: { partlyCloudy: 0.35, clear: 0.25, rain: 0.2, lightRain: 0.15, cloudy: 0.05 },
    },
  },
  
  // РОССИЯ
  {
    id: 'russia',
    name: 'Russia',
    airportCodes: ['SVO', 'DME', 'LED', 'VKO'],
    weatherProbability: {
      winter: { heavySnow: 0.3, snow: 0.25, blizzard: 0.15, lightSnow: 0.2, iceStorm: 0.05, cloudy: 0.05 },
      spring: { snow: 0.2, lightSnow: 0.15, rain: 0.25, cloudy: 0.2, partlyCloudy: 0.15, clear: 0.05 },
      summer: { partlyCloudy: 0.35, clear: 0.3, rain: 0.2, thunderstorm: 0.1, cloudy: 0.05 },
      autumn: { rain: 0.3, snow: 0.15, cloudy: 0.25, lightRain: 0.15, fog: 0.1, clear: 0.05 },
    },
  },
];

/**
 * ФУНКЦИЯ: Определить сезон по дате
 */
export function getSeason(month: number, hemisphere: 'north' | 'south' = 'north'): 'winter' | 'spring' | 'summer' | 'autumn' {
  if (hemisphere === 'north') {
    if (month >= 12 || month <= 2) return 'winter';
    if (month >= 3 && month <= 5) return 'spring';
    if (month >= 6 && month <= 8) return 'summer';
    return 'autumn';
  } else {
    // Южное полушарие - противоположные сезоны
    if (month >= 12 || month <= 2) return 'summer';
    if (month >= 3 && month <= 5) return 'autumn';
    if (month >= 6 && month <= 8) return 'winter';
    return 'spring';
  }
}

/**
 * ФУНКЦИЯ: Получить погоду для аэропорта
 */
export function getWeatherForAirport(airportCode: string, month: number): WeatherCondition {
  // Найти климатическую зону аэропорта
  const zone = climateZones.find(z => z.airportCodes.includes(airportCode));
  
  if (!zone) {
    // Дефолтная погода для неизвестных аэропортов
    return weatherConditions.clear;
  }
  
  // Определить полушарие по зоне
  const hemisphere = ['oceania'].includes(zone.id) ? 'south' : 'north';
  const season = getSeason(month, hemisphere);
  
  const probabilities = zone.weatherProbability[season];
  
  // Выбрать погоду на основе вероятностей
  const random = Math.random();
  let cumulative = 0;
  
  for (const [weatherId, probability] of Object.entries(probabilities)) {
    cumulative += probability;
    if (random <= cumulative) {
      return weatherConditions[weatherId] || weatherConditions.clear;
    }
  }
  
  return weatherConditions.clear;
}

/**
 * ФУНКЦИЯ: Получить погоду для маршрута (хуже из двух)
 */
export function getWeatherForRoute(originCode: string, destinationCode: string, month: number): {
  origin: WeatherCondition;
  destination: WeatherCondition;
  worst: WeatherCondition;
} {
  const origin = getWeatherForAirport(originCode, month);
  const destination = getWeatherForAirport(destinationCode, month);
  
  // Определить худшую погоду (п�� severity)
  const severityRank = { normal: 0, minor: 1, moderate: 2, severe: 3, extreme: 4 };
  const worst = severityRank[origin.severity] >= severityRank[destination.severity] ? origin : destination;
  
  return { origin, destination, worst };
}

/**
 * ФУНКЦИЯ: Рассчитать влияние погоды на рейс
 */
export function calculateWeatherImpact(weather: WeatherCondition) {
  return {
    isDelayed: Math.random() < weather.delayProbability,
    isCancelled: Math.random() < weather.cancellationProbability,
    fuelCost: weather.fuelConsumptionMultiplier,
    passengerDemand: weather.passengersMultiplier,
    maintenanceCost: weather.maintenanceCostMultiplier,
    severity: weather.severity,
  };
}

/**
 * ФУНКЦИЯ: Статистика погоды
 */
export function getWeatherStatistics() {
  return {
    totalConditions: Object.keys(weatherConditions).length,
    totalZones: climateZones.length,
    totalAirports: climateZones.reduce((sum, zone) => sum + zone.airportCodes.length, 0),
    bySeverity: {
      normal: Object.values(weatherConditions).filter(w => w.severity === 'normal').length,
      minor: Object.values(weatherConditions).filter(w => w.severity === 'minor').length,
      moderate: Object.values(weatherConditions).filter(w => w.severity === 'moderate').length,
      severe: Object.values(weatherConditions).filter(w => w.severity === 'severe').length,
      extreme: Object.values(weatherConditions).filter(w => w.severity === 'extreme').length,
    },
  };
}
