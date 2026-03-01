// Система мировых новостей для Flight Manager: PRO

export type WorldNewsCategory = 
  | 'aircraft_incident'   // Инциденты с самолетами
  | 'weather'            // Погодные события
  | 'market'             // Рыночные события
  | 'competition'        // Действия конкурентов
  | 'regulation'         // Регулятивные изменения
  | 'economy'            // Экономические события
  | 'alliance'           // События альянсов
  | 'achievement';       // Достижения игроков

export type WorldNewsPriority = 'low' | 'medium' | 'high' | 'breaking';

export interface WorldNewsItem {
  id: string;
  category: WorldNewsCategory;
  priority: WorldNewsPriority;
  timestamp: string;
  date: { day: number; month: number; year: number };
  turn: number; // Номер хода
  headline: string;
  content: string;
  emoji: string;
  affectedAirline?: string; // Авиакомпания, которой это касается
  affectedAirport?: string; // IATA код аэропорта
  affectedRoute?: string;   // Маршрут (напр. "JFK-LAX")
  financialImpact?: number; // Финансовое влияние
  reputationImpact?: number; // Влияние на репутацию
  playerCount?: number;      // Количество затронутых игроков
  metadata?: Record<string, any>; // Дополнительные данные
  isGlobal: boolean;        // Видно всем игрокам vs только затронутым
}

// Конфигурация отображения новостей
export const NEWS_DISPLAY_CONFIG = {
  DASHBOARD_COUNT: 5,        // Количество на Dashboard
  BREAKING_DURATION: 3600,   // Время отображения breaking news (в секундах)
  MAX_HISTORY: 500,          // Максимум новостей в истории
  AUTO_CLEANUP_DAYS: 30,     // Автоудаление старых новостей
} as const;

