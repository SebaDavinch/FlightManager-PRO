# ⚡ Шпаргалка по командам - Flight Manager: PRO

Быстрый справочник всех команд для работы с проектом.

---

## 📦 NPM команды

### Основные команды разработки

```bash
# Запуск dev-сервера (http://localhost:5173)
npm run dev

# Сборка проекта для продакшена
npm run build

# Предпросмотр продакшен-сборки
npm run preview

# Линтинг кода
npm run lint
```

### Управление зависимостями

```bash
# Установка всех зависимостей
npm install

# Установка новой зависимости
npm install <package-name>

# Установка dev-зависимости
npm install -D <package-name>

# Обновление зависимостей
npm update

# Проверка устаревших пакетов
npm outdated

# Удаление node_modules
rm -rf node_modules
# или на Windows:
rmdir /s /q node_modules
```

---

## 🔧 Git команды

### Начало работы

```bash
# Инициализация репозитория
git init

# Клонирование репозитория
git clone <repository-url>

# Проверка статуса
git status

# Просмотр изменений
git diff
```

### Ветки

```bash
# Создание новой ветки
git checkout -b feature/my-feature

# Переключение на ветку
git checkout main

# Список всех веток
git branch -a

# Удаление ветки
git branch -d feature/my-feature

# Удаление удаленной ветки
git push origin --delete feature/my-feature
```

### Коммиты

```bash
# Добавить все файлы
git add .

# Добавить конкретный файл
git add path/to/file.tsx

# Создать коммит
git commit -m "feat: add new feature"

# Изменить последний коммит
git commit --amend

# Просмотр истории коммитов
git log --oneline
```

### Push/Pull

```bash
# Отправить изменения
git push origin feature/my-feature

# Получить изменения
git pull origin main

# Получить изменения и rebase
git pull --rebase origin main
```

### Полезные команды

```bash
# Отменить изменения в файле
git checkout -- path/to/file.tsx

# Сбросить все изменения
git reset --hard HEAD

# Посмотреть удаленные репозитории
git remote -v

# Добавить remote
git remote add origin <repository-url>
```

---

## 🐛 Отладка и очистка

### Очистка кеша и зависимостей

```bash
# Очистка кеша npm
npm cache clean --force

# Удаление node_modules и переустановка
rm -rf node_modules package-lock.json
npm install

# Очистка кеша Vite
rm -rf node_modules/.vite

# Полная очистка (Linux/Mac)
rm -rf node_modules package-lock.json dist .vite
npm install

# Полная очистка (Windows)
rmdir /s /q node_modules
del package-lock.json
rmdir /s /q dist
rmdir /s /q .vite
npm install
```

### Очистка данных браузера

```javascript
// В консоли браузера (F12)
localStorage.clear()
sessionStorage.clear()
location.reload()

// Очистка конкретного ключа
localStorage.removeItem('registrationData')
localStorage.removeItem('isLoggedIn')
```

---

## 🔍 VSCode команды

### Палитра команд (Ctrl/Cmd + Shift + P)

```
TypeScript: Restart TS Server
Format Document
Organize Imports
Change Language Mode
```

### Горячие клавиши

```
Ctrl/Cmd + P              # Быстрый поиск файлов
Ctrl/Cmd + Shift + P      # Command Palette
Ctrl/Cmd + B              # Показать/скрыть боковую панель
Ctrl/Cmd + `              # Открыть терминал
Ctrl/Cmd + Shift + F      # Поиск по всему проекту
Ctrl/Cmd + D              # Выбрать следующее вхождение
Ctrl/Cmd + /              # Закомментировать строку
Ctrl/Cmd + Shift + K      # Удалить строку
Alt + ↑/↓                 # Переместить строку вверх/вниз
Ctrl/Cmd + Enter          # Вставить строку ниже
F2                        # Переименовать символ
F12                       # Перейти к определению
Shift + F12               # Найти все ссылки
```

---

## 🌐 Браузер

### Dev Tools (F12)

```
Ctrl/Cmd + Shift + C      # Инспектор элементов
Ctrl/Cmd + Shift + I      # Открыть DevTools
Ctrl/Cmd + Shift + J      # Консоль
Ctrl/Cmd + R              # Обновить страницу
Ctrl/Cmd + Shift + R      # Жесткая перезагрузка (очистка кеша)
F5                        # Обновить
Ctrl/Cmd + F5             # Жесткая перезагрузка
```

### Полезные команды в консоли

```javascript
// Показать все ключи localStorage
Object.keys(localStorage)

