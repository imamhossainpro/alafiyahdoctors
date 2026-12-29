// api/_lib/adminHelper.js
// ==================================================
// 🔥 Shared Firebase Admin + FCM Push + Automas SMS Helper (Vercel Serverless)
// ==================================================
// ✅ Singleton Firebase Admin initialization (supports Base64 or raw JSON)
// ✅ Firebase ID Token staff verification
// ✅ High-priority FCM Push (Web PWA + Android + iOS) with stale token cleanup
// ✅ Automas SMS Gateway integration
// ==================================================
import crypto from 'crypto';
import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';
import { getAuth } from 'firebase-admin/auth';

export const DEFAULT_HOSPITAL_ID = process.env.HOSPITAL_ID || 'alafiyah_main';
export const HOSPITAL_NAME_EN = 'Al-Afiyah Hospital';
export const HOSPITAL_CONTACT = '01886-776512';
export const APP_PUBLIC_URL = (process.env.APP_PUBLIC_URL || 'https://doctors.alafiyahhospital.com').replace(/\/$/, '');
export const STAFF_ROLES = ['admin', 'sub-admin', 'editor', 'moderator', 'receptionist', 'super-admin', 'super_admin'];
export const ADMIN_ROLES = ['admin', 'sub-admin', 'super-admin', 'super_admin'];

function parseServiceAccount() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) {
    throw new Error('FIREBASE_SERVICE_ACCOUNT environment variable is not set in Vercel');
  }

  const trimmed = raw.trim();
  // Support both raw JSON and Base64-encoded JSON
  if (trimmed.startsWith('{')) {
    return JSON.parse(trimmed);
  }
  const decoded = Buffer.from(trimmed, 'base64').toString('utf-8');
  return JSON.parse(decoded);
}

export function ensureFirebaseAdmin() {
  if (getApps().length === 0) {
    const serviceAccount = parseServiceAccount();
    initializeApp({ credential: cert(serviceAccount) });
  }
  return {
    db: getFirestore(),
    messaging: getMessaging(),
    auth: getAuth(),
  };
}

// ==================================================
// 🔑 Google OAuth2 Access Token via Service Account JWT (for Search Console API)
// ==================================================
const tokenCache = new Map();

export async function getGoogleAccessToken(
  scope = 'https://www.googleapis.com/auth/webmasters.readonly'
) {
  const sa = parseServiceAccount();
  if (!sa?.client_email || !sa?.private_key) {
    throw new Error('Service Account JSON missing client_email or private_key');
  }

  const cached = tokenCache.get(scope);
  if (cached && Date.now() < cached.expiresAt - 120000) {
    return { accessToken: cached.accessToken, clientEmail: sa.client_email };
  }

  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
  const claimSet = Buffer.from(
    JSON.stringify({
      iss: sa.client_email,
      scope,
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    })
  ).toString('base64url');

  const signInput = `${header}.${claimSet}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(signInput);
  signer.end();
  const signature = signer.sign(sa.private_key).toString('base64url');
  const assertion = `${signInput}.${signature}`;

  const tokenResp = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  });

  const tokenData = await tokenResp.json().catch(() => ({}));
  if (!tokenResp.ok || !tokenData.access_token) {
    throw new Error(tokenData.error_description || tokenData.error || 'Google OAuth token exchange failed');
  }

  tokenCache.set(scope, {
    accessToken: tokenData.access_token,
    expiresAt: Date.now() + (Number(tokenData.expires_in) || 3600) * 1000,
  });

  return { accessToken: tokenData.access_token, clientEmail: sa.client_email };
}

export function formatDateDDMMYYYY(dateStr) {
  if (!dateStr) return '';
  const parts = String(dateStr).split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  }
  return String(dateStr);
}

export function formatDateShort(dateStr) {
  if (!dateStr) return '';
  const parts = String(dateStr).split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[2]}/${parts[1]}/${parts[0].slice(-2)}`;
  }
  return String(dateStr);
}