// Шаблоны новостей для разных категорий
export const NEWS_TEMPLATES = {
  aircraft_incident: {
    emergency_landing: {
      emoji: '🚨',
      priority: 'breaking' as WorldNewsPriority,
      headlines: {
        en: [
          'BREAKING: {airline} flight makes emergency landing',
          'Emergency landing: {airline} {aircraft} diverts to {airport}',
          'Safety concerns as {airline} aircraft forces emergency landing',
        ],
        ru: [
          'СРОЧНО: Рейс {airline} совершил экстренную посадку',
          'Экстренная посадка: {aircraft} авиакомпании {airline}',
          'Вопросы безопасности: самолет {airline} экстренно сел в {airport}',
        ],
      },
      content: {
        en: 'A {aircraft} operated by {airline}, which exceeded its recommended service life by {months} months, experienced technical difficulties forcing an emergency landing. All {passengers} passengers are safe. Aviation authorities have launched an investigation into the incident. Industry experts cite aircraft age as a potential contributing factor.',
        ru: '{aircraft} авиакомпании {airline}, превысивший рекомендованный срок службы на {months} месяцев, столкнулся с техническими проблемами, что вынудило его совершить экстренную посадку. Все {passengers} пассажиров в безопасности. Авиационные власти начали расследование инцидента. Эксперты отрасли называют возраст самолета потенциальным фактором.',
      },
    },
    engine_failure: {
      emoji: '⚠️',
      priority: 'high' as WorldNewsPriority,
      headlines: {
        en: [
          '{airline} grounds {aircraft} after engine failure',
          'Engine failure forces {airline} to ground aging aircraft',
          '{airline} faces scrutiny after engine malfunction',
        ],
        ru: [
          '{airline} выводит из эксплуатации {aircraft} после отказа двигателя',
          'Отказ двигателя вынуждает {airline} посадить стареющий самолет',
          '{airline} под пристальным вниманием после неисправности двигателя',
        ],
      },
      content: {
        en: '{airline} has grounded a {aircraft} following a critical engine failure. The aircraft, aged {age} years, has been operating {months} months past its recommended service life. The carrier faces regulatory scrutiny and potential fines. Maintenance costs are expected to exceed ${cost}.',
        ru: '{airline} вывела из эксплуатации {aircraft} после критического отказа двигателя. Самолету {age} лет, он эксплуатировался {months} месяцев сверх рекомендованного срока службы. Авиакомпания находится под контролем регуляторов и может получить штрафы. Ожидается, что расходы на ремонт превысят ${cost}.',
      },
    },
  },
  weather: {
    severe: {
      emoji: '⛈️',
      priority: 'high' as WorldNewsPriority,
      headlines: {
        en: [
          'Severe weather disrupts operations at {airport}',
          '{airport} faces mass cancellations due to {weather}',
          'Weather chaos: {airport} operations severely impacted',
        ],
        ru: [
          'Суровая погода нарушает работу {airport}',
          '{airport} столкнулся с массовыми отменами из-за {weather}',
          'Погодный хаос: работа {airport} серьезно нарушена',
        ],
      },
    },
  },
  competition: {
    route_launch: {
      emoji: '🆕',
      priority: 'medium' as WorldNewsPriority,
      headlines: {
        en: [
          '{airline} launches new route: {route}',
          'New competition: {airline} enters {route} market',
          '{airline} expands network with {route} service',
        ],
        ru: [
          '{airline} запускает новый маршрут: {route}',
          'Новая конкуренция: {airline} выходит на маршрут {route}',
          '{airline} расширяет сеть маршрутом {route}',
        ],
      },
    },
    fleet_expansion: {
      emoji: '✈️',
      priority: 'medium' as WorldNewsPriority,
      headlines: {
        en: [
          '{airline} adds {count} new aircraft to fleet',
          'Fleet expansion: {airline} receives {aircraft}',
          '{airline} invests in {count} new {aircraft}',
        ],
        ru: [
          '{airline} добавляет {count} новых самолетов в парк',
          'Расширение флота: {airline} получает {aircraft}',
          '{airline} инвестирует в {count} новых {aircraft}',
        ],
      },
    },
  },
  achievement: {
    milestone: {
      emoji: '🏆',
      priority: 'low' as WorldNewsPriority,
      headlines: {
        en: [
          '{airline} reaches {milestone} milestone!',
          'Congratulations: {airline} achieves {milestone}',
          '{airline} celebrates {milestone}',
        ],
        ru: [
          '{airline} достигает {milestone}!',
          'Поздравляем: {airline} достигает {milestone}',
          '{airline} празднует {milestone}',
        ],
      },
    },
  },
  market: {
    price_change: {
      emoji: '💰',
      priority: 'medium' as WorldNewsPriority,
      headlines: {
        en: [
          'Fuel prices {trend} by {percent}%',
          'Market update: Aircraft prices {trend}',
          'Economic shift: {category} costs {trend}',
        ],
        ru: [
          'Цены на топливо {trend} на {percent}%',
          'Рыночное обновление: Цены на самолеты {trend}',
          'Экономический сдвиг: Расходы на {category} {trend}',
        ],
      },
    },
    fuel_surge: {
      emoji: '⛽',
      priority: 'high' as WorldNewsPriority,
      headlines: {
        en: [
          'Oil prices surge {percent}% - Airlines face crisis',
          'BREAKING: Fuel costs skyrocket by {percent}%',
          'Energy crisis: Oil prices jump {percent}% overnight',
        ],
        ru: [
          'Цены на нефть взлетели на {percent}% - Авиакомпании в кризисе',
          'СРОЧНО: Стоимость топлива взлетела на {percent}%',
          'Энергетический кризис: Цены на нефть подскочили на {percent}% за ночь',
        ],
      },
      content: {
        en: 'Global oil markets experienced a dramatic surge as prices increased by {percent}% in a single trading session. Industry experts cite {reason} as the primary cause. Airlines are expected to pass increased costs to consumers, with ticket prices likely to rise by {ticketIncrease}%. Smaller carriers may struggle to absorb the additional expenses, potentially leading to route cancellations and reduced frequencies.',
        ru: 'Мировые нефтяные рынки пережили драматический скачок, цены выросли на {percent}% за одну торговую сессию. Эксперты называют {reason} основной причиной. Ожидается, что авиакомпании переложат возросшие расходы на потребителей, билеты вырастут примерно на {ticketIncrease}%. Небольшие перевозчики могут не справиться с дополнительными расходами, что приведет к отмене маршрутов и сокращению частоты рейсов.',
      },
    },
    fuel_drop: {
      emoji: '📉',
      priority: 'medium' as WorldNewsPriority,
      headlines: {
        en: [
          'Good news: Fuel prices drop {percent}%',
          'Oil market relief: Prices fall {percent}%',
          'Airlines celebrate as fuel costs decrease {percent}%',
        ],
        ru: [
          'Хорошие новости: Цены на топливо упали на {percent}%',
          'Облегчение на нефтяном рынке: Цены снизились на {percent}%',
          'Авиакомпании празднуют снижение топливных расходов на {percent}%',
        ],
      },
      content: {
        en: 'Global fuel prices have decreased by {percent}% following {reason}. This welcome relief comes as airlines faced mounting operational costs. Analysts predict ticket prices may stabilize or decrease slightly in coming weeks. Carriers are expected to benefit from improved profit margins, with industry-wide savings estimated at ${savings} million per month.',
        ru: 'Мировые цены на топливо снизились на {percent}% после {reason}. Это долгожданное облегчение приходит в момент, когда авиакомпании столкнулись с растущими операционными расходами. Аналитики предсказывают, что цены на билеты могут стабилизироваться или немного снизиться в ближайшие недели. Ожидается, что перевозчики выиграют от улучшенной прибыльности, экономия по отрасли оценивается в ${savings} млн в месяц.',
      },
    },
    fuel_volatility: {
      emoji: '📊',
      priority: 'medium' as WorldNewsPriority,
      headlines: {
        en: [
          'Oil market volatility: Prices swing {percent}%',
          'Unstable fuel market creates uncertainty for airlines',
          'Turbulent oil prices challenge aviation industry',
        ],
        ru: [
          'Волатильность нефтяного рынка: Цены колеблются на {percent}%',
          'Нестабильный топливный рынок создает неопределенность для авиакомпаний',
          'Турбулентные цены на нефть бросают вызов авиационной индустрии',
        ],
      },
      content: {
        en: 'Oil markets continue to show high volatility with prices fluctuating by {percent}% this week. The instability is attributed to {reason}. Airlines are finding it increasingly difficult to forecast operational costs and set competitive fares. Some carriers have implemented fuel surcharges to offset the unpredictable market conditions.',
        ru: 'Нефтяные рынки продолжают демонстрировать высокую волатильность с колебаниями цен на {percent}% за эту неделю. Нестабильность связана с {reason}. Авиакомпаниям становится все труднее прогнозировать операционные расходы и устанавливать конкурентные тарифы. Некоторые перевозчики ввели топливные сборы для компенсации непредсказуемых рыночных условий.',
      },
    },
  },
  regulation: {
    new_rule: {
      emoji: '📋',
      priority: 'high' as WorldNewsPriority,
      headlines: {
        en: [
          'New aviation regulation: {rule}',
          'Regulatory change affects {category}',
          'Authorities introduce {rule}',
        ],
        ru: [
          'Новое авиационное регулирование: {rule}',
          'Регулятивное изменение затрагивает {category}',
          'Власти вводят {rule}',
        ],
      },
    },
  },
};

