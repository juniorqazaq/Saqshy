# Saqshy

A comprehensive web platform for detecting and preventing financial fraud in Kazakhstan.

## Tech Stack
- **Frontend**: Next.js (App Router), React, Tailwind CSS, next-intl (i18n), Leaflet (Maps)
- **Backend**: Node.js, Express, PostgreSQL
- **DevOps**: Docker & Docker Compose

## Features
- Interactive Fraud Map
- Number & Website Checking Tool
- AI-based Chat Message Analyzer
- Multilingual Support (Kazakh default, Russian toggle)
- User Dashboard & Admin Moderation Panel

## How to Run
This project uses Docker to orchestrate the backend and database.

1. Ensure Docker Desktop (or the Docker daemon) is running.
2. In the project root (`/Users/admin/fraud`), run:
   ```bash
   docker-compose up -d --build
   ```
3. The database and Express backend (Port 5000) will start automatically. Let the database initialize with the sample data.
4. Open a new terminal to run the Next.js frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
5. Open `http://localhost:3000` to view the platform.

*For testing the Admin Panel, login with:*
- **Email**: `admin@saqshy.kz`
- **Password**: `admin123`

---

## API Documentation

### Auth `/api/auth`
- `POST /register`: Register a new user (`name`, `email`, `password`)
- `POST /login`: Generate JWT token (`email`, `password`)
- `GET /me`: Get current authenticated user details. Headers: `Authorization: Bearer <token>`

### Reports `/api/reports`
- `GET /`: List all public reports (with city aggregation)
- `POST /`: Submit new report. Headers: `Authorization: Bearer <token>`. Body: `{ type, target_value, description, city_id, screenshot_url }`
- `GET /me`: List all reports submitted by the authenticated user.

### Checks `/api/checks`
- `POST /`: Check a number or website URL. Body: `{ target_value }`. Returns risk status: `SAFE`, `SUSPICIOUS`, or `SCAM`.

### News `/api/news`
- `GET /`: Get all fraud news alerts. Allows `?category=PHISHING|FAKE_CALLS|FAKE_SITES`.

### Map Data `/api/map`
- `GET /`: Get aggregated scam report data by city alongside latitude/longitude coordinates to render on the interactive Leaflet map.

### AI Chat Detector `/api/chat`
- `POST /`: Analyze pasted chat text for fraudulent terms. Body: `{ text }`. Returns risk score, explanation (in Kazakh), and highlighted phrases.

### Admin `/api/admin`
*(Requires `ADMIN` role JWT)*
- `PATCH /reports/:id/status`: Update the status of a user submitted report (`ACCEPTED`, `REJECTED`, `PENDING`).
- `POST /news`: Publish new fraud alert/news article. Body: `{ title_kk, title_ru, content_kk, content_ru, category }`.
