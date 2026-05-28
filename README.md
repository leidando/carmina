# Carmina’s AI-Powered Floral Ordering System

A full-stack floral ordering platform with customer shopping, AI-powered bouquet recommendations, admin inventory and order management, and JWT authentication.

## Features

- Customer registration, login, profile management, and email verification
- Bouquet catalog search, filtering, and AI recommendation assistant
- Cart, checkout, order history, and tracking experience
- Admin dashboard with sales analytics, inventory monitoring, and order workflows
- Inventory deductions and low-stock alerts
- Rule-based AI recommendation engine with ready hooks for OpenAI integration

## Backend Setup (Django)

1. Open a terminal in `backend`.
2. Create a virtual environment:
   ```bash
   python -m venv .venv
   .venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Copy `.env.example` to `.env` and update values.
5. Run migrations:
   ```bash
   python manage.py migrate
   ```
6. Seed sample data:
   ```bash
   python manage.py seed_data
   ```
7. Start development server:
   ```bash
   python manage.py runserver
   ```

## Frontend Setup (React + Vite)

1. Open a terminal in `frontend`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## API Endpoints

- `POST /api/auth/token/` — JWT login
- `POST /api/auth/token/refresh/` — refresh access token
- `POST /api/users/register/` — register new account
- `GET /api/users/me/` — get current user profile
- `POST /api/recommendations/` — AI bouquet recommendations
- `GET /api/bouquets/` — bouquet catalog
- `GET /api/flowers/` — flower inventory and filter
- `POST /api/orders/` — create new order
- `GET /api/dashboard/` — admin statistics

## Notes

- Registration and login are immediate for demo presentation.
- Use the seeded admin account `admin@carminas.com` / `AdminPass123`.
- Frontend communicates with backend at `http://127.0.0.1:8000/api` by default.
