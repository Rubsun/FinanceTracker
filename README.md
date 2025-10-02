# Personal Finance Tracker API

## Описание проекта

**Personal Finance Tracker API** — это RESTful API для управления личными финансами. Приложение позволяет пользователям отслеживать свои доходы и расходы, создавать категории транзакций и получать статистику по финансовой активности.

### Цели и задачи проекта

- Предоставить безопасный API для управления личными финансами
- Реализовать систему аутентификации и авторизации пользователей
- Обеспечить возможность создания и управления транзакциями (доходы/расходы)
- Предоставить функционал категоризации транзакций
- Реализовать аналитику и статистику финансовых операций
- Обеспечить валидацию данных и безопасность приложения
- Предоставить полную документацию API через Swagger

### Функции проекта

- **Веб-интерфейс**: современный и красивый UI для управления финансами
- **Аутентификация пользователей**: регистрация, вход, получение информации о текущем пользователе
- **Управление категориями**: создание, просмотр, обновление и удаление категорий транзакций
- **Управление транзакциями**: создание, просмотр, обновление и удаление финансовых транзакций
- **Фильтрация и поиск**: фильтрация транзакций по типу, категории, дате
- **Статистика**: получение сводной информации о доходах, расходах и балансе
- **Безопасность**: защита маршрутов через JWT токены, хеширование паролей, валидация данных
- **Docker поддержка**: легкий запуск через Docker Compose

## Используемые инструменты и технологии

### Основные технологии
- **Node.js** — серверная платформа
- **Express.js** — веб-фреймворк для Node.js
- **MongoDB** — NoSQL база данных
- **Mongoose** — ODM для MongoDB

### Безопасность
- **JsonWebToken (JWT)** — аутентификация на основе токенов
- **Bcrypt** — хеширование паролей
- **Helmet** — установка HTTP-заголовков безопасности
- **Zod** — валидация и преобразование данных

### Тестирование
- **Jest** — фреймворк для тестирования JavaScript
- **Supertest** — библиотека для тестирования HTTP API

### Документация
- **Swagger UI Express** — визуализация API документации
- **Swagger JS Doc** — генерация спецификации из комментариев

### Дополнительные инструменты
- **dotenv** — управление переменными окружения
- **CORS** — обработка Cross-Origin Resource Sharing
- **Nodemon** — автоматическая перезагрузка сервера в режиме разработки
- **Docker** — контейнеризация приложения
- **Docker Compose** — оркестрация контейнеров

## Описание базы данных

База данных MongoDB содержит три основные коллекции:

### User (Пользователи)
- `username` (String, уникальный, обязательное) — имя пользователя
- `email` (String, уникальный, обязательное) — электронная почта
- `password` (String, обязательное) — хешированный пароль
- `createdAt` (Date) — дата создания

### Category (Категории)
- `name` (String, обязательное) — название категории
- `type` (String, enum: ['income', 'expense'], обязательное) — тип категории
- `user` (ObjectId, ссылка на User, обязательное) — владелец категории
- `createdAt` (Date) — дата создания

**Индексы**: уникальный составной индекс на (name, user, type)

### Transaction (Транзакции)
- `amount` (Number, обязательное) — сумма транзакции
- `type` (String, enum: ['income', 'expense'], обязательное) — тип транзакции
- `description` (String, опциональное) — описание транзакции
- `category` (ObjectId, ссылка на Category, обязательное) — категория транзакции
- `user` (ObjectId, ссылка на User, обязательное) — владелец транзакции
- `date` (Date, обязательное) — дата транзакции
- `createdAt` (Date) — дата создания записи

**Индексы**: 
- Составной индекс на (user, date) для эффективных запросов по пользователю и дате
- Составной индекс на (user, category) для фильтрации по категориям

## Установка и запуск приложения

### Предварительные требования

- Node.js (версия 14 или выше) - для локальной разработки
- MongoDB (локально установленный или MongoDB Atlas) - для локальной разработки
- Docker и Docker Compose - для запуска через Docker
- npm или yarn

### Запуск через Docker Compose (Рекомендуется)

Самый простой способ запустить приложение:

1. **Клонируйте репозиторий:**
   ```bash
   git clone <repository-url>
   cd js-pp
   ```

2. **Запустите приложение в режиме разработки:**
   ```bash
   docker-compose -f docker-compose.dev.yml up --build
   ```
   
   Или в продакшн режиме:
   ```bash
   docker-compose up --build
   ```

3. **Приложение будет доступно:**
   - Веб-интерфейс: http://localhost:3000
   - API: http://localhost:3000/api
   - Swagger документация: http://localhost:3000/api-docs
   - Health check: http://localhost:3000/health

4. **Остановка приложения:**
   ```bash
   docker-compose down
   ```
   
   Для удаления всех данных (включая базу данных):
   ```bash
   docker-compose down -v
   ```

### Локальная установка (без Docker)

1. **Клонируйте репозиторий или создайте новый проект:**
   ```bash
   git init
   ```

2. **Установите зависимости:**
   ```bash
   npm install
   ```

3. **Настройте переменные окружения:**
   
   Создайте файл `.env` на основе `.env.example`:
   ```bash
   cp .env.example .env
   ```
   
   Отредактируйте `.env` и укажите свои значения:
   ```env
   PORT=3000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/finance-tracker
   JWT_SECRET=your-super-secret-jwt-key-change-in-production
   JWT_EXPIRES_IN=7d
   BCRYPT_ROUNDS=10
   ```

