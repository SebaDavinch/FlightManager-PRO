/**
 * ЦЕНТРАЛИЗОВАННАЯ СИСТЕМА ЛОКАЛИЗАЦИИ
 * Все тексты игры на русском и английском
 */

export const translations = {
  // ОБЩИЕ
  common: {
    save: { en: 'Save', ru: 'Сохранить' },
    cancel: { en: 'Cancel', ru: 'Отмена' },
    delete: { en: 'Delete', ru: 'Удалить' },
    edit: { en: 'Edit', ru: 'Редактировать' },
    close: { en: 'Close', ru: 'Закрыть' },
    confirm: { en: 'Confirm', ru: 'Подтвердить' },
    back: { en: 'Back', ru: 'Назад' },
    next: { en: 'Next', ru: 'Далее' },
    loading: { en: 'Loading...', ru: 'Загрузка...' },
    error: { en: 'Error', ru: 'Ошибка' },
    success: { en: 'Success', ru: 'Успешно' },
    warning: { en: 'Warning', ru: 'Предупреждение' },
    info: { en: 'Info', ru: 'Информация' },
    search: { en: 'Search', ru: 'Поиск' },
    filter: { en: 'Filter', ru: 'Фильтр' },
    sortBy: { en: 'Sort by', ru: 'Сортировка' },
    viewAll: { en: 'View All', ru: 'Посмотреть всё' },
    showMore: { en: 'Show More', ru: 'Показать ещё' },
    showLess: { en: 'Show Less', ru: 'Скрыть' },
    total: { en: 'Total', ru: 'Вего' },
    active: { en: 'Active', ru: 'Активно' },
    inactive: { en: 'Inactive', ru: 'Неактивно' },
    yes: { en: 'Yes', ru: 'Да' },
    no: { en: 'No', ru: 'Нет' },
  },

  // НАВИГАЦИЯ
  nav: {
    dashboard: { en: 'Dashboard', ru: 'Дашборд' },
    fleet: { en: 'Fleet', ru: 'Флот' },
    routes: { en: 'Routes', ru: 'Маршруты' },
    market: { en: 'Market', ru: 'Рынок' },
    finances: { en: 'Finances', ru: 'Финансы' },
    events: { en: 'Events', ru: 'События' },
    alliance: { en: 'Alliance', ru: 'Альянс' },
    leaderboard: { en: 'Leaderboard', ru: 'Рейтинг' },
    globalNews: { en: 'World News', ru: 'Мировые новости' },
    explorer: { en: 'Explorer', ru: 'Каталог' },
    worldMap: { en: 'World Map', ru: 'Карта мира' },
    myAirline: { en: 'My Airline', ru: 'Моя авиакомпания' },
    wiki: { en: 'Wiki', ru: 'Вики' },
    settings: { en: 'Settings', ru: 'Настройки' },
    news: { en: 'News', ru: 'Новости' },
    adminPanel: { en: 'Admin Panel', ru: 'Админ-панель' },
    logout: { en: 'Logout', ru: 'Выйти' },
    profile: { en: 'Profile', ru: 'Профиль' },
  },

  // HEADER
  header: {
    turnaroundIn: { en: 'Turnaround in', ru: 'Следующий ход через' },
    notifications: { en: 'Notifications', ru: 'Уведомления' },
    profile: { en: 'Profile', ru: 'Профиль' },
    language: { en: 'Language', ru: 'Язык' },
  },

  // DASHBOARD
  dashboard: {
    title: { en: 'Dashboard', ru: 'Панель управления' },
    welcome: { en: 'Welcome back', ru: 'С возвращением' },
    overview: { en: 'Overview', ru: 'Обзор' },
    
    // Статистика
    stats: {
      totalRevenue: { en: 'Total Revenue', ru: 'Общий доход' },
      dailyProfit: { en: 'Daily Profit', ru: 'Дневная прибыль' },
      totalPassengers: { en: 'Total Passengers', ru: 'Всего пассажиров' },
      activeFleet: { en: 'Active Fleet', ru: 'Активный флот' },
      activeRoutes: { en: 'Active Routes', ru: 'Активные маршруты' },
      totalAircraft: { en: 'Total Aircraft', ru: 'Всего самолётов' },
      cash: { en: 'Cash', ru: 'Наличные' },
      netWorth: { en: 'Net Worth', ru: 'Состояние' },
      reputation: { en: 'Reputation', ru: 'Репутация' },
    },

    // Графики
    charts: {
      revenueHistory: { en: 'Revenue History', ru: 'История доходов' },
      passengerTrend: { en: 'Passenger Trend', ru: 'Тренд пассажиров' },
      profitMargin: { en: 'Profit Margin', ru: 'Маржа прибыли' },
      last30Days: { en: 'Last 30 Days', ru: 'Последние 30 дней' },
    },

    // Разделы
    sections: {
      quickStats: { en: 'Quick Stats', ru: 'Быстрая статистика' },
      recentActivity: { en: 'Recent Activity', ru: 'Последняя активность' },
      topRoutes: { en: 'Top Routes', ru: 'Лучшие маршруты' },
      topAircraft: { en: 'Top Aircraft', ru: 'Лучшие самолёты' },
      fleetStatus: { en: 'Fleet Status', ru: 'Состояние флота' },
      weatherConditions: { en: 'Weather Conditions', ru: 'Погодные условия' },
      historicalEvents: { en: 'Historical Events', ru: 'Исторические события' },
      weatherImpact: { en: 'Weather Impact on Flights', ru: 'Влияние погоды на рейсы' },
      routeNetwork: { en: 'Route Network', ru: 'Сеть маршрутов' },
      viewFullMap: { en: 'View Full Map', ru: 'Посмотреть полную карту' },
      profitable: { en: 'Profitable', ru: 'Прибыльные' },
      loss: { en: 'Loss', ru: 'Убыточные' },
      flights: { en: 'Flights', ru: 'Рейсов' },
      registration: { en: 'Registration', ru: 'Регистрация' },
      model: { en: 'Model', ru: 'Модель' },
      endGameCongrats: { en: 'Congratulations!', ru: 'Поздравляем!' },
      endGameMsg: { en: 'You\'ve reached the end of this game!', ru: 'Вы достигли конца игры!' },
      viewCertificate: { en: 'View Certificate', ru: 'Посмотреть сертификат' },
    },
  },

  // FLEET (ФЛОТ)
  fleet: {
    title: { en: 'My Fleet', ru: 'Мой флот' },
    addAircraft: { en: 'Add Aircraft', ru: 'Добавить самолёт' },
    totalAircraft: { en: 'Total Aircraft', ru: 'Всего самолётов' },
    activeAircraft: { en: 'Active Aircraft', ru: 'Активных самолётов' },
    inMaintenance: { en: 'In Maintenance', ru: 'На обслуживании' },
    
    // Фильтры
    filters: {
      all: { en: 'All', ru: 'Все' },
      active: { en: 'Active', ru: 'Активные' },
      maintenance: { en: 'Maintenance', ru: 'Обслуживание' },
      stored: { en: 'Stored', ru: 'В хранилище' },
      manufacturer: { en: 'Manufacturer', ru: 'Производитель' },
      type: { en: 'Type', ru: 'Тип' },
      range: { en: 'Range', ru: 'Дальность' },
    },

    // Характеристики
    specs: {
      model: { en: 'Model', ru: 'Мод' },
      manufacturer: { en: 'Manufacturer', ru: 'Производитель' },
      registration: { en: 'Registration', ru: 'Регистрация' },
      range: { en: 'Range', ru: 'Дальность' },
      capacity: { en: 'Capacity', ru: 'Вместимость' },
      speed: { en: 'Speed', ru: 'Скорость' },
      fuelConsumption: { en: 'Fuel Consumption', ru: 'Расход топлива' },
      maintenanceCost: { en: 'Maintenance Cost', ru: 'Стоимость обслуживания' },
      age: { en: 'Age', ru: 'Возраст' },
      condition: { en: 'Condition', ru: 'Состояние' },
      efficiency: { en: 'Efficiency', ru: 'Эффективность' },
      status: { en: 'Status', ru: 'Статус' },
    },

    // Статусы
    status: {
      active: { en: 'Active', ru: 'Активен' },
      maintenance: { en: 'Maintenance', ru: 'Обслуживание' },
      stored: { en: 'Stored', ru: 'В хранилище' },
      retired: { en: 'Retired', ru: 'Выведен из эксплуатации' },
    },

    // Действия
    actions: {
      viewDetails: { en: 'View Details', ru: 'Просмотр деталей' },
      assignRoute: { en: 'Assign Route', ru: 'Назначить маршрут' },
      maintenance: { en: 'Schedule Maintenance', ru: 'Запланировать обслуживание' },
      sell: { en: 'Sell Aircraft', ru: 'Продать самолё' },
      retire: { en: 'Retire', ru: 'Вывести из эксплуатации' },
      configure: { en: 'Configure', ru: 'Настроить' },
    },
  },

  // ROUTES (МАРШРУТЫ)
  routes: {
    title: { en: 'My Routes', ru: 'Мои маршруты' },
    createRoute: { en: 'Create Route', ru: 'Создать маршрут' },
    totalRoutes: { en: 'Total Routes', ru: 'Всего маршрутов' },
    activeRoutes: { en: 'Active Routes', ru: 'Активные маршруты' },
    totalProfit: { en: 'Total Profit', ru: 'Общая прибыль' },

    // Поля
    fields: {
      origin: { en: 'Origin', ru: 'Отправление' },
      destination: { en: 'Destination', ru: 'Назначение' },
      distance: { en: 'Distance', ru: 'Расстояние' },
      duration: { en: 'Duration', ru: 'Длительность' },
      aircraft: { en: 'Aircraft', ru: 'Самолёт' },
      ticketPrice: { en: 'Ticket Price', ru: 'Цена билета' },
      demand: { en: 'Demand', ru: 'Спрос' },
      frequency: { en: 'Frequency', ru: 'Частота' },
      dailyProfit: { en: 'Daily Profit', ru: 'Дневная прибыль' },
      occupancy: { en: 'Occupancy', ru: 'Загрузка' },
    },

    // Статусы
    status: {
      active: { en: 'Active', ru: 'Активен' },
      paused: { en: 'Paused', ru: 'Приостановлен' },
      suspended: { en: 'Suspended', ru: 'Приостановлен' },
    },

    // Действия
    actions: {
      viewMap: { en: 'View Map', ru: 'Посмотреть карту' },
      editRoute: { en: 'Edit Route', ru: 'Редактировать маршрут' },
      pauseRoute: { en: 'Pause Route', ru: 'Приостановить маршрут' },
      deleteRoute: { en: 'Delete Route', ru: 'Удалить маршрут' },
      optimizePrice: { en: 'Optimize Price', ru: 'Оптимизировать цену' },
    },

    // Карта
    map: {
      title: { en: 'Route Network Map', ru: 'Карта маршрутной сети' },
      showAll: { en: 'Show All Routes', ru: 'Показать все маршруты' },
      filterByAircraft: { en: 'Filter by Aircraft', ru: 'Фильтр по самолёту' },
    },
  },

  // MARKET (РЫНОК)
  market: {
    title: { en: 'Aircraft Market', ru: 'Рынок самолётов' },
    buyAircraft: { en: 'Buy Aircraft', ru: 'Купить самолёт' },
    availableAircraft: { en: 'Available Aircraft', ru: 'Доступные самолёты' },
    
    // Категории
    categories: {
      all: { en: 'All Aircraft', ru: 'Все самолёты' },
      narrowbody: { en: 'Narrowbody', ru: 'Узкофюзеляжные' },
      widebody: { en: 'Widebody', ru: 'Широкофюзеляжные' },
      regional: { en: 'Regional', ru: 'Региональные' },
      cargo: { en: 'Cargo', ru: 'Грузовые' },
    },

    // Фильтры
    filters: {
      price: { en: 'Price Range', ru: 'Ценовой диапазон' },
      capacity: { en: 'Capacity', ru: 'Вместимость' },
      range: { en: 'Range', ru: 'Дальность' },
      year: { en: 'Year', ru: 'Год выпуска' },
      manufacturer: { en: 'Manufacturer', ru: 'Производитель' },
    },

    // Информация о самолёте
    aircraftInfo: {
      price: { en: 'Price', ru: 'Цена' },
      availability: { en: 'Availability', ru: 'Доступность' },
      deliveryTime: { en: 'Delivery Time', ru: 'Срок поставки' },
      inProduction: { en: 'In Production', ru: 'В производстве' },
      discontinued: { en: 'Discontinued', ru: 'Снято с производства' },
      new: { en: 'New', ru: 'Новый' },
      used: { en: 'Used', ru: '/У' },
    },

    // Действия
    actions: {
      buyNow: { en: 'Buy Now', ru: 'Купить сейчас' },
      viewDetails: { en: 'View Details', ru: 'Подробнее' },
      compare: { en: 'Compare', ru: 'Сравнить' },
      addToWishlist: { en: 'Add to Wishlist', ru: 'В избранное' },
    },
  },

  // EVENTS (СОБЫТИЯ)
  events: {
    title: { en: 'Game Events', ru: 'Игровые события' },
    activeEvents: { en: 'Active Events', ru: 'Активные события' },
    upcomingEvents: { en: 'Upcoming Events', ru: 'Предстоящие события' },
    historicalEvents: { en: 'Historical Events', ru: 'Исторические события' },
  },

  // ALLIANCE (АЛЬЯНС)
  alliance: {
    title: { en: 'Alliance', ru: 'Альянс' },
    myAlliance: { en: 'My Alliance', ru: 'Мой альянс' },
    joinAlliance: { en: 'Join Alliance', ru: 'Вступить в альянс' },
    createAlliance: { en: 'Create Alliance', ru: 'Создать альянс' },
    leaveAlliance: { en: 'Leave Alliance', ru: 'Покинуть альянс' },

    // Информация
    info: {
      name: { en: 'Name', ru: 'Название' },
      tag: { en: 'Tag', ru: 'Тег' },
      members: { en: 'Members', ru: 'Члены' },
      founded: { en: 'Founded', ru: 'Основан' },
      leader: { en: 'Leader', ru: 'Лидер' },
      rank: { en: 'Rank', ru: 'Ранг' },
      totalRevenue: { en: 'Total Revenue', ru: 'Общий доход' },
      totalFleet: { en: 'Total Fleet', ru: 'Общий флот' },
    },

    // Преимущества
    benefits: {
      title: { en: 'Alliance Benefits', ru: 'Преимущества альянса' },
      fuelDiscount: { en: 'Fuel Discount', ru: 'Скидка на топливо' },
      maintenanceDiscount: { en: 'Maintenance Discount', ru: 'Скидка на обслуживание' },
      sharedRoutes: { en: 'Shared Routes', ru: 'Общие маршруты' },
      joinedMarketing: { en: 'Joint Marketing', ru: 'Совместный маркетинг' },
    },

    // Действия
    actions: {
      invite: { en: 'Invite Player', ru: 'Пригласить игрока' },
      promote: { en: 'Promote', ru: 'Повысить' },
      demote: { en: 'Demote', ru: 'Понизить' },
      kick: { en: 'Kick', ru: 'Исключить' },
    },
  },

  // LEADERBOARD (РЕЙТИНГ)
  leaderboard: {
    title: { en: 'Leaderboard', ru: 'Рейтинг' },
    globalRanking: { en: 'Global Ranking', ru: 'Глобальный рейтинг' },
    serverRanking: { en: 'Server Ranking', ru: 'Рейтинг сервера' },
    
    // Категории
    categories: {
      revenue: { en: 'By Revenue', ru: 'По доходу' },
      passengers: { en: 'By Passengers', ru: 'По пассажирам' },
      fleet: { en: 'By Fleet Size', ru: 'По размеру флота' },
      routes: { en: 'By Routes', ru: 'По маршрутам' },
      reputation: { en: 'By Reputation', ru: 'По репутации' },
    },

    // Поля
    fields: {
      rank: { en: 'Rank', ru: 'Место' },
      airline: { en: 'Airline', ru: 'Авиакомпания' },
      player: { en: 'Player', ru: 'Игрок' },
      value: { en: 'Value', ru: 'Значение' },
      change: { en: 'Change', ru: 'Изменение' },
    },
  },

  // SETTINGS (НАСТРОЙКИ)
  settings: {
    title: { en: 'Settings', ru: 'Настройки' },
  },

  // REGISTRATION & VALIDATION (РЕГИСТРАЦИЯ И ВАЛИДАЦИЯ)
  registration: {
    // Validation messages
    validation: {
      emailTaken: { en: 'This email is already registered', ru: 'Этот email уже зарегистрирован' },
      emailAvailable: { en: 'Email is available', ru: 'Email доступен' },
      nicknameTaken: { en: 'This nickname is already taken', ru: 'Этот никней�� уже занят' },
      nicknameAvailable: { en: 'Nickname is available', ru: 'Никейм доступен' },
      iataTaken: { en: 'This IATA code is already in use', ru: 'Этот IATA код уже используется' },
      iataAvailable: { en: 'IATA code is available', ru: 'IATA код доступен' },
      icaoTaken: { en: 'This ICAO code is already in use', ru: 'Этот ICAO код уже используется' },
      icaoAvailable: { en: 'ICAO code is available', ru: 'ICAO код доступен' },
      checking: { en: 'Checking availability...', ru: 'Проверка доступности...' },
    },
    
    // Error toasts
    errors: {
      emailTaken: { en: 'Registration failed: Email already in use', ru: 'Регистрация не удалась: Email уже используется' },
      nicknameTaken: { en: 'Registration failed: Nickname already taken', ru: 'Регистрация не удалась: Никнейм уже занят' },
      iataTaken: { en: 'Registration failed: IATA code already in use', ru: 'Регистрация не удалась: IATA код уже используется' },
      icaoTaken: { en: 'Registration failed: ICAO code already in use', ru: 'Регистрация не удалась: ICAO код уже используется' },
      pleaseFix: { en: 'Please fix the errors before continuing', ru: 'Пожалуйста, исправьте ошибки перед продолжением' },
    },
  },

  // PROFILE (ПРОФИЛЬ)
  profile: {
    title: { en: 'Profile', ru: 'Профиль' },
    myProfile: { en: 'My Profile', ru: 'Мой профиль' },
    viewAllAchievements: { en: 'View All Achievements', ru: 'Посмотреть все достижения' },
    yourHistory: { en: 'Your gaming history and achievements', ru: 'Ваша игровая история и достижения' },
    proPlayer: { en: 'Pro Player', ru: 'Про игрок' },
    joined: { en: 'Joined', ru: 'Присоединился' },
    achievements: { en: 'Achievements', ru: 'Достижения' },
    
    // Currently Playing
    currentlyPlaying: { en: 'Currently Playing', ru: 'Сейчас играет' },
    active: { en: 'Active', ru: 'Активно' },
    timeRemaining: { en: 'Time Remaining', ru: 'Осталось времени' },
    
    // Server History
    serverHistory: { en: 'Server History', ru: 'История серверов' },
    serverHistoryDesc: { en: 'Your achievements across different game servers', ru: 'Ваши достижения на разных игровых серверах' },
    seasonsCompleted: { en: 'Seasons Completed', ru: 'Сезонов завершено' },
    period: { en: 'Period', ru: 'Период' },
    completed: { en: 'Completed', ru: 'Завершено' },
    finalRank: { en: 'Final Rank', ru: 'Финальный ранг' },
    
    // Career Stats
    careerStats: { en: 'Career Statistics', ru: 'Карьерная статистика' },
    totalSessions: { en: 'Total Sessions', ru: 'Всего сессий' },
    averageRank: { en: 'Average Rank', ru: 'Средний ранг' },
    bestFinish: { en: 'Best Finish', ru: 'Лучший результат' },
  },

  // WEATHER (ПОГОДА)
  weather: {
    title: { en: 'Weather Conditions', ru: 'Погодные условия' },
    alerts: { en: 'Weather Alerts', ru: 'Погодные предупреждения' },
    
    // Условия
    conditions: {
      clear: { en: 'Clear Sky', ru: 'Ясно' },
      partlyCloudy: { en: 'Partly Cloudy', ru: 'Переменная облачность' },
      cloudy: { en: 'Cloudy', ru: 'Облачно' },
      lightRain: { en: 'Light Rain', ru: 'Небольшой дождь' },
      rain: { en: 'Rain', ru: 'Дождь' },
      heavyRain: { en: 'Heavy Rain', ru: 'Сильный дождь' },
      thunderstorm: { en: 'Thunderstorm', ru: 'Гроза' },
      lightSnow: { en: 'Light Snow', ru: 'Небольшой снег' },
      snow: { en: 'Snow', ru: 'Снег' },
      heavySnow: { en: 'Heavy Snow', ru: 'Сильный снег' },
      blizzard: { en: 'Blizzard', ru: 'Метель' },
      fog: { en: 'Fog', ru: 'Туман' },
      denseFog: { en: 'Dense Fog', ru: 'Густой туман' },
      strongWind: { en: 'Strong Wind', ru: 'Сильный ветер' },
      hurricane: { en: 'Hurricane', ru: 'Ураган' },
      sandstorm: { en: 'Sandstorm', ru: 'Песчаная бря' },
      heatwave: { en: 'Heatwave', ru: 'Аномальная жара' },
      iceStorm: { en: 'Ice Storm', ru: 'Ледяной дождь' },
    },

    // Уровни серьёзности
    severity: {
      normal: { en: 'Normal', ru: 'Нормально' },
      minor: { en: 'Minor', ru: 'Незначительно' },
      moderate: { en: 'Moderate', ru: 'Умеренно' },
      severe: { en: 'Severe', ru: 'Серьёзно' },
      extreme: { en: 'Extreme', ru: 'Критично' },
    },

    // Влияние
    impact: {
      delaysExpected: { en: 'Delays Expected', ru: 'Возможны задержки' },
      cancellationRisk: { en: 'Cancellation Risk', ru: 'Риск отмен' },
      fuelConsumption: { en: 'Fuel Consumption', ru: 'Расход топлива' },
      demand: { en: 'Demand', ru: 'Спрос' },
      maintenanceCost: { en: 'Maintenance Cost', ru: 'Стоимость обслуживания' },
    },

    // Статусы рейсов
    flightStatus: {
      scheduled: { en: 'Scheduled', ru: 'По расписанию' },
      operating: { en: 'Operating', ru: 'Выполняется' },
      delayed: { en: 'Delayed', ru: 'Задержан' },
      cancelled: { en: 'Cancelled', ru: 'Отменён' },
    },

    // Детали
    details: {
      financialLosses: { en: 'Financial Losses', ru: 'Финансовые потери' },
      cause: { en: 'Cause', ru: 'Причина' },
      weatherConditions: { en: 'Weather Conditions', ru: 'Погодные условия' },
      delay: { en: 'Delay', ru: 'Задержка' },
      loss: { en: 'Loss', ru: 'Потери' },
      criticalWeather: { en: 'Critical Weather Conditions', ru: 'Критические погодные условия' },
    },
  },

  // AIRCRAFT EXPLORER
  aircraftExplorer: {
    title: { en: 'Aircraft Explorer', ru: 'Обзор самолётов' },
    database: { en: 'Aircraft Database', ru: 'База данных самолётов' },
    compare: { en: 'Compare Aircraft', ru: 'Сравнить самолёты' },
    
    // Категории
    categories: {
      all: { en: 'All', ru: 'Все' },
      commercial: { en: 'Commercial', ru: 'Пассажирские' },
      cargo: { en: 'Cargo', ru: 'Грузовые' },
      regional: { en: 'Regional', ru: 'Региональные' },
    },

    // Характеристики
    specs: {
      overview: { en: 'Overview', ru: 'Обзор' },
      performance: { en: 'Performance', ru: 'Характеристики' },
      economics: { en: 'Economics', ru: 'Экономика' },
      history: { en: 'History', ru: 'История' },
    },
  },

  // NOTIFICATIONS
  notifications: {
    title: { en: 'Notifications', ru: 'Уведомления' },
    new: { en: 'new', ru: 'новых' },
    markAllRead: { en: 'Mark all as read', ru: 'Прочитать всё' },
    clearAll: { en: 'Clear all', ru: 'Очистить' },
    noNotifications: { en: 'No notifications', ru: 'Нет уведомлений' },
    allCaughtUp: { en: "You're all caught up!", ru: 'Всё прочитано!' },
    
    // Типы
    types: {
      delivery: { en: 'Aircraft Delivered', ru: 'Самолёт доставлен' },
      market: { en: 'New Aircraft Available', ru: 'Новый самолёт доступен' },
      discontinued: { en: 'Aircraft Discontinued', ru: 'Самолёт снят с производства' },
      info: { en: 'Route Established', ru: 'Маршрут открыт' },
      event: { en: 'Game Event', ru: 'Игровое событие' },
      weather: { en: 'Weather Alert', ru: 'Погодное предупреждение' },
    },
  },

  // LIVE WORLD MAP
  liveWorldMap: {
    title: { en: 'Live World Map', ru: 'Карта мира в реальном времени' },
    activeFlights: { en: 'Active Flights', ru: 'Активные рейсы' },
    totalAirlines: { en: 'Total Airlines', ru: 'Всего авиакомпаний' },
    totalRoutes: { en: 'Total Routes', ru: 'Всего маршрутов' },
    filters: { en: 'Filters', ru: 'Фильтры' },
    showRoutes: { en: 'Show Routes', ru: 'Показать маршруты' },
    showAircraft: { en: 'Show Aircraft', ru: 'Показать самолёты' },
    filterByAirline: { en: 'Filter by Airline', ru: 'Фильтр по авиакомпании' },
  },

  // MONTHS
  months: {
    1: { en: 'January', ru: 'Январь' },
    2: { en: 'February', ru: 'Февраль' },
    3: { en: 'March', ru: 'Март' },
    4: { en: 'April', ru: 'Апрель' },
    5: { en: 'May', ru: 'Май' },
    6: { en: 'June', ru: 'Июнь' },
    7: { en: 'July', ru: 'Июль' },
    8: { en: 'August', ru: 'Август' },
    9: { en: 'September', ru: 'Сентябрь' },
    10: { en: 'October', ru: 'Октярь' },
    11: { en: 'November', ru: 'Ноябрь' },
    12: { en: 'December', ru: 'Декабрь' },
  },

  // DAYS OF WEEK
  weekDays: {
    0: { en: 'Sunday', ru: 'Воскресенье' },
    1: { en: 'Monday', ru: 'Понедельник' },
    2: { en: 'Tuesday', ru: 'Вторник' },
    3: { en: 'Wednesday', ru: 'Среда' },
    4: { en: 'Thursday', ru: 'Четверг' },
    5: { en: 'Friday', ru: 'Пятница' },
    6: { en: 'Saturday', ru: 'Суббота' },
  },

  // REPORT SYSTEM
  report: {
    title: { en: 'Report Player', ru: 'Пожаловаться на игрока' },
    reportingPlayer: { en: 'Reporting player', ru: 'Жалоба на игрока' },
    selectReason: { en: 'Select a reason', ru: 'Выберите причину' },
    description: { en: 'Description', ru: 'Описание' },
    descriptionPlaceholder: { en: 'Please provide detailed information about the violation...', ru: 'Пожалуйста, опишите подробно нарушение...' },
    submit: { en: 'Submit Report', ru: 'Отправить жалобу' },
    submitting: { en: 'Submitting...', ru: 'Отправка...' },
    submitted: { en: 'Report submitted successfully. Our moderation team will review it.', ru: 'Жалоба успешно отправлена. Наша команда модераторов рассмотрит её.' },
    warning: { en: 'False reports may result in penalties to your account. Please only report genuine violations.', ru: 'Ложные жалобы могут привести к санкциям на вашем аккаунте. Пожалуйста, сообщайте только о реальных нарушениях.' },
  },

  reportReasons: {
    offensiveName: { en: 'Offensive username or airline name', ru: 'Оскорбительное имя или название авиакомпании' },
    cheating: { en: 'Cheating or using exploits', ru: 'Читерство или использование эксплойтов' },
    harassment: { en: 'Harassment or bullying', ru: 'Преследование или буллинг' },
    spam: { en: 'Spam or advertising', ru: 'Спам или реклама' },
    inappropriateContent: { en: 'Inappropriate content', ru: 'Неприемлемый контент' },
    exploiting: { en: 'Exploiting game mechanics', ru: 'Злоупотребление игровой механикой' },
    other: { en: 'Other violation', ru: 'Другое нарушение' },
  },

  // IN-FLIGHT SERVICE (СЕРВИС НА БОРТУ)
  ifs: {
    title: { en: 'In-Flight Service Profiles', ru: 'Профили бортового обслуживания' },
    description: { en: 'Configure meals and beverages for each cabin class', ru: 'Настройте питание и напитки для каждого класса салона' },
    profilesDescription: { en: 'Create service profiles for different cabin classes', ru: 'Создайте профили обслуживания для разных кассов салона' },
    noProfiles: { en: 'No service profiles created yet', ru: 'Пока нет профилей обслуживания' },
    createProfile: { en: 'Create Profile', ru: 'Создать профиль' },
    profileName: { en: 'Profile Name', ru: 'Название профиля' },
    profileNamePlaceholder: { en: 'Enter profile name...', ru: 'Введите название профиля...' },
    selectClass: { en: 'Select Class', ru: 'Выберите класс' },
    
    // Классы
    firstClass: { en: 'First Class', ru: 'Первый класс' },
    business: { en: 'Business', ru: 'Бизнес' },
    premiumEconomy: { en: 'Premium Economy', ru: 'Премиум эконом' },
    economy: { en: 'Economy', ru: 'Эконом' },
    
    // Вкладки
    meals: { en: 'Meals', ru: 'Питание' },
    beverages: { en: 'Beverages', ru: 'Напитки' },
    
    // Питание
    mealQuality: { en: 'Meal Quality', ru: 'Качество питания' },
    mealPrice: { en: 'Meal Price', ru: 'Стоимость питания' },
    complimentary: { en: 'Complimentary (Free)', ru: 'Бесплатно' },
    purchasableOnboard: { en: 'Purchasable onboard', ru: 'Продажа на борту' },
    
    // Типы питания (качество)
    noMeal: { en: 'No Meal', ru: 'Без питания' },
    snack: { en: 'Snack', ru: 'Снэк' },
    sandwich: { en: 'Sandwich', ru: 'Сэндвич' },
    hotMeal: { en: 'Hot Meal', ru: 'Горячее блюдо' },
    premiumMeal: { en: 'Premium Meal', ru: 'Премиум блюдо' },
    gourmet: { en: 'Gourmet', ru: 'Изысканная кухня' },
    
    // Напитки
    beverageType: { en: 'Beverage Type', ru: 'Тип напитков' },
    water: { en: 'Water & Juices', ru: 'Вода и соки' },
    softDrinks: { en: 'Soft Drinks', ru: 'Газированные напитки' },
    beerWineSpirits: { en: 'Beer, Wine & Spirits', ru: 'Пиво, вино и крепкий алкоголь' },
    premiumLiquors: { en: 'Premium Liquors', ru: 'Премиум алкоголь' },
    
    // Старые названия для совместимости
    nonAlcoholic: { en: 'Non-Alcoholic', ru: 'Безалкагольные' },
    alcoholic: { en: 'Alcoholic', ru: 'Алкагольные' },
    liquors: { en: 'Premium Liquors', ru: 'Премиум алкоголь' },
    
    quantity: { en: 'Quantity per passenger', ru: 'Количество на пассажира' },
    cost: { en: 'Cost per item', ru: 'Стоимость за единицу' },
    costPerItem: { en: 'Cost per item', ru: 'Стоимость за единицу' },
    
    // Дополнительно
    chargePassengers: { en: 'Charge passengers', ru: 'Плата с пассажиров' },
    zeroForFree: { en: '0 = free', ru: '0 = бесплатно' },
    revenuePerPassenger: { en: 'Revenue per passenger', ru: 'Доход с пассажира' },
    
    // Стоимость
    costSummary: { en: 'Cost Summary', ru: 'Итоговая стоимость' },
    costPerPassenger: { en: 'Cost per passenger', ru: 'Стоимость на пассажира' },
    
    // Кнопки
    saveProfile: { en: 'Save Profile', ru: 'Сохранить профиль' },
    cancel: { en: 'Cancel', ru: 'Отмена' },
  },
};

