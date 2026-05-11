# AGNI-DRISHTI ("जंगल की आँख")

AI-powered forest fire early warning system for India. Integrates NASA FIRMS satellite telemetry with trilingual AI citizen reporting and a tactical agentic chat assistant.

## 🚀 How to Deploy to Vercel (FIXING 404 ERRORS)

If you are seeing a 404 error after deployment, it is almost certainly because the **Environment Variables** are missing. Vercel needs these to build the pages correctly.

1. **GitHub Upload**: Push your extracted ZIP files to a new GitHub repository.
2. **Import to Vercel**: Connect your GitHub account and import the repository.
3. **CRITICAL: Add Environment Variables**: In the Vercel project settings, go to "Environment Variables" and add these EXACTLY:
   - `NEXT_PUBLIC_FIREBASE_API_KEY`: (Found in Firebase Settings)
   - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`: (Your Firebase Project ID)
   - `GOOGLE_GENAI_API_KEY`: (Your Gemini API key from [Google AI Studio](https://aistudio.google.com/))
4. **Re-Deploy**: Go to the "Deployments" tab in Vercel and select **"Redeploy"** from the three-dot menu.

## 🛠️ Local Development

1. `npm install`
2. Create `.env` file with the keys above.
3. `npm run dev`
4. Open [http://localhost:9002](http://localhost:9002).

## Tech Stack
- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS
- **Maps**: React-Leaflet (Ghost HUD)
- **Database**: Firebase Firestore (Real-time sync)
- **AI**: Gemini 1.5 via Genkit
- **APIs**: NASA FIRMS, Open-Meteo
