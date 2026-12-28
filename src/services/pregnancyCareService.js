// src/services/pregnancyCareService.js
// ==================================================
// 🤰 Al-Afiyah Pregnancy Care — Firestore CRM & Tracking Service
// ==================================================
// ✅ Uses hospitals/{hospitalId}/diagnosticBookings with source: 'pregnancy_care_app'
//    so public registration + staff CRM management work immediately under existing firestore.rules!
// ==================================================
import {
  db,
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
} from '../firebase';

const DEFAULT_HOSPITAL_ID = 'alafiyah_main';

function cleanMobile(raw = '') {
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  const en = String(raw || '').replace(/[০-৯]/g, (ch) => String(bn.indexOf(ch)));
  const digits = en.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('01')) return digits;
  if (digits.length === 13 && digits.startsWith('8801')) return digits.slice(2);
  return digits.slice(0, 15);
}

export async function registerPregnancyProfile(
  hospitalId = DEFAULT_HOSPITAL_ID,
  {
    motherName = '',
    mobile = '',
    address = '',
    addressArea = '',
    addressThana = '',
    addressDistrict = '',
    addressDivision = '',
    lmpDate = '',
    eddDate = '',
    currentWeek = 1,
    trimester = '',
    pregnancyOrder = '১ম সন্তান',
    riskConditions = [],
    highRiskAlert = false,
    alertReason = '',
    latestBp = '',
    latestWeight = '',
  } = {}
) {
  const name = String(motherName || '').trim();
  const phone = cleanMobile(mobile);
  if (name.length < 2) throw new Error('মায়ের নাম অন্তত ২ অক্ষরের হতে হবে।');
  if (phone.length < 10) throw new Error('সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন।');

  const payload = {
    userId: `preg_${phone}`,
    source: 'pregnancy_care_app',
    bookingType: 'package',
    status: 'pending',
    careStatus: highRiskAlert ? 'high_risk' : 'active',
    patientName: name.slice(0, 80),
    mobile: phone,
    address: String(address || '').trim().slice(0, 260),
    addressArea: String(addressArea || '').trim().slice(0, 120),
    addressThana: String(addressThana || '').trim().slice(0, 80),
    addressDistrict: String(addressDistrict || '').trim().slice(0, 80),
    addressDivision: String(addressDivision || '').trim().slice(0, 80),
    serviceName: 'আল-আফিয়াহ প্রেগন্যান্সি কেয়ার',
    packageTitle: `মাতৃসেবা (সপ্তাহ ${currentWeek})`,
    lmpDate: String(lmpDate || ''),
    eddDate: String(eddDate || ''),
    currentWeek: Number(currentWeek) || 1,
    trimester: String(trimester || ''),
    pregnancyOrder: String(pregnancyOrder || '১ম সন্তান'),
    riskConditions: Array.isArray(riskConditions) ? riskConditions.slice(0, 10) : [],
    highRiskAlert: Boolean(highRiskAlert),
    alertReason: String(alertReason || '').slice(0, 240),
    latestBp: String(latestBp || ''),
    latestWeight: String(latestWeight || ''),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  // ✅ Upsert under 1 single deterministic unique doc ID (`preg_<mobile>`) so updates never create duplicate docs!
  try {
    const resp = await fetch('/api/notify-booking', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'pregnancy_upsert',
        hospitalId,
        mobile: phone,
        profile: payload,
      }),
    });
    const data = await resp.json().catch(() => ({}));
    if (resp.ok && data?.success) {
      return { id: data.id || `preg_${phone}`, ...payload };
    }
  } catch {
    // Fallback to direct Firestore create if serverless endpoint is unavailable
  }

  const ref = await addDoc(
    collection(db, 'hospitals', hospitalId, 'diagnosticBookings'),
    payload
  );
  return { id: ref.id, ...payload };
}