// Показать все данные localStorage
for(let key in localStorage) {
  console.log(key, localStorage.getItem(key))
}

// Экспорт данных
JSON.stringify(localStorage)

// Импорт данных
Object.keys(data).forEach(key => localStorage.setItem(key, data[key]))
```

---

## 📝 TypeScript команды

```bash
# Проверка типов без сборки
npx tsc --noEmit

# Создание tsconfig.json
npx tsc --init

# Проверка версии TypeScript
npx tsc --version
```

---

## 🎨 Tailwind команды

```bash
# В проекте используется Tailwind v4
# Конфигурация в vite.config.ts

# IntelliSense в VSCode:
# Установите расширение "Tailwind CSS IntelliSense"
```

---

## 🔧 Vite команды

```bash
# Dev сервер (с открытием браузера)
npm run dev -- --open

# Dev сервер на другом порту
npm run dev -- --port 3000

# Dev сервер с доступом из сети
npm run dev -- --host

# Сборка с анализом размера бандла
npm run build -- --mode production

# Предпросмотр с другим портом
npm run preview -- --port 4000
```

---

## 📊 Полезные одноразовые команды

### Поиск в файлах

```bash
# Поиск текста в файлах (Linux/Mac)
grep -r "searchText" src/

# Поиск файлов по имени
find src/ -name "*.tsx"

# Подсчет строк кода
find src/ -name "*.tsx" | xargs wc -l
```

### Информация о проекте

```bash
# Размер папки
du -sh node_modules/

# Количество файлов
find src/ -type f | wc -l

# Список установленных пакетов
npm list --depth=0

# Проверка на уязвимости
npm audit

# Исправление уязвимостей
npm audit fix
```

---

## 🚀 Production сборка

```bash
# 1. Сборка проекта
npm run build

# 2. Проверка сборки локально
npm run preview

# 3. Деплой (пример для Netlify)
# Загрузите папку dist/ на Netlify/Vercel/etc
```

---

## 🔄 Обновление проекта

```bash
# Обновить все зависимости до последних версий
npx npm-check-updates -u
npm install

# Обновить только patch версии
npm update

# Обновить конкретный пакет
npm install react@latest
```

---

## 📱 Тестирование на разных устройствах

```bash
# Запуск с доступом из локальной сети
npm run dev -- --host

# Ваше приложение будет доступно на:
# http://192.168.x.x:5173 (проверьте вывод в терминале)
```

---

## 🆘 Команды для решения проблем

### Проблема: Порт занят

```bash
# Найти процесс на порту 5173 (Linux/Mac)
lsof -i :5173

# Убить процесс
kill -9 <PID>

# Windows
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

### Проблема: Не работает hot reload

```bash
# Остановить сервер (Ctrl+C)
# Удалить .vite
rm -rf node_modules/.vite
# Запустить снова
npm run dev
```

### Проблема: TypeScript ошибки

```bash
# Перезапустить TypeScript сервер в VSCode
# Ctrl/Cmd + Shift + P → "TypeScript: Restart TS Server"

# Или очистить и переустановить
rm -rf node_modules package-lock.json
npm install
```

---

## 💡 Советы

### Быстрая навигация в VSCode

```
Ctrl/Cmd + P, затем:
  filename.tsx          # Поиск файла
  @symbolName          # Поиск символа в файле
  :42                  # Перейти на строку 42
  #searchTerm          # Поиск по файлу
```

### Быстрое создание компонента

```bash
# Создать файл и открыть в VSCode
code src/app/components/NewComponent.tsx
```

### Проверка перед коммитом

```bash
# Запустить все проверки
npm run lint && npm run build

# Если все ОК, коммитить
git add .
git commit -m "feat: add new feature"
```

---

## 📚 Документация

```bash
# Открыть README в VSCode
code README.md

# Все документы проекта:
START_HERE.md              # Начать здесь
QUICK_START.md             # Быстрый старт
SETUP_GUIDE.md             # Подробная установка
EXPORT_INSTRUCTIONS.md     # Инструкции экспорта
PROJECT_SUMMARY.md         # Сводка проекта
CONTRIBUTING.md            # Гайд для контрибьюторов
COMMANDS_CHEATSHEET.md     # Этот файл
```

---

**Сохраните эту шпаргалку для быстрого доступа! ⚡**