/**
 * Создать новость об инциденте с самолетом
 */
export function createAircraftIncidentNews(
  airline: string,
  aircraft: { manufacturer: string; model: string },
  incidentType: 'emergency_landing' | 'engine_failure',
  details: {
    monthsOverdue: number;
    age: number;
    route?: string;
    airport?: string;
    passengers?: number;
    cost?: number;
  },
  date: { day: number; month: number; year: number },
  turn: number,
  language: 'en' | 'ru' = 'en'
): WorldNewsItem {
  const template = NEWS_TEMPLATES.aircraft_incident[incidentType];
  const headlineTemplate = template.headlines[language][
    Math.floor(Math.random() * template.headlines[language].length)
  ];
  
  const aircraftName = `${aircraft.manufacturer} ${aircraft.model}`;
  
  const headline = headlineTemplate
    .replace('{airline}', airline)
    .replace('{aircraft}', aircraftName)
    .replace('{airport}', details.airport || 'nearby airport');
  
  const content = template.content[language]
    .replace('{aircraft}', aircraftName)
    .replace('{airline}', airline)
    .replace('{months}', details.monthsOverdue.toString())
    .replace('{age}', details.age.toString())
    .replace('{passengers}', (details.passengers || 180).toString())
    .replace('{cost}', (details.cost || 0).toLocaleString());
  
  return {
    id: `news-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    category: 'aircraft_incident',
    priority: template.priority,
    timestamp: new Date().toISOString(),
    date,
    turn,
    headline,
    content,
    emoji: template.emoji,
    affectedAirline: airline,
    affectedRoute: details.route,
    affectedAirport: details.airport,
    financialImpact: details.cost,
    isGlobal: true,
    metadata: {
      incidentType,
      aircraftModel: aircraftName,
      monthsOverdue: details.monthsOverdue,
    },
  };
}

/**
 * Создать новость о погоде
 */
export function createWeatherNews(
  airport: string,
  airportName: string,
  weatherType: string,
  severity: 'mild' | 'moderate' | 'severe',
  details: {
    cancellations: number;
    delays: number;
    affectedAirlines: number;
  },
  date: { day: number; month: number; year: number },
  turn: number,
  language: 'en' | 'ru' = 'en'
): WorldNewsItem {
  const headlines = {
    severe: {
      en: `Severe ${weatherType} disrupts ${airport} operations`,
      ru: `Сильный ${weatherType} нарушает работу ${airport}`,
    },
    moderate: {
      en: `${weatherType} causes delays at ${airport}`,
      ru: `${weatherType} вызывает задержки в ${airport}`,
    },
    mild: {
      en: `Weather advisory: ${weatherType} at ${airport}`,
      ru: `Погодное предупреждение: ${weatherType} в ${airport}`,
    },
  };
  
  const content = language === 'en'
    ? `${airportName} (${airport}) is experiencing ${weatherType}. ${details.cancellations} flights cancelled, ${details.delays} delayed. ${details.affectedAirlines} airlines affected. Passengers are advised to check flight status.`
    : `${airportName} (${airport}) испытывает ${weatherType}. ${details.cancellations} рейсов отменено, ${details.delays} задержано. Затронуто ${details.affectedAirlines} авиакомпаний. Пассажирам рекомендуется проверить статус рейса.`;
  
  return {
    id: `news-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    category: 'weather',
    priority: severity === 'severe' ? 'high' : 'medium',
    timestamp: new Date().toISOString(),
    date,
    turn,
    headline: headlines[severity][language],
    content,
    emoji: '⛈️',
    affectedAirport: airport,
    playerCount: details.affectedAirlines,
    isGlobal: true,
    metadata: {
      weatherType,
      severity,
      cancellations: details.cancellations,
      delays: details.delays,
    },
  };
}

