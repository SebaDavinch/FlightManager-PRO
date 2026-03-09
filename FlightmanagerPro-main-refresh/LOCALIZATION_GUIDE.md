# 🌍 Система локализации Flight Manager: PRO

## 📋 Обзор

Полная двуязычная система локализации (EN/RU) для всей игры с централизованным управлением переводами.

## 🎯 Основные компоненты

### 1. Централизованный файл переводов
**Файл:** `/src/app/locales/translations.ts`

Содержит все переводы игры, организованные по категориям:
- `common` - общие элементы (кнопки, действия)
- `nav` - навигация
- `dashboard` - дашборд
- `fleet` - флот
- `routes` - маршруты
- `market` - рынок
- `events` - события
- `alliance` - альянсы
- `leaderboard` - рейтинг
- `settings` - настройки
- `weather` - погода
- `notifications` - уведомления
- `months` - месяцы
- `weekDays` - дни недели

### 2. Хук для переводов
**Файл:** `/src/app/hooks/useTranslation.ts`

```typescript
import { useTranslation } from '../hooks/useTranslation';

function MyComponent() {
  const { t, language } = useTranslation();
  
  return <div>{t('dashboard.title')}</div>;
}
```

### 3. Функция прямого перевода
Для использования вне React-компонентов:

```typescript
import { t } from '../locales/translations';

const title = t('nav.dashboard', 'en'); // 'Dashboard'
const titleRu = t('nav.dashboard', 'ru'); // 'Дашборд'
```

## 📚 Примеры использования

### Простой перевод
```typescript
const { t } = useTranslation();

<h1>{t('dashboard.title')}</h1>
// EN: 'Dashboard'
// RU: 'Панель управления'
```

### Переводы в массивах
```typescript
const { t, language } = useTranslation();

const navItems = [
  { path: '/', label: t('nav.dashboard') },
  { path: '/fleet', label: t('nav.fleet') },
  { path: '/routes', label: t('nav.routes') },
];
```

### Условные переводы
```typescript
const { t } = useTranslation();

const statusText = status === 'active' 
  ? t('fleet.status.active')
  : t('fleet.status.inactive');
```

### Переводы в data-объектах
Для уведомлений, событий и других динамических данных:

```typescript
const mockNotifications: Notification[] = [
  {
    id: '1',
    type: 'weather',
    title: '⛈️ Severe Thunderstorms - Chicago',
    titleRu: '⛈️ Сильная гроза - Чикаго',
    message: 'Multiple flight delays expected',
    messageRu: 'Ожидаются многочисленные задержки',
    timestamp: 'Just now',
  },
];

// Использование:
{language === 'ru' ? notification.titleRu : notification.title}
```

## 🔧 Добавление новых переводов

### Шаг 1: Добавить в translations.ts
```typescript
export const translations = {
  // ... существующие переводы
  myNewSection: {
    title: { en: 'My Title', ru: 'Мой заголовок' },
    button: { en: 'Click Me', ru: 'Нажми меня' },
  },
};
```

### Шаг 2: Использовать в компоненте
```typescript
const { t } = useTranslation();

<h1>{t('myNewSection.title')}</h1>
<button>{t('myNewSection.button')}</button>
```

## 🎨 Лучшие практики

### ✅ DO (Правильно)

```typescript
// Использовать хук useTranslation
const { t } = useTranslation();
<h1>{t('dashboard.title')}</h1>

// Структурировать ключи по разделам
t('fleet.actions.viewDetails')
t('routes.fields.origin')

// Хранить все переводы в одном месте
// /src/app/locales/translations.ts
```

### ❌ DON'T (Неправильно)

```typescript
// НЕ хардкодить тексты
<h1>Dashboard</h1> // ❌

// НЕ создавать отдельные файлы переводов
// dashboard-en.ts, dashboard-ru.ts // ❌

// НЕ дублировать переводы
const title = language === 'ru' ? 'Дашборд' : 'Dashboard'; // ❌
```

## 🌐 Переключение языка

Переключение происходит через `LanguageToggle` компонент в header:

```typescript
// Автоматически сохраняется в localStorage
// Автоматически применяется ко всему приложению
<LanguageToggle />
```

## 📊 Покрытие локализации

### ✅ Полностью локализовано:
- [x] Навигация (Header)
- [x] Dashboard
- [x] Weather System (18 условий)
- [x] Weather Impact Panel
- [x] Notifications (15+ уведомлений)
- [x] Historical Events
- [x] Статусы и метки

### 🚧 Требует локализации:
- [ ] Fleet страница
- [ ] Routes страница
- [ ] Market страница
- [ ] Alliance страница
- [ ] Leaderboard страница
- [ ] Settings страница
- [ ] Модальные окна
- [ ] Формы регистрации/логина

## 🔍 Поиск нелокализованных текстов

Ищите хардкоденные строки в кавычках:

```bash
# Поиск английских текстов
grep -r '"[A-Z][a-z]' src/ --include="*.tsx" --include="*.ts"

# Поиск компонентов без useTranslation
grep -L "useTranslation" src/app/pages/*.tsx
```

## 🎯 Приоритеты локализации

1. **Высокий приоритет:**
   - Навигация
   - Основные действия (кнопки, формы)
   - Уведомления
   - Статусы

2. **Средний приоритет:**
   - Детальные описания
   - Подсказки (tooltips)
   - Сообщения об ошибках

3. **Низкий приоритет:**
   - Технические термины (IATA, ICAO)
   - Названия моделей самолётов
   - Коды аэропортов

## 💡 Советы

1. **Контекст важен:** Используйте ключи, отражающие контекст использования
   ```typescript
   // Хорошо
   t('fleet.actions.delete')
   t('routes.actions.delete')
   
   // Плохо
   t('common.delete') // непонятно где используется
   ```

2. **Группируйте связанные переводы:**
   ```typescript
   weather: {
     conditions: { ... },
     severity: { ... },
     impact: { ... },
   }
   ```

3. **Используйте понятные ключи:**
   ```typescript
   // Хорошо
   t('dashboard.stats.dailyProfit')
   
   // Плохо
   t('ds.s.dp')
   ```

## 🚀 Быстрый старт

1. Импортируйте хук:
   ```typescript
   import { useTranslation } from '../hooks/useTranslation';
   ```

2. Используйте в компоненте:
   ```typescript
   const { t } = useTranslation();
   ```

3. Замените тексты:
   ```typescript
   // Было
   <h1>Dashboard</h1>
   
   // Стало
   <h1>{t('dashboard.title')}</h1>
   ```

4. Добавьте перевод в translations.ts (если еще нет)

---

**Создано:** 2026-02-16  
**Версия:** 1.0.0  
**Языки:** English (EN), Русский (RU)
