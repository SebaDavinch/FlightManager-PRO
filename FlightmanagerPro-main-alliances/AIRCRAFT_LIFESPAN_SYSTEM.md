# Aircraft Lifespan Management System

Комплексная система управления жизненным циклом самолетов для Flight Manager: PRO

## 📋 Обзор

Система отслеживает возраст самолетов в парке игрока и генерирует события на основе их состояния:

1. **Предупреждение за 10 месяцев** до окончания срока службы
2. **Уведомление об истечении срока** когда lifespan заканчивается
3. **События для просроченных самолетов** после истечения срока:
   - Аварийные посадки
   - Отказы двигателей
   - Неисправности систем
   - Повышенная стоимость ремонта
   - Потеря репутации

## 🏗️ Архитектура

### Файлы системы

```
/src/app/utils/aircraftLifespanSystem.ts          # Основная логика системы
/src/app/components/AircraftLifespanModal.tsx     # Модальное окно событий
/src/app/components/AircraftLifespanBadge.tsx     # Бейдж статуса самолета
/src/app/contexts/GameContext.tsx                 # Интеграция с контекстом игры
/src/app/components/NotificationsModal.tsx        # Обновлено для новых типов
```

### Структура данных

#### AircraftLifespanEvent
```typescript
{
  id: string;
  aircraftId: string;
  type: 'lifespan_warning' | 'lifespan_expired' | 'emergency_landing' | ...;
  timestamp: string;
  severity: 'info' | 'warning' | 'critical' | 'emergency';
  title: string;
  message: string;
  worldMessage?: string;  // Мировые новости
  costs?: {
    repair?: number;
    compensation?: number;
    fines?: number;
  };
  reputationImpact?: number;
  aircraftInfo?: {
    model: string;
    manufacturer: string;
    age: number;
    condition: number;
    route?: string;
  };
}
```

## ⚙️ Конфигурация

### LIFESPAN_CONFIG

```typescript
{
  WARNING_MONTHS_BEFORE: 10,        // За сколько месяцев предупредить
  CRITICAL_MONTHS_AFTER: 3,         // Критический период после истечения
  EMERGENCY_EVENT_CHANCE: 0.15,     // 15% шанс события каждый ход
  MAINTENANCE_COST_MULTIPLIER: 2.5, // Увеличение стоимости ремонта
  EFFICIENCY_DEGRADATION: 0.05,     // Снижение эффективности на 5%
}
```

### Срок службы самолетов (в месяцах)

```typescript
{
  // Boeing
  'b737-800': 300,      // 25 лет
  'b737max8': 360,      // 30 лет (новая модель)
  'b787-9': 360,        // 30 лет
  
  // Airbus
  'a320': 300,          // 25 лет
  'a321neo': 360,       // 30 лет
  'a350-900': 360,      // 30 лет
  
  // Embraer
  'e175': 280,          // 23 года
  
  'default': 300,       // По умолчанию 25 лет
}
```

## 🎯 Основные функции

### Проверка состояния

```typescript
// Получить оставшийся срок службы
getRemainingLifespan(aircraft, currentDate): number

// Проверить истечение срока
isLifespanExpired(aircraft, currentDate): boolean

// Проверить критическое состояние
isCriticalCondition(aircraft, currentDate): boolean

// Получить месяцы просрочки
getMonthsOverdue(aircraft, currentDate): number

// Получить статус жизненного цикла
getLifecycleStatus(aircraft, currentDate): 
  'new' | 'good' | 'aging' | 'old' | 'critical' | 'expired'
```

### Генерация событий

```typescript
// Обработать все самолеты после хода
processOverdueAircraftForTurn(
  fleet: Aircraft[],
  currentDate: { day, month, year },
  airlineName: string
): {
  events: AircraftLifespanEvent[];
  warnings: AircraftLifespanEvent[];
  worldMessages: string[];
}

// Создать событие для просроченного самолета
generateAircraftLifespanEvent(
  aircraft: Aircraft,
  currentDate: { day, month, year },
  airlineName: string,
  route?: string
): AircraftLifespanEvent | null
```

### Расчеты

```typescript
// Увеличенная стоимость обслуживания
calculateIncreasedMaintenanceCost(
  aircraft: Aircraft,
  currentDate: { day, month, year },
  baseCost: number
): number

// Штраф эффективности
calculateEfficiencyPenalty(
  aircraft: Aircraft,
  currentDate: { day, month, year }
): number  // 0-50%
```

## 🔄 Интеграция с GameContext