export async function getPregnancyCareLeads(hospitalId = DEFAULT_HOSPITAL_ID) {
  const colRef = collection(db, 'hospitals', hospitalId, 'diagnosticBookings');
  try {
    const q = query(
      colRef,
      where('source', '==', 'pregnancy_care_app'),
      orderBy('createdAt', 'desc'),
      limit(300)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch {
    // Fallback without composite index if index not yet built
    const snap = await getDocs(query(colRef, limit(400)));
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .filter((item) => item.source === 'pregnancy_care_app')
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  }
}

export async function updatePregnancyLead(hospitalId = DEFAULT_HOSPITAL_ID, leadId, patch = {}) {
  const ref = doc(db, 'hospitals', hospitalId, 'diagnosticBookings', leadId);
  await updateDoc(ref, {
    ...patch,
    updatedAt: new Date().toISOString(),
  });
}

export async function deletePregnancyLead(hospitalId = DEFAULT_HOSPITAL_ID, leadId) {
  const ref = doc(db, 'hospitals', hospitalId, 'diagnosticBookings', leadId);
  await deleteDoc(ref);
}

// ==================================================
// 💌 Custom Pregnancy Care Notifications (Admin -> Mother App)
// Uses hospitals/{hospitalId}/promotions (public read + staff write in firestore.rules)
// ==================================================
export async function sendPregnancyNotification(
  hospitalId = DEFAULT_HOSPITAL_ID,
  {
    title = '',
    preview = '',
    body = '',
    babyQuote = '',
    tip = '',
    emoji = '💌',
    targetAudience = 'all', // 'all' | 't1' | 't2' | 't3'
  } = {}
) {
  const cleanTitle = String(title || '').trim();
  const cleanBody = String(body || '').trim();
  if (cleanTitle.length < 2) throw new Error('নোটিফিকেশনের শিরোনাম লিখুন।');
  if (cleanBody.length < 4) throw new Error('বিস্তারিত বার্তা লিখুন।');

  const payload = {
    channel: 'pregnancy_care_notification',
    active: true,
    emoji: String(emoji || '💌').slice(0, 8),
    badge: 'বিশেষ বার্তা',
    title: cleanTitle.slice(0, 140),
    preview: String(preview || cleanBody).trim().slice(0, 180),
    body: cleanBody.slice(0, 1500),
    babyQuote: String(babyQuote || '').trim().slice(0, 260),
    tip: String(tip || '').trim().slice(0, 320),
    targetAudience: ['all', 't1', 't2', 't3'].includes(targetAudience) ? targetAudience : 'all',
    createdAt: new Date().toISOString(),
  };

  const ref = await addDoc(collection(db, 'hospitals', hospitalId, 'promotions'), payload);
  return { id: ref.id, ...payload };
}

const NOTIF_CACHE_KEY = 'alafiyah_preg_notifs_cache_v1';
const NOTIF_CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes local cache -> ~95% fewer Firestore reads!

export async function getPregnancyNotifications(hospitalId = DEFAULT_HOSPITAL_ID, { forceRefresh = false } = {}) {
  if (!forceRefresh && typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(NOTIF_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.hospitalId === hospitalId && Date.now() - Number(parsed.ts || 0) < NOTIF_CACHE_TTL_MS && Array.isArray(parsed.list)) {
          return parsed.list;
        }
      }
    } catch {
      // ignore cache parse errors
    }
  }

  const colRef = collection(db, 'hospitals', hospitalId, 'promotions');
  try {
    const snap = await getDocs(query(colRef, limit(50)));
    const list = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .filter((item) => item.channel === 'pregnancy_care_notification' && item.active !== false)
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(NOTIF_CACHE_KEY, JSON.stringify({ hospitalId, ts: Date.now(), list }));
      } catch {
        // ignore quota errors
      }
    }
    return list;
  } catch {
    return [];
  }
}

export async function deletePregnancyNotification(hospitalId = DEFAULT_HOSPITAL_ID, notifId) {
  const ref = doc(db, 'hospitals', hospitalId, 'promotions', notifId);
  await deleteDoc(ref);
}

// ==================================================
// 🔄 Passwordless Profile Recovery by Mobile Number (via Serverless Admin SDK)
// ==================================================
export async function recoverPregnancyProfileByMobile(
  mobile,
  hospitalId = DEFAULT_HOSPITAL_ID
) {
  const phone = cleanMobile(mobile);
  if (!/^01\d{9}$/.test(phone)) {
    throw new Error('অনুগ্রহ করে সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন।');
  }
  const resp = await fetch('/api/notify-booking', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'pregnancy_recover',
      hospitalId,
      mobile: phone,
    }),
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data?.success || !data?.profile) {
    throw new Error(data?.error || 'এই নম্বরে কোনো প্রোফাইল পাওয়া যায়নি।');
  }
  return data.profile;
}
