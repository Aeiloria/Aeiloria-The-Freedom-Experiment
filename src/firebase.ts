import { initializeApp, getApps, getApp } from 'firebase/app';
import { getDataConnect, connectDataConnectEmulator } from 'firebase/data-connect';
import { connectorConfig } from './dataconnect-generated';

export const firebaseConfig = {
  apiKey: (import.meta as any).env?.VITE_FIREBASE_API_KEY || "AIzaSyBxnb91dSL_vuvoF3LSAuv3Gv9vE9A5XXc",
  authDomain: (import.meta as any).env?.VITE_FIREBASE_AUTH_DOMAIN || "aeiloria.firebaseapp.com",
  projectId: (import.meta as any).env?.VITE_FIREBASE_PROJECT_ID || "aeiloria",
  storageBucket: (import.meta as any).env?.VITE_FIREBASE_STORAGE_BUCKET || "aeiloria.firebasestorage.app",
  messagingSenderId: (import.meta as any).env?.VITE_FIREBASE_MESSAGING_SENDER_ID || "87797188619",
  appId: (import.meta as any).env?.VITE_FIREBASE_APP_ID || "1:87797188619:web:53724e9ba4c25989559f0e",
  measurementId: (import.meta as any).env?.VITE_FIREBASE_MEASUREMENT_ID || "G-YS5E3KC5GC"
};

export const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const dataConnect = getDataConnect(app, connectorConfig);

// Connect to Data Connect local emulator if configured
if ((import.meta as any).env?.DEV && (import.meta as any).env?.VITE_USE_EMULATORS === 'true') {
  connectDataConnectEmulator(dataConnect, 'localhost', 9399);
}

export * from './dataconnect-generated';
