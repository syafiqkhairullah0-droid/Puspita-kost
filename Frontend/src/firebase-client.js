import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { DEMO_MODE } from "./demo.js";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Kalau VITE_FIREBASE_* kosong, login admin jatuh ke password lokal backend
// dan tombol login sosial disembunyikan.
export const firebaseReady =
  !DEMO_MODE && Object.values(firebaseConfig).every(Boolean);

export function firebaseAuth() {
  return getAuth(getApps().length ? getApp() : initializeApp(firebaseConfig));
}
