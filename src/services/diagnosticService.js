// src/services/diagnosticService.js
// ==================================================
// 🧪 Diagnostic Bookings & Custom Price Settings Service
// ==================================================
import {
  db,
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
} from '../firebase';

const DEFAULT_HOSPITAL_ID = 'alafiyah_main';
const SETTINGS_CACHE_KEY = 'alafiyah_diag_settings_v1';
const SETTINGS_CACHE_TTL_MS = 10 * 60 * 1000;

function toEnglishDigits(str) {
  const bn = '০১২৩৪৫৬৭৮৯';
  return String(str || '').replace(/[০-৯]/g, (d) => String(bn.indexOf(d)));
}

export function normalizeBDMobile(raw) {
  const digits = toEnglishDigits(raw).replace(/[^0-9]/g, '');
  if (digits.startsWith('880') && digits.length === 13 && /^8801[3-9]\d{8}$/.test(digits)) {
    return `0${digits.slice(3)}`;
  }
  if (digits.startsWith('01') && digits.length === 11 && /^01[3-9]\d{8}$/.test(digits)) {
    return digits;
  }
  if (digits.startsWith('1') && digits.length === 10 && /^1[3-9]\d{8}$/.test(digits)) {
    return `0${digits}`;
  }
  return '';
}

// ==================================================
// 📥 Submit Public Diagnostic / Home Sample / Package Booking
// ==================================================
export async function submitDiagnosticBooking(
  hospitalId = DEFAULT_HOSPITAL_ID,
  {
    patientName,
    mobile,
    bookingType = 'hospital_visit', // 'hospital_visit' | 'home_sample' | 'package'
    preferredDate = '',
    preferredTime = 'সকাল (৮:০০ - ১১:০০)',
    address = '',
    serviceName = '',
    selectedTests = [],
    packageTitle = '',
    notes = '',
  }
) {
  const cleanName = String(patientName || '').trim().slice(0, 80);
  if (cleanName.length < 2) {
    throw new Error('অনুগ্রহ করে রোগীর পূর্ণ নাম লিখুন।');
  }

  const cleanMobile = normalizeBDMobile(mobile);
  if (!cleanMobile) {
    throw new Error('অনুগ্রহ করে সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (যেমন: 018XXXXXXXX)।');
  }

  if (bookingType === 'home_sample' && String(address || '').trim().length < 5) {
    throw new Error('হোম স্যাম্পল কালেকশনের জন্য অনুগ্রহ করে পূর্ণ ঠিকানা লিখুন।');
  }

  const allowedTypes = ['hospital_visit', 'home_sample', 'package'];
  const safeType = allowedTypes.includes(bookingType) ? bookingType : 'hospital_visit';

  const payload = {
    patientName: cleanName,
    mobile: cleanMobile,
    bookingType: safeType,
    preferredDate: String(preferredDate || '').trim(),
    preferredTime: String(preferredTime || '').trim(),
    address: String(address || '').trim().slice(0, 300),
    serviceName: String(serviceName || '').trim().slice(0, 120),
    selectedTests: Array.isArray(selectedTests) ? selectedTests.slice(0, 25) : [],
    packageTitle: String(packageTitle || '').trim().slice(0, 120),
    notes: String(notes || '').trim().slice(0, 500),
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  const docRef = await addDoc(
    collection(db, 'hospitals', hospitalId, 'diagnosticBookings'),
    payload
  );

  return { id: docRef.id, ...payload };
}

// ==================================================
// 🛡️ Admin Diagnostic Bookings Management
// ==================================================
export async function getDiagnosticBookings(hospitalId = DEFAULT_HOSPITAL_ID) {
  const snap = await getDocs(
    collection(db, 'hospitals', hospitalId, 'diagnosticBookings')
  );
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
}

export async function updateDiagnosticBookingStatus(
  hospitalId = DEFAULT_HOSPITAL_ID,
  bookingId,
  status,
  staffUser = null
) {
  await updateDoc(doc(db, 'hospitals', hospitalId, 'diagnosticBookings', bookingId), {
    status,
    updatedAt: new Date().toISOString(),
    updatedBy: staffUser?.uid || 'admin',
    updatedByName: staffUser?.name || staffUser?.email || 'Admin',
  });
}

export async function deleteDiagnosticBooking(hospitalId = DEFAULT_HOSPITAL_ID, bookingId) {
  await deleteDoc(doc(db, 'hospitals', hospitalId, 'diagnosticBookings', bookingId));
}

// ==================================================
// ⚙️ Optional Custom Prices & Discount Settings (Cached)
// ==================================================
export async function getDiagnosticSettings(hospitalId = DEFAULT_HOSPITAL_ID, { force = false } = {}) {
  if (!force && typeof localStorage !== 'undefined') {
    try {
      const raw = localStorage.getItem(SETTINGS_CACHE_KEY);
      if (raw) {
        const cached = JSON.parse(raw);
        if (cached?.ts && Date.now() - cached.ts < SETTINGS_CACHE_TTL_MS && cached.data) {
          return cached.data;
        }
      }
    } catch {
      // ignore
    }
  }

  try {
    const snap = await getDoc(doc(db, 'hospitals', hospitalId, 'diagnosticSettings', 'data'));
    const data = snap.exists()
      ? snap.data()
      : { discountBannerText: 'সকল প্যাথলজি ও ডায়াগনস্টিক পরীক্ষায় আকর্ষণীয় ডিসকাউন্ট!', testPrices: {}, packagePrices: {}, hiddenSlugs: [] };

    try {
      localStorage.setItem(SETTINGS_CACHE_KEY, JSON.stringify({ ts: Date.now(), data }));
    } catch {
      // ignore
    }
    return data;
  } catch {
    return { discountBannerText: 'সকল প্যাথলজি ও ডায়াগনস্টিক পরীক্ষায় আকর্ষণীয় ডিসকাউন্ট!', testPrices: {}, packagePrices: {}, hiddenSlugs: [] };
  }
}

export async function saveDiagnosticSettings(hospitalId = DEFAULT_HOSPITAL_ID, settings) {
  const payload = {
    discountBannerText: String(settings?.discountBannerText || '').trim(),
    testPrices: settings?.testPrices || {},
    packagePrices: settings?.packagePrices || {},
    hiddenSlugs: Array.isArray(settings?.hiddenSlugs) ? settings.hiddenSlugs : [],
    updatedAt: new Date().toISOString(),
  };
  await setDoc(doc(db, 'hospitals', hospitalId, 'diagnosticSettings', 'data'), payload, { merge: true });
  try {
    localStorage.setItem(SETTINGS_CACHE_KEY, JSON.stringify({ ts: Date.now(), data: payload }));
  } catch {
    // ignore
  }
  return payload;
}
