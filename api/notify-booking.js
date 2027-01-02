// api/notify-booking.js
// ==================================================
// 🔔 Trigger Admin Mobile Push on New Booking (Vercel Serverless)
// ==================================================
// ✅ POST /api/notify-booking
//    - Normal mode: { hospitalId, appointmentId } → verifies booking exists & pushes to admins
//    - Test mode (Staff Auth required): { testMode: true, token? } → sends test push to caller's device
// ==================================================
import crypto from 'crypto';
import { FieldValue } from 'firebase-admin/firestore';
import {
  DEFAULT_HOSPITAL_ID,
  ensureFirebaseAdmin,
  getGoogleAccessToken,
  sendAdminNewBookingPush,
  sendSMS,
  sendToDevice,
  verifyStaffRequest,
} from './_lib/adminHelper.js';

function normalizeBdMobileServer(raw = '') {
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  const en = String(raw || '').replace(/[০-৯]/g, (ch) => String(bn.indexOf(ch)));
  const digits = en.replace(/\D/g, '');
  if (digits.length === 13 && digits.startsWith('8801')) return digits.slice(2);
  if (digits.length === 10 && digits.startsWith('1')) return `0${digits}`;
  return digits;
}

function hashOtpCode(phone, otp) {
  const secret = process.env.AUTOMAS_API_KEY || process.env.FIREBASE_SERVICE_ACCOUNT || 'alafiyah_otp_salt_v1';
  return crypto.createHash('sha256').update(`${phone}:${otp}:${secret.slice(0, 32)}`).digest('hex');
}

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function hashPasswordScrypt(password, saltHex = '') {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 32).toString('hex');
  return { salt, hash: derived };
}

