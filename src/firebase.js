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
  initializeAuth,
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

// ---------- Storage (lazy-only via doctorImageService — kept out of initial homepage bundle) ----------
// ---------- Analytics (lazy-loaded after interaction/idle so gtag/js never blocks initial load) ----------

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

// ✅ initializeAuth without eager popupRedirectResolver (avoids loading apis.google.com on guest pages!)
const auth = initializeAuth(app, {
  persistence: browserLocalPersistence,
});

// ==================================================
// ✅ Google Analytics 4 — deferred dynamic import with queue
// ==================================================
let analytics = null;
let analyticsLogEvent = null;
let analyticsInitStarted = false;
const pendingEvents = [];
const IS_DEV = import.meta.env?.DEV === true;

export const trackEvent = (eventName, params = {}) => {
  if (!analytics || !analyticsLogEvent) {
    // Analytics এখনো ready নয় → queue-এ রাখুন
    if (pendingEvents.length < 50) {
      pendingEvents.push({ eventName, params });
    }
    if (IS_DEV) console.log(`⏳ GA4 event queued: ${eventName}`);
    return;
  }
  try {
    analyticsLogEvent(analytics, eventName, params);
    if (IS_DEV) console.log(`📊 GA4 event: ${eventName}`, params);
  } catch (err) {
    if (IS_DEV) console.error(`❌ GA4 logEvent error [${eventName}]:`, err);
  }
};

function initDeferredAnalytics() {
  if (analyticsInitStarted || typeof window === 'undefined') return;
  analyticsInitStarted = true;

  ['pointerdown', 'keydown', 'scroll', 'touchstart', 'mousemove', 'click'].forEach((ev) => {
    window.removeEventListener(ev, initDeferredAnalytics);
  });

  import('firebase/analytics')
    .then(async ({ getAnalytics, logEvent, isSupported }) => {
      const supported = await isSupported();
      if (!supported) return;
      analytics = getAnalytics(app);
      analyticsLogEvent = logEvent;
      if (IS_DEV) console.log('✅ GA4 Analytics initialized (deferred)');

      if (pendingEvents.length > 0) {
        pendingEvents.forEach(({ eventName, params }) => {
          try {
            logEvent(analytics, eventName, params);
          } catch {
            // ignore individual event errors
          }
        });
        pendingEvents.length = 0;
      }
    })
    .catch(() => {
      // ignore analytics load errors (e.g. adblockers)
    });
}

if (typeof window !== 'undefined') {
  ['pointerdown', 'keydown', 'scroll', 'touchstart', 'mousemove', 'click'].forEach((ev) => {
    window.addEventListener(ev, initDeferredAnalytics, { once: true, passive: true });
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

// Storage & Analytics are dynamically loaded where needed to keep initial JS fast.