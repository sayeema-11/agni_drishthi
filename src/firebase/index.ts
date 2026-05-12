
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
  // Validate presence of critical config before service initialization
  const isValidConfig = !!(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.projectId !== "mock-project");
  
  const firebaseApp = getApps().length > 0 
    ? getApp() 
    : initializeApp(isValidConfig ? firebaseConfig : { 
        ...firebaseConfig, 
        apiKey: "placeholder", 
        projectId: "placeholder-project",
        authDomain: "placeholder-project.firebaseapp.com"
      });
    
  // We initialize these but they will throw identifiable errors if used without proper config
  // The error listener will catch these and surface them contextually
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