function verifyPasswordScrypt(password, salt, expectedHash) {
  if (!salt || !expectedHash) return false;
  const { hash } = hashPasswordScrypt(password, salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(expectedHash, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function formatDaysHoursBn(ms) {
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  const toBn = (n) => String(n).replace(/\d/g, (d) => bn[Number(d)]);
  const totalHours = Math.max(1, Math.ceil(ms / (60 * 60 * 1000)));
  const days = Math.floor(totalHours / 24);
  const hrs = totalHours % 24;
  if (days > 0 && hrs > 0) return `${toBn(days)} দিন ${toBn(hrs)} ঘণ্টা`;
  if (days > 0) return `${toBn(days)} দিন`;
  return `${toBn(hrs)} ঘণ্টা`;
}

function formatSecBn(sec) {
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  const toBn = (n) => String(n).replace(/\d/g, (d) => bn[Number(d)]);
  const s = Math.max(1, Math.ceil(sec));
  if (s >= 3600) {
    const hrs = Math.ceil(s / 3600);
    return `${toBn(hrs)} ঘণ্টা`;
  }
  if (s >= 60) {
    const mins = Math.ceil(s / 60);
    return `${toBn(mins)} মিনিট`;
  }
  return `${toBn(s)} সেকেন্ড`;
}

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || '';
  return String(Array.isArray(fwd) ? fwd[0] : fwd).split(',')[0].trim().slice(0, 64) || 'unknown';
}

async function logPasswordResetEvent(db, hospitalId, req, eventData = {}) {
  try {
    await db
      .collection('hospitals')
      .doc(hospitalId)
      .collection('passwordResetLogs')
      .add({
        ...eventData,
        ip: getClientIp(req),
        userAgent: String(req.headers['user-agent'] || '').slice(0, 180),
        createdAt: new Date().toISOString(),
      });
  } catch (err) {
    console.warn('⚠️ logPasswordResetEvent failed:', err?.message);
  }
}

async function checkAccountLockByIdentifier(db, hospitalId, { phone = '', email = '' } = {}) {
  const usersCol = db.collection('hospitals').doc(hospitalId).collection('users');
  if (phone) {
    const variants = [phone, `88${phone}`, `+88${phone}`, phone.slice(1)];
    const snap = await usersCol.where('mobile', 'in', variants).limit(5).get();
    for (const d of snap.docs) {
      const data = d.data() || {};
      if (data.isActive === false || data.accountLocked === true) {
        return { locked: true, uid: d.id, reason: data.lockedReason || '' };
      }
    }
    const direct = await usersCol.doc(`phone_${phone}`).get();
    if (direct.exists) {
      const data = direct.data() || {};
      if (data.isActive === false || data.accountLocked === true) {
        return { locked: true, uid: direct.id, reason: data.lockedReason || '' };
      }
    }
  }
  if (email) {
    const snap = await usersCol.where('email', '==', email.toLowerCase()).limit(5).get();
    for (const d of snap.docs) {
      const data = d.data() || {};
      if (data.isActive === false || data.accountLocked === true) {
        return { locked: true, uid: d.id, reason: data.lockedReason || '' };
      }
    }
  }
  return { locked: false };
}

async function verifyAuthenticatedPatient(req) {
  const authHeader = req.headers.authorization || req.headers.Authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return { ok: false, status: 401, error: 'রিভিউ দেওয়ার জন্য অনুগ্রহ করে প্রথমে লগইন করুন।' };
  }
  try {
    const { auth, db } = ensureFirebaseAdmin();
    const decoded = await auth.verifyIdToken(authHeader.slice(7).trim());
    return { ok: true, uid: decoded.uid, decoded, db, auth };
  } catch {
    return { ok: false, status: 401, error: 'লগইন সেশন মেয়াদোত্তীর্ণ হয়েছে। অনুগ্রহ করে আবার লগইন করুন।' };
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  try {
    if (typeof req.body === 'string') {
      try {
        req.body = JSON.parse(req.body);
      } catch {
        req.body = {};
      }
    }
    const { action, mobile, hospitalId = DEFAULT_HOSPITAL_ID, appointmentId, testMode, token } = req.body || {};

    // ==================================================
    // 🔐 1. SEND MOBILE OTP VIA AUTOMAS SMS (Anti-Abuse Rate Limit + Timer)
    // ==================================================
    if (action === 'otp_send') {
      const { purpose = 'register' } = req.body || {};
      const cleanPhone = normalizeBdMobileServer(mobile);
      if (!/^01[3-9]\d{8}$/.test(cleanPhone)) {
        return res.status(400).json({
          success: false,
          error: 'অনুগ্রহ করে সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 018XXXXXXXX)।',
        });
      }

      const { db } = ensureFirebaseAdmin();
      const now = Date.now();

      // Check if Admin has locked this account/mobile
      const lockCheck = await checkAccountLockByIdentifier(db, hospitalId, { phone: cleanPhone });
      if (lockCheck.locked) {
        await logPasswordResetEvent(db, hospitalId, req, {
          type: purpose === 'password_reset' ? 'mobile_otp_reset' : 'mobile_otp_send',
          identifier: cleanPhone,
          uid: lockCheck.uid || `phone_${cleanPhone}`,
          status: 'blocked_locked',
          reason: lockCheck.reason || 'অ্যাডমিন কর্তৃক অ্যাকাউন্ট লক করা',
        });
        return res.status(403).json({
          success: false,
          code: 'ACCOUNT_LOCKED',
          error: 'নিরাপত্তার কারণে অ্যাডমিন আপনার অ্যাকাউন্টটি লক করেছেন। সহায়তার জন্য হসপিটালে যোগাযোগ করুন।',
        });
      }

      // If purpose is password_reset, enforce 7-day cooldown BEFORE sending SMS!
      if (purpose === 'password_reset') {
        const credSnap = await db
          .collection('hospitals')
          .doc(hospitalId)
          .collection('mobileCredentials')
          .doc(cleanPhone)
          .get();
        if (credSnap.exists) {
          const credData = credSnap.data() || {};
          if (credData.passwordResetLockUntil && credData.passwordResetLockUntil > now) {
            const remMs = credData.passwordResetLockUntil - now;
            await logPasswordResetEvent(db, hospitalId, req, {
              type: 'mobile_otp_reset',
              identifier: cleanPhone,
              uid: credData.uid || `phone_${cleanPhone}`,
              status: 'blocked_7d_limit',
              reason: `৭ দিনের লক সক্রিয় (বাকি ${formatDaysHoursBn(remMs)})`,
            });
            return res.status(429).json({
              success: false,
              code: 'PASSWORD_RESET_7D_LOCK',
              retryAfterSec: Math.ceil(remMs / 1000),
              error: `একবার পাসওয়ার্ড সেট/রিসেট করার পর ৭ দিনের মধ্যে পুনরায় রিসেট করা যাবে না। আপনি আরও ${formatDaysHoursBn(remMs)} পর রিসেট করতে পারবেন।`,
            });
          }
        }
      }

      const otpRef = db
        .collection('hospitals')
        .doc(hospitalId)
        .collection('otpSessions')
        .doc(cleanPhone);

      const snap = await otpRef.get();
      const prev = snap.exists ? snap.data() : {};

      // Check active lockout timer first
      if (prev.lockedUntil && prev.lockedUntil > now) {
        const retryAfterSec = Math.ceil((prev.lockedUntil - now) / 1000);
        return res.status(429).json({
          success: false,
          code: 'OTP_LOCKED',
          retryAfterSec,
          error: `অনেকবার OTP রিকোয়েস্ট করায় নিরাপত্তার জন্য ${formatSecBn(retryAfterSec)} পর আবার চেষ্টা করুন।`,
        });
      }

      // Check 60-second resend cooldown
      if (prev.cooldownUntil && prev.cooldownUntil > now) {
        const retryAfterSec = Math.ceil((prev.cooldownUntil - now) / 1000);
        return res.status(429).json({
          success: false,
          code: 'OTP_COOLDOWN',
          retryAfterSec,
          error: `নতুন OTP পাঠাতে অনুগ্রহ করে ${formatSecBn(retryAfterSec)} অপেক্ষা করুন।`,
        });
      }

      // Rolling 15-minute window (max 3 OTPs -> 15 min lockout) & 24-hour window (max 6 OTPs -> 24h lockout)
      const FIFTEEN_MIN = 15 * 60 * 1000;
      const TWENTY_FOUR_HR = 24 * 60 * 60 * 1000;

      const w15Active = prev.window15Start && now - prev.window15Start < FIFTEEN_MIN;
      const w15Start = w15Active ? prev.window15Start : now;
      const w15Count = w15Active ? Number(prev.window15Count || 0) : 0;

      const w24Active = prev.window24Start && now - prev.window24Start < TWENTY_FOUR_HR;
      const w24Start = w24Active ? prev.window24Start : now;
      const w24Count = w24Active ? Number(prev.window24Count || 0) : 0;

      if (w24Count >= 6) {
        const lockedUntil = w24Start + TWENTY_FOUR_HR;
        const retryAfterSec = Math.max(60, Math.ceil((lockedUntil - now) / 1000));
        await otpRef.set({ lockedUntil }, { merge: true });
        return res.status(429).json({
          success: false,
          code: 'OTP_DAILY_LIMIT',
          retryAfterSec,
          error: `আজকের সর্বোচ্চ OTP সীমা পূর্ণ হয়েছে। অনুগ্রহ করে ${formatSecBn(retryAfterSec)} পর আবার চেষ্টা করুন।`,
        });
      }

      if (w15Count >= 3) {
        const lockedUntil = now + FIFTEEN_MIN;
        const retryAfterSec = Math.ceil(FIFTEEN_MIN / 1000);
        await otpRef.set({ lockedUntil }, { merge: true });
        return res.status(429).json({
          success: false,
          code: 'OTP_LOCKED',
          retryAfterSec,
          error: `একাধিকবার OTP রিকোয়েস্ট করায় নিরাপত্তার জন্য ১৫ মিনিটের টাইমার চালু হয়েছে। অনুগ্রহ করে ১৫ মিনিট পর আবার চেষ্টা করুন।`,
        });
      }

      const otpCode = String(crypto.randomInt(100000, 1000000));
      const otpHash = hashOtpCode(cleanPhone, otpCode);
      const cooldownSec = 60;
      const expiresInSec = 300;

      const smsText = `Al-Afiyah Hospital login OTP: ${otpCode}. Valid for 5 minutes. Do not share this code with anyone.`;
      const smsRes = await sendSMS(cleanPhone, smsText);
      if (!smsRes.sent) {
        return res.status(502).json({
          success: false,
          error: 'SMS পাঠাতে সমস্যা হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন অথবা Google দিয়ে লগইন করুন।',
          detail: smsRes.reason || 'SMS gateway error',
        });
      }

      await otpRef.set(
        {
          mobile: cleanPhone,
          otpHash,
          expiresAt: now + expiresInSec * 1000,
          cooldownUntil: now + cooldownSec * 1000,
          lockedUntil: 0,
          verifyAttempts: 0,
          window15Start: w15Start,
          window15Count: w15Count + 1,
          window24Start: w24Start,
          window24Count: w24Count + 1,
          lastSentAt: new Date(now).toISOString(),
        },
        { merge: true }
      );

      if (purpose === 'password_reset') {
        await logPasswordResetEvent(db, hospitalId, req, {
          type: 'mobile_otp_reset',
          identifier: cleanPhone,
          uid: `phone_${cleanPhone}`,
          status: 'otp_sent',
          reason: 'পাসওয়ার্ড রিসেট OTP পাঠানো হয়েছে',
        });
      }

      return res.status(200).json({
        success: true,
        cooldownSec,
        expiresInSec,
        remainingInWindow: Math.max(0, 3 - (w15Count + 1)),
        maskedMobile: `${cleanPhone.slice(0, 3)}****${cleanPhone.slice(-4)}`,
        message: 'আপনার মোবাইলে ৬ ডিজিটের OTP কোড পাঠানো হয়েছে।',
      });
    }

    // ==================================================
    // ✅ 2. VERIFY MOBILE OTP & ISSUE FIREBASE CUSTOM TOKEN
    // ==================================================
    if (action === 'otp_verify') {
      const { otp, name = '', newPassword = '', purpose = 'register' } = req.body || {};
      const cleanPhone = normalizeBdMobileServer(mobile);
      const cleanOtp = String(otp || '').replace(/[০-৯]/g, (ch) => String('০১২৩৪৫৬৭৮৯'.indexOf(ch))).replace(/\D/g, '');
      const cleanPassword = String(newPassword || '');

      if (!/^01[3-9]\d{8}$/.test(cleanPhone)) {
        return res.status(400).json({ success: false, error: 'সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন।' });
      }
      if (!/^\d{6}$/.test(cleanOtp)) {
        return res.status(400).json({ success: false, error: 'অনুগ্রহ করে ৬ ডিজিটের সঠিক OTP কোড লিখুন।' });
      }
      if (cleanPassword.length < 6) {
        return res.status(400).json({ success: false, error: 'অনুগ্রহ করে কমপক্ষে ৬ অক্ষরের নতুন পাসওয়ার্ড দিন।' });
      }

      const { db, auth } = ensureFirebaseAdmin();
      const credRef = db
        .collection('hospitals')
        .doc(hospitalId)
        .collection('mobileCredentials')
        .doc(cleanPhone);
      const existingCredSnap = await credRef.get();
      const existingCred = existingCredSnap.exists ? existingCredSnap.data() : null;
      const nowCheck = Date.now();

      if (purpose === 'password_reset' && existingCred?.passwordResetLockUntil && existingCred.passwordResetLockUntil > nowCheck) {
        const remMs = existingCred.passwordResetLockUntil - nowCheck;
        return res.status(429).json({
          success: false,
          code: 'PASSWORD_RESET_7D_LOCK',
          error: `একবার পাসওয়ার্ড সেট/রিসেট করার পর ৭ দিনের মধ্যে পুনরায় রিসেট করা যাবে না। আপনি আরও ${formatDaysHoursBn(remMs)} পর রিসেট করতে পারবেন।`,
        });
      }

      const otpRef = db
        .collection('hospitals')
        .doc(hospitalId)
        .collection('otpSessions')
        .doc(cleanPhone);

      const snap = await otpRef.get();
      if (!snap.exists) {
        return res.status(400).json({ success: false, error: 'কোনো সক্রিয় OTP পাওয়া যায়নি। নতুন OTP পাঠান।' });
      }

      const data = snap.data();
      const now = Date.now();
      if (!data.otpHash || !data.expiresAt || data.expiresAt < now) {
        return res.status(400).json({ success: false, error: 'OTP কোডের মেয়াদ শেষ হয়ে গেছে। নতুন OTP পাঠান।' });
      }

      const attempts = Number(data.verifyAttempts || 0);
      if (attempts >= 5) {
        return res.status(429).json({
          success: false,
          error: 'অনেকবার ভুল OTP দেওয়া হয়েছে। অনুগ্রহ করে নতুন OTP রিকোয়েস্ট করুন।',
        });
      }

      const expectedBuf = Buffer.from(String(data.otpHash), 'hex');
      const actualBuf = Buffer.from(hashOtpCode(cleanPhone, cleanOtp), 'hex');
      const isMatch =
        expectedBuf.length === actualBuf.length &&
        crypto.timingSafeEqual(expectedBuf, actualBuf);

      if (!isMatch) {
        const nextAttempts = attempts + 1;
        await otpRef.set({ verifyAttempts: nextAttempts }, { merge: true });
        return res.status(400).json({
          success: false,
          error: `OTP কোডটি সঠিক নয় (বাকি চেষ্টা: ${Math.max(0, 5 - nextAttempts)} বার)।`,
        });
      }

      // OTP verified -> invalidate OTP hash immediately (preserve rate-limit windows)
      await otpRef.set({ otpHash: '', expiresAt: 0, verifyAttempts: 0, lastVerifiedAt: new Date(now).toISOString() }, { merge: true });

      const cleanName = String(name || '').trim().slice(0, 80);
      const usersCol = db.collection('hospitals').doc(hospitalId).collection('users');

      // 🔍 Check if an existing Gmail/Email/Staff account already has this mobile number!
      const mobileVariants = [
        cleanPhone,
        `88${cleanPhone}`,
        `+88${cleanPhone}`,
        cleanPhone.slice(1),
      ];
      let matchedExistingDoc = null;
      try {
        const matchSnap = await usersCol.where('mobile', 'in', mobileVariants).limit(10).get();
        if (!matchSnap.empty) {
          const roleRank = { super_admin: 6, 'super-admin': 6, admin: 5, 'sub-admin': 4, doctor: 4, moderator: 3, editor: 3, receptionist: 3, patient: 2, viewer: 1 };
          const candidates = matchSnap.docs
            .map((d) => ({ id: d.id, data: d.data() }))
            .filter((c) => c.data.isActive !== false)
            .sort((a, b) => {
              const rDiff = (roleRank[b.data.role] || 0) - (roleRank[a.data.role] || 0);
              if (rDiff !== 0) return rDiff;
              const emailDiff = (b.data.email ? 1 : 0) - (a.data.email ? 1 : 0);
              if (emailDiff !== 0) return emailDiff;
              return (b.data.approved ? 1 : 0) - (a.data.approved ? 1 : 0);
            });
          matchedExistingDoc = candidates[0] || null;
        }
      } catch {
        // fallback to deterministic phone UID
      }

      const uid = matchedExistingDoc?.id || `phone_${cleanPhone}`;
      const existingUser = matchedExistingDoc?.data || null;

      // Ensure Firebase Auth user exists for this UID
      let authUser = null;
      try {
        authUser = await auth.getUser(uid);
        if (cleanName && !authUser.displayName) {
          await auth.updateUser(uid, { displayName: cleanName });
        }
      } catch {
        authUser = await auth.createUser({
          uid,
          displayName: cleanName || existingUser?.name || `রোগী (${cleanPhone.slice(-4)})`,
        });
      }

      // Ensure Firestore user document exists & preserves 100% of role/permissions/email
      const userRef = usersCol.doc(uid);
      const userSnap = matchedExistingDoc ? null : await userRef.get();
      const baseUser = existingUser || (userSnap?.exists ? userSnap.data() : null);
      const finalName = cleanName || baseUser?.name || authUser?.displayName || `রোগী (${cleanPhone.slice(-4)})`;
      const nowIso = new Date(now).toISOString();

      // Store salted scrypt password hash + 7-day password reset lock
      const { salt, hash } = hashPasswordScrypt(cleanPassword);
      await credRef.set(
        {
          mobile: cleanPhone,
          uid,
          passwordSalt: salt,
          passwordHash: hash,
          passwordSetAt: nowIso,
          passwordResetLockUntil: now + SEVEN_DAYS_MS,
          updatedAt: nowIso,
        },
        { merge: true }
      );

      // Preserve existing admin/staff roles ONLY; all normal users get 'patient' role
      const resolvedRole = baseUser?.role && baseUser.role !== 'viewer' ? baseUser.role : 'patient';

      await userRef.set(
        {
          uid,
          mobile: cleanPhone,
          name: finalName,
          role: resolvedRole,
          approved: resolvedRole === 'patient' ? true : (baseUser?.approved ?? false),
          isActive: baseUser?.isActive !== false,
          authProvider: baseUser?.authProvider || 'phone_otp',
          hospitalId,
          phoneVerified: true,
          hasPassword: true,
          lastLoginAt: nowIso,
          ...(baseUser ? {} : { createdAt: nowIso }),
        },
        { merge: true }
      );

      await logPasswordResetEvent(db, hospitalId, req, {
        type: purpose === 'password_reset' ? 'mobile_otp_reset' : 'mobile_password_set',
        identifier: cleanPhone,
        uid,
        userName: finalName,
        status: 'completed',
        reason: purpose === 'password_reset' ? 'OTP যাচাই করে নতুন পাসওয়ার্ড রিসেট সম্পন্ন' : 'নতুন মোবাইল পাসওয়ার্ড সেট সম্পন্ন',
      });

      const customToken = await auth.createCustomToken(uid, {
        mobile: cleanPhone,
        authProvider: baseUser?.email ? 'google_and_phone' : 'phone_otp',
      });

      return res.status(200).json({
        success: true,
        customToken,
        uid,
        mobile: cleanPhone,
        email: baseUser?.email || authUser?.email || '',
        role: resolvedRole,
        syncedWithExisting: Boolean(matchedExistingDoc && matchedExistingDoc.id !== `phone_${cleanPhone}`),
        name: finalName,
      });
    }

    // ==================================================
    // 🔑 2a. MOBILE + PASSWORD LOGIN (0 SMS Cost, Instant Login)
    // ==================================================
    if (action === 'mobile_password_login') {
      const { password = '' } = req.body || {};
      const cleanPhone = normalizeBdMobileServer(mobile);
      if (!/^01[3-9]\d{8}$/.test(cleanPhone)) {
        return res.status(400).json({ success: false, error: 'সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন।' });
      }
      if (!password || String(password).length < 6) {
        return res.status(400).json({ success: false, error: 'অনুগ্রহ করে আপনার পাসওয়ার্ড লিখুন (কমপক্ষে ৬ অক্ষর)।' });
      }

      const { db, auth } = ensureFirebaseAdmin();
      const credRef = db
        .collection('hospitals')
        .doc(hospitalId)
        .collection('mobileCredentials')
        .doc(cleanPhone);
      const credSnap = await credRef.get();

      if (!credSnap.exists || !credSnap.data()?.passwordHash) {
        return res.status(404).json({
          success: false,
          code: 'NO_PASSWORD_SET',
          error: 'এই মোবাইল নম্বরে এখনো কোনো পাসওয়ার্ড সেট করা নেই। অনুগ্রহ করে "নতুন অ্যাকাউন্ট / পাসওয়ার্ড সেট করুন" অপশন দিয়ে OTP যাচাই করে নতুন পাসওয়ার্ড দিন।',
        });
      }

      const credData = credSnap.data();
      const valid = verifyPasswordScrypt(password, credData.passwordSalt, credData.passwordHash);
      if (!valid) {
        return res.status(401).json({
          success: false,
          error: 'পাসওয়ার্ড সঠিক নয়। ভুলে গেলে নিচে "পাসওয়ার্ড ভুলে গেছেন?" থেকে OTP দিয়ে রিসেট করুন।',
        });
      }

      const uid = credData.uid || `phone_${cleanPhone}`;
      const userRef = db.collection('hospitals').doc(hospitalId).collection('users').doc(uid);
      const uSnap = await userRef.get();
      const uData = uSnap.exists ? uSnap.data() : {};

      if (uData.isActive === false || uData.accountLocked === true) {
        return res.status(403).json({
          success: false,
          code: 'ACCOUNT_LOCKED',
          error: 'নিরাপত্তার কারণে অ্যাডমিন আপনার অ্যাকাউন্টটি লক করেছেন। সহায়তার জন্য হসপিটালে যোগাযোগ করুন।',
        });
      }

      const nowIso = new Date().toISOString();
      const resolvedRole = uData.role && uData.role !== 'viewer' ? uData.role : 'patient';
      await userRef.set(
        {
          uid,
          mobile: cleanPhone,
          role: resolvedRole,
          approved: resolvedRole === 'patient' ? true : (uData.approved ?? false),
          lastLoginAt: nowIso,
        },
        { merge: true }
      );

      await logPasswordResetEvent(db, hospitalId, req, {
        type: purpose === 'password_reset' ? 'mobile_otp_reset' : 'mobile_password_set',
        identifier: cleanPhone,
        uid,
        userName: finalName,
        status: 'completed',
        reason: purpose === 'password_reset' ? 'OTP যাচাই করে নতুন পাসওয়ার্ড রিসেট সম্পন্ন' : 'নতুন মোবাইল পাসওয়ার্ড সেট সম্পন্ন',
      });

      const customToken = await auth.createCustomToken(uid, {
        mobile: cleanPhone,
        authProvider: uData.email ? 'google_and_phone' : 'phone_otp',
      });

      return res.status(200).json({
        success: true,
        customToken,
        uid,
        mobile: cleanPhone,
        email: uData.email || '',
        role: resolvedRole,
        name: uData.name || `রোগী (${cleanPhone.slice(-4)})`,
      });
    }

    // ==================================================
    // 📧 2c. EMAIL PASSWORD RESET 7-DAY COOLDOWN CHECK
    // ==================================================
    if (action === 'email_reset_check') {
      const { email = '' } = req.body || {};
      const cleanEmail = String(email || '').trim().toLowerCase();
      if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return res.status(400).json({ success: false, error: 'অনুগ্রহ করে সঠিক ইমেইল ঠিকানা লিখুন।' });
      }

      const { db } = ensureFirebaseAdmin();

      // Check if Admin has locked this email account
      const emailLockCheck = await checkAccountLockByIdentifier(db, hospitalId, { email: cleanEmail });
      if (emailLockCheck.locked) {
        await logPasswordResetEvent(db, hospitalId, req, {
          type: 'email_reset',
          identifier: cleanEmail,
          uid: emailLockCheck.uid || '',
          status: 'blocked_locked',
          reason: emailLockCheck.reason || 'অ্যাডমিন কর্তৃক অ্যাকাউন্ট লক করা',
        });
        return res.status(403).json({
          success: false,
          code: 'ACCOUNT_LOCKED',
          error: 'নিরাপত্তার কারণে অ্যাডমিন আপনার অ্যাকাউন্টটি লক করেছেন। সহায়তার জন্য হসপিটালে যোগাযোগ করুন।',
        });
      }

      const emailKey = crypto.createHash('sha256').update(cleanEmail).digest('hex').slice(0, 32);
      const lockRef = db
        .collection('hospitals')
        .doc(hospitalId)
        .collection('emailResetLocks')
        .doc(emailKey);

      const now = Date.now();
      const snap = await lockRef.get();
      if (snap.exists) {
        const d = snap.data() || {};
        if (d.lockedUntil && d.lockedUntil > now) {
          const remMs = d.lockedUntil - now;
          await logPasswordResetEvent(db, hospitalId, req, {
            type: 'email_reset',
            identifier: cleanEmail,
            status: 'blocked_7d_limit',
            reason: `৭ দিনের লক সক্রিয় (বাকি ${formatDaysHoursBn(remMs)})`,
          });
          return res.status(429).json({
            success: false,
            code: 'PASSWORD_RESET_7D_LOCK',
            error: `একবার পাসওয়ার্ড রিসেট করার পর ৭ দিনের মধ্যে পুনরায় রিসেট করা যাবে না। আপনি আরও ${formatDaysHoursBn(remMs)} পর রিসেট করতে পারবেন।`,
          });
        }
      }

      await lockRef.set(
        {
          emailHash: emailKey,
          lastResetAt: new Date(now).toISOString(),
          lockedUntil: now + SEVEN_DAYS_MS,
        },
        { merge: true }
      );

      // Lookup matching user for audit log
      let matchedEmailUid = '';
      let matchedEmailName = '';
      try {
        const uSnap = await db.collection('hospitals').doc(hospitalId).collection('users').where('email', '==', cleanEmail).limit(1).get();
        if (!uSnap.empty) {
          matchedEmailUid = uSnap.docs[0].id;
          matchedEmailName = uSnap.docs[0].data()?.name || '';
        }
      } catch {
        // ignore
      }

      await logPasswordResetEvent(db, hospitalId, req, {
        type: 'email_reset',
        identifier: cleanEmail,
        uid: matchedEmailUid,
        userName: matchedEmailName,
        status: 'completed',
        reason: 'ইমেইল পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে',
      });

      return res.status(200).json({
        success: true,
        message: 'ইমেইল পাসওয়ার্ড রিসেট অনুমোদিত হয়েছে।',
      });
    }

    // ==================================================
    // 🛡️ 2d. ADMIN SECURITY: LIST PASSWORD RESET LOGS
    // ==================================================
    if (action === 'admin_password_reset_logs') {
      const staff = await verifyStaffRequest(req, { hospitalId });
      if (!staff.ok) {
        return res.status(staff.status).json({ success: false, error: staff.error });
      }
      const { db } = ensureFirebaseAdmin();
      const hRef = db.collection('hospitals').doc(hospitalId);
      const [logsSnap, usersSnap] = await Promise.all([
        hRef.collection('passwordResetLogs').limit(150).get(),
        hRef.collection('users').limit(300).get(),
      ]);

      const usersByUid = new Map();
      const usersByMobile = new Map();
      const usersByEmail = new Map();
      usersSnap.docs.forEach((d) => {
        const u = { id: d.id, ...d.data() };
        usersByUid.set(d.id, u);
        if (u.mobile) usersByMobile.set(normalizeBdMobileServer(u.mobile), u);
        if (u.email) usersByEmail.set(String(u.email).toLowerCase(), u);
      });

      const viewerIsSuper =
        staff.user?.role === 'super-admin' || staff.user?.role === 'super_admin';

      const logs = logsSnap.docs
        .map((d) => {
          const item = { id: d.id, ...d.data() };
          const idStr = String(item.identifier || '').trim();
          const matchedUser =
            (item.uid && usersByUid.get(item.uid)) ||
            usersByMobile.get(normalizeBdMobileServer(idStr)) ||
            usersByEmail.get(idStr.toLowerCase()) ||
            null;
          return {
            ...item,
            resolvedUid: matchedUser?.id || item.uid || '',
            resolvedName: matchedUser?.name || item.userName || 'অজানা ইউজার',
            resolvedRole: matchedUser?.role || 'patient',
            isLocked: Boolean(matchedUser && (matchedUser.isActive === false || matchedUser.accountLocked === true)),
            lockedReason: matchedUser?.lockedReason || '',
          };
        })
        // 🕵️ Hide super-admin password reset logs from non-super-admins
        .filter(
          (l) =>
            viewerIsSuper ||
            (l.resolvedRole !== 'super-admin' && l.resolvedRole !== 'super_admin')
        )
        .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

      return res.status(200).json({ success: true, logs });
    }

    // ==================================================
    // 🔒 2e. ADMIN SECURITY: LOCK / UNLOCK USER ACCOUNT (Revokes Sessions Immediately)
    // ==================================================
    if (action === 'admin_toggle_account_lock') {
      const staff = await verifyStaffRequest(req, { hospitalId });
      if (!staff.ok) {
        return res.status(staff.status).json({ success: false, error: staff.error });
      }
      const { targetUid = '', identifier = '', lock = true, reason = '' } = req.body || {};
      const { db, auth } = ensureFirebaseAdmin();
      const usersCol = db.collection('hospitals').doc(hospitalId).collection('users');

      let resolvedUid = String(targetUid || '').trim();
      const cleanId = String(identifier || '').trim();
      const cleanPhone = normalizeBdMobileServer(cleanId);
      const isPhone = /^01[3-9]\d{8}$/.test(cleanPhone);
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanId);

      if (!resolvedUid && isPhone) {
        const snap = await usersCol.where('mobile', 'in', [cleanPhone, `88${cleanPhone}`, `+88${cleanPhone}`]).limit(1).get();
        resolvedUid = snap.empty ? `phone_${cleanPhone}` : snap.docs[0].id;
      } else if (!resolvedUid && isEmail) {
        const snap = await usersCol.where('email', '==', cleanId.toLowerCase()).limit(1).get();
        resolvedUid = snap.empty ? `email_${crypto.createHash('sha256').update(cleanId.toLowerCase()).digest('hex').slice(0, 16)}` : snap.docs[0].id;
      }

      if (!resolvedUid) {
        return res.status(400).json({ success: false, error: 'টার্গেট ইউজার শনাক্ত করা যায়নি।' });
      }

      // Prevent admin from accidentally locking themselves or locking a hidden Super Admin
      if (lock && resolvedUid === staff.user.uid) {
        return res.status(400).json({ success: false, error: 'আপনি নিজের অ্যাডমিন অ্যাকাউন্ট লক করতে পারবেন না।' });
      }
      const targetDocSnap = await usersCol.doc(resolvedUid).get().catch(() => null);
      const targetRole = targetDocSnap?.exists ? targetDocSnap.data()?.role : '';
      const callerIsSuper =
        staff.user?.role === 'super-admin' || staff.user?.role === 'super_admin';
      if (!callerIsSuper && (targetRole === 'super-admin' || targetRole === 'super_admin')) {
        return res.status(403).json({ success: false, error: 'এই অ্যাকাউন্ট পরিবর্তন করার অনুমতি নেই।' });
      }

      const nowIso = new Date().toISOString();
      await usersCol.doc(resolvedUid).set(
        {
          uid: resolvedUid,
          ...(isPhone ? { mobile: cleanPhone } : {}),
          ...(isEmail ? { email: cleanId.toLowerCase() } : {}),
          isActive: !lock,
          accountLocked: Boolean(lock),
          lockedReason: lock ? String(reason || 'সন্দেহজনক কার্যকলাপ / অ্যাডমিন লক').slice(0, 180) : '',
          lockedAt: lock ? nowIso : '',
          lockedBy: lock ? staff.user.uid : '',
          lockedByName: lock ? (staff.user.name || staff.user.email || 'Admin') : '',
          updatedAt: nowIso,
        },
        { merge: true }
      );

      // Immediately disable/enable Firebase Auth user & revoke active tokens
      try {
        await auth.updateUser(resolvedUid, { disabled: Boolean(lock) });
        if (lock) {
          await auth.revokeRefreshTokens(resolvedUid);
        }
      } catch {
        // user may not exist in Firebase Auth yet (e.g., pre-locked phone/email)
      }

      return res.status(200).json({
        success: true,
        uid: resolvedUid,
        locked: Boolean(lock),
        message: lock ? 'অ্যাকাউন্টটি সফলভাবে লক করা হয়েছে এবং সেশন বিচ্ছিন্ন করা হয়েছে।' : 'অ্যাকাউন্টটি সফলভাবে আনলক করা হয়েছে।',
      });
    }

    // ==================================================
    // 🔄 2b. SYNC / MERGE MOBILE OTP ACCOUNT WITH GMAIL (Restore Data, Bookings, Reviews & Role/Permissions)
    // ==================================================
    if (action === 'sync_mobile_gmail') {
      const check = await verifyAuthenticatedPatient(req);
      if (!check.ok) {
        return res.status(check.status).json({ success: false, error: check.error });
      }

      const { db, uid, decoded } = check;
      const { linkedMobile = '', linkedEmail = '', previousUid = '' } = req.body || {};
      const cleanPhone = normalizeBdMobileServer(linkedMobile || decoded.mobile || '');
      const cleanEmail = String(linkedEmail || decoded.email || '').trim().toLowerCase();

      const hRef = db.collection('hospitals').doc(hospitalId);
      const usersCol = hRef.collection('users');
      const activeUserRef = usersCol.doc(uid);
      const activeSnap = await activeUserRef.get();
      const activeData = activeSnap.exists ? activeSnap.data() : {};

      // Collect all candidate legacy/secondary user docs matching mobile, email, or previousUid
      const docsToMerge = [];
      if (previousUid && previousUid !== uid) {
        const prevSnap = await usersCol.doc(previousUid).get();
        if (prevSnap.exists) docsToMerge.push({ id: prevSnap.id, data: prevSnap.data() });
      }
      if (/^01[3-9]\d{8}$/.test(cleanPhone)) {
        const phoneDocId = `phone_${cleanPhone}`;
        if (phoneDocId !== uid && !docsToMerge.some((d) => d.id === phoneDocId)) {
          const pSnap = await usersCol.doc(phoneDocId).get();
          if (pSnap.exists) docsToMerge.push({ id: pSnap.id, data: pSnap.data() });
        }
        const mVariants = [cleanPhone, `88${cleanPhone}`, `+88${cleanPhone}`, cleanPhone.slice(1)];
        const byMob = await usersCol.where('mobile', 'in', mVariants).limit(10).get();
        byMob.docs.forEach((d) => {
          if (d.id !== uid && !docsToMerge.some((x) => x.id === d.id)) {
            docsToMerge.push({ id: d.id, data: d.data() });
          }
        });
      }
      if (cleanEmail) {
        const byEmail = await usersCol.where('email', '==', cleanEmail).limit(5).get();
        byEmail.docs.forEach((d) => {
          if (d.id !== uid && !docsToMerge.some((x) => x.id === d.id)) {
            docsToMerge.push({ id: d.id, data: d.data() });
          }
        });
      }

      // Preserve highest role, approval & permissions across active + matched accounts
      const roleRank = { super_admin: 6, 'super-admin': 6, admin: 5, 'sub-admin': 4, doctor: 4, moderator: 3, editor: 3, receptionist: 3, patient: 2, viewer: 1 };
      let bestRole = activeData.role || 'patient';
      let bestApproved = Boolean(activeData.approved);
      let bestPermissionOverrides = activeData.permissionOverrides || null;
      let bestDoctorId = activeData.doctorId || '';
      let bestDesignation = activeData.designation || '';
      let bestName = activeData.name || decoded.name || '';
      let bestPhoto = activeData.photoURL || decoded.picture || '';
      const finalMobile = cleanPhone || normalizeBdMobileServer(activeData.mobile || '');

      for (const item of docsToMerge) {
        const d = item.data || {};
        if ((roleRank[d.role] || 0) > (roleRank[bestRole] || 0)) {
          bestRole = d.role;
          if (d.permissionOverrides) bestPermissionOverrides = d.permissionOverrides;
          if (d.doctorId) bestDoctorId = d.doctorId;
          if (d.designation) bestDesignation = d.designation;
        }
        if (d.approved === true) bestApproved = true;
        if (!bestName && d.name) bestName = d.name;
        if (!bestPhoto && d.photoURL) bestPhoto = d.photoURL;
      }

      const nowIso = new Date().toISOString();
      const mergedProfile = {
        uid,
        name: bestName || 'ব্যবহারকারী',
        role: bestRole,
        approved: bestApproved,
        isActive: activeData.isActive !== false,
        hospitalId,
        ...(cleanEmail ? { email: cleanEmail } : activeData.email ? { email: activeData.email } : {}),
        ...(finalMobile ? { mobile: finalMobile, phoneVerified: true } : {}),
        ...(bestPhoto ? { photoURL: bestPhoto } : {}),
        ...(bestPermissionOverrides ? { permissionOverrides: bestPermissionOverrides } : {}),
        ...(bestDoctorId ? { doctorId: bestDoctorId } : {}),
        ...(bestDesignation ? { designation: bestDesignation } : {}),
        authProvider: cleanEmail && finalMobile ? 'google_and_phone' : activeData.authProvider || 'google',
        syncedAt: nowIso,
        updatedAt: nowIso,
      };
      await activeUserRef.set(mergedProfile, { merge: true });

      // Migrate bookings & doctor reviews from merged secondary UIDs to active UID
      let migratedBookings = 0;
      let migratedReviews = 0;
      const secondaryUids = docsToMerge.map((d) => d.id);
      for (const oldUid of secondaryUids) {
        try {
          const appts = await hRef.collection('appointments').where('userId', '==', oldUid).limit(50).get();
          for (const aDoc of appts.docs) {
            await aDoc.ref.set({ userId: uid, syncedFromUid: oldUid }, { merge: true });
            migratedBookings++;
          }
          const revs = await hRef.collection('doctorReviews').where('userId', '==', oldUid).limit(50).get();
          for (const rDoc of revs.docs) {
            await rDoc.ref.set({ userId: uid, syncedFromUid: oldUid }, { merge: true });
            migratedReviews++;
          }
        } catch {
          // ignore individual migration errors
        }
      }

      return res.status(200).json({
        success: true,
        profile: mergedProfile,
        migratedBookings,
        migratedReviews,
        mergedAccountsCount: docsToMerge.length,
        message: 'আপনার মোবাইল নম্বর ও Gmail অ্যাকাউন্ট সফলভাবে সিংক হয়েছে এবং সব ডেটা ও পারমিশন রিস্টোর হয়েছে।',
      });
    }

    // ==================================================
    // ⭐ 3. AUTHENTICATED DOCTOR REVIEW SUBMIT (Mobile OTP or Gmail Login Required)
    // ==================================================
    if (action === 'review_submit') {
      const check = await verifyAuthenticatedPatient(req);
      if (!check.ok) {
        return res.status(check.status).json({ success: false, error: check.error });
      }

      const { doctorId, doctorName = '', deptName = '', patientName = '', rating, comment = '' } = req.body || {};
      const cleanDoctorId = String(doctorId || '').trim();
      const intRating = Math.round(Number(rating));
      const cleanName = String(patientName || '').trim().slice(0, 80);
      const cleanComment = String(comment || '').trim().slice(0, 800);

      if (!cleanDoctorId) {
        return res.status(400).json({ success: false, error: 'ডাক্তারের তথ্য পাওয়া যায়নি।' });
      }
      if (!intRating || intRating < 1 || intRating > 5) {
        return res.status(400).json({ success: false, error: 'অনুগ্রহ করে ১ থেকে ৫ স্টার রেটিং নির্বাচন করুন।' });
      }
      if (cleanName.length < 2) {
        return res.status(400).json({ success: false, error: 'আপনার নাম অন্তত ২ অক্ষরের হতে হবে।' });
      }

      const { db, uid, decoded } = check;
      const reviewId = `rev_${cleanDoctorId}_${uid}`;
      const reviewRef = db
        .collection('hospitals')
        .doc(hospitalId)
        .collection('doctorReviews')
        .doc(reviewId);

      const existing = await reviewRef.get();
      if (existing.exists) {
        return res.status(409).json({
          success: false,
          alreadyReviewed: true,
          review: { id: existing.id, ...existing.data() },
          error: 'আপনি ইতিমধ্যেই এই ডাক্তারের জন্য রিভিউ জমা দিয়েছেন।',
        });
      }

      // Check user doc for authProvider & mobile
      const userSnap = await db
        .collection('hospitals')
        .doc(hospitalId)
        .collection('users')
        .doc(uid)
        .get();
      const uData = userSnap.exists ? userSnap.data() : {};
      const provider = uData.authProvider || decoded.authProvider || (decoded.email ? 'google' : 'phone_otp');

      const payload = {
        appointmentId: reviewId,
        userId: uid,
        doctorId: cleanDoctorId,
        doctorName: String(doctorName || '').trim().slice(0, 120),
        deptName: String(deptName || '').trim().slice(0, 80),
        patientName: cleanName,
        rating: intRating,
        comment: cleanComment,
        authProvider: provider,
        verified: false,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };

      await reviewRef.set(payload);
      return res.status(200).json({
        success: true,
        review: { id: reviewId, ...payload },
      });
    }

    // ==================================================
    // 📋 4. FETCH LOGGED-IN USER'S OWN REVIEWS (Pending + Verified/Approved)
    // ==================================================
    if (action === 'my_reviews') {
      const check = await verifyAuthenticatedPatient(req);
      if (!check.ok) {
        return res.status(check.status).json({ success: false, error: check.error });
      }

      const { doctorId = '' } = req.body || {};
      const { db, uid } = check;
      const snap = await db
        .collection('hospitals')
        .doc(hospitalId)
        .collection('doctorReviews')
        .where('userId', '==', uid)
        .limit(50)
        .get();

      let reviews = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

      if (doctorId) {
        reviews = reviews.filter((r) => r.doctorId === doctorId);
      }

      return res.status(200).json({ success: true, reviews });
    }

    // ✅ Unique Per-Mobile-Number Upsert for Pregnancy Care (1 unique doc ID: preg_<mobile>, minimal writes!)
    if (action === 'pregnancy_upsert') {
      const { profile = {} } = req.body || {};
      const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
      const en = String(profile.mobile || mobile || '').replace(/[০-৯]/g, (ch) => String(bn.indexOf(ch)));
      const digits = en.replace(/\D/g, '');
      const cleanPhone =
        digits.length === 13 && digits.startsWith('8801') ? digits.slice(2) : digits;

      const cleanName = String(profile.patientName || profile.motherName || '').trim();
      if (cleanName.length < 2) {
        return res.status(400).json({ success: false, error: 'মায়ের নাম অন্তত ২ অক্ষরের হতে হবে।' });
      }
      if (!/^01\d{9}$/.test(cleanPhone)) {
        return res.status(400).json({ success: false, error: 'সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন।' });
      }

      const docId = `preg_${cleanPhone}`;
      const nowIso = new Date().toISOString();
      const { db } = ensureFirebaseAdmin();
      const docRef = db
        .collection('hospitals')
        .doc(hospitalId)
        .collection('diagnosticBookings')
        .doc(docId);

      const payload = {
        userId: docId,
        source: 'pregnancy_care_app',
        bookingType: 'package',
        status: 'pending',
        careStatus: profile.highRiskAlert ? 'high_risk' : 'active',
        patientName: cleanName.slice(0, 80),
        mobile: cleanPhone,
        address: String(profile.address || '').trim().slice(0, 260),
        addressArea: String(profile.addressArea || '').trim().slice(0, 120),
        addressThana: String(profile.addressThana || '').trim().slice(0, 80),
        addressDistrict: String(profile.addressDistrict || '').trim().slice(0, 80),
        addressDivision: String(profile.addressDivision || '').trim().slice(0, 80),
        serviceName: 'আল-আফিয়াহ প্রেগন্যান্সি কেয়ার',
        packageTitle: `মাতৃসেবা (সপ্তাহ ${Number(profile.currentWeek) || 1})`,
        lmpDate: String(profile.lmpDate || ''),
        eddDate: String(profile.eddDate || ''),
        currentWeek: Number(profile.currentWeek) || 1,
        trimester: String(profile.trimester || ''),
        pregnancyOrder: String(profile.pregnancyOrder || '১ম সন্তান'),
        riskConditions: Array.isArray(profile.riskConditions) ? profile.riskConditions.slice(0, 10) : [],
        highRiskAlert: Boolean(profile.highRiskAlert),
        alertReason: String(profile.alertReason || '').slice(0, 240),
        latestBp: String(profile.latestBp || ''),
        latestWeight: String(profile.latestWeight || ''),
        updatedAt: nowIso,
      };

      const existing = await docRef.get();
      if (!existing.exists) {
        payload.createdAt = nowIso;
      }

      await docRef.set(payload, { merge: true });
      return res.status(200).json({ success: true, id: docId, profile: payload });
    }

    // ✅ Save GA4 Property ID in Firestore settings (Staff authenticated — no Vercel redeploy needed!)
    if (action === 'ga4_save_property_id') {
      const authCheck = await verifyStaffRequest(req, { hospitalId });
      if (!authCheck.ok) {
        return res.status(authCheck.status).json({ success: false, error: authCheck.error });
      }
      const rawId = String(req.body?.propertyId || '').replace(/^properties\//i, '').replace(/\D/g, '');
      if (rawId.length < 6 || rawId.length > 16) {
        return res.status(400).json({
          success: false,
          error: 'সঠিক GA4 Property ID দিন (যেমন: 451234567 — শুধুমাত্র সংখ্যা)।',
        });
      }
      const { db } = ensureFirebaseAdmin();
      await db
        .collection('hospitals')
        .doc(hospitalId)
        .collection('settings')
        .doc('integrations')
        .set(
          { ga4PropertyId: rawId, updatedAt: new Date().toISOString() },
          { merge: true }
        );
      return res.status(200).json({ success: true, propertyId: rawId });
    }

    // ✅ Live Google Analytics 4 (GA4) Behavioral Report (Staff authenticated)
    if (action === 'ga4_analytics') {
      const authCheck = await verifyStaffRequest(req, { hospitalId });
      if (!authCheck.ok) {
        return res.status(authCheck.status).json({ success: false, error: authCheck.error });
      }

      const startDate = String(req.body?.startDate || '').trim() || '28daysAgo';
      const endDate = String(req.body?.endDate || '').trim() || 'today';

      let tokenInfo;
      try {
        tokenInfo = await getGoogleAccessToken(
          'https://www.googleapis.com/auth/analytics.readonly'
        );
      } catch (err) {
        return res.status(503).json({
          success: false,
          error: `Google OAuth টোকেন তৈরি করা যায়নি: ${err?.message || 'Service Account error'}`,
        });
      }

      // 1) Resolve GA4 Property ID: env -> Firestore settings -> GA4 Admin auto-discovery
      let propertyId = String(process.env.GA4_PROPERTY_ID || '')
        .replace(/^properties\//i, '')
        .replace(/\D/g, '');

      const { db } = ensureFirebaseAdmin();
      const settingsRef = db
        .collection('hospitals')
        .doc(hospitalId)
        .collection('settings')
        .doc('integrations');

      if (!propertyId) {
        const snap = await settingsRef.get().catch(() => null);
        if (snap?.exists && snap.data()?.ga4PropertyId) {
          propertyId = String(snap.data().ga4PropertyId).replace(/\D/g, '');
        }
      }

      if (!propertyId) {
        try {
          const sumResp = await fetch(
            'https://analyticsadmin.googleapis.com/v1beta/accountSummaries?pageSize=20',
            { headers: { Authorization: `Bearer ${tokenInfo.accessToken}` } }
          );
          const sumJson = await sumResp.json().catch(() => ({}));
          const summaries = sumJson?.accountSummaries || [];
          for (const acc of summaries) {
            const props = acc?.propertySummaries || [];
            const match =
              props.find((p) => /afiyah|hospital|doctor/i.test(p.displayName || '')) || props[0];
            if (match?.property) {
              propertyId = String(match.property).replace(/^properties\//i, '').replace(/\D/g, '');
              if (propertyId) {
                await settingsRef
                  .set({ ga4PropertyId: propertyId, updatedAt: new Date().toISOString() }, { merge: true })
                  .catch(() => {});
                break;
              }
            }
          }
        } catch {
          // ignore auto-discovery errors; handled below
        }
      }

      if (!propertyId) {
        return res.status(400).json({
          success: false,
          code: 'GA4_SETUP_NEEDED',
          serviceAccountEmail: tokenInfo.clientEmail,
          error:
            'GA4 Property ID পাওয়া যায়নি। Google Cloud-এ Google Analytics Data API চালু করে নিচে GA4 Property ID সেভ করুন এবং GA4-এ এই Service Account ইমেইলটি Viewer হিসেবে অ্যাড করুন।',
        });
      }

      const runReport = async (reportBody) => {
        const resp = await fetch(
          `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${tokenInfo.accessToken}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              dateRanges: [{ startDate, endDate }],
              ...reportBody,
            }),
          }
        );
        const json = await resp.json().catch(() => ({}));
        return { ok: resp.ok, status: resp.status, data: json };
      };

      const [
        summaryRes,
        pagesRes,
        devicesRes,
        dailyRes,
        channelsRes,
        citiesRes,
        funnelExploreRes,
        funnelBookingRes,
        funnelSuccessRes,
        leadEventsRes,
      ] = await Promise.all([
        runReport({
          metrics: [
            { name: 'activeUsers' },
            { name: 'newUsers' },
            { name: 'screenPageViews' },
            { name: 'sessions' },
            { name: 'averageSessionDuration' },
            { name: 'engagementRate' },
          ],
        }),
        runReport({
          dimensions: [{ name: 'pagePath' }],
          metrics: [
            { name: 'screenPageViews' },
            { name: 'activeUsers' },
            { name: 'averageSessionDuration' },
            { name: 'engagementRate' },
          ],
          orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }],
          limit: 30,
        }),
        runReport({
          dimensions: [{ name: 'deviceCategory' }],
          metrics: [{ name: 'activeUsers' }],
          orderBys: [{ metric: { metricName: 'activeUsers' }, desc: true }],
        }),
        runReport({
          dimensions: [{ name: 'date' }],
          metrics: [{ name: 'activeUsers' }, { name: 'screenPageViews' }],
          orderBys: [{ dimension: { dimensionName: 'date' }, desc: false }],
          limit: 95,
        }),
        runReport({
          dimensions: [{ name: 'sessionDefaultChannelGroup' }],
          metrics: [{ name: 'sessions' }, { name: 'activeUsers' }],
          orderBys: [{ metric: { metricName: 'sessions' }, desc: true }],
          limit: 6,
        }),
        runReport({
          dimensions: [{ name: 'city' }],
          metrics: [{ name: 'activeUsers' }],
          orderBys: [{ metric: { metricName: 'activeUsers' }, desc: true }],
          limit: 6,
        }),
        // Exact deduplicated GA4 Funnel Step 2: Doctor / Service / Pregnancy pages
        runReport({
          metrics: [{ name: 'activeUsers' }],
          dimensionFilter: {
            filter: {
              fieldName: 'pagePath',
              stringFilter: {
                matchType: 'PARTIAL_REGEXP',
                value: '^/(all-doctors|dr/|department/|diagnostics|tests|test/|packages|pregnancy-care|services|surgery|pharmacy|home-sample)',
              },
            },
          },
        }),
        // Exact deduplicated GA4 Funnel Step 3: /booking or /booking/:doctorId
        runReport({
          metrics: [{ name: 'activeUsers' }],
          dimensionFilter: {
            filter: {
              fieldName: 'pagePath',
              stringFilter: {
                matchType: 'PARTIAL_REGEXP',
                value: '^/booking(/|$)',
              },
            },
          },
        }),
        // Exact deduplicated GA4 Funnel Step 4: /booking-success/:appointmentId
        runReport({
          metrics: [{ name: 'activeUsers' }],
          dimensionFilter: {
            filter: {
              fieldName: 'pagePath',
              stringFilter: {
                matchType: 'BEGINS_WITH',
                value: '/booking-success',
              },
            },
          },
        }),
        // Call & WhatsApp Lead Click Events
        runReport({
          dimensions: [{ name: 'eventName' }],
          metrics: [{ name: 'eventCount' }, { name: 'activeUsers' }],
          dimensionFilter: {
            filter: {
              fieldName: 'eventName',
              inListFilter: {
                values: ['phone_call_click', 'whatsapp_click'],
              },
            },
          },
        }),
      ]);

      if (!summaryRes.ok) {
        return res.status(summaryRes.status === 403 ? 403 : 400).json({
          success: false,
          code: 'GA4_ACCESS_DENIED',
          propertyId,
          serviceAccountEmail: tokenInfo.clientEmail,
          error:
            summaryRes.data?.error?.message ||
            'GA4 ডেটা পাওয়া যায়নি। Google Analytics Data API চালু আছে এবং Service Account ইমেইলটি GA4 Property-তে Viewer হিসেবে অ্যাড আছে কি না যাচাই করুন।',
        });
      }

      const mVals = summaryRes.data?.rows?.[0]?.metricValues || [];
      const activeUsers = Number(mVals[0]?.value || 0);
      const newUsers = Number(mVals[1]?.value || 0);
      const pageViews = Number(mVals[2]?.value || 0);
      const sessions = Number(mVals[3]?.value || 0);
      const avgSessionDuration = Number(mVals[4]?.value || 0);
      const engagementRate = Number(((Number(mVals[5]?.value || 0)) * 100).toFixed(1));

      const topPages = (pagesRes.ok ? pagesRes.data?.rows || [] : []).map((r) => ({
        path: r.dimensionValues?.[0]?.value || '/',
        views: Number(r.metricValues?.[0]?.value || 0),
        users: Number(r.metricValues?.[1]?.value || 0),
        avgDuration: Number(r.metricValues?.[2]?.value || 0),
        engagementRate: Number(((Number(r.metricValues?.[3]?.value || 0)) * 100).toFixed(1)),
      }));

      // Exact deduplicated GA4 activeUsers for each funnel step (captures dynamic /booking/:id & /booking-success/:id)
      const serviceUsers = funnelExploreRes.ok
        ? Number(funnelExploreRes.data?.rows?.[0]?.metricValues?.[0]?.value || 0)
        : 0;
      const bookingPageUsers = funnelBookingRes.ok
        ? Number(funnelBookingRes.data?.rows?.[0]?.metricValues?.[0]?.value || 0)
        : 0;
      const bookingSuccessUsers = funnelSuccessRes.ok
        ? Number(funnelSuccessRes.data?.rows?.[0]?.metricValues?.[0]?.value || 0)
        : 0;

      const step1Users = Math.max(activeUsers, serviceUsers, bookingPageUsers, bookingSuccessUsers);
      const step2Users = Math.min(step1Users, Math.max(serviceUsers, bookingPageUsers));
      const step3Users = Math.min(step2Users || step1Users, Math.max(bookingPageUsers, bookingSuccessUsers));
      const step4Users = Math.min(step3Users || step1Users, bookingSuccessUsers);

      const funnelSteps = [
        {
          id: 'visit',
          step: 'ধাপ ১',
          label: 'ওয়েবসাইট ভিজিটর',
          sub: 'মোট অ্যাক্টিভ ভিজিটর',
          users: step1Users,
          rateFromStart: 100,
          rateFromPrev: 100,
        },
        {
          id: 'explore',
          step: 'ধাপ ২',
          label: 'ডাক্তার / সার্ভিস পেজ দেখেছে',
          sub: 'ডাক্তার তালিকা, প্রোফাইল, ডায়াগনস্টিক ও প্রেগন্যান্সি কেয়ার',
          users: step2Users,
          rateFromStart: step1Users > 0 ? Number(((step2Users / step1Users) * 100).toFixed(1)) : 0,
          rateFromPrev: step1Users > 0 ? Number(((step2Users / step1Users) * 100).toFixed(1)) : 0,
        },
        {
          id: 'booking',
          step: 'ধাপ ৩',
          label: 'অনলাইন সিরিয়াল পেজে গেছে',
          sub: '/booking ফর্ম ওপেন করেছে',
          users: step3Users,
          rateFromStart: step1Users > 0 ? Number(((step3Users / step1Users) * 100).toFixed(1)) : 0,
          rateFromPrev: step2Users > 0 ? Number(((step3Users / step2Users) * 100).toFixed(1)) : 0,
        },
        {
          id: 'confirmed',
          step: 'ধাপ ৪',
          label: 'সিরিয়াল কনফার্ম সম্পন্ন',
          sub: '/booking-success কনফার্মেশন',
          users: step4Users,
          rateFromStart: step1Users > 0 ? Number(((step4Users / step1Users) * 100).toFixed(1)) : 0,
          rateFromPrev: step3Users > 0 ? Number(((step4Users / step3Users) * 100).toFixed(1)) : 0,
        },
      ];

      const devices = (devicesRes.ok ? devicesRes.data?.rows || [] : []).map((r) => ({
        device: String(r.dimensionValues?.[0]?.value || 'desktop').toLowerCase(),
        users: Number(r.metricValues?.[0]?.value || 0),
      }));

      const daily = (dailyRes.ok ? dailyRes.data?.rows || [] : []).map((r) => {
        const raw = String(r.dimensionValues?.[0]?.value || '');
        const formatted = raw.length === 8 ? `${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6, 8)}` : raw;
        return {
          date: formatted,
          users: Number(r.metricValues?.[0]?.value || 0),
          views: Number(r.metricValues?.[1]?.value || 0),
        };
      });

      const channels = (channelsRes.ok ? channelsRes.data?.rows || [] : []).map((r) => ({
        channel: r.dimensionValues?.[0]?.value || 'Direct',
        sessions: Number(r.metricValues?.[0]?.value || 0),
        users: Number(r.metricValues?.[1]?.value || 0),
      }));

      const cities = (citiesRes.ok ? citiesRes.data?.rows || [] : [])
        .map((r) => ({
          city: r.dimensionValues?.[0]?.value || 'Unknown',
          users: Number(r.metricValues?.[0]?.value || 0),
        }))
        .filter((c) => c.city && c.city !== '(not set)');

      const leadEventRows = leadEventsRes.ok ? leadEventsRes.data?.rows || [] : [];
      const leadActions = {
        callClicks: 0,
        callUsers: 0,
        whatsappClicks: 0,
        whatsappUsers: 0,
      };
      leadEventRows.forEach((r) => {
        const ev = String(r.dimensionValues?.[0]?.value || '');
        const count = Number(r.metricValues?.[0]?.value || 0);
        const users = Number(r.metricValues?.[1]?.value || 0);
        if (ev === 'phone_call_click') {
          leadActions.callClicks = count;
          leadActions.callUsers = users;
        } else if (ev === 'whatsapp_click') {
          leadActions.whatsappClicks = count;
          leadActions.whatsappUsers = users;
        }
      });

      return res.status(200).json({
        success: true,
        propertyId,
        data: {
          activeUsers,
          newUsers,
          pageViews,
          sessions,
          avgSessionDuration,
          engagementRate,
          topPages,
          funnelSteps,
          leadActions,
          devices,
          daily,
          channels,
          cities,
        },
      });
    }

    // ✅ Google Search Console Live SEO Analytics (Staff authenticated)
    if (action === 'gsc_analytics') {
      const authCheck = await verifyStaffRequest(req, { hospitalId });
      if (!authCheck.ok) {
        return res.status(authCheck.status).json({ success: false, error: authCheck.error });
      }

      const days = Math.min(90, Math.max(7, Number(req.body?.days) || 28));
      const endDt = new Date();
      // GSC data usually lags ~2 days behind current UTC date
      endDt.setDate(endDt.getDate() - 1);
      const startDt = new Date(endDt);
      startDt.setDate(startDt.getDate() - (days - 1));
      const fmtYmd = (d) => d.toISOString().slice(0, 10);
      const startDate = fmtYmd(startDt);
      const endDate = fmtYmd(endDt);

      let tokenInfo;
      try {
        tokenInfo = await getGoogleAccessToken(
          'https://www.googleapis.com/auth/webmasters.readonly'
        );
      } catch (err) {
        return res.status(503).json({
          success: false,
          error: `Google OAuth টোকেন তৈরি করা যায়নি: ${err?.message || 'Service Account error'}`,
        });
      }

      const candidateSites = [
        process.env.GSC_SITE_URL || 'https://doctors.alafiyahhospital.com/',
        'https://doctors.alafiyahhospital.com',
        'sc-domain:alafiyahhospital.com',
      ];

      const queryGsc = async (siteUrl, body) => {
        const endpoint = `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(
          siteUrl
        )}/searchAnalytics/query`;
        const resp = await fetch(endpoint, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${tokenInfo.accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ startDate, endDate, ...body }),
        });
        const data = await resp.json().catch(() => ({}));
        return { ok: resp.ok, status: resp.status, data };
      };

      // Probe candidate site URLs so both URL-prefix & Domain properties work seamlessly
      let activeSite = null;
      let dailyRes = null;
      let lastErrMsg = '';
      for (const candidate of candidateSites) {
        const probe = await queryGsc(candidate, { dimensions: ['date'], rowLimit: 95 });
        if (probe.ok) {
          activeSite = candidate;
          dailyRes = probe.data;
          break;
        }
        lastErrMsg = probe.data?.error?.message || `HTTP ${probe.status}`;
      }

      if (!activeSite) {
        return res.status(403).json({
          success: false,
          code: 'GSC_ACCESS_DENIED',
          serviceAccountEmail: tokenInfo.clientEmail,
          error:
            lastErrMsg ||
            'Google Search Console অ্যাক্সেস পাওয়া যায়নি। Service Account ইমেইলটি Search Console-এ User হিসেবে অ্যাড করুন।',
        });
      }

      const [
        queriesRes,
        queryPageRes,
        pagesRes,
        devicesRes,
        countriesRes,
        imageSearchRes,
        appearanceRes,
        prevDailyRes,
        prevQueriesRes,
        sitemapsRes,
      ] = await Promise.all([
        queryGsc(activeSite, { dimensions: ['query'], rowLimit: 200 }),
        queryGsc(activeSite, { dimensions: ['query', 'page'], rowLimit: 250 }),
        queryGsc(activeSite, { dimensions: ['page'], rowLimit: 100 }),
        queryGsc(activeSite, { dimensions: ['device'], rowLimit: 5 }),
        queryGsc(activeSite, { dimensions: ['country'], rowLimit: 15 }),
        queryGsc(activeSite, { dimensions: ['date'], type: 'image', rowLimit: 95 }),
        queryGsc(activeSite, { dimensions: ['searchAppearance'], rowLimit: 10 }),
        (() => {
          const prevEnd = new Date(startDt);
          prevEnd.setDate(prevEnd.getDate() - 1);
          const prevStart = new Date(prevEnd);
          prevStart.setDate(prevStart.getDate() - (days - 1));
          return queryGsc(activeSite, {
            startDate: fmtYmd(prevStart),
            endDate: fmtYmd(prevEnd),
            dimensions: ['date'],
            rowLimit: 95,
          });
        })(),
        (() => {
          const prevEnd = new Date(startDt);
          prevEnd.setDate(prevEnd.getDate() - 1);
          const prevStart = new Date(prevEnd);
          prevStart.setDate(prevStart.getDate() - (days - 1));
          return queryGsc(activeSite, {
            startDate: fmtYmd(prevStart),
            endDate: fmtYmd(prevEnd),
            dimensions: ['query'],
            rowLimit: 200,
          });
        })(),
        fetch(
          `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(
            activeSite
          )}/sitemaps`,
          {
            method: 'GET',
            headers: { Authorization: `Bearer ${tokenInfo.accessToken}` },
          }
        )
          .then(async (r) => ({ ok: r.ok, data: await r.json().catch(() => ({})) }))
          .catch(() => ({ ok: false, data: {} })),
      ]);

      const computeSummary = (rows) => {
        const list = (rows || []).map((r) => ({
          date: r.keys?.[0] || '',
          clicks: Number(r.clicks || 0),
          impressions: Number(r.impressions || 0),
          ctr: Number(((r.ctr || 0) * 100).toFixed(2)),
          position: Number((r.position || 0).toFixed(1)),
        }));
        const totalClicks = list.reduce((s, d) => s + d.clicks, 0);
        const totalImpressions = list.reduce((s, d) => s + d.impressions, 0);
        const avgCtr =
          totalImpressions > 0 ? Number(((totalClicks / totalImpressions) * 100).toFixed(2)) : 0;
        const weightedPos = list.reduce((s, d) => s + d.position * Math.max(1, d.impressions), 0);
        const totalWeight = list.reduce((s, d) => s + Math.max(1, d.impressions), 0);
        const avgPosition = totalWeight > 0 ? Number((weightedPos / totalWeight).toFixed(1)) : 0;
        return { list, summary: { totalClicks, totalImpressions, avgCtr, avgPosition } };
      };

      const { list: daily, summary } = computeSummary(dailyRes?.rows || []);
      const { summary: prevSummary } = computeSummary(prevDailyRes.ok ? prevDailyRes.data?.rows || [] : []);

      const calcPctDelta = (curr, prev) => {
        if (!prev) return curr > 0 ? 100 : 0;
        return Number((((curr - prev) / prev) * 100).toFixed(1));
      };

      const deltas = {
        clicksPct: calcPctDelta(summary.totalClicks, prevSummary.totalClicks),
        impressionsPct: calcPctDelta(summary.totalImpressions, prevSummary.totalImpressions),
        ctrDiff: Number((summary.avgCtr - prevSummary.avgCtr).toFixed(2)),
        // Positive posImproved means moved UP in Google rank (lower number = better)
        posImproved:
          prevSummary.avgPosition > 0 && summary.avgPosition > 0
            ? Number((prevSummary.avgPosition - summary.avgPosition).toFixed(1))
            : 0,
      };

      // Map each query -> top ranking page
      const queryToTopPage = new Map();
      (queryPageRes.ok ? queryPageRes.data?.rows || [] : []).forEach((r) => {
        const q = r.keys?.[0] || '';
        const p = r.keys?.[1] || '';
        if (!q || !p) return;
        const existing = queryToTopPage.get(q);
        const score = Number(r.clicks || 0) * 1000 + Number(r.impressions || 0);
        if (!existing || score > existing.score) {
          queryToTopPage.set(q, { page: p, score });
        }
      });

      // Previous period queries map for Winners / Losers delta
      const prevQueryMap = new Map();
      (prevQueriesRes.ok ? prevQueriesRes.data?.rows || [] : []).forEach((r) => {
        const q = r.keys?.[0] || '';
        if (!q) return;
        prevQueryMap.set(q, {
          clicks: Number(r.clicks || 0),
          impressions: Number(r.impressions || 0),
          position: Number((r.position || 0).toFixed(1)),
        });
      });

      const isBrandQuery = (q = '') =>
        /afiyah|afiya|alafiyah|al-afiyah|আফিয়াহ|আফিয়া|আফিয়াহ|আফিয়া/i.test(q);

      const queries = (queriesRes.ok ? queriesRes.data?.rows || [] : []).map((r) => {
        const q = r.keys?.[0] || '';
        const clicks = Number(r.clicks || 0);
        const impressions = Number(r.impressions || 0);
        const ctr = Number(((r.ctr || 0) * 100).toFixed(1));
        const position = Number((r.position || 0).toFixed(1));
        const prev = prevQueryMap.get(q) || null;
        return {
          query: q,
          page: queryToTopPage.get(q)?.page || '',
          clicks,
          impressions,
          ctr,
          position,
          isBrand: isBrandQuery(q),
          clicksDiff: prev ? clicks - prev.clicks : clicks,
          impressionsDiff: prev ? impressions - prev.impressions : impressions,
          // positive = rank improved (moved closer to #1)
          posDiff: prev && prev.position > 0 ? Number((prev.position - position).toFixed(1)) : null,
          isNew: !prev,
        };
      });

      // Position Buckets + Brand vs Non-Brand Split
      const positionBuckets = { top3: 0, page1: 0, page2: 0, beyond: 0 };
      const brandSplit = {
        brandClicks: 0,
        brandImpressions: 0,
        brandCount: 0,
        nonBrandClicks: 0,
        nonBrandImpressions: 0,
        nonBrandCount: 0,
      };
      queries.forEach((q) => {
        if (q.position <= 3) positionBuckets.top3 += 1;
        else if (q.position <= 10) positionBuckets.page1 += 1;
        else if (q.position <= 20) positionBuckets.page2 += 1;
        else positionBuckets.beyond += 1;

        if (q.isBrand) {
          brandSplit.brandClicks += q.clicks;
          brandSplit.brandImpressions += q.impressions;
          brandSplit.brandCount += 1;
        } else {
          brandSplit.nonBrandClicks += q.clicks;
          brandSplit.nonBrandImpressions += q.impressions;
          brandSplit.nonBrandCount += 1;
        }
      });

      // Actionable SEO Opportunities
      const page2QuickWins = queries
        .filter((q) => q.position >= 7.5 && q.position <= 22 && q.impressions >= 3)
        .sort((a, b) => b.impressions - a.impressions)
        .slice(0, 15);

      const lowCtrOpportunities = queries
        .filter((q) => q.position <= 15 && q.impressions >= 10 && q.ctr < 3.5)
        .sort((a, b) => b.impressions - a.impressions)
        .slice(0, 15);

      const risingKeywords = queries
        .filter((q) => q.clicksDiff > 0 || (q.posDiff !== null && q.posDiff >= 1.5))
        .sort((a, b) => b.clicksDiff - a.clicksDiff || (b.posDiff || 0) - (a.posDiff || 0))
        .slice(0, 12);

      const droppingKeywords = queries
        .filter((q) => q.clicksDiff < 0 || (q.posDiff !== null && q.posDiff <= -2))
        .sort((a, b) => a.clicksDiff - b.clicksDiff || (a.posDiff || 0) - (b.posDiff || 0))
        .slice(0, 12);

      const classifySection = (pageUrl = '') => {
        let p = '';
        try {
          p = new URL(pageUrl).pathname.toLowerCase();
        } catch {
          p = String(pageUrl).toLowerCase();
        }
        if (p === '/' || p === '') return { key: 'home', label: 'হোমপেইজ' };
        if (p.startsWith('/dr/') || p.startsWith('/doctors') || p.startsWith('/department')) {
          return { key: 'doctors', label: 'ডাক্তার ও বিভাগ' };
        }
        if (p.startsWith('/health-tips') || p.startsWith('/blog')) {
          return { key: 'blog', label: 'স্বাস্থ্য ব্লগ ও গাইড' };
        }
        if (p.startsWith('/tests') || p.startsWith('/test/') || p.startsWith('/diagnostics') || p.startsWith('/home-sample')) {
          return { key: 'diagnostics', label: 'ডায়াগনস্টিক ও টেস্ট' };
        }
        if (p.startsWith('/pregnancy') || p.startsWith('/calculator') || p.startsWith('/maternity')) {
          return { key: 'maternity', label: 'মাতৃস্বাস্থ্য ও ক্যালকুলেটর' };
        }
        return { key: 'other', label: 'অন্যান্য পেইজ' };
      };

      const sectionMap = new Map();
      const pages = (pagesRes.ok ? pagesRes.data?.rows || [] : []).map((r) => {
        const pageUrl = r.keys?.[0] || '';
        const sec = classifySection(pageUrl);
        const clicks = Number(r.clicks || 0);
        const impressions = Number(r.impressions || 0);
        const position = Number((r.position || 0).toFixed(1));
        const cur = sectionMap.get(sec.key) || {
          key: sec.key,
          label: sec.label,
          pagesCount: 0,
          clicks: 0,
          impressions: 0,
          posSum: 0,
        };
        cur.pagesCount += 1;
        cur.clicks += clicks;
        cur.impressions += impressions;
        cur.posSum += position;
        sectionMap.set(sec.key, cur);

        return {
          page: pageUrl,
          section: sec.label,
          clicks,
          impressions,
          ctr: Number(((r.ctr || 0) * 100).toFixed(1)),
          position,
        };
      });

      const sections = Array.from(sectionMap.values())
        .map((s) => ({
          key: s.key,
          label: s.label,
          pagesCount: s.pagesCount,
          clicks: s.clicks,
          impressions: s.impressions,
          ctr: s.impressions > 0 ? Number(((s.clicks / s.impressions) * 100).toFixed(1)) : 0,
          avgPosition: s.pagesCount > 0 ? Number((s.posSum / s.pagesCount).toFixed(1)) : 0,
        }))
        .sort((a, b) => b.impressions - a.impressions);

      const devices = (devicesRes.ok ? devicesRes.data?.rows || [] : []).map((r) => ({
        device: r.keys?.[0] || '',
        clicks: Number(r.clicks || 0),
        impressions: Number(r.impressions || 0),
        ctr: Number(((r.ctr || 0) * 100).toFixed(1)),
        position: Number((r.position || 0).toFixed(1)),
      }));

      const countries = (countriesRes.ok ? countriesRes.data?.rows || [] : []).map((r) => ({
        country: String(r.keys?.[0] || '').toUpperCase(),
        clicks: Number(r.clicks || 0),
        impressions: Number(r.impressions || 0),
        ctr: Number(((r.ctr || 0) * 100).toFixed(1)),
        position: Number((r.position || 0).toFixed(1)),
      }));

      const { summary: imageSummary } = computeSummary(
        imageSearchRes.ok ? imageSearchRes.data?.rows || [] : []
      );

      const searchAppearances = (appearanceRes.ok ? appearanceRes.data?.rows || [] : []).map((r) => ({
        type: r.keys?.[0] || '',
        clicks: Number(r.clicks || 0),
        impressions: Number(r.impressions || 0),
        ctr: Number(((r.ctr || 0) * 100).toFixed(1)),
      }));

      const sitemaps = (sitemapsRes.ok ? sitemapsRes.data?.sitemap || [] : []).map((sm) => ({
        path: sm.path || '',
        lastSubmitted: sm.lastSubmitted || '',
        lastDownloaded: sm.lastDownloaded || '',
        isPending: Boolean(sm.isPending),
        warnings: Number(sm.warnings || 0),
        errors: Number(sm.errors || 0),
        submitted: (sm.contents || []).reduce((s, c) => s + Number(c.submitted || 0), 0),
        indexed: (sm.contents || []).reduce((s, c) => s + Number(c.indexed || 0), 0),
      }));

      return res.status(200).json({
        success: true,
        siteUrl: activeSite,
        range: { startDate, endDate, days },
        summary,
        prevSummary,
        deltas,
        positionBuckets,
        brandSplit,
        daily,
        queries,
        pages,
        sections,
        devices,
        countries,
        imageSummary,
        searchAppearances,
        sitemaps,
        opportunities: {
          page2QuickWins,
          lowCtrOpportunities,
          risingKeywords,
          droppingKeywords,
        },
      });
    }

    // ✅ Live Google URL Index Inspector (Staff authenticated)
    if (action === 'gsc_inspect_url') {
      const authCheck = await verifyStaffRequest(req, { hospitalId });
      if (!authCheck.ok) {
        return res.status(authCheck.status).json({ success: false, error: authCheck.error });
      }

      let rawUrl = String(req.body?.inspectionUrl || '').trim();
      if (!rawUrl) {
        return res.status(400).json({ success: false, error: 'চেক করার জন্য একটি URL দিন।' });
      }
      if (rawUrl.startsWith('/')) {
        rawUrl = `https://doctors.alafiyahhospital.com${rawUrl}`;
      }
      if (!/^https:\/\/(doctors\.)?alafiyahhospital\.com(\/|$)/i.test(rawUrl)) {
        return res.status(400).json({
          success: false,
          error: 'শুধুমাত্র doctors.alafiyahhospital.com বা alafiyahhospital.com এর URL চেক করা যাবে।',
        });
      }

      let tokenInfo;
      try {
        tokenInfo = await getGoogleAccessToken(
          'https://www.googleapis.com/auth/webmasters.readonly'
        );
      } catch (err) {
        return res.status(503).json({
          success: false,
          error: `Google OAuth টোকেন পাওয়া যায়নি: ${err?.message || ''}`,
        });
      }

      const siteCandidates = [
        req.body?.siteUrl || process.env.GSC_SITE_URL || 'https://doctors.alafiyahhospital.com/',
        'https://doctors.alafiyahhospital.com/',
        'sc-domain:alafiyahhospital.com',
      ];

      let inspectData = null;
      let lastErr = '';
      for (const siteUrl of siteCandidates) {
        try {
          const resp = await fetch(
            'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect',
            {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${tokenInfo.accessToken}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                inspectionUrl: rawUrl,
                siteUrl,
                languageCode: 'en-US',
              }),
            }
          );
          const json = await resp.json().catch(() => ({}));
          if (resp.ok && json?.inspectionResult) {
            inspectData = json.inspectionResult;
            break;
          }
          lastErr = json?.error?.message || `HTTP ${resp.status}`;
        } catch (err) {
          lastErr = err?.message || 'Network error';
        }
      }

      if (!inspectData) {
        return res.status(400).json({
          success: false,
          error: lastErr || 'URL ইনডেক্স স্ট্যাটাস চেক করা যায়নি।',
        });
      }

      const idx = inspectData.indexStatusResult || {};
      return res.status(200).json({
        success: true,
        inspectionUrl: rawUrl,
        result: {
          verdict: idx.verdict || 'UNKNOWN',
          coverageState: idx.coverageState || '',
          indexingState: idx.indexingState || '',
          robotsTxtState: idx.robotsTxtState || '',
          pageFetchState: idx.pageFetchState || '',
          lastCrawlTime: idx.lastCrawlTime || '',
          crawledAs: idx.crawledAs || '',
          googleCanonical: idx.googleCanonical || '',
          userCanonical: idx.userCanonical || '',
          referringUrls: Array.isArray(idx.referringUrls) ? idx.referringUrls.slice(0, 5) : [],
          inspectionResultLink: inspectData.inspectionResultLink || '',
        },
      });
    }

    // ✅ Save Bing Webmaster API Key (Admin / Sub-Admin / Super-Admin only — stored privately in Firestore)
    if (action === 'bing_save_key') {
      const authCheck = await verifyStaffRequest(req, {
        hospitalId,
        roles: ['super-admin', 'super_admin', 'admin', 'sub-admin'],
      });
      if (!authCheck.ok) {
        return res.status(authCheck.status).json({ success: false, error: authCheck.error });
      }

      const rawKey = String(req.body?.bingApiKey || '').trim();
      const rawSiteUrl = String(req.body?.bingSiteUrl || 'https://doctors.alafiyahhospital.com').trim();
      if (!rawKey || rawKey.length < 16 || rawKey.length > 128) {
        return res.status(400).json({
          success: false,
          error: 'সঠিক Bing Webmaster API Key দিন (Bing Webmaster → Settings → API Access থেকে কপি করুন)।',
        });
      }

      // Probe Bing API to verify key before saving
      const normalizedSite = rawSiteUrl.replace(/\/+$/, '');
      const probeUrls = [normalizedSite, `${normalizedSite}/`];
      let verifiedUrl = '';
      let probeErr = '';
      for (const candidate of probeUrls) {
        try {
          const r = await fetch(
            `https://ssl.bing.com/webmaster/api.svc/json/GetRankAndTrafficStats?siteUrl=${encodeURIComponent(
              candidate
            )}&apikey=${encodeURIComponent(rawKey)}`
          );
          if (r.ok) {
            verifiedUrl = candidate;
            break;
          }
          const bodyTxt = await r.text().catch(() => '');
          probeErr = `HTTP ${r.status} ${bodyTxt.slice(0, 100)}`;
        } catch (err) {
          probeErr = err?.message || 'Network error';
        }
      }

      if (!verifiedUrl) {
        return res.status(400).json({
          success: false,
          error: `Bing API Key যাচাই করা যায়নি (${probeErr || 'Invalid key/site'})। Bing Webmaster-এ সাইটটি ইমপোর্ট করা আছে কি না ও সঠিক API Key দিয়েছেন কি না দেখে নিন।`,
        });
      }

      const { db } = ensureFirebaseAdmin();
      await db
        .collection('hospitals')
        .doc(hospitalId)
        .collection('settings')
        .doc('integrations')
        .set(
          {
            bingApiKey: rawKey,
            bingSiteUrl: verifiedUrl,
            bingUpdatedAt: new Date().toISOString(),
          },
          { merge: true }
        );

      return res.status(200).json({
        success: true,
        bingSiteUrl: verifiedUrl,
        message: '✅ Bing Webmaster API Key সফলভাবে যুক্ত ও ভেরিফাই হয়েছে!',
      });
    }

    // ✅ 1-Click IndexNow Push (Pushes all live sitemap.xml URLs to Bing, ChatGPT Search & Yandex)
    if (action === 'indexnow_push') {
      const authCheck = await verifyStaffRequest(req, { hospitalId });
      if (!authCheck.ok) {
        return res.status(authCheck.status).json({ success: false, error: authCheck.error });
      }

      const INDEXNOW_KEY = 'a4f9c2e81b6d4a709f3e5c2d8a1b7e40';
      const keyLocation = `https://doctors.alafiyahhospital.com/${INDEXNOW_KEY}.txt`;
      try {
        const sitemapResp = await fetch('https://doctors.alafiyahhospital.com/sitemap.xml');
        const xml = await sitemapResp.text();
        const urlList = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1].trim());
        if (urlList.length === 0) {
          return res.status(502).json({ success: false, error: 'sitemap.xml থেকে কোনো URL পাওয়া যায়নি।' });
        }

        const pushResp = await fetch('https://api.indexnow.org/IndexNow', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
          body: JSON.stringify({
            host: 'doctors.alafiyahhospital.com',
            key: INDEXNOW_KEY,
            keyLocation,
            urlList: urlList.slice(0, 10000),
          }),
        });

        const pushTxt = await pushResp.text().catch(() => '');
        if (!pushResp.ok && pushResp.status !== 202) {
          return res.status(502).json({
            success: false,
            error: `IndexNow পুশ ব্যর্থ (HTTP ${pushResp.status}): ${pushTxt.slice(0, 140)}`,
          });
        }

        const pushedAt = new Date().toISOString();
        const { db } = ensureFirebaseAdmin();
        await db
          .collection('hospitals')
          .doc(hospitalId)
          .collection('settings')
          .doc('integrations')
          .set(
            {
              lastIndexNowPushAt: pushedAt,
              lastIndexNowCount: urlList.length,
            },
            { merge: true }
          )
          .catch(() => {});

        return res.status(200).json({
          success: true,
          urlCount: urlList.length,
          status: pushResp.status,
          pushedAt,
          message: `✅ সফলভাবে ${urlList.length}টি পেজ Bing ও ChatGPT Search (IndexNow)-এ পুশ করা হয়েছে!`,
        });
      } catch (err) {
        return res.status(502).json({
          success: false,
          error: `IndexNow ত্রুটি: ${err?.message || 'Network error'}`,
        });
      }
    }

    // ✅ Live Bing Webmaster + ChatGPT / AI Search (GA4) Performance Analytics
    if (action === 'bing_analytics') {
      const authCheck = await verifyStaffRequest(req, { hospitalId });
      if (!authCheck.ok) {
        return res.status(authCheck.status).json({ success: false, error: authCheck.error });
      }

      const days = Math.min(90, Math.max(7, Number(req.body?.days) || 28));
      const { db } = ensureFirebaseAdmin();
      const settingsSnap = await db
        .collection('hospitals')
        .doc(hospitalId)
        .collection('settings')
        .doc('integrations')
        .get()
        .catch(() => null);
      const settingsData = settingsSnap?.exists ? settingsSnap.data() || {} : {};

      const bingApiKey = String(
        process.env.BING_WEBMASTER_API_KEY || settingsData.bingApiKey || ''
      ).trim();
      const bingSiteUrl = String(
        process.env.BING_SITE_URL || settingsData.bingSiteUrl || 'https://doctors.alafiyahhospital.com'
      ).trim();

      // Helper: Parse Microsoft JSON date "/Date(1735430400000-0800)/" -> "YYYY-MM-DD"
      const parseMsDate = (raw) => {
        const m = String(raw || '').match(/\/Date\((\d+)/);
        if (m) {
          const dt = new Date(Number(m[1]));
          if (!Number.isNaN(dt.getTime())) return dt.toISOString().slice(0, 10);
        }
        if (/^\d{4}-\d{2}-\d{2}/.test(String(raw || ''))) return String(raw).slice(0, 10);
        return '';
      };

      // 1) Fetch AI Search & LLM Referrals directly from GA4 (Zero extra key needed!)
      const fetchGa4AiReferrals = async () => {
        const ga4PropId = String(
          process.env.GA4_PROPERTY_ID || settingsData.ga4PropertyId || ''
        )
          .replace(/^properties\//i, '')
          .replace(/\D/g, '');
        if (!ga4PropId) return null;

        try {
          const tokenInfo = await getGoogleAccessToken(
            'https://www.googleapis.com/auth/analytics.readonly'
          );
          const resp = await fetch(
            `https://analyticsdata.googleapis.com/v1beta/properties/${ga4PropId}:runReport`,
            {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${tokenInfo.accessToken}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                dateRanges: [{ startDate: `${days}daysAgo`, endDate: 'today' }],
                dimensions: [{ name: 'sessionSource' }, { name: 'landingPage' }],
                metrics: [
                  { name: 'sessions' },
                  { name: 'activeUsers' },
                  { name: 'screenPageViews' },
                ],
                limit: 300,
              }),
            }
          );
          if (!resp.ok) return null;
          const json = await resp.json().catch(() => ({}));
          const rows = json?.rows || [];

          const ENGINE_RULES = [
            { id: 'chatgpt', label: 'ChatGPT (OpenAI)', color: '#10a37f', re: /chatgpt|openai/i },
            { id: 'perplexity', label: 'Perplexity AI', color: '#0284c7', re: /perplexity/i },
            { id: 'bing', label: 'Bing & Copilot', color: '#0078d4', re: /bing|copilot\.microsoft/i },
            { id: 'gemini', label: 'Google Gemini', color: '#7c3aed', re: /gemini\.google|bard\.google/i },
            { id: 'claude', label: 'Claude AI', color: '#d97706', re: /claude\.ai|anthropic/i },
          ];

          const engineMap = new Map(
            ENGINE_RULES.map((e) => [
              e.id,
              { id: e.id, label: e.label, color: e.color, sessions: 0, users: 0, views: 0 },
            ])
          );
          const pageMap = new Map();

          rows.forEach((r) => {
            const src = String(r.dimensionValues?.[0]?.value || '').toLowerCase();
            const lp = String(r.dimensionValues?.[1]?.value || '/');
            const sessions = Number(r.metricValues?.[0]?.value || 0);
            const users = Number(r.metricValues?.[1]?.value || 0);
            const views = Number(r.metricValues?.[2]?.value || 0);
            const matched = ENGINE_RULES.find((rule) => rule.re.test(src));
            if (!matched) return;
            const entry = engineMap.get(matched.id);
            entry.sessions += sessions;
            entry.users += users;
            entry.views += views;

            const pKey = `${matched.label}|||${lp}`;
            const pPrev = pageMap.get(pKey) || { engine: matched.label, page: lp, sessions: 0, views: 0 };
            pPrev.sessions += sessions;
            pPrev.views += views;
            pageMap.set(pKey, pPrev);
          });

          const byEngine = Array.from(engineMap.values());
          const topLandingPages = Array.from(pageMap.values())
            .sort((a, b) => b.sessions - a.sessions)
            .slice(0, 12);

          return {
            totalSessions: byEngine.reduce((s, e) => s + e.sessions, 0),
            totalUsers: byEngine.reduce((s, e) => s + e.users, 0),
            totalViews: byEngine.reduce((s, e) => s + e.views, 0),
            byEngine,
            topLandingPages,
          };
        } catch {
          return null;
        }
      };

      // 2) Fetch Official Bing Webmaster Stats (when bingApiKey is configured)
      const fetchBingStats = async () => {
        if (!bingApiKey) return { configured: false };
        const bingGet = async (method) => {
          const url = `https://ssl.bing.com/webmaster/api.svc/json/${method}?siteUrl=${encodeURIComponent(
            bingSiteUrl
          )}&apikey=${encodeURIComponent(bingApiKey)}`;
          const r = await fetch(url);
          const j = await r.json().catch(() => ({}));
          return { ok: r.ok, status: r.status, data: j };
        };

        const [trafficRes, queryRes, pageRes, crawlRes] = await Promise.all([
          bingGet('GetRankAndTrafficStats'),
          bingGet('GetQueryStats'),
          bingGet('GetPageStats'),
          bingGet('GetCrawlStats'),
        ]);

        if (!trafficRes.ok && !queryRes.ok) {
          return {
            configured: true,
            error: `Bing API ত্রুটি (HTTP ${trafficRes.status})। অনুগ্রহ করে API Key যাচাই করুন।`,
          };
        }

        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - days);
        const cutoffYmd = cutoff.toISOString().slice(0, 10);

        const rawTraffic = Array.isArray(trafficRes.data?.d) ? trafficRes.data.d : [];
        const daily = rawTraffic
          .map((row) => ({
            date: parseMsDate(row.Date),
            clicks: Number(row.Clicks || 0),
            impressions: Number(row.Impressions || 0),
          }))
          .filter((r) => r.date && r.date >= cutoffYmd)
          .sort((a, b) => a.date.localeCompare(b.date));

        const totalClicks = daily.reduce((s, d) => s + d.clicks, 0);
        const totalImpressions = daily.reduce((s, d) => s + d.impressions, 0);
        const avgCtr = totalImpressions > 0 ? Number(((totalClicks / totalImpressions) * 100).toFixed(2)) : 0;

        // Aggregate queries across dates in range
        const qMap = new Map();
        const rawQueries = Array.isArray(queryRes.data?.d) ? queryRes.data.d : [];
        rawQueries.forEach((row) => {
          const dStr = parseMsDate(row.Date);
          if (dStr && dStr < cutoffYmd) return;
          const q = String(row.Query || '').trim();
          if (!q) return;
          const prev = qMap.get(q) || { query: q, clicks: 0, impressions: 0, posSum: 0, posCount: 0 };
          prev.clicks += Number(row.Clicks || 0);
          prev.impressions += Number(row.Impressions || 0);
          const pos = Number(row.AvgImpressionPosition || row.AvgClickPosition || 0);
          if (pos > 0) {
            prev.posSum += pos;
            prev.posCount += 1;
          }
          qMap.set(q, prev);
        });
        const queries = Array.from(qMap.values())
          .map((q) => ({
            query: q.query,
            clicks: q.clicks,
            impressions: q.impressions,
            ctr: q.impressions > 0 ? Number(((q.clicks / q.impressions) * 100).toFixed(1)) : 0,
            position: q.posCount > 0 ? Number((q.posSum / q.posCount).toFixed(1)) : 0,
          }))
          .sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions)
          .slice(0, 25);

        // Aggregate pages across dates in range
        const pMap = new Map();
        const rawPages = Array.isArray(pageRes.data?.d) ? pageRes.data.d : [];
        rawPages.forEach((row) => {
          const dStr = parseMsDate(row.Date);
          if (dStr && dStr < cutoffYmd) return;
          const p = String(row.Query || row.Url || '').trim();
          if (!p) return;
          const prev = pMap.get(p) || { page: p, clicks: 0, impressions: 0 };
          prev.clicks += Number(row.Clicks || 0);
          prev.impressions += Number(row.Impressions || 0);
          pMap.set(p, prev);
        });
        const pages = Array.from(pMap.values())
          .map((p) => ({
            ...p,
            ctr: p.impressions > 0 ? Number(((p.clicks / p.impressions) * 100).toFixed(1)) : 0,
          }))
          .sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions)
          .slice(0, 20);

        // Latest crawl stats
        const rawCrawl = Array.isArray(crawlRes.data?.d) ? crawlRes.data.d : [];
        const latestCrawl = rawCrawl.length > 0 ? rawCrawl[rawCrawl.length - 1] : null;
        const crawl = latestCrawl
          ? {
              date: parseMsDate(latestCrawl.Date),
              inIndex: Number(latestCrawl.InIndex || 0),
              crawledPages: Number(latestCrawl.CrawledPages || 0),
              crawlErrors: Number(latestCrawl.CrawlErrors || 0),
              inLinks: Number(latestCrawl.InLinks || 0),
            }
          : null;

        return {
          configured: true,
          summary: { totalClicks, totalImpressions, avgCtr },
          daily,
          queries,
          pages,
          crawl,
        };
      };

      const [aiReferrals, bing] = await Promise.all([
        fetchGa4AiReferrals(),
        fetchBingStats(),
      ]);

      return res.status(200).json({
        success: true,
        days,
        hasBingKey: Boolean(bingApiKey),
        bingSiteUrl,
        lastIndexNowPushAt: settingsData.lastIndexNowPushAt || null,
        lastIndexNowCount: settingsData.lastIndexNowCount || 288,
        aiReferrals,
        bing,
      });
    }

    // ==================================================
    // 🔥 BUILT-IN HEATMAP INGESTION (Public, Batched, Privacy-Safe)
    // ==================================================
    if (action === 'heatmap_ingest') {
      const rawPath = String(req.body?.path || '/').split('?')[0].split('#')[0].trim();
      const normalizedPath = (rawPath.startsWith('/') ? rawPath : `/${rawPath}`)
        .replace(/\/{2,}/g, '/')
        .replace(/(.+)\/$/, '$1')
        .slice(0, 120);

      // Ignore internal admin/staff routes and static asset paths
      if (
        /^\/(admin|dashboard|edit|doctors|doctor|checkin|mou|api)(\/|$)/i.test(normalizedPath) ||
        /\.(js|css|png|jpg|jpeg|webp|svg|ico|xml|txt|json|woff2?)$/i.test(normalizedPath)
      ) {
        return res.status(200).json({ success: true, ignored: true });
      }

      const device = req.body?.device === 'desktop' ? 'desktop' : 'mobile';
      const devShort = device === 'desktop' ? 'd' : 'm';
      const isVisit = req.body?.isVisit === true;
      const docH = Math.min(25000, Math.max(0, Math.round(Number(req.body?.docH) || 0)));
      const rawClicks = Array.isArray(req.body?.clicks) ? req.body.clicks.slice(0, 30) : [];
      const scrollFlags = req.body?.scroll || {};

      const hasScroll = Boolean(scrollFlags.s25 || scrollFlags.s50 || scrollFlags.s75 || scrollFlags.s90);
      if (!isVisit && rawClicks.length === 0 && !hasScroll) {
        return res.status(200).json({ success: true, skipped: true });
      }

      const dateKey = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(new Date());
      const pageHash = crypto.createHash('sha1').update(normalizedPath).digest('hex').slice(0, 12);
      const docId = `${dateKey}__${pageHash}`;

      // Aggregate grid cells & clicked elements within this beacon before incrementing
      const cellCounts = Object.create(null);
      const elCounts = Object.create(null);
      let validClicks = 0;
      let deadClicks = 0;

      for (const c of rawClicks) {
        if (!c || typeof c !== 'object') continue;
        const x = Math.min(49, Math.max(0, Math.round(Number(c.x))));
        const y = Math.min(99, Math.max(0, Math.round(Number(c.y))));
        if (Number.isNaN(x) || Number.isNaN(y)) continue;

        validClicks += 1;
        const isDead = c.dead === true;
        if (isDead) deadClicks += 1;

        const cellKey = `${x}_${y}`;
        cellCounts[cellKey] = (cellCounts[cellKey] || 0) + 1;

        // Sanitize element label (strip any phone/email-like strings for privacy)
        const rawTag = String(c.tag || 'el').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12) || 'el';
        const rawLabel = String(c.label || '')
          .replace(/[\r\n\t]+/g, ' ')
          .replace(/\b01[3-9]\d{8}\b/g, '[phone]')
          .replace(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi, '[email]')
          .trim()
          .slice(0, 60);

        if (rawLabel) {
          const elKey = `el_${crypto.createHash('sha1').update(`${rawTag}|${rawLabel}`).digest('hex').slice(0, 10)}`;
          if (!elCounts[elKey]) {
            elCounts[elKey] = { label: rawLabel, tag: rawTag, count: 0, deadCount: 0 };
          }
          elCounts[elKey].count += 1;
          if (isDead) elCounts[elKey].deadCount += 1;
        }
      }

      const patch = {
        date: dateKey,
        path: normalizedPath,
        updatedAt: new Date().toISOString(),
      };

      if (isVisit) {
        patch.visits = {
          total: FieldValue.increment(1),
          [device]: FieldValue.increment(1),
        };
        if (docH >= 200) {
          patch.docHeight = {
            [`${devShort}Sum`]: FieldValue.increment(docH),
            [`${devShort}Count`]: FieldValue.increment(1),
          };
        }
      }

      if (validClicks > 0) {
        patch.clicks = {
          total: FieldValue.increment(validClicks),
          [device]: FieldValue.increment(validClicks),
          ...(deadClicks > 0 ? { dead: FieldValue.increment(deadClicks) } : {}),
        };
        const gridUpdate = {};
        for (const [cellKey, cnt] of Object.entries(cellCounts)) {
          gridUpdate[cellKey] = FieldValue.increment(cnt);
        }
        patch.grid = { [devShort]: gridUpdate };
      }

      if (Object.keys(elCounts).length > 0) {
        patch.elements = {};
        for (const [elKey, info] of Object.entries(elCounts)) {
          patch.elements[elKey] = {
            label: info.label,
            tag: info.tag,
            count: FieldValue.increment(info.count),
            ...(info.deadCount > 0 ? { deadCount: FieldValue.increment(info.deadCount) } : {}),
          };
        }
      }

      if (hasScroll) {
        patch.scroll = {};
        if (scrollFlags.s25) patch.scroll.s25 = FieldValue.increment(1);
        if (scrollFlags.s50) patch.scroll.s50 = FieldValue.increment(1);
        if (scrollFlags.s75) patch.scroll.s75 = FieldValue.increment(1);
        if (scrollFlags.s90) patch.scroll.s90 = FieldValue.increment(1);
      }

      const { db } = ensureFirebaseAdmin();
      await db
        .collection('hospitals')
        .doc(hospitalId)
        .collection('heatmapDaily')
        .doc(docId)
        .set(patch, { merge: true });

      return res.status(200).json({ success: true });
    }

    // Helper: Parse Microsoft Clarity Data Export API v1 payload
    const parseClarityLiveInsights = (rawArray) => {
      const list = Array.isArray(rawArray) ? rawArray : [];
      const byName = Object.create(null);
      for (const item of list) {
        if (item?.metricName) byName[item.metricName] = Array.isArray(item.information) ? item.information : [];
      }

      const sumField = (rows, key) => rows.reduce((s, r) => s + (Number(r?.[key]) || 0), 0);
      const trafficRows = byName.Traffic || [];
      const totalSessions = sumField(trafficRows, 'totalSessionCount');
      const totalBotSessions = sumField(trafficRows, 'totalBotSessionCount');
      const distinctUsers = sumField(trafficRows, 'distantUserCount') || sumField(trafficRows, 'distinctUserCount');

      const devices = trafficRows.map((r) => ({
        device: String(r.Device || r.device || 'Unknown'),
        sessions: Number(r.totalSessionCount || 0),
        users: Number(r.distantUserCount || r.distinctUserCount || 0),
        pagesPerSession: Number(r.PagesPerSessionPercentage || 0),
      }));

      const scrollRows = byName.ScrollDepth || [];
      const avgScrollDepth = scrollRows.length
        ? Math.round(
            (scrollRows.reduce((s, r) => s + (Number(r.averageScrollDepth) || 0), 0) / scrollRows.length) * 10
          ) / 10
        : 0;

      const deadClickRows = byName.DeadClickCount || [];
      const rageClickRows = byName.RageClickCount || [];
      const quickbackRows = byName.QuickbackClick || [];
      const excessiveScrollRows = byName.ExcessiveScroll || [];
      const engagementRows = byName.EngagementTime || [];

      const activeTimeAvg = engagementRows.length
        ? Math.round(engagementRows.reduce((s, r) => s + (Number(r.activeTime) || 0), 0) / engagementRows.length)
        : 0;
      const totalTimeAvg = engagementRows.length
        ? Math.round(engagementRows.reduce((s, r) => s + (Number(r.totalTime) || 0), 0) / engagementRows.length)
        : 0;

      const popularPages = (byName.PopularPages || [])
        .map((r) => ({
          url: String(r.url || ''),
          visits: Number(r.visitsCount || 0),
        }))
        .filter((p) => p.url)
        .sort((a, b) => b.visits - a.visits)
        .slice(0, 15);

      const referrers = (byName.ReferrerUrl || [])
        .map((r) => ({
          name: String(r.name || ''),
          sessions: Number(r.sessionsCount || 0),
        }))
        .filter((r) => r.name)
        .sort((a, b) => b.sessions - a.sessions)
        .slice(0, 10);

      return {
        summary: {
          totalSessions,
          totalBotSessions,
          distinctUsers,
          avgScrollDepth,
          deadClicks: sumField(deadClickRows, 'subTotal') || sumField(deadClickRows, 'sessionsCount'),
          deadClickSessions: sumField(deadClickRows, 'sessionsCount'),
          rageClicks: sumField(rageClickRows, 'subTotal') || sumField(rageClickRows, 'sessionsCount'),
          rageClickSessions: sumField(rageClickRows, 'sessionsCount'),
          quickbacks: sumField(quickbackRows, 'subTotal') || sumField(quickbackRows, 'sessionsCount'),
          excessiveScrolls: sumField(excessiveScrollRows, 'subTotal') || sumField(excessiveScrollRows, 'sessionsCount'),
          activeTimeAvg,
          totalTimeAvg,
        },
        devices,
        popularPages,
        referrers,
      };
    };

    const fetchClarityFromApi = async (clarityToken, numOfDays = 3) => {
      const clampedDays = Math.min(3, Math.max(1, Number(numOfDays) || 3));
      const resp = await fetch(
        `https://www.clarity.ms/export-data/api/v1/project-live-insights?numOfDays=${clampedDays}&dimension1=Device`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${clarityToken}`,
            'Content-Type': 'application/json',
          },
        }
      );
      if (!resp.ok) {
        const errTxt = await resp.text().catch(() => '');
        return { ok: false, status: resp.status, error: `HTTP ${resp.status} ${errTxt.slice(0, 140)}` };
      }
      const raw = await resp.json();
      return { ok: true, data: parseClarityLiveInsights(raw) };
    };

    // ==================================================
    // 🔥 BUILT-IN HEATMAP ANALYTICS + CLARITY CACHE (Staff Auth Required)
    // ==================================================
    if (action === 'heatmap_analytics') {
      const authCheck = await verifyStaffRequest(req, { hospitalId });
      if (!authCheck.ok) {
        return res.status(authCheck.status).json({ success: false, error: authCheck.error });
      }

      const days = Math.min(30, Math.max(1, Number(req.body?.days) || 14));
      const startDt = new Date(Date.now() - (days - 1) * 24 * 60 * 60 * 1000);
      const startDateKey = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(startDt);

      const { db } = ensureFirebaseAdmin();
      const [snap, settingsSnap, clarityCacheSnap] = await Promise.all([
        db
          .collection('hospitals')
          .doc(hospitalId)
          .collection('heatmapDaily')
          .where('date', '>=', startDateKey)
          .limit(500)
          .get(),
        db
          .collection('hospitals')
          .doc(hospitalId)
          .collection('settings')
          .doc('integrations')
          .get()
          .catch(() => null),
        db
          .collection('hospitals')
          .doc(hospitalId)
          .collection('settings')
          .doc('clarityCache')
          .get()
          .catch(() => null),
      ]);

      const pageMap = Object.create(null);
      const dailyMap = Object.create(null);

      let totalVisits = 0;
      let mobileVisits = 0;
      let desktopVisits = 0;
      let totalClicks = 0;
      let mobileClicks = 0;
      let desktopClicks = 0;
      let totalDeadClicks = 0;
      let totalScroll50 = 0;

      for (const docSnap of snap.docs) {
        const d = docSnap.data() || {};
        const p = String(d.path || '/');
        const dt = String(d.date || '');

        const vTotal = Number(d.visits?.total || 0);
        const vMob = Number(d.visits?.mobile || 0);
        const vDesk = Number(d.visits?.desktop || 0);
        const cTotal = Number(d.clicks?.total || 0);
        const cMob = Number(d.clicks?.mobile || 0);
        const cDesk = Number(d.clicks?.desktop || 0);
        const cDead = Number(d.clicks?.dead || 0);

        const s25 = Number(d.scroll?.s25 || 0);
        const s50 = Number(d.scroll?.s50 || 0);
        const s75 = Number(d.scroll?.s75 || 0);
        const s90 = Number(d.scroll?.s90 || 0);

        totalVisits += vTotal;
        mobileVisits += vMob;
        desktopVisits += vDesk;
        totalClicks += cTotal;
        mobileClicks += cMob;
        desktopClicks += cDesk;
        totalDeadClicks += cDead;
        totalScroll50 += s50;

        if (dt) {
          if (!dailyMap[dt]) dailyMap[dt] = { date: dt, visits: 0, clicks: 0 };
          dailyMap[dt].visits += vTotal;
          dailyMap[dt].clicks += cTotal;
        }

        if (!pageMap[p]) {
          pageMap[p] = {
            path: p,
            visits: { total: 0, mobile: 0, desktop: 0 },
            clicks: { total: 0, mobile: 0, desktop: 0, dead: 0 },
            scroll: { s25: 0, s50: 0, s75: 0, s90: 0 },
            docHeight: { mSum: 0, mCount: 0, dSum: 0, dCount: 0 },
            grid: { m: Object.create(null), d: Object.create(null) },
            elementsMap: Object.create(null),
            lastUpdatedAt: d.updatedAt || '',
          };
        }

        const entry = pageMap[p];
        entry.visits.total += vTotal;
        entry.visits.mobile += vMob;
        entry.visits.desktop += vDesk;
        entry.clicks.total += cTotal;
        entry.clicks.mobile += cMob;
        entry.clicks.desktop += cDesk;
        entry.clicks.dead += cDead;
        entry.scroll.s25 += s25;
        entry.scroll.s50 += s50;
        entry.scroll.s75 += s75;
        entry.scroll.s90 += s90;
        entry.docHeight.mSum += Number(d.docHeight?.mSum || 0);
        entry.docHeight.mCount += Number(d.docHeight?.mCount || 0);
        entry.docHeight.dSum += Number(d.docHeight?.dSum || 0);
        entry.docHeight.dCount += Number(d.docHeight?.dCount || 0);
        if (d.updatedAt && d.updatedAt > entry.lastUpdatedAt) {
          entry.lastUpdatedAt = d.updatedAt;
        }

        if (d.grid?.m && typeof d.grid.m === 'object') {
          for (const [k, val] of Object.entries(d.grid.m)) {
            entry.grid.m[k] = (entry.grid.m[k] || 0) + (Number(val) || 0);
          }
        }
        if (d.grid?.d && typeof d.grid.d === 'object') {
          for (const [k, val] of Object.entries(d.grid.d)) {
            entry.grid.d[k] = (entry.grid.d[k] || 0) + (Number(val) || 0);
          }
        }
        if (d.elements && typeof d.elements === 'object') {
          for (const [elKey, elVal] of Object.entries(d.elements)) {
            if (!elVal || !elVal.label) continue;
            if (!entry.elementsMap[elKey]) {
              entry.elementsMap[elKey] = {
                label: String(elVal.label),
                tag: String(elVal.tag || 'el'),
                count: 0,
                deadCount: 0,
              };
            }
            entry.elementsMap[elKey].count += Number(elVal.count || 0);
            entry.elementsMap[elKey].deadCount += Number(elVal.deadCount || 0);
          }
        }
      }

      const pages = Object.values(pageMap)
        .map((p) => {
          const avgMobH = p.docHeight.mCount > 0 ? Math.round(p.docHeight.mSum / p.docHeight.mCount) : 2400;
          const avgDeskH = p.docHeight.dCount > 0 ? Math.round(p.docHeight.dSum / p.docHeight.dCount) : 2200;
          const elements = Object.values(p.elementsMap)
            .sort((a, b) => b.count - a.count)
            .slice(0, 20);
          return {
            path: p.path,
            visits: p.visits,
            clicks: p.clicks,
            scroll: p.scroll,
            avgDocH: { mobile: avgMobH, desktop: avgDeskH },
            grid: p.grid,
            elements,
            lastUpdatedAt: p.lastUpdatedAt,
          };
        })
        .sort((a, b) => b.clicks.total + b.visits.total - (a.clicks.total + a.visits.total))
        .slice(0, 40);

      const daily = Object.values(dailyMap).sort((a, b) => a.date.localeCompare(b.date));

      const settingsData = settingsSnap?.exists ? settingsSnap.data() || {} : {};
      const hasClarityToken = Boolean(process.env.CLARITY_API_TOKEN || settingsData.clarityApiToken);
      const cacheData = clarityCacheSnap?.exists ? clarityCacheSnap.data() || null : null;

      return res.status(200).json({
        success: true,
        days,
        summary: {
          totalVisits,
          mobileVisits,
          desktopVisits,
          totalClicks,
          mobileClicks,
          desktopClicks,
          totalDeadClicks,
          avgScroll50Pct: totalVisits > 0 ? Math.min(100, Math.round((totalScroll50 / totalVisits) * 100)) : 0,
          trackedPages: pages.length,
        },
        daily,
        pages,
        clarity: {
          projectId: '102nxvkxsom',
          hasToken: hasClarityToken,
          cachedData: cacheData?.data || null,
          cachedAt: cacheData?.fetchedAt || null,
        },
      });
    }

    // ==================================================
    // 🔑 SAVE MICROSOFT CLARITY DATA EXPORT API TOKEN (Admin Only)
    // ==================================================
    if (action === 'clarity_save_token') {
      const authCheck = await verifyStaffRequest(req, {
        hospitalId,
        roles: ['super-admin', 'super_admin', 'admin', 'sub-admin'],
      });
      if (!authCheck.ok) {
        return res.status(authCheck.status).json({ success: false, error: authCheck.error });
      }

      const rawToken = String(req.body?.clarityApiToken || '').trim();
      if (!rawToken || rawToken.length < 20 || rawToken.length > 2048) {
        return res.status(400).json({
          success: false,
          error: 'সঠিক Microsoft Clarity Data Export API Token দিন (Clarity → Settings → Data Export থেকে কপি করুন)।',
        });
      }

      const probe = await fetchClarityFromApi(rawToken, 3);
      if (!probe.ok) {
        return res.status(400).json({
          success: false,
          error: `Clarity API Token যাচাই করা যায়নি (${probe.error})। সঠিক টোকেন দিয়েছেন কি না দেখে নিন।`,
        });
      }

      const nowIso = new Date().toISOString();
      const { db } = ensureFirebaseAdmin();
      await Promise.all([
        db
          .collection('hospitals')
          .doc(hospitalId)
          .collection('settings')
          .doc('integrations')
          .set(
            {
              clarityApiToken: rawToken,
              clarityUpdatedAt: nowIso,
            },
            { merge: true }
          ),
        db
          .collection('hospitals')
          .doc(hospitalId)
          .collection('settings')
          .doc('clarityCache')
          .set({
            data: probe.data,
            fetchedAt: nowIso,
          }),
      ]);

      return res.status(200).json({
        success: true,
        cachedAt: nowIso,
        data: probe.data,
        message: '✅ Microsoft Clarity API সফলভাবে যুক্ত ও ভেরিফাই হয়েছে!',
      });
    }

    // ==================================================
    // 📊 FETCH / REFRESH MICROSOFT CLARITY LIVE INSIGHTS (Cached 3h to respect 10 req/day quota)
    // ==================================================
    if (action === 'clarity_analytics') {
      const authCheck = await verifyStaffRequest(req, { hospitalId });
      if (!authCheck.ok) {
        return res.status(authCheck.status).json({ success: false, error: authCheck.error });
      }

      const forceRefresh = req.body?.forceRefresh === true;
      const { db } = ensureFirebaseAdmin();
      const [settingsSnap, cacheSnap] = await Promise.all([
        db.collection('hospitals').doc(hospitalId).collection('settings').doc('integrations').get().catch(() => null),
        db.collection('hospitals').doc(hospitalId).collection('settings').doc('clarityCache').get().catch(() => null),
      ]);

      const settingsData = settingsSnap?.exists ? settingsSnap.data() || {} : {};
      const clarityToken = String(process.env.CLARITY_API_TOKEN || settingsData.clarityApiToken || '').trim();
      const cacheDoc = cacheSnap?.exists ? cacheSnap.data() || null : null;

      if (!clarityToken) {
        return res.status(200).json({
          success: true,
          hasToken: false,
          data: null,
          cachedAt: null,
        });
      }

      const THREE_HOURS_MS = 3 * 60 * 60 * 1000;
      const cacheAgeMs = cacheDoc?.fetchedAt ? Date.now() - new Date(cacheDoc.fetchedAt).getTime() : Infinity;
      if (!forceRefresh && cacheDoc?.data && cacheAgeMs < THREE_HOURS_MS) {
        return res.status(200).json({
          success: true,
          hasToken: true,
          fromCache: true,
          cachedAt: cacheDoc.fetchedAt,
          data: cacheDoc.data,
        });
      }

      const live = await fetchClarityFromApi(clarityToken, 3);
      if (!live.ok) {
        // Fallback to cached data if Clarity daily quota (10/day) is hit or temporarily unavailable
        if (cacheDoc?.data) {
          return res.status(200).json({
            success: true,
            hasToken: true,
            fromCache: true,
            cachedAt: cacheDoc.fetchedAt,
            data: cacheDoc.data,
            warning: `Clarity লাইভ রিফ্রেশ ব্যর্থ (${live.error}) — সর্বশেষ ক্যাশড ডেটা দেখানো হচ্ছে।`,
          });
        }
        return res.status(502).json({
          success: false,
          error: `Clarity API থেকে ডেটা আনা যায়নি: ${live.error}`,
        });
      }

      const nowIso = new Date().toISOString();
      await db
        .collection('hospitals')
        .doc(hospitalId)
        .collection('settings')
        .doc('clarityCache')
        .set({
          data: live.data,
          fetchedAt: nowIso,
        })
        .catch(() => {});

      return res.status(200).json({
        success: true,
        hasToken: true,
        fromCache: false,
        cachedAt: nowIso,
        data: live.data,
      });
    }

    // ✅ Google Play Compliant Data Deletion Request (logged securely for admin verification & permanent deletion)
    if (action === 'pregnancy_data_deletion_request') {
      const { name = '', reason = '' } = req.body || {};
      const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
      const en = String(mobile || '').replace(/[০-৯]/g, (ch) => String(bn.indexOf(ch)));
      const digits = en.replace(/\D/g, '');
      const cleanPhone =
        digits.length === 13 && digits.startsWith('8801') ? digits.slice(2) : digits;
      const cleanName = String(name || '').trim();

      if (cleanName.length < 2) {
        return res.status(400).json({ success: false, error: 'অনুগ্রহ করে আপনার নাম লিখুন।' });
      }
      if (!/^01\d{9}$/.test(cleanPhone)) {
        return res.status(400).json({
          success: false,
          error: 'অনুগ্রহ করে সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন।',
        });
      }

      const { db } = ensureFirebaseAdmin();
      const nowIso = new Date().toISOString();
      const requestId = `DEL-${cleanPhone.slice(-4)}-${Date.now().toString(36).toUpperCase()}`;

      await db
        .collection('hospitals')
        .doc(hospitalId)
        .collection('dataDeletionRequests')
        .doc(requestId)
        .set({
          requestId,
          app: 'alafiyah_pregnancy_care',
          name: cleanName.slice(0, 80),
          mobile: cleanPhone,
          reason: String(reason || '').trim().slice(0, 400),
          status: 'pending',
          createdAt: nowIso,
        });

      return res.status(200).json({
        success: true,
        requestId,
        message: 'আপনার ডেটা মুছে ফেলার অনুরোধ সফলভাবে গৃহীত হয়েছে।',
      });
    }

    // ✅ Passwordless Pregnancy Care Profile Recovery by Exact 11-Digit Mobile Number
    if (action === 'pregnancy_recover') {
      const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
      const en = String(mobile || '').replace(/[০-৯]/g, (ch) => String(bn.indexOf(ch)));
      const digits = en.replace(/\D/g, '');
      const cleanPhone =
        digits.length === 13 && digits.startsWith('8801')
          ? digits.slice(2)
          : digits;

      if (!/^01\d{9}$/.test(cleanPhone)) {
        return res.status(400).json({
          success: false,
          error: 'অনুগ্রহ করে সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন (যেমন: ০১XXXXXXXXX)।',
        });
      }

      const { db } = ensureFirebaseAdmin();
      const colRef = db
        .collection('hospitals')
        .doc(hospitalId)
        .collection('diagnosticBookings');

      // 1) Try O(1) direct unique doc ID lookup first (costs only 1 single Firestore read!)
      const directSnap = await colRef.doc(`preg_${cleanPhone}`).get();
      let latest = directSnap.exists ? directSnap.data() : null;

      // 2) Fallback for older pre-unique-ID registrations
      if (!latest || !latest.lmpDate) {
        const snap = await colRef.where('mobile', '==', cleanPhone).limit(10).get();
        const matches = snap.docs
          .map((d) => d.data())
          .filter((d) => d.source === 'pregnancy_care_app' && d.lmpDate)
          .sort((a, b) => String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || '')));
        latest = matches[0] || null;
      }

      if (!latest) {
        return res.status(404).json({
          success: false,
          error: 'এই মোবাইল নম্বরে কোনো আগের প্রোফাইল পাওয়া যায়নি। অনুগ্রহ করে নতুন রেজিস্ট্রেশন করুন।',
        });
      }

      return res.status(200).json({
        success: true,
        profile: {
          userId: `preg_${cleanPhone}`,
          motherName: latest.patientName || '',
          mobile: latest.mobile || cleanPhone,
          address: latest.address || '',
          addressArea: latest.addressArea || '',
          addressThana: latest.addressThana || '',
          addressDistrict: latest.addressDistrict || '',
          addressDivision: latest.addressDivision || '',
          lmpDate: latest.lmpDate || '',
          pregnancyOrder: latest.pregnancyOrder || '১ম সন্তান',
          riskConditions: Array.isArray(latest.riskConditions) ? latest.riskConditions : [],
        },
      });
    }

    // ✅ Test Push Mode (Staff authenticated — verifies Vercel env + FCM + mobile shade)
    if (testMode === true) {
      const authCheck = await verifyStaffRequest(req, { hospitalId });
      if (!authCheck.ok) {
        return res.status(authCheck.status).json({ success: false, error: authCheck.error });
      }

      const tokens = new Set();
      if (typeof token === 'string' && token.trim()) {
        tokens.add(token.trim());
      } else {
        const u = authCheck.user;
        if (Array.isArray(u.fcmTokens)) {
          u.fcmTokens.forEach((t) => {
            const val = typeof t === 'string' ? t : t?.token;
            if (val) tokens.add(val);
          });
        }
        if (typeof u.fcmToken === 'string' && u.fcmToken) tokens.add(u.fcmToken);
      }

      if (tokens.size === 0) {
        return res.status(400).json({
          success: false,
          error: 'এই ডিভাইসের Push Token পাওয়া যায়নি। প্রথমে নোটিফিকেশন Allow করুন।',
        });
      }

      const results = await Promise.all(
        [...tokens].map((tk) =>
          sendToDevice(
            tk,
            {
              title: '🆕 টেস্ট সিরিয়াল নোটিফিকেশন!',
              body: 'অভিনন্দন! এখন থেকে নতুন বুকিং এলে এভাবেই আপনার মোবাইলের নোটিফিকেশন বারে অ্যালার্ট আসবে।',
            },
            {
              type: 'NEW_BOOKING',
              appointmentId: `test-${Date.now()}`,
              url: '/dashboard',
            }
          )
        )
      );

      const sent = results.filter((r) => r.success).length;
      const firstError = results.find((r) => !r.success)?.error || null;

      return res.status(200).json({
        success: sent > 0,
        sent,
        total: results.length,
        error: sent > 0 ? null : firstError || 'Push send failed',
      });
    }

    if (!appointmentId) {
      return res.status(400).json({ success: false, error: 'appointmentId is required' });
    }

    const { db } = ensureFirebaseAdmin();
    const apptRef = db
      .collection('hospitals')
      .doc(hospitalId)
      .collection('appointments')
      .doc(appointmentId);

    const apptSnap = await apptRef.get();
    if (!apptSnap.exists) {
      return res.status(404).json({ success: false, error: 'Appointment not found' });
    }

    const data = apptSnap.data();

    // Prevent duplicate spam pushes for the same booking
    if (data.adminPushSentAt) {
      return res.status(200).json({ success: true, alreadySent: true });
    }

    const result = await sendAdminNewBookingPush(data, appointmentId, hospitalId);

    // Mark push sent (best-effort)
    await apptRef
      .update({ adminPushSentAt: new Date().toISOString() })
      .catch(() => {});

    return res.status(200).json({
      success: true,
      sent: result.sent,
      total: result.total,
    });
  } catch (error) {
    console.error('❌ notify-booking error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
}
