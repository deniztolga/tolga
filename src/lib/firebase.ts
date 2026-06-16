import { initializeApp, getApps, getApp } from "firebase/app";
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider,
  User as FirebaseUser
} from "firebase/auth";
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  deleteDoc,
  serverTimestamp,
  addDoc
} from "firebase/firestore";
import firebaseAppletConfig from "../../firebase-applet-config.json";

let app: any = null;
let db: any = null;
let auth: any = null;
let isFirebaseConfigured = false;

// Default Firebase configuration object
let activeConfig: any = null;

// Use the statically imported config if available
if (firebaseAppletConfig && firebaseAppletConfig.apiKey) {
  activeConfig = firebaseAppletConfig;
} else {
  // Attempt with process.env properties or client-side custom config
  const metaEnv = (import.meta as any).env;
  if (metaEnv?.VITE_FIREBASE_API_KEY) {
    activeConfig = {
      apiKey: metaEnv.VITE_FIREBASE_API_KEY,
      authDomain: metaEnv.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: metaEnv.VITE_FIREBASE_PROJECT_ID,
      storageBucket: metaEnv.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: metaEnv.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: metaEnv.VITE_FIREBASE_APP_ID
    };
  }
}

// Check localStorage for user's own Firebase credentials if sandbox hasn't finished provisioning yet
if (!activeConfig && typeof window !== "undefined") {
  const customConfigStr = localStorage.getItem("custom_firebase_settings");
  if (customConfigStr) {
    try {
      activeConfig = JSON.parse(customConfigStr);
    } catch (err) {
      console.error("Custom Firebase config parse error:", err);
    }
  }
}

if (activeConfig && activeConfig.apiKey) {
  try {
    if (getApps().length === 0) {
      app = initializeApp(activeConfig);
    } else {
      app = getApp();
    }
    db = activeConfig.firestoreDatabaseId 
      ? getFirestore(app, activeConfig.firestoreDatabaseId)
      : getFirestore(app);
    auth = getAuth(app);
    isFirebaseConfigured = true;
    console.log("Firebase initialized successfully with config:", activeConfig.projectId);
  } catch (err) {
    console.error("Firebase initialization failed:", err);
  }
}

// Google Auth Provider setup
const googleProvider = new GoogleAuthProvider();

export { 
  app, 
  db, 
  auth, 
  isFirebaseConfigured, 
  googleProvider,
  GoogleAuthProvider,
  // Auth procedures
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  signInWithPopup,
  // Database procedures
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  deleteDoc,
  serverTimestamp,
  addDoc
};
export type { FirebaseUser };
