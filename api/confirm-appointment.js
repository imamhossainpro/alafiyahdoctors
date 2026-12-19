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
  sendSMS,
  verifyStaffRequest,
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
    const cleanSerial =
      customSerial !== undefined && customSerial !== null
        ? String(customSerial).trim()
        : '';
    const updates = {
      status: 'confirmed',
      isRead: true,
      serialConfirmed: true,
      confirmedAt: new Date().toISOString(),
      confirmedBy: authCheck.user.uid || 'admin',
      confirmedByName: authCheck.user.name || authCheck.user.email || 'Admin',
    };
    if (cleanSerial !== '') {
      updates.serialNo = cleanSerial;
      updates.confirmedSerialNo = cleanSerial;
    } else if (data.serialNo !== undefined && data.serialNo !== '') {
      updates.confirmedSerialNo = String(data.serialNo);
    }
    if (customDoctorTime) updates.doctorTime = customDoctorTime;
    if (customNote) updates.confirmNote = customNote;

    await apptRef.update(updates);

    const englishPatientName = data.nameEn || data.name || 'Patient';
    const englishDoctorName = data.doctorNameEn || data.doctorName || 'Doctor';
    const formattedDate = formatDateShort(data.bookingDate);
    const serial = customSerial || data.serialNo || '';
    const arrivalTime = customDoctorTime || data.doctorTime || 'As scheduled';

    // ✅ 1. Send SMS via Automas (রোগীকে কোনো অ্যাপ/পুশ বুকিং নোটিফিকেশন পাঠানো হবে না)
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
