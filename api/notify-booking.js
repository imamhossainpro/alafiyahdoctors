// api/notify-booking.js
// ==================================================
// 🔔 Trigger Admin Mobile Push on New Booking (Vercel Serverless)
// ==================================================
// ✅ POST /api/notify-booking
//    - Normal mode: { hospitalId, appointmentId } → verifies booking exists & pushes to admins
//    - Test mode (Staff Auth required): { testMode: true, token? } → sends test push to caller's device
// ==================================================
import crypto from 'crypto';
import {
  DEFAULT_HOSPITAL_ID,
  ensureFirebaseAdmin,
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
    const { action, mobile, hospitalId = DEFAULT_HOSPITAL_ID, appointmentId, testMode, token } = req.body || {};

    // ==================================================
    // 🔐 1. SEND MOBILE OTP VIA AUTOMAS SMS (Anti-Abuse Rate Limit + Timer)
    // ==================================================
    if (action === 'otp_send') {
      const cleanPhone = normalizeBdMobileServer(mobile);
      if (!/^01[3-9]\d{8}$/.test(cleanPhone)) {
        return res.status(400).json({
          success: false,
          error: 'অনুগ্রহ করে সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 018XXXXXXXX)।',
        });
      }

      const { db } = ensureFirebaseAdmin();
      const otpRef = db
        .collection('hospitals')
        .doc(hospitalId)
        .collection('otpSessions')
        .doc(cleanPhone);

      const now = Date.now();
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
      const { otp, name = '' } = req.body || {};
      const cleanPhone = normalizeBdMobileServer(mobile);
      const cleanOtp = String(otp || '').replace(/[০-৯]/g, (ch) => String('০১২৩৪৫৬৭৮৯'.indexOf(ch))).replace(/\D/g, '');

      if (!/^01[3-9]\d{8}$/.test(cleanPhone)) {
        return res.status(400).json({ success: false, error: 'সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন।' });
      }
      if (!/^\d{6}$/.test(cleanOtp)) {
        return res.status(400).json({ success: false, error: 'অনুগ্রহ করে ৬ ডিজিটের সঠিক OTP কোড লিখুন।' });
      }

      const { db, auth } = ensureFirebaseAdmin();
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

      const uid = `phone_${cleanPhone}`;
      const cleanName = String(name || '').trim().slice(0, 80);

      // Ensure Firebase Auth user exists
      let authUser = null;
      try {
        authUser = await auth.getUser(uid);
        if (cleanName && !authUser.displayName) {
          await auth.updateUser(uid, { displayName: cleanName });
        }
      } catch {
        authUser = await auth.createUser({
          uid,
          displayName: cleanName || `রোগী (${cleanPhone.slice(-4)})`,
        });
      }

      // Ensure Firestore user document exists (never downgrade existing staff roles)
      const userRef = db
        .collection('hospitals')
        .doc(hospitalId)
        .collection('users')
        .doc(uid);
      const userSnap = await userRef.get();
      const existingUser = userSnap.exists ? userSnap.data() : null;
      const finalName = cleanName || existingUser?.name || authUser?.displayName || `রোগী (${cleanPhone.slice(-4)})`;
      const nowIso = new Date(now).toISOString();

      await userRef.set(
        {
          uid,
          mobile: cleanPhone,
          name: finalName,
          role: existingUser?.role || 'patient',
          approved: existingUser?.approved ?? false,
          isActive: existingUser?.isActive !== false,
          authProvider: existingUser?.authProvider || 'phone_otp',
          hospitalId,
          phoneVerified: true,
          lastLoginAt: nowIso,
          ...(existingUser ? {} : { createdAt: nowIso }),
        },
        { merge: true }
      );

      const customToken = await auth.createCustomToken(uid, {
        mobile: cleanPhone,
        authProvider: 'phone_otp',
      });

      return res.status(200).json({
        success: true,
        customToken,
        uid,
        mobile: cleanPhone,
        name: finalName,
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
        address: String(profile.address || '').trim().slice(0, 220),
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
