
# AGNI-DRISHTI ("जंगल की आँख")

AI-powered forest fire early warning system for India. This project integrates real-time NASA FIRMS satellite telemetry with trilingual AI-powered citizen reporting.

## Tech Stack
- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS
- **Maps**: React-Leaflet 4+
- **Database**: Firebase Firestore (Real-time sync)
- **AI**: Gemini 1.5 via Genkit (Classification & Tactical Assistant)
- **APIs**: NASA FIRMS (Thermal Hotspots), Open-Meteo (Weather)

## Deployment Instructions

### 1. Exporting and GitHub
- Use the **Export/Download** button in the IDE to get the code as a ZIP.
- Initialize a local git repo: `git init`
- Commit your changes: `git add . && git commit -m "feat: initial tactical grid"`
- Create a repo on GitHub and push: 
  ```bash
  git remote add origin <your-github-repo-url>
  git push -u origin main
  ```

### 2. Vercel Deployment
- Import the repository into [Vercel](https://vercel.com).
- Configure the following **Environment Variables** in the Vercel dashboard:
  - `NEXT_PUBLIC_FIREBASE_API_KEY`: Found in Firebase Project Settings.
  - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`: Your Firebase Project ID.
  - `GOOGLE_GENAI_API_KEY`: Your Google AI Studio (Gemini) API Key.
- The build command is `npm run build`.

## Core Features
- **Tactical Grid**: Real-time dashboard with NASA FIRMS integration.
- **Agentic Chat Assistant**: AI-powered navigation and autonomous incident reporting.
- **Ranger Command Portal**: Authorized login for forest officials to manage live SITREPs.
- **Visual Intelligence**: Gemini-powered smoke classification and risk analysis.

## Development
To run locally:
1. `npm install`
2. Create a `.env` file with your Firebase and Gemini credentials.
3. `npm run dev`

Built for impact. Scalable. Software-only.
