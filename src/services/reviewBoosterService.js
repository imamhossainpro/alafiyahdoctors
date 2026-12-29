// src/services/reviewBoosterService.js
// ==================================================
// ⭐ Google Maps 5-Star Review Booster & Private Feedback Shield Service
// ==================================================
// ✅ 4-5★ happy patients -> saved + directed straight to Al-Afiyah Google Maps Review
// ✅ 1-3★ unhappy patients -> private complaint saved (status='pending', privateOnly=true)
//    so public users can NEVER read it and only Admin/Super Admin sees it in dashboard
// ✅ Uses existing published Firestore rules (doctorReviews + displaySettings/reviewBooster)
// ==================================================
import {
  db,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  getDocs,
} from '../firebase';

export const DEFAULT_HOSPITAL_ID = 'alafiyah_main';
export const PUBLIC_SITE_ORIGIN = 'https://doctors.alafiyahhospital.com';

// Official Al-Afiyah Hospital & Diagnostic Centre Limited Google Maps CID
export const DEFAULT_GOOGLE_REVIEW_URL =
  'https://maps.google.com/?cid=15020624792634552990';

export const PRIVATE_COMPLAINT_CATEGORIES = [
  'অপেক্ষার সময় বেশি',
  'রিসিপশন / স্টাফ আচরণ',
  'ল্যাব / রিপোর্ট বিলম্ব',
  'ডাক্তার চেম্বার / সিরিয়াল',
  'পরিচ্ছন্নতা / পরিবেশ',
  'বিল / খরচ সংক্রান্ত',
  'অন্যান্য',
];

export function normalizeWhatsAppBD(phone = '') {
  const bn = {
    '০': '0',
    '১': '1',
    '২': '2',
    '৩': '3',
    '৪': '4',
    '৫': '5',
    '৬': '6',
    '৭': '7',
    '৮': '8',
    '৯': '9',
  };
  const digits = String(phone || '')
    .replace(/[০-৯]/g, (d) => bn[d] || d)
    .replace(/\D/g, '');
  if (digits.startsWith('8801') && digits.length === 13) return digits;
  if (digits.startsWith('01') && digits.length === 11) return `88${digits}`;
  if (digits.startsWith('1') && digits.length === 10) return `880${digits}`;
  return digits;
}

