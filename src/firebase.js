import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const cfg = {
  apiKey: import.meta.env.VITE_FB_API_KEY,
  authDomain: import.meta.env.VITE_FB_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FB_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FB_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FB_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FB_APP_ID,
};

// Si falta la configuración no inicializamos Firebase (evita la pantalla en blanco)
export const missingConfig = Object.entries({
  VITE_FB_API_KEY: cfg.apiKey,
  VITE_FB_AUTH_DOMAIN: cfg.authDomain,
  VITE_FB_PROJECT_ID: cfg.projectId,
  VITE_FB_STORAGE_BUCKET: cfg.storageBucket,
  VITE_FB_MESSAGING_SENDER_ID: cfg.messagingSenderId,
  VITE_FB_APP_ID: cfg.appId,
}).filter(([, v]) => !v).map(([k]) => k);

const app = missingConfig.length === 0 ? initializeApp(cfg) : null;
export const auth = app && getAuth(app);
export const db = app && getFirestore(app);
export const storage = app && getStorage(app);
export const googleProvider = new GoogleAuthProvider();
