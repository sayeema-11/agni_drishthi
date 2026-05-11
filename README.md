# AGNI-DRISHTI ("जंगल की आँख")

AI-powered forest fire early warning system for India. Integrates NASA FIRMS satellite telemetry with trilingual AI citizen reporting and a tactical agentic chat assistant.

## 🚀 COMPLETE DEPLOYMENT GUIDE (FIXING 404 & BUILD ERRORS)

### 1. Preparing the Code
1. Click the **Export (Cloud with Arrow)** icon in the top-right of the Firebase Studio IDE.
2. Download and unzip the project on your local machine.

### 2. GitHub Setup
This project includes an optimized `.github/workflows/nextjs.yml` file.
1. Create a new repository on GitHub.
2. In your terminal (inside the project folder):
   ```bash
   git init
   git add .
   git commit -m "Tactical Grid Initialized"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   git push -u origin main
   ```

### 3. Vercel Deployment (CRITICAL FOR 404 FIX)
If you see a 404 error, it is because **Environment Variables** were missing during the first build.

1. **Import Project**: Connect Vercel to your GitHub repo.
2. **ADD ENVIRONMENT VARIABLES**: Under "Project Settings" -> "Environment Variables", add:
   - `NEXT_PUBLIC_FIREBASE_API_KEY`: (From your Firebase Console)
   - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`: (Your Project ID)
   - `GOOGLE_GENAI_API_KEY`: (Your Gemini API key from Google AI Studio)
3. **REDEPLOY**: Go to the "Deployments" tab, click the three dots on the failed build, and select **Redeploy**.

## 🛠️ Key Tactical Features
- **Agentic AI Assistant**: Automatically handles "report smoke" intents with high-precision GPS lock.
- **Geospatial Intelligence**: Proactively identifies the nearest forest (e.g., Avalahalli) using live coordinates.
- **Tactical Dashboard**: Immersive Liquid Glass HUD with NASA FIRMS hotspots and live SITREPs.
- **Trilingual interdiction**: Alerts in English, Hindi, and Kannada script.
