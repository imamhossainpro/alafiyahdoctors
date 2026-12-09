// api/send-promo.js
// ==================================================
// 📢 Send Promotional Push & In-App Notification (Vercel Serverless)
// ==================================================
// ✅ POST /api/send-promo (Admin Auth Protected)
// ==================================================
import {
  ADMIN_ROLES,
  STAFF_ROLES,
  DEFAULT_HOSPITAL_ID,
  ensureFirebaseAdmin,
  saveInAppNotification,
  sendToDevice,
  verifyStaffRequest,
  FieldValue,
} from './_lib/adminHelper.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  try {
    const {
      hospitalId = DEFAULT_HOSPITAL_ID,
      title,
      body,
    } = req.body || {};

    if (!title || !body) {
      return res.status(400).json({ success: false, error: 'Title ও Body আবশ্যক' });
    }

    const authCheck = await verifyStaffRequest(req, { roles: ADMIN_ROLES, hospitalId });
    if (!authCheck.ok) {
      return res.status(authCheck.status).json({ success: false, error: authCheck.error });
    }

    const { db } = ensureFirebaseAdmin();
    const usersSnap = await db
      .collection('hospitals')
      .doc(hospitalId)
      .collection('users')
      .where('approved', '==', true)
      .get();

    let inAppCount = 0;
    let pushCount = 0;

    const tasks = usersSnap.docs.map(async (userDoc) => {
      const u = userDoc.data();
      // ✅ অ্যাডমিন/স্টাফদের প্রোমোশনাল নোটিফিকেশন পাঠানো হবে না (শুধু রোগী/সাধারণ ইউজারদের জন্য)
      if (u.isActive === false || STAFF_ROLES.includes(u.role)) return;

      await saveInAppNotification(
        userDoc.id,
        { title: title.trim(), body: body.trim(), type: 'promo' },
        { isPromo: true },
        hospitalId
      );
      inAppCount++;

      const tokens = Array.isArray(u.fcmTokens)
        ? u.fcmTokens.map((t) => (typeof t === 'string' ? t : t?.token)).filter(Boolean)
        : u.fcmToken
        ? [u.fcmToken]
        : [];

      if (tokens.length > 0) {
        const pushResults = await Promise.allSettled(
          tokens.map((token) =>
            sendToDevice(
              token,
              { title: title.trim(), body: body.trim() },
              { type: 'PROMO', url: '/' }
            ).then(async (r) => {
              if (r.invalidToken) {
                await userDoc.ref.update({ fcmTokens: FieldValue.arrayRemove(token) }).catch(() => {});
              }
              return r;
            })
          )
        );
        pushCount += pushResults.filter((r) => r.status === 'fulfilled' && r.value?.success).length;
      }
    });

    await Promise.allSettled(tasks);

    return res.status(200).json({
      success: true,
      sent: inAppCount,
      pushSent: pushCount,
    });
  } catch (error) {
    console.error('❌ send-promo error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
}
