/**
 * ИСТОРИЧЕСКАЯ БАЗА ИГРОВЫХ СОБЫТИЙ
 * Реальные события с точными датами, городами и повторением по годам
 */

export interface HistoricalEventOccurrence {
  year: number;
  city: string;
  airportCode: string;
  country: string;
  // Дополнительная информация для некоторых событий
  details?: string;
}

export interface EventTemplate {
  id: string;
  name: string;
  icon: string;
  category: 'sports' | 'culture' | 'festival' | 'business' | 'religious';
  description: string;
  // Базовые параметры влияния
  baseDemandMultiplier: number; // 1.5 = +50%
  baseDuration: number; // дней
  // Тип повторения
  recurrence: 'annual' | 'biennial' | 'quadrennial' | 'irregular';
  // Месяц и день начала (для ежегодных)
  startMonth?: number;
  startDay?: number;
  endMonth?: number;
  endDay?: number;
  // Исторические данные о проведении
  historicalOccurrences: HistoricalEventOccurrence[];
}

/**
 * ПОЛНАЯ БАЗА ИСТОРИЧЕСКИХ СОБЫТИЙ
 */
export const historicalEventTemplates: EventTemplate[] = [
  // ============================================
  // ЛЕТНИЕ ОЛИМПИЙСКИЕ ИГРЫ (каждые 4 года)
  // ============================================
  {
    id: 'summer-olympics',
    name: 'Summer Olympic Games',
    icon: '🏅',
    category: 'sports',
    description: 'The world\'s premier sporting event',
    baseDemandMultiplier: 3.0,
    baseDuration: 17,
    recurrence: 'quadrennial',
    startMonth: 7,
    startDay: 23,
    endMonth: 8,
    endDay: 8,
    historicalOccurrences: [
      { year: 2000, city: 'Sydney', airportCode: 'SYD', country: 'AU', details: 'XXVII Olympiad' },
      { year: 2004, city: 'Athens', airportCode: 'ATH', country: 'GR', details: 'XXVIII Olympiad' },
      { year: 2008, city: 'Beijing', airportCode: 'PEK', country: 'CN', details: 'XXIX Olympiad' },
      { year: 2012, city: 'London', airportCode: 'LHR', country: 'GB', details: 'XXX Olympiad' },
      { year: 2016, city: 'Rio de Janeiro', airportCode: 'GIG', country: 'BR', details: 'XXXI Olympiad' },
      { year: 2020, city: 'Tokyo', airportCode: 'NRT', country: 'JP', details: 'XXXII Olympiad (held 2021)' },
      { year: 2024, city: 'Paris', airportCode: 'CDG', country: 'FR', details: 'XXXIII Olympiad' },
      { year: 2028, city: 'Los Angeles', airportCode: 'LAX', country: 'US', details: 'XXXIV Olympiad' },
      { year: 2032, city: 'Brisbane', airportCode: 'BNE', country: 'AU', details: 'XXXV Olympiad' },
    ],
  },

  // ============================================
  // ЗИМНИЕ ОЛИМПИЙСКИЕ ИГРЫ (каждые 4 года)
  // ============================================
  {
    id: 'winter-olympics',
    name: 'Winter Olympic Games',
    icon: '⛷️',
    category: 'sports',
    description: 'Winter sports spectacular',
    baseDemandMultiplier: 2.5,
    baseDuration: 16,
    recurrence: 'quadrennial',
    startMonth: 2,
    startDay: 4,
    endMonth: 2,
    endDay: 20,
    historicalOccurrences: [
      { year: 2002, city: 'Salt Lake City', airportCode: 'SLC', country: 'US', details: 'XIX Winter Games' },
      { year: 2006, city: 'Turin', airportCode: 'TRN', country: 'IT', details: 'XX Winter Games' },
      { year: 2010, city: 'Vancouver', airportCode: 'YVR', country: 'CA', details: 'XXI Winter Games' },
      { year: 2014, city: 'Sochi', airportCode: 'AER', country: 'RU', details: 'XXII Winter Games' },
      { year: 2018, city: 'Pyeongchang', airportCode: 'ICN', country: 'KR', details: 'XXIII Winter Games' },
      { year: 2022, city: 'Beijing', airportCode: 'PEK', country: 'CN', details: 'XXIV Winter Games' },
      { year: 2026, city: 'Milan', airportCode: 'MXP', country: 'IT', details: 'XXV Winter Games' },
      { year: 2030, city: 'TBD', airportCode: 'TBD', country: 'TBD', details: 'XXVI Winter Games' },
    ],
  },

  // ============================================
  // ЧЕМПИОНАТ МИРА ПО ФУТБОЛУ (каждые 4 года)
  // ============================================
  {
    id: 'fifa-world-cup',
    name: 'FIFA World Cup',
    icon: '⚽',
    category: 'sports',
    description: 'Football\'s greatest tournament',
    baseDemandMultiplier: 2.8,
    baseDuration: 30,
    recurrence: 'quadrennial',
    startMonth: 6,
    startDay: 14,
    endMonth: 7,
    endDay: 15,
    historicalOccurrences: [
      { year: 2002, city: 'Seoul/Tokyo', airportCode: 'ICN', country: 'KR/JP', details: 'Co-hosted' },
      { year: 2006, city: 'Berlin', airportCode: 'TXL', country: 'DE', details: '18th FIFA World Cup' },
      { year: 2010, city: 'Johannesburg', airportCode: 'JNB', country: 'ZA', details: '19th FIFA World Cup' },
      { year: 2014, city: 'Rio de Janeiro', airportCode: 'GIG', country: 'BR', details: '20th FIFA World Cup' },
      { year: 2018, city: 'Moscow', airportCode: 'SVO', country: 'RU', details: '21st FIFA World Cup' },
      { year: 2022, city: 'Doha', airportCode: 'DOH', country: 'QA', details: '22nd FIFA World Cup' },
      { year: 2026, city: 'Multiple', airportCode: 'JFK', country: 'US/CA/MX', details: 'First 48-team tournament' },
      { year: 2030, city: 'Multiple', airportCode: 'MAD', country: 'ES/PT/MA', details: 'Centenary celebration' },
    ],
  },

  // ============================================
  // ЕВРОВИДЕНИЕ (каждый год)
  // ============================================
  {
    id: 'eurovision',
    name: 'Eurovision Song Contest',
    icon: '🎭',
    category: 'culture',
    description: 'Europe\'s biggest music competition',
    baseDemandMultiplier: 1.8,
    baseDuration: 7,
    recurrence: 'annual',
    startMonth: 5,
    startDay: 10,
    endMonth: 5,
    endDay: 16,
    historicalOccurrences: [
      { year: 2010, city: 'Oslo', airportCode: 'OSL', country: 'NO' },
      { year: 2011, city: 'Düsseldorf', airportCode: 'DUS', country: 'DE' },
      { year: 2012, city: 'Baku', airportCode: 'GYD', country: 'AZ' },
      { year: 2013, city: 'Malmö', airportCode: 'MMX', country: 'SE' },
      { year: 2014, city: 'Copenhagen', airportCode: 'CPH', country: 'DK' },
      { year: 2015, city: 'Vienna', airportCode: 'VIE', country: 'AT' },
      { year: 2016, city: 'Stockholm', airportCode: 'ARN', country: 'SE' },
      { year: 2017, city: 'Kiev', airportCode: 'KBP', country: 'UA' },
      { year: 2018, city: 'Lisbon', airportCode: 'LIS', country: 'PT' },
      { year: 2019, city: 'Tel Aviv', airportCode: 'TLV', country: 'IL' },
      { year: 2021, city: 'Rotterdam', airportCode: 'AMS', country: 'NL' },
      { year: 2022, city: 'Turin', airportCode: 'TRN', country: 'IT' },
      { year: 2023, city: 'Liverpool', airportCode: 'LPL', country: 'GB' },
      { year: 2024, city: 'Malmö', airportCode: 'MMX', country: 'SE' },
      { year: 2025, city: 'Basel', airportCode: 'BSL', country: 'CH' },
      { year: 2026, city: 'TBD', airportCode: 'TBD', country: 'TBD' },
    ],
  },

  // ============================================
  // ОКТОБЕРФЕСТ (каждый год)
  // ============================================
  {
    id: 'oktoberfest',
    name: 'Oktoberfest',
    icon: '🍺',
    category: 'festival',
    description: 'World\'s largest beer festival',
    baseDemandMultiplier: 1.6,
    baseDuration: 16,
    recurrence: 'annual',
    startMonth: 9,
    startDay: 16,
    endMonth: 10,
    endDay: 3,
    historicalOccurrences: [
      { year: 2010, city: 'Munich', airportCode: 'MUC', country: 'DE' },
      { year: 2011, city: 'Munich', airportCode: 'MUC', country: 'DE' },
      { year: 2012, city: 'Munich', airportCode: 'MUC', country: 'DE' },
      { year: 2013, city: 'Munich', airportCode: 'MUC', country: 'DE' },
      { year: 2014, city: 'Munich', airportCode: 'MUC', country: 'DE' },
      { year: 2015, city: 'Munich', airportCode: 'MUC', country: 'DE' },
      { year: 2016, city: 'Munich', airportCode: 'MUC', country: 'DE' },
      { year: 2017, city: 'Munich', airportCode: 'MUC', country: 'DE' },
      { year: 2018, city: 'Munich', airportCode: 'MUC', country: 'DE' },
      { year: 2019, city: 'Munich', airportCode: 'MUC', country: 'DE' },
      { year: 2021, city: 'Munich', airportCode: 'MUC', country: 'DE' },
      { year: 2022, city: 'Munich', airportCode: 'MUC', country: 'DE' },
      { year: 2023, city: 'Munich', airportCode: 'MUC', country: 'DE' },
      { year: 2024, city: 'Munich', airportCode: 'MUC', country: 'DE' },
      { year: 2025, city: 'Munich', airportCode: 'MUC', country: 'DE' },
      { year: 2026, city: 'Munich', airportCode: 'MUC', country: 'DE' },
    ],
  },

  // ============================================
  // ФОРМУЛА 1 - МОНАКО (каждый год)
  // ============================================
  {
    id: 'monaco-grand-prix',
    name: 'Monaco Grand Prix',
    icon: '🏎️',
    category: 'sports',
    description: 'The jewel in F1\'s crown',
    baseDemandMultiplier: 1.9,
    baseDuration: 4,
    recurrence: 'annual',
    startMonth: 5,
    startDay: 23,
    endMonth: 5,
    endDay: 26,
    historicalOccurrences: [
      { year: 2010, city: 'Monaco', airportCode: 'NCE', country: 'MC' },
      { year: 2011, city: 'Monaco', airportCode: 'NCE', country: 'MC' },
      { year: 2012, city: 'Monaco', airportCode: 'NCE', country: 'MC' },
      { year: 2013, city: 'Monaco', airportCode: 'NCE', country: 'MC' },
      { year: 2014, city: 'Monaco', airportCode: 'NCE', country: 'MC' },
      { year: 2015, city: 'Monaco', airportCode: 'NCE', country: 'MC' },
      { year: 2016, city: 'Monaco', airportCode: 'NCE', country: 'MC' },
      { year: 2017, city: 'Monaco', airportCode: 'NCE', country: 'MC' },
      { year: 2018, city: 'Monaco', airportCode: 'NCE', country: 'MC' },
      { year: 2019, city: 'Monaco', airportCode: 'NCE', country: 'MC' },
      { year: 2021, city: 'Monaco', airportCode: 'NCE', country: 'MC' },
      { year: 2022, city: 'Monaco', airportCode: 'NCE', country: 'MC' },
      { year: 2023, city: 'Monaco', airportCode: 'NCE', country: 'MC' },
      { year: 2024, city: 'Monaco', airportCode: 'NCE', country: 'MC' },
      { year: 2025, city: 'Monaco', airportCode: 'NCE', country: 'MC' },
      { year: 2026, city: 'Monaco', airportCode: 'NCE', country: 'MC' },
    ],
  },

  // ============================================
  // КАННСКИЙ КИНОФЕСТИВАЛЬ (каждый год)
  // ============================================
  {
    id: 'cannes-film-festival',
    name: 'Cannes Film Festival',
    icon: '🎬',
    category: 'culture',
    description: 'World\'s most prestigious film festival',
    baseDemandMultiplier: 1.7,
    baseDuration: 12,
    recurrence: 'annual',
    startMonth: 5,
    startDay: 14,
    endMonth: 5,
    endDay: 25,
    historicalOccurrences: [
      { year: 2010, city: 'Cannes', airportCode: 'NCE', country: 'FR' },
      { year: 2011, city: 'Cannes', airportCode: 'NCE', country: 'FR' },
      { year: 2012, city: 'Cannes', airportCode: 'NCE', country: 'FR' },
      { year: 2013, city: 'Cannes', airportCode: 'NCE', country: 'FR' },
      { year: 2014, city: 'Cannes', airportCode: 'NCE', country: 'FR' },
      { year: 2015, city: 'Cannes', airportCode: 'NCE', country: 'FR' },
      { year: 2016, city: 'Cannes', airportCode: 'NCE', country: 'FR' },
      { year: 2017, city: 'Cannes', airportCode: 'NCE', country: 'FR' },
      { year: 2018, city: 'Cannes', airportCode: 'NCE', country: 'FR' },
      { year: 2019, city: 'Cannes', airportCode: 'NCE', country: 'FR' },
      { year: 2021, city: 'Cannes', airportCode: 'NCE', country: 'FR' },
      { year: 2022, city: 'Cannes', airportCode: 'NCE', country: 'FR' },
      { year: 2023, city: 'Cannes', airportCode: 'NCE', country: 'FR' },
      { year: 2024, city: 'Cannes', airportCode: 'NCE', country: 'FR' },
      { year: 2025, city: 'Cannes', airportCode: 'NCE', country: 'FR' },
      { year: 2026, city: 'Cannes', airportCode: 'NCE', country: 'FR' },
    ],
  },

  // ============================================
  // ЦВЕТЕНИЕ САКУРЫ В ЯПОНИИ (каждый год)
  // ============================================
  {
    id: 'cherry-blossom-season',
    name: 'Cherry Blossom Season',
    icon: '🌸',
    category: 'culture',
    description: 'Japan\'s iconic sakura viewing season',
    baseDemandMultiplier: 1.5,
    baseDuration: 21,
    recurrence: 'annual',
    startMonth: 3,
    startDay: 20,
    endMonth: 4,
    endDay: 10,
    historicalOccurrences: [
      { year: 2010, city: 'Tokyo', airportCode: 'NRT', country: 'JP' },
      { year: 2011, city: 'Tokyo', airportCode: 'NRT', country: 'JP' },
      { year: 2012, city: 'Tokyo', airportCode: 'NRT', country: 'JP' },
      { year: 2013, city: 'Tokyo', airportCode: 'NRT', country: 'JP' },
      { year: 2014, city: 'Tokyo', airportCode: 'NRT', country: 'JP' },
      { year: 2015, city: 'Tokyo', airportCode: 'NRT', country: 'JP' },
      { year: 2016, city: 'Tokyo', airportCode: 'NRT', country: 'JP' },
      { year: 2017, city: 'Tokyo', airportCode: 'NRT', country: 'JP' },
      { year: 2018, city: 'Tokyo', airportCode: 'NRT', country: 'JP' },
      { year: 2019, city: 'Tokyo', airportCode: 'NRT', country: 'JP' },
      { year: 2020, city: 'Tokyo', airportCode: 'NRT', country: 'JP' },
      { year: 2021, city: 'Tokyo', airportCode: 'NRT', country: 'JP' },
      { year: 2022, city: 'Tokyo', airportCode: 'NRT', country: 'JP' },
      { year: 2023, city: 'Tokyo', airportCode: 'NRT', country: 'JP' },
      { year: 2024, city: 'Tokyo', airportCode: 'NRT', country: 'JP' },
      { year: 2025, city: 'Tokyo', airportCode: 'NRT', country: 'JP' },
      { year: 2026, city: 'Tokyo', airportCode: 'NRT', country: 'JP' },
    ],
  },

  // ============================================
  // ART BASEL (каждый год - 3 города)
  // ============================================
  {
    id: 'art-basel-basel',
    name: 'Art Basel',
    icon: '🎨',
    category: 'culture',
    description: 'Premier international art fair',
    baseDemandMultiplier: 1.4,
    baseDuration: 6,
    recurrence: 'annual',
    startMonth: 6,
    startDay: 13,
    endMonth: 6,
    endDay: 18,
    historicalOccurrences: [
      { year: 2010, city: 'Basel', airportCode: 'BSL', country: 'CH' },
      { year: 2011, city: 'Basel', airportCode: 'BSL', country: 'CH' },
      { year: 2012, city: 'Basel', airportCode: 'BSL', country: 'CH' },
      { year: 2013, city: 'Basel', airportCode: 'BSL', country: 'CH' },
      { year: 2014, city: 'Basel', airportCode: 'BSL', country: 'CH' },
      { year: 2015, city: 'Basel', airportCode: 'BSL', country: 'CH' },
      { year: 2016, city: 'Basel', airportCode: 'BSL', country: 'CH' },
      { year: 2017, city: 'Basel', airportCode: 'BSL', country: 'CH' },
      { year: 2018, city: 'Basel', airportCode: 'BSL', country: 'CH' },
      { year: 2019, city: 'Basel', airportCode: 'BSL', country: 'CH' },
      { year: 2021, city: 'Basel', airportCode: 'BSL', country: 'CH' },
      { year: 2022, city: 'Basel', airportCode: 'BSL', country: 'CH' },
      { year: 2023, city: 'Basel', airportCode: 'BSL', country: 'CH' },
      { year: 2024, city: 'Basel', airportCode: 'BSL', country: 'CH' },
      { year: 2025, city: 'Basel', airportCode: 'BSL', country: 'CH' },
      { year: 2026, city: 'Basel', airportCode: 'BSL', country: 'CH' },
    ],
  },

  {
    id: 'art-basel-miami',
    name: 'Art Basel Miami Beach',
    icon: '🎨',
    category: 'culture',
    description: 'American edition of Art Basel',
    baseDemandMultiplier: 1.5,
    baseDuration: 5,
    recurrence: 'annual',
    startMonth: 12,
    startDay: 6,
    endMonth: 12,
    endDay: 10,
    historicalOccurrences: [
      { year: 2010, city: 'Miami', airportCode: 'MIA', country: 'US' },
      { year: 2011, city: 'Miami', airportCode: 'MIA', country: 'US' },
      { year: 2012, city: 'Miami', airportCode: 'MIA', country: 'US' },
      { year: 2013, city: 'Miami', airportCode: 'MIA', country: 'US' },
      { year: 2014, city: 'Miami', airportCode: 'MIA', country: 'US' },
      { year: 2015, city: 'Miami', airportCode: 'MIA', country: 'US' },
      { year: 2016, city: 'Miami', airportCode: 'MIA', country: 'US' },
      { year: 2017, city: 'Miami', airportCode: 'MIA', country: 'US' },
      { year: 2018, city: 'Miami', airportCode: 'MIA', country: 'US' },
      { year: 2019, city: 'Miami', airportCode: 'MIA', country: 'US' },
      { year: 2021, city: 'Miami', airportCode: 'MIA', country: 'US' },
      { year: 2022, city: 'Miami', airportCode: 'MIA', country: 'US' },
      { year: 2023, city: 'Miami', airportCode: 'MIA', country: 'US' },
      { year: 2024, city: 'Miami', airportCode: 'MIA', country: 'US' },
      { year: 2025, city: 'Miami', airportCode: 'MIA', country: 'US' },
      { year: 2026, city: 'Miami', airportCode: 'MIA', country: 'US' },
    ],
  },

  // ============================================
  // ДАВОССКИЙ ЭКОНОМИЧЕСКИЙ ФОРУМ (каждый год)
  // ============================================
  {
    id: 'wef-davos',
    name: 'World Economic Forum',
    icon: '💼',
    category: 'business',
    description: 'Annual meeting of global leaders',
    baseDemandMultiplier: 1.3,
    baseDuration: 5,
    recurrence: 'annual',
    startMonth: 1,
    startDay: 16,
    endMonth: 1,
    endDay: 20,
    historicalOccurrences: [
      { year: 2010, city: 'Davos', airportCode: 'ZRH', country: 'CH' },
      { year: 2011, city: 'Davos', airportCode: 'ZRH', country: 'CH' },
      { year: 2012, city: 'Davos', airportCode: 'ZRH', country: 'CH' },
      { year: 2013, city: 'Davos', airportCode: 'ZRH', country: 'CH' },
      { year: 2014, city: 'Davos', airportCode: 'ZRH', country: 'CH' },
      { year: 2015, city: 'Davos', airportCode: 'ZRH', country: 'CH' },
      { year: 2016, city: 'Davos', airportCode: 'ZRH', country: 'CH' },
      { year: 2017, city: 'Davos', airportCode: 'ZRH', country: 'CH' },
      { year: 2018, city: 'Davos', airportCode: 'ZRH', country: 'CH' },
      { year: 2019, city: 'Davos', airportCode: 'ZRH', country: 'CH' },
      { year: 2020, city: 'Davos', airportCode: 'ZRH', country: 'CH' },
      { year: 2022, city: 'Davos', airportCode: 'ZRH', country: 'CH' },
      { year: 2023, city: 'Davos', airportCode: 'ZRH', country: 'CH' },
      { year: 2024, city: 'Davos', airportCode: 'ZRH', country: 'CH' },
      { year: 2025, city: 'Davos', airportCode: 'ZRH', country: 'CH' },
      { year: 2026, city: 'Davos', airportCode: 'ZRH', country: 'CH' },
    ],
  },

  // ============================================
  // КАРНАВАЛ В РИО (каждый год)
  // ============================================
  {
    id: 'rio-carnival',
    name: 'Rio Carnival',
    icon: '🎉',
    category: 'festival',
    description: 'World\'s largest carnival celebration',
    baseDemandMultiplier: 2.0,
    baseDuration: 5,
    recurrence: 'annual',
    startMonth: 2,
    startDay: 21,
    endMonth: 2,
    endDay: 25,
    historicalOccurrences: [
      { year: 2010, city: 'Rio de Janeiro', airportCode: 'GIG', country: 'BR' },
      { year: 2011, city: 'Rio de Janeiro', airportCode: 'GIG', country: 'BR' },
      { year: 2012, city: 'Rio de Janeiro', airportCode: 'GIG', country: 'BR' },
      { year: 2013, city: 'Rio de Janeiro', airportCode: 'GIG', country: 'BR' },
      { year: 2014, city: 'Rio de Janeiro', airportCode: 'GIG', country: 'BR' },
      { year: 2015, city: 'Rio de Janeiro', airportCode: 'GIG', country: 'BR' },
      { year: 2016, city: 'Rio de Janeiro', airportCode: 'GIG', country: 'BR' },
      { year: 2017, city: 'Rio de Janeiro', airportCode: 'GIG', country: 'BR' },
      { year: 2018, city: 'Rio de Janeiro', airportCode: 'GIG', country: 'BR' },
      { year: 2019, city: 'Rio de Janeiro', airportCode: 'GIG', country: 'BR' },
      { year: 2020, city: 'Rio de Janeiro', airportCode: 'GIG', country: 'BR' },
      { year: 2022, city: 'Rio de Janeiro', airportCode: 'GIG', country: 'BR' },
      { year: 2023, city: 'Rio de Janeiro', airportCode: 'GIG', country: 'BR' },
      { year: 2024, city: 'Rio de Janeiro', airportCode: 'GIG', country: 'BR' },
      { year: 2025, city: 'Rio de Janeiro', airportCode: 'GIG', country: 'BR' },
      { year: 2026, city: 'Rio de Janeiro', airportCode: 'GIG', country: 'BR' },
    ],
  },

  // ============================================
  // ВЕНЕЦИАНСКИЙ БИЕННАЛЕ (каждые 2 года)
  // ============================================
  {
    id: 'venice-biennale',
    name: 'Venice Biennale',
    icon: '🎭',
    category: 'culture',
    description: 'International art exhibition',
    baseDemandMultiplier: 1.4,
    baseDuration: 180,
    recurrence: 'biennial',
    startMonth: 5,
    startDay: 11,
    endMonth: 11,
    endDay: 24,
    historicalOccurrences: [
      { year: 2011, city: 'Venice', airportCode: 'VCE', country: 'IT', details: '54th edition' },
      { year: 2013, city: 'Venice', airportCode: 'VCE', country: 'IT', details: '55th edition' },
      { year: 2015, city: 'Venice', airportCode: 'VCE', country: 'IT', details: '56th edition' },
      { year: 2017, city: 'Venice', airportCode: 'VCE', country: 'IT', details: '57th edition' },
      { year: 2019, city: 'Venice', airportCode: 'VCE', country: 'IT', details: '58th edition' },
      { year: 2022, city: 'Venice', airportCode: 'VCE', country: 'IT', details: '59th edition' },
      { year: 2024, city: 'Venice', airportCode: 'VCE', country: 'IT', details: '60th edition' },
      { year: 2026, city: 'Venice', airportCode: 'VCE', country: 'IT', details: '61st edition' },
    ],
  },

  // ============================================
  // ХАДЖ (каждый год, исламский календарь)
  // ============================================
  {
    id: 'hajj',
    name: 'Hajj Pilgrimage',
    icon: '🕋',
    category: 'religious',
    description: 'Annual Islamic pilgrimage to Mecca',
    baseDemandMultiplier: 3.5,
    baseDuration: 10,
    recurrence: 'annual',
    startMonth: 7,
    startDay: 15,
    endMonth: 7,
    endDay: 25,
    historicalOccurrences: [
      { year: 2010, city: 'Mecca', airportCode: 'JED', country: 'SA', details: '2-3 million pilgrims' },
      { year: 2011, city: 'Mecca', airportCode: 'JED', country: 'SA', details: '2-3 million pilgrims' },
      { year: 2012, city: 'Mecca', airportCode: 'JED', country: 'SA', details: '2-3 million pilgrims' },
      { year: 2013, city: 'Mecca', airportCode: 'JED', country: 'SA', details: '2-3 million pilgrims' },
      { year: 2014, city: 'Mecca', airportCode: 'JED', country: 'SA', details: '2-3 million pilgrims' },
      { year: 2015, city: 'Mecca', airportCode: 'JED', country: 'SA', details: '2-3 million pilgrims' },
      { year: 2016, city: 'Mecca', airportCode: 'JED', country: 'SA', details: '2-3 million pilgrims' },
      { year: 2017, city: 'Mecca', airportCode: 'JED', country: 'SA', details: '2-3 million pilgrims' },
      { year: 2018, city: 'Mecca', airportCode: 'JED', country: 'SA', details: '2-3 million pilgrims' },
      { year: 2019, city: 'Mecca', airportCode: 'JED', country: 'SA', details: '2-3 million pilgrims' },
      { year: 2020, city: 'Mecca', airportCode: 'JED', country: 'SA', details: 'Limited due to COVID' },
      { year: 2021, city: 'Mecca', airportCode: 'JED', country: 'SA', details: 'Limited due to COVID' },
      { year: 2022, city: 'Mecca', airportCode: 'JED', country: 'SA', details: '2-3 million pilgrims' },
      { year: 2023, city: 'Mecca', airportCode: 'JED', country: 'SA', details: '2-3 million pilgrims' },
      { year: 2024, city: 'Mecca', airportCode: 'JED', country: 'SA', details: '2-3 million pilgrims' },
      { year: 2025, city: 'Mecca', airportCode: 'JED', country: 'SA', details: '2-3 million pilgrims' },
      { year: 2026, city: 'Mecca', airportCode: 'JED', country: 'SA', details: '2-3 million pilgrims' },
    ],
  },

  // ============================================
  // РОЖДЕСТВО (каждый год - туристические хабы)
  // ============================================
  {
    id: 'christmas-season',
    name: 'Christmas Season',
    icon: '🎄',
    category: 'festival',
    description: 'Global holiday travel peak',
    baseDemandMultiplier: 2.5,
    baseDuration: 14,
    recurrence: 'annual',
    startMonth: 12,
    startDay: 18,
    endMonth: 12,
    endDay: 31,
    historicalOccurrences: [
      { year: 2010, city: 'Global', airportCode: 'LHR', country: 'Global' },
      { year: 2011, city: 'Global', airportCode: 'LHR', country: 'Global' },
      { year: 2012, city: 'Global', airportCode: 'LHR', country: 'Global' },
      { year: 2013, city: 'Global', airportCode: 'LHR', country: 'Global' },
      { year: 2014, city: 'Global', airportCode: 'LHR', country: 'Global' },
      { year: 2015, city: 'Global', airportCode: 'LHR', country: 'Global' },
      { year: 2016, city: 'Global', airportCode: 'LHR', country: 'Global' },
      { year: 2017, city: 'Global', airportCode: 'LHR', country: 'Global' },
      { year: 2018, city: 'Global', airportCode: 'LHR', country: 'Global' },
      { year: 2019, city: 'Global', airportCode: 'LHR', country: 'Global' },
      { year: 2020, city: 'Global', airportCode: 'LHR', country: 'Global' },
      { year: 2021, city: 'Global', airportCode: 'LHR', country: 'Global' },
      { year: 2022, city: 'Global', airportCode: 'LHR', country: 'Global' },
      { year: 2023, city: 'Global', airportCode: 'LHR', country: 'Global' },
      { year: 2024, city: 'Global', airportCode: 'LHR', country: 'Global' },
      { year: 2025, city: 'Global', airportCode: 'LHR', country: 'Global' },
      { year: 2026, city: 'Global', airportCode: 'LHR', country: 'Global' },
    ],
  },

  // ============================================
  // НОВЫЙ ГОД В ДУБАЕ (каждый год)
  // ============================================
  {
    id: 'dubai-new-year',
    name: 'Dubai New Year Celebration',
    icon: '🎆',
    category: 'festival',
    description: 'World\'s most spectacular NYE fireworks',
    baseDemandMultiplier: 2.2,
    baseDuration: 7,
    recurrence: 'annual',
    startMonth: 12,
    startDay: 28,
    endMonth: 1,
    endDay: 3,
    historicalOccurrences: [
      { year: 2010, city: 'Dubai', airportCode: 'DXB', country: 'AE' },
      { year: 2011, city: 'Dubai', airportCode: 'DXB', country: 'AE' },
      { year: 2012, city: 'Dubai', airportCode: 'DXB', country: 'AE' },
      { year: 2013, city: 'Dubai', airportCode: 'DXB', country: 'AE' },
      { year: 2014, city: 'Dubai', airportCode: 'DXB', country: 'AE' },
      { year: 2015, city: 'Dubai', airportCode: 'DXB', country: 'AE' },
      { year: 2016, city: 'Dubai', airportCode: 'DXB', country: 'AE' },
      { year: 2017, city: 'Dubai', airportCode: 'DXB', country: 'AE' },
      { year: 2018, city: 'Dubai', airportCode: 'DXB', country: 'AE' },
      { year: 2019, city: 'Dubai', airportCode: 'DXB', country: 'AE' },
      { year: 2020, city: 'Dubai', airportCode: 'DXB', country: 'AE' },
      { year: 2021, city: 'Dubai', airportCode: 'DXB', country: 'AE' },
      { year: 2022, city: 'Dubai', airportCode: 'DXB', country: 'AE' },
      { year: 2023, city: 'Dubai', airportCode: 'DXB', country: 'AE' },
      { year: 2024, city: 'Dubai', airportCode: 'DXB', country: 'AE' },
      { year: 2025, city: 'Dubai', airportCode: 'DXB', country: 'AE' },
      { year: 2026, city: 'Dubai', airportCode: 'DXB', country: 'AE' },
    ],
  },

  // ============================================
  // КИТАЙСКИЙ НОВЫЙ ГОД (каждый год)
  // ============================================
  {
    id: 'chinese-new-year',
    name: 'Chinese New Year',
    icon: '🏮',
    category: 'festival',
    description: 'World\'s largest human migration',
    baseDemandMultiplier: 3.0,
    baseDuration: 15,
    recurrence: 'annual',
    startMonth: 1,
    startDay: 28,
    endMonth: 2,
    endDay: 11,
    historicalOccurrences: [
      { year: 2010, city: 'Beijing', airportCode: 'PEK', country: 'CN' },
      { year: 2011, city: 'Beijing', airportCode: 'PEK', country: 'CN' },
      { year: 2012, city: 'Beijing', airportCode: 'PEK', country: 'CN' },
      { year: 2013, city: 'Beijing', airportCode: 'PEK', country: 'CN' },
      { year: 2014, city: 'Beijing', airportCode: 'PEK', country: 'CN' },
      { year: 2015, city: 'Beijing', airportCode: 'PEK', country: 'CN' },
      { year: 2016, city: 'Beijing', airportCode: 'PEK', country: 'CN' },
      { year: 2017, city: 'Beijing', airportCode: 'PEK', country: 'CN' },
      { year: 2018, city: 'Beijing', airportCode: 'PEK', country: 'CN' },
      { year: 2019, city: 'Beijing', airportCode: 'PEK', country: 'CN' },
      { year: 2020, city: 'Beijing', airportCode: 'PEK', country: 'CN' },
      { year: 2021, city: 'Beijing', airportCode: 'PEK', country: 'CN' },
      { year: 2022, city: 'Beijing', airportCode: 'PEK', country: 'CN' },
      { year: 2023, city: 'Beijing', airportCode: 'PEK', country: 'CN' },
      { year: 2024, city: 'Beijing', airportCode: 'PEK', country: 'CN' },
      { year: 2025, city: 'Beijing', airportCode: 'PEK', country: 'CN' },
      { year: 2026, city: 'Beijing', airportCode: 'PEK', country: 'CN' },
    ],
  },
];

