// server.js
// ==================================================
// 🏥 আল-আফিয়া হাসপাতাল — Backend Server (Fully Fixed)
// ==================================================
require('dotenv').config();
const express = require('express');
const makeWASocket = require('@whiskeysockets/baileys').default;
const {
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
} = require('@whiskeysockets/baileys');
const path = require('path');
const pino = require('pino');
const qrcode = require('qrcode-terminal');
const axios = require('axios');
const { BetaAnalyticsDataClient } = require('@google-analytics/data');
const { initializeApp, cert } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const { getMessaging } = require('firebase-admin/messaging');
const { getAuth } = require('firebase-admin/auth');

// ==================================================
// ✅ Load service account
// ==================================================
let serviceAccount;
try {
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    const decoded = Buffer.from(process.env.FIREBASE_SERVICE_ACCOUNT, 'base64').toString('utf-8');
    serviceAccount = JSON.parse(decoded);
    console.log('✅ serviceAccount loaded from env variable');
  } else {
    serviceAccount = require('./serviceAccountKey.json');
    console.log('✅ serviceAccountKey.json loaded');
  }
} catch (err) {
  console.error('❌ serviceAccount not found!', err.message);
  process.exit(1);
}

initializeApp({ credential: cert(serviceAccount) });
const db = getFirestore();

const { getChatbotAnswer, clearChatbotCache } = require('./chatbotService');

const app = express();
const PORT = process.env.PORT || 3001;
const ENFORCE_API_AUTH = process.env.ENFORCE_API_AUTH === 'true';

// ==================================================
// ✅ Bangladesh Timezone (UTC+6) Helper
// ==================================================
function getBDTodayString() {
  const now = new Date();
  const bd = new Date(now.getTime() + (now.getTimezoneOffset() + 360) * 60000);
  const y = bd.getFullYear();
  const m = String(bd.getMonth() + 1).padStart(2, '0');
  const d = String(bd.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// ==================================================
// ✅ Firebase Staff Auth Middleware
// ==================================================
function createStaffAuthMiddleware({ required = false, roles = ['admin', 'sub-admin', 'editor', 'moderator', 'super-admin', 'super_admin'] } = {}) {
  return async (req, res, next) => {
    const authHeader = req.headers.authorization || '';
    const hasBearer = authHeader.startsWith('Bearer ');

    if (!hasBearer) {
      if (required || ENFORCE_API_AUTH) {
        return res.status(401).json({ success: false, error: 'Unauthorized: Authorization token required' });
      }
      return next();
    }

    const idToken = authHeader.slice(7).trim();
    try {
      const decoded = await getAuth().verifyIdToken(idToken);
      const userSnap = await db.collection('hospitals').doc(HOSPITAL_ID).collection('users').doc(decoded.uid).get();
      if (!userSnap.exists) {
        return res.status(403).json({ success: false, error: 'Forbidden: User profile not found' });
      }
      const userData = userSnap.data();
      if (userData.isActive === false || userData.approved !== true || !roles.includes(userData.role)) {
        return res.status(403).json({ success: false, error: 'Forbidden: Insufficient permissions' });
      }
      req.user = { uid: decoded.uid, email: decoded.email, ...userData };
      return next();
    } catch (err) {
      console.warn('⚠️ Auth verification failed:', err.message);
      return res.status(401).json({ success: false, error: 'Unauthorized: Invalid or expired token' });
    }
  };
}

const requireAdminAuth = createStaffAuthMiddleware({ required: true, roles: ['admin', 'sub-admin', 'super-admin', 'super_admin'] });
const verifyStaffIfProvided = createStaffAuthMiddleware({ required: false });

// ==================================================
// ✅ CORS Middleware (Spec-compliant)
// ==================================================
const ALLOWED_ORIGINS = [
  'https://doctors.alafiyahhospital.com',
  'https://alafiyahhospital.com',
  'https://www.alafiyahhospital.com',
  'https://api.alafiyahhospital.com',
  'http://localhost:5173',
  'http://localhost:3000',
];

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Vary', 'Origin');
  } else if (!origin) {
    res.setHeader('Access-Control-Allow-Origin', '*');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  res.setHeader('Access-Control-Max-Age', '86400');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  next();
});

app.use(express.json());

// ==================================================
// ---------- Constants ----------
// ==================================================
const HOSPITAL_ID = process.env.HOSPITAL_ID || 'alafiyah_main';
const HOSPITAL_NAME_EN = 'Al-Afiyah Hospital';
const HOSPITAL_CONTACT = '01886-776512';
const GA4_PROPERTY_ID = '551709872';
const NOTIFICATION_TARGET = '8801886776513';

