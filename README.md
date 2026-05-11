
# AGNI-DRISHTI ("जंगल की आँख")

AI-powered forest fire early warning system for India. This project integrates real-time NASA FIRMS satellite telemetry with trilingual AI-powered citizen reporting and a tactical agentic chat assistant.

## Final Preview Polish
This build features the **Full Liquid Glass Ghost HUD**, designed for maximum unobstructed visibility of the tactical satellite grid.

## Quick Start (After Downloading ZIP)

1. **Unzip** the archive to your local machine.
2. **Install Dependencies**:
   ```bash
   npm install
   ```
3. **Environment Setup**: Create a `.env` file in the root directory and add your credentials:
   ```env
   NEXT_PUBLIC_FIREBASE_API_KEY=your_key
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   GOOGLE_GENAI_API_KEY=your_gemini_api_key
   ```
4. **Run Development Server**:
   ```bash
   npm run dev
   ```
5. Open [http://localhost:9002](http://localhost:9002) in your browser.

## Deployment to Vercel

1. Push this code to a **GitHub** repository.
2. Connect your repository to **Vercel**.
3. Add the environment variables mentioned above in the Vercel Dashboard.
4. Deploy.

## Tech Stack
- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS
- **Maps**: React-Leaflet (Custom Liquid Glass HUD)
- **Database**: Firebase Firestore (Real-time sync)
- **AI**: Gemini 1.5 via Genkit (Classification & Tactical Agent)
- **APIs**: NASA FIRMS (Thermal Hotspots), Open-Meteo (Weather)

## Core Features
- **Tactical Grid**: Real-time dashboard with NASA FIRMS integration.
- **Agentic Chat Assistant**: AI-powered navigation and autonomous incident reporting.
- **Ranger Command Portal**: Authorized login for forest officials to manage live SITREPs.
- **Visual Intelligence**: Gemini-powered smoke classification and risk analysis.

Built for impact. Software-only. Scalable.
