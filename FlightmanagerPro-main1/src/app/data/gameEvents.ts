/**
 * Система игровых событий
 * События влияют на demand (спрос) на маршрутах
 */

export interface GameEvent {
  id: string;
  name: string;
  nameRu: string;
  description: string;
  descriptionRu: string;
  type: 'sports' | 'cultural' | 'business' | 'festival' | 'seasonal' | 'religious';
  
  // Временные рамки
  startDay: number;
  startMonth: number;
  endDay: number;
  endMonth: number;
  
  // Периодичность
  recurring: 'yearly' | 'once' | 'every-2-years' | 'every-4-years';
  years?: number[]; // для разовых или редких событий
  
  // Локация
  airportCodes: string[]; // IATA коды аэропортов
  cityName: string;
  countryCode: string;
  
  // Влияние на игру
  demandMultiplier: number; // 1.5 = +50% спроса
  priceMultiplier: number; // 1.3 = +30% к ценам билетов
  
  // Визуал
  icon: string; // emoji
  color: string; // hex color
}

export const gameEvents: GameEvent[] = [
  // СПОРТИВНЫЕ СОБЫТИЯ
  {
    id: 'summer-olympics',
    name: 'Summer Olympics',
    nameRu: 'Летние Олимпийские игры',
    description: 'The greatest sporting event bringing millions of fans worldwide',
    descriptionRu: 'Крупнейшее спортивное событие, собирающее миллионы болельщиков',
    type: 'sports',
    startDay: 23,
    startMonth: 7,
    endDay: 8,
    endMonth: 8,
    recurring: 'every-4-years',
    years: [2024, 2028, 2032],
    airportCodes: ['CDG'], // Paris 2024, потом меняется
    cityName: 'Paris',
    countryCode: 'FR',
    demandMultiplier: 2.5,
    priceMultiplier: 1.8,
    icon: '🏅',
    color: '#FFD700',
  },
  {
    id: 'winter-olympics',
    name: 'Winter Olympics',
    nameRu: 'Зимние Олимпийские игры',
    description: 'Winter sports excellence on the global stage',
    descriptionRu: 'Зимние виды спорта на мировой арене',
    type: 'sports',
    startDay: 4,
    startMonth: 2,
    endDay: 20,
    endMonth: 2,
    recurring: 'every-4-years',
    years: [2026, 2030],
    airportCodes: ['MXP'], // Milan-Cortina 2026
    cityName: 'Milan',
    countryCode: 'IT',
    demandMultiplier: 2.2,
    priceMultiplier: 1.7,
    icon: '⛷️',
    color: '#87CEEB',
  },
  {
    id: 'fifa-world-cup',
    name: 'FIFA World Cup',
    nameRu: 'Чемпионат мира по футболу',
    description: 'The most watched sporting event in the world',
    descriptionRu: 'Самое популярное спортивное событие в мире',
    type: 'sports',
    startDay: 11,
    startMonth: 6,
    endDay: 19,
    endMonth: 7,
    recurring: 'every-4-years',
    years: [2026, 2030],
    airportCodes: ['JFK', 'LAX', 'MEX'], // USA/Mexico/Canada 2026
    cityName: 'Multiple Cities',
    countryCode: 'US',
    demandMultiplier: 3.0,
    priceMultiplier: 2.0,
    icon: '⚽',
    color: '#00A650',
  },
  {
    id: 'super-bowl',
    name: 'Super Bowl',
    nameRu: 'Супербоул',
    description: 'NFL Championship - America\'s biggest sporting event',
    descriptionRu: 'Финал NFL - крупнейшее спортивное событие Америки',
    type: 'sports',
    startDay: 9,
    startMonth: 2,
    endDay: 9,
    endMonth: 2,
    recurring: 'yearly',
    airportCodes: ['LAS'], // меняется каждый год
    cityName: 'Las Vegas',
    countryCode: 'US',
    demandMultiplier: 2.0,
    priceMultiplier: 1.6,
    icon: '🏈',
    color: '#D50A0A',
  },
  {
    id: 'f1-monaco',
    name: 'Monaco Grand Prix',
    nameRu: 'Гран-при Монако',
    description: 'The most prestigious Formula 1 race',
    descriptionRu: 'Самая престижная гонка Формулы-1',
    type: 'sports',
    startDay: 23,
    startMonth: 5,
    endDay: 26,
    endMonth: 5,
    recurring: 'yearly',
    airportCodes: ['NCE'], // Nice (Monaco)
    cityName: 'Monaco',
    countryCode: 'MC',
    demandMultiplier: 2.3,
    priceMultiplier: 1.9,
    icon: '🏎️',
    color: '#E10600',
  },

  // МУЗЫКАЛЬНЫЕ И КУЛЬТУРНЫЕ
  {
    id: 'eurovision',
    name: 'Eurovision Song Contest',
    nameRu: 'Евровидение',
    description: 'Europe\'s favorite music competition',
    descriptionRu: 'Любимый музыкальный конкурс Европы',
    type: 'cultural',
    startDay: 7,
    startMonth: 5,
    endDay: 11,
    endMonth: 5,
    recurring: 'yearly',
    airportCodes: ['ARN'], // меняется, Stockholm пример
    cityName: 'Stockholm',
    countryCode: 'SE',
    demandMultiplier: 1.8,
    priceMultiplier: 1.5,
    icon: '🎤',
    color: '#9B59B6',
  },
  {
    id: 'coachella',
    name: 'Coachella Festival',
    nameRu: 'Фестиваль Коачелла',
    description: 'World\'s premier music and arts festival',
    descriptionRu: 'Крупнейший музыкальный и арт-фестиваль',
    type: 'festival',
    startDay: 11,
    startMonth: 4,
    endDay: 20,
    endMonth: 4,
    recurring: 'yearly',
    airportCodes: ['PSP', 'LAX'],
    cityName: 'Indio, CA',
    countryCode: 'US',
    demandMultiplier: 1.7,
    priceMultiplier: 1.4,
    icon: '🎸',
    color: '#FF6B6B',
  },
  {
    id: 'tomorrowland',
    name: 'Tomorrowland',
    nameRu: 'Томорроуленд',
    description: 'The world\'s biggest electronic music festival',
    descriptionRu: 'Крупнейший фестиваль электронной музыки',
    type: 'festival',
    startDay: 18,
    startMonth: 7,
    endDay: 27,
    endMonth: 7,
    recurring: 'yearly',
    airportCodes: ['BRU'],
    cityName: 'Boom, Belgium',
    countryCode: 'BE',
    demandMultiplier: 1.9,
    priceMultiplier: 1.5,
    icon: '🎧',
    color: '#FF1744',
  },

  // ФЕСТИВАЛИ И ПРАЗДНИКИ
  {
    id: 'oktoberfest',
    name: 'Oktoberfest',
    nameRu: 'Октоберфест',
    description: 'Munich\'s legendary beer festival',
    descriptionRu: 'Легендарный пивной фестиваль в Мюнхене',
    type: 'festival',
    startDay: 21,
    startMonth: 9,
    endDay: 6,
    endMonth: 10,
    recurring: 'yearly',
    airportCodes: ['MUC'],
    cityName: 'Munich',
    countryCode: 'DE',
    demandMultiplier: 2.1,
    priceMultiplier: 1.7,
    icon: '🍺',
    color: '#FFA000',
  },
  {
    id: 'rio-carnival',
    name: 'Rio Carnival',
    nameRu: 'Карнавал в Рио',
    description: 'The world\'s biggest carnival celebration',
    descriptionRu: 'Крупнейший карнавал в мире',
    type: 'festival',
    startDay: 28,
    startMonth: 2,
    endDay: 5,
    endMonth: 3,
    recurring: 'yearly',
    airportCodes: ['GIG'],
    cityName: 'Rio de Janeiro',
    countryCode: 'BR',
    demandMultiplier: 2.4,
    priceMultiplier: 1.8,
    icon: '🎭',
    color: '#00FF00',
  },
  {
    id: 'chinese-new-year',
    name: 'Chinese New Year',
    nameRu: 'Китайский Новый год',
    description: 'Spring Festival - largest human migration',
    descriptionRu: 'Праздник весны - крупнейшая миграция людей',
    type: 'seasonal',
    startDay: 10,
    startMonth: 2,
    endDay: 17,
    endMonth: 2,
    recurring: 'yearly',
    airportCodes: ['PEK', 'PVG', 'CAN', 'HKG'],
    cityName: 'China',
    countryCode: 'CN',
    demandMultiplier: 3.5,
    priceMultiplier: 2.2,
    icon: '🧧',
    color: '#FF0000',
  },
  {
    id: 'new-year',
    name: 'New Year',
    nameRu: 'Новый год',
    description: 'Global celebration and holiday travel peak',
    descriptionRu: 'Глобальный праздник и пик путешествий',
    type: 'seasonal',
    startDay: 28,
    startMonth: 12,
    endDay: 2,
    endMonth: 1,
    recurring: 'yearly',
    airportCodes: ['JFK', 'LHR', 'DXB', 'SYD', 'NRT'],
    cityName: 'Worldwide',
    countryCode: 'WW',
    demandMultiplier: 2.8,
    priceMultiplier: 2.0,
    icon: '🎆',
    color: '#FFD700',
  },
  {
    id: 'christmas',
    name: 'Christmas',
    nameRu: 'Рождество',
    description: 'Holiday season travel rush',
    descriptionRu: 'Рождественский туристический бум',
    type: 'seasonal',
    startDay: 20,
    startMonth: 12,
    endDay: 26,
    endMonth: 12,
    recurring: 'yearly',
    airportCodes: ['LHR', 'JFK', 'FRA', 'AMS', 'ORD'],
    cityName: 'Worldwide',
    countryCode: 'WW',
    demandMultiplier: 2.5,
    priceMultiplier: 1.9,
    icon: '🎄',
    color: '#00AA00',
  },

  // РЕЛИГИОЗНЫЕ
  {
    id: 'hajj',
    name: 'Hajj Pilgrimage',
    nameRu: 'Хадж',
    description: 'Islamic pilgrimage to Mecca',
    descriptionRu: 'Исламское паломничество в Мекку',
    type: 'religious',
    startDay: 26,
    startMonth: 6,
    endDay: 1,
    endMonth: 7,
    recurring: 'yearly',
    airportCodes: ['JED', 'MED'],
    cityName: 'Mecca',
    countryCode: 'SA',
    demandMultiplier: 4.0,
    priceMultiplier: 2.5,
    icon: '🕌',
    color: '#009900',
  },

  // ДЕЛОВЫЕ СОБЫТИЯ
  {
    id: 'ces-las-vegas',
    name: 'CES Las Vegas',
    nameRu: 'CES Лас-Вегас',
    description: 'Consumer Electronics Show - tech innovation showcase',
    descriptionRu: 'Выставка потребительской электроники',
    type: 'business',
    startDay: 7,
    startMonth: 1,
    endDay: 10,
    endMonth: 1,
    recurring: 'yearly',
    airportCodes: ['LAS'],
    cityName: 'Las Vegas',
    countryCode: 'US',
    demandMultiplier: 1.8,
    priceMultiplier: 1.5,
    icon: '💻',
    color: '#2196F3',
  },
  {
    id: 'davos-forum',
    name: 'World Economic Forum',
    nameRu: 'Давосский форум',
    description: 'Annual gathering of global leaders',
    descriptionRu: 'Ежегодная встреча мировых лидеров',
    type: 'business',
    startDay: 15,
    startMonth: 1,
    endDay: 19,
    endMonth: 1,
    recurring: 'yearly',
    airportCodes: ['ZRH'],
    cityName: 'Davos',
    countryCode: 'CH',
    demandMultiplier: 2.0,
    priceMultiplier: 1.8,
    icon: '🌐',
    color: '#1565C0',
  },
  {
    id: 'paris-air-show',
    name: 'Paris Air Show',
    nameRu: 'Парижский авиасалон',
    description: 'World\'s largest aerospace industry event',
    descriptionRu: 'Крупнейшая выставка авиационной индустрии',
    type: 'business',
    startDay: 17,
    startMonth: 6,
    endDay: 23,
    endMonth: 6,
    recurring: 'every-2-years',
    years: [2025, 2027, 2029],
    airportCodes: ['CDG'],
    cityName: 'Paris',
    countryCode: 'FR',
    demandMultiplier: 1.9,
    priceMultiplier: 1.6,
    icon: '✈️',
    color: '#0277BD',
  },
  {
    id: 'cannes-film-festival',
    name: 'Cannes Film Festival',
    nameRu: 'Каннский кинофестиваль',
    description: 'Prestigious international film festival',
    descriptionRu: 'Престижный международный кинофестиваль',
    type: 'cultural',
    startDay: 14,
    startMonth: 5,
    endDay: 25,
    endMonth: 5,
    recurring: 'yearly',
    airportCodes: ['NCE'],
    cityName: 'Cannes',
    countryCode: 'FR',
    demandMultiplier: 1.7,
    priceMultiplier: 1.5,
    icon: '🎬',
    color: '#D32F2F',
  },

  // ЛЕТНИЕ КАНИКУЛЫ
  {
    id: 'summer-vacation-europe',
    name: 'European Summer Vacation',
    nameRu: 'Летние каникулы в Европе',
    description: 'Peak summer travel season in Europe',
    descriptionRu: 'Пик летнего туристического сезона в Европе',
    type: 'seasonal',
    startDay: 1,
    startMonth: 7,
    endDay: 31,
    endMonth: 8,
    recurring: 'yearly',
    airportCodes: ['BCN', 'ATH', 'FCO', 'LIS', 'IBZ', 'PMI'],
    cityName: 'Southern Europe',
    countryCode: 'EU',
    demandMultiplier: 2.0,
    priceMultiplier: 1.6,
    icon: '🏖️',
    color: '#FF9800',
  },
];

