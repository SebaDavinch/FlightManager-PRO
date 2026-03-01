# 🌍 World News System Integration Guide

Руководство по размещению и использованию системы мировых новостей в Flight Manager: PRO

## 📍 Места размещения новостей

### 1. **Dashboard Widget** (Главная страница)
```tsx
import { WorldNewsWidget } from '../components/WorldNewsWidget';
import { useGame } from '../contexts/GameContext';

function Dashboard() {
  const { worldNews } = useGame();
  
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Другие виджеты */}
      
      {/* World News Widget */}
      <WorldNewsWidget
        news={worldNews}
        maxItems={5}
        showFilters={false}
      />
    </div>
  );
}
```

**Расположение:** Правая колонка Dashboard, под основной статистикой  
**Показывает:** Последние 5 новостей  
**Особенности:** Компактный вид, ссылка на полную страницу

---

### 2. **Global News Page** (Отдельная страница)
**URL:** `/global-news`  
**Навигация:** В главном меню между "Leaderboard" и "Aircraft Explorer"

**Особенности:**
- Полная история всех новостей сервера
- Фильтры по категориям
- Поиск по тексту
- Фильтр по приоритету (Breaking, High, All)
- Детальный просмотр в модальном окне

---

### 3. **Notifications Modal** (Опционально)
```tsx
// Добавить в NotificationsModal.tsx
import { worldNews } from GameContext;

// Конвертировать breaking news в уведомления
const breakingNewsNotifications = worldNews
  .filter(n => n.priority === 'breaking')
  .map(n => ({
    id: n.id,
    type: 'world_news',
    title: n.headline,
    message: n.content,
    timestamp: n.timestamp,
    read: false,
  }));
```

---

## 🔄 Генерация новостей

### Автоматическая генерация при событиях

#### 1. **Aircraft Lifespan Events**
```typescript
// В advanceDay() в GameContext
const { events, warnings, worldMessages } = 
  processOverdueAircraftForTurn(
    gameState.fleet,
    newDate,
    gameState.airline.name
  );

// Создать новости для worldMessages
import { createAircraftIncidentNews } from '../utils/worldNewsSystem';

events.forEach(event => {
  if (event.worldMessage) {
    const news = createAircraftIncidentNews(
      gameState.airline.name,
      { manufacturer: event.aircraftInfo.manufacturer, model: event.aircraftInfo.model },
      event.type === 'emergency_landing' ? 'emergency_landing' : 'engine_failure',
      {
        monthsOverdue: getMonthsOverdue(aircraft, newDate),
        age: event.aircraftInfo.age,
        route: event.aircraftInfo.route,
        cost: event.costs?.repair,
      },
      newDate,
      currentTurn,
      language
    );
    
    setWorldNews(prev => [news, ...prev]);
  }
});
```

#### 2. **Weather Events**
```typescript
// В weather processing
import { createWeatherNews } from '../utils/worldNewsSystem';

if (severeWeatherDetected) {
  const news = createWeatherNews(
    'JFK',
    'John F. Kennedy International',
    'Severe Thunderstorms',
    'severe',
    {
      cancellations: 45,
      delays: 120,
      affectedAirlines: 8,
    },
    gameState.date,
    currentTurn,
    language
  );
  
  setWorldNews(prev => [news, ...prev]);
}
```

#### 3. **Competition Events**
```typescript
// Когда игрок открывает новый маршрут
import { createCompetitionNews } from '../utils/worldNewsSystem';

const news = createCompetitionNews(
  gameState.airline.name,
  'route_launch',
  { route: 'LAX-SYD' },
  gameState.date,
  currentTurn,
  language
);

setWorldNews(prev => [news, ...prev]);
```

#### 4. **Achievement Events**
```typescript
// Когда игрок достигает milestone
import { createAchievementNews } from '../utils/worldNewsSystem';

const news = createAchievementNews(
  gameState.airline.name,
  '1 Million Passengers Carried',
  gameState.date,
  currentTurn,
  language
);

setWorldNews(prev => [news, ...prev]);
```

