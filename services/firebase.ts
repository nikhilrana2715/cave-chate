// ============================================================
// MRS Chat — Firebase Configuration
// ============================================================
// IMPORTANT: Replace the placeholder values below with your
// actual Firebase project configuration from the Firebase Console.
// Go to: https://console.firebase.google.com → Project Settings → Your apps
// ============================================================

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, initializeAuth, Auth } from 'firebase/auth';
// @ts-ignore
import { getReactNativePersistence } from 'firebase/auth';
import { getFirestore, enableIndexedDbPersistence } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: 'AIzaSyC6SxJIfaoiBlExpDKFIeOpJRJkOBASFsM',
  authDomain: 'mrs-chat-ceaa0.firebaseapp.com',
  projectId: 'mrs-chat-ceaa0',
  storageBucket: 'mrs-chat-ceaa0.firebasestorage.app',
  messagingSenderId: '240808619840',
  appId: '1:240808619840:web:79627dd500e80f2a2454a5',
};

// Initialize Firebase (prevent duplicate initialization)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Auth with platform-specific persistence
let auth: Auth;
if (Platform.OS === 'web') {
  auth = getAuth(app);
} else {
  try {
    auth = initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch {
    // If already initialized (hot reload), get existing instance
    auth = getAuth(app);
  }
}

// Initialize Firestore
const db = getFirestore(app);

// Enable offline persistence for web
if (Platform.OS === 'web') {
  enableIndexedDbPersistence(db).catch((err) => {
    if (err.code === 'failed-precondition') {
      console.warn('Firestore persistence failed: Multiple tabs open');
    } else if (err.code === 'unimplemented') {
      console.warn('Firestore persistence not available in this browser');
    }
  });
}

// Initialize Storage
const storage = getStorage(app);

export { app, auth, db, storage };
