
# AGNI-DRISHTI ("जंगल की आँख")

AI-powered forest fire early warning system for India. Integrates NASA FIRMS satellite telemetry with trilingual AI citizen reporting and a tactical agentic chat assistant.

## 🚀 How to Deploy to Vercel

1. **Download & Push**: Download the ZIP, extract it, and push the files to a new GitHub repository.
2. **Import to Vercel**: Connect your GitHub account and import the repository.
3. **Environment Variables**: This is the most important step. Add these in the Vercel dashboard:
   - `NEXT_PUBLIC_FIREBASE_API_KEY`: Found in your Firebase Project Settings.
   - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`: Your Firebase Project ID.
   - `GOOGLE_GENAI_API_KEY`: Your Gemini API key from [Google AI Studio](https://aistudio.google.com/).
4. **Deploy**: Click "Deploy". Vercel will automatically detect the Next.js framework.

## 🛠️ Local Development

1. `npm install`
2. Create `.env` file with the keys above.
3. `npm run dev`
4. Open [http://localhost:9002](http://localhost:9002).

## Tech Stack
- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS
- **Maps**: React-Leaflet (Liquid Glass HUD)
- **Database**: Firebase Firestore (Real-time sync)
- **AI**: Gemini 1.5 via Genkit
- **APIs**: NASA FIRMS, Open-Meteo
