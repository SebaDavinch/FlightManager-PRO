// Система динамических цен на топливо для Flight Manager: PRO

export interface FuelPriceData {
  currentPrice: number;        // Текущая цена за галлон в USD
  previousPrice: number;       // Предыдущая цена
  basePrice: number;           // Базовая цена (среднерыночная)
  priceChange: number;         // Изменение в процентах
  priceHistory: PriceHistoryEntry[];
  volatilityLevel: 'low' | 'medium' | 'high';
  trend: 'rising' | 'falling' | 'stable';
  lastUpdateTurn: number;
}

export interface PriceHistoryEntry {
  turn: number;
  date: { day: number; month: number; year: number };
  price: number;
  change: number; // В процентах относительно предыдущего периода
}

// Конфигурация системы цен на топливо
export const FUEL_PRICE_CONFIG = {
  BASE_PRICE: 3.50,              // Базовая цена за галлон (USD)
  MIN_PRICE: 2.00,               // Минимальная цена
  MAX_PRICE: 6.00,               // Максимальная цена
  
  // Вероятности изменений
  CHANGE_PROBABILITY: 0.25,      // 25% шанс изменения каждый ход
  SIGNIFICANT_CHANGE_THRESHOLD: 8, // От 8% считается значительным изменением
  
  // Диапазоны изменений
  NORMAL_CHANGE_RANGE: [-5, 5],    // Обычное колебание: ±5%
  VOLATILE_CHANGE_RANGE: [-12, 15], // Волатильное изменение: -12% до +15%
  CRISIS_CHANGE_RANGE: [12, 25],    // Кризис: +12% до +25%
  RELIEF_CHANGE_RANGE: [-15, -8],   // Облегчение: -8% до -15%
  
  // История
  HISTORY_LENGTH: 100,            // Хранить последние 100 ходов
  
  // Волатильность
  VOLATILITY_THRESHOLD_LOW: 3,    // < 3% изменение = низкая волатильность
  VOLATILITY_THRESHOLD_HIGH: 8,   // > 8% изменение = высокая волатильность
  
  // События
  CRISIS_PROBABILITY: 0.03,       // 3% шанс энергетического кризиса
  RELIEF_PROBABILITY: 0.05,       // 5% шанс значительного снижения цен
} as const;

/**
 * Инициализировать систему цен на топливо
 */
export function initializeFuelPrice(
  startTurn: number = 0,
  startDate: { day: number; month: number; year: number } = { day: 1, month: 1, year: 2020 }
): FuelPriceData {
  // Начинаем с базовой цены с небольшой вариацией ±10%
  const initialVariation = (Math.random() - 0.5) * 0.2; // -10% to +10%
  const currentPrice = FUEL_PRICE_CONFIG.BASE_PRICE * (1 + initialVariation);
  
  return {
    currentPrice,
    previousPrice: currentPrice,
    basePrice: FUEL_PRICE_CONFIG.BASE_PRICE,
    priceChange: 0,
    priceHistory: [{
      turn: startTurn,
      date: startDate,
      price: currentPrice,
      change: 0,
    }],
    volatilityLevel: 'low',
    trend: 'stable',
    lastUpdateTurn: startTurn,
  };
}

/**
 * Обновить цену на топливо для нового хода
 */
