import { Aircraft } from '../data/gameData';

// Константы для системы жизненного цикла
export const LIFESPAN_CONFIG = {
  WARNING_MONTHS_BEFORE: 10, // Уведомление за 10 месяцев
  CRITICAL_MONTHS_AFTER: 3, // Критический период после истечения срока
  EMERGENCY_EVENT_CHANCE: 0.15, // 15% шанс аварийной посадки каждый ход
  MAINTENANCE_COST_MULTIPLIER: 2.5, // Множитель стоимости ремонта
  EFFICIENCY_DEGRADATION: 0.05, // Снижение эффективности на 5% каждый месяц
} as const;

// Типы событий для старых самолетов
export type AircraftLifespanEventType = 
  | 'lifespan_warning' // За 10 месяцев до окончания
  | 'lifespan_expired' // Срок истек
  | 'emergency_landing' // Аварийная посадка
  | 'increased_maintenance' // Повышенная стоимость ремонта
  | 'efficiency_drop' // Снижение эффективности
  | 'engine_failure' // Отказ двигателя
  | 'system_malfunction'; // Неисправность систем

export interface AircraftLifespanEvent {
  id: string;
  aircraftId: string;
  type: AircraftLifespanEventType;
  timestamp: string;
  severity: 'info' | 'warning' | 'critical' | 'emergency';
  title: string;
  message: string;
  worldMessage?: string; // Сообщение для мировых новостей
  costs?: {
    repair?: number;
    compensation?: number; // Компенсация пассажирам
    fines?: number; // Штрафы от авиавласти
  };
  reputationImpact?: number; // Влияние на репутацию
  aircraftInfo?: {
    model: string;
    manufacturer: string;
    age: number;
    condition: number;
    route?: string;
  };
}

// Данные о жизненных циклах самолетов (в месяцах)
export const AIRCRAFT_LIFESPAN_DATA: Record<string, number> = {
  // Boeing
  'b737-800': 300, // 25 лет
  'b737-900': 300,
  'b737max8': 360, // 30 лет (новая модель)
  'b737max9': 360,
  'b747-8': 300,
  'b757-200': 240, // 20 лет (старая модель)
  'b767-300': 240,
  'b777-200': 300,
  'b777-300er': 320,
  'b787-8': 360,
  'b787-9': 360,
  'b787-10': 360,
  
  // Airbus
  'a220-100': 360,
  'a220-300': 360,
  'a319': 280,
  'a320': 300,
  'a321': 300,
  'a321neo': 360,
  'a330-200': 300,
  'a330-300': 300,
  'a330-900neo': 360,
  'a350-900': 360,
  'a350-1000': 360,
  'a380': 300,
  
  // Embraer
  'e175': 280,
  'e190': 280,
  'e195': 280,
  
  // Bombardier
  'crj-900': 240,
  'crj-1000': 240,
  
  // По умолчанию
  'default': 300,
};

/**
 * Получить срок службы самолета в месяцах
 */
export function getAircraftLifespan(aircraftModel: string): number {
  return AIRCRAFT_LIFESPAN_DATA[aircraftModel] || AIRCRAFT_LIFESPAN_DATA.default;
}

/**
 * Рассчитать возраст самолета в месяцах
 */
export function calculateAircraftAge(
  purchaseDate: { day: number; month: number; year: number },
  currentDate: { day: number; month: number; year: number }
): number {
  const yearDiff = currentDate.year - purchaseDate.year;
  const monthDiff = currentDate.month - purchaseDate.month;
  return yearDiff * 12 + monthDiff;
}

/**
 * Получить оставшийся срок службы в месяцах
 */
export function getRemainingLifespan(
  aircraft: Aircraft,
  currentDate: { day: number; month: number; year: number }
): number {
  if (!aircraft.purchaseDate) return 0;
  
  const totalLifespan = getAircraftLifespan(aircraft.id);
  const currentAge = calculateAircraftAge(aircraft.purchaseDate, currentDate);
  return Math.max(0, totalLifespan - currentAge);
}

/**
 * Проверить, нужно ли отправить предупреждение о сроке службы
 */
export function shouldSendLifespanWarning(
  aircraft: Aircraft,
  currentDate: { day: number; month: number; year: number }
): boolean {
  const remaining = getRemainingLifespan(aircraft, currentDate);
  return remaining === LIFESPAN_CONFIG.WARNING_MONTHS_BEFORE;
}

/**
 * Проверить, истек ли срок службы
 */
export function isLifespanExpired(
  aircraft: Aircraft,
  currentDate: { day: number; month: number; year: number }
): boolean {
  return getRemainingLifespan(aircraft, currentDate) <= 0;
}

/**
 * Получить количество месяцев после истечения срока
 */
export function getMonthsOverdue(
  aircraft: Aircraft,
  currentDate: { day: number; month: number; year: number }
): number {
  const remaining = getRemainingLifespan(aircraft, currentDate);
  return remaining < 0 ? Math.abs(remaining) : 0;
}

/**
 * Проверить, находится ли самолет в критическом состоянии
 */
