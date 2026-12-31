// src/utils/userPresence.js
// ==================================================
// 🟢 User Online & Last Active Presence Utilities (Super-Admin Only View)
// ==================================================
const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export const ONLINE_WINDOW_MS = 3 * 60 * 1000; // 3 minutes (2-min heartbeat + 1-min grace)
export const PRESENCE_HEARTBEAT_MS = 2 * 60 * 1000; // 2 minutes
export const PRESENCE_MIN_GAP_MS = 45 * 1000; // 45s throttle on tab focus

export function toBnNumber(value) {
  return String(value).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

export function detectShortDevice() {
  if (typeof navigator === 'undefined') return 'Desktop';
  const ua = navigator.userAgent || '';
  if (/Android|iPhone|iPad|iPod|Mobile|Opera Mini|IEMobile/i.test(ua)) {
    return 'Mobile';
  }
  return 'Desktop';
}

export function toPresenceMillis(ts) {
  if (!ts) return 0;
  if (typeof ts === 'number' && Number.isFinite(ts)) return ts;
  if (typeof ts?.toMillis === 'function') {
    const ms = ts.toMillis();
    return Number.isFinite(ms) ? ms : 0;
  }
  if (typeof ts?.seconds === 'number') {
    return ts.seconds * 1000;
  }
  if (typeof ts === 'string') {
    const parsed = Date.parse(ts);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  return 0;
}

export function formatExactBnTime(ms) {
  if (!ms) return '';
  try {
    return new Date(ms).toLocaleString('bn-BD', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function getUserPresence(userDoc = {}, nowMs = Date.now()) {
  const activeMs =
    toPresenceMillis(userDoc.lastActiveAt) ||
    toPresenceMillis(userDoc.lastLoginAt) ||
    toPresenceMillis(userDoc.updatedAt);

  if (!activeMs) {
    return {
      isOnline: false,
      hasData: false,
      label: 'এখনো লগইন করেনি',
      exactTime: '',
      device: userDoc.lastDevice || '',
      lastPath: userDoc.lastActivePath || '',
      sortTs: 0,
    };
  }

  const diffMs = Math.max(0, nowMs - activeMs);
  const explicitOffline = userDoc.isOnline === false;
  const isOnline = !explicitOffline && diffMs <= ONLINE_WINDOW_MS;

  let label = '';
  if (isOnline) {
    label = 'এখন অনলাইন';
  } else if (diffMs < 60 * 1000) {
    label = 'এইমাত্র অফলাইন';
  } else if (diffMs < 60 * 60 * 1000) {
    const mins = Math.max(1, Math.floor(diffMs / (60 * 1000)));
    label = `${toBnNumber(mins)} মিনিট আগে`;
  } else if (diffMs < 24 * 60 * 60 * 1000) {
    const hrs = Math.floor(diffMs / (60 * 60 * 1000));
    label = `${toBnNumber(hrs)} ঘণ্টা আগে`;
  } else if (diffMs < 7 * 24 * 60 * 60 * 1000) {
    const days = Math.floor(diffMs / (24 * 60 * 60 * 1000));
    label = `${toBnNumber(days)} দিন আগে`;
  } else {
    label = formatExactBnTime(activeMs) || 'অনেক আগে';
  }

  return {
    isOnline,
    hasData: true,
    label,
    exactTime: formatExactBnTime(activeMs),
    device: userDoc.lastDevice || '',
    lastPath: userDoc.lastActivePath || '',
    sortTs: activeMs,
  };
}