### Добавить в GameContext

```typescript
const [aircraftLifespanEvents, setAircraftLifespanEvents] = 
  useState<AircraftLifespanEvent[]>([]);
```

### Обновить advanceDay

```typescript
const advanceDay = () => {
  setGameState(prev => {
    // ... существующая логика смены даты ...
    
    // Обработать жизненный цикл самолетов
    const { events, warnings, worldMessages } = 
      processOverdueAircraftForTurn(
        prev.fleet,
        newDate,
        prev.airline.name
      );
    
    // Добавить события
    setAircraftLifespanEvents(prev => [...prev, ...events, ...warnings]);
    
    // Применить финансовое влияние
    let totalCosts = 0;
    let reputationChange = 0;
    
    events.forEach(event => {
      if (event.costs) {
        totalCosts += (event.costs.repair || 0) +
                     (event.costs.compensation || 0) +
                     (event.costs.fines || 0);
      }
      if (event.reputationImpact) {
        reputationChange += event.reputationImpact;
      }
    });
    
    // ... обновить состояние ...
  });
};
```

## 🎨 Компоненты UI

### AircraftLifespanModal

Модальное окно для отображения событий жизненного цикла.

```tsx
import { AircraftLifespanModal } from './components/AircraftLifespanModal';

<AircraftLifespanModal
  events={aircraftLifespanEvents}
  onClose={() => setAircraftLifespanEvents([])}
  onEventAcknowledge={(eventId) => {
    // Отметить событие как прочитанное
  }}
/>
```

**Особенности:**
- Пошаговый просмотр событий
- Детальная информация о самолете
- Финансовое влияние с разбивкой
- Влияние на репутацию
- Мировые новости для серьезных инцидентов
- Анимация для экстренных событий

### AircraftLifespanBadge

Компактный бейдж статуса самолета для отображения во флоте.

```tsx
import { AircraftLifespanBadge } from './components/AircraftLifespanBadge';

// Компактная версия
<AircraftLifespanBadge
  aircraft={aircraft}
  currentDate={gameState.date}
/>

// Детальная версия с прогресс-баром
<AircraftLifespanBadge
  aircraft={aircraft}
  currentDate={gameState.date}
  showDetails={true}
/>
```

**Статусы:**
- 🟢 **New** (>80% срока) - зеленый
- 🔵 **Good** (60-80%) - голубой
- 🟡 **Aging** (30-60%) - желтый
- 🟠 **Old** (<30%) - оранжевый
- 🔴 **Critical** (0-3 месяца просрочки) - красный
- 🔥 **EXPIRED** (>3 месяцев просрочки) - темно-красный с анимацией

## 📊 Типы событий

### 1. Lifespan Warning (⚠️)
**Когда:** За 10 месяцев до окончания срока  
**Severity:** Warning  
**Влияние:** Нет  
**Действие:** Предупредить игрока

### 2. Lifespan Expired (🔴)
**Когда:** Точно при истечении срока  
**Severity:** Critical  
**Влияние:** Нет  
**Действие:** Настоятельно рекомендовать замену

### 3. Emergency Landing (🚨)
**Когда:** Случайно при просрочке (15% + растет)  
**Severity:** Emergency  
**Влияние:**
- Ремонт: BaseCost × 2.5
- Компенсация: $150k + $10k/месяц просрочки
- Штрафы: $75k + $5k/месяц
- Репутация: -15 - 2/месяц просрочки
**Мировые новости:** ✅ Да

### 4. Engine Failure (⚠️)
**Когда:** Случайно при просрочке  
**Severity:** Emergency  
**Влияние:**
- Ремонт: BaseCost × 3.75
- Штрафы: $50k
- Репутация: -12 - просрочка
**Мировые новости:** ✅ Да

### 5. System Malfunction (🔧)
**Когда:** Случайно при просрочке  
**Severity:** Critical  
**Влияние:**
- Ремонт: BaseCost × 3.0
- Репутация: -8 - просрочка
**Мировые новости:** ✅ Да

### 6. Increased Maintenance (💰)
**Когда:** Случайно при просрочке  
**Severity:** Warning  
**Влияние:**
- Ремонт: BaseCost × 1.5
- Репутация: -3

## 🌍 Мировые новости

События с высокой серьезностью генерируют мировые сообщения:

```
"🌍 Breaking News: {Airline} flight makes emergency landing. 
The {Aircraft}, which exceeded its recommended service life by 
{months} months, experienced technical difficulties. 
Aviation authorities are investigating."
```

