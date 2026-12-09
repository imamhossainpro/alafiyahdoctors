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

let foregroundUnsubscribe = null;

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

  // যদি VAPID key না থাকে, ফোরগ্রাউন্ড/অ্যাক্টিভ মোবাইল নোটিফিকেশন ঠিকই কাজ করবে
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
      const userRef = doc(db, 'hospitals', hospitalId, 'users', user.uid);
      await updateDoc(userRef, {
        fcmTokens: arrayUnion(token),
        webPushEnabled: true,
        webPushUpdatedAt: new Date().toISOString(),
      });

      // Foreground FCM messages (in case SW push doesn't trigger while tab focused)
      if (!foregroundUnsubscribe) {
        foregroundUnsubscribe = messagingMod.onMessage(messaging, (payload) => {
          const notif = payload?.notification || {};
          const data = payload?.data || {};
          // Avoid duplicating if local Firestore listener already showed it
          if (data.type === 'NEW_BOOKING') return;
          showMobileNotification({
            title: notif.title || 'আল-আফিয়াহ হসপিটাল',
            body: notif.body || '',
            url: data.url || '/dashboard',
            tag: data.appointmentId ? `booking-${data.appointmentId}` : 'alafiyah-push',
          });
        });
      }

      return { status: 'registered', token };
    }

    return { status: 'granted_local_only' };
  } catch (err) {
    console.warn('⚠️ FCM Web Push registration warning:', err.message);
    return { status: 'granted_local_only', warning: err.message };
  }
}