---

## 📊 Структура новостей

### WorldNewsItem Interface
```typescript
{
  id: string;                         // Уникальный ID
  category: WorldNewsCategory;        // Категория новости
  priority: WorldNewsPriority;        // Приоритет (low/medium/high/breaking)
  timestamp: string;                  // ISO timestamp
  date: { day, month, year };         // Игровая дата
  turn: number;                       // Номер хода
  headline: string;                   // Заголовок
  content: string;                    // Содержание
  emoji: string;                      // Эмодзи для иконки
  affectedAirline?: string;           // Затронутая авиакомпания
  affectedAirport?: string;           // Затронутый аэропорт
  affectedRoute?: string;             // Затронутый маршрут
  financialImpact?: number;           // Финансовое влияние
  reputationImpact?: number;          // Влияние на репутацию
  isGlobal: boolean;                  // Видно всем vs только затронутым
}
```

### Категории новостей
```typescript
type WorldNewsCategory = 
  | 'aircraft_incident'   // 🚨 Инциденты с самолетами
  | 'weather'            // ⛈️ Погодные события
  | 'market'             // 💰 Рыночные события
  | 'competition'        // 🏢 Действия конкурентов
  | 'regulation'         // 📋 Регулятивные изменения
  | 'economy'            // 📈 Экономические события
  | 'alliance'           // 🤝 События альянсов
  | 'achievement';       // 🏆 Достижения игроков
```

### Приоритеты
```typescript
type WorldNewsPriority = 
  | 'low'       // Обычные новости
  | 'medium'    // Важные новости
  | 'high'      // Очень важные новости
  | 'breaking';  // СРОЧНЫЕ новости (анимация, красный цвет)
```

---

## 🎨 UI комп��ненты

### WorldNewsWidget (для Dashboard)
```tsx
<WorldNewsWidget
  news={worldNews}          // Массив новостей
  maxItems={5}              // Макс. количество для отображения
  showFilters={false}       // Показать фильтры по категориям
/>
```

**Особенности:**
- Компактный дизайн
- Последние N новостей
- Breaking news highlight
- Ссылка на полную страницу
- Цветовая кодировка по категориям

### GlobalNews (полная страница)
**Автоматически использует `worldNews` из GameContext**

**Особенности:**
- Сетка новостей (2 колонки на больших экранах)
- Фильтры по категориям с количеством новостей
- Поиск по тексту
- Фильтр по приоритету
- Модальное окно с детальной информацией
- Анимация для breaking news

---

## 🔧 Интеграция с GameContext

### 1. Добавить state для новостей
```typescript
const [worldNews, setWorldNews] = useState<WorldNewsItem[]>([]);
```

### 2. Экспортировать в контекст
```typescript
return (
  <GameContext.Provider value={{
    // ... existing values
    worldNews,
  }}>
```

### 3. Добавить в типы
```typescript
interface GameContextType {
  // ... existing props
  worldNews: WorldNewsItem[];
}
```

### 4. Генерировать новости в advanceDay()
```typescript
const advanceDay = () => {
  setGameState(prev => {
    // ... advance date logic
    
    // Generate news from various events
    const newNews: WorldNewsItem[] = [];
    
    // Aircraft events
    const aircraftEvents = processOverdueAircraftForTurn(...);
    aircraftEvents.events.forEach(event => {
      if (event.worldMessage) {
        newNews.push(createAircraftIncidentNews(...));
      }
    });
    
    // Weather events
    const weatherEvents = processWeatherImpactForTurn(...);
    weatherEvents.notifications.forEach(notification => {
      newNews.push(createWeatherNews(...));
    });
    
    // Update news
    setWorldNews(prev => [...newNews, ...prev].slice(0, 500)); // Keep max 500
    
    return newState;
  });
};
```

