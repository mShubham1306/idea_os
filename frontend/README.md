# IdeaScope Frontend

This directory contains the React + Vite frontend for **IdeaScope** (*AI Startup Idea Validator & Analyzer*).

## Architecture & Relational UI

- **Relational Workspace Context (`IdeaContext.jsx`)**: Tracks the active startup idea entity and synchronizes it across the Idea Overview & 7-Dimension Evaluation (`/analysis`), ML & Market Visuals (`/powerbi`), Gemini 3.6 Audit (`/audit`), 66,368-Startup Comparables (`/comparables`), and AI Copilot Studio (`/copilot`).
- **Idea Registry & Portfolio (`/dashboard`, `/history`)**: Connects to the Flask + SQLite backend (`/api/dashboard/insights`, `/api/idea/history`, `/api/idea/<id>`) so any evaluated idea can be opened and inspected across all analytical views.
- **Live Market Intelligence (`/insights`, `/`)**: Fetches real sector health scores and stock benchmarks from `/api/market/summary`.
- **Theme**: Deep Slate (`#020617`), Cyan (`#06B6D4`), Electric Blue (`#3B82F6`), and Emerald (`#10B981`).

## Getting Started

1. Install dependencies:

   ```bash
   cd frontend
   npm install
   ```

2. Start development server (proxies `/api` to `http://localhost:5000`):

   ```bash
   npm run dev
   ```

3. Build for production:

   ```bash
   npm run build
   ```
