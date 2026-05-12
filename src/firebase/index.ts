
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getAuth, Auth } from 'firebase/auth';
import { firebaseConfig } from './config';

/**
 * Initializes Firebase services as a singleton.
 * Safe to call on both client and server.
 */
export function initializeFirebase(): {
  firebaseApp: FirebaseApp;
  firestore: Firestore;
  auth: Auth;
} {
  // Ensure we don't crash if the config is missing during server-side build phases
  const hasConfig = !!firebaseConfig.apiKey && !!firebaseConfig.projectId;
  
  const firebaseApp = getApps().length > 0 
    ? getApp() 
    : initializeApp(hasConfig ? firebaseConfig : { ...firebaseConfig, apiKey: "placeholder-to-prevent-crash" });
    
  const firestore = getFirestore(firebaseApp);
  const auth = getAuth(firebaseApp);

  return { firebaseApp, firestore, auth };
}

// Re-export hooks from their respective files to avoid client/server mixing issues
export { useUser } from './auth/use-user';
export { useCollection } from './firestore/use-collection';
export { useDoc } from './firestore/use-doc';
export { useMemoFirebase } from './firestore/use-memo-firebase';
export { FirebaseProvider, useFirebase, useFirebaseApp, useFirestore, useAuth } from './provider';