/**
 * Создать новость о конкуренте
 */
export function createCompetitionNews(
  airline: string,
  action: 'route_launch' | 'fleet_expansion',
  details: {
    route?: string;
    aircraft?: string;
    count?: number;
  },
  date: { day: number; month: number; year: number },
  turn: number,
  language: 'en' | 'ru' = 'en'
): WorldNewsItem {
  const template = NEWS_TEMPLATES.competition[action];
  const headlineTemplate = template.headlines[language][
    Math.floor(Math.random() * template.headlines[language].length)
  ];
  
  const headline = headlineTemplate
    .replace('{airline}', airline)
    .replace('{route}', details.route || '')
    .replace('{aircraft}', details.aircraft || '')
    .replace('{count}', (details.count || 1).toString());
  
  const content = action === 'route_launch'
    ? language === 'en'
      ? `${airline} has launched operations on the ${details.route} route, intensifying competition in this market. The carrier promises competitive pricing and improved service quality.`
      : `${airline} запустила операции на маршруте ${details.route}, усиливая конкуренцию на этом рынке. Перевозчик обещает конкурентные цены и улучшенное качество обслуживания.`
    : language === 'en'
      ? `${airline} has added ${details.count} ${details.aircraft} aircraft to its fleet, signaling ambitious expansion plans. The investment totals millions of dollars.`
      : `${airline} добавила ${details.count} ${details.aircraft} в свой парк, сигнализируя об амбициозных планах расширения. Инвестиции составляют миллионы долларов.`;
  
  return {
    id: `news-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    category: 'competition',
    priority: template.priority,
    timestamp: new Date().toISOString(),
    date,
    turn,
    headline,
    content,
    emoji: template.emoji,
    affectedAirline: airline,
    affectedRoute: details.route,
    isGlobal: true,
    metadata: {
      action,
      ...details,
    },
  };
}

/**
 * Создать новость о достижении
 */
export function createAchievementNews(
  airline: string,
  milestone: string,
  date: { day: number; month: number; year: number },
  turn: number,
  language: 'en' | 'ru' = 'en'
): WorldNewsItem {
  const headlines = {
    en: `${airline} reaches ${milestone}!`,
    ru: `${airline} достигает ${milestone}!`,
  };
  
  const content = language === 'en'
    ? `Congratulations to ${airline} for achieving ${milestone}! This remarkable accomplishment demonstrates their commitment to excellence and growth in the aviation industry.`
    : `Поздрвляем ${airline} с достижением ${milestone}! Это замечательное достижение демонстрирует их приверженность к совершенству и росту в авиационной индустрии.`;
  
  return {
    id: `news-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    category: 'achievement',
    priority: 'low',
    timestamp: new Date().toISOString(),
    date,
    turn,
    headline: headlines[language],
    content,
    emoji: '🏆',
    affectedAirline: airline,
    isGlobal: true,
    metadata: { milestone },
  };
}

