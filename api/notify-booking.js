// api/notify-booking.js
// ==================================================
// 🔔 Trigger Admin Mobile Push on New Booking (Vercel Serverless)
// ==================================================
// ✅ POST /api/notify-booking
//    - Normal mode: { hospitalId, appointmentId } → verifies booking exists & pushes to admins
//    - Test mode (Staff Auth required): { testMode: true, token? } → sends test push to caller's device
// ==================================================
import {
  DEFAULT_HOSPITAL_ID,
  ensureFirebaseAdmin,
  sendAdminNewBookingPush,
  sendToDevice,
  verifyStaffRequest,
} from './_lib/adminHelper.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  try {
    const { action, mobile, hospitalId = DEFAULT_HOSPITAL_ID, appointmentId, testMode, token } = req.body || {};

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
      const snap = await db
        .collection('hospitals')
        .doc(hospitalId)
        .collection('diagnosticBookings')
        .where('mobile', '==', cleanPhone)
        .limit(20)
        .get();

      const matches = snap.docs
        .map((d) => d.data())
        .filter((d) => d.source === 'pregnancy_care_app' && d.lmpDate)
        .sort((a, b) => String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || '')));

      if (matches.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'এই মোবাইল নম্বরে কোনো আগের প্রোফাইল পাওয়া যায়নি। অনুগ্রহ করে নতুন রেজিস্ট্রেশন করুন।',
        });
      }

      const latest = matches[0];
      return res.status(200).json({
        success: true,
        profile: {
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