// ==================================================
// 🔐 Verify Firebase ID Token + Staff Role
// ==================================================
export async function verifyStaffRequest(req, { roles = STAFF_ROLES, hospitalId = DEFAULT_HOSPITAL_ID } = {}) {
  const authHeader = req.headers.authorization || req.headers.Authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return { ok: false, status: 401, error: 'Unauthorized: লগইন টোকেন পাওয়া যায়নি' };
  }

  const idToken = authHeader.slice(7).trim();
  if (!process.env.FIREBASE_SERVICE_ACCOUNT) {
    return {
      ok: false,
      status: 503,
      code: 'MISSING_SERVICE_ACCOUNT',
      error: 'Vercel Environment Variables-এ FIREBASE_SERVICE_ACCOUNT সেট করা নেই।',
    };
  }

  try {
    const { auth, db } = ensureFirebaseAdmin();
    const decoded = await auth.verifyIdToken(idToken);
    const userSnap = await db
      .collection('hospitals')
      .doc(hospitalId)
      .collection('users')
      .doc(decoded.uid)
      .get();

    if (!userSnap.exists) {
      return { ok: false, status: 403, error: 'Forbidden: ইউজার প্রোফাইল পাওয়া যায়নি' };
    }

    const userData = userSnap.data();
    if (userData.isActive === false || userData.approved === false || !roles.includes(userData.role)) {
      return { ok: false, status: 403, error: 'Forbidden: এই কাজের অনুমতি নেই' };
    }

    return { ok: true, user: { uid: decoded.uid, email: decoded.email, ...userData } };
  } catch (err) {
    console.warn('⚠️ Auth verification error:', err.message);
    return { ok: false, status: 401, error: 'Unauthorized: অবৈধ বা মেয়াদোত্তীর্ণ টোকেন' };
  }
}

// ==================================================
// 🔔 Send FCM Push to Single Device (Web PWA + Android + iOS)
// ==================================================
export async function sendToDevice(fcmToken, notification, data = {}) {
  if (!fcmToken) return { success: false, error: 'No token' };
  try {
    const { messaging } = ensureFirebaseAdmin();
    const rawPath = data.url || '/dashboard';
    const fullHttpsUrl = rawPath.startsWith('https://')
      ? rawPath
      : `${APP_PUBLIC_URL}${rawPath.startsWith('/') ? rawPath : `/${rawPath}`}`;
    const fullIconUrl = `${APP_PUBLIC_URL}/pwa-192x192.png`;

    const message = {
      token: fcmToken,
      notification: {
        title: notification.title || HOSPITAL_NAME_EN,
        body: notification.body || '',
      },
      data: {
        ...Object.fromEntries(Object.entries(data).map(([k, v]) => [k, String(v)])),
        url: rawPath,
        clickAction: data.clickAction || 'OPEN_APP',
      },
      webpush: {
        headers: { Urgency: 'high', TTL: '3600' },
        notification: {
          title: notification.title || HOSPITAL_NAME_EN,
          body: notification.body || '',
          icon: fullIconUrl,
          badge: fullIconUrl,
          vibrate: [200, 100, 200],
          requireInteraction: true,
        },
        fcmOptions: { link: fullHttpsUrl },
      },
      android: {
        priority: 'high',
        notification: {
          channelId: 'alafiyah_default',
          sound: 'default',
          priority: 'high',
          color: '#1c5fa8',
        },
      },
      apns: {
        payload: {
          aps: { sound: 'default', badge: 1 },
        },
      },
    };

    const messageId = await messaging.send(message);
    return { success: true, messageId };
  } catch (error) {
    console.error('❌ FCM send error:', error.message);
    const invalidToken =
      error.code === 'messaging/registration-token-not-registered' ||
      error.code === 'messaging/invalid-registration-token';
    return { success: false, error: error.message, invalidToken };
  }
}

// ==================================================
// 📥 Save In-App Notification
// ==================================================
export async function saveInAppNotification(
  userId,
  notification,
  data = {},
  hospitalId = DEFAULT_HOSPITAL_ID
) {
  if (!userId) return null;
  try {
    const { db } = ensureFirebaseAdmin();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const docRef = await db
      .collection('hospitals')
      .doc(hospitalId)
      .collection('users')
      .doc(userId)
      .collection('notifications')
      .add({
        title: notification.title || 'Notification',
        body: notification.body || '',
        type: notification.type || 'general',
        data: data || {},
        isRead: false,
        createdAt: now.toISOString(),
        expiresAt: expiresAt.toISOString(),
      });
    return docRef.id;
  } catch (err) {
    console.error('❌ saveInAppNotification error:', err.message);
    return null;
  }
}

// ==================================================
// 💬 Send SMS via Automas API (ASCII + Bengali Unicode)
// ==================================================
const BN_DIGIT_MAP = {
  '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4',
  '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9',
};

export function normalizeBDMobileServer(raw) {
  if (!raw) return '';
  let str = String(raw).replace(/[০-৯]/g, (d) => BN_DIGIT_MAP[d] || d);
  str = str.replace(/[^0-9]/g, '');
  if (str.startsWith('880') && str.length === 13) str = str.slice(2);
  else if (str.startsWith('88') && str.length === 13) str = str.slice(2);
  if (str.length === 10 && str.startsWith('1')) str = '0' + str;
  if (!/^01[3-9]\d{8}$/.test(str)) return '';
  return str;
}

