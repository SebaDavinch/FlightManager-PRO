# 🤝 Руководство по внесению изменений

Спасибо за интерес к Flight Manager: PRO! Мы приветствуем вклад от сообщества.

## 📋 Содержание

- [Кодекс поведения](#кодекс-поведения)
- [Как начать](#как-начать)
- [Процесс разработки](#процесс-разработки)
- [Структура проекта](#структура-проекта)
- [Стандарты кода](#стандарты-кода)
- [Коммиты](#коммиты)
- [Pull Requests](#pull-requests)
- [Баги и фичи](#баги-и-фичи)

## 🤝 Кодекс поведения

Участвуя в этом проекте, вы соглашаетесь соблюдать наш кодекс поведения:

- Будьте уважительны к другим участникам
- Приветствуйте конструктивную критику
- Фокусируйтесь на том, что лучше для проекта
- Проявляйте эмпатию к другим участникам сообщества

## 🚀 Как начать

### 1. Форк репозитория

Создайте форк проекта на GitHub.

### 2. Клонирование

```bash
git clone https://github.com/your-username/flight-manager-pro.git
cd flight-manager-pro
```

### 3. Установка зависимостей

```bash
npm install
```

### 4. Создание ветки

```bash
git checkout -b feature/your-feature-name
# или
git checkout -b fix/bug-description
```

### 5. Запуск приложения

```bash
npm run dev
```

## 💻 Процесс разработки

### Workflow

1. Создайте issue с описанием проблемы/фичи
2. Дождитесь одобрения/обсуждения
3. Создайте ветку от `main`
4. Внесите изменения
5. Протестируйте изменения
6. Создайте Pull Request
7. Пройдите code review
8. Merge!

### Типы веток

- `feature/*` - новая функциональность
- `fix/*` - исправление багов
- `refactor/*` - рефакторинг кода
- `docs/*` - изменения в документации
- `style/*` - изменения стилей
- `test/*` - добавление тестов

## 📂 Структура проекта

```
src/app/
├── components/      # React компоненты
│   ├── ui/         # UI компоненты (Radix UI)
│   ├── layouts/    # Layout компоненты
│   └── *.tsx       # Остальные компоненты
├── contexts/       # React Context (состояние)
├── data/           # Данные игры
├── pages/          # Страницы приложения
├── App.tsx         # Главный компонент
└── routes.tsx      # Конфигурация роутов
```

### Где добавлять код

| Тип изменения | Куда добавлять |
|--------------|----------------|
| Новая страница | `src/app/pages/` |
| Новый компонент | `src/app/components/` |
| Новая логика | `src/app/contexts/` |
| Новые данные | `src/app/data/` |
| Стили | `src/styles/` |

## 📝 Стандарты кода

### TypeScript

```typescript
// ✅ Правильно: используйте типы
interface AircraftProps {
  model: string;
  price: number;
}

function AircraftCard({ model, price }: AircraftProps) {
  // ...
}

// ❌ Неправильно: избегайте any
function AircraftCard(props: any) {
  // ...
}
```

### React компоненты

```typescript
// ✅ Правильно: функциональные компоненты
export function MyComponent() {
  return <div>Content</div>;
}

// ✅ Правильно: используйте хуки
function MyComponent() {
  const [state, setState] = useState(0);
  // ...
}

// ❌ Неправильно: не используйте классовые компоненты
class MyComponent extends React.Component {
  // ...
}
```

### Именование

```typescript
// Компоненты - PascalCase
export function AircraftCard() {}

// Переменные и функции - camelCase
const userName = 'John';
function getUserName() {}

// Константы - UPPER_SNAKE_CASE
const MAX_AIRCRAFT_COUNT = 100;

// Файлы компонентов - PascalCase.tsx
AircraftCard.tsx

// Утилиты и хуки - camelCase.ts
useGameState.ts
formatCurrency.ts
```

### Imports

```typescript
// 1. React импорты
import { useState, useEffect } from 'react';

// 2. Внешние библиотеки
import { Button } from './components/ui/button';
import { Plane } from 'lucide-react';

// 3. Внутренние импорты
import { useGame } from '../contexts/GameContext';
import { Aircraft } from '../data/gameData';

// 4. Стили (если есть)
import './styles.css';
```

### Стили

```typescript
// ✅ Правильно: используйте Tailwind классы
<div className="flex items-center gap-4 p-6 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600">

// ❌ Неправильно: избегайте inline стилей
<div style={{ display: 'flex', padding: '24px' }}>
```

## 📝 Коммиты

Используйте [Conventional Commits](https://www.conventionalcommits.org/):

### Формат

```
type(scope): subject

body (optional)

footer (optional)
```

### Типы

- `feat`: новая функциональность
- `fix`: исправление бага
- `docs`: изменения в документации
- `style`: форматирование, пропущенные точки с запятой и т.д.
- `refactor`: рефакторинг кода
- `test`: добавление тестов
- `chore`: обновление зависимостей, настройки и т.д.

### Примеры

```bash
# Новая фича
git commit -m "feat(fleet): add aircraft leasing option"

# Исправление бага
git commit -m "fix(routes): correct distance calculation"

# Документация
git commit -m "docs(readme): update installation instructions"

# Рефакторинг
git commit -m "refactor(contexts): simplify GameContext logic"

# Стили
git commit -m "style(airline): improve card hover animation"
```

## 🔄 Pull Requests

### Чек-лист перед созданием PR

- [ ] Код соответствует стандартам проекта
- [ ] Нет ошибок TypeScript
- [ ] Приложение запускается без ошибок
- [ ] Все изменения протестированы вручную
- [ ] Обновлена документация (если нужно)
- [ ] Коммиты следуют Conventional Commits
- [ ] Ветка обновлена с main

### Описание PR

```markdown
## Описание
Краткое описание изменений

## Тип изменения
- [ ] Новая функциональность
- [ ] Исправление бага
- [ ] Рефакторинг
- [ ] Документация
- [ ] Стили

## Тестирование
Опишите, как вы тестировали изменения

## Скриншоты (если применимо)
Добавьте скриншоты для визуальных изменений

## Связанные issues
Closes #123
```

## 🐛 Баги и фичи

### Создание issue для бага

```markdown
**Описание бага**
Четкое описание проблемы

**Шаги для воспроизведения**
1. Перейти на страницу '...'
2. Нажать на '...'
3. Прокрутить вниз до '...'
4. Увидеть ошибку

**Ожидаемое поведение**
Что должно было произойти

**Скриншоты**
Если применимо, добавьте скриншоты

**Окружение:**
 - OS: [например, Windows 10]
 - Браузер: [например, Chrome 120]
 - Версия: [например, 1.0.0]
```

### Создание issue для новой фичи

```markdown
**Описание фичи**
Четкое описание желаемой функциональности

**Почему это нужно?**
Объясните, какую проблему решает фича

**Предлагаемое решение**
Как вы видите реализацию?

**Альтернативы**
Есть ли альтернативные решения?

**Дополнительный контекст**
Любая дополнительная информация
```

## 🎨 Добавление новых самолетов

```typescript
// src/app/data/gameData.ts

export const aircraftDatabase: Aircraft[] = [
  // ... существу��щие самолеты
  {
    id: 'unique-id',
    model: 'Boeing 777-300ER',
    manufacturer: 'Boeing',
    type: 'Wide-body',
    price: 375000000,
    yearIntroduced: 2004,
    maxRange: 13650,
    maxSpeed: 896,
    fuelCapacity: 181280,
    cruiseSpeed: 850,
    seatingCapacity: {
      first: 8,
      business: 52,
      premiumEconomy: 24,
      economy: 242
    },
    length: 73.9,
    wingspan: 64.8,
    height: 18.5,
    maxTakeoffWeight: 351500,
    engines: 2,
    fuelConsumption: 8800,
    maintenanceCost: 450000,
    operatingCost: 12500,
    purchaseOptions: ['new', 'used', 'lease']
  }
];
```

## 🌍 Добавление переводов

```typescript
// src/app/contexts/LanguageContext.tsx

const translations = {
  en: {
    'new.key': 'English translation',
    // ...
  },
  ru: {
    'new.key': 'Русский перевод',
    // ...
  }
};
```

## 🎨 Изменение темы

```css
/* src/styles/theme.css */

:root {
  /* Измените цвета */
  --primary: 220 90% 56%;  /* Синий */
  --secondary: 280 100% 70%; /* Фиолетовый */
  
  /* Добавьте новые переменные */
  --custom-color: 120 50% 50%;
}
```

## 🧪 Тестирование

### Перед отправкой PR

1. **Запустит�� приложение**
   ```bash
   npm run dev
   ```

2. **Проверьте основные сценарии**
   - Регистрация нового аккаунта
   - Покупка самолета
   - Создание маршрута
   - Открытие модальных окон

3. **Проверьте в разных браузерах**
   - Chrome
   - Firefox
   - Safari (если доступен)

4. **Проверьте адаптивность**
   - Desktop (1920x1080)
   - Tablet (768x1024)
   - Mobile (375x667)

## 📚 Полезные ресурсы

- [React документация](https://react.dev)
- [TypeScript документация](https://www.typescriptlang.org/docs)
- [Tailwind CSS](https://tailwindcss.com)
- [Radix UI](https://www.radix-ui.com)
- [React Router](https://reactrouter.com)

## ❓ Вопросы?

Если у вас есть вопросы:

1. Проверьте существующие issues
2. Прочитайте документацию в `README.md`
3. Создайте новый issue с вопросом

## 🙏 Благодарности

Спасибо всем, кто вносит вклад в развитие Flight Manager: PRO!

---

**Приятной разработки! ✈️**
