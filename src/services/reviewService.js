// src/services/reviewService.js
// ==================================================
// ⭐ Verified Patient Reviews Service
// ==================================================
// ✅ Only real booked patients can submit a review (verified via appointmentId or mobile)
// ✅ 1 Appointment = max 1 Review (docId = appointmentId prevents duplicate spam)
// ✅ No private mobile number stored inside public doctorReviews documents
// ✅ Admin Approval workflow: pending -> approved | hidden
// ==================================================
import {
  auth,
  db,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
} from '../firebase';

const DEFAULT_HOSPITAL_ID = 'alafiyah_main';

function toEnglishDigits(str) {
  const bn = '০১২৩৪৫৬৭৮৯';
  return String(str || '').replace(/[০-৯]/g, (d) => String(bn.indexOf(d)));
}

export function normalizeMobileVariants(raw) {
  const digits = toEnglishDigits(raw).replace(/[^0-9]/g, '');
  const variants = new Set();

  if (digits.startsWith('880') && digits.length === 13 && /^8801[3-9]\d{8}$/.test(digits)) {
    variants.add(digits);
    variants.add(`0${digits.slice(3)}`);
    variants.add(`+${digits}`);
  } else if (digits.startsWith('01') && digits.length === 11 && /^01[3-9]\d{8}$/.test(digits)) {
    variants.add(digits);
    variants.add(`88${digits}`);
    variants.add(`+88${digits}`);
  } else if (digits.startsWith('1') && digits.length === 10 && /^1[3-9]\d{8}$/.test(digits)) {
    variants.add(`0${digits}`);
    variants.add(`880${digits}`);
    variants.add(`+880${digits}`);
  }

  return Array.from(variants);
}

// ==================================================
// 📖 Get Approved Reviews for a Specific Doctor (Public)
// ==================================================
export async function getApprovedReviewsForDoctor(hospitalId = DEFAULT_HOSPITAL_ID, doctorId) {
  if (!doctorId) return { reviews: [], averageRating: 0, totalCount: 0 };

  const q = query(
    collection(db, 'hospitals', hospitalId, 'doctorReviews'),
    where('doctorId', '==', doctorId),
    where('status', '==', 'approved')
  );

  const snap = await getDocs(q);
  const reviews = snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

  const totalCount = reviews.length;
  const averageRating =
    totalCount > 0
      ? Number((reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / totalCount).toFixed(1))
      : 0;

  return { reviews, averageRating, totalCount };
}

// ==================================================
// 🔍 Verify Patient Appointment for Review (by appointmentId OR mobile)
// ==================================================
export async function verifyAppointmentById(hospitalId = DEFAULT_HOSPITAL_ID, doctorId, appointmentId) {
  if (!appointmentId) return { valid: false, reason: 'অ্যাপয়েন্টমেন্ট আইডি পাওয়া যায়নি।' };

  const apptSnap = await getDoc(
    doc(db, 'hospitals', hospitalId, 'appointments', appointmentId)
  );
  if (!apptSnap.exists()) {
    return { valid: false, reason: 'এই বুকিংটি পাওয়া যায়নি।' };
  }

  const appt = { id: apptSnap.id, ...apptSnap.data() };
  if (doctorId && appt.doctorId !== doctorId) {
    return { valid: false, reason: 'এই বুকিংটি অন্য ডাক্তারের জন্য করা হয়েছে।' };
  }

  if (appt.status === 'cancelled') {
    return { valid: false, reason: 'বাতিলকৃত বুকিংয়ের জন্য রিভিউ দেওয়া যায় না।' };
  }

  const existingReview = await getDoc(
    doc(db, 'hospitals', hospitalId, 'doctorReviews', appointmentId)
  );
  if (existingReview.exists()) {
    return {
      valid: false,
      alreadyReviewed: true,
      reason: 'আপনি ইতিমধ্যেই এই ভিজিটের জন্য রিভিউ দিয়েছেন। ধন্যবাদ!',
    };
  }

  return {
    valid: true,
    appointment: {
      id: appt.id,
      doctorId: appt.doctorId,
      doctorName: appt.doctorName || '',
      deptName: appt.doctorDept || '',
      patientName: appt.name || appt.nameEn || 'রোগী',
      visitDate: appt.bookingDate || '',
    },
  };
}

