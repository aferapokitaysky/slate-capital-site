# Slate Capital — Trading Landing & Management System (v2.0)

**Live site:** [slate-capital.com](https://slate-capital.com)

[Russian version below / Русская версия ниже](#русская-версия)

Slate Capital is a high-end trading landing page designed for showcasing premium educational offerings and managing them in real-time. Built with a focus on rich aesthetics, absolute mobile responsiveness, crawler-friendly SEO metadata injection, and an interactive admin control room.

## 🚀 Key Features

- **Rich Aesthetic Design**: Modern dark UI with gold gradients, smooth transition micro-animations, custom high-fidelity responsive charts, and glassmorphic overlays.
- **Dynamic Multi-Language System**: Instantly switch between English and Russian with local translations loaded on the fly without refreshing the page.
- **Crawler-Friendly SEO (SSR Meta Injection)**: Custom Express server middleware dynamically replaces metadata tags (Open Graph, Twitter, title, description, and HTML `lang` attributes) on `/en` subpaths before serving raw HTML. This guarantees identical rich link previews in **Discord, Telegram, Facebook**, and proper indexing in **Google and Yandex**.
- **Interactive Admin Control Room**:
  - Full CRUD operations for educational offerings, visible state toggle, sort ordering, and dynamic features arrays.
  - **Live Card Preview (1-to-1)**: Interactive split-screen modal allows administrators to preview offering cards exactly as they look on the main site in real-time as they edit text or add features.
  - Multi-language preview switcher (EN/RU) to check layouts on the fly.
  - **JWT + bcrypt authentication**: Cookie-based sessions, `httpOnly`/`sameSite` cookies, and bcrypt-hashed passwords protect all admin routes.
  - Automatic credentials sync from `.env` to PostgreSQL at server startup.
- **Production-Ready Docker Environment**: Multi-stage Docker setup with automated database seeding, secure Postgres local bindings, and structured volume mappings.

---

## 🛠️ Tech Stack

- **Frontend**: Vanilla HTML5, Vanilla JavaScript (ES6+), Vanilla CSS3 variables (No frameworks or bloated libraries for maximum performance).
- **Backend**: Node.js, Express.js, with JWT (`jsonwebtoken`) session tokens and `bcrypt` password hashing guarding the admin API.
- **Database**: PostgreSQL (via `pg`, with connection pooling and an automatic fallback to an in-memory store when no database is reachable — handy for local development).
- **DevOps**: Docker, Docker Compose, and an included Nginx reverse-proxy config (gzip compression, ready to sit in front of the app and terminate SSL with Let's Encrypt/Certbot in production).

---

## ⚙️ Configuration (.env)

Create a `.env` file in the root folder based on `.env.example`:

```env
JWT_SECRET=your_jwt_signing_key_here
ADMIN_EMAIL=admin_login_email
ADMIN_PASSWORD=admin_login_password

DB_HOST=db
DB_PORT=5432
DB_NAME=slate_trading
DB_USER=slate_user
DB_PASSWORD=secure_postgres_password_here

PORT=8000
NODE_ENV=production
GA_MEASUREMENT_ID=G-30KM0M8TNM
```

---

## 💻 Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
   *Note: If PostgreSQL is not running locally, the server automatically boots with a secure in-memory fallback store using `.env` credentials for admin logins.*

---

## 🐳 Docker Deployment (Production)

Deploy the system with Docker Compose:
```bash
docker compose up -d --build
```
This boots two containers:
1. **`slate-trading-app`**: Express app serving static files and API routes.
2. **`slate-trading-db`**: PostgreSQL 16 database. Schemas and seed data are automatically initialized on the first startup.

---

# Русская версия

**Сайт:** [slate-capital.com](https://slate-capital.com)

Slate Capital — это премиальная посадочная страница для обучения трейдингу со встроенной системой управления предложениями в реальном времени. Разработана с фокусом на богатый визуальный стиль, полную мобильную адаптивность, динамическое индексирование для поисковиков и интерактивный личный кабинет администратора.

## 🚀 Основные возможности

- **Премиальный визуальный стиль**: Современный темный интерфейс с золотыми градиентами, плавными микро-анимациями переходов, кастомными адаптивными JS-графиками высокого качества и эффектами матового стекла (glassmorphism).
- **Динамическая локализация**: Мгновенное переключение интерфейса (EN/RU) на лету на стороне клиента без перезагрузки страницы.
- **SEO-оптимизация под поисковые роботы (SSR Meta Injection)**: Специальный Middleware в Node.js сервере на лету заменяет мета-теги (Open Graph, Twitter, Lang, Title, Description) при обращении к роуту `/en` до отдачи страницы клиенту. Это гарантирует одинаковые и качественные превью-карточки при публикации ссылок в **Telegram, Discord, Facebook**, а также корректное раздельное индексирование страниц в **Google и Яндекс**.
- **Интерактивная панель администратора**:
  - Полное управление карточками обучения (создание, скрытие, сортировка, редактирование списка фич).
  - **Живой предпросмотр (Live Preview 1-в-1)**: Разделенный экран в модальном окне редактирования позволяет видеть карточку предложения в реальном времени точно так же, как она отображается на главном сайте.
  - Быстрый переключатель языка превью (EN/RU) для проверки верстки.
  - **JWT + bcrypt аутентификация**: сессии на cookie (`httpOnly`/`sameSite`) и хеширование паролей через bcrypt защищают все административные маршруты.
  - Автоматическая синхронизация логина/пароля администратора из `.env` в базу данных PostgreSQL при каждом запуске сервера.
- **Готовая Docker-инфраструктура**: Двухконтейнерная сборка с автоматическим развертыванием схем баз данных, безопасным локальным биндингом Postgres и монтированием volumes.

---

## 🛠️ Технологический стек

- **Клиент**: HTML5, Vanilla JavaScript (ES6+), Vanilla CSS3 (без лишних фреймворков и библиотек ради максимальной скорости загрузки).
- **Сервер**: Node.js, Express.js, с JWT-токенами сессий (`jsonwebtoken`) и хешированием паролей через `bcrypt` для защиты админ-API.
- **База данных**: PostgreSQL (через `pg`, с пулом подключений и автоматическим переходом на in-memory хранилище, если БД недоступна — удобно для локальной разработки).
- **Деплой**: Docker, Docker Compose и готовый конфиг Nginx как reverse proxy (gzip-сжатие, готов к установке перед приложением и настройке SSL через Let's Encrypt/Certbot в продакшене).

---

## ⚙️ Конфигурация (.env)

Создайте файл `.env` в корне проекта на основе `.env.example`:

```env
JWT_SECRET=your_jwt_signing_key_here
ADMIN_EMAIL=admin_login_email
ADMIN_PASSWORD=admin_login_password

DB_HOST=db
DB_PORT=5432
DB_NAME=slate_trading
DB_USER=slate_user
DB_PASSWORD=secure_postgres_password_here

PORT=8000
NODE_ENV=production
GA_MEASUREMENT_ID=G-30KM0M8TNM
```

---

## 💻 Локальный запуск

1. Установите зависимости:
   ```bash
   npm install
   ```
2. Запустите сервер разработки:
   ```bash
   npm run dev
   ```
   *Примечание: Если локальный PostgreSQL не запущен, сервер автоматически запустится во временном in-memory режиме, используя логин и пароль администратора из `.env`.*

---

## 🐳 Деплой в Docker (Production)

Запустите проект одной командой:
```bash
docker compose up -d --build
```
Это развернет два контейнера:
1. **`slate-trading-app`**: Express приложение (раздает статику и обрабатывает API).
2. **`slate-trading-db`**: База данных PostgreSQL 16. Схема и начальные данные (seed) будут развернуты автоматически при первом запуске.
