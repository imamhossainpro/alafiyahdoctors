// public/sw-push.js
// ==================================================
// 🔔 Web Push & Notification Click Handler (Imported by Workbox SW)
// ==================================================
// ✅ Works when installed PWA is in background or completely closed
// ✅ For Admins/Staff: Strictly shows ONLY booking notifications (blocks promos/noise)
// ==================================================

const ROLE_CACHE_NAME = 'alafiyah-push-prefs-v1';
const ROLE_CACHE_URL = '/__alafiyah_push_role__';

async function isAdminPushMode() {
  try {
    const cache = await caches.open(ROLE_CACHE_NAME);
    const res = await cache.match(ROLE_CACHE_URL);
    if (!res) return false;
    const json = await res.json();
    return Boolean(json?.isStaff);
  } catch {
    return false;
  }
}

self.addEventListener('push', (event) => {
  if (!event.data) return;

  let payload = {};
  try {
    payload = event.data.json();
  } catch {
    payload = { notification: { title: 'আল-আফিয়াহ হসপিটাল', body: event.data.text() } };
  }

  const notif = payload.notification || {};
  const data = payload.data || {};
  const msgType = String(data.type || '').toUpperCase();
  const isBookingPush = msgType === 'NEW_BOOKING' || Boolean(data.appointmentId);
  const isPromoPush = msgType === 'PROMO' || data.isPromo === 'true' || data.isPromo === true;

  event.waitUntil(
    (async () => {
      const adminMode = await isAdminPushMode();

      // ✅ অ্যাডমিন লগইন অবস্থায় প্রোমোশনাল বা অপ্রয়োজনীয় নোটিফিকেশন সম্পূর্ণ ব্লক (শুধু বুকিং দেখাবে)
      if (adminMode && (isPromoPush || !isBookingPush)) {
        return;
      }

      const title = notif.title || data.title || '🆕 নতুন সিরিয়াল বুকিং!';
      const body = notif.body || data.body || 'নতুন একটি অ্যাপয়েন্টমেন্ট এসেছে।';
      const targetUrl = data.url || data.clickUrl || '/dashboard';
      const tag = data.appointmentId
        ? `booking-${data.appointmentId}`
        : data.tag || 'alafiyah-booking';

      await self.registration.showNotification(title, {
        body,
        icon: notif.icon || '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
        vibrate: [200, 100, 200],
        tag,
        renotify: true,
        requireInteraction: true,
        data: {
          ...data,
          url: targetUrl,
        },
      });
    })()
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const targetUrl = event.notification?.data?.url || '/dashboard';

  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          if (client.url.includes(self.location.origin) && 'focus' in client) {
            if ('navigate' in client && !client.url.endsWith(targetUrl)) {
              client.navigate(targetUrl).catch(() => {});
            }
            return client.focus();
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(targetUrl);
        }
        return undefined;
      })
  );
});
