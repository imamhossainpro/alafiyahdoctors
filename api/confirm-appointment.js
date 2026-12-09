// api/confirm-appointment.js
// ==================================================
// ✅ Confirm Appointment + Send Automas SMS & Patient Notification (Vercel Serverless)
// ==================================================
// ✅ POST /api/confirm-appointment (Staff Auth Protected)
// ==================================================
import {
  DEFAULT_HOSPITAL_ID,
  HOSPITAL_CONTACT,
  ensureFirebaseAdmin,
  formatDateShort,
  saveInAppNotification,
  sendSMS,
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
      appointmentId,
      customSerial,
      customDoctorTime,
      customNote,
    } = req.body || {};

    if (!appointmentId) {
      return res.status(400).json({ success: false, error: 'Missing appointmentId' });
    }

    const authCheck = await verifyStaffRequest(req, { hospitalId });
    if (!authCheck.ok) {
      return res.status(authCheck.status).json({ success: false, error: authCheck.error });
    }

    const { db } = ensureFirebaseAdmin();
    const apptRef = db
      .collection('hospitals')
      .doc(hospitalId)
      .collection('appointments')
      .doc(appointmentId);

    const apptDoc = await apptRef.get();
    if (!apptDoc.exists) {
      return res.status(404).json({ success: false, error: 'Appointment not found' });
    }

    const data = apptDoc.data();
    const updates = {
      status: 'confirmed',
      isRead: true,
      confirmedAt: new Date().toISOString(),
      confirmedBy: authCheck.user.uid || 'admin',
      confirmedByName: authCheck.user.name || authCheck.user.email || 'Admin',
    };
    if (customSerial !== undefined && customSerial !== '') updates.serialNo = customSerial;
    if (customDoctorTime) updates.doctorTime = customDoctorTime;
    if (customNote) updates.confirmNote = customNote;

    await apptRef.update(updates);

    const englishPatientName = data.nameEn || data.name || 'Patient';
    const englishDoctorName = data.doctorNameEn || data.doctorName || 'Doctor';
    const formattedDate = formatDateShort(data.bookingDate);
    const serial = customSerial || data.serialNo || '';
    const arrivalTime = customDoctorTime || data.doctorTime || 'As scheduled';

    // ✅ 1. Send SMS via Automas
    let smsResult = { sent: false, reason: 'No mobile' };
    if (data.mobile) {
      const smsText = `Assalamu Alaikum. Your appointment with ${englishDoctorName} at Al-Afiyah Hospital is confirmed.
Patient: ${englishPatientName}
Serial: ${serial}
Date: ${formattedDate}
Time: ${arrivalTime}
Contact: ${HOSPITAL_CONTACT}`;
      smsResult = await sendSMS(data.mobile, smsText);
    }

    // ✅ 2. In-app + FCM Push notification for patient (if logged-in user)
    if (data.userId) {
      await saveInAppNotification(
        data.userId,
        {
          title: 'বুকিং কনফার্ম হয়েছে ✅',
          body: `সিরিয়াল #${serial} · ${englishDoctorName} · ${formattedDate} (${arrivalTime})`,
          type: 'booking_confirmed',
        },
        { appointmentId, serialNo: String(serial) },
        hospitalId
      );

      try {
        const userRef = db.collection('hospitals').doc(hospitalId).collection('users').doc(data.userId);
        const userSnap = await userRef.get();
        if (userSnap.exists) {
          const u = userSnap.data();
          const tokens = Array.isArray(u.fcmTokens)
            ? u.fcmTokens.map((t) => (typeof t === 'string' ? t : t?.token)).filter(Boolean)
            : u.fcmToken
            ? [u.fcmToken]
            : [];

          await Promise.allSettled(
            tokens.map((token) =>
              sendToDevice(
                token,
                {
                  title: 'আপনার সিরিয়াল কনফার্ম হয়েছে ✅',
                  body: `সিরিয়াল #${serial} · ${englishDoctorName} · ${arrivalTime}`,
                },
                { type: 'BOOKING_CONFIRMED', appointmentId, url: '/my-bookings' }
              ).then(async (r) => {
                if (r.invalidToken) {
                  await userRef.update({ fcmTokens: FieldValue.arrayRemove(token) }).catch(() => {});
                }
              })
            )
          );
        }
      } catch {
        // non-critical
      }
    }

    return res.status(200).json({
      success: true,
      smsSent: smsResult.sent,
      smsError: smsResult.sent ? null : smsResult.reason,
      message: smsResult.sent
        ? 'Confirmed and SMS sent successfully'
        : 'Confirmed (SMS skipped or failed)',
    });
  } catch (error) {
    console.error('❌ confirm-appointment error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
}
