
# AGNI-DRISHTI ("जंगल की आँख")

AI-powered forest fire early warning system for India. This project integrates real-time NASA FIRMS satellite telemetry with trilingual AI-powered citizen reporting and a tactical agentic chat assistant.

## Final Preview Polish
This build features the **Full Liquid Glass Ghost HUD**, designed for maximum unobstructed visibility of the tactical satellite grid.

## 🚀 How to Export and Deploy

### 1. Download the Code
Click the **Export/Download icon (Cloud with Downward Arrow)** in the top right corner of the Firebase Studio IDE. This will give you a `.zip` file containing all the project files.

### 2. Push to GitHub
1. Unzip the file on your local machine.
2. Open a terminal in the project folder.
3. Initialize Git:
   ```bash
   git init
   git add .
   git commit -m "Initial Agni-Drishti release"
   ```
4. Create a new repository on GitHub and link it:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   git push -u origin main
   ```

### 3. Deploy to Vercel
1. Log in to [Vercel](https://vercel.com).
2. Click **Add New -> Project** and import your GitHub repository.
3. **Crucial:** Add these Environment Variables in the Vercel dashboard:
   - `NEXT_PUBLIC_FIREBASE_API_KEY`: Found in your project settings.
   - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`: Found in your project settings.
   - `GOOGLE_GENAI_API_KEY`: Your Gemini API key from Google AI Studio.
4. Click **Deploy**.

## Quick Start (Local Development)

1. **Install Dependencies**:
   ```bash
   npm install
   ```
2. **Environment Setup**: Create a `.env` file in the root directory and add your credentials:
   ```env
   NEXT_PUBLIC_FIREBASE_API_KEY=your_key
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   GOOGLE_GENAI_API_KEY=your_gemini_api_key
   ```
3. **Run Development Server**:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:9002](http://localhost:9002) in your browser.

## Tech Stack
- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS
- **Maps**: React-Leaflet (Custom Liquid Glass HUD)
- **Database**: Firebase Firestore (Real-time sync)
- **AI**: Gemini 1.5 via Genkit (Classification & Tactical Agent)
- **APIs**: NASA FIRMS (Thermal Hotspots), Open-Meteo (Weather)

Built for impact. Software-only. Scalable.
