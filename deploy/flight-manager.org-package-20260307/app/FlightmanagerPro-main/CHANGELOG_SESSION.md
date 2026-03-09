# Flight Manager: PRO - Changelog (session 2026-03-03)

> Документ для передачи контекста Copilot. Содержит все изменения, внесённые за последнюю сессию.

---

## 1. Объединение режимов FlightScheduleBuilder

**Файл:** `/src/app/pages/FlightScheduleBuilder.tsx`

### Что было
- Три отдельных режима: Simple, Advanced, Chain Builder.
- При входе на страницу рендерился экран выбора режима (карточки).
- Компонент `ChainBuilder` (`/src/app/components/ChainBuilder.tsx`) импортировался и рендерился при выборе соответствующего режима.

### Что стало
- Экран выбора режимов полностью убран.
- Страница сразу рендерит единый Advanced-редактор с полным функционалом:
  - Недельный горизонтальный таймлайн (7 дней x 24 часа).
  - Drag-and-drop блоки рейсов (`DraggableFlightBlock` + `DroppableTimelineDay`).
  - Сегментированные переключатели: **Direction**, **Quick Actions**, **Flight Type**.
  - Bulk Edit (выделение, массовое удаление, дублирование, сдвиг по времени, смена цвета).
  - Кнопка **Chain Overview** раскрывает read-only `ChainPreviewPanel`.

### Текущая структура state
```tsx
const [flightBlocks, setFlightBlocks] = useState<FlightBlock[]>([]);
const [isReturnFlight, setIsReturnFlight] = useState(false);  // направление
const [autoReturn, setAutoReturn] = useState(false);           // Smart Pair
const [isRepoFlight, setIsRepoFlight] = useState(false);       // Ferry flight
const [selectionMode, setSelectionMode] = useState(false);      // Bulk edit
const [selectedFlights, setSelectedFlights] = useState<string[]>([]);
const [showChainPreview, setShowChainPreview] = useState(false);
```

### Интерфейсы
```tsx
interface FlightBlock {
  id: string;
  from: string;
  to: string;
  day: number;           // 0-6 (Mon-Sun)
  startTime: number;     // минуты от начала дня (0-1440)
  flightDuration: number;
  turnaroundTime: number;
  color: string;
  isRepositionFlight?: boolean;
}

interface RouteInfo {
  from: string;
  to: string;
  distance: number;
  flightTime: number;
  isRepositionFlight?: boolean;
}
```

---

## 2. Добавлен Ferry Flight (Reposition) toggle

**Файл:** `/src/app/pages/FlightScheduleBuilder.tsx`

- Новый state `isRepoFlight` управляет типом создаваемых рейсов.
- В секции **Flight Controls** добавлена группа **Flight Type** с двумя кнопками:
  - `Regular` (по умолчанию) — обычный рейс.
  - `Ferry` — перегоночный рейс без пассажиров, бейдж `EMPTY`.
- При создании блока (как primary, так и return при Smart Pair) в поле `isRepositionFlight` передаётся значение `isRepoFlight` вместо `route.isRepositionFlight`.
- Ferry-рейсы отображаются с жёлтым бейджем `FERRY` в блоках таймлайна, списке Schedule Overview и ChainPreviewPanel.

---

## 3. Переработка кнопок управления

**Файл:** `/src/app/pages/FlightScheduleBuilder.tsx`

### Было
- Отдельные кнопки-тогглы для Smart Pair и Ferry Flight, текст переносился на узких экранах.

### Стало
- Три унифицированные группы **сегментированных переключателей** (как в iOS):
  1. **Flight Direction** — `FROM→TO` / `TO→FROM`
  2. **Quick Actions** — `Single` / `Smart Pair`
  3. **Flight Type** — `Regular` / `Ferry`
- Все кнопки имеют `whitespace-nowrap` для предотвращения переноса текста.
- Стиль: фон `bg-[#0f1420]`, рамка `border-[#2a2f3e]`, активная кнопка с цветной подсветкой и тенью.

---

## 4. Исправлен баг наложения блоков в Smart Pair

**Файл:** `/src/app/components/DraggableFlightBlock.tsx`

### Проблема
- Блок имел `position: absolute` и `h-full`, но без указания ширины.
- Элемент растягивался по содержимому (текст маршрута, время), превышая процентную ширину родительского контейнера.
- При Smart Pair два блока визуально накладывались друг на друга.

### Решение
- Добавлен класс `w-full` к корневому `div` компонента `DraggableFlightBlock`, чтобы блок не выходил за границы родительского контейнера.

**Строка до:**
```tsx
className="absolute h-full rounded-lg border-2 ..."
```
**Строка после:**
```tsx
className="absolute w-full h-full rounded-lg border-2 ..."
```

---

## 5. RouteCard: "Demand" -> "Passengers"

**Файл:** `/src/app/components/RouteCard.tsx`

- Метрика "Demand" в карточках маршрутов заменена на "Passengers".
- Функция `calculatePassengerStats()` считает суммарное количество пассажиров всех классов (economy + premiumEconomy + business + firstClass) с учётом load factor.
- Отображение: иконка `Users`, заголовок "Passengers", значение `totalPassengers / totalCapacity`.

---

## 6. Файл ChainBuilder.tsx — кандидат на удаление

**Файл:** `/src/app/components/ChainBuilder.tsx`

- Файл был воссоздан ранее для устранения ошибки импорта.
- На текущий момент **ни один файл не импортирует** `ChainBuilder`.
- Файл `FlightScheduleBuilder.tsx` импортирует только `ChainPreviewPanel`.
- **Можно безопасно удалить** `/src/app/components/ChainBuilder.tsx`.

---

## 7. Граф зависимостей (актуальный)

```
FlightScheduleBuilder.tsx
  ├── DroppableTimelineDay.tsx
  │     └── DraggableFlightBlock.tsx
  ├── ChainPreviewPanel.tsx
  ├── ui/card.tsx
  ├── ui/button.tsx
  ├── lucide-react (ArrowLeft, Plane, Clock, Calendar, Plus, Trash2, Save,
  │                  AlertCircle, AlertTriangle, Info, MapPin, CheckSquare,
  │                  Square, Copy, MoveHorizontal, Repeat, X, ArrowRight, Eye)
  ├── react-dnd + react-dnd-html5-backend
  └── sonner (toast)
```

---

## 8. Ключевые константы

```tsx
const TURNAROUND_TIME = 45;  // минут
const PIXELS_PER_HOUR = 60;
const ROUTE_COLORS = ['#06b6d4', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6'];
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
```

---

## 9. Стек и стиль

- **React 18** + **Vite** + **Tailwind CSS v4**
- **Тёмная тема** в стиле Discord: фоны `#0a0e1a`, `#0f1420`, `#1a1f2e`, рамки `#2a2f3e`.
- Градиенты: `from-cyan-500 via-purple-500 to-pink-500` для акцентов.
- Роутинг: `react-router` (Data mode, `createBrowserRouter`).
- Иконки: `lucide-react`.
- Drag & Drop: `react-dnd` + `react-dnd-html5-backend`.
- Тосты: `sonner`.
- Анимации: `motion/react` (Framer Motion).
