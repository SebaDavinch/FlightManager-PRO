import { Aircraft } from '../data/gameData';

export interface LifecycleAnalysis {
  age: number;
  condition: number;
  efficiency: number;
  maintenanceCost: number;
  lifecycleStatus: 'new' | 'good' | 'aging' | 'old' | 'retire';
  recommendation: string;
  statusColor: string;
  shouldReplace: boolean;
  resaleValue: number;
}

/**
 * Расчет возраста самолета
 */
export function calculateAircraftAge(
  purchaseDate: { day: number; month: number; year: number },
  currentDate: { day: number; month: number; year: number },
  manufacturingYear?: number
): number {
  // Если есть дата производства, используем её
  if (manufacturingYear) {
    return currentDate.year - manufacturingYear;
  }
  
  // Иначе считаем от даты покупки
  const years = currentDate.year - purchaseDate.year;
  const months = currentDate.month - purchaseDate.month;
  const days = currentDate.day - purchaseDate.day;
  
  let ageInYears = years;
  if (months < 0 || (months === 0 && days < 0)) {
    ageInYears -= 1;
  }
  
  return Math.max(0, ageInYears);
}

/**
 * Расчет состояния самолета (condition) на основе возраста
 */
export function calculateCondition(age: number, baseCondition: number = 100): number {
  // Самолет теряет ~3-5% состояния в год
  const degradationRate = 3.5;
  const condition = baseCondition - (age * degradationRate);
  
  return Math.max(0, Math.min(100, condition));
}

/**
 * Расчет эффективности на основе возраста
 */
export function calculateEfficiency(age: number): number {
  // Новый самолет = 100% эффективность
  // Каждый год теряет ~2% эффективности
  const efficiencyLoss = age * 2;
  const efficiency = 100 - efficiencyLoss;
  
  return Math.max(40, Math.min(100, efficiency)); // минимум 40%
}

/**
 * Расчет ежемесячных расходов на обслуживание
 */
export function calculateMaintenanceCost(
  aircraft: Aircraft,
  age: number
): number {
  // Базовая стоимость обслуживания = ~0.5% от стоимости самолета в год
  const baseAnnualCost = aircraft.purchasePrice * 0.005;
  
  // С возрастом стоимость растет экспоненциально
  const ageMultiplier = 1 + (age * 0.15); // +15% за каждый год
  
  // Месячная стоимость
  const monthlyCost = (baseAnnualCost * ageMultiplier) / 12;
  
  return Math.round(monthlyCost);
}

/**
 * Определение статуса жизненного цикла
 */
export function getLifecycleStatus(
  age: number,
  condition: number
): 'new' | 'good' | 'aging' | 'old' | 'retire' {
  if (age <= 2 && condition >= 90) return 'new';
  if (age <= 8 && condition >= 70) return 'good';
  if (age <= 15 && condition >= 50) return 'aging';
  if (age <= 25 && condition >= 30) return 'old';
  return 'retire';
}

/**
 * Получить цвет статуса для UI
 */
export function getStatusColor(status: string): string {
  switch (status) {
    case 'new':
      return 'text-green-400';
    case 'good':
      return 'text-cyan-400';
    case 'aging':
      return 'text-yellow-400';
    case 'old':
      return 'text-orange-400';
    case 'retire':
      return 'text-red-400';
    default:
      return 'text-gray-400';
  }
}

/**
 * Получить цвет фона для бейджа статуса
 */
export function getStatusBgColor(status: string): string {
  switch (status) {
    case 'new':
      return 'bg-green-500/10 border-green-500/20';
    case 'good':
      return 'bg-cyan-500/10 border-cyan-500/20';
    case 'aging':
      return 'bg-yellow-500/10 border-yellow-500/20';
    case 'old':
      return 'bg-orange-500/10 border-orange-500/20';
    case 'retire':
      return 'bg-red-500/10 border-red-500/20';
    default:
      return 'bg-gray-500/10 border-gray-500/20';
  }
}

