// public/sw-push.js
// ==================================================
// 🔔 Web Push & Notification Click Handler (Imported by Workbox SW)
// ==================================================
// ✅ Works when installed PWA is in background or completely closed
// ✅ Supports Firebase Cloud Messaging (FCM) Web Push payloads
// ==================================================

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

  const title = notif.title || data.title || '🆕 নতুন সিরিয়াল বুকিং!';
  const body = notif.body || data.body || 'নতুন একটি অ্যাপয়েন্টমেন্ট এসেছে।';
  const targetUrl = data.url || data.clickUrl || '/dashboard';
  const tag = data.appointmentId
    ? `booking-${data.appointmentId}`
    : data.tag || 'alafiyah-booking';

  const options = {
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
  };

  event.waitUntil(self.registration.showNotification(title, options));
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
