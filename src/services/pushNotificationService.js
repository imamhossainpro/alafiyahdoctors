// src/services/pushNotificationService.js
// ==================================================
// 🔔 Web Push & Mobile PWA Notification Service
// ==================================================
// ✅ Works on Android Chrome PWA, iOS 16.4+ Home Screen PWA, & Desktop
// ✅ Foreground/Active: Uses ServiceWorkerRegistration.showNotification()
// ✅ Background/Closed: Registers FCM Web Push token (when VAPID key is set)
//    and saves to hospitals/{hospitalId}/users/{uid}.fcmTokens
// ==================================================
import { app, db, doc, updateDoc, arrayUnion } from '../firebase';

const DEFAULT_HOSPITAL_ID = 'alafiyah_main';
const DEFAULT_VAPID_PUBLIC_KEY =
  'BBCaoHymu6DmlX8daL9lzruc5_UW2apl5mBs5sBjGRCJsyvthqC1pR2vzGFrRYl95gaflt4Q2MRwwTUiYFPWzxg';
const VAPID_KEY =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_FIREBASE_VAPID_KEY) ||
  DEFAULT_VAPID_PUBLIC_KEY;

const ROLE_CACHE_NAME = 'alafiyah-push-prefs-v1';
const ROLE_CACHE_URL = '/__alafiyah_push_role__';

let foregroundUnsubscribe = null;
const registeredTokensInSession = new Map();
let inFlightRegistration = null;

// ==================================================
// 🛡️ Sync current user's Admin/Staff mode to Service Worker Cache
// (so background SW blocks promo/non-booking pushes for admins)
// ==================================================
export async function syncPushRoleMode(isStaff) {
  try {
    if (typeof caches === 'undefined') return;
    const cache = await caches.open(ROLE_CACHE_NAME);
    await cache.put(
      ROLE_CACHE_URL,
      new Response(JSON.stringify({ isStaff: Boolean(isStaff), updatedAt: Date.now() }), {
        headers: { 'Content-Type': 'application/json' },
      })
    );
  } catch {
    // ignore cache error
  }
}

export function isNotificationSupported() {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function getNotificationPermission() {
  if (!isNotificationSupported()) return 'unsupported';
  return Notification.permission; // 'granted' | 'denied' | 'default'
}

export function isVapidConfigured() {
  return Boolean(VAPID_KEY && VAPID_KEY.trim().length > 20);
}

// ==================================================
// 🔊 Subtle notification chime (no external audio file needed)
// ==================================================
export function playNotificationChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1174.66, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.35);
    osc.onended = () => ctx.close().catch(() => {});
  } catch {
    // Autoplay blocked before user interaction — safely ignore
  }
}

// ==================================================
// 📱 Show OS / Mobile PWA Notification (Android + iOS + Desktop safe)
// ==================================================
export async function showMobileNotification({
  title = '🆕 নতুন সিরিয়াল বুকিং!',
  body = '',
  url = '/dashboard',
  tag = 'alafiyah-booking',
  playSound = true,
}) {
  if (!isNotificationSupported() || Notification.permission !== 'granted') {
    return false;
  }

  if (playSound) {
    playNotificationChime();
  }

  const options = {
    body,
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    vibrate: [200, 100, 200],
    tag,
    renotify: true,
    requireInteraction: true,
    data: { url },
  };

  try {
    // ✅ Android Chrome & Installed PWA require ServiceWorkerRegistration.showNotification()
    if ('serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.ready;
      if (registration && typeof registration.showNotification === 'function') {
        await registration.showNotification(title, options);
        return true;
      }
    }
  } catch (err) {
    console.warn('⚠️ SW showNotification failed, falling back:', err.message);
  }

  try {
    // Desktop fallback
    const n = new Notification(title, options);
    n.onclick = () => {
      window.focus();
      if (url && window.location.pathname !== url) {
        window.location.href = url;
      }
      n.close();
    };
    return true;
  } catch {
    return false;
  }
}

// ==================================================
// 🚀 Register FCM Web Push Token for Background Notifications
// ==================================================
export async function registerAdminWebPush(user, { requestPermission = false, hospitalId = DEFAULT_HOSPITAL_ID } = {}) {
  if (!user?.uid || !isNotificationSupported()) {
    return { status: 'unsupported' };
  }

  // ✅ একই সেশনে এই ইউজারের টোকেন ইতিমধ্যে সিঙ্ক হয়ে থাকলে আর Firestore write নয়
  const cachedToken = registeredTokensInSession.get(user.uid);
  if (cachedToken && !requestPermission) {
    return { status: 'registered', token: cachedToken, cached: true };
  }

  // ✅ একই সময়ে একাধিক কল হলে ১টাই রান হবে
  if (inFlightRegistration) {
    return inFlightRegistration;
  }

  inFlightRegistration = (async () => {
    let permission = Notification.permission;

    if (permission === 'default' && requestPermission) {
      try {
        permission = await Notification.requestPermission();
      } catch {
        return { status: 'error', reason: 'Permission request failed' };
      }
    }

    if (permission !== 'granted') {
      return { status: permission }; // 'denied' or 'default'
    }

    if (!isVapidConfigured()) {
      return { status: 'granted_local_only' };
    }

    try {
      const messagingMod = await import('firebase/messaging');
      const supported = await messagingMod.isSupported();
      if (!supported) {
        return { status: 'granted_local_only' };
      }

      const registration =
        'serviceWorker' in navigator ? await navigator.serviceWorker.ready : undefined;

      const messaging = messagingMod.getMessaging(app);
      const token = await messagingMod.getToken(messaging, {
        vapidKey: VAPID_KEY.trim(),
        serviceWorkerRegistration: registration,
      });

      if (token) {
        registeredTokensInSession.set(user.uid, token);
        await syncPushRoleMode(true);

        // ✅ টোকেনটি যদি ইতিমধ্যেই Firestore-এ থাকে তবে আর updateDoc() কল করবেন না (0 writes!)
        const existingTokens = Array.isArray(user.fcmTokens)
          ? user.fcmTokens.map((t) => (typeof t === 'string' ? t : t?.token))
          : [];
        const sessionKey = `alafiyah_fcm_saved_${user.uid}`;
        let alreadySavedLocally = false;
        try {
          alreadySavedLocally = localStorage.getItem(sessionKey) === token;
        } catch {
          // ignore
        }

        if (!existingTokens.includes(token) && !alreadySavedLocally) {
          const userRef = doc(db, 'hospitals', hospitalId, 'users', user.uid);
          await updateDoc(userRef, {
            fcmTokens: arrayUnion(token),
            webPushEnabled: true,
          });
          try {
            localStorage.setItem(sessionKey, token);
          } catch {
            // ignore
          }
        }

        if (!foregroundUnsubscribe) {
          foregroundUnsubscribe = messagingMod.onMessage(messaging, (payload) => {
            const data = payload?.data || {};
            const msgType = String(data.type || '').toUpperCase();
            if (msgType === 'NEW_BOOKING' || msgType === 'PROMO' || data.isPromo === 'true') {
              return;
            }
          });
        }

        return { status: 'registered', token };
      }

      return { status: 'granted_local_only' };
    } catch (err) {
      console.warn('⚠️ FCM Web Push registration warning:', err.message);
      return { status: 'granted_local_only', warning: err.message };
    }
  })();

  try {
    return await inFlightRegistration;
  } finally {
    inFlightRegistration = null;
  }
}
