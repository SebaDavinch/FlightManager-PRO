# 🏆 Leaderboard - Руководство разработчика

## Обзор

Страница Leaderboard (`/src/app/pages/Leaderboard.tsx`) предоставляет глобальную таблицу лидеров авиакомпаний с различными метриками ранжирования.

## Структура компонента

### Основные разделы

1. **Заголовок страницы**
   - Иконка трофея
   - Название "Leaderboard"
   - Описание

2. **Карточка текущего ранга**
   - Общая позиция игрока
   - Net Worth
   - Размер флота
   - Количество маршрутов

3. **Таблица лидеров с табами**
   - Net Worth (стоимость)
   - Revenue (доход)
   - Fleet Size (размер флота)
   - Reputation (репутация)

4. **Достижения месяца**
   - Market Leader
   - Fleet Commander
   - Customer Favorite

## Интерфейс данных

```typescript
interface LeaderboardEntry {
  rank: number;              // Текущая позиция в рейтинге
  previousRank: number;      // Предыдущая позиция
  airlineName: string;       // Название авиакомпании
  iataCode: string;          // IATA код
  icaoCode: string;          // ICAO код
  logo: string;              // Логотип (emoji или URL)
  hq: string;                // Штаб-квартира (код аэропорта)
  value: number;             // Основное значение для сортировки
  fleet: number;             // Размер флота
  routes: number;            // Количество маршрутов
  passengers: number;        // Пассажиропоток
  reputation: number;        // Репутация (0-100)
  allianceName?: string;     // Название альянса (опционально)
}
```

## Функции

### generateMockLeaderboard(sortBy: string)

Генерирует mock данные для таблицы лидеров.

**Параметры:**
- `sortBy` - тип сортировки ('networth', 'revenue', 'fleet', 'reputation')

**Возвращает:**
- Массив из 10 `LeaderboardEntry`

**Пример:**
```typescript
const leaderboard = generateMockLeaderboard('networth');
```

### formatCurrency(amount: number)

Форматирует число в валюту USD.

**Пример:**
```typescript
formatCurrency(1000000) // "$1,000,000"
```

### formatNumber(num: number)

Форматирует число с разделителями тысяч.

**Пример:**
```typescript
formatNumber(1234567) // "1,234,567"
```

### getRankIcon(rank: number)

Возвращает иконку для позиции в рейтинге.