let sock = null;
let isConnected = false;
let reconnectAttempts = 0;
const MAX_RECONNECT_ATTEMPTS = 5;
let sessionStartTime = null;
let lastMessageSentAt = null;
let lastMessageError = null;
let lastActivity = Date.now();
let presenceInterval = null;
let analyticsDataClient = null;

function getAnalyticsClient() {
  if (!analyticsDataClient) {
    analyticsDataClient = new BetaAnalyticsDataClient({
      credentials: { client_email: serviceAccount.client_email, private_key: serviceAccount.private_key },
      projectId: serviceAccount.project_id,
    });
  }
  return analyticsDataClient;
}

function isWhatsAppReady() {
  return isConnected === true && sock !== null && sock.user != null;
}

async function safeSendMessage(jid, payload, label = 'WhatsApp') {
  if (!isWhatsAppReady()) {
    throw new Error(`${label} not ready (isConnected=${isConnected}, sock=${!!sock})`);
  }

  // ✅ ১. sender-key-memory রিসেট করুন (Waiting for this message সমস্যা কমাতে)
  if (sock && sock.authState && sock.authState.keys) {
    try {
      await sock.authState.keys.set({ 
        'sender-key-memory': { [jid]: null } 
      });
      console.log(`🔄 Sender-key-memory reset for ${jid}`);
    } catch (keyErr) {
      console.warn('⚠️ Failed to reset sender-key-memory:', keyErr.message);
    }
  }

  // ✅ ২. ৩ সেকেন্ড ডিলে (WhatsApp সার্ভারের সাথে সিঙ্ক হতে সময় দেওয়া)
  await new Promise(resolve => setTimeout(resolve, 3000));

  const promise = sock.sendMessage(jid, payload);
  const timeout = new Promise((_, reject) =>
    setTimeout(() => reject(new Error(`${label} sendMessage timeout after 15s`)), 15000)
  );
  return Promise.race([promise, timeout]);
}

function formatDateDDMMYYYY(dateStr) {
  if (!dateStr) return '';
  const parts = String(dateStr).split('-');
  if (parts.length === 3 && parts[0].length === 4) return `${parts[2]}-${parts[1]}-${parts[0]}`;
  return dateStr;
}

function formatDateShort(dateStr) {
  if (!dateStr) return '';
  const parts = String(dateStr).split('-');
  if (parts.length === 3 && parts[0].length === 4) return `${parts[2]}/${parts[1]}/${parts[0].slice(-2)}`;
  return dateStr;
}

async function saveInAppNotification(userId, notification, data = {}) {
  if (!userId) return null;
  try {
    const notificationsRef = db.collection('hospitals').doc(HOSPITAL_ID).collection('users').doc(userId).collection('notifications');
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const docRef = await notificationsRef.add({
      title: notification.title || 'Notification',
      body: notification.body || '',
      type: notification.type || 'general',
      data: data || {},
      isRead: false,
      createdAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
    });
    return docRef.id;
  } catch (error) {
    console.error('❌ saveInAppNotification error:', error.message);
    return null;
  }
}

async function sendToDevice(fcmToken, notification, data = {}) {
  if (!fcmToken) return { success: false, error: 'No token' };
  try {
    const appOrigin = (process.env.APP_PUBLIC_URL || 'https://doctors.alafiyahhospital.com').replace(/\/$/, '');
    const rawPath = data.url || '/dashboard';
    const fullHttpsUrl = rawPath.startsWith('https://')
      ? rawPath
      : `${appOrigin}${rawPath.startsWith('/') ? rawPath : `/${rawPath}`}`;
    const fullIconUrl = `${appOrigin}/pwa-192x192.png`;

    const message = {
      token: fcmToken,
      notification: { title: notification.title || HOSPITAL_NAME_EN, body: notification.body || '' },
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
        notification: { channelId: 'alafiyah_default', sound: 'default', priority: 'high', color: '#1c5fa8' },
      },
      apns: { payload: { aps: { sound: 'default', badge: 1 } } },
    };
    const response = await getMessaging().send(message);
    return { success: true, messageId: response };
  } catch (error) {
    console.error('❌ FCM send error:', error.message);
    const invalidToken =
      error.code === 'messaging/registration-token-not-registered' ||
      error.code === 'messaging/invalid-registration-token';
    return { success: false, error: error.message, invalidToken };
  }
}