---

## 📱 Примеры использования

### Dashboard
```tsx
function Dashboard() {
  const { worldNews } = useGame();
  
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Col 1: Stats */}
      <div className="lg:col-span-2">
        <QuickStats />
        <RevenueChart />
      </div>
      
      {/* Col 2: News + Weather */}
      <div>
        <WorldNewsWidget news={worldNews} maxItems={5} />
        <WeatherWidget />
      </div>
    </div>
  );
}
```

### Manual News Creation
```typescript
// Создать новость вручную
const customNews: WorldNewsItem = {
  id: `news-${Date.now()}`,
  category: 'market',
  priority: 'medium',
  timestamp: new Date().toISOString(),
  date: gameState.date,
  turn: currentTurn,
  headline: '💰 Fuel Prices Increase',
  content: 'Global fuel prices have increased by 8% due to supply chain issues.',
  emoji: '💰',
  isGlobal: true,
};

setWorldNews(prev => [customNews, ...prev]);
```

### Filter News
```typescript
import { 
  getRecentNews, 
  getBreakingNews, 
  filterNewsByCategory 
} from '../utils/worldNewsSystem';

// Последние 10 новостей
const recent = getRecentNews(worldNews, 10);

// Только breaking news
const breaking = getBreakingNews(worldNews);

// Только инциденты с самолетами
const incidents = filterNewsByCategory(worldNews, 'aircraft_incident');
```

---

## 🎯 Best Practices

### 1. Приоритеты новостей
```typescript
// Breaking - только для критических событий
- Аварийные посадки
- Крупные катастрофы
- Экстремальная погода

// High - важные события
- Отказы двигателей
- Сильная погода
- Новые регулирования

// Medium - обычные события  
- Новые маршруты конкурентов
- Изменения рынка
- Достижения

// Low - малозначимые события
- Мелкие достижения
- Обычная активность
```

### 2. Ограничение количества
```typescript
// Автоматическая очистка старых новостей
import { cleanupOldNews } from '../utils/worldNewsSystem';

const cleaned = cleanupOldNews(worldNews, gameState.date);
setWorldNews(cleaned); // Удалит новости старше 30 дней
```

### 3. Локализация
```typescript
// Всегда создавать новости с текущим языком
const news = createAircraftIncidentNews(
  // ... params
  language  // 'en' или 'ru' из useLanguage()
);
```

### 4. Performance
```typescript
// Использовать мемоизацию для фильтрации
const recentNews = useMemo(
  () => getRecentNews(worldNews, 5),
  [worldNews]
);
```

---

## 🔄 Автоматическая генерация новостей

### В advanceDay() добавить:
```typescript
const advanceDay = () => {
  setGameState(prev => {
    const newDate = calculateNewDate(prev.date);
    const currentTurn = prev.turn + 1;
    const newNews: WorldNewsItem[] = [];
    
    // 1. Aircraft Lifespan Events
    if (prev.fleet.length > 0) {
      const { events } = processOverdueAircraftForTurn(
        prev.fleet,
        newDate,
        prev.airline.name
      );
      
      events.forEach(event => {
        if (event.worldMessage) {
          newNews.push(
            createAircraftIncidentNews(
              prev.airline.name,
              { 
                manufacturer: event.aircraftInfo.manufacturer, 
                model: event.aircraftInfo.model 
              },
              event.type as 'emergency_landing' | 'engine_failure',
              {
                monthsOverdue: getMonthsOverdue(findAircraft(event.aircraftId), newDate),
                age: event.aircraftInfo.age,
                route: event.aircraftInfo.route,
                cost: event.costs?.repair || 0,
              },
              newDate,
              currentTurn,
              language
            )
          );
        }
      });
    }
    
    // 2. Weather Events  
    const weatherImpact = processWeatherImpactForTurn(prev.routes, newDate);
    weatherImpact.severeWeatherAirports.forEach(airport => {
      newNews.push(
        createWeatherNews(
          airport.code,
          airport.name,
          airport.condition,
          'severe',
          {
            cancellations: airport.cancellations,
            delays: airport.delays,
            affectedAirlines: airport.affectedAirlines,
          },
          newDate,
          currentTurn,
          language
        )
      );
    });
    
    // 3. Random Competition Events (5% chance)
    if (Math.random() < 0.05) {
      newNews.push(
        createCompetitionNews(
          randomAirline(),
          'route_launch',
          { route: randomRoute() },
          newDate,
          currentTurn,
          language
        )
      );
    }
    
    // Update world news
    setWorldNews(prev => 
      [...newNews, ...prev].slice(0, NEWS_DISPLAY_CONFIG.MAX_HISTORY)
    );
    
    return {
      ...prev,
      date: newDate,
      turn: currentTurn,
      // ... other updates
    };
  });
};
```

