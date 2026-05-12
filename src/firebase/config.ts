
/**
 * Firebase configuration object.
 * Environment variables are used for production deployment.
 * Ensure these are set in your hosting provider (Vercel/Firebase) dashboard.
 */
export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ? `${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID}.firebaseapp.com` : "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ? `${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID}.firebasestorage.app` : "",
  messagingSenderId: "123456789",
  appId: `1:123456789:web:${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'agni-drishti'}`
};