export async function sendSMS(phoneNumber, message, options = {}) {
  const apiKey = process.env.AUTOMAS_API_KEY;
  if (!apiKey) {
    return { sent: false, reason: 'AUTOMAS_API_KEY not configured' };
  }
  if (!phoneNumber) {
    return { sent: false, reason: 'No mobile number' };
  }
  const cleanMsg = String(message || '').trim();
  if (!cleanMsg) {
    return { sent: false, reason: 'Empty SMS message' };
  }

  try {
    const senderId = process.env.AUTOMAS_SENDER_ID || 'AL AFIYAH';
    const apiUrl = process.env.AUTOMAS_API_URL || 'https://api.automas.com.bd/smsapiv4';

    const number = normalizeBDMobileServer(phoneNumber);
    if (!number) {
      return { sent: false, reason: 'Invalid BD mobile number' };
    }

    const isUnicode = /[^\x20-\x7E\r\n\t]/.test(cleanMsg);
    const smsType = isUnicode ? 'unicode' : cleanMsg.length > 160 ? 'long' : 'text';
    const rawSchedule = String(options?.scheduledDateTime || '').trim();
    const scheduledDateTime = /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}(:\d{2})?$/.test(rawSchedule)
      ? rawSchedule.length === 16
        ? `${rawSchedule}:00`
        : rawSchedule
      : '';

    const payload = {
      api_key: apiKey,
      senderid: senderId,
      type: smsType,
      scheduledDateTime,
      msg: cleanMsg,
      contacts: number,
    };

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      const resp = await response.json().catch(() => null);
      let resultsArray = null;
      if (resp && Array.isArray(resp.response) && resp.response.length > 0) {
        resultsArray = resp.response;
      } else if (Array.isArray(resp) && resp.length > 0) {
        resultsArray = resp;
      }

      if (resultsArray && resultsArray.length > 0 && resultsArray[0].status === 0) {
        return { sent: true, type: smsType, number, scheduledDateTime };
      }
      return { sent: false, reason: JSON.stringify(resp || { httpStatus: response.status }) };
    } finally {
      clearTimeout(timer);
    }
  } catch (error) {
    console.error('❌ SMS API error:', error.message);
    return { sent: false, reason: error.message };
  }
}

// ==================================================
// 💰 Check Automas SMS Account Balance (Live)
// ==================================================
const AUTOMAS_STATUS_ERRORS = {
  '101': 'Invalid Message Length (101)',
  '102': 'Sender Not Valid (102)',
  '103': 'Authentication Failed (103)',
  '104': 'Invalid User / Param Mismatch (104)',
  '105': 'Invalid MSISDN (105)',
  '106': 'Incorrect API Key (106)',
  '107': 'User Account Suspended (107)',
  '108': 'IP Address Not Allowed (108)',
  '109': 'API Access Not Allowed (109)',
  '110': 'Do Not Disturb (110)',
  '111': 'Spam Word Detected (111)',
  '1000': 'Insufficient Balance (1000)',
  '2300': 'Destination Route Issue (2300)',
  '2400': 'API Access Not Allowed (2400)',
  '3300': 'System Error (3300)',
};

function parseAutomasBalanceResponse(rawData) {
  if (rawData === null || rawData === undefined) return { balance: null, errorCode: null };

  if (typeof rawData === 'object') {
    if (Array.isArray(rawData)) return { balance: null, errorCode: null };
    // Reject explicit error status objects
    if (rawData.status !== undefined && rawData.status !== 0 && rawData.status !== '0' && rawData.status !== 'success') {
      const code = String(rawData.status);
      return { balance: null, errorCode: AUTOMAS_STATUS_ERRORS[code] ? code : null };
    }
    const candidate =
      rawData.balance ??
      rawData.Balance ??
      rawData.credit ??
      rawData.credits ??
      rawData.amount ??
      rawData.response;
    if (candidate !== undefined && candidate !== null && typeof candidate !== 'object') {
      return parseAutomasBalanceResponse(candidate);
    }
    return { balance: null, errorCode: null };
  }

  const str = String(rawData).trim();
  if (!str || /error|invalid|denied|not found|html|<!doctype/i.test(str)) {
    return { balance: null, errorCode: null };
  }

  // CRITICAL: Never mistake an exact Automas status code ("104", "106", "108", "2400", etc.) for a BDT balance!
  // Note: real Automas balance strings are formatted with decimals (e.g. "428.50" or "104.00"), whereas status codes are bare integers.
  if (AUTOMAS_STATUS_ERRORS[str]) {
    return { balance: null, errorCode: str };
  }

  const match = str.match(/^-?\d+(?:[.,]\d+)?$/) || str.match(/(?:BDT|TK|৳|balance|credit)[^\d-]*(-?\d+(?:[.,]\d+)?)/i);
  if (!match) return { balance: null, errorCode: null };
  const numStr = (match[1] ?? match[0]).replace(/,/g, '');
  if (AUTOMAS_STATUS_ERRORS[numStr]) {
    return { balance: null, errorCode: numStr };
  }
  const num = parseFloat(numStr);
  return Number.isFinite(num) && num >= 0 ? { balance: num, errorCode: null } : { balance: null, errorCode: null };
}