/**
 * ФУНКЦИЯ: Получить активные события для конкретной даты
 */
export function getActiveEventsForDate(date: { day: number; month: number; year: number }) {
  const activeEvents: Array<{
    template: EventTemplate;
    occurrence: HistoricalEventOccurrence;
    daysRemaining: number;
  }> = [];

  for (const template of historicalEventTemplates) {
    // Найти соответствие для данного года
    const occurrence = template.historicalOccurrences.find(occ => occ.year === date.year);
    
    if (!occurrence || occurrence.airportCode === 'TBD') {
      continue;
    }

    // Проверить, попадает ли текущая дата в период события
    const startDate = new Date(date.year, (template.startMonth || 1) - 1, template.startDay || 1);
    const endDate = new Date(date.year, (template.endMonth || template.startMonth || 1) - 1, (template.endDay || template.startDay || 1));
    const currentDate = new Date(date.year, date.month - 1, date.day);

    if (currentDate >= startDate && currentDate <= endDate) {
      const daysRemaining = Math.ceil((endDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24));
      
      activeEvents.push({
        template,
        occurrence,
        daysRemaining: Math.max(0, daysRemaining),
      });
    }
  }

  return activeEvents;
}

/**
 * ФУНКЦИЯ: Получить предстоящие события (следующие 90 дней)
 */
