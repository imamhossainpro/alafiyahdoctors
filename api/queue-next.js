// api/queue-next.js
// ==================================================
// 📢 Queue Next Patient Push Notification (Vercel Serverless)
// ==================================================
// ✅ POST /api/queue-next (Staff Auth Protected)
// ==================================================
import {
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
      doctorId,
      date,
      nextSerial,
    } = req.body || {};

    if (!doctorId || !date || !nextSerial) {
      return res.status(400).json({ success: false, error: 'Missing doctorId, date, or nextSerial' });
    }

    const authCheck = await verifyStaffRequest(req, { hospitalId });
    if (!authCheck.ok) {
      return res.status(authCheck.status).json({ success: false, error: authCheck.error });
    }

    const { db } = ensureFirebaseAdmin();
    const snapshot = await db
      .collection('hospitals')
      .doc(hospitalId)
      .collection('appointments')
      .where('doctorId', '==', doctorId)
      .where('bookingDate', '==', date)
      .where('serialNo', '==', nextSerial)
      .limit(1)
      .get();

    if (snapshot.empty) {
      return res.status(200).json({ success: false, error: 'No appointment found for this serial' });
    }

    const appointment = snapshot.docs[0].data();
    const userId = appointment.userId;
    if (!userId) {
      return res.status(200).json({ success: false, error: 'Patient has no linked user account' });
    }

    const userRef = db.collection('hospitals').doc(hospitalId).collection('users').doc(userId);
    const userDoc = await userRef.get();
    if (!userDoc.exists) {
      return res.status(200).json({ success: false, error: 'User not found' });
    }

    const userData = userDoc.data();
    const fcmTokens = Array.isArray(userData.fcmTokens)
      ? userData.fcmTokens.map((t) => (typeof t === 'string' ? t : t?.token)).filter(Boolean)
      : userData.fcmToken
      ? [userData.fcmToken]
      : [];

    let fcmSent = 0;
    if (fcmTokens.length > 0) {
      const results = await Promise.allSettled(
        fcmTokens.map((token) =>
          sendToDevice(
            token,
            {
              title: 'আপনার সিরিয়াল এখন! 🔔',
              body: `সিরিয়াল #${nextSerial} — অনুগ্রহ করে চেম্বারে উপস্থিত হোন`,
            },
            { type: 'QUEUE_UPDATE', mySerial: String(nextSerial), url: '/my-bookings' }
          ).then(async (r) => {
            if (r.invalidToken) {
              await userRef.update({ fcmTokens: FieldValue.arrayRemove(token) }).catch(() => {});
            }
            return r;
          })
        )
      );
      fcmSent = results.filter((r) => r.status === 'fulfilled' && r.value?.success).length;
    }

    await saveInAppNotification(
      userId,
      {
        title: 'আপনার সিরিয়াল এখন! 🔔',
        body: `সিরিয়াল #${nextSerial} — অনুগ্রহ করে চেম্বারে উপস্থিত হোন`,
        type: 'queue_update',
      },
      { serialNo: String(nextSerial) },
      hospitalId
    );

    return res.status(200).json({ success: true, fcmSent });
  } catch (error) {
    console.error('❌ queue-next error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
}