Эти сообщения:
- Отображаются в новостях сервера
- Видны всем игрокам
- Влияют на репутацию авиакомпании
- Создают конкурентное давление

## 📈 Прогрессия событий

### Шанс события в зависимости от просрочки

```
Месяц 1:  15.0% × 1.1 = 16.5%
Месяц 3:  15.0% × 1.3 = 19.5%
Месяц 6:  15.0% × 1.6 = 24.0%
Месяц 12: 15.0% × 2.2 = 33.0%
Максимум: 50%
```

### Увеличение затрат

```typescript
multiplier = 1 + (2.5 - 1) × (1 + monthsOverdue × 0.1)

Месяц 1:  × 1.65
Месяц 3:  × 1.95
Месяц 6:  × 2.40
Месяц 12: × 3.30
```

## 🎮 Игровой процесс

### Стратегии игрока

1. **Профилактическая замена**
   - Продавать самолеты до истечения срока
   - Избежать событий и потери репутации
   - Максимальная остаточная стоимость

2. **Рискованная эксплуатация**
   - Эксплуатировать до максимума
   - Экономия на новых самолетах
   - Риск дорогих событий

3. **Балансирование портфеля**
   - Смешивать новые и старые самолеты
   - Постепенное обновление флота
   - Минимизация капитальных затрат

### Индикаторы для игрока

- 🟢 **Safe Zone** (>10 месяцев): Спокойно эксплуатировать
- 🟡 **Warning Zone** (0-10 месяцев): Планировать замену
- 🔴 **Danger Zone** (просрочка 0-3 мес): Срочно заменить
- 🔥 **Critical Zone** (>3 месяцев): Высокий риск инцидентов

## 🔧 Настройка и тестирование

### Изменение срока службы

Отредактируйте `AIRCRAFT_LIFESPAN_DATA` в `aircraftLifespanSystem.ts`:

```typescript
'b737-800': 240,  // Сократить до 20 лет для тестирования
```

### Изменение шанса событий

```typescript
EMERGENCY_EVENT_CHANCE: 0.5,  // 50% для частых событий (тестирование)
```

### Тестирование

```typescript
// Симуляция старого самолета
const testAircraft = {
  id: 'b737-800',
  purchaseDate: { day: 1, month: 1, year: 2000 },
  // ... другие поля
};

const currentDate = { day: 1, month: 1, year: 2026 };  // 26 лет

const remaining = getRemainingLifespan(testAircraft, currentDate);
console.log('Remaining:', remaining);  // Отрицательное число = просрочка

const event = generateAircraftLifespanEvent(
  testAircraft, 
  currentDate, 
  'Test Airlines'
);
console.log('Event:', event);
```

## 📱 Интеграция в UI

### Dashboard
- Показать предупреждения о старых самолетах
- Счетчик самолетов с истекающим сроком

### Fleet страница
- `AircraftLifespanBadge` для каждого самолета
- Фильтр по статусу жизненного цикла
- Сортировка по оставшемуся сроку

### Finances страница
- Учитывать повышенные расходы на обслуживание
- Показать прогноз затрат на замену

### Market страница
- Рекомендации по замене старых самолетов
- Фильтр новых моделей

## 🚀 Будущие улучшения

### Планируемые функции

1. **Система модернизации**
   - Продление срока службы за деньги
   - Ограниченное количество модернизаций

2. **Страхование**
   - Покрытие расходов на инциденты
   - Ежемесячная премия

3. **Инспекции**
   - Регулярные проверки безопасности
   - Раннее обнаружение проблем

4. **Вторичный рынок**
   - Продажа старых самолетов
   - Покупка подержанных со скидкой

5. **Историческая статистика**
   - Журнал всех событий
   - Аналитика по моделям

### Баланс

- Мониторить частоту событий
- Настроить стоимость в соответствии с экономикой
- Тестировать влияние на репутацию
- Баланс риска и вознаграждения

## 📝 Примечания для разработчиков

### Производительность
- События генерируются только при смене хода
- Используется мемоизация для расчетов
- Легкие компоненты без тяжелых вычислений

### Локализация
- Все тексты поддерживают EN/RU
- Использовать `useLanguage` hook
- Добавить переводы в translations.ts

### Сохранение данных
- События хранятся в GameContext state
- Можно добавить localStorage для истории
- Синхронизация с backend через PocketBase

---

**Версия:** 1.0.0  
**Дата:** 2026-02-19  
**Автор:** Flight Manager: PRO Development Team