// ==================================================
// 🔔 Send FCM Mobile/PWA Push to ALL Logged-in Admins on New Booking
// ==================================================
async function sendAdminNewBookingPush(data, appointmentId) {
  try {
    const staffRoles = ['admin', 'sub-admin', 'editor', 'moderator', 'super-admin', 'super_admin'];
    const adminsSnap = await db
      .collection('hospitals')
      .doc(HOSPITAL_ID)
      .collection('users')
      .where('role', 'in', staffRoles)
      .get();

    if (adminsSnap.empty) return;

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
              } catch { /* ignore cleanup error */ }
            }
            return res;
          })
        );
      });
    });

    if (tasks.length > 0) {
      const results = await Promise.allSettled(tasks);
      const sentCount = results.filter((r) => r.status === 'fulfilled' && r.value?.success).length;
      console.log(`🔔 [ADMIN-PUSH] Sent ${sentCount}/${tasks.length} push notifications for booking ${appointmentId}`);
    }
  } catch (err) {
    console.error('❌ [ADMIN-PUSH] Error:', err.message);
  }
}

async function sendSMS(phoneNumber, message) {
  try {
    const apiKey = process.env.AUTOMAS_API_KEY;
    const senderId = process.env.AUTOMAS_SENDER_ID || 'AL AFIYAH';
    const apiUrl = 'https://api.automas.com.bd/smsapiv4';
    if (!apiKey) return false;

    let number = phoneNumber.replace(/[^0-9]/g, '');
    if (number.startsWith('88')) number = number.substring(2);
    if (!number.startsWith('0')) number = '0' + number;

    const payload = {
      api_key: apiKey,
      senderid: senderId,
      type: message.length > 160 ? 'long' : 'text',
      scheduledDateTime: '',
      msg: message,
      contacts: number,
    };

    const response = await axios.post(apiUrl, payload, { headers: { 'Content-Type': 'application/json' }, timeout: 15000 });
    const resp = response.data;
    let resultsArray = null;
    if (resp && Array.isArray(resp.response) && resp.response.length > 0) resultsArray = resp.response;
    else if (Array.isArray(resp) && resp.length > 0) resultsArray = resp;

    if (resultsArray && resultsArray.length > 0 && resultsArray[0].status === 0) return true;
    return false;
  } catch (error) {
    console.error('❌ SMS API error:', error.message);
    return false;
  }
}

// ==================================================
// ✅ WhatsApp Connection Function (FULLY FIXED)
// ==================================================
async function connectToWhatsApp() {
  try {
    const { state, saveCreds } = await useMultiFileAuthState('auth_info_baileys');
    const { version } = await fetchLatestBaileysVersion();
    
    sock = makeWASocket({ 
      version, 
      auth: state, 
      logger: pino({ level: 'silent' }), 
      connectTimeoutMs: 60000, 
      keepAliveIntervalMs: 30000, // ✅ ৩০ সেকেন্ড (নেটওয়ার্ক স্টেবিলিটির জন্য)
      markOnlineOnConnect: false, // ✅ ফোনের অনলাইন স্ট্যাটাস নষ্ট না করার জন্য
      getMessage: async () => {
        // ✅ মেসেজ রিট্রাই হ্যান্ডেল করার জন্য
        return undefined;
      }
    });

    sock.ev.on('messages.upsert', () => { lastActivity = Date.now(); });

    sock.ev.on('creds.update', saveCreds);

    // ✅ ২৪ ঘণ্টা পর ৪২৮ এরর এড়াতে প্রেজেন্স আপডেট (হার্টবিট — আগের interval পরিষ্কার করে)
    if (presenceInterval) {
      clearInterval(presenceInterval);
      presenceInterval = null;
    }
    presenceInterval = setInterval(async () => {
      if (isWhatsAppReady()) {
        try {
          await sock.sendPresenceUpdate('unavailable');
          console.log('💓 Presence keep-alive sent');
        } catch (err) {
          console.warn('⚠️ Presence keep-alive failed:', err.message);
        }
      }
    }, 5 * 60 * 1000); // প্রতি ৫ মিনিটে

    sock.ev.on('connection.update', (update) => {
      const { connection, lastDisconnect, qr } = update;
      
      if (qr) {
        console.log('\n====================');
        console.log('📱 WhatsApp QR Scan করুন:');
        qrcode.generate(qr, { small: true });
        
        // ✅ QR কোডটি স্থানীয় ডিরেক্টরিতে সেভ করুন (qrcode প্যাকেজ থাকলে)
        try {
          const QRCode = require('qrcode');
          const qrPath = path.join(__dirname, 'qr.png');
          QRCode.toFile(qrPath, qr, (err) => {
            if (err) console.error('❌ QR Save Error:', err);
            else console.log('✅ QR Code saved to:', qrPath);
          });
        } catch (e) {
          console.warn('⚠️ Optional qrcode package not installed; using terminal QR only:', e.message);
        }
        
        console.log('\n====================\n');
      }
      
      if (connection === 'close') {
        isConnected = false;
        sessionStartTime = null;
        if (presenceInterval) {
          clearInterval(presenceInterval);
          presenceInterval = null;
        }
        
        const statusCode = lastDisconnect?.error?.output?.statusCode;
        const shouldReconnect = statusCode !== DisconnectReason.loggedOut;
        
        if (shouldReconnect) {
          reconnectAttempts++;
          if (reconnectAttempts <= MAX_RECONNECT_ATTEMPTS) {
            const delay = Math.min(3000 * reconnectAttempts, 15000);
            setTimeout(() => connectToWhatsApp(), delay);
          }
        }
      } else if (connection === 'open') {
        if (sock?.user) {
          isConnected = true;
          if (!sessionStartTime) {
            sessionStartTime = Date.now();
          }
          reconnectAttempts = 0;
          lastActivity = Date.now();
          console.log('\n✅ WhatsApp connected!');
          console.log(`   Logged in as: ${sock.user.id}`);
        }
      }
    });
  } catch (error) {
    console.error('❌ Connection error:', error.message);
    setTimeout(() => connectToWhatsApp(), 5000);
  }
}