/**
 * Проверить, активно ли событие в указанную дату
 */
export function isEventActive(
  event: GameEvent,
  currentDate: { day: number; month: number; year: number }
): boolean {
  // Проверка года для редких событий
  if (event.years && event.years.length > 0) {
    if (!event.years.includes(currentDate.year)) {
      return false;
    }
  } else if (event.recurring === 'every-2-years') {
    // Проверка для двухгодичных событий
    const baseYear = event.years?.[0] || 2024;
    if ((currentDate.year - baseYear) % 2 !== 0) {
      return false;
    }
  } else if (event.recurring === 'every-4-years') {
    // Проверка для четырехгодичных событий
    const baseYear = event.years?.[0] || 2024;
    if ((currentDate.year - baseYear) % 4 !== 0) {
      return false;
    }
  }

  // Проверка дат
  const currentDayOfYear = currentDate.month * 100 + currentDate.day;
  const startDayOfYear = event.startMonth * 100 + event.startDay;
  const endDayOfYear = event.endMonth * 100 + event.endDay;

  // Событие может переходить через границу года (например, 28.12 - 02.01)
  if (endDayOfYear < startDayOfYear) {
    return currentDayOfYear >= startDayOfYear || currentDayOfYear <= endDayOfYear;
  }

  return currentDayOfYear >= startDayOfYear && currentDayOfYear <= endDayOfYear;
}