4. **Убедитесь, что MongoDB запущен:**
   
   Если используете локальный MongoDB:
   ```bash
   mongod
   ```
   
   Или используйте MongoDB Atlas и укажите строку подключения в `MONGODB_URI`.

5. **Запустите приложение:**
   
   В режиме разработки (с автоматической перезагрузкой):
   ```bash
   npm run dev
   ```
   
   В продакшн режиме:
   ```bash
   npm start
   ```

6. **Проверьте работу приложения:**
   
   Откройте в браузере:
   - Веб-интерфейс: http://localhost:3000
   - Swagger документация: http://localhost:3000/api-docs
   - Health check: http://localhost:3000/health

## Команды запуска тестов

### Запуск всех тестов:
```bash
npm test
```

### Запуск тестов в режиме наблюдения:
```bash
npm run test:watch
```

### Запуск тестов с покрытием кода:
```bash
npm run test:coverage
```

**Примечание**: Перед запуском тестов убедитесь, что MongoDB запущен и доступен. Тесты используют отдельную тестовую базу данных.

## API Endpoints

### Аутентификация
- `POST /api/auth/register` — регистрация нового пользователя
- `POST /api/auth/login` — вход пользователя
- `GET /api/auth/me` — получение информации о текущем пользователе (требует аутентификации)

### Категории
- `GET /api/categories` — получение всех категорий пользователя
- `POST /api/categories` — создание новой категории (требует аутентификации)
- `GET /api/categories/:id` — получение категории по ID (требует аутентификации)
- `PUT /api/categories/:id` — обновление категории (требует аутентификации)
- `DELETE /api/categories/:id` — удаление категории (требует аутентификации)

### Транзакции
- `GET /api/transactions` — получение всех транзакций пользователя с пагинацией и фильтрами
- `POST /api/transactions` — создание новой транзакции (требует аутентификации)
- `GET /api/transactions/:id` — получение транзакции по ID (требует аутентификации)
- `PUT /api/transactions/:id` — обновление транзакции (требует аутентификации)
- `DELETE /api/transactions/:id` — удаление транзакции (требует аутентификации)
- `GET /api/transactions/stats/summary` — получение финансовой статистики (требует аутентификации)

### Системные
- `GET /health` — проверка работоспособности сервера
- `GET /api-docs` — Swagger документация API

## Примеры использования API

### Регистрация пользователя
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"johndoe","email":"john@example.com","password":"password123"}'
```

### Вход пользователя
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}'
```

### Создание категории
```bash
curl -X POST http://localhost:3000/api/categories \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"name":"Food","type":"expense"}'
```

### Создание транзакции
```bash
curl -X POST http://localhost:3000/api/transactions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"amount":100.50,"type":"expense","description":"Grocery shopping","category":"CATEGORY_ID"}'
```

### Получение статистики
```bash
curl -X GET http://localhost:3000/api/transactions/stats/summary \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Ссылки на документацию

- **Swagger UI**: После запуска сервера доступна по адресу http://localhost:3000/api-docs
- **Express.js**: https://expressjs.com/
- **Mongoose**: https://mongoosejs.com/
- **JWT**: https://jwt.io/
- **Zod**: https://zod.dev/
- **Jest**: https://jestjs.io/
- **Supertest**: https://github.com/visionmedia/supertest

## Структура проекта

```
js-pp/
├── config/           # Конфигурационные файлы
│   ├── database.js   # Подключение к MongoDB
│   └── swagger.js    # Конфигурация Swagger
├── controllers/      # Контроллеры (бизнес-логика)
│   ├── authController.js
│   ├── categoryController.js
│   └── transactionController.js
├── middleware/       # Промежуточное ПО
│   ├── auth.js       # Аутентификация JWT
│   ├── errorHandler.js
│   └── validator.js  # Валидация с Zod
├── models/           # Модели данных Mongoose
│   ├── User.js
│   ├── Category.js
│   └── Transaction.js
├── routes/           # Маршруты API
│   ├── authRoutes.js
│   ├── categoryRoutes.js
│   └── transactionRoutes.js
├── public/           # Статические файлы (UI)
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── tests/            # Тесты
│   └── api.test.js
├── .env.example      # Пример переменных окружения
├── .gitignore        # Игнорируемые файлы Git
├── .dockerignore     # Игнорируемые файлы Docker
├── Dockerfile        # Docker образ для продакшн
├── Dockerfile.dev    # Docker образ для разработки
├── docker-compose.yml        # Docker Compose для продакшн
├── docker-compose.dev.yml    # Docker Compose для разработки
├── package.json      # Зависимости и скрипты
├── README.md         # Документация проекта
└── server.js         # Точка входа приложения
```

## Безопасность

- Пароли хешируются с использованием bcrypt перед сохранением в базу данных
- JWT токены используются для аутентификации защищенных маршрутов
- Helmet настроен для установки HTTP-заголовков безопасности
- Валидация всех входящих данных с помощью Zod
- Пользователи могут получать доступ только к своим собственным данным

## Версионирование

Проект следует семантическому версионированию:
- **Major** — несовместимые изменения API
- **Minor** — добавление новой функциональности, обратно совместимой
- **Patch** — исправление ошибок

Для обновления версии используйте:
```bash
npm version major   # для major версии
npm version minor   # для minor версии
npm version patch   # для patch версии
```

## Лицензия

ISC