// ==================================================
// 🆕 TRIGGER 1: Hospital WhatsApp Notification
// ==================================================
async function sendHospitalNotification(data, appointmentId) {
  if (!isWhatsAppReady()) {
    console.error('❌ [HOSPITAL-NOTIFY] ABORT — WhatsApp not ready!');
    lastMessageError = 'WhatsApp not ready at ' + new Date().toISOString();
    return;
  }

  const jid = `${NOTIFICATION_TARGET}@s.whatsapp.net`;
  const formattedDate = formatDateDDMMYYYY(data.bookingDate);
  const englishPatientName = data.nameEn || data.name || '';
  const englishDoctorName = data.doctorNameEn || data.doctorName || '';
  const sourceTag = data.source === 'chatbot' ? '🤖 (AI Chatbot)' : '';
  const bookingId = appointmentId || data.id || 'Unknown';

  const msg = `New Booking Alert ${sourceTag}

Patient: ${englishPatientName || '-'}
Mobile: ${data.mobile || '-'}
Serial: ${data.serialNo || '-'}
Doctor: ${englishDoctorName || '-'}
Date: ${formattedDate} (${data.bookingDay || '-'})
Time: ${data.doctorTime || 'As scheduled'}

Status: Pending
Booking ID: ${bookingId}`;

  try {
    console.log(`🔔 [HOSPITAL-NOTIFY] Sending message to ${jid} for booking ${bookingId}...`);
    await safeSendMessage(jid, { text: msg }, 'HOSPITAL-NOTIFY');
    console.log('✅ [HOSPITAL-NOTIFY] SUCCESS!');
    lastMessageSentAt = new Date().toISOString();
    lastMessageError = null;
  } catch (err) {
    console.error('❌ [HOSPITAL-NOTIFY] FAILED:', err.message);
    lastMessageError = `${err.message} at ${new Date().toISOString()}`;
    if (err.message.includes('timeout') || err.message.includes('closed') || err.message.includes('not ready')) {
      isConnected = false;
      try { sock?.end(undefined); } catch { /* ignore */ }
      setTimeout(() => connectToWhatsApp(), 3000);
    }
  }
}