export function getUpcomingEvents(date: { day: number; month: number; year: number }, daysAhead: number = 90) {
  const upcomingEvents: Array<{
    template: EventTemplate;
    occurrence: HistoricalEventOccurrence;
    daysUntil: number;
  }> = [];

  const currentDate = new Date(date.year, date.month - 1, date.day);

  for (const template of historicalEventTemplates) {
    const occurrence = template.historicalOccurrences.find(occ => occ.year === date.year);
    
    if (!occurrence || occurrence.airportCode === 'TBD') {
      continue;
    }

    const startDate = new Date(date.year, (template.startMonth || 1) - 1, template.startDay || 1);
    
    if (startDate > currentDate) {
      const daysUntil = Math.ceil((startDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysUntil <= daysAhead) {
        upcomingEvents.push({
          template,
          occurrence,
          daysUntil,
        });
      }
    }
  }

  // Сортировка по близости
  return upcomingEvents.sort((a, b) => a.daysUntil - b.daysUntil);
}

/**
 * ФУНКЦИЯ: Получить все события за год
 */
export function getEventsForYear(year: number) {
  const yearEvents: Array<{
    template: EventTemplate;
    occurrence: HistoricalEventOccurrence;
  }> = [];

  for (const template of historicalEventTemplates) {
    const occurrence = template.historicalOccurrences.find(occ => occ.year === year);
    
    if (occurrence && occurrence.airportCode !== 'TBD') {
      yearEvents.push({
        template,
        occurrence,
      });
    }
  }

  return yearEvents;
}

/**
 * ФУНКЦИЯ: Статистика по событиям
 */
export function getEventsStatistics() {
  return {
    totalTemplates: historicalEventTemplates.length,
    byCategory: {
      sports: historicalEventTemplates.filter(t => t.category === 'sports').length,
      culture: historicalEventTemplates.filter(t => t.category === 'culture').length,
      festival: historicalEventTemplates.filter(t => t.category === 'festival').length,
      business: historicalEventTemplates.filter(t => t.category === 'business').length,
      religious: historicalEventTemplates.filter(t => t.category === 'religious').length,
    },
    byRecurrence: {
      annual: historicalEventTemplates.filter(t => t.recurrence === 'annual').length,
      biennial: historicalEventTemplates.filter(t => t.recurrence === 'biennial').length,
      quadrennial: historicalEventTemplates.filter(t => t.recurrence === 'quadrennial').length,
    },
  };
}
