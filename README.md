# AI Weather Forecast

An AI-powered weather application that combines real-time weather data with AI-generated explanations to help users understand current weather conditions and forecasts.

**Live Demo:** https://ai-weather-forecast.pages.dev

## 💡 Overview

AI Weather Forecast is a responsive web application built for desktop and mobile users. It allows users to search for locations, check weather conditions, and interact with an AI chatbot to get natural-language explanations based on weather data.

The project focuses on making weather information easier to understand through a combination of weather APIs, AI integration, and automatic location detection.

## ✨ Features

### Weather Information
- Search for locations by name.
- View current weather conditions.
- Retrieve weather information using geographical coordinates.
- Display weather details such as temperature, feels-like temperature, humidity, wind speed, and other weather measurements.
- View weather forecasts.

### Automatic Location Detection
- Detect the user's current location using the browser Geolocation API.
- Retrieve weather information using detected coordinates.
- Reverse geocode coordinates into a readable location name.
- Display GPS accuracy and coordinates.
- Support manual location search alongside automatic location detection.
- Remember the previously selected location using browser local storage.

### AI Weather Chatbot
- Ask questions about weather conditions.
- Receive AI-generated explanations based on actual weather data.
- Use natural language to understand weather information.

### User Interface
- Responsive layout for desktop and mobile devices.
- Location search and selection interface.
- Current weather information display.
- Loading and error handling for weather and location requests.
- Compact GPS accuracy information display.

## 🔧 Technology Stack

### Frontend
- React
- TypeScript
- Vite

### Backend
- Node.js
- Express.js
- TypeScript

### APIs and AI
- [Google Weather API](https://developers.google.com/maps/documentation/weather) – Current weather conditions and weather forecasts.
- [Google Gemini API](https://ai.google.dev/) – AI-powered weather conversations.
- [OpenStreetMap Nominatim](https://nominatim.org/) – Reverse geocoding.

### Infrastructure and Deployment
- Docker – Local development environment.
- Docker Compose – Frontend and backend container orchestration.
- Cloudflare Pages – Frontend hosting.
- Cloudflare Workers – Backend deployment.
- Durable Objects – Rate-limiting support.

## ⚙️ Architecture

The application uses a frontend and backend architecture.

1. The React frontend handles user interaction and displays weather information.
2. The Express backend processes API requests and communicates with external services.
3. Open-Meteo provides weather and location data.
4. Google Gemini generates AI responses using weather context.
5. Nominatim converts geographical coordinates into readable location names.
6. Cloudflare Pages and Workers host the production frontend and backend.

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

### 2. Configure the backend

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

Start the backend development server:

```bash
npm run dev
```

The backend will run at:

```text
http://localhost:3000
```

### 3. Configure the frontend

Open another terminal:

```bash
cd frontend
npm install
cp .env.example .env
```

Configure `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:3000
```

Start the frontend development server:

```bash
npm run dev
```

The frontend will run at:

```text
http://localhost:5173
```

### 4. Run with Docker Compose

From the project root:

```bash
docker compose up --build
```

To stop the containers:

```bash
docker compose down
```

### 5. Build the applications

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

## Development Challenges and Solutions

Building this project involved solving several integration and deployment challenges.

### 1. Geolocation Timeout

**Problem:** Browser location detection sometimes timed out even though the frontend and backend were running correctly.

**Solution:**
- Implemented browser-based geolocation using the Geolocation API.
- Separated location detection from weather API requests.
- Added location loading and error handling.
- Used the detected coordinates directly to retrieve weather information.

### 2. Inaccurate or Inconsistent Location Names

**Problem:** Reverse geocoding sometimes returned a nearby locality instead of the expected administrative city. For example, coordinates around Subang Jaya could initially return a combined name such as `Puchong, Subang Jaya`.

**Solution:**
- Integrated reverse geocoding with OpenStreetMap Nominatim.
- Adjusted location-name selection to prioritize the administrative city.
- Added fallback fields such as municipality, town, village, state, and country.
- Normalized administrative names to remove unnecessary `City` and `City Council` suffixes.

### 3. Reverse Geocoding Worked Locally but Failed in Production

**Problem:** The reverse-geocoding endpoint returned HTTP 404 on the deployed backend even though it worked in the local environment.

**Solution:**
- Investigated the production API response.
- Identified that the Cloudflare Worker was running an older deployment.
- Rebuilt and redeployed the backend Worker.
- Verified that the production endpoint returned HTTP 200 with the expected location data.

### 4. GPS Accuracy and User Interface

**Problem:** Browser geolocation could return a large accuracy radius, making it difficult for users to understand how reliable the detected coordinates were. The initial accuracy display also made the interface look cluttered.

**Solution:**
- Added GPS accuracy indicators with High, Moderate, and Low classifications.
- Displayed the accuracy radius in metres or kilometres.
- Moved coordinates into a secondary information line.
- Redesigned the display into a more compact layout.

### 5. API Request Protection

**Problem:** Public API endpoints need protection against excessive requests and unnecessary usage.

**Solution:**
- Implemented rate-limiting middleware.
- Used Cloudflare Durable Objects for rate-limiting support in the Worker deployment.
- Applied separate request limits to weather and AI-related endpoints.

## Project Status

The application is deployed and accessible online. Core weather functionality, AI integration, location search, and automatic location detection have been developed.

The project is still under active development, with further improvements planned for the user interface and overall user experience.

## License

See the [LICENSE](LICENSE) file for details.