**Логика:**
- Rank 1: Золотая корона (👑)
- Rank 2: Серебряная медаль (🥈)
- Rank 3: Бронзовая награда (🥉)
- Другие: Номер позиции (#4, #5, и т.д.)

### getRankChange(current: number, previous: number)

Показывает изменение позиции.

**Возвращает:**
- Зеленая стрелка вверх ⬆️ - улучшение
- Красная стрелка вниз ⬇️ - ухудшение
- Серая черта ➖ - без изменений

### getRowStyle(entry: LeaderboardEntry)

Определяет стили для строки таблицы.

**Логика:**
- Rank 1: Золотой градиент + золотая левая граница
- Rank 2: Серебряный градиент + серебряная левая граница
- Rank 3: Бронзовый градиент + бронзовая левая граница
- Текущая авиакомпания: Голубой градиент + голубая левая граница
- Остальные: Прозрачная граница

### renderLeaderboardTable(data, valueKey)

Отрисовывает таблицу лидеров.

**Параметры:**
- `data` - массив записей
- `valueKey` - какое поле использовать для основного значения

## Анимации

Использует `motion` (Framer Motion) для плавного появления элементов:

```typescript
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: index * 0.05 }}
>
```

Каждая карточка появляется с задержкой `index * 0.05` секунд.

## Интеграция с GameContext

Компонент использует данные из `GameContext`:
- `gameState.airline.name` - название текущей авиакомпании
- `gameState.cash` - текущий баланс
- `gameState.fleet.length` - размер флота
- `gameState.routes.length` - количество маршрутов
- `gameState.reputation` - репутация

## Стилизация

### Tailwind классы

**Градиенты:**
```css
bg-gradient-to-r from-yellow-500/10 to-transparent  /* Золото */
bg-gradient-to-r from-gray-400/10 to-transparent    /* Серебро */
bg-gradient-to-r from-amber-600/10 to-transparent   /* Бронза */
bg-gradient-to-r from-cyan-500/10 to-transparent    /* Текущий игрок */
```

**Границы:**
```css
border-l-4 border-yellow-500  /* Золото */
border-l-4 border-gray-400    /* Серебро */
border-l-4 border-amber-600   /* Бронза */
border-l-4 border-cyan-500    /* Текущий игрок */
```

## Будущие улучшения

### Backend интеграция

Заменить `generateMockLeaderboard` на реальный API:

```typescript
const fetchLeaderboard = async (category: string) => {
  const response = await fetch(`/api/leaderboard/${category}`);
  return await response.json();
};
```

### Real-time обновления

Использовать WebSocket для live обновлений:

```typescript
useEffect(() => {
  const ws = new WebSocket('wss://api.example.com/leaderboard');
  
  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    setLeaderboardData(data);
  };
  
  return () => ws.close();
}, []);
```

### История рейтинга

Добавить график изменения позиции во времени:

```typescript
interface RankHistory {
  date: Date;
  rank: number;
  category: string;
}
```

### Фильтры и поиск

Добавить возможность фильтрации:
- По серверу
- По альянсу
- По стране
- Поиск по названию авиакомпании

## Тестирование

### Пример теста (Jest)

```typescript
describe('Leaderboard', () => {
  it('should display top 10 airlines', () => {
    const leaderboard = generateMockLeaderboard('networth');
    expect(leaderboard).toHaveLength(10);
  });
  
  it('should highlight current airline', () => {
    const { container } = render(<Leaderboard />);
    const currentAirline = container.querySelector('.border-cyan-500');
    expect(currentAirline).toBeTruthy();
  });
  
  it('should show rank change indicators', () => {
    const change = getRankChange(5, 8);
    expect(change).toContainElement('ArrowUp');
  });
});
```

## Производительность

### Оптимизация

1. **Мемоизация данных:**
```typescript
const leaderboardData = useMemo(() => ({
  networth: generateMockLeaderboard('networth'),
  revenue: generateMockLeaderboard('revenue'),
  fleet: generateMockLeaderboard('fleet'),
  reputation: generateMockLeaderboard('reputation'),
}), [gameState]);
```

2. **Виртуализация для больших списков:**
```typescript
import { useVirtualizer } from '@tanstack/react-virtual';
```

## Локализация

Для добавления переводов в `LanguageContext.tsx`:

```typescript
const translations = {
  en: {
    'leaderboard.title': 'Leaderboard',
    'leaderboard.networth': 'Net Worth',
    'leaderboard.revenue': 'Revenue',
    'leaderboard.fleet': 'Fleet Size',
    'leaderboard.reputation': 'Reputation',
  },
  ru: {
    'leaderboard.title': 'Таблица лидеров',
    'leaderboard.networth': 'Стоимость',
    'leaderboard.revenue': 'Доход',
    'leaderboard.fleet': 'Размер флота',
    'leaderboard.reputation': 'Репутация',
  }
};
```

## Доступность (A11y)

### ARIA атрибуты

```typescript
<div role="table" aria-label="Airline leaderboard">
  <div role="row" aria-rowindex={index + 1}>
    <div role="cell">...</div>
  </div>
</div>
```

### Клавиатурная навигация

```typescript
<Tabs onKeyDown={handleKeyDown}>
  {/* Tab navigation */}
</Tabs>
```

## FAQ

**Q: Почему mock данные?**  
A: В текущей версии нет backend. В будущем данные будут загружаться с сервера.

**Q: Как часто обновляется рейтинг?**  
A: В текущей версии - при каждой загрузке страницы. С backend - каждый ход (1 час).

**Q: Можно ли посмотреть профиль другого игрока?**  
A: Пока нет, но эта функция планируется в будущих версиях.

**Q: Как попасть в топ-3?**  
A: Увеличивайте Net Worth, покупайте самолеты, создавайте прибыльные маршруты!

## Связанные файлы

- `/src/app/routes.tsx` - конфигурация роута
- `/src/app/components/layouts/MainLayout.tsx` - навигация
- `/src/app/contexts/GameContext.tsx` - игровое состояние
- `/src/app/components/ui/tabs.tsx` - компонент табов
- `/src/app/components/ui/card.tsx` - карточки
- `/src/app/components/ui/badge.tsx` - бейджи

## Контакты

Вопросы и предложения: создайте issue в репозитории проекта.

---

**Версия:** 1.1.0  
**Последнее обновление:** 15.02.2026  
**Автор:** Flight Manager: PRO Team
