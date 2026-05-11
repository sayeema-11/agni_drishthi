# AGNI-DRISHTI ("जंगल की आँख")

AI-powered forest fire early warning system for India.

## Tech Stack
- **Frontend**: Next.js 15 App Router, TypeScript, Tailwind CSS
- **Maps**: React-Leaflet 4+
- **Database**: Firebase Firestore (Real-time)
- **AI**: Gemini 1.5 via Genkit Flows
- **APIs**: NASA FIRMS (Hotspots), Open-Meteo (Weather)

## Deployment Instructions

### 1. GitHub Export
- Initialize a local git repo: `git init`
- Commit your changes: `git commit -m "feat: initial tactical grid"`
- Create a repo on GitHub and push: `git push -u origin main`

### 2. Vercel Deployment
- Import the repo into Vercel.
- Configure Environment Variables:
  - `NEXT_PUBLIC_FIREBASE_API_KEY`: Found in your Firebase Console settings.
  - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`: Your Firebase Project ID.
  - `GOOGLE_GENAI_API_KEY`: Your Google AI (Gemini) API Key.
- The build command is `npm run build`.

## Features
- **Tactical Grid**: Real-time satellite fire dashboard with NASA FIRMS integration.
- **Agentic Chat Assistant**: AI-powered navigation and autonomous incident reporting.
- **Ranger Command Portal**: Authorized login for government officials to manage live SITREPs.
- **Visual Intelligence**: Gemini-powered smoke classification and risk analysis.

## Live Deployment
Built for impact. Scalable. Software-only.
