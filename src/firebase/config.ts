export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "mock-key",
  authDomain: `${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "mock-project"}.firebaseapp.com`,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "mock-project",
  storageBucket: `${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "mock-project"}.appspot.com`,
  messagingSenderId: "123456789",
  appId: "1:123456789:web:mock-app"
};