/**
 * Wiki Engine Data — Flight Manager: PRO
 * Структура статей, категорий и контента внутриигровой вики
 */

export interface WikiCategory {
  id: string;
  name: { en: string; ru: string };
  icon: string; // lucide icon name
  description: { en: string; ru: string };
  color: string;
}

export interface WikiArticle {
  slug: string;
  categoryId: string;
  title: { en: string; ru: string };
  summary: { en: string; ru: string };
  content: { en: WikiSection[]; ru: WikiSection[] };
  tags: string[];
  lastUpdated: string;
  views: number;
  helpful: number;
  relatedArticles?: string[]; // slugs
}

export interface WikiSection {
  heading: string;
  body: string; // supports simple markdown-like: **bold**, *italic*, `code`, [[wiki-link|display text]], {{info|text}}, {{warning|text}}, {{tip|text}}
}

// ===== Categories =====
export const wikiCategories: WikiCategory[] = [
  {
    id: 'getting-started',
    name: { en: 'Getting Started', ru: 'Начало игры' },
    icon: 'Rocket',
    description: { en: 'Learn the basics of Flight Manager: PRO', ru: 'Изучите основы Flight Manager: PRO' },
    color: '#06b6d4',
  },
  {
    id: 'aircraft',
    name: { en: 'Aircraft', ru: 'Самолёты' },
    icon: 'Plane',
    description: { en: 'Aircraft types, specifications and management', ru: 'Типы самолётов, характеристики и управление' },
    color: '#3b82f6',
  },
  {
    id: 'routes',
    name: { en: 'Routes & Network', ru: 'Маршруты и сеть' },
    icon: 'Route',
    description: { en: 'Route planning, pricing and optimization', ru: 'Планирование маршрутов, ценообразование и оптимизация' },
    color: '#8b5cf6',
  },
  {
    id: 'finances',
    name: { en: 'Finances', ru: 'Финансы' },
    icon: 'DollarSign',
    description: { en: 'Revenue, costs, loans and financial management', ru: 'Доходы, расходы, кредиты и финансовый менеджмент' },
    color: '#10b981',
  },
  {
    id: 'alliances',
    name: { en: 'Alliances', ru: 'Альянсы' },
    icon: 'Users',
    description: { en: 'Alliance mechanics, benefits and management', ru: 'Механика альянсов, бонусы и управление' },
    color: '#f59e0b',
  },
  {
    id: 'staff',
    name: { en: 'Staff & HR', ru: 'Персонал' },
    icon: 'Briefcase',
    description: { en: 'Hiring, training and staff management', ru: 'Наём, обучение и управление персоналом' },
    color: '#ec4899',
  },
  {
    id: 'airports',
    name: { en: 'Airports', ru: 'Аэропорты' },
    icon: 'Building2',
    description: { en: 'Airport information, hubs and slot management', ru: 'Информация об аэропортах, хабы и управление слотами' },
    color: '#f97316',
  },
  {
    id: 'advanced',
    name: { en: 'Advanced Strategies', ru: 'Продвинутые стратегии' },
    icon: 'Brain',
    description: { en: 'Tips, tricks and advanced gameplay strategies', ru: 'Советы, приёмы и продвинутые стратегии' },
    color: '#ef4444',
  },
];