/**
 * Получить последние новости (для Dashboard)
 */
export function getRecentNews(
  allNews: WorldNewsItem[],
  count: number = NEWS_DISPLAY_CONFIG.DASHBOARD_COUNT
): WorldNewsItem[] {
  return allNews
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, count);
}

/**
 * Получить breaking news
 */
export function getBreakingNews(allNews: WorldNewsItem[]): WorldNewsItem[] {
  const now = new Date().getTime();
  return allNews
    .filter(news => {
      const newsTime = new Date(news.timestamp).getTime();
      const ageInSeconds = (now - newsTime) / 1000;
      return news.priority === 'breaking' && ageInSeconds < NEWS_DISPLAY_CONFIG.BREAKING_DURATION;
    })
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

/**
 * Фильтровать новости по категории
 */
export function filterNewsByCategory(
  allNews: WorldNewsItem[],
  category: WorldNewsCategory
): WorldNewsItem[] {
  return allNews
    .filter(news => news.category === category)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

/**
 * Получить новости, касающиеся конкретной авиакомпании
 */
export function getAirlineNews(
  allNews: WorldNewsItem[],
  airlineName: string
): WorldNewsItem[] {
  return allNews
    .filter(news => news.affectedAirline === airlineName)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

/**
 * Очистить старые новости
 */
export function cleanupOldNews(
  allNews: WorldNewsItem[],
  currentDate: { day: number; month: number; year: number }
): WorldNewsItem[] {
  return allNews.filter(news => {
    const daysDiff = 
      (currentDate.year - news.date.year) * 365 +
      (currentDate.month - news.date.month) * 30 +
      (currentDate.day - news.date.day);
    
    return daysDiff <= NEWS_DISPLAY_CONFIG.AUTO_CLEANUP_DAYS;
  }).slice(-NEWS_DISPLAY_CONFIG.MAX_HISTORY);
}

/**
 * Создать новость об изменении цен на топливо
 */
export function createFuelPriceNews(
  priceChange: number, // В процентах (-15 до +25)
  previousPrice: number,
  newPrice: number,
  details: {
    reason?: string;
    ticketImpact?: number; // Процент изменения цен на билеты
    industrySavings?: number; // В миллионах
  },
  date: { day: number; month: number; year: number },
  turn: number,
  language: 'en' | 'ru' = 'en'
): WorldNewsItem {
  const absChange = Math.abs(priceChange);
  
  // Определяем тип новости по величине изменения
  let newsType: 'fuel_surge' | 'fuel_drop' | 'fuel_volatility';
  let priority: WorldNewsPriority = 'medium';
  
  if (priceChange >= 12) {
    newsType = 'fuel_surge';
    priority = 'high';
  } else if (priceChange <= -8) {
    newsType = 'fuel_drop';
    priority = 'medium';
  } else {
    newsType = 'fuel_volatility';
    priority = 'medium';
  }
  
  const template = NEWS_TEMPLATES.market[newsType];
  const headlineTemplate = template.headlines[language][
    Math.floor(Math.random() * template.headlines[language].length)
  ];
  
  // Причины изменения цен
  const reasons = {
    surge: {
      en: [
        'geopolitical tensions in major oil-producing regions',
        'OPEC production cuts',
        'unexpected supply disruptions',
        'rising global demand',
        'refinery maintenance shutdowns',
      ],
      ru: [
        'геополитические напряжения в крупных нефтедобывающих регионах',
        'сокращение добычи ОПЕК',
        'неожиданные перебои в поставках',
        'рост мирового спроса',
        'остановка нефтеперерабатывающих заводов на обслуживание',
      ],
    },
    drop: {
      en: [
        'increased global production',
        'weakening demand forecasts',
        'strategic reserve releases',
        'improved supply chain efficiency',
        'successful diplomatic negotiations',
      ],
      ru: [
        'увеличения мировой добычи',
        'ослабления прогнозов спроса',
        'высвобождения стратегических резервов',
        'повышения эффективности цепочки поставок',
        'успешных дипломатических переговоров',
      ],
    },
    volatility: {
      en: [
        'uncertain market conditions',
        'conflicting economic signals',
        'speculative trading activity',
        'currency fluctuations',
      ],
      ru: [
        'неопределенных рыночных условий',
        'противоречивых экономических сигналов',
        'спекулятивной торговой активности',
        'колебаний валютных курсов',
      ],
    },
  };
  
  const reasonCategory = newsType === 'fuel_surge' ? 'surge' : newsType === 'fuel_drop' ? 'drop' : 'volatility';
  const reasonsList = reasons[reasonCategory][language];
  const selectedReason = details.reason || reasonsList[Math.floor(Math.random() * reasonsList.length)];
  
  // Тренд для заголовка
  const trend = {
    en: priceChange > 0 ? 'increase' : 'decrease',
    ru: priceChange > 0 ? 'растут' : 'падают',
  };
  
  const headline = headlineTemplate
    .replace('{percent}', absChange.toFixed(1))
    .replace('{trend}', trend[language]);
  
  // Контент
  let content = '';
  if (template.content && template.content[language]) {
    const ticketIncrease = details.ticketImpact || Math.round(absChange * 0.4);
    const savings = details.industrySavings || Math.round(absChange * 50);
    
    content = template.content[language]
      .replace('{percent}', absChange.toFixed(1))
      .replace('{reason}', selectedReason)
      .replace('{ticketIncrease}', ticketIncrease.toFixed(1))
      .replace('{savings}', savings.toString());
  } else {
    // Простой контент для fuel_volatility
    if (language === 'en') {
      content = `Oil markets continue to show high volatility with prices fluctuating by ${absChange.toFixed(1)}% this week. The instability is attributed to ${selectedReason}. Airlines are finding it increasingly difficult to forecast operational costs and set competitive fares.`;
    } else {
      content = `Нефтяные рынки продолжают демонстрировать высокую волатильность с колебаниями цен на ${absChange.toFixed(1)}% за эту неделю. Нестабильность связана с ${selectedReason}. Авиакомпаниям становится все труднее прогнозировать операционные расходы и устанавливать конкурентные тарифы.`;
    }
  }
  
  // Финансовое влияние (негативное при росте, позитивное при падении)
  const financialImpact = Math.round(-priceChange * 100000); // Условное влияние
  
  return {
    id: `news-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    category: 'market',
    priority,
    timestamp: new Date().toISOString(),
    date,
    turn,
    headline,
    content,
    emoji: template.emoji,
    financialImpact,
    isGlobal: true,
    metadata: {
      newsType,
      priceChange,
      previousPrice,
      newPrice,
      reason: selectedReason,
      ticketImpact: details.ticketImpact,
    },
  };
}