Weather Now - Vite + React + Tailwind
====================================

What's included
- Full project scaffold (Vite + React) with Tailwind CSS ready.
- src/ contains the editable React app (WeatherNow.jsx).
- public/favicon.svg contains a colorful 🌤️ emoji favicon.

Run locally
-----------
1. Install dependencies:
   npm install

2. Start dev server:
   npm run dev
   Open http://localhost:3000

Build (production)
------------------
npm run build
This creates a `dist/` folder you can deploy.

Deploy (Netlify)
----------------
1. Build the project (`npm run build`).
2. Drag & drop the generated `dist/` folder into Netlify Drop or connect your GitHub repo and deploy the main branch.

Deploy (GitHub Pages)
---------------------
1. Build the project.
2. Push the `dist/` contents to the `gh-pages` branch (or use an action) and enable GitHub Pages in repo settings.

Notes
-----
- The app uses the Open-Meteo free APIs (no API key required).
- The favicon is an SVG with an emoji. If your browser doesn't show color emoji in the tab, replace public/favicon.svg with a PNG/ICO you like.