export async function verifyPatientBookingByMobile(
  hospitalId = DEFAULT_HOSPITAL_ID,
  doctorId,
  mobileInput
) {
  const variants = normalizeMobileVariants(mobileInput);
  if (variants.length === 0) {
    return { valid: false, reason: 'অনুগ্রহ করে সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (যেমন: 018XXXXXXXX)।' };
  }

  // Query appointments by mobile variants (max 3 variants)
  const q = query(
    collection(db, 'hospitals', hospitalId, 'appointments'),
    where('mobile', 'in', variants)
  );
  const snap = await getDocs(q);

  const matching = snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .filter((a) => a.doctorId === doctorId && a.status !== 'cancelled' && !a.isArchived)
    .sort((a, b) => {
      // Prioritize completed/checked-in/confirmed appointments first, then newest date
      const rank = { completed: 4, 'checked-in': 3, confirmed: 2, pending: 1 };
      const diff = (rank[b.status] || 0) - (rank[a.status] || 0);
      if (diff !== 0) return diff;
      return String(b.bookingDate || '').localeCompare(String(a.bookingDate || ''));
    });

  if (matching.length === 0) {
    return {
      valid: false,
      reason:
        'এই মোবাইল নম্বরে এই ডাক্তারের কোনো বুকিং পাওয়া যায়নি। শুধুমাত্র বুকিং করা রোগীরাই ভেরিফায়েড রিভিউ দিতে পারবেন।',
    };
  }

  // Find the first matching appointment that hasn't been reviewed yet
  for (const appt of matching) {
    const revSnap = await getDoc(
      doc(db, 'hospitals', hospitalId, 'doctorReviews', appt.id)
    );
    if (!revSnap.exists()) {
      return {
        valid: true,
        appointment: {
          id: appt.id,
          doctorId: appt.doctorId,
          doctorName: appt.doctorName || '',
          deptName: appt.doctorDept || '',
          patientName: appt.name || appt.nameEn || 'রোগী',
          visitDate: appt.bookingDate || '',
        },
      };
    }
  }

  return {
    valid: false,
    alreadyReviewed: true,
    reason: 'আপনার এই ডাক্তারের ভিজিটের রিভিউ ইতিমধ্যেই জমা দেওয়া হয়েছে। ধন্যবাদ!',
  };
}

// ==================================================
// ✍️ Submit Verified Review (status: 'pending' for Admin Approval)
// ==================================================
export async function submitVerifiedReview(
  hospitalId = DEFAULT_HOSPITAL_ID,
  { appointmentId, doctorId, doctorName, deptName, patientName, rating, comment, visitDate }
) {
  const intRating = Math.round(Number(rating));
  if (!appointmentId || !doctorId) {
    throw new Error('ভেরিফিকেশন তথ্য অসম্পূর্ণ।');
  }
  if (!intRating || intRating < 1 || intRating > 5) {
    throw new Error('অনুগ্রহ করে ১ থেকে ৫ স্টার রেটিং নির্বাচন করুন।');
  }

  const cleanName = String(patientName || '').trim().slice(0, 80);
  if (cleanName.length < 2) {
    throw new Error('রোগীর নাম অন্তত ২ অক্ষরের হতে হবে।');
  }

  const cleanComment = String(comment || '').trim().slice(0, 800);

  const reviewRef = doc(db, 'hospitals', hospitalId, 'doctorReviews', appointmentId);
  const existing = await getDoc(reviewRef);
  if (existing.exists()) {
    throw new Error('এই বুকিংয়ের রিভিউ ইতিমধ্যেই জমা দেওয়া হয়েছে।');
  }

  const payload = {
    appointmentId,
    doctorId,
    doctorName: String(doctorName || '').trim(),
    deptName: String(deptName || '').trim(),
    patientName: cleanName,
    rating: intRating,
    comment: cleanComment,
    visitDate: visitDate || '',
    verified: true,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  await setDoc(reviewRef, payload);
  return { id: appointmentId, ...payload };
}

// ==================================================
// 🛡️ Staff Moderation Functions
// ==================================================
export async function getAllReviewsForAdmin(hospitalId = DEFAULT_HOSPITAL_ID) {
  const snap = await getDocs(collection(db, 'hospitals', hospitalId, 'doctorReviews'));
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
}

// ==================================================
// 🔐 Submit Logged-In Review (Mobile OTP or Gmail -> Pending until Admin Approves)
// ==================================================
export async function submitLoggedInReview(
  hospitalId = DEFAULT_HOSPITAL_ID,
  { doctorId, doctorName, deptName, patientName, rating, comment }
) {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('রিভিউ দেওয়ার জন্য অনুগ্রহ করে প্রথমে লগইন করুন।');
  }
  const idToken = await currentUser.getIdToken();
  const res = await fetch('/api/notify-booking', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      action: 'review_submit',
      hospitalId,
      doctorId,
      doctorName,
      deptName,
      patientName,
      rating,
      comment,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    const err = new Error(data.error || 'রিভিউ জমা দিতে সমস্যা হয়েছে।');
    err.alreadyReviewed = Boolean(data.alreadyReviewed);
    throw err;
  }
  return data.review;
}

export async function getMyDoctorReviews(
  hospitalId = DEFAULT_HOSPITAL_ID,
  doctorId = ''
) {
  const currentUser = auth.currentUser;
  if (!currentUser) return [];
  try {
    const idToken = await currentUser.getIdToken();
    const res = await fetch('/api/notify-booking', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({
        action: 'my_reviews',
        hospitalId,
        doctorId,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success) return [];
    return Array.isArray(data.reviews) ? data.reviews : [];
  } catch {
    return [];
  }
}

export async function updateReviewStatus(
  hospitalId = DEFAULT_HOSPITAL_ID,
  reviewId,
  status,
  staffUser = null
) {
  const reviewRef = doc(db, 'hospitals', hospitalId, 'doctorReviews', reviewId);
  await updateDoc(reviewRef, {
    status,
    verified: status === 'approved',
    moderatedAt: new Date().toISOString(),
    moderatedBy: staffUser?.uid || 'admin',
    moderatedByName: staffUser?.name || staffUser?.email || 'Admin',
  });
}

export async function deleteReviewById(hospitalId = DEFAULT_HOSPITAL_ID, reviewId) {
  const reviewRef = doc(db, 'hospitals', hospitalId, 'doctorReviews', reviewId);
  await deleteDoc(reviewRef);
}
