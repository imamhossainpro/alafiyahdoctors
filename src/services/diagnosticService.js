// src/services/diagnosticService.js
// ==================================================
// 🧪 Diagnostic Bookings & Full CMS Catalog Settings Service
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
import {
  DIAGNOSTIC_SERVICES,
  DIAGNOSTIC_TESTS,
  HEALTH_PACKAGES,
  DIAGNOSTIC_FAQS,
} from '../data/diagnosticsData';

const DEFAULT_HOSPITAL_ID = 'alafiyah_main';
const SETTINGS_CACHE_KEY = 'alafiyah_diag_settings_v2';
const SETTINGS_CACHE_TTL_MS = 5 * 60 * 1000;

export const DEFAULT_DIAGNOSTIC_SETTINGS = {
  discountBannerText: 'সকল প্যাথলজি, রেডিওলজি ও হেলথ চেকআপ প্যাকেজে বিশেষ ডিসকাউন্ট',
  heroTitle: 'নির্ভুল রোগ নির্ণয়ে আল-আফিয়াহ আধুনিক ডায়াগনস্টিক',
  heroSubtitle:
    'চট্টগ্রাম বাকলিয়ায় অটোমেটেড ল্যাবরেটরি, ডিজিটাল এক্স-রে, 4D আল্ট্রাসনোগ্রাফি, ইসিজি, ইকো ও বাসা থেকে নিরাপদ স্যাম্পল কালেকশন—সব এক ছাদের নিচে।',
  reportBannerTitle: 'একই দিনে রাত ৮টায় রিপোর্ট',
  reportBannerText: 'বেশিরভাগ রুটিন পরীক্ষার রিপোর্ট একই দিনে রাত ৮টায় প্রদান করা হয়।',
  reportPortalUrl: 'http://103.121.38.138:8080/ords/f?p=ONL:ONLINE',
  embedReportPortal: false,
  testPrices: {},
  packagePrices: {},
  hiddenSlugs: [],
  services: null, // null => use DIAGNOSTIC_SERVICES defaults
  tests: null, // null => use DIAGNOSTIC_TESTS defaults
  packages: null, // null => use HEALTH_PACKAGES defaults
  faqs: null, // null => use DIAGNOSTIC_FAQS defaults
};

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
// 🧩 Resolve Merged Diagnostic Catalog (Firestore overrides + defaults)
// ==================================================
export function resolveDiagnosticCatalog(rawSettings = null) {
  const cfg = { ...DEFAULT_DIAGNOSTIC_SETTINGS, ...(rawSettings || {}) };
  const hiddenSlugs = Array.isArray(cfg.hiddenSlugs) ? cfg.hiddenSlugs : [];

  const services =
    Array.isArray(cfg.services) && cfg.services.length > 0
      ? cfg.services
      : DIAGNOSTIC_SERVICES;

  const visibleServices = services.filter((s) => !hiddenSlugs.includes(s.slug));

  const rawTests =
    Array.isArray(cfg.tests) && cfg.tests.length > 0 ? cfg.tests : DIAGNOSTIC_TESTS;

  // Attach optional legacy testPrices map cleanly
  const tests = rawTests.map((t) => ({
    ...t,
    price: t.price ?? cfg.testPrices?.[t.code] ?? '',
  }));

  const rawPackages =
    Array.isArray(cfg.packages) && cfg.packages.length > 0
      ? cfg.packages
      : HEALTH_PACKAGES;

  const packages = rawPackages.map((p) => ({
    ...p,
    price: p.price ?? cfg.packagePrices?.[p.id] ?? '',
  }));

  const faqs =
    Array.isArray(cfg.faqs) && cfg.faqs.length > 0 ? cfg.faqs : DIAGNOSTIC_FAQS;

  return {
    settings: cfg,
    services,
    visibleServices,
    tests,
    packages,
    faqs,
    hiddenSlugs,
  };
}

export function getResolvedTestsForService(tests, slug) {
  if (slug === 'pathology') {
    return tests.filter((t) =>
      ['pathology', 'hematology', 'biochemistry', 'microbiology'].includes(t.serviceSlug)
    );
  }
  return tests.filter((t) => t.serviceSlug === slug);
}

// ==================================================
// 📥 Submit Public Diagnostic / Home Sample / Package Booking
// ==================================================
export async function submitDiagnosticBooking(
  hospitalId = DEFAULT_HOSPITAL_ID,
  {
    patientName,
    mobile,
    bookingType = 'hospital_visit',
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
    .filter(
      (b) =>
        b.source !== 'pregnancy_care_app' &&
        !String(b.id || '').startsWith('preg_') &&
        b.serviceName !== 'আল-আফিয়াহ প্রেগন্যান্সি কেয়ার'
    )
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
// ⚙️ Diagnostic Full CMS Settings (1 Firestore read, cached)
// ==================================================
export async function getDiagnosticSettings(
  hospitalId = DEFAULT_HOSPITAL_ID,
  { force = false } = {}
) {
  if (!force && typeof localStorage !== 'undefined') {
    try {
      const raw = localStorage.getItem(SETTINGS_CACHE_KEY);
      if (raw) {
        const cached = JSON.parse(raw);
        if (cached?.ts && Date.now() - cached.ts < SETTINGS_CACHE_TTL_MS && cached.data) {
          return { ...DEFAULT_DIAGNOSTIC_SETTINGS, ...cached.data };
        }
      }
    } catch {
      // ignore
    }
  }

  try {
    const snap = await getDoc(doc(db, 'hospitals', hospitalId, 'diagnosticSettings', 'data'));
    const data = snap.exists()
      ? { ...DEFAULT_DIAGNOSTIC_SETTINGS, ...snap.data() }
      : { ...DEFAULT_DIAGNOSTIC_SETTINGS };

    try {
      localStorage.setItem(SETTINGS_CACHE_KEY, JSON.stringify({ ts: Date.now(), data }));
    } catch {
      // ignore
    }
    return data;
  } catch {
    return { ...DEFAULT_DIAGNOSTIC_SETTINGS };
  }
}

export async function saveDiagnosticSettings(hospitalId = DEFAULT_HOSPITAL_ID, settings) {
  const payload = {
    discountBannerText: String(settings?.discountBannerText || '').trim(),
    heroTitle: String(settings?.heroTitle || '').trim(),
    heroSubtitle: String(settings?.heroSubtitle || '').trim(),
    reportBannerTitle: String(settings?.reportBannerTitle || '').trim(),
    reportBannerText: String(settings?.reportBannerText || '').trim(),
    reportPortalUrl:
      String(settings?.reportPortalUrl || '').trim() ||
      DEFAULT_DIAGNOSTIC_SETTINGS.reportPortalUrl,
    embedReportPortal: Boolean(settings?.embedReportPortal),
    testPrices: settings?.testPrices || {},
    packagePrices: settings?.packagePrices || {},
    hiddenSlugs: Array.isArray(settings?.hiddenSlugs) ? settings.hiddenSlugs : [],
    services: Array.isArray(settings?.services) ? settings.services : null,
    tests: Array.isArray(settings?.tests) ? settings.tests : null,
    packages: Array.isArray(settings?.packages) ? settings.packages : null,
    faqs: Array.isArray(settings?.faqs) ? settings.faqs : null,
    updatedAt: new Date().toISOString(),
  };

  await setDoc(doc(db, 'hospitals', hospitalId, 'diagnosticSettings', 'data'), payload, {
    merge: true,
  });

  try {
    localStorage.setItem(SETTINGS_CACHE_KEY, JSON.stringify({ ts: Date.now(), data: payload }));
  } catch {
    // ignore
  }
  return payload;
}
