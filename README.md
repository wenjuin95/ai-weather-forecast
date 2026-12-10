# AI Weather Forecast

An AI-powered weather chatbot that combines real-time weather information with AI-generated explanations to help users understand weather conditions and forecasts.

## Overview

AI Weather Forecast is a responsive web application designed for desktop and mobile users.

The application will provide:
- Current weather conditions.
- Weather forecasts.
- An AI chatbot that answers weather-related questions.
- Natural-language explanations based on actual weather data.
- Responsive user interface.
- Progressive Web App (PWA) support.

## Technology Stack

### Frontend
- React
- TypeScript
- Vite

### Backend
- Node.js
- Express.js
- TypeScript

### APIs and AI
- Open-Meteo Weather API
- Google Gemini API

### Deployment
- Cloudflare Pages (frontend)
- Cloudflare Workers (backend)

## Project Structure

```text
ai-weather-forecast/
├── frontend/       # React frontend
├── backend/        # Express backend
├── README.md
├── LICENSE
└── .gitignore
```

## Getting Started

### Prerequisites

- Node.js
- npm
- Git

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd ai-weather-forecast
```

### 2. Configure the frontend

```bash
cd frontend
npm install
cp .env.example .env
```

Configure `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:3000
```

Start the frontend:

```bash
npm run dev
```

### 3. Configure the backend

Open another terminal:

```bash
cd backend
npm install
cp .env.example .env
```

Configure `backend/.env`:

```env
PORT=3000
GEMINI_API_KEY=your_gemini_api_key
```

Start the backend:

```bash
npm run dev
```

### 4. Build the applications

Frontend:

```bash
cd frontend
npm run build
```

Backend:

```bash
cd backend
npm run build
```

## Environment Variables

| Variable | Application | Description |
|---|---|---|
| `VITE_API_BASE_URL` | Frontend | Backend API base URL |
| `PORT` | Backend | Backend server port |
| `GEMINI_API_KEY` | Backend | Google Gemini API key |

**Security:** Never commit `.env` files or expose API keys in frontend code.

## Project Status

Currently under development.

## License

See the [LICENSE](LICENSE) file.
