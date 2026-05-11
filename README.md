# AGNI-DRISHTI ("जंगल की आँख")

AI-powered forest fire early warning system for India. Integrates NASA FIRMS satellite telemetry with trilingual AI citizen reporting and a tactical agentic chat assistant.

## 🚀 Deployment Instructions

### 1. GitHub CI/CD
This project includes a `.github/workflows/nextjs.yml` file. When you push to GitHub, it will automatically run a build check. Ensure you have run `npm install` at least once locally to generate a `package-lock.json` if you plan to use `npm ci`, otherwise the workflow is configured to use `npm install`.

### 2. Vercel (FIXING 404 ERRORS)
If you see a 404 error, it is likely because the **Environment Variables** are missing. Vercel needs these to build correctly.

1. **Import to Vercel**: Connect your GitHub repo.
2. **Add Environment Variables**: In Vercel Project Settings, add these EXACTLY:
   - `NEXT_PUBLIC_FIREBASE_API_KEY`: (From Firebase Settings)
   - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`: (Your Firebase Project ID)
   - `GOOGLE_GENAI_API_KEY`: (Your Gemini API key from Google AI Studio)
3. **Redeploy**: Go to "Deployments" and select "Redeploy".

## 🛠️ Local Development
1. `npm install`
2. Create `.env` file with the keys above.
3. `npm run dev`
4. Open [http://localhost:9002](http://localhost:9002).

## Features
- **Agentic AI Assistant**: Recognizes "locate" commands and "report" intents.
- **Geospatial Awareness**: Automatically finds the nearest forest (e.g., Avalahalli) when reporting smoke.
- **Tactical Dashboard**: Real-time map with NASA FIRMS hotspots and citizen reports.
- **Liquid Glass HUD**: 32px backdrop blur for an immersive tactical experience.