export function isCriticalCondition(
  aircraft: Aircraft,
  currentDate: { day: number; month: number; year: number }
): boolean {
  const monthsOverdue = getMonthsOverdue(aircraft, currentDate);
  return monthsOverdue > 0 && monthsOverdue <= LIFESPAN_CONFIG.CRITICAL_MONTHS_AFTER;
}

/**
 * Проверить, в опасном ли состоянии самолет (более 3 месяцев просрочки)
 */
export function isDangerousCondition(
  aircraft: Aircraft,
  currentDate: { day: number; month: number; year: number }
): boolean {
  return getMonthsOverdue(aircraft, currentDate) > LIFESPAN_CONFIG.CRITICAL_MONTHS_AFTER;
}

/**
 * Генерация события для просроченного самолета
 */
export function generateAircraftLifespanEvent(
  aircraft: Aircraft,
  currentDate: { day: number; month: number; year: number },
  airlineName: string,
  route?: string
): AircraftLifespanEvent | null {
  const monthsOverdue = getMonthsOverdue(aircraft, currentDate);
  
  // Если срок не истек, событий нет
  if (monthsOverdue === 0) return null;
  
  // Рассчитываем шанс события в зависимости от просрочки
  const eventChance = Math.min(0.5, LIFESPAN_CONFIG.EMERGENCY_EVENT_CHANCE * (1 + monthsOverdue * 0.1));
  
  if (Math.random() > eventChance) return null;
  
  // Выбираем случайный тип события
  const eventTypes: AircraftLifespanEventType[] = [
    'emergency_landing',
    'engine_failure',
    'system_malfunction',
    'increased_maintenance',
  ];
  
  const randomType = eventTypes[Math.floor(Math.random() * eventTypes.length)];
  
  return createLifespanEvent(randomType, aircraft, airlineName, route, monthsOverdue);
}

/**
 * Создать событие жизненного цикла
 */
