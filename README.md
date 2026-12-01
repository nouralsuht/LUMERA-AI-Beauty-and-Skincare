<h1 align="center">LUMERA · AI Beauty &amp; Skincare</h1>

<p align="center">
  <img src="client/public/images/hero-after-wide.webp" alt="LUMERA virtual makeup and skincare preview" width="850">
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-75485D?style=flat-square&amp;logo=react&amp;logoColor=FFFFFF">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5B3B50?style=flat-square&amp;logo=typescript&amp;logoColor=FFFFFF">
  <img alt="Laravel" src="https://img.shields.io/badge/Laravel-75485D?style=flat-square&amp;logo=laravel&amp;logoColor=FFFFFF">
  <img alt="MySQL" src="https://img.shields.io/badge/MySQL-EACDD5?style=flat-square&amp;logo=mysql&amp;logoColor=392637">
  <img alt="MediaPipe" src="https://img.shields.io/badge/MediaPipe-EACDD5?style=flat-square&amp;logo=mediapipe&amp;logoColor=392637">
</p>

<p align="center">
  <a href="#features">Features</a> · <a href="#tech-stack">Tech stack</a> · <a href="#run-locally">Run locally</a>
</p>

LUMERA is a full-stack beauty application that combines photo-based skincare insights, virtual makeup, and a personal product shelf. Its skin analysis describes visible cosmetic features and offers general skincare guidance.

## Features

- **Skin analysis** — Upload a face photo and get observations and skincare suggestions.
- **Virtual makeup studio** — Try makeup in the browser using MediaPipe face landmarks and Canvas rendering. Save and reopen looks.
- **My Shelf** — Manage skincare products, read product labels from photos, and generate a routine.
- **Product catalog** — Browse skincare products and receive recommendations.
- **Administration** — Manage customers and review feedback and AI usage. Stripe integration supports premium subscriptions when configured.

## Tech stack

| Area | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Backend | Laravel 13, PHP, REST API |
| Database | MySQL |
| Authentication | Clerk for customer sign-in, Laravel Sanctum for admin API access |
| Image processing | MediaPipe and Canvas for makeup, a configured vision model for AI analysis |

The React app lives in `client/` and the Laravel app lives in `server/`.

## Run locally

Install PHP 8.4.1 or newer, Composer, MySQL, Node.js 22.12 or newer, and pnpm 10.34.9.

### 1. Start the Laravel API

From the repository root, open PowerShell and run:

```powershell
cd server
composer install
Copy-Item .env.example .env
php artisan key:generate
```

Create a MySQL database named `lumera` and configure the following in `server/.env`. Set `DB_USERNAME` and `DB_PASSWORD` to your local MySQL credentials.

```dotenv
APP_URL=http://127.0.0.1:8026
LUMERA_PUBLIC_URL=http://127.0.0.1:5181
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=lumera
CLERK_SECRET_KEY=
```

Fill in `CLERK_SECRET_KEY` with your Clerk project's server key. For AI features, configure `NVIDIA_API_KEY` or set `AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL` for the OpenAI-compatible provider. If both are configured, the app uses NVIDIA. Stripe configuration is optional for local development.

```powershell
php artisan migrate
php artisan serve --host=127.0.0.1 --port=8026
```

The API health endpoint is [http://127.0.0.1:8026/api/healthz](http://127.0.0.1:8026/api/healthz).

### 2. Start the React app

Create `client/.env.local` and add the publishable key from the same Clerk project:

```dotenv
VITE_CLERK_PUBLISHABLE_KEY=
```

From the repository root, open a second PowerShell terminal:

```powershell
cd client
pnpm install --frozen-lockfile
pnpm dev
```

Open [http://localhost:5181](http://localhost:5181). Vite forwards requests under `/api` to Laravel on port 8026. Keep both local environment files out of Git.