// Хелпер для получения перевода
export function t(key: string, lang: 'en' | 'ru'): string {
  const keys = key.split('.');
  let value: any = translations;
  
  for (const k of keys) {
    value = value?.[k];
    if (!value) return key; // Возврат ключа если перевод не найден
  }
  
  // Проверяем что получили объект с переводами
  if (typeof value === 'object' && value[lang]) {
    return value[lang];
  }
  
  // Если это уже строка, возвращаем как есть
  if (typeof value === 'string') {
    return value;
  }
  
  return key; // Возврат ключа если формат неверный
}

// CARGO SYSTEM
export const cargoTranslations = {
  cargo: {
    title: { en: 'Cargo Management', ru: 'Управление грузоперевозками' },
    contracts: { en: 'Cargo Contracts', ru: 'Грузовые контракты' },
    fleet: { en: 'Cargo Fleet', ru: 'Грузовой флот' },
    statistics: { en: 'Statistics', ru: 'Статистика' },
    
    // Cargo Types
    general: { en: 'General Cargo', ru: 'Общие грузы' },
    perishable: { en: 'Perishable Goods', ru: 'Скоропортящиеся товары' },
    dangerous: { en: 'Dangerous Goods', ru: 'Опасные грузы' },
    highValue: { en: 'High Value Cargo', ru: 'Ценные грузы' },
    liveAnimals: { en: 'Live Animals', ru: 'Живые животные' },
    pharmaceutical: { en: 'Pharmaceuticals', ru: 'Фармацевтика' },
    mail: { en: 'Mail & Documents', ru: 'Почта и документы' },
    express: { en: 'Express Delivery', ru: 'Экспресс-доставка' },
    
    // Contract Details
    route: { en: 'Route', ru: 'Маршрут' },
    weight: { en: 'Weight', ru: 'Вес' },
    volume: { en: 'Volume', ru: 'Объём' },
    deadline: { en: 'Deadline', ru: 'Срок доставки' },
    revenue: { en: 'Revenue', ru: 'Доход' },
    expires: { en: 'Expires', ru: 'Истекает' },
    
    // Requirements
    certificationRequired: { en: 'Certification Required', ru: 'Требуется сертификация' },
    insuranceRequired: { en: 'Insurance Required', ru: 'Требуется страховка' },
    temperatureControl: { en: 'Temperature Control', ru: 'Температурный контроль' },
    
    // Actions
    acceptContract: { en: 'Accept Contract', ru: 'Принять контракт' },
    viewDetails: { en: 'View Details', ru: 'Подробнее' },
    assignAircraft: { en: 'Assign Aircraft', ru: 'Назначить самолёт' },
    
    // Difficulty
    easy: { en: 'Easy', ru: 'Лёгкий' },
    medium: { en: 'Medium', ru: 'Средний' },
    hard: { en: 'Hard', ru: 'Сложный' },
    expert: { en: 'Expert', ru: 'Экспертный' },
    
    // Status
    available: { en: 'Available', ru: 'Доступен' },
    active: { en: 'Active', ru: 'Активен' },
    completed: { en: 'Completed', ru: 'Выполнен' },
    failed: { en: 'Failed', ru: 'Провален' },
    expired: { en: 'Expired', ru: 'Истёк' },
    
    // Stats
    totalContracts: { en: 'Total Contracts', ru: 'Всего контрактов' },
    availableContracts: { en: 'Available', ru: 'Доступно' },
    activeContracts: { en: 'In Progress', ru: 'В процессе' },
    completedContracts: { en: 'Completed', ru: 'Выполнено' },
    totalRevenue: { en: 'Total Revenue', ru: 'Общий доход' },
    earlyBonus: { en: 'Early bonus', ru: 'Бонус за досрочную доставку' },
    
    // Filters
    allTypes: { en: 'All Types', ru: 'Все типы' },
    allLevels: { en: 'All Levels', ru: 'Все уровни' },
    searchPlaceholder: { en: 'Search by airport code...', ru: 'Поиск по коду аэропорта...' },
    noContractsFound: { en: 'No contracts found matching your filters', ru: 'Контракты не найдены' },
    
    // Fleet
    fleetManagement: { en: 'Cargo Fleet Management', ru: 'Управление грузовым флотом' },
    comingSoon: { en: 'Coming soon', ru: 'Скоро' },
    viewManageFleet: { en: 'View and manage your cargo aircraft fleet', ru: 'Просмотр и управление грузовым флотом' },
    
    // Statistics
    detailedAnalytics: { en: 'Detailed analytics and performance metrics', ru: 'Детальная аналитика и показатели производительности' },
  },
};

export type Language = 'en' | 'ru';