// ===== Articles =====
export const wikiArticles: WikiArticle[] = [
  // --- GETTING STARTED ---
  {
    slug: 'welcome',
    categoryId: 'getting-started',
    title: { en: 'Welcome to Flight Manager: PRO', ru: 'Добро пожаловать в Flight Manager: PRO' },
    summary: {
      en: 'An overview of the game, its core mechanics and what you can achieve.',
      ru: 'Обзор игры, её основных механик и того, чего вы можете достичь.',
    },
    content: {
      en: [
        { heading: 'What is Flight Manager: PRO?', body: 'Flight Manager: PRO is a **realistic airline management simulator** where you build and operate your own airline from scratch. Start with a small regional carrier and grow it into a global aviation empire.\n\nThe game features real-world airports, realistic aircraft models, dynamic market conditions, and a competitive multiplayer environment.' },
        { heading: 'Core Gameplay Loop', body: 'The core gameplay revolves around a simple but deep cycle:\n\n1. **Purchase or lease aircraft** from the marketplace\n2. **Create routes** between airports based on demand analysis\n3. **Set pricing** to optimize between load factor and revenue\n4. **Manage finances** — monitor costs, revenue, and profitability\n5. **Expand your network** — add new destinations and fleet\n6. **Compete and collaborate** — join [[alliances-overview|alliances]] and climb the [[leaderboard|leaderboard]]' },
        { heading: 'Game Turns', body: 'The game operates on a **turnaround system**. Each turn represents a period of game time during which your flights operate, revenue is collected, and costs are deducted.\n\n{{tip|Use the Turnaround Timer in the header to see when the next turn happens.}}\n\nDuring each turn:\n- Flights operate and generate revenue\n- Maintenance costs are deducted\n- Staff salaries are paid\n- Market conditions may change\n- Random events may occur' },
        { heading: 'Getting Your First Route', body: 'To get started, you\'ll need to:\n\n1. Go to the **Market** page and purchase your first aircraft\n2. Wait for [[delivery-system|delivery]] (starter bonus aircraft are delivered instantly)\n3. Navigate to **Routes** and create a new route\n4. Select origin and destination airports\n5. Set your cabin pricing\n6. Activate the route!\n\n{{info|Your first aircraft comes as a starter bonus — a free regional jet to get you flying immediately!}}' },
      ],
      ru: [
        { heading: 'Что такое Flight Manager: PRO?', body: 'Flight Manager: PRO — это **реалистичный симулятор управления авиакомпанией**, где вы создаёте и управляете собственной авиакомпанией с нуля. Начните с маленького регионального перевозчика и вырастите его в глобальную авиационную империю.\n\nИгра включает реальные аэропорты, реалистичные модели самолётов, динамические рыночные условия и конкурентную мультиплеерную среду.' },
        { heading: 'Основной игровой цикл', body: 'Основной геймплей строится на простом, но глубоком цикле:\n\n1. **Покупайте или арендуйте самолёты** на рынке\n2. **Создавайте маршруты** между аэропортами на основе анализа спроса\n3. **Устанавливайте цены** для оптимизации загрузки и дохода\n4. **Управляйте финансами** — следите за затратами, доходами и рентабельностью\n5. **Расширяйте сеть** — добавляйте новые направления и самолёты\n6. **Соревнуйтесь и сотрудничайте** — вступайте в [[alliances-overview|альянсы]] и поднимайтесь в [[leaderboard|рейтинге]]' },
        { heading: 'Игровые ходы', body: 'Игра работает по **системе ходов**. Каждый ход представляет период игрового времени, в течение которого ваши рейсы выполняются, доходы собираются, а расходы списываются.\n\n{{tip|Используйте таймер хода в шапке, чтобы видеть, когда будет следующий ход.}}\n\nВ течение каждого хода:\n- Рейсы выполняются и генерируют доход\n- Списываются расходы на обслуживание\n- Выплачиваются зарплаты\n- Могут измениться рыночные условия\n- Могут произойти случайные события' },
        { heading: 'Ваш первый маршрут', body: 'Чтобы начать, вам нужно:\n\n1. Перейти на страницу **Рынок** и купить первый самолёт\n2. Дождаться [[delivery-system|доставки]] (стартовый бонусный самолёт доставляется мгновенно)\n3. Перейти в **Маршруты** и создать новый маршрут\n4. Выбрать аэропорты вылета и прилёта\n5. Установить цены кабины\n6. Активировать маршрут!\n\n{{info|Ваш первый самолёт — стартовый бонус: бесплатный региональный джет, чтобы вы сразу начали летать!}}' },
      ],
    },
    tags: ['basics', 'tutorial', 'overview'],
    lastUpdated: '2026-02-28',
    views: 15420,
    helpful: 892,
    relatedArticles: ['first-aircraft', 'delivery-system', 'route-basics'],
  },
  {
    slug: 'first-aircraft',
    categoryId: 'getting-started',
    title: { en: 'Your First Aircraft', ru: 'Ваш первый самолёт' },
    summary: {
      en: 'How to acquire your first aircraft and start flying.',
      ru: 'Как приобрести первый самолёт и начать летать.',
    },
    content: {
      en: [
        { heading: 'Starter Bonus', body: 'Every new airline receives a **free starter aircraft** — typically a regional jet like the Embraer E195 or Bombardier CRJ-900. This aircraft is delivered instantly to your fleet.\n\n{{info|The starter aircraft cannot be sold for the first 30 game days.}}' },
        { heading: 'Buying vs Leasing', body: 'There are two ways to add aircraft to your fleet:\n\n**Purchasing:**\n- You own the aircraft outright\n- Higher upfront cost\n- No recurring lease payments\n- Can be sold later at market value\n\n**Leasing:**\n- Lower initial cost (deposit only)\n- Monthly lease payments\n- Cannot modify the aircraft\n- Must return at lease end\n\n{{tip|For beginners, leasing is recommended as it preserves cash for route development.}}' },
        { heading: 'Choosing the Right Aircraft', body: 'Consider these factors when choosing aircraft:\n\n- **Range**: Must cover your intended routes\n- **Capacity**: Match to expected demand\n- **Operating costs**: Fuel consumption + maintenance\n- **Age**: Newer aircraft are more efficient but expensive\n\nVisit the [[aircraft-categories|Aircraft Explorer]] for detailed specifications.' },
      ],
      ru: [
        { heading: 'Стартовый бонус', body: 'Каждая новая авиакомпания получает **бесплатный стартовый самолёт** — обычно региональный джет типа Embraer E195 или Bombardier CRJ-900. Этот самолёт доставляется в ваш флот мгновенно.\n\n{{info|Стартовый самолёт нельзя продать в течение первых 30 игровых дней.}}' },
        { heading: 'Покупка vs Лизинг', body: 'Есть два способа добавить самолёт в ваш флот:\n\n**Покупка:**\n- Самолёт полностью ваш\n- Высокая начальная стоимость\n- Нет ежемесячных платежей\n- Можно продать позже по рыночной цене\n\n**Лизинг:**\n- Низкая начальная стоимость (только депозит)\n- Ежемесячные лизинговые платежи\n- Нельзя модифицировать самолёт\n- Нужно вернуть по окончании срока\n\n{{tip|Новичкам рекомендуется лизинг — он сохраняет наличные для развития маршрутов.}}' },
        { heading: 'Выбор правильного самолёта', body: 'Учитывайте эти факторы при выборе:\n\n- **Дальность**: должна покрывать ваши маршруты\n- **Вместимость**: соответствие ожидаемому спросу\n- **Операционные расходы**: топливо + обслуживание\n- **Возраст**: новые самолёты эффективнее, но дороже\n\nПосетите [[aircraft-categories|Каталог самолётов]] для подробных характеристик.' },
      ],
    },
    tags: ['aircraft', 'buying', 'leasing', 'starter'],
    lastUpdated: '2026-02-25',
    views: 12300,
    helpful: 743,
    relatedArticles: ['welcome', 'aircraft-categories', 'delivery-system'],
  },
  {
    slug: 'delivery-system',
    categoryId: 'getting-started',
    title: { en: 'Delivery System', ru: 'Система доставки' },
    summary: {
      en: 'How aircraft deliveries work, queue management, and delivery times.',
      ru: 'Как работает доставка самолётов, управление очередью и сроки.',
    },
    content: {
      en: [
        { heading: 'How Delivery Works', body: 'When you purchase or lease an aircraft, it enters the **delivery queue**. Each aircraft takes a certain number of game turns to be delivered to your fleet.\n\nDelivery times depend on:\n- **Aircraft type**: Larger aircraft take longer\n- **Queue position**: First come, first served\n- **Manufacturer backlog**: Popular models may have longer waits' },
        { heading: 'Delivery Queue', body: 'You can view your delivery queue from the **Fleet** page by clicking the delivery banner. The queue shows:\n\n- Aircraft model and configuration\n- Estimated delivery date\n- Queue position\n- Purchase/lease details\n\n{{warning|You cannot cancel an order once it enters the delivery queue.}}' },
        { heading: 'Instant Delivery', body: 'Some aircraft qualify for instant delivery:\n\n- **Starter bonus aircraft**: Always delivered instantly\n- **Used/pre-owned aircraft**: May have shorter delivery times\n- **Special events**: Seasonal promotions sometimes offer expedited delivery' },
      ],
      ru: [
        { heading: 'Как работает доставка', body: 'Когда вы покупаете или арендуете самолёт, он попадает в **очередь доставки**. Каждому самолёту требуется определённое количество игровых ходов для доставки в ваш ф��от.\n\nСроки доставки зависят от:\n- **Типа самолёта**: крупные самолёты доставляются дольше\n- **Позиции в очереди**: по порядку\n- **Загруженности производителя**: популярные модели могут ждать дольше' },
        { heading: 'Очередь доставки', body: 'Вы можете просмотреть очередь доставки на странице **Флот**, нажав на баннер доставки. Очередь показывает:\n\n- Модель и конфигурацию самолёта\n- Ожидаемую дату доставки\n- Позицию в очереди\n- Детали покупки/лизинга\n\n{{warning|Вы не можете отменить заказ после его поступления в очередь доставки.}}' },
        { heading: 'Мгновенная доставка', body: 'Некоторые самолёты доставляются мгновенно:\n\n- **Стартовый бонусный самолёт**: всегда доставляется мгновенно\n- **Б/у самолёты**: могут иметь сокращённые сроки доставки\n- **Специальные события**: сезонные акции иногда предлагают ускоренную доставку' },
      ],
    },
    tags: ['delivery', 'queue', 'fleet'],
    lastUpdated: '2026-02-20',
    views: 8900,
    helpful: 521,
    relatedArticles: ['first-aircraft', 'welcome'],
  },

  // --- AIRCRAFT ---
  {
    slug: 'aircraft-categories',
    categoryId: 'aircraft',
    title: { en: 'Aircraft Categories', ru: 'Категории самолётов' },
    summary: {
      en: 'Understanding regional, narrow-body, wide-body and long-haul aircraft.',
      ru: 'Региональные, узкофюзеляжные, широкофюзеляжные и дальнемагистральные самолёты.',
    },
    content: {
      en: [
        { heading: 'Overview', body: 'Aircraft in Flight Manager: PRO are divided into four categories, each suited for different types of operations.' },
        { heading: 'Regional Aircraft', body: '**Regional jets** are small aircraft designed for short-haul routes (under 2,500 km).\n\n- **Capacity**: 50–120 passengers\n- **Range**: 1,500–3,500 km\n- **Examples**: Embraer E195, Bombardier CRJ-900\n- **Best for**: Domestic routes, feeder services, low-demand routes\n\n{{tip|Regional jets have the lowest operating costs per flight, making them ideal for new airlines.}}' },
        { heading: 'Narrow-Body Aircraft', body: '**Narrow-body aircraft** are the workhorses of most airlines, used for short to medium-haul routes.\n\n- **Capacity**: 130–230 passengers\n- **Range**: 3,000–6,500 km\n- **Examples**: Boeing 737-800, Airbus A320neo\n- **Best for**: Domestic trunk routes, short international routes, high-frequency services' },
        { heading: 'Wide-Body Aircraft', body: '**Wide-body aircraft** are designed for medium to long-haul routes with higher passenger capacity.\n\n- **Capacity**: 250–400 passengers\n- **Range**: 8,000–14,000 km\n- **Examples**: Boeing 787, Airbus A330\n- **Best for**: International routes, high-demand corridors, premium service' },
        { heading: 'Long-Haul Aircraft', body: '**Long-haul aircraft** are the largest and most capable, designed for ultra-long routes.\n\n- **Capacity**: 300–550 passengers\n- **Range**: 12,000–17,000 km\n- **Examples**: Boeing 777-300ER, Airbus A380\n- **Best for**: Intercontinental routes, flagship services\n\n{{warning|Long-haul aircraft have very high operating costs. Ensure sufficient demand before purchasing.}}' },
      ],
      ru: [
        { heading: 'Обзор', body: 'Самолёты в Flight Manager: PRO делятся на четыре категории, каждая подходит для разных типов операций.' },
        { heading: 'Региональные самолёты', body: '**Региональные джеты** — небольшие самолёты для ближнемагистральных маршрутов (до 2 500 км).\n\n- **Вместимость**: 50–120 пассажиров\n- **Дальность**: 1 500–3 500 км\n- **Примеры**: Embraer E195, Bombardier CRJ-900\n- **Лучше всего для**: внутренних маршрутов, фидерных рейсов, маршрутов с низким спросом\n\n{{tip|Региональные джеты имеют самые низкие операционные расходы на рейс — идеально для новых авиакомпаний.}}' },
        { heading: 'Узкофюзеляжные самолёты', body: '**Узкофюзеляжные самолёты** — рабочие лошадки большинства авиакомпаний для ближне- и среднемагистральных маршрутов.\n\n- **Вместимость**: 130–230 пассажиров\n- **Дальность**: 3 000–6 500 км\n- **Примеры**: Boeing 737-800, Airbus A320neo\n- **Лучше всего для**: магистральных внутренних маршрутов, коротких международных рейсов' },
        { heading: 'Широкофюзеляжные самолёты', body: '**Широкофюзеляжные самолёты** предназначены для средне- и дальнемагистральных маршрутов.\n\n- **Вместимость**: 250–400 пассажиров\n- **Дальность**: 8 000–14 000 км\n- **Примеры**: Boeing 787, Airbus A330\n- **Лучше всего для**: международных маршрутов, коридоров высокого спроса, премиум-сервиса' },
        { heading: 'Дальнемагистральные самолёты', body: '**Дальнемагистральные самолёты** — самые крупные и дальнобойные.\n\n- **Вместимость**: 300–550 пассажиров\n- **Дальность**: 12 000–17 000 км\n- **Примеры**: Boeing 777-300ER, Airbus A380\n- **Лучше всего для**: межконтинентальных маршрутов, флагманских рейсов\n\n{{warning|У дальнемагистральных самолётов очень высокие операционные расходы. Убедитесь в достаточном спросе перед покупкой.}}' },
      ],
    },
    tags: ['aircraft', 'categories', 'regional', 'narrow-body', 'wide-body'],
    lastUpdated: '2026-03-01',
    views: 11200,
    helpful: 678,
    relatedArticles: ['first-aircraft', 'aircraft-maintenance'],
  },
  {
    slug: 'aircraft-maintenance',
    categoryId: 'aircraft',
    title: { en: 'Aircraft Maintenance', ru: 'Обслуживание самолётов' },
    summary: {
      en: 'Maintenance schedules, condition tracking and lifecycle management.',
      ru: 'Графики обслуживания, отслеживание состояния и управление жизненным циклом.',
    },
    content: {
      en: [
        { heading: 'Condition System', body: 'Every aircraft has a **condition rating** from 0% to 100%. New aircraft start at 100% condition and gradually deteriorate with use.\n\nCondition affects:\n- **Fuel efficiency**: Lower condition = higher fuel costs\n- **Reliability**: Risk of delays and cancellations\n- **Passenger satisfaction**: Older aircraft reduce reputation\n- **Resale value**: Condition directly impacts market price' },
        { heading: 'Lifecycle Stages', body: 'Aircraft go through five lifecycle stages:\n\n- 🟢 **New** (100-85%): Peak performance\n- 🔵 **Good** (84-65%): Slight efficiency loss\n- 🟡 **Aging** (64-45%): Noticeable cost increase\n- 🟠 **Old** (44-25%): Significant penalties\n- 🔴 **Retire** (below 25%): Should be replaced\n\n{{warning|Aircraft below 25% condition may experience frequent mechanical issues.}}' },
        { heading: 'Maintenance Costs', body: 'Monthly maintenance costs scale with:\n\n- Aircraft age and condition\n- Aircraft type and complexity\n- Number of flight hours\n- Alliance benefits (maintenance discount)\n\n{{tip|Alliance members get up to 5% discount on maintenance costs!}}' },
      ],
      ru: [
        { heading: 'Система состояния', body: 'Каждый самолёт имеет **рейтинг состояния** от 0% до 100%. Новые самолёты начинают со 100% и постепенно изнашиваются.\n\nСостояние влияет на:\n- **Топливную эффективность**: низкое состояние = выше расход топлива\n- **Надёжность**: риск задержек и отмен\n- **Удовлетворённость пассажиров**: старые самолёты снижают репутацию\n- **Стоимость перепродажи**: состояние напрямую влияет на рыночную цену' },
        { heading: 'Стадии жизненного цикла', body: 'Самолёты проходят пять стадий жизненного цикла:\n\n- 🟢 **Новый** (100-85%): пиковая производительность\n- 🔵 **Хороший** (84-65%): небольшое снижение эффективности\n- 🟡 **Стареющий** (64-45%): заметный рост расходов\n- 🟠 **Старый** (44-25%): значительные штрафы\n- 🔴 **На списание** (ниже 25%): пора менять\n\n{{warning|Самолёты с состоянием ниже 25% могут часто испытывать технические проблемы.}}' },
        { heading: 'Расходы на обслуживание', body: 'Ежемесячные расходы на обслуживание зависят от:\n\n- Возраста и состояния самолёта\n- Типа и сложности самолёта\n- Количества лётных часов\n- Бонусов альянса (скидка на обслуживание)\n\n{{tip|Участники альянса получают скидку до 5% на обслуживание!}}' },
      ],
    },
    tags: ['aircraft', 'maintenance', 'condition', 'lifecycle'],
    lastUpdated: '2026-02-22',
    views: 7600,
    helpful: 445,
    relatedArticles: ['aircraft-categories', 'first-aircraft'],
  },

  // --- ROUTES ---
  {
    slug: 'route-basics',
    categoryId: 'routes',
    title: { en: 'Route Basics', ru: 'Основы маршрутов' },
    summary: {
      en: 'How to create routes, assign aircraft, and start generating revenue.',
      ru: 'Как создавать маршруты, назначать самолёты и начать получать доход.',
    },
    content: {
      en: [
        { heading: 'Creating a Route', body: 'To create a new route:\n\n1. Navigate to the **Routes** page\n2. Click **New Route**\n3. Select your **origin airport** (usually your hub)\n4. Select a **destination airport**\n5. Choose an aircraft from your available fleet\n6. Configure cabin pricing for each class\n7. Review estimated profitability\n8. Click **Create Route**\n\n{{info|Routes require at least one available aircraft in your fleet.}}' },
        { heading: 'Route Demand', body: 'Every airport pair has a **demand level** that determines how many passengers want to fly that route.\n\nDemand is affected by:\n- **City size**: Larger cities generate more demand\n- **Distance**: Medium distances often have highest demand\n- **Competition**: Other airlines on the same route\n- **Seasonality**: Some routes have seasonal fluctuations\n- **Your reputation**: Higher reputation attracts more passengers' },
        { heading: 'Pricing Strategy', body: 'Setting the right price is crucial for profitability:\n\n- **Too high**: Empty seats, low load factor\n- **Too low**: Full flights but poor revenue per seat\n- **Optimal**: Balance between load factor and yield\n\n{{tip|Start with moderate prices and adjust based on your load factor. Aim for 75-85% load factor initially.}}' },
      ],
      ru: [
        { heading: 'Создание маршрута', body: 'Чтобы создать новый маршрут:\n\n1. Перейдите на страницу **Маршруты**\n2. Нажмите **Новый маршрут**\n3. Выберите **аэропорт вылета** (обычно ваш хаб)\n4. Выберите **аэропорт прилёта**\n5. Выберите самолёт из доступного флота\n6. Настройте цены для каждого класса\n7. Проверьте ожидаемую прибыльность\n8. Нажмите **Создать маршрут**\n\n{{info|Для маршрутов нужен хотя бы один доступный самолёт в вашем флоте.}}' },
        { heading: 'Спрос на маршрут', body: 'Каждая пара аэропортов имеет **уровень спроса**, определяющий количество пассажиров.\n\nСпрос зависит от:\n- **Размера города**: крупные города генерируют больше спроса\n- **Расстояния**: средние дистанции часто имеют наивысший спрос\n- **Конкуренции**: другие авиакомпании на том же маршруте\n- **Сезонности**: некоторые маршруты имеют сезонные колебания\n- **Вашей репутации**: высокая репутация привлекает больше пассажиров' },
        { heading: 'Ценовая стратегия', body: 'Правильная цена критически важна для прибыльности:\n\n- **Слишком высокая**: пустые кресла, низкая загрузка\n- **Слишком низкая**: полные рейсы, но плохой доход на кресло\n- **Оптимальная**: баланс между загрузкой и доходностью\n\n{{tip|Начните с умеренных цен и корректируйте по загрузке. Стремитесь к 75-85% загрузки в начале.}}' },
      ],
    },
    tags: ['routes', 'pricing', 'demand', 'basics'],
    lastUpdated: '2026-02-27',
    views: 13100,
    helpful: 801,
    relatedArticles: ['welcome', 'cabin-pricing', 'route-optimization'],
  },
  {
    slug: 'cabin-pricing',
    categoryId: 'routes',
    title: { en: 'Cabin Pricing Guide', ru: 'Руководство по ценообразованию' },
    summary: {
      en: 'How to price Economy, Premium Economy, Business and First Class cabins.',
      ru: 'Как устанавливать цены на Эконом, Премиум-Эконом, Бизнес и Первый классы.',
    },
    content: {
      en: [
        { heading: 'Cabin Classes', body: 'Flight Manager: PRO supports four cabin classes:\n\n- **Economy** 💺: Standard seating, lowest price\n- **Premium Economy** 🪑: Extra legroom, slightly higher price\n- **Business** 💼: Lie-flat seats, premium service\n- **First Class** 👑: Ultimate luxury, highest price\n\nNot all aircraft have all classes. Regional jets typically only have Economy.' },
        { heading: 'Pricing Factors', body: 'Optimal pricing depends on:\n\n- **Route distance**: Longer routes = higher base prices\n- **Competition**: Adjust based on competitor pricing\n- **Demand level**: Higher demand allows premium pricing\n- **Your IFS (In-Flight Service)**: Better service justifies higher prices\n- **Aircraft type**: Modern aircraft can command a premium\n\n{{info|The Route Details modal shows a pricing recommendation based on current market conditions.}}' },
        { heading: 'Price Elasticity', body: 'Different classes have different price sensitivities:\n\n- **Economy**: Most price-sensitive — small changes significantly affect demand\n- **Premium Economy**: Moderate sensitivity\n- **Business**: Less sensitive — business travelers value schedule over price\n- **First Class**: Least sensitive — luxury travelers are less price-conscious\n\n{{tip|You can adjust prices per-route from the Route Details modal. Changes take effect next turn.}}' },
      ],
      ru: [
        { heading: 'Классы кабины', body: 'Flight Manager: PRO поддерживает четыре класса:\n\n- **Эконом** 💺: стандартные места, самая низкая цена\n- **Премиум-Эконом** 🪑: увеличенное пространство для ног\n- **Бизнес** 💼: кресла-кровати, премиум-сервис\n- **Первый класс** 👑: максимальная роскошь, высшая цена\n\nНе все самолёты имеют все классы. Региональные джеты обычно имеют только Эконом.' },
        { heading: 'Факторы ценообразования', body: 'Оптимальная цена зависит от:\n\n- **Дальности маршрута**: длиннее = выше базовая цена\n- **Конкуренции**: корректируйте относительно конкурентов\n- **Уровня спроса**: высокий спрос позволяет премиум-цены\n- **Вашего IFS (бортовое обслуживание)**: лучший сервис оправдывает высокие цены\n- **Типа самолёта**: современные самолёты позволяют наценку\n\n{{info|Модальное окно деталей маршрута показывает рекомендации по ценам на основе текущих рыночных условий.}}' },
        { heading: 'Ценовая эластичность', body: 'Разные классы имеют разную чувствительность к цене:\n\n- **Эконом**: наиболее чувствителен — малые изменения значительно влияют на спрос\n- **Премиум-Эконом**: умеренная чувствительность\n- **Бизнес**: менее чувствителен — деловые путешественники ценят расписание\n- **Первый класс**: наименее чувствителен — любители роскоши менее внимательны к цене\n\n{{tip|Вы можете менять цены для каждого маршрута в модальном окне деталей. Изменения вступают в силу следующим ходом.}}' },
      ],
    },
    tags: ['pricing', 'cabin', 'revenue', 'economy', 'business'],
    lastUpdated: '2026-02-26',
    views: 9800,
    helpful: 612,
    relatedArticles: ['route-basics', 'ifs-guide'],
  },
  {
    slug: 'route-optimization',
    categoryId: 'routes',
    title: { en: 'Route Optimization', ru: 'Оптимизация маршрутов' },
    summary: {
      en: 'Advanced tips for maximizing route profitability.',
      ru: 'Продвинутые советы по максимизации прибыльности маршрутов.',
    },
    content: {
      en: [
        { heading: 'Key Metrics', body: 'Monitor these metrics for each route:\n\n- **Load Factor**: % of seats filled (aim for 75-90%)\n- **Revenue per ASK**: Revenue per available seat kilometer\n- **CASK**: Cost per available seat kilometer\n- **Profit Margin**: Net profit / Revenue (aim for >15%)\n\n{{info|Routes with consistently low load factors (<50%) should have prices reduced or be reconsidered.}}' },
        { heading: 'Hub-and-Spoke Strategy', body: 'The **hub-and-spoke** model is the most efficient network strategy:\n\n1. Choose a main hub airport with good connectivity\n2. Create spoke routes from your hub to various destinations\n3. Passengers connect through your hub\n4. Add secondary hubs as you grow\n\nThis maximizes connecting passengers and aircraft utilization.' },
        { heading: 'Seasonal Adjustments', body: 'Some routes experience seasonal demand changes:\n\n- **Summer**: Holiday destinations see increased demand\n- **Winter**: Ski resorts and warm destinations peak\n- **Business routes**: Steady year-round demand\n\n{{tip|Adjust pricing seasonally — raise prices during peak demand and lower them during off-peak to maintain load factors.}}' },
      ],
      ru: [
        { heading: 'Ключевые метрики', body: 'Следите за этими метриками для каждого маршрута:\n\n- **Загрузка**: % заполненных кресел (стремитесь к 75-90%)\n- **Доход на ASK**: доход на доступный пассажиро-километр\n- **CASK**: стоимость на доступный пассажиро-километр\n- **Маржа прибыли**: чистая прибыль / доход (стремитесь к >15%)\n\n{{info|Маршруты с постоянно низкой загрузкой (<50%) должны иметь сниженные цены или быть пересмотрены.}}' },
        { heading: 'Стратегия хаб-и-спицы', body: '**Хаб-и-спицы** — самая эффективная сетевая стратегия:\n\n1. Выберите главный хаб с хорошей связностью\n2. Создайте маршруты-спицы от хаба к различным направлениям\n3. Пассажиры пересаживаются через ваш хаб\n4. Добавляйте вторичные хабы по мере роста\n\nЭто максимизирует трансферных пассажиров и использование самолётов.' },
        { heading: 'Сезонные корректировки', body: 'Некоторые маршруты испытывают сезонные изменения спроса:\n\n- **Лето**: курортные направления видят рост спроса\n- **Зима**: горнолыжные курорты и тёплые направления на пике\n- **Деловые маршруты**: стабильный спрос круглый год\n\n{{tip|Корректируйте цены сезонно — повышайте в пик спроса и снижайте в низкий сезон для поддержания загрузки.}}' },
      ],
    },
    tags: ['routes', 'optimization', 'strategy', 'hub'],
    lastUpdated: '2026-02-24',
    views: 6700,
    helpful: 398,
    relatedArticles: ['route-basics', 'cabin-pricing'],
  },

  // --- FINANCES ---
  {
    slug: 'financial-overview',
    categoryId: 'finances',
    title: { en: 'Financial Management', ru: 'Финансовый менеджмент' },
    summary: {
      en: 'Understanding revenue streams, cost structure and financial planning.',
      ru: 'Источники дохода, структура расходов и финансовое планирование.',
    },
    content: {
      en: [
        { heading: 'Revenue Sources', body: 'Your airline earns money from:\n\n- **Passenger tickets**: Primary revenue source\n- **Cargo operations**: If you have cargo-capable aircraft\n- **In-flight services**: Onboard sales and premium services\n- **Codeshare agreements**: Revenue from alliance partners\n\n{{tip|Diversify your revenue by adding cargo operations alongside passenger services.}}' },
        { heading: 'Cost Structure', body: 'Major costs include:\n\n- **Fuel**: 30-40% of operating costs\n- **Staff salaries**: Based on headcount and skill level\n- **Aircraft maintenance**: Scales with fleet age\n- **Lease payments**: If you\'re leasing aircraft\n- **Airport fees**: Landing, gate, and handling fees\n- **Loan interest**: If you\'ve taken out loans\n\n{{info|Alliance benefits can reduce fuel and maintenance costs by up to 5%.}}' },
        { heading: 'Financial Health', body: 'Key indicators of financial health:\n\n- **Cash reserves**: Always maintain a buffer for unexpected costs\n- **Profit margin**: Aim for at least 10-15% net margin\n- **Debt ratio**: Keep total debt below 60% of assets\n- **Cash flow**: Ensure positive operating cash flow each turn' },
      ],
      ru: [
        { heading: 'Источники дохода', body: 'Ваша авиакомпания зарабатывает на:\n\n- **Пассажирских билетах**: основной источник дохода\n- **Грузовых перевозках**: если есть грузовые самолёты\n- **Бортовом обслуживании**: продажи на борту и премиум-сервисы\n- **Код-шерингу**: доходы от партнёров по альянсу\n\n{{tip|Диверсифицируйте доходы, добавив грузовые операции к пассажирским.}}' },
        { heading: 'Структура расходов', body: 'Основные расходы:\n\n- **Топливо**: 30-40% операционных расходов\n- **Зарплаты персонала**: зависят от количества и уровня\n- **Обслуживание самолётов**: растёт с возрастом флота\n- **Лизинговые платежи**: если самолёты в аренде\n- **Аэропортовые сборы**: посадка, гейт, обслуживание\n- **Проценты по кредитам**: если брали займы\n\n{{info|Бонусы альянса могут снизить расходы на топливо и обслуживание до 5%.}}' },
        { heading: 'Финансовое здоровье', body: 'Ключевые индикаторы финансового здоровья:\n\n- **Денежные резервы**: всегда поддерживайте буфер\n- **Маржа прибыли**: стремитесь к 10-15% чистой маржи\n- **Коэффициент долга**: держите долг ниже 60% активов\n- **Денежный поток**: обеспечьте положительный операционный поток каждый ход' },
      ],
    },
    tags: ['finances', 'revenue', 'costs', 'profit'],
    lastUpdated: '2026-02-18',
    views: 10500,
    helpful: 634,
    relatedArticles: ['route-basics', 'cabin-pricing'],
  },

  // --- ALLIANCES ---
  {
    slug: 'alliances-overview',
    categoryId: 'alliances',
    title: { en: 'Alliance System Overview', ru: 'Обзор системы альянсов' },
    summary: {
      en: 'How alliances work, their benefits, and how to join or create one.',
      ru: 'Как работают альянсы, их преимущества, и как вступить или создать.',
    },
    content: {
      en: [
        { heading: 'What Are Alliances?', body: 'Alliances are **cooperative groups of airlines** that share benefits and collaborate on route networks. They provide economic bonuses and increase your competitive position.\n\nThere are two types:\n- **Major Alliances**: Pre-existing alliances (like Star Alliance, oneworld)\n- **Player Alliances**: Created by players for $5M' },
        { heading: 'Alliance Benefits', body: 'Members enjoy these bonuses:\n\n- 🤝 **Codeshare Bonus**: +3-10% revenue on alliance routes\n- ⭐ **Reputation Bonus**: +2-5% reputation gain\n- ⛽ **Fuel Discount**: 1-5% off fuel costs\n- 🔧 **Maintenance Discount**: 1-5% off maintenance\n\n{{tip|Benefits increase with alliance level and member count.}}' },
        { heading: 'Creating an Alliance', body: 'To create your own alliance:\n\n1. Go to the **Alliances** page\n2. Click **Create Alliance**\n3. Set name, tag (2-5 chars), description, logo, and color\n4. Pay the **$5M creation fee**\n5. You become the alliance Leader\n\n{{warning|Creating an alliance costs $5M. Make sure you have sufficient funds!}}' },
        { heading: 'Roles', body: 'Alliance members have three possible roles:\n\n- 👑 **Leader**: Full control — can manage members, settings, and disband\n- 🛡️ **Officer**: Can accept/reject join requests and invite members\n- 👤 **Member**: Standard member — receives benefits\n\nLeaders can promote members to Officer and demote Officers.' },
        { heading: 'Leaderboard', body: 'Alliances are ranked on the [[alliance-leaderboard|Alliance Leaderboard]] based on:\n\n- Power Rating (composite score)\n- Total contribution points\n- Combined fleet size and route network\n- Average member reputation' },
      ],
      ru: [
        { heading: 'Что такое альянсы?', body: 'Альянсы — это **кооперативные группы авиакомпаний**, которые делят бонусы и сотрудничают по маршрутным сетям. Они дают экономические преимущества и усиливают вашу конкурентную позицию.\n\nДва типа:\n- **Крупные альянсы**: предустановленные (Star Alliance, oneworld)\n- **Игровые альянсы**: созданные игроками за $5M' },
        { heading: 'Преимущества альянса', body: 'Участники получают бонусы:\n\n- 🤝 **Код-шеринг**: +3-10% доход на маршрутах альянса\n- ⭐ **Репутация**: +2-5% прирост репутации\n- ⛽ **Скидка на топливо**: 1-5% экономии\n- 🔧 **Скидка на обслуживание**: 1-5% экономии\n\n{{tip|Бонусы растут с уровнем альянса и количеством участников.}}' },
        { heading: 'Создание альянса', body: 'Чтобы создать свой альянс:\n\n1. Перейдите на страницу **Альянсы**\n2. Нажмите **Создать альянс**\n3. Задайте название, тег (2-5 символов), описание, лого и цвет\n4. Заплатите **$5M** за создание\n5. Вы становитесь Лидером альянса\n\n{{warning|Создание альянса стоит $5M. Убедитесь, что у вас достаточно средств!}}' },
        { heading: 'Роли', body: 'Участники альянса имеют три роли:\n\n- 👑 **Лидер**: полный контроль — управление участниками, настройками, роспуск\n- 🛡️ **Офицер**: может принимать/отклонять заявки и приглашать\n- 👤 **Участник**: стандартный участник — получает бонусы\n\nЛидеры могут повышать участников до Офицера и понижать Офицеров.' },
        { heading: 'Рейтинг', body: 'Альянсы ранжируются в [[alliance-leaderboard|рейтинге альянсов]] по:\n\n- Рейтингу силы (композитный счёт)\n- Общим очкам вклада\n- Совокупному размеру флота и маршрутной сети\n- Средней репутации участников' },
      ],
    },
    tags: ['alliances', 'benefits', 'codeshare', 'cooperation'],
    lastUpdated: '2026-03-01',
    views: 8400,
    helpful: 510,
    relatedArticles: ['welcome', 'financial-overview'],
  },

  // --- STAFF ---
  {
    slug: 'staff-management',
    categoryId: 'staff',
    title: { en: 'Staff Management', ru: 'Управление персоналом' },
    summary: {
      en: 'Hiring, training, and managing your airline staff.',
      ru: 'Наём, обучение и управление персоналом авиакомпании.',
    },
    content: {
      en: [
        { heading: 'Staff Types', body: 'Your airline needs several types of staff:\n\n- ✈️ **Pilots**: Required for every aircraft. Must be certified for the aircraft type.\n- 🛎️ **Cabin Crew**: Flight attendants for passenger service.\n- 🔧 **Mechanics**: Maintain aircraft condition and reduce repair costs.\n- 📋 **Ground Staff**: Handle check-in, baggage, and gate operations.\n- 💼 **Management**: Improve overall airline efficiency.' },
        { heading: 'Hiring', body: 'To hire staff:\n\n1. Go to the **Staff** page\n2. Browse available candidates\n3. Check their skill level, experience, and salary requirements\n4. Hire the ones that fit your budget and needs\n\n{{tip|Higher-skilled staff cost more but significantly improve operations. Invest in quality pilots first.}}' },
        { heading: 'Training', body: 'Staff can be trained to improve their skills:\n\n- Training takes time (several game turns)\n- Cost depends on the training level\n- Higher-skilled staff produce better outcomes\n- Pilots can be trained on new aircraft types\n\n{{info|Well-trained cabin crew improves passenger satisfaction and your reputation score.}}' },
      ],
      ru: [
        { heading: 'Типы персонала', body: 'Вашей авиакомпании нужны несколько типов персонала:\n\n- ✈️ **Пилоты**: необходимы для каждого самолёта. Должны быть сертифицированы.\n- 🛎️ **Бортпроводники**: обслуживание пассажиров на борту.\n- 🔧 **Механики**: поддерживают состояние самолётов.\n- 📋 **Наземный персонал**: регистрация, багаж, гейт-операции.\n- 💼 **Менеджмент**: улучшает общую эффективность.' },
        { heading: 'Наём', body: 'Чтобы нанять персонал:\n\n1. Перейдите на страницу **Персонал**\n2. Просмотрите доступных кандидатов\n3. Проверьте их уровень навыков, опыт и зарплатные ожидания\n4. Наймите подходящих\n\n{{tip|Более квалифицированный персонал стоит дороже, но значительно улучшает операции. Инвестируйте в качественных пилотов в первую очередь.}}' },
        { heading: 'Обучение', body: 'Персонал можно обучать для повышения навыков:\n\n- Обучение занимает время (несколько игровых ходов)\n- Стоимость зависит от уровня обучения\n- Квалифицированный персонал даёт лучшие результаты\n- Пилоты могут обучаться на новые типы самолётов\n\n{{info|Хорошо обученные бортпроводники повышают удовлетворённость пассажиров и вашу репутацию.}}' },
      ],
    },
    tags: ['staff', 'hiring', 'training', 'pilots', 'crew'],
    lastUpdated: '2026-02-15',
    views: 5900,
    helpful: 367,
    relatedArticles: ['welcome', 'financial-overview'],
  },

  // --- AIRPORTS ---
  {
    slug: 'hub-selection',
    categoryId: 'airports',
    title: { en: 'Hub Selection Guide', ru: 'Руководство по выбору хаба' },
    summary: {
      en: 'How to choose the best hub airport for your airline.',
      ru: 'Как выбрать лучший хаб-аэропорт для вашей авиакомпании.',
    },
    content: {
      en: [
        { heading: 'What is a Hub?', body: 'A **hub airport** is your airline\'s main base of operations. Most of your routes will originate from your hub.\n\nYour hub determines:\n- Geographic advantage for routes\n- Available destinations within range\n- Competition level\n- Airport fees' },
        { heading: 'Choosing a Hub', body: 'Consider these factors:\n\n- **Geographic centrality**: Central locations reach more destinations\n- **Market size**: Larger markets generate more local demand\n- **Competition**: Less competition = easier to build market share\n- **Airport quality**: Better airports have lower delay rates\n- **Fees**: Some airports are more expensive than others\n\n{{tip|Major airports like JFK, LHR, and NRT have high demand but fierce competition. Consider secondary airports for easier growth.}}' },
        { heading: 'Secondary Hubs', body: 'As your airline grows, consider adding **secondary hubs**:\n\n- Expand your network reach\n- Reduce connecting times for passengers\n- Diversify geographic risk\n- Capture new markets\n\n{{info|Each hub requires dedicated staff and aircraft, so only expand when financially ready.}}' },
      ],
      ru: [
        { heading: 'Что такое хаб?', body: '**Хаб-аэропорт** — главная база операций вашей авиакомпании. Большинство маршрутов начинаются из хаба.\n\nХаб определяет:\n- Географическое преимущество для маршрутов\n- Доступные направления в пределах дальности\n- Уровень конкуренции\n- Аэропортовые сборы' },
        { heading: 'Выбор хаба', body: 'Учитывайте эти факторы:\n\n- **Географическая центральность**: центральные локации достигают больше направлений\n- **Размер рынка**: крупные рынки генерируют больше местного спроса\n- **Конкуренция**: меньше конкуренции = легче расти\n- **Качество аэропорта**: лучшие аэропорты имеют меньше задержек\n- **Сборы**: некоторые аэропорты дороже других\n\n{{tip|Крупные аэропорты (JFK, LHR, NRT) имеют высокий спрос, но жёсткую конкуренцию. Рассмотрите вторичные аэропорты для более лёгкого роста.}}' },
        { heading: 'Вторичные хабы', body: 'По мере роста добавляйте **вторичные хабы**:\n\n- Расширение охвата сети\n- Сокращение пересадочного времени\n- Диверсификация географических рисков\n- Захват новых рынков\n\n{{info|Каждый хаб требует отдельный персонал и самолёты, расширяйтесь только при финансовой готовности.}}' },
      ],
    },
    tags: ['airports', 'hub', 'network', 'strategy'],
    lastUpdated: '2026-02-10',
    views: 7200,
    helpful: 421,
    relatedArticles: ['route-optimization', 'route-basics'],
  },

  // --- ADVANCED ---
  {
    slug: 'growth-strategies',
    categoryId: 'advanced',
    title: { en: 'Growth Strategies', ru: 'Стратегии роста' },
    summary: {
      en: 'Advanced strategies for scaling your airline efficiently.',
      ru: 'Продвинутые стратегии масштабирования вашей авиакомпании.',
    },
    content: {
      en: [
        { heading: 'Phase 1: Foundation (Turns 1-50)', body: 'In the early game, focus on:\n\n- **Master one hub**: Don\'t spread too thin\n- **Regional routes**: Start with short, profitable routes\n- **Cash preservation**: Keep reserves for emergencies\n- **Reputation building**: Maintain high service quality\n\n{{tip|It\'s better to have 5 highly profitable routes than 15 barely breaking even.}}' },
        { heading: 'Phase 2: Expansion (Turns 50-200)', body: 'Once profitable, begin expanding:\n\n- **Upgrade fleet**: Move from regional to narrow-body aircraft\n- **Add destinations**: Expand to medium-haul routes\n- **Join an alliance**: Gain codeshare and cost benefits\n- **Diversify**: Consider cargo operations for additional revenue\n\n{{info|Reinvest profits rather than hoarding cash. Fleet growth drives revenue growth.}}' },
        { heading: 'Phase 3: Global (Turns 200+)', body: 'For late-game dominance:\n\n- **Wide-body fleet**: Operate intercontinental routes\n- **Multiple hubs**: Establish presence in different regions\n- **Alliance leadership**: Lead or found your own alliance\n- **Market dominance**: Become the top airline on key routes\n\n{{warning|Rapid expansion without financial backing is the #1 cause of airline bankruptcy in the game.}}' },
      ],
      ru: [
        { heading: 'Фаза 1: Фундамент (Ходы 1-50)', body: 'В начале игры сосредоточьтесь на:\n\n- **Освоить один хаб**: не распыляйтесь\n- **Региональные маршруты**: начните с коротких прибыльных маршрутов\n- **Сохранение наличных**: держите резервы\n- **Строительство репутации**: поддерживайте высокое качество сервиса\n\n{{tip|Лучше 5 высокоприбыльных маршрутов, чем 15 на грани рентабельности.}}' },
        { heading: 'Фаза 2: Расширение (Ходы 50-200)', body: 'Когда станете прибыльными, начинайте расширение:\n\n- **Обновите флот**: перейдите от региональных к узкофюзеляжным\n- **Добавьте направления**: расширьтесь на среднемагистральные\n- **Вступите в альянс**: получите код-шеринг и скидки\n- **Диверсифицируйте**: рассмотрите грузовые операции\n\n{{info|Реинвестируйте прибыль вместо накопления. Рост флота двигает рост дохода.}}' },
        { heading: 'Фаза 3: Глобальная (Ходы 200+)', body: 'Для позднеигрового доминирования:\n\n- **Широкофюзеляжный флот**: межконтинентальные маршруты\n- **Множество хабов**: присутствие в разных регионах\n- **Лидерство в альянсе**: возглавьте или создайте свой\n- **Доминирование на рынке**: станьте первой авиакомпанией на ключевых маршрутах\n\n{{warning|Быстрое расширение без финансовой поддержки — причина №1 банкротств в игре.}}' },
      ],
    },
    tags: ['strategy', 'growth', 'advanced', 'expansion'],
    lastUpdated: '2026-03-02',
    views: 4300,
    helpful: 289,
    relatedArticles: ['welcome', 'route-optimization', 'hub-selection', 'alliances-overview'],
  },

  // --- IFS ---
  {
    slug: 'ifs-guide',
    categoryId: 'routes',
    title: { en: 'In-Flight Service (IFS)', ru: 'Бортовое обслуживание (IFS)' },
    summary: {
      en: 'Configure in-flight services to boost passenger satisfaction and revenue.',
      ru: 'Настройте бортовое обслуживание для повышения удовлетворённости и дохода.',
    },
    content: {
      en: [
        { heading: 'What is IFS?', body: 'In-Flight Service (IFS) refers to the amenities and services you provide to passengers during their flight. Better IFS leads to:\n\n- Higher passenger satisfaction\n- Improved reputation\n- Ability to charge premium prices\n- More repeat customers' },
        { heading: 'IFS Categories', body: 'You can configure these service areas:\n\n- **Meals**: From none to gourmet dining\n- **Beverages**: Basic to premium bar service\n- **Entertainment**: No entertainment to full IFE system\n- **Wi-Fi**: Not available to high-speed connectivity\n- **Amenity kits**: Economy basics to luxury kits\n\n{{tip|Match your IFS level to your pricing strategy. Economy-focused routes need basic IFS; premium routes need excellent IFS.}}' },
        { heading: 'Cost vs Benefit', body: 'Each IFS upgrade costs money per flight:\n\n- Basic IFS: ~$2-5 per passenger\n- Standard IFS: ~$8-15 per passenger\n- Premium IFS: ~$20-40 per passenger\n- Luxury IFS: ~$50-100+ per passenger\n\n{{info|The revenue increase from higher ticket prices should outweigh the IFS costs. Monitor your per-route profitability.}}' },
      ],
      ru: [
        { heading: 'Что такое IFS?', body: 'Бортовое обслуживание (IFS) — это удобства и сервисы, которые вы предоставляете пассажирам во время полёта. Лучший IFS ведёт к:\n\n- Более высокой удовлетворённости пассажиров\n- Улучшенной репутации\n- Возможности устанавливать премиум-цены\n- Большему количеству повторных клиентов' },
        { heading: 'Категории IFS', body: 'Вы можете настроить эти области сервиса:\n\n- **Питание**: от отсутствия до ресторанного уровня\n- **Напитки**: базовые до премиум-бара\n- **Развлечения**: от нуля до полной системы IFE\n- **Wi-Fi**: от отсутствия до высокоскоростного\n- **Наборы удобств**: от базовых до люксовых\n\n{{tip|Соотносите уровень IFS с ценовой стратегией. Эконом-маршрутам нужен базовый IFS; премиум — отличный.}}' },
        { heading: 'Цена vs Выгода', body: 'Каждое улучшение IFS стоит денег за рейс:\n\n- Базовый IFS: ~$2-5 на пассажира\n- Стандартный IFS: ~$8-15 на пассажира\n- Премиум IFS: ~$20-40 на пассажира\n- Люкс IFS: ~$50-100+ на пассажира\n\n{{info|Рост дохода от повышения цен на билеты должен превышать расходы на IFS. Следите за рентабельностью маршрутов.}}' },
      ],
    },
    tags: ['ifs', 'service', 'passenger', 'satisfaction'],
    lastUpdated: '2026-02-19',
    views: 6100,
    helpful: 378,
    relatedArticles: ['cabin-pricing', 'route-basics'],
  },
];