---

## 🌐 API Reference

### Функции создания новостей

#### createAircraftIncidentNews()
```typescript
createAircraftIncidentNews(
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
  date: { day, month, year },
  turn: number,
  language: 'en' | 'ru'
): WorldNewsItem
```

#### createWeatherNews()
```typescript
createWeatherNews(
  airport: string,
  airportName: string,
  weatherType: string,
  severity: 'mild' | 'moderate' | 'severe',
  details: {
    cancellations: number;
    delays: number;
    affectedAirlines: number;
  },
  date: { day, month, year },
  turn: number,
  language: 'en' | 'ru'
): WorldNewsItem
```

#### createCompetitionNews()
```typescript
createCompetitionNews(
  airline: string,
  action: 'route_launch' | 'fleet_expansion',
  details: {
    route?: string;
    aircraft?: string;
    count?: number;
  },
  date: { day, month, year },
  turn: number,
  language: 'en' | 'ru'
): WorldNewsItem
```

#### createAchievementNews()
```typescript
createAchievementNews(
  airline: string,
  milestone: string,
  date: { day, month, year },
  turn: number,
  language: 'en' | 'ru'
): WorldNewsItem
```

### Функции фильтрации

#### getRecentNews()
```typescript
getRecentNews(
  allNews: WorldNewsItem[],
  count?: number  // Default: 5
): WorldNewsItem[]
```

#### getBreakingNews()
```typescript
getBreakingNews(
  allNews: WorldNewsItem[]
): WorldNewsItem[]  // Only news < 1 hour old with priority='breaking'
```

#### filterNewsByCategory()
```typescript
filterNewsByCategory(
  allNews: WorldNewsItem[],
  category: WorldNewsCategory
): WorldNewsItem[]
```

#### getAirlineNews()
```typescript
getAirlineNews(
  allNews: WorldNewsItem[],
  airlineName: string
): WorldNewsItem[]
```

#### cleanupOldNews()
```typescript
cleanupOldNews(
  allNews: WorldNewsItem[],
  currentDate: { day, month, year }
): WorldNewsItem[]  // Removes news older than 30 days, keeps max 500
```

---

## ✅ Checklist для внедрения

- [x] Создана система worldNewsSystem.ts
- [x] Создан WorldNewsWidget компонент
- [x] Создана страница GlobalNews
- [x] Добавлен роут /global-news
- [x] Добавлен пункт в навигацию
- [x] Добавлен перевод nav.globalNews
- [x] Интегрировано с GameContext
- [ ] **TODO: Добавить WorldNewsWidget на Dashboard**
- [ ] **TODO: Генерировать новости в advanceDay()**
- [ ] **TODO: Создавать новости при открытии маршрутов**
- [ ] **TODO: Создавать новости при покупке самолетов**
- [ ] **TODO: Создавать новости при достижениях**

---

**Версия:** 1.0.0  
**Дата:** 2026-02-19  
**Автор:** Flight Manager: PRO Development Team
