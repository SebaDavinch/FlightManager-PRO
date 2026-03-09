# 🛡️ Admin Panel Setup Guide

## Быстрый старт

### 1️⃣ Установка Admin роли

Откройте консоль браузера (F12) и выполните:

```javascript
setAdminRole()
```

Или вручную:

```javascript
const user = JSON.parse(localStorage.getItem('currentUser'));
user.role = 'admin';
localStorage.setItem('currentUser', JSON.stringify(user));
location.reload();
```

### 2️⃣ Доступ к Admin Panel

После установки роли:
1. Откройте выпадающее меню с вашим никнеймом (в header)
2. Увидите новый пункт **Admin Panel** с красной иконкой Shield 🛡️
3. Перейдите в админку по пути `/admin`

## 🎨 Структура Admin Panel

### Разделы:

1. **Dashboard** ✅ - Полностью готов
   - 4 метрики (Servers, Users, Airlines, Revenue)
   - 3 графика (Player Activity, Revenue Trend, Server Distribution)
   - Top 5 Airlines рейтинг
   - Recent Activity лента

2. **Servers** ✅ - Полностью готов
   - Управление серверами
   - Метрики производительности (CPU, Memory)
   - Действия: Restart, Stop, Delete

3. **Users** 🚧 - Coming soon
4. **Airlines** 🚧 - Coming soon
5. **Monitoring** 🚧 - Coming soon
6. **Economy** 🚧 - Coming soon
7. **Content** 🚧 - Coming soon

## 🔐 Удаление Admin роли

```javascript
removeAdminRole()
```

Или вручную:

```javascript
const user = JSON.parse(localStorage.getItem('currentUser'));
user.role = 'user';
localStorage.setItem('currentUser', JSON.stringify(user));
location.reload();
```

## 🎯 Технологии

- **React Router** - роутинг `/admin`
- **Motion (Framer Motion)** - анимации
- **Recharts** - графики и диаграммы
- **Tailwind CSS** - стилизация
- **Lucide React** - иконки

## 📝 Примечания

- Admin Panel использует **красно-оранжевый градиент** (отличается от основного cyan)
- Доступ контролируется через `currentUser.role === 'admin'`
- Все данные пока **mock** (для разработки)
