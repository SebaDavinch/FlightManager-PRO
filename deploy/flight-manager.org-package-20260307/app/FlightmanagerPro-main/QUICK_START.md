# ⚡ Быстрый старт - Flight Manager: PRO

## 🎯 За 5 минут до запуска

### 1. Проверьте Node.js
```bash
node --version
# Должно быть v18.0.0 или выше
```

Нет Node.js? → Скачайте: https://nodejs.org

### 2. Откройте проект в VSCode
```bash
# В терминале перейдите в папку проекта
cd flight-manager-pro

# Откройте VSCode
code .
```

### 3. Установите зависимости
```bash
npm install
```
⏱️ ~2-3 минуты

### 4. Запустите приложение
```bash
npm run dev
```

### 5. Откройте браузер
```
http://localhost:5173
```

## 🎮 Первые шаги в игре

1. **Register** → Создайте аккаунт
2. **Choose Server** → Выберите "Modern Server"
3. **Create Airline**:
   - Name: `MyAirline`
   - IATA: `MA`
   - ICAO: `MYA`
   - Hub: `JFK`
4. **Start Playing!** ✈️

## 📂 Основные файлы

```
src/app/
├── App.tsx              # 🏠 Главный компонент
├── routes.tsx           # 🗺️ Маршрутизация
├── contexts/
│   └── GameContext.tsx  # 🎮 Игровая логика
├── data/
│   ├── gameData.ts      # ✈️ Самолеты и данные
│   └── airports.ts      # 🌍 Аэропорты
└── pages/               # 📄 Все страницы
```

## 🔧 Полезные команды

| Команда | Что делает |
|---------|-----------|
| `npm run dev` | Запуск разработки |
| `npm run build` | Сборка проекта |
| `npm run preview` | Просмотр сборки |
| `Ctrl + C` | Остановить сервер |

## 🎨 Изменить тему

Отредактируйте `/src/styles/theme.css`:
```css
:root {
  --primary: 220 90% 56%;  /* Синий */
  --secondary: 280 100% 70%; /* Фиолетовый */
}
```

## ➕ Добавить самолет

Отредактируйте `/src/app/data/gameData.ts`:
```typescript
export const aircraftDatabase: Aircraft[] = [
  {
    id: 'my-plane',
    model: 'Boeing 777-300ER',
    manufacturer: 'Boeing',
    price: 375000000,
    yearIntroduced: 2004,
    // ... остальные поля
  }
];
```

## 🌐 Изменить язык

Переключатель языка находится в правом верхнем углу (🌍).

Добавить переводы: `/src/app/contexts/LanguageContext.tsx`

## ❌ Проблемы?

### Порт занят?
Vite автоматически выберет другой (5174, 5175...)

### Ошибки в консоли?
```bash
# Очистите и переустановите
rm -rf node_modules
npm install
```

### Приложение не грузится?
```javascript
// В консоли браузера (F12)
localStorage.clear()
location.reload()
```

### VSCode не видит типы?
`Ctrl/Cmd + Shift + P` → `TypeScript: Restart TS Server`

## 📚 Подробные гайды

- **Полная установка**: `SETUP_GUIDE.md`
- **Экспорт проекта**: `EXPORT_INSTRUCTIONS.md`
- **Описание функций**: `README.md`

## 🚀 Готово!

Теперь вы можете:
- ✅ Покупать самолеты
- ✅ Создавать маршруты
- ✅ Управлять финансами
- ✅ Настраивать бортовое обслуживание
- ✅ Вступать в альянсы

**Приятной игры! ✈️**