export function updateFuelPrice(
  currentData: FuelPriceData,
  newTurn: number,
  newDate: { day: number; month: number; year: number }
): {
  fuelPriceData: FuelPriceData;
  hasSignificantChange: boolean;
  newsType: 'surge' | 'drop' | 'volatility' | 'none';
} {
  // Проверяем, нужно ли обновление
  if (Math.random() > FUEL_PRICE_CONFIG.CHANGE_PROBABILITY) {
    // Нет изменения в этот ход
    return {
      fuelPriceData: {
        ...currentData,
        trend: 'stable',
        lastUpdateTurn: newTurn,
      },
      hasSignificantChange: false,
      newsType: 'none',
    };
  }
  
  let priceChangePercent: number;
  let newsType: 'surge' | 'drop' | 'volatility' | 'none' = 'none';
  
  // Определяем тип события
  const eventRoll = Math.random();
  
  if (eventRoll < FUEL_PRICE_CONFIG.CRISIS_PROBABILITY) {
    // Энергетический кризис - резкий рост цен
    priceChangePercent = 
      FUEL_PRICE_CONFIG.CRISIS_CHANGE_RANGE[0] +
      Math.random() * (FUEL_PRICE_CONFIG.CRISIS_CHANGE_RANGE[1] - FUEL_PRICE_CONFIG.CRISIS_CHANGE_RANGE[0]);
    newsType = 'surge';
  } else if (eventRoll < FUEL_PRICE_CONFIG.CRISIS_PROBABILITY + FUEL_PRICE_CONFIG.RELIEF_PROBABILITY) {
    // Облегчение на рынке - значительное падение цен
    priceChangePercent = 
      FUEL_PRICE_CONFIG.RELIEF_CHANGE_RANGE[0] +
      Math.random() * (FUEL_PRICE_CONFIG.RELIEF_CHANGE_RANGE[1] - FUEL_PRICE_CONFIG.RELIEF_CHANGE_RANGE[0]);
    newsType = 'drop';
  } else {
    // Обычные рыночные колебания
    const isVolatile = Math.random() < 0.3; // 30% шанс высокой волатильности
    const range = isVolatile 
      ? FUEL_PRICE_CONFIG.VOLATILE_CHANGE_RANGE 
      : FUEL_PRICE_CONFIG.NORMAL_CHANGE_RANGE;
    
    priceChangePercent = range[0] + Math.random() * (range[1] - range[0]);
    
    if (Math.abs(priceChangePercent) >= FUEL_PRICE_CONFIG.SIGNIFICANT_CHANGE_THRESHOLD) {
      newsType = priceChangePercent > 0 ? 'surge' : 'drop';
    } else {
      newsType = 'volatility';
    }
  }
  
  // Применяем изменение цены
  const newPrice = currentData.currentPrice * (1 + priceChangePercent / 100);
  
  // Ограничиваем цену в допустимых пределах
  const clampedPrice = Math.max(
    FUEL_PRICE_CONFIG.MIN_PRICE,
    Math.min(FUEL_PRICE_CONFIG.MAX_PRICE, newPrice)
  );
  
  // Пересчитываем реальное изменение после ограничения
  const actualChangePercent = ((clampedPrice - currentData.currentPrice) / currentData.currentPrice) * 100;
  
  // Определяем тренд
  let trend: 'rising' | 'falling' | 'stable';
  if (actualChangePercent > 2) {
    trend = 'rising';
  } else if (actualChangePercent < -2) {
    trend = 'falling';
  } else {
    trend = 'stable';
  }
  
  // Определяем уровень волатильности на основе последних 5 изменений
  const recentChanges = [...currentData.priceHistory.slice(-5), {
    turn: newTurn,
    date: newDate,
    price: clampedPrice,
    change: actualChangePercent,
  }];
  
  const avgVolatility = recentChanges.reduce((sum, entry) => sum + Math.abs(entry.change), 0) / recentChanges.length;
  
  let volatilityLevel: 'low' | 'medium' | 'high';
  if (avgVolatility < FUEL_PRICE_CONFIG.VOLATILITY_THRESHOLD_LOW) {
    volatilityLevel = 'low';
  } else if (avgVolatility < FUEL_PRICE_CONFIG.VOLATILITY_THRESHOLD_HIGH) {
    volatilityLevel = 'medium';
  } else {
    volatilityLevel = 'high';
  }
  
  // Обновляем историю
  const newHistory = [
    ...currentData.priceHistory,
    {
      turn: newTurn,
      date: newDate,
      price: clampedPrice,
      change: actualChangePercent,
    }
  ].slice(-FUEL_PRICE_CONFIG.HISTORY_LENGTH);
  
  const updatedData: FuelPriceData = {
    currentPrice: clampedPrice,
    previousPrice: currentData.currentPrice,
    basePrice: currentData.basePrice,
    priceChange: actualChangePercent,
    priceHistory: newHistory,
    volatilityLevel,
    trend,
    lastUpdateTurn: newTurn,
  };
  
  const hasSignificantChange = Math.abs(actualChangePercent) >= FUEL_PRICE_CONFIG.SIGNIFICANT_CHANGE_THRESHOLD;
  
  return {
    fuelPriceData: updatedData,
    hasSignificantChange,
    newsType: hasSignificantChange ? newsType : 'none',
  };
}

/**
 * Получить влияние цены на топливо на операционные расходы
 */
export function getFuelCostImpact(
  currentPrice: number,
  basePrice: number,
  distanceKm: number,
  aircraftFuelConsumption: number // Литров на 100 км
): {
  fuelCostPerFlight: number;
  costDifference: number; // Разница от базовой цены
  costDifferencePercent: number;
} {
  const litersPerGallon = 3.78541;
  const gallonsNeeded = (distanceKm / 100) * aircraftFuelConsumption / litersPerGallon;
  
  const fuelCostPerFlight = gallonsNeeded * currentPrice;
  const baseCost = gallonsNeeded * basePrice;
  const costDifference = fuelCostPerFlight - baseCost;
  const costDifferencePercent = (costDifference / baseCost) * 100;
  
  return {
    fuelCostPerFlight,
    costDifference,
    costDifferencePercent,
  };
}

/**
 * Рассчитать рекомендуемое изменение цены билета на основе цен на топливо
 */
export function calculateTicketPriceAdjustment(
  currentFuelPrice: number,
  baseFuelPrice: number,
  currentTicketPrice: number
): {
  recommendedPrice: number;
  adjustment: number;
  adjustmentPercent: number;
} {
  const fuelPriceChange = ((currentFuelPrice - baseFuelPrice) / baseFuelPrice) * 100;
  
  // Топливо обычно составляет 25-30% операционных расходов
  // Изменение цены топлива влияе�� на билеты примерно в 40% от своей величины
  const ticketAdjustmentPercent = fuelPriceChange * 0.4;
  
  const adjustment = (currentTicketPrice * ticketAdjustmentPercent) / 100;
  const recommendedPrice = currentTicketPrice + adjustment;
  
  return {
    recommendedPrice: Math.round(recommendedPrice),
    adjustment: Math.round(adjustment),
    adjustmentPercent: ticketAdjustmentPercent,
  };
}