export async function getAutomasBalance() {
  const apiKey = process.env.AUTOMAS_API_KEY;
  const senderId = process.env.AUTOMAS_SENDER_ID || 'AL AFIYAH';
  if (!apiKey) {
    return {
      ok: false,
      configured: false,
      senderId,
      balance: null,
      reason: 'AUTOMAS_API_KEY কনফিগার করা নেই',
    };
  }

  const encodedKey = encodeURIComponent(apiKey);
  const customUrl = String(process.env.AUTOMAS_BALANCE_URL || '').trim();
  const balanceUrl = customUrl
    ? customUrl.includes('{API_KEY}')
      ? customUrl.replace('{API_KEY}', encodedKey)
      : customUrl
    : `https://api.automas.com.bd/getbalancev3?apikey=${encodedKey}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const resp = await fetch(balanceUrl, {
      method: 'GET',
      signal: controller.signal,
    });
    const text = await resp.text();
    let parsed = text;
    try {
      parsed = JSON.parse(text);
    } catch {
      // plain text fallback
    }

    const { balance, errorCode } = parseAutomasBalanceResponse(parsed);
    if (balance !== null) {
      return {
        ok: true,
        configured: true,
        senderId,
        balance,
        raw: typeof parsed === 'string' ? parsed.slice(0, 120) : JSON.stringify(parsed).slice(0, 120),
        checkedAt: new Date().toISOString(),
      };
    }

    return {
      ok: false,
      configured: true,
      senderId,
      balance: null,
      errorCode,
      reason: errorCode
        ? `Automas ব্যালেন্স API এরর: ${AUTOMAS_STATUS_ERRORS[errorCode] || errorCode}`
        : `Automas ব্যালেন্স API সাড়া দেয়নি (HTTP ${resp.status})`,
      checkedAt: new Date().toISOString(),
    };
  } catch (err) {
    return {
      ok: false,
      configured: true,
      senderId,
      balance: null,
      reason: `ব্যালেন্স চেক ব্যর্থ: ${err.message}`,
      checkedAt: new Date().toISOString(),
    };
  } finally {
    clearTimeout(timer);
  }
}

// ==================================================
// 🆕 Send New Booking Push to ALL Approved Staff/Admins
// ==================================================
export async function sendAdminNewBookingPush(
  data,
  appointmentId,
  hospitalId = DEFAULT_HOSPITAL_ID
) {
  const { db } = ensureFirebaseAdmin();

  const adminsSnap = await db
    .collection('hospitals')
    .doc(hospitalId)
    .collection('users')
    .where('role', 'in', STAFF_ROLES)
    .get();

  if (adminsSnap.empty) return { sent: 0, total: 0 };

  const patientName = data.name || data.nameEn || 'রোগী';
  const doctorName = data.doctorName || data.doctorNameEn || 'ডাক্তার';
  const serialText = data.serialNo ? `সিরিয়াল #${data.serialNo}` : 'নতুন সিরিয়াল';
  const dateText = formatDateDDMMYYYY(data.bookingDate) || '';

  const notification = {
    title: '🆕 নতুন সিরিয়াল বুকিং!',
    body: `${patientName} · ${serialText} · ${doctorName}${dateText ? ` (${dateText})` : ''}`,
  };
  const payloadData = {
    type: 'NEW_BOOKING',
    appointmentId: String(appointmentId || ''),
    serialNo: String(data.serialNo || ''),
    doctorName: String(doctorName),
    url: '/dashboard',
  };

  const tasks = [];
  adminsSnap.forEach((adminDoc) => {
    const u = adminDoc.data();
    if (u.approved === false || u.isActive === false) return;

    const tokens = new Set();
    if (Array.isArray(u.fcmTokens)) {
      u.fcmTokens.forEach((t) => {
        const val = typeof t === 'string' ? t : t?.token;
        if (val) tokens.add(val);
      });
    }
    if (typeof u.fcmToken === 'string' && u.fcmToken) {
      tokens.add(u.fcmToken);
    }

    tokens.forEach((token) => {
      tasks.push(
        sendToDevice(token, notification, payloadData).then(async (res) => {
          if (res.invalidToken) {
            try {
              await adminDoc.ref.update({ fcmTokens: FieldValue.arrayRemove(token) });
            } catch {
              // ignore cleanup error
            }
          }
          return res;
        })
      );
    });
  });

  if (tasks.length === 0) return { sent: 0, total: 0 };

  const results = await Promise.allSettled(tasks);
  const sent = results.filter((r) => r.status === 'fulfilled' && r.value?.success).length;
  return { sent, total: tasks.length };
}

export { FieldValue };
