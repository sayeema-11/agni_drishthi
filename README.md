
# AGNI-DRISHTI ("जंगल की आँख")

AI-powered forest fire early warning system for India. Integrates NASA FIRMS satellite telemetry with trilingual AI citizen reporting and a tactical agentic chat assistant.

## ⚠️ Sharing with Others
The URL ending in `.cloudworkstations.dev` is a **Private Development Link**. It will not work for other people or devices. To share the app, you must deploy it to a public URL (see Deployment below).

## 🛠️ Key Tactical Features
- **Agentic AI Assistant**: Automatically handles "report smoke" intents with high-precision GPS lock and autonomous SITREP submission.
- **Geospatial Intelligence**: Proactively identifies the nearest forest (e.g., Avalahalli Forest) using live coordinates.
- **Tactical Dashboard**: Immersive Liquid Glass HUD with NASA FIRMS hotspots and live ground-truth reports.
- **Trilingual Interdiction**: Emergency alerts and reports processed in English, Hindi, and Kannada script.

## 🚀 Deployment (How to make it work for everyone)
1. **Export**: Click the Export icon in Firebase Studio to download the ZIP.
2. **Push to GitHub**: Create a repository and push your code.
3. **Connect to Vercel**:
   - Go to [Vercel](https://vercel.com).
   - Import your GitHub repo.
   - **CRITICAL**: Add these Environment Variables in the Vercel Dashboard:
     - `NEXT_PUBLIC_FIREBASE_API_KEY`
     - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
     - `GOOGLE_GENAI_API_KEY`
4. **Deploy**: Once deployed, Vercel will give you a public `https://...vercel.app` link that works on **all devices**.

## 🚀 Local Development
1. **Environment Variables**: Ensure you have a `.env` file.
2. **Installation**: Run `npm install`.
3. **Development**: Run `npm run dev`.

## 🌐 Tech Stack
- **Framework**: Next.js 15 (App Router)
- **AI Engine**: Genkit + Gemini 2.5 Flash
- **Database/Auth**: Firebase Firestore & Authentication
- **Mapping**: Leaflet + NASA FIRMS Telemetry
- **Styling**: Tailwind CSS + ShadCN UI (Liquid Glass Theme)
