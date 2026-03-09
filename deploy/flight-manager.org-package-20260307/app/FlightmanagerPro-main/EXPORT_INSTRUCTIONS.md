# 📦 Инструкции по экспорту в VSCode

## Метод 1: Скачивание всего проекта (рекомендуется)

### Из Figma Make:
1. Нажмите на кнопку **Export** или **Download** в интерфейсе Figma Make
2. Выберите формат **ZIP** для скачивания всего проекта
3. Сохраните файл на компьютер
4. Распакуйте архив в удобную папку

### Открытие в VSCode:
1. Откройте **Visual Studio Code**
2. Выберите **File → Open Folder**
3. Найдите и выберите распакованную папку проекта
4. VSCode откроет проект

## Метод 2: Ручное копирование файлов

Если экспорт недоступен, создайте папку вручную и скопируйте файлы:

### Структура папок для создания:
```
flight-manager-pro/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   ├── layouts/
│   │   │   ├── icons/
│   │   │   └── figma/
│   │   ├── contexts/
│   │   ├── data/
│   │   └── pages/
│   └── styles/
├── public/
└── .vscode/
```

### Важные файлы в корне проекта:
- ✅ `package.json` - ОБЯЗАТЕЛЬНО
- ✅ `tsconfig.json` - ОБЯЗАТЕЛЬНО
- ✅ `tsconfig.node.json` - ОБЯЗАТЕЛЬНО
- ✅ `vite.config.ts` - ОБЯЗАТЕЛЬНО
- ✅ `postcss.config.mjs` - ОБЯЗАТЕЛЬНО
- ✅ `index.html` - ОБЯЗАТЕЛЬНО
- ✅ `src/main.tsx` - ОБЯЗАТЕЛЬНО
- ✅ `.gitignore` - рекомендуется
- ✅ `README.md` - рекомендуется
- ✅ `.env.example` - опционально

## После экспорта - Первые шаги

### Шаг 1: Откройте терминал в VSCode
- Windows/Linux: `Ctrl + `` ` ``
- macOS: `Cmd + `` ` ``

### Шаг 2: Установите зависимости
```bash
npm install
```

Это создаст папку `node_modules` с всеми необходимыми библиотеками.

### Шаг 3: Запустите проект
```bash
npm run dev
```

### Шаг 4: Откройте в браузере
Перейдите на `http://localhost:5173`

## Проверка целостности проекта

Убедитесь, что присутствуют все ключевые файлы:

### ✅ Конфигурационные файлы
- [ ] `package.json` - список зависимостей
- [ ] `tsconfig.json` - конфигурация TypeScript
- [ ] `vite.config.ts` - конфигурация Vite
- [ ] `index.html` - HTML точка входа
- [ ] `src/main.tsx` - JavaScript точка входа

### ✅ Исходный код
- [ ] `src/app/App.tsx` - главный компонент
- [ ] `src/app/routes.tsx` - настройка маршрутизации
- [ ] `src/app/contexts/GameContext.tsx` - игровая логика
- [ ] `src/app/contexts/LanguageContext.tsx` - локализация
- [ ] `src/app/contexts/ThemeContext.tsx` - темизация

### ✅ Данные игры
- [ ] `src/app/data/gameData.ts` - самолеты, типы данных
- [ ] `src/app/data/airports.ts` - список аэропортов
- [ ] `src/app/data/servers.ts` - серверы игры

### ✅ Страницы
- [ ] `src/app/pages/Login.tsx`
- [ ] `src/app/pages/Register.tsx`
- [ ] `src/app/pages/CreateAirline.tsx`
- [ ] `src/app/pages/Dashboard.tsx`
- [ ] `src/app/pages/Fleet.tsx`
- [ ] `src/app/pages/Routes.tsx`
- [ ] `src/app/pages/Markets.tsx`
- [ ] `src/app/pages/Finances.tsx`
- [ ] `src/app/pages/Airline.tsx`
- [ ] `src/app/pages/Alliances.tsx`

### ✅ Стили
- [ ] `src/styles/index.css` - главный CSS
- [ ] `src/styles/theme.css` - CSS переменные темы
- [ ] `src/styles/tailwind.css` - Tailwind конфиг
- [ ] `src/styles/leaflet.css` - стили карт

## Размер проекта

После установки зависимостей:
- **node_modules**: ~500-800 MB (это нормально!)
- **src**: ~5-10 MB
- **Итого**: ~800 MB

⚠️ **Важно**: Папка `node_modules` НЕ должна быть в Git! Файл `.gitignore` уже настроен.

## Возможные проблемы при экспорте

### Проблема 1: Отсутствует package.json
**Решение**: Файл уже создан и находится в корне проекта. Скопируйте его.

### Проблема 2: Отсутствует index.html
**Решение**: Файл создан в корне проекта.

### Проблема 3: Не работает импорт в VSCode
**Решение**: 
1. Закройте и откройте VSCode
2. Выполните `npm install`
3. Перезапустите TypeScript Server (Ctrl+Shift+P → "TypeScript: Restart TS Server")

### Проблема 4: Ошибки TypeScript
**Решение**: Убедитесь, что файлы `tsconfig.json` и `tsconfig.node.json` присутствуют.

### Проблема 5: Tailwind CSS не работает
**Решение**: 
- Проверьте наличие `vite.config.ts`
- Убедитесь, что в нем подключен плагин `@tailwindcss/vite`
- Проверьте, что `src/styles/index.css` импортируется в `src/main.tsx`

## Контрольный список экспорта

Перед началом работы в VSCode убедитесь:

- [ ] Все файлы скопированы/экспортированы
- [ ] Структура папок соответствует описанной выше
- [ ] `package.json` находится в корне проекта
- [ ] Выполнена команда `npm install`
- [ ] Dev-сервер запускается без ошибок (`npm run dev`)
- [ ] Приложение открывается в браузере
- [ ] Нет критических ошибок в консоли

## Дополнительные файлы

### .gitignore
Автоматически игнорирует:
- `node_modules/`
- `dist/`
- `.env`
- Lock файлы (`pnpm-lock.yaml`, `package-lock.json`)

### VSCode настройки
В папке `.vscode/`:
- `settings.json` - настройки редактора
- `extensions.json` - рекомендуемые расширения

## Команды для работы

После успешного экспорта и установки:

```bash
# Разработка
npm run dev          # Запуск dev-сервера (http://localhost:5173)

# Сборка
npm run build        # Создает папку dist/ с оптимизированными файлами

# Превью
npm run preview      # Просмотр продакшен-сборки локально

# Установка дополнительных пакетов
npm install <package-name>
```

## Готовность к разработке

Проект готов к работе, если:
1. ✅ `npm run dev` запускается без ошибок
2. ✅ Браузер открывает приложение на `localhost:5173`
3. ✅ Вы видите страницу Login/Register
4. ✅ Можете создать аккаунт и войти в игру
5. ✅ VSCode показывает автодополнение для TypeScript и Tailwind

## Полезные ссылки

- **Vite документация**: https://vitejs.dev
- **React документация**: https://react.dev
- **Tailwind CSS v4**: https://tailwindcss.com
- **React Router**: https://reactrouter.com
- **TypeScript**: https://www.typescriptlang.org

---

**Успешного экспорта! 🚀**

Если возникли проблемы, обратитесь к файлу `SETUP_GUIDE.md` для подробных инструкций.