/**
 * Получить цветовой индикатор для отображения тренда
 */
export function getPriceTrendColor(trend: 'rising' | 'falling' | 'stable'): {
  color: string;
  bgColor: string;
  icon: string;
} {
  switch (trend) {
    case 'rising':
      return {
        color: 'text-red-400',
        bgColor: 'bg-red-500/10',
        icon: '📈',
      };
    case 'falling':
      return {
        color: 'text-green-400',
        bgColor: 'bg-green-500/10',
        icon: '📉',
      };
    case 'stable':
      return {
        color: 'text-gray-400',
        bgColor: 'bg-gray-500/10',
        icon: '➡️',
      };
  }
}

/**
 * Получить описание волатильности
 */
export function getVolatilityDescription(
  volatilityLevel: 'low' | 'medium' | 'high',
  language: 'en' | 'ru'
): string {
  const descriptions = {
    low: {
      en: 'Stable market conditions',
      ru: 'Стабильные рыночные условия',
    },
    medium: {
      en: 'Moderate market volatility',
      ru: 'Умеренная волатильность рынка',
    },
    high: {
      en: 'High market volatility - Unpredictable prices',
      ru: 'Высокая волатильность - Непредсказуемые цены',
    },
  };
  
  return descriptions[volatilityLevel][language];
}

/**
 * Форматировать цену для отображения
 */
export function formatFuelPrice(price: number, language: 'en' | 'ru' = 'en'): string {
  if (language === 'en') {
    return `$${price.toFixed(2)}/gal`;
  } else {
    return `$${price.toFixed(2)}/галлон`;
  }
}

/**
 * Рассчитать скидку на топливо при использовании собственных резервов
 * Покупка оптом через fuel depot даёт скидку от 5% до 15% в зависимости от объёма
 */
export function getFuelDepotDiscount(
  purchaseGallons: number,
  depotCapacity: number
): { discountPercent: number; discountedPrice: (marketPrice: number) => number } {
  if (depotCapacity <= 0) return { discountPercent: 0, discountedPrice: (p) => p };
  
  // Базовая скидка 5% за наличие depot, +1% за каждые 50K capacity (макс 15%)
  const capacityBonus = Math.floor(depotCapacity / 50000);
  const discountPercent = Math.min(5 + capacityBonus, 15);
  
  return {
    discountPercent,
    discountedPrice: (marketPrice: number) => marketPrice * (1 - discountPercent / 100),
  };
}

/**
 * Рассчитать экономию на рейсе при использовании собственного топлива
 * Если у игрока есть запасы топлива, купленные по более низкой средней цене,
 * расходы на топливо считаются по средневзвешенной цене покупки вместо рыночной
 */
export function calculateFuelSavings(
  distanceKm: number,
  aircraftFuelConsumption: number, // Литров на 100 км
  marketPrice: number,
  avgPurchasePrice: number,
  currentReserveGallons: number
): {
  gallonsNeeded: number;
  marketCost: number;
  ownFuelCost: number;
  savings: number;
  savingsPercent: number;
  useOwnFuel: boolean;
} {
  const litersPerGallon = 3.78541;
  const gallonsNeeded = (distanceKm / 100) * aircraftFuelConsumption / litersPerGallon;
  const marketCost = gallonsNeeded * marketPrice;
  
  if (currentReserveGallons <= 0 || avgPurchasePrice <= 0) {
    return {
      gallonsNeeded,
      marketCost,
      ownFuelCost: marketCost,
      savings: 0,
      savingsPercent: 0,
      useOwnFuel: false,
    };
  }
  
  // Если резервов хватает на рейс полностью — считаем по средней цене покупки
  // Если частично — смешанная цена
  const ownGallons = Math.min(gallonsNeeded, currentReserveGallons);
  const marketGallons = gallonsNeeded - ownGallons;
  
  const ownFuelCost = ownGallons * avgPurchasePrice + marketGallons * marketPrice;
  const savings = marketCost - ownFuelCost;
  const savingsPercent = marketCost > 0 ? (savings / marketCost) * 100 : 0;
  
  return {
    gallonsNeeded,
    marketCost,
    ownFuelCost,
    savings: Math.max(0, savings),
    savingsPercent: Math.max(0, savingsPercent),
    useOwnFuel: ownGallons > 0,
  };
}

/**
 * Рассчитать ежедневное потребление топлива флотом
 */
export function estimateDailyFuelConsumption(
  routes: { distance: number; aircraftFuelConsumption?: number; frequency?: number }[]
): number {
  const litersPerGallon = 3.78541;
  let totalGallons = 0;
  
  for (const route of routes) {
    const consumption = route.aircraftFuelConsumption || 3000; // дефолт л/100км
    const freq = route.frequency || 1;
    const gallonsPerFlight = (route.distance / 100) * consumption / litersPerGallon;
    totalGallons += gallonsPerFlight * freq;
  }
  
  return Math.round(totalGallons);
}