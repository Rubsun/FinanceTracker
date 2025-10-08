# API Endpoints и URL проекта

## Веб-страницы (Frontend)

### Основные страницы:
- **GET /** - Главная страница (редирект на login или dashboard)
- **GET /login.html** - Страница входа
- **GET /register.html** - Страница регистрации
- **GET /dashboard.html** - Главная страница с дашбордом (требует авторизации)

### Статические ресурсы:
- **GET /css/styles.css** - Стили приложения
- **GET /js/api.js** - Модуль для работы с API
- **GET /js/utils.js** - Утилиты (уведомления, форматирование)
- **GET /js/auth.js** - Логика авторизации
- **GET /js/dashboard.js** - Логика дашборда

## API Endpoints (Backend)

### Аутентификация (`/api/auth`)
- **POST /api/auth/register** - Регистрация нового пользователя
  - Body: `{ username, email, password }`
  - Response: `{ success, data: { user, token } }`

- **POST /api/auth/login** - Вход пользователя
  - Body: `{ email, password }`
  - Response: `{ success, data: { user, token } }`

- **GET /api/auth/me** - Получение информации о текущем пользователе
  - Headers: `Authorization: Bearer <token>`
  - Response: `{ success, data: { user } }`

### Категории (`/api/categories`)
Все эндпоинты требуют авторизации (Bearer token)

- **GET /api/categories** - Получить все категории пользователя
  - Query params: `?type=income|expense` (опционально)
  - Response: `{ success, data: [categories] }`

- **POST /api/categories** - Создать новую категорию
  - Body: `{ name, type: "income"|"expense" }`
  - Response: `{ success, data: category }`

- **GET /api/categories/:id** - Получить категорию по ID
  - Response: `{ success, data: category }`

- **PUT /api/categories/:id** - Обновить категорию
  - Body: `{ name?, type? }`
  - Response: `{ success, data: category }`

- **DELETE /api/categories/:id** - Удалить категорию
  - Response: `{ success, data: {} }`

### Транзакции (`/api/transactions`)
Все эндпоинты требуют авторизации (Bearer token)

- **GET /api/transactions** - Получить все транзакции пользователя
  - Query params:
    - `?type=income|expense` - фильтр по типу
    - `?category=<categoryId>` - фильтр по категории
    - `?startDate=<date>` - начальная дата
    - `?endDate=<date>` - конечная дата
    - `?page=<number>` - номер страницы (по умолчанию 1)
    - `?limit=<number>` - количество на странице (по умолчанию 10)
  - Response: `{ success, data: [transactions], pagination: {...} }`

- **POST /api/transactions** - Создать новую транзакцию
  - Body: `{ amount, type: "income"|"expense", category, description?, date? }`
  - Response: `{ success, data: transaction }`

- **GET /api/transactions/:id** - Получить транзакцию по ID
  - Response: `{ success, data: transaction }`

- **PUT /api/transactions/:id** - Обновить транзакцию
  - Body: `{ amount?, type?, category?, description?, date? }`
  - Response: `{ success, data: transaction }`

- **DELETE /api/transactions/:id** - Удалить транзакцию
  - Response: `{ success, data: {} }`

- **GET /api/transactions/stats/summary** - Получить статистику
  - Query params:
    - `?startDate=<date>` - начальная дата (опционально)
    - `?endDate=<date>` - конечная дата (опционально)
  - Response: `{ success, data: { totalIncome, totalExpense, balance, transactionCount } }`

### Системные эндпоинты
- **GET /health** - Проверка работоспособности сервера
  - Response: `{ status: "OK", timestamp: "..." }`

- **GET /api-docs** - Swagger документация API
  - Открывает интерактивную документацию API

## Примеры использования

### Регистрация:
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@example.com","password":"password123"}'
```

### Вход:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

### Создание категории:
```bash
curl -X POST http://localhost:3000/api/categories \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"name":"Food","type":"expense"}'
```

### Создание транзакции:
```bash
curl -X POST http://localhost:3000/api/transactions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"amount":100.50,"type":"expense","category":"<categoryId>","description":"Grocery shopping"}'
```

### Получение статистики:
```bash
curl -X GET http://localhost:3000/api/transactions/stats/summary \
  -H "Authorization: Bearer <token>"
```

