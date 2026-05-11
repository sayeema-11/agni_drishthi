# AGNI-DRISHTI ("जंगल की आँख")

AI-powered forest fire early warning system for India. Integrates NASA FIRMS satellite telemetry with trilingual AI citizen reporting and a tactical agentic chat assistant.

## 🚀 COMPLETE DEPLOYMENT GUIDE

### 1. Preparing the Code
1. Click the **Export** icon in the top-right of the Firebase Studio IDE.
2. Download and unzip the project on your local machine.

### 2. GitHub Setup (Fixing Build Errors)
This project includes a `.github/workflows/nextjs.yml` file optimized for GitHub Actions. It uses `npm install` to avoid errors when a `package-lock.json` is missing.
1. Create a repository on GitHub.
2. In your terminal, run:
   ```bash
   git init
   git add .
   git commit -m "Tactical Grid Initialized"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   git push -u origin main
   ```

### 3. Vercel Deployment (FIXING 404 ERRORS)
If you see a 404 error on Vercel, it is almost certainly because the **Environment Variables** were not added before the first build. Vercel needs these to generate the pages.

1. **Import Project**: Connect Vercel to your GitHub repo.
2. **ADD ENVIRONMENT VARIABLES**: Under "Project Settings" -> "Environment Variables", add:
   - `NEXT_PUBLIC_FIREBASE_API_KEY`: (From Firebase Console)
   - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`: (Your Project ID)
   - `GOOGLE_GENAI_API_KEY`: (Your Gemini API key from Google AI Studio)
3. **REDEPLOY**: After adding the variables, go to "Deployments", click the three dots on your failed deployment, and select **Redeploy**.

## 🛠️ Local Development
1. `npm install`
2. Create a `.env` file with the keys above.
3. `npm run dev`
4. Open [http://localhost:9002](http://localhost:9002).

## Features
- **Agentic AI Assistant**: Automatically handles "report smoke" intents with GPS precision.
- **Geospatial Awareness**: Identifies nearest forest (e.g., Avalahalli) using live coordinates.
- **Tactical Dashboard**: Immersive Liquid Glass HUD with NASA FIRMS hotspots and live SITREPs.