/**
 * Получить все активные события для текущей даты
 */
export function getActiveEvents(currentDate: { day: number; month: number; year: number }): GameEvent[] {
  return gameEvents.filter(event => isEventActive(event, currentDate));
}

/**
 * Получить множитель спроса для аэропорта с учетом событий
 */
export function getDemandMultiplierForAirport(
  airportCode: string,
  currentDate: { day: number; month: number; year: number }
): number {
  const activeEvents = getActiveEvents(currentDate);
  let maxMultiplier = 1.0;

  for (const event of activeEvents) {
    if (event.airportCodes.includes(airportCode)) {
      maxMultiplier = Math.max(maxMultiplier, event.demandMultiplier);
    }
  }

  return maxMultiplier;
}

/**
 * Получить все события для определенного аэропорта (для предпросмотра)
 */
export function getEventsForAirport(airportCode: string): GameEvent[] {
  return gameEvents.filter(event => event.airportCodes.includes(airportCode));
}

/**
 * Получить ближайшие события
 */
export function getUpcomingEvents(
  currentDate: { day: number; month: number; year: number },
  limit: number = 5
): GameEvent[] {
  const currentDayOfYear = currentDate.month * 100 + currentDate.day;
  
  return gameEvents
    .filter(event => {
      // Проверка года
      if (event.years && event.years.length > 0) {
        return event.years.some(y => y >= currentDate.year);
      }
      return true;
    })
    .map(event => {
      const startDayOfYear = event.startMonth * 100 + event.startDay;
      let daysUntil = startDayOfYear - currentDayOfYear;
      
      if (daysUntil < 0) {
        daysUntil += 1231; // примерно год
      }
      
      return { event, daysUntil };
    })
    .sort((a, b) => a.daysUntil - b.daysUntil)
    .slice(0, limit)
    .map(item => item.event);
}
