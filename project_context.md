# Проект: "Saqshy" - Платформа защиты от мошенничества в Казахстане

Этот документ создан для передачи полного контекста проекта другой языковой модели (ChatGPT / Claude) для дальнейшего обсуждения, улучшения или рефакторинга.

## 1. Описание проекта
**Saqshy** — это полностек-веб-платформа для обнаружения и предотвращения финансового мошенничества в Казахстане. 
- Основной язык интерфейса — **Казахский** (по умолчанию).
- Доступно переключение на **Русский** язык через `next-intl`.
- Архитектура приложения разделена на Frontend (Next.js) и Backend (Express). Приложение контейнеризовано при помощи Docker (для базы данных и бэкенда).

## 2. Технологический стек
- **Frontend**: Next.js 16 (App Router), React, Tailwind CSS, `next-intl` (для локализации), `axios`, `lucide-react`, `react-leaflet` (интерактивная карта).
- **Backend**: Node.js, Express, `bcrypt`, `jsonwebtoken` (JWT), `pg` (PostgreSQL Client).
- **Database**: PostgreSQL 15.
- **DevOps**: Docker, Docker Compose.

---

## 3. Структура директорий (Monorepo-style)

```text
/fraud
├── docker-compose.yml       # Настройка БД (Postgres) и Backend контейнера
├── init.sql                 # Инициализация схемы БД и начальные seed-данные (города, типы обмана)
├── README.md                # Инструкции по локальному запуску и документация API
│
├── backend/                 # Backend на Express
│   ├── Dockerfile
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── index.ts         # Главный вход в приложение Express
│       ├── db/
│       │   └── index.ts     # Пул соединений PostgreSQL (pg)
│       ├── middleware/
│       │   └── auth.ts      # JWT проверка и авторизация
│       └── routes/
│           ├── auth.ts      # /login, /register, /me
│           ├── reports.ts   # CRUD для жалоб
│           ├── checks.ts    # Проверка номера/сайта на безопасность
│           ├── news.ts      # Получение новостей/alerts
│           ├── map.ts       # Данные для интерактивной карты
│           ├── chat.ts      # Mock-API для AI анализа текста
│           └── admin.ts     # Админские роуты (смена статуса жалоб)
│
└── frontend/                # Frontend на Next.js
    ├── next.config.mjs      # Конфигурация next-intl плагина
    ├── src/
    │   ├── i18n/            # Настройки next-intl (routing.ts, request.ts)
    │   ├── proxy.ts         # Middleware Next.js для локализации
    │   ├── components/      # Переиспользуемые UI (Navbar, Footer, FraudMap)
    │   └── app/[locale]/    # App Router с поддержкой локалей (kk, ru)
    │       ├── layout.tsx   # Глобальный Layout с провайдерами
    │       ├── page.tsx     # Главная страница (Hero, Features)
    │       ├── admin/       # Админ-панель (модерация жалоб)
    │       ├── chat/        # ИИ тексеріс текстов
    │       ├── checker/     # Проверка номеров и веб-сайтов
    │       ├── dashboard/   # Личный кабинет (мои жалобы)
    │       ├── login/       # Страница авторизации
    │       ├── map/         # Карта мошенничества (react-leaflet)
    │       ├── news/        # Новости и предупреждения
    │       └── register/    # Страница регистрации
    └── messages/            # Словари переводов
        ├── kk.json          # Казахский (по умолчанию)
        └── ru.json          # Русский
```

---

## 4. Схема Базы Данных (PostgreSQL)

База данных инициализируется скриптом `init.sql`.

1. **`users`**: Пользователи.
   - `id` (UUID), `email`, `password_hash`, `name`, `role` (USER | ADMIN), `created_at`.
2. **`cities`**: Города для карты.
   - `id`, `name_kk`, `name_ru`, `lat`, `lng`.
3. **`fraud_types`**: Типы мошенничества.
   - `id`, `name_kk`, `name_ru`, `description_kk`, `description_ru`.
4. **`reports`**: Жалобы/Заявки пользователей.
   - `id` (UUID), `user_id` (FK), `type` (PHONE, WEBSITE, OTHER), `target_value` (Сам номер или сайт), `description`, `city_id` (FK), `screenshot_url`, `status` (PENDING, ACCEPTED, REJECTED), `created_at`.
5. **`checks`**: База проверенных номеров и сайтов.
   - `id`, `target_value`, `status` (SAFE, SUSPICIOUS, SCAM), `report_count`.
6. **`news`**: Новости и Alerts.
   - `id`, `title_kk`, `title_ru`, `content_kk`, `content_ru`, `category`, `author_id`.

---

## 5. Документация API (Express)
Backend работает на `http://localhost:5000`.

- **Авторизация**:
  - `POST /api/auth/register`: Регистрация нового пользователя.
  - `POST /api/auth/login`: Вход (возвращает JWT).
  - `GET /api/auth/me`: Получить данные текущего пользователя (требует JWT).
- **Жалобы**:
  - `GET /api/reports`: Получить список последних жалоб.
  - `POST /api/reports`: Создать жалобу (требует JWT).
  - `GET /api/reports/me`: Получить жалобы текущего пользователя (требует JWT).
- **Валидация (Checker)**:
  - `POST /api/checks`: { target_value } — проверяет номер или сайт в базе и возвращает статус (SAFE, SUSPICIOUS, SCAM).
- **ИИ Чат**:
  - `POST /api/chat`: { text } — ищет подозрительные фразы в тексте, возвращает `risk_score` (от 0 до 100), `explanation` и массив вредных слов (`highlights`).
- **Карта**:
  - `GET /api/map`: Возвращает список городов с подсчетом жалоб (`report_count`) и координатами для отрисовки маркеров на карте через Leaflet.
- **Новости**:
  - `GET /api/news`: Запрос всех новостей.
- **Админка**:
  - `PATCH /api/admin/reports/:id/status`: Изменить статус (`status`) жалобы (требуется JWT роль ADMIN). При подтверждении (`ACCEPTED`), сущность в таблице `checks` обновляет статус до `SCAM`.

---

## 6. Как запустить
- **Backend & Database**: 
  В корне проекта выполнить `docker-compose up -d --build`. Будет создана база Postgres и поднимется Node.js API на порту `5000`.
- **Frontend**: 
  Так как Next.js находится в папке `frontend/`, необходимо выполнить:
  ```bash
  cd frontend
  npm install
  npm run dev
  ```
  Frontend будет доступен на `http://localhost:3000`.

---

## 7. Текущее состояние и Готовность
Приложение **полностью написано**:
- Маршрутизация на Next.js App Router построена с учетом i18n (`/[locale]/...`).
- JWT-авторизация встроена в `login`, `register`, `dashboard` и `admin`.
- Админский аккаунт по умолчанию доступен (через сиды `init.sql`): `admin@saqshy.kz` // пароль `admin123`.
- Принимать жалобы, отображать их на интерактивной карте, делать проверку номеров, симулировать "AI анализ" сообщений — функционал готов.

*Файл сгенерирован для передачи точного контекста.*
