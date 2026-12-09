// src/firebase.js
// ==================================================
// 🔥 Firebase Configuration — Full File
// ==================================================
// ✅ Firestore, Auth, Storage, Analytics
// ✅ Google Sign-In, Phone Sign-In, Email/Password
// ✅ browserLocalPersistence — session tab বন্ধ করলেও থাকে
// ✅ GA4 analytics with pending event queue
// ✅ ESM exports for all services
// ✅ getCountFromServer — for efficient document counting
// ==================================================
import { initializeApp } from 'firebase/app';

// ---------- Firestore ----------
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  writeBatch,
  Timestamp,
  limit,
  serverTimestamp,
  increment,
  arrayUnion,
  arrayRemove,
  runTransaction,
  getCountFromServer,   // ✅ NEW
} from 'firebase/firestore';

// ---------- Auth ----------
import {
  getAuth,
  setPersistence,
  browserLocalPersistence,        // ✅ পরিবর্তন: session → local
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
  // Google
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  // Phone
  RecaptchaVerifier,
  signInWithPhoneNumber,
  PhoneAuthProvider,
  // Link phone to existing account
  linkWithCredential,
  linkWithPhoneNumber,
} from 'firebase/auth';

// ---------- Storage ----------
import {
  getStorage,
  ref,
  uploadBytes,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
  listAll,
} from 'firebase/storage';

// ---------- Analytics ----------
import { getAnalytics, logEvent, isSupported } from 'firebase/analytics';

// ==================================================
// ✅ Firebase Config
// ==================================================
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyAhAGpQ4ACx-EDePKTxqjKXoS_qN2UoC2M',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'alafiyahdoctors.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'alafiyahdoctors',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'alafiyahdoctors.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '524797545432',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:524797545432:web:c07c1cfc4214a05b0380ad',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-4JVEEPLLS1',
};

// ==================================================
// ✅ Initialize Firebase
// ==================================================
export const app = initializeApp(firebaseConfig);

// ✅ Auto-clean any oversized localStorage entries from previous versions
// (prevents QuotaExceededError / Firestore b815 crash on existing browsers)
if (typeof window !== 'undefined') {
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (!k) continue;
      if (k.startsWith('firestore_') || k.startsWith('alafiyah_panel_cache_')) {
        const val = localStorage.getItem(k) || '';
        if (k.startsWith('firestore_') || val.length > 300000) {
          localStorage.removeItem(k);
        }
      }
    }
  } catch {
    // ignore storage access errors
  }
}

// ✅ Use standard Firestore (no localStorage tab-manager quota crash risk)
export const db = getFirestore(app);
export const storage = getStorage(app);

const auth = getAuth(app);

// ==================================================
// ✅ Auth Persistence — Local (tab বন্ধ করলেও session থাকে)
// ==================================================
setPersistence(auth, browserLocalPersistence).catch((error) =>
  console.error('Auth persistence error:', error)
);

// ==================================================
// ✅ Google Analytics 4 — single initialization with queue
// ==================================================
let analytics = null;
const pendingEvents = [];

export const trackEvent = (eventName, params = {}) => {
  if (!analytics) {
    // Analytics এখনো ready নয় → queue-এ রাখুন
    pendingEvents.push({ eventName, params });
    console.log(`⏳ GA4 event queued: ${eventName}`);
    return;
  }
  try {
    logEvent(analytics, eventName, params);
    console.log(`📊 GA4 event: ${eventName}`, params);
  } catch (err) {
    console.error(`❌ GA4 logEvent error [${eventName}]:`, err);
  }
};

// ✅ একবারই initialization
if (typeof window !== 'undefined') {
  isSupported()
    .then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
        console.log('✅ GA4 Analytics initialized');

        // Queue-এ জমা events flush করুন
        if (pendingEvents.length > 0) {
          console.log(`📤 Flushing ${pendingEvents.length} queued GA4 events`);
          pendingEvents.forEach(({ eventName, params }) => {
            try {
              logEvent(analytics, eventName, params);
            } catch (err) {
              console.error(`❌ Failed to send queued event ${eventName}:`, err);
            }
          });
          pendingEvents.length = 0;
        }
      } else {
        console.warn('⚠️ GA4 not supported in this environment');
      }
    })
    .catch((err) => {
      console.error('❌ GA4 initialization error:', err);
    });
}

export { analytics };

// ==================================================
// ✅ Exports — Auth
// ==================================================
export {
  auth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
  // Google
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  // Phone
  RecaptchaVerifier,
  signInWithPhoneNumber,
  PhoneAuthProvider,
  // Link phone
  linkWithCredential,
  linkWithPhoneNumber,
};

// ==================================================
// ✅ Exports — Firestore
// ==================================================
export {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  writeBatch,
  Timestamp,
  limit,
  serverTimestamp,
  increment,
  arrayUnion,
  arrayRemove,
  runTransaction,
  getCountFromServer,   // ✅ NEW
};

// ==================================================
// ✅ Exports — Storage
// ==================================================
export {
  ref,
  uploadBytes,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
  listAll,
};

// ==================================================
// ✅ Exports — Analytics
// ==================================================
export { logEvent, isSupported };