/**
 * Расчет остаточной стоимости для продажи
 */
export function calculateResaleValue(
  purchasePrice: number,
  age: number,
  condition: number
): number {
  // Базовая амортизация ~7% в год
  const depreciationRate = 0.07;
  const yearlyDepreciation = 1 - depreciationRate;
  
  // Стоимость с учетом возраста
  let value = purchasePrice * Math.pow(yearlyDepreciation, age);
  
  // Корректировка на состояние
  const conditionMultiplier = condition / 100;
  value = value * conditionMultiplier;
  
  // Минимум 10% от первоначальной стоимости
  const minValue = purchasePrice * 0.1;
  
  return Math.max(minValue, Math.round(value));
}

/**
 * Получить рекомендацию для игрока
 */
export function getRecommendation(
  age: number,
  condition: number,
  efficiency: number,
  status: string
): string {
  if (status === 'retire') {
    return 'Срочно замените! Высокие расходы на обслуживание и риски поломок.';
  }
  
  if (status === 'old') {
    return 'Рекомендуется замена. Низкая эффективность и высокие расходы.';
  }
  
  if (status === 'aging') {
    return 'Планируйте замену в ближайшие годы. Эффективность снижается.';
  }
  
  if (status === 'good') {
    return 'Самолет в хорошем состоянии. Регулярное ТО обязательно.';
  }
  
  return 'Новый самолет! Максимальная эффективность и минимальные расходы.';
}

/**
 * Полный анализ жизненного цикла самолета
 */
export function analyzeAircraftLifecycle(
  aircraft: Aircraft,
  currentDate: { day: number; month: number; year: number }
): LifecycleAnalysis {
  // Если нет даты покупки, используем текущие значения или дефолтные
  const purchaseDate = aircraft.purchaseDate || currentDate;
  
  const age = aircraft.age ?? calculateAircraftAge(
    purchaseDate,
    currentDate,
    aircraft.manufacturingYear
  );
  
  const condition = aircraft.condition ?? calculateCondition(age);
  const efficiency = aircraft.efficiency ?? calculateEfficiency(age);
  const maintenanceCost = aircraft.maintenanceCost ?? calculateMaintenanceCost(aircraft, age);
  const lifecycleStatus = aircraft.lifecycleStatus ?? getLifecycleStatus(age, condition);
  const statusColor = getStatusColor(lifecycleStatus);
  const recommendation = getRecommendation(age, condition, efficiency, lifecycleStatus);
  const shouldReplace = lifecycleStatus === 'retire' || lifecycleStatus === 'old';
  const resaleValue = calculateResaleValue(aircraft.purchasePrice, age, condition);
  
  return {
    age,
    condition,
    efficiency,
    maintenanceCost,
    lifecycleStatus,
    recommendation,
    statusColor,
    shouldReplace,
    resaleValue,
  };
}

/**
 * Обновить данные самолета с учетом прошедшего времени
 */
export function updateAircraftWithAge(
  aircraft: Aircraft,
  currentDate: { day: number; month: number; year: number }
): Aircraft {
  const analysis = analyzeAircraftLifecycle(aircraft, currentDate);
  
  return {
    ...aircraft,
    age: analysis.age,
    condition: analysis.condition,
    efficiency: analysis.efficiency,
    maintenanceCost: analysis.maintenanceCost,
    lifecycleStatus: analysis.lifecycleStatus,
  };
}

/**
 * Получить локализованный статус
 */
export function getLocalizedStatus(status: string, locale: 'en' | 'ru' = 'en'): string {
  const translations = {
    en: {
      new: 'New',
      good: 'Good',
      aging: 'Aging',
      old: 'Old',
      retire: 'Replace Now',
    },
    ru: {
      new: 'Новый',
      good: 'Хорошее',
      aging: 'Стареет',
      old: 'Старый',
      retire: 'Замените',
    },
  };
  
  return translations[locale][status as keyof typeof translations.en] || status;
}
