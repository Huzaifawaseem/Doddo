# Royal Massage Spa

A Vite + React + TypeScript web application for **Royal Massage Spa** (DHA Badar Commercial, Phase 5, Karachi), featuring a complete service catalog, therapist profiles, online appointment booking with WhatsApp confirmation, an AI Wellness Concierge, and a built-in Admin CMS (`huzaifa123`).

## Local Development (Vite)

```bash
npm install
npm run dev
```

Runs on `http://localhost:3000`.

## Build for Production

```bash
npm run build
```

Outputs static assets to `dist/`.

## Deploy to Vercel via GitHub

1. Push this repository to GitHub (`git init`, `git add .`, `git commit -m "Initial commit"`, `git push`).
2. Import the repository in [Vercel](https://vercel.com/new).
3. Vercel automatically detects **Vite** via `vercel.json` (`buildCommand: "npm run build"`, `outputDirectory: "dist"`).
4. *(Optional)* Add `GEMINI_API_KEY` in Vercel Project Settings → Environment Variables to enable live Gemini responses on `/api/chat`.
5. Click **Deploy**.