function createLifespanEvent(
  type: AircraftLifespanEventType,
  aircraft: Aircraft,
  airlineName: string,
  route?: string,
  monthsOverdue: number = 0
): AircraftLifespanEvent {
  const aircraftName = `${aircraft.manufacturer} ${aircraft.model}`;
  const age = aircraft.age || 0;
  const condition = aircraft.condition || 100;
  
  const baseRepairCost = aircraft.purchasePrice ? aircraft.purchasePrice * 0.05 : 50000;
  const increasedCost = baseRepairCost * LIFESPAN_CONFIG.MAINTENANCE_COST_MULTIPLIER;
  
  const events: Record<AircraftLifespanEventType, Partial<AircraftLifespanEvent>> = {
    lifespan_warning: {
      type: 'lifespan_warning',
      severity: 'warning',
      title: `⚠️ Aircraft Lifespan Warning`,
      message: `Your ${aircraftName} is approaching the end of its service life. Replace it within the next ${LIFESPAN_CONFIG.WARNING_MONTHS_BEFORE} months to avoid operational issues.`,
    },
    
    lifespan_expired: {
      type: 'lifespan_expired',
      severity: 'critical',
      title: `🔴 Aircraft Lifespan Expired`,
      message: `The service life of your ${aircraftName} has expired. Continued operation may result in safety incidents and increased maintenance costs. Replace this aircraft immediately!`,
    },
    
    emergency_landing: {
      type: 'emergency_landing',
      severity: 'emergency',
      title: `🚨 EMERGENCY LANDING`,
      message: `Your aging ${aircraftName}${route ? ` on route ${route}` : ''} had to make an emergency landing due to technical issues. All passengers are safe, but significant costs and reputation damage occurred.`,
      worldMessage: `🌍 Breaking News: ${airlineName} flight makes emergency landing. The ${aircraftName}, which exceeded its recommended service life by ${monthsOverdue} months, experienced technical difficulties. Aviation authorities are investigating.`,
      costs: {
        repair: increasedCost,
        compensation: 150000 + (monthsOverdue * 10000),
        fines: 75000 + (monthsOverdue * 5000),
      },
      reputationImpact: -15 - (monthsOverdue * 2),
    },
    
    engine_failure: {
      type: 'engine_failure',
      severity: 'emergency',
      title: `⚠️ Engine Failure`,
      message: `Critical engine failure on your ${aircraftName}${route ? ` operating ${route}` : ''}. The aircraft is grounded pending inspection and major repairs.`,
      worldMessage: `🌍 ${airlineName} grounds ${aircraftName} after engine failure. Industry experts cite aircraft age (${age} years) as a contributing factor. The aircraft has been operating ${monthsOverdue} months past its recommended service life.`,
      costs: {
        repair: increasedCost * 1.5,
        fines: 50000,
      },
      reputationImpact: -12 - monthsOverdue,
    },
    
    system_malfunction: {
      type: 'system_malfunction',
      severity: 'critical',
      title: `🔧 Critical System Malfunction`,
      message: `Multiple system failures detected on ${aircraftName}${route ? ` (${route})` : ''}. Extended maintenance required.`,
      worldMessage: `${airlineName} experiences technical issues with aging ${aircraftName}. The ${age}-year-old aircraft has exceeded its recommended service life, raising safety concerns.`,
      costs: {
        repair: increasedCost * 1.2,
      },
      reputationImpact: -8 - monthsOverdue,
    },
    
    increased_maintenance: {
      type: 'increased_maintenance',
      severity: 'warning',
      title: `💰 Increased Maintenance Costs`,
      message: `Your ${aircraftName} requires extensive maintenance due to age-related wear. Costs have increased by ${Math.round((LIFESPAN_CONFIG.MAINTENANCE_COST_MULTIPLIER - 1) * 100)}%.`,
      costs: {
        repair: baseRepairCost * (LIFESPAN_CONFIG.MAINTENANCE_COST_MULTIPLIER - 1),
      },
      reputationImpact: -3,
    },
    
    efficiency_drop: {
      type: 'efficiency_drop',
      severity: 'warning',
      title: `📉 Aircraft Efficiency Decreased`,
      message: `The efficiency of your ${aircraftName} has dropped due to age. Fuel consumption increased, passenger comfort decreased.`,
      reputationImpact: -5,
    },
  };
  
  const baseEvent = events[type];
  
  return {
    id: `lifespan-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    aircraftId: aircraft.id,
    timestamp: new Date().toISOString(),
    aircraftInfo: {
      model: aircraft.model,
      manufacturer: aircraft.manufacturer,
      age,
      condition,
      route,
    },
    ...baseEvent,
  } as AircraftLifespanEvent;
}

/**
 * Обработать просроченные самолеты после хода
 */
export function processOverdueAircraftForTurn(
  fleet: Aircraft[],
  currentDate: { day: number; month: number; year: number },
  airlineName: string
): {
  events: AircraftLifespanEvent[];
  warnings: AircraftLifespanEvent[];
  worldMessages: string[];
} {
  const events: AircraftLifespanEvent[] = [];
  const warnings: AircraftLifespanEvent[] = [];
  const worldMessages: string[] = [];
  
  fleet.forEach((aircraft) => {
    // Проверка на предупреждение
    if (shouldSendLifespanWarning(aircraft, currentDate)) {
      const warningEvent = createLifespanEvent('lifespan_warning', aircraft, airlineName);
      warnings.push(warningEvent);
    }
    
    // Проверка на истечение срока (точно в момент истечения)
    const remaining = getRemainingLifespan(aircraft, currentDate);
    if (remaining === 0) {
      const expiredEvent = createLifespanEvent('lifespan_expired', aircraft, airlineName);
      warnings.push(expiredEvent);
    }
    
    // Генерация событий для просроченных самолетов
    if (isLifespanExpired(aircraft, currentDate)) {
      const event = generateAircraftLifespanEvent(aircraft, currentDate, airlineName);
      
      if (event) {
        events.push(event);
        
        if (event.worldMessage) {
          worldMessages.push(event.worldMessage);
        }
      }
    }
  });
  
  return {
    events,
    warnings,
    worldMessages,
  };
}

/**
 * Рассчитать увеличенную стоимость обслуживания
 */
export function calculateIncreasedMaintenanceCost(
  aircraft: Aircraft,
  currentDate: { day: number; month: number; year: number },
  baseCost: number
): number {
  if (!isLifespanExpired(aircraft, currentDate)) {
    return baseCost;
  }
  
  const monthsOverdue = getMonthsOverdue(aircraft, currentDate);
  const multiplier = 1 + (LIFESPAN_CONFIG.MAINTENANCE_COST_MULTIPLIER - 1) * (1 + monthsOverdue * 0.1);
  
  return baseCost * multiplier;
}

/**
 * Рассчитать снижение эффективности
 */
export function calculateEfficiencyPenalty(
  aircraft: Aircraft,
  currentDate: { day: number; month: number; year: number }
): number {
  if (!isLifespanExpired(aircraft, currentDate)) {
    return 0;
  }
  
  const monthsOverdue = getMonthsOverdue(aircraft, currentDate);
  return Math.min(50, monthsOverdue * LIFESPAN_CONFIG.EFFICIENCY_DEGRADATION * 100); // Максимум 50% штраф
}

/**
 * Получить статус жизненного цикла
 */
export function getLifecycleStatus(
  aircraft: Aircraft,
  currentDate: { day: number; month: number; year: number }
): 'new' | 'good' | 'aging' | 'old' | 'critical' | 'expired' {
  const remaining = getRemainingLifespan(aircraft, currentDate);
  const totalLifespan = getAircraftLifespan(aircraft.id);
  const percentRemaining = (remaining / totalLifespan) * 100;
  
  if (remaining <= 0) {
    const monthsOverdue = Math.abs(remaining);
    if (monthsOverdue > LIFESPAN_CONFIG.CRITICAL_MONTHS_AFTER) {
      return 'expired';
    }
    return 'critical';
  }
  
  if (percentRemaining > 80) return 'new';
  if (percentRemaining > 60) return 'good';
  if (percentRemaining > 30) return 'aging';
  return 'old';
}