export function buildFeedbackLink(appointmentId = '', extras = {}) {
  const origin =
    typeof window !== 'undefined' && window.location?.origin?.includes('alafiyahhospital.com')
      ? window.location.origin
      : PUBLIC_SITE_ORIGIN;

  const base = appointmentId
    ? `${origin}/feedback/${encodeURIComponent(appointmentId)}`
    : `${origin}/feedback`;

  const params = new URLSearchParams();
  if (!appointmentId) {
    if (extras.patientName) params.set('name', extras.patientName);
    if (extras.doctorName) params.set('doctor', extras.doctorName);
    if (extras.deptName) params.set('dept', extras.deptName);
  }
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

export function buildReviewRequestWhatsAppMessage({
  patientName = '',
  doctorName = '',
  appointmentId = '',
}) {
  const link = buildFeedbackLink(appointmentId, { patientName, doctorName });
  const greeting = patientName ? `আসসালামু আলাইকুম ${patientName},` : 'আসসালামু আলাইকুম,';
  const docLine = doctorName
    ? `আল-আফিয়াহ হসপিটালে *${doctorName}*-এর সেবা গ্রহণ করার জন্য আপনাকে আন্তরিক ধন্যবাদ।`
    : 'আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টারের সেবা গ্রহণ করার জন্য আপনাকে আন্তরিক ধন্যবাদ।';

  return [
    greeting,
    docLine,
    '',
    'আমাদের সেবার মান আরও উন্নত করতে আপনার মূল্যবান মতামত (মাত্র ১০ সেকেন্ড লাগবে) নিচের লিংকে গিয়ে জানান:',
    `⭐ ${link}`,
    '',
    'আপনার সুস্থতা কামনা করছি।',
    '— আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রাম',
  ].join('\n');
}

export function openReviewRequestWhatsApp({
  mobile = '',
  patientName = '',
  doctorName = '',
  appointmentId = '',
}) {
  const message = buildReviewRequestWhatsAppMessage({
    patientName,
    doctorName,
    appointmentId,
  });
  const waNum = normalizeWhatsAppBD(mobile);
  const url = waNum
    ? `https://wa.me/${waNum}?text=${encodeURIComponent(message)}`
    : `https://wa.me/?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
  return { url, message };
}

// ==================================================
// ⚙️ Publicly Readable Config (displaySettings/reviewBooster)
// ==================================================
export async function getReviewBoosterConfig(hospitalId = DEFAULT_HOSPITAL_ID) {
  try {
    const snap = await getDoc(
      doc(db, 'hospitals', hospitalId, 'displaySettings', 'reviewBooster')
    );
    if (snap.exists()) {
      const data = snap.data() || {};
      return {
        googleReviewUrl:
          String(data.googleReviewUrl || '').trim() || DEFAULT_GOOGLE_REVIEW_URL,
        autoRedirectDelaySec: Number(data.autoRedirectDelaySec) || 4,
        updatedAt: data.updatedAt || null,
      };
    }
  } catch (err) {
    console.warn('⚠️ getReviewBoosterConfig fallback:', err?.message);
  }
  return {
    googleReviewUrl: DEFAULT_GOOGLE_REVIEW_URL,
    autoRedirectDelaySec: 4,
    updatedAt: null,
  };
}

export async function saveReviewBoosterConfig(
  hospitalId = DEFAULT_HOSPITAL_ID,
  { googleReviewUrl, autoRedirectDelaySec = 4 },
  user = null
) {
  const cleanUrl = String(googleReviewUrl || '').trim() || DEFAULT_GOOGLE_REVIEW_URL;
  await setDoc(
    doc(db, 'hospitals', hospitalId, 'displaySettings', 'reviewBooster'),
    {
      googleReviewUrl: cleanUrl,
      autoRedirectDelaySec: Math.max(0, Math.min(15, Number(autoRedirectDelaySec) || 4)),
      updatedAt: new Date().toISOString(),
      updatedBy: user?.email || user?.name || user?.uid || 'admin',
    },
    { merge: true }
  );
  return { googleReviewUrl: cleanUrl };
}

// ==================================================
// ✍️ Submit Smart Feedback (4-5★ Google Maps | 1-3★ Private Shield)
// ==================================================
export async function submitSmartFeedback(
  hospitalId = DEFAULT_HOSPITAL_ID,
  {
    appointmentId = '',
    doctorId = '',
    doctorName = '',
    deptName = '',
    patientName = '',
    patientMobile = '',
    visitDate = '',
    rating = 0,
    comment = '',
    complaintCategory = '',
    wantsCallback = true,
  }
) {
  const intRating = Math.round(Number(rating));
  if (!intRating || intRating < 1 || intRating > 5) {
    throw new Error('অনুগ্রহ করে ১ থেকে ৫ স্টার রেটিং নির্বাচন করুন।');
  }

  const cleanName = String(patientName || '').trim().slice(0, 80);
  if (cleanName.length < 2) {
    throw new Error('অনুগ্রহ করে আপনার নাম লিখুন (কমপক্ষে ২ অক্ষর)।');
  }

  const isHappy = intRating >= 4;
  const cleanComment = String(comment || '').trim().slice(0, 800);
  const cleanMobile = String(patientMobile || '').trim().slice(0, 20);

  // Build unique docId matching firestore.rules (appointmentId == reviewId)
  const docId = appointmentId
    ? String(appointmentId).trim()
    : `fb_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  const reviewRef = doc(db, 'hospitals', hospitalId, 'doctorReviews', docId);

  // If appointment already has a review doc, fall back to a unique feedback suffix
  let finalDocId = docId;
  let finalRef = reviewRef;
  try {
    const existing = await getDoc(reviewRef);
    if (existing.exists()) {
      finalDocId = `${docId}_fb_${Date.now().toString(36)}`;
      finalRef = doc(db, 'hospitals', hospitalId, 'doctorReviews', finalDocId);
    }
  } catch {
    // ignore read race on non-existing doc
  }

  const payload = {
    appointmentId: finalDocId,
    sourceAppointmentId: appointmentId || '',
    doctorId: String(doctorId || 'hospital_general').trim() || 'hospital_general',
    doctorName: String(doctorName || 'আল-আফিয়াহ হসপিটাল (সাধারণ সেবা)').trim(),
    deptName: String(deptName || '').trim(),
    patientName: cleanName,
    rating: intRating,
    comment: cleanComment,
    visitDate: visitDate || new Date().toISOString().slice(0, 10),
    verified: Boolean(appointmentId),
    status: 'pending',
    // Smart Review Booster metadata
    funnelSource: 'review_booster',
    route: isHappy ? 'google_maps' : 'private_complaint',
    privateOnly: !isHappy,
    googleRedirected: isHappy,
    complaintCategory: !isHappy ? String(complaintCategory || 'অন্যান্য') : '',
    patientMobile: !isHappy ? cleanMobile : '',
    wantsCallback: !isHappy ? Boolean(wantsCallback) : false,
    resolved: false,
    resolutionNote: '',
    createdAt: new Date().toISOString(),
  };

  await setDoc(finalRef, payload);
  return { id: finalDocId, isHappy, ...payload };
}

// ==================================================
// 🛡️ Admin Inbox Helpers
// ==================================================
export async function getAllBoosterFeedback(hospitalId = DEFAULT_HOSPITAL_ID) {
  const snap = await getDocs(collection(db, 'hospitals', hospitalId, 'doctorReviews'));
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .filter((item) => item.funnelSource === 'review_booster' || item.privateOnly === true)
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
}

export async function markPrivateFeedbackResolved(
  hospitalId = DEFAULT_HOSPITAL_ID,
  feedbackId,
  { resolved = true, resolutionNote = '' },
  user = null
) {
  await updateDoc(doc(db, 'hospitals', hospitalId, 'doctorReviews', feedbackId), {
    resolved: Boolean(resolved),
    resolutionNote: String(resolutionNote || '').trim().slice(0, 400),
    resolvedAt: resolved ? new Date().toISOString() : null,
    resolvedBy: resolved ? user?.name || user?.email || 'Admin' : null,
  });
}

export async function deleteBoosterFeedback(hospitalId = DEFAULT_HOSPITAL_ID, feedbackId) {
  await deleteDoc(doc(db, 'hospitals', hospitalId, 'doctorReviews', feedbackId));
}