// ==================================================
// 🆕 TRIGGER 2: Patient Notification
// ==================================================
async function sendPatientConfirmation(data) {
  const englishPatientName = data.nameEn || data.name || 'Patient';
  const englishDoctorName = data.doctorNameEn || data.doctorName || 'Doctor';
  const formattedDate = formatDateShort(data.bookingDate);
  const serial = data.serialNo || '';
  const arrivalTime = data.doctorTime || 'As scheduled';

  // ✅ unifiedMessage ভেরিয়েবলটি এখানে ডিফাইন করুন
  const unifiedMessage = `Assalamu Alaikum. Your appointment with ${englishDoctorName} at Al-Afiyah Hospital is confirmed.

Patient: ${englishPatientName}
Serial: ${serial}
Date: ${formattedDate}
Arrival Time: ${arrivalTime}

Please arrive on time. Contact: ${HOSPITAL_CONTACT}`;

  let formattedMobile = data.mobile || '';
  if (formattedMobile) {
    formattedMobile = formattedMobile.replace(/[^0-9]/g, '');
    if (formattedMobile.startsWith('0')) formattedMobile = '88' + formattedMobile.substring(1);
    else if (!formattedMobile.startsWith('88')) formattedMobile = '88' + formattedMobile;
  }

  // ✅ চেক করুন রোগীর নম্বরটি সার্ভারের নম্বর কিনা (নিজের নম্বরে মেসেজ বন্ধ করতে)
  const BOT_NUMBER = '8801898792301'; 
  if (formattedMobile === BOT_NUMBER) {
    console.log('⚠️ [PATIENT-WA] Skipped: Patient mobile is the same as Bot number');
    return; 
  }

  if (isWhatsAppReady() && formattedMobile) {
    try {
      const jid = formattedMobile + '@s.whatsapp.net';
      await safeSendMessage(jid, { text: unifiedMessage }, 'PATIENT-WA');
      console.log(`✅ [PATIENT-WA] Sent to patient: ${formattedMobile}`);
      lastMessageSentAt = new Date().toISOString();
    } catch (err) {
      console.error('❌ [PATIENT-WA] Failed:', err.message);
      lastMessageError = `${err.message} at ${new Date().toISOString()}`;
    }
  }

  if (formattedMobile) {
    const smsText = `Assalamu Alaikum. Your appointment with ${englishDoctorName} at Al-Afiyah Hospital is confirmed.
Patient: ${englishPatientName}
Serial: ${serial}
Date: ${formattedDate}
Time: ${arrivalTime}
Contact: ${HOSPITAL_CONTACT}`;
    await sendSMS(formattedMobile, smsText);
  }
}

// ==================================================
// 🤖 AI Chatbot Endpoint
// ==================================================
app.post('/api/chatbot', async (req, res) => {
  try {
    const { question } = req.body;
    if (!question) return res.status(400).json({ error: 'প্রশ্ন দিন' });
    const result = await getChatbotAnswer(question);
    res.json({ success: true, answer: result.text, doctors: result.doctors });
  } catch (error) {
    console.error('Chatbot Error:', error);
    res.status(500).json({ success: false, error: error.message || 'উত্তর তৈরি করতে সমস্যা হয়েছে' });
  }
});

