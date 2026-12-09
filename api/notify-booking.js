// api/notify-booking.js
// ==================================================
// 🔔 Trigger Admin Mobile Push on New Booking (Vercel Serverless)
// ==================================================
// ✅ POST /api/notify-booking
// ✅ Verifies the appointment actually exists in Firestore before pushing
// ==================================================
import {
  DEFAULT_HOSPITAL_ID,
  ensureFirebaseAdmin,
  sendAdminNewBookingPush,
} from './_lib/adminHelper.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  try {
    const { hospitalId = DEFAULT_HOSPITAL_ID, appointmentId } = req.body || {};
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