// ==================================================
// 🧠 Chatbot Training Endpoint (Admin — Protected)
// ==================================================
app.post('/api/admin/train-chatbot', requireAdminAuth, async (req, res) => {
  try {
    const { question, answer } = req.body;
    if (!question || !answer) return res.status(400).json({ error: 'প্রশ্ন ও উত্তর দিন' });

    await db.collection('hospitals').doc(HOSPITAL_ID).collection('chatbot_knowledge').add({
      question: question.toLowerCase().trim(),
      answer: answer.trim(),
      createdBy: req.user?.uid || null,
      createdAt: new Date().toISOString()
    });

    clearChatbotCache();
    res.json({ success: true, message: 'সফলভাবে ট্রেইন করা হয়েছে!' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================================================
// 📝 Chatbot Appointment Booking Endpoint
// ==================================================
app.post('/api/book-appointment', async (req, res) => {
  try {
    const { doctorId, name, mobile, age, gender, bookingDate, source } = req.body;
    if (!doctorId || !name || !mobile) return res.status(400).json({ success: false, error: 'তথ্য অসম্পূর্ণ' });

    const deptSnapshot = await db.collection('hospitals').doc(HOSPITAL_ID).collection('departments').get();
    let selectedDoctor = null;
    for (const deptDoc of deptSnapshot.docs) {
      const deptData = deptDoc.data();
      const docItem = (deptData.doctors || []).find((d) => d.id === doctorId);
      if (docItem) { selectedDoctor = { ...docItem, deptName: deptData.name }; break; }
    }
    if (!selectedDoctor) return res.status(404).json({ success: false, error: 'ডাক্তার পাওয়া যায়নি' });

    const dateToBook = bookingDate || getBDTodayString();

    const existingApptSnap = await db.collection('hospitals').doc(HOSPITAL_ID).collection('appointments')
      .where('doctorId', '==', doctorId)
      .where('bookingDate', '==', dateToBook)
      .get();

    let isDuplicate = false;
    existingApptSnap.forEach(docSnap => {
      const data = docSnap.data();
      if (data.mobile === mobile && data.status !== 'cancelled') isDuplicate = true;
    });

    if (isDuplicate) {
      return res.status(400).json({ success: false, error: 'এই রোগী ইতিমধ্যে এই ডাক্তারের জন্য আজ বুকিং করেছেন।' });
    }

    // ✅ Atomic serial counter via Firestore Transaction (prevents duplicate serials)
    const counterKey = `${selectedDoctor.id}_${dateToBook}`;
    const counterRef = db.collection('hospitals').doc(HOSPITAL_ID).collection('counters').doc(counterKey);
    const serialNo = await db.runTransaction(async (tx) => {
      const counterSnap = await tx.get(counterRef);
      const nextSerial = counterSnap.exists ? (counterSnap.data().count || 0) + 1 : 1;
      if (counterSnap.exists) {
        tx.update(counterRef, { count: nextSerial, updatedAt: new Date().toISOString() });
      } else {
        tx.set(counterRef, { count: nextSerial, doctorId: selectedDoctor.id, date: dateToBook, updatedAt: new Date().toISOString() });
      }
      return nextSerial;
    });

    let patientId = null;
    try {
      const patientRef = db.collection('hospitals').doc('alafiyah_main').collection('patients');
      const patientSnap = await patientRef.where('mobile', '==', mobile).limit(1).get();
      
      if (!patientSnap.empty) {
        patientId = patientSnap.docs[0].id;
      } else {
        const newPatientRef = await patientRef.add({
          name: name, nameEn: name, mobile: mobile, age: age || '', gender: gender || 'পুরুষ',
          createdAt: new Date().toISOString(), visits: []
        });
        patientId = newPatientRef.id;
      }
    } catch (err) {
      console.warn('Patient save error:', err.message);
    }

    const appointmentData = {
      name, nameEn: name, mobile, age: age || '', gender: gender || 'পুরুষ',
      doctorId: selectedDoctor.id, doctorName: selectedDoctor.name, doctorDept: selectedDoctor.deptName,
      bookingDate: dateToBook, serialNo, status: 'pending', timestamp: new Date().toISOString(),
      source: source || 'chatbot', isNew: true, isRead: false, patientId: patientId,
    };

    const apptRef = await db.collection('hospitals').doc('alafiyah_main').collection('appointments').add(appointmentData);

    try {
      const adminsSnap = await db.collection('hospitals').doc('alafiyah_main').collection('users')
        .where('role', 'in', ['admin', 'sub-admin']).get();

      const notifPromises = [];
      adminsSnap.forEach((adminDoc) => {
        const notifRef = db.collection('hospitals').doc('alafiyah_main')
          .collection('users').doc(adminDoc.id).collection('notifications');
        
        notifPromises.push(notifRef.add({
          title: '🤖 নতুন চ্যাটবট বুকিং',
          body: `${name} (${mobile}) ডাক্তার ${selectedDoctor.name} এর জন্য বুকিং করেছেন।`,
          type: 'chatbot_booking',
          data: { appointmentId: apptRef.id, source: 'chatbot' },
          isRead: false,
          createdAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        }));
      });

      await Promise.all(notifPromises);
      console.log('✅ In-app notifications sent to admins.');
    } catch (notifErr) {
      console.error('❌ In-app notification error:', notifErr.message);
    }

    res.json({
      success: true,
      message: `সফলভাবে বুকিং হয়েছে। আপনার সিরিয়াল নম্বর: ${serialNo}`,
      appointmentId: apptRef.id,
      serialNo,
      source: appointmentData.source,
    });
  } catch (error) {
    console.error('Booking Error:', error);
    res.status(500).json({ success: false, error: 'বুকিং করতে সমস্যা হয়েছে' });
  }
});

// ==================================================
// 🧪 TEST ENDPOINT — Manual WhatsApp test (Admin Protected)
// ==================================================
app.post('/api/test-whatsapp', requireAdminAuth, async (req, res) => {
  const { to, text } = req.body;
  const targetJid = `${to || NOTIFICATION_TARGET}@s.whatsapp.net`;

  if (!isWhatsAppReady()) {
    return res.json({ success: false, reason: 'WhatsApp not ready' });
  }

  try {
    const result = await safeSendMessage(targetJid, { text: text || `🧪 Test message` }, 'TEST');
    res.json({ success: true, messageId: result?.key?.id });
  } catch (err) {
    res.json({ success: false, error: err.message });
  }
});

// ==================================================
// 📊 GA4 Analytics Endpoint (reuses singleton client)
// ==================================================
app.get('/api/analytics/ga4', verifyStaffIfProvided, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    if (!startDate || !endDate) return res.status(400).json({ success: false, error: 'Missing dates' });

    const client = getAnalyticsClient();

    const [overviewResponse] = await client.runReport({
      property: `properties/${GA4_PROPERTY_ID}`,
      dateRanges: [{ startDate, endDate }],
      metrics: [
        { name: 'activeUsers' }, { name: 'newUsers' }, { name: 'screenPageViews' }, { name: 'sessions' }, { name: 'averageSessionDuration' },
      ],
    });

    let overview = { activeUsers: 0, newUsers: 0, pageViews: 0, sessions: 0, avgSessionDuration: 0 };
    if (overviewResponse && overviewResponse.rows && overviewResponse.rows.length > 0) {
      const values = overviewResponse.rows[0].metricValues;
      overview = {
        activeUsers: parseInt(values[0]?.value || '0', 10),
        newUsers: parseInt(values[1]?.value || '0', 10),
        pageViews: parseInt(values[2]?.value || '0', 10),
        sessions: parseInt(values[3]?.value || '0', 10),
        avgSessionDuration: parseFloat(values[4]?.value || '0'),
      };
    }
    res.json({ success: true, data: overview });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================================================
// 📢 Queue Next API
// ==================================================
app.post('/api/queue/next', verifyStaffIfProvided, async (req, res) => {
  try {
    const { hospitalId, doctorId, date, nextSerial } = req.body;
    if (!hospitalId || !doctorId || !date) return res.status(400).json({ success: false, error: 'Missing fields' });

    const appointmentsRef = db.collection('hospitals').doc(hospitalId).collection('appointments');
    const snapshot = await appointmentsRef.where('doctorId', '==', doctorId).where('bookingDate', '==', date).where('serialNo', '==', nextSerial).limit(1).get();

    if (snapshot.empty) return res.json({ success: false, error: 'No appointment found' });

    const appointment = snapshot.docs[0].data();
    const userId = appointment.userId;
    if (!userId) return res.json({ success: false, error: 'No user account' });

    const userDoc = await db.collection('hospitals').doc(hospitalId).collection('users').doc(userId).get();
    if (!userDoc.exists) return res.json({ success: false, error: 'User not found' });

    const userData = userDoc.data();
    let fcmTokens = [];
    if (Array.isArray(userData.fcmTokens)) fcmTokens = userData.fcmTokens.map((t) => typeof t === 'string' ? t : t.token);
    else if (userData.fcmToken) fcmTokens = [userData.fcmToken];

    let fcmResult = { success: false, error: 'No FCM token' };
    if (fcmTokens.length > 0) {
      fcmResult = await sendToDevice(fcmTokens[0], { title: 'Your serial is next!', body: `Serial #${nextSerial}` }, { type: 'QUEUE_UPDATE', mySerial: String(nextSerial) });
    }

    await saveInAppNotification(userId, { title: 'Your serial is next!', body: `Serial #${nextSerial}`, type: 'queue_update' }, { serialNo: String(nextSerial) });
    res.json({ success: true, result: fcmResult });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================================================
// ✅ Confirm Appointment API
// ==================================================
app.post('/api/appointment/confirm-with-message', verifyStaffIfProvided, async (req, res) => {
  try {
    const { hospitalId, appointmentId, customSerial, customDoctorTime, customNote } = req.body;
    if (!hospitalId || !appointmentId) return res.status(400).json({ success: false, error: 'Missing IDs' });

    const apptRef = db.collection('hospitals').doc(hospitalId).collection('appointments').doc(appointmentId);
    const apptDoc = await apptRef.get();
    if (!apptDoc.exists) return res.status(404).json({ success: false, error: 'Not found' });

    const data = apptDoc.data();
    const updates = { status: 'confirmed', confirmedAt: new Date().toISOString(), confirmedBy: 'admin' };
    if (customSerial) updates.serialNo = customSerial;
    if (customDoctorTime) updates.doctorTime = customDoctorTime;
    if (customNote) updates.confirmNote = customNote;

    await apptRef.update(updates);

    const editedData = { ...data, serialNo: customSerial || data.serialNo, doctorTime: customDoctorTime || data.doctorTime };

    let notificationError = null;
    try {
      await sendPatientConfirmation(editedData, appointmentId);
    } catch (notifErr) {
      notificationError = notifErr.message;
    }

    res.json({ success: true, message: notificationError ? 'Confirmed but notification failed' : 'Confirmed and sent', notificationError });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================================================
// 📢 Promo Notification API
// ==================================================
app.post('/api/notification/send-promo', verifyStaffIfProvided, async (req, res) => {
  try {
    const { title, body } = req.body;
    if (!title || !body) return res.status(400).json({ success: false, error: 'Missing data' });

    const staffRoles = ['admin', 'sub-admin', 'editor', 'moderator', 'super-admin', 'super_admin'];
    const usersSnap = await db.collection('hospitals').doc(HOSPITAL_ID).collection('users').where('approved', '==', true).get();
    let count = 0;
    for (const userDoc of usersSnap.docs) {
      const u = userDoc.data();
      // ✅ অ্যাডমিন/স্টাফদের প্রোমোশনাল নোটিফিকেশন পাঠানো হবে না
      if (u.isActive === false || staffRoles.includes(u.role)) continue;
      await saveInAppNotification(userDoc.id, { title, body, type: 'promo' }, { isPromo: true });
      count++;
    }
    res.json({ success: true, sent: count });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================================================
// 🏠 Root API — Health check (PII sanitized)
// ==================================================
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    hospital: HOSPITAL_ID,
    whatsapp: isConnected ? 'connected' : 'disconnected',
    whatsappReady: isWhatsAppReady(),
    sessionAgeMinutes: sessionStartTime ? Math.floor((Date.now() - sessionStartTime) / 60000) : null,
    lastMessageSentAt,
    hasLastError: Boolean(lastMessageError),
    timestamp: new Date().toISOString(),
  });
});

// ==================================================
// 🔥 Firestore Listener (Restart-safe — no spam on reboot)
// ==================================================
const previousStatuses = new Map();
const processedBookings = new Set();
let isInitialAppointmentsSnapshot = true;

setInterval(() => {
  if (previousStatuses.size > 2000) {
    previousStatuses.clear();
  }
  if (processedBookings.size > 2000) {
    processedBookings.clear();
  }
}, 60 * 60 * 1000);

db.collection(`hospitals/${HOSPITAL_ID}/appointments`).onSnapshot(
  (snapshot) => {
    const changes = snapshot.docChanges();

    // ✅ প্রথম স্ন্যাপশটে শুধু স্টেট সিড করুন — পুরোনো pending বুকিংয়ে WhatsApp স্প্যাম হবে না
    if (isInitialAppointmentsSnapshot) {
      changes.forEach((change) => {
        const docId = change.doc.id;
        const data = change.doc.data();
        previousStatuses.set(docId, data.status);
        processedBookings.add(docId);
        if (data.status === 'confirmed') {
          processedBookings.add(`${docId}_confirmed`);
        }
      });
      isInitialAppointmentsSnapshot = false;
      console.log(`✅ [FIRESTORE] Initialized listener with ${changes.length} existing appointments (no replay spam).`);
      return;
    }

    changes.forEach(async (change) => {
      const docId = change.doc.id;
      const data = change.doc.data();
      const currentStatus = data.status;

      if (change.type === 'added') {
        previousStatuses.set(docId, currentStatus);
        if (data.status === 'pending' && !processedBookings.has(docId)) {
          processedBookings.add(docId);
          console.log(`🔔 [FIRESTORE] New booking detected: ${docId}`);

          // ✅ অ্যাডমিনদের মোবাইলে তাৎক্ষণিক Push Notification (WhatsApp অফ থাকলেও কাজ করবে)
          sendAdminNewBookingPush(data, docId).catch(() => {});

          setTimeout(async () => {
            if (isWhatsAppReady()) {
              await sendHospitalNotification(data, docId);
            }
          }, 3000);
        }
      }

      if (change.type === 'modified') {
        const prev = previousStatuses.get(docId);
        if (prev === 'pending' && currentStatus === 'confirmed' && data.confirmedBy !== 'admin') {
          if (!processedBookings.has(`${docId}_confirmed`)) {
            processedBookings.add(`${docId}_confirmed`);
            
            setTimeout(async () => {
              if (isWhatsAppReady()) {
                await sendPatientConfirmation(data, docId);
              }
            }, 3000);
          }
        }
        previousStatuses.set(docId, currentStatus);
      }
    });
  },
  (error) => console.error('❌ [FIRESTORE] listener error:', error.message)
);

// ==================================================
// ✅ Global Health Checker
// ==================================================
setInterval(() => {
  if (isConnected && (Date.now() - lastActivity) > 20 * 60 * 1000) {
    console.log('⚠️ Zombie socket detected. Reconnecting...');
    isConnected = false;
    try { sock?.end(undefined); } catch { /* ignore */ }
    connectToWhatsApp();
  }
}, 5 * 60 * 1000);

// ==================================================
// 🚀 Run Server
// ==================================================
app.listen(PORT, () => {
  console.log(`🚀 Backend running on port: ${PORT}`);
  console.log(`🏥 Hospital: ${HOSPITAL_ID}`);
  console.log(`📱 Notification target: ${NOTIFICATION_TARGET}`);
});

connectToWhatsApp();

process.on('SIGINT', () => {
  if (sock) try { sock.end(undefined); } catch { /* ignore */ }
  process.exit(0);
});