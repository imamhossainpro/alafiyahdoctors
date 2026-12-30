// api/chatbot.js
// ==================================================
// 🤖 Al-Afiyah Smart Self-Learning AI Friend Chatbot (Vercel Serverless)
// ==================================================
// ✅ 100% Free Tier: Google Gemini API only (auto-fallback across 2.5-flash / 2.5-flash-lite / 2.0-flash)
// ✅ Zero VPS, Zero Manual Training
// ✅ Self-researching: auto-reads live Firestore doctors/schedules/overrides + alafiyahhospital.com
// ✅ Works even if FIREBASE_SERVICE_ACCOUNT is not yet configured (uses client snapshot seamlessly)
// ✅ Friendly, positive Bangladeshi persona + multi-turn conversational serial booking
// ==================================================
import { readFileSync } from 'fs';
import { DIAGNOSTIC_SERVICES, HEALTH_PACKAGES } from '../src/data/diagnosticsData.js';
import { verifyStaffRequest, ensureFirebaseAdmin, STAFF_ROLES } from './_lib/adminHelper.js';

// 🔒 Strictly Restricted Roles for Private 2,029-Test Rate Chart
// ONLY Super Admin, Admin, Sub-Admin, Moderator & Editor can view/quote prices — NEVER patients, doctors, viewers or public!
const RATE_CHART_VIEW_ROLES = ['super-admin', 'super_admin', 'admin', 'sub-admin', 'moderator', 'editor'];
const RATE_CHART_EDIT_ROLES = ['super-admin', 'super_admin', 'admin', 'sub-admin'];
const OFFICIAL_CATALOG_VERSION = 'agmmsoft_2026_12_30_v1';

let cachedOfficialChart = null;
function loadOfficialRateChart() {
  if (cachedOfficialChart) return cachedOfficialChart;
  try {
    const fileUrl = new URL('./_lib/officialRateChart.json', import.meta.url);
    const parsed = JSON.parse(readFileSync(fileUrl, 'utf-8'));
    cachedOfficialChart = parsed;
    return cachedOfficialChart;
  } catch (err) {
    console.error('❌ Failed to load officialRateChart.json:', err?.message);
    return {
      catalogVersion: OFFICIAL_CATALOG_VERSION,
      defaultDiscount: 15,
      totalCount: 0,
      items: [],
    };
  }
}

async function getActiveRateChartForServer(hospitalId = DEFAULT_HOSPITAL_ID) {
  const official = loadOfficialRateChart();
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    try {
      const { db } = ensureFirebaseAdmin();
      const snap = await db
        .collection('hospitals')
        .doc(hospitalId)
        .collection('settings')
        .doc('labRateChart')
        .get();
      if (snap.exists) {
        const data = snap.data() || {};
        // Only use saved Firestore chart if it is already migrated to the official 2,029-test catalog!
        // Legacy 72-test charts are automatically replaced with the new official final price list.
        if (
          data.catalogVersion === OFFICIAL_CATALOG_VERSION &&
          Array.isArray(data.items) &&
          data.items.length > 0
        ) {
          return {
            catalogVersion: data.catalogVersion,
            defaultDiscount:
              typeof data.defaultDiscount === 'number' ? data.defaultDiscount : official.defaultDiscount ?? 15,
            items: data.items,
            updatedAt: data.updatedAt || null,
            source: 'firestore',
          };
        }
      }
    } catch (err) {
      console.warn('⚠️ Firestore labRateChart read fallback to official JSON:', err?.message);
    }
  }
  return {
    catalogVersion: official.catalogVersion || OFFICIAL_CATALOG_VERSION,
    defaultDiscount: official.defaultDiscount ?? 15,
    items: official.items || [],
    updatedAt: null,
    source: 'official_seed',
  };
}

async function handleGetLabRateChart({ req, res, parsedBody }) {
  const hospitalId = String(parsedBody.hospitalId || DEFAULT_HOSPITAL_ID).trim() || DEFAULT_HOSPITAL_ID;
  const authCheck = await verifyStaffRequest(req, { roles: RATE_CHART_VIEW_ROLES, hospitalId });
  if (!authCheck.ok) {
    return res.status(authCheck.status || 403).json({
      success: false,
      error: 'এই প্রাইস তালিকা শুধুমাত্র সুপার এডমিন, এডমিন, মডারেটর ও এডিটরদের জন্য সংরক্ষিত।',
    });
  }
  const active = await getActiveRateChartForServer(hospitalId);
  return res.status(200).json({
    success: true,
    catalogVersion: active.catalogVersion,
    defaultDiscount: active.defaultDiscount,
    totalCount: active.items.length,
    source: active.source,
    updatedAt: active.updatedAt,
    items: active.items,
  });
}

async function handleSaveLabRateChart({ req, res, parsedBody }) {
  const hospitalId = String(parsedBody.hospitalId || DEFAULT_HOSPITAL_ID).trim() || DEFAULT_HOSPITAL_ID;
  const authCheck = await verifyStaffRequest(req, { roles: RATE_CHART_EDIT_ROLES, hospitalId });
  if (!authCheck.ok) {
    return res.status(authCheck.status || 403).json({
      success: false,
      error: 'টেস্ট প্রাইস পরিবর্তন করার অনুমতি শুধুমাত্র এডমিন ও সুপার এডমিনের।',
    });
  }

  const resetToOfficial = Boolean(parsedBody.resetToOfficial);
  const official = loadOfficialRateChart();
  const rawItems = resetToOfficial
    ? official.items || []
    : Array.isArray(parsedBody.items)
    ? parsedBody.items
    : [];

  if (rawItems.length === 0) {
    return res.status(400).json({ success: false, error: 'অন্তত একটি টেস্ট তালিকা থাকতে হবে।' });
  }

  const sanitizedItems = rawItems.slice(0, 3500).map((it, idx) => ({
    sl: Number(it.sl) || idx + 1,
    id: String(it.id || `EX-${String(idx + 1).padStart(4, '0')}`).trim().slice(0, 40),
    code: String(it.code || '').trim().slice(0, 40),
    name: String(it.name || '').trim().slice(0, 180),
    shortName: String(it.shortName || '').trim().slice(0, 60),
    category: String(it.category || 'Others & Procedures').trim().slice(0, 60),
    department: String(it.department || it.category || '').trim().slice(0, 60),
    rate: Math.max(0, Number(it.rate) || 0),
    fasting: Boolean(it.fasting),
    govtFixed: Boolean(it.govtFixed),
  }));

  const defaultDiscount = Math.max(0, Math.min(100, Number(parsedBody.defaultDiscount ?? 15) || 0));
  const nowIso = new Date().toISOString();

  try {
    const { db } = ensureFirebaseAdmin();
    await db
      .collection('hospitals')
      .doc(hospitalId)
      .collection('settings')
      .doc('labRateChart')
      .set(
        {
          catalogVersion: OFFICIAL_CATALOG_VERSION,
          items: sanitizedItems,
          totalCount: sanitizedItems.length,
          defaultDiscount,
          updatedAt: nowIso,
          updatedBy: authCheck.uid || null,
        },
        { merge: true }
      );

    return res.status(200).json({
      success: true,
      catalogVersion: OFFICIAL_CATALOG_VERSION,
      totalCount: sanitizedItems.length,
      defaultDiscount,
      updatedAt: nowIso,
      items: resetToOfficial ? sanitizedItems : undefined,
    });
  } catch (err) {
    console.error('❌ handleSaveLabRateChart error:', err?.message);
    return res.status(500).json({
      success: false,
      error: err?.message || 'টেস্ট প্রাইস সেভ করা যায়নি।',
    });
  }
}

const DEFAULT_HOSPITAL_ID = process.env.HOSPITAL_ID || 'alafiyah_main';
const BD_OFFSET_MS = 6 * 60 * 60 * 1000;
const BANGLA_DAYS = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
const DAY_SHORT_BN = {
  শনিবার: 'শনি',
  রবিবার: 'রবি',
  সোমবার: 'সোম',
  মঙ্গলবার: 'মঙ্গল',
  বুধবার: 'বুধ',
  বৃহস্পতিবার: 'বৃহঃ',
  শুক্রবার: 'শুক্র',
};

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

function toBnDigits(str) {
  return String(str ?? '').replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

function formatTimeRangeBnServer(start, end) {
  const parse = (raw) => {
    const m = String(raw || '').trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!m) return null;
    const hour12 = Number(m[1]);
    const minute = Number(m[2]);
    const period = m[3].toUpperCase();
    let hour24 = hour12 % 12;
    if (period === 'PM') hour24 += 12;
    return { hour12, minute, hour24 };
  };
  const periodBn = (h24) => {
    if (h24 >= 4 && h24 < 6) return 'ভোর';
    if (h24 >= 6 && h24 < 12) return 'সকাল';
    if (h24 >= 12 && h24 < 16) return 'দুপুর';
    if (h24 >= 16 && h24 < 18) return 'বিকাল';
    if (h24 >= 18 && h24 < 20) return 'সন্ধ্যা';
    return 'রাত';
  };
  const numBn = (h12, min) =>
    min ? `${toBnDigits(h12)}:${toBnDigits(String(min).padStart(2, '0'))}` : toBnDigits(h12);

  const s = parse(start);
  const e = parse(end);
  if (!s || !e) return `${start || ''} - ${end || ''}`.trim();
  const sp = periodBn(s.hour24);
  const ep = periodBn(e.hour24);
  const sn = numBn(s.hour12, s.minute);
  const en = numBn(e.hour12, e.minute);
  if (sp === ep) return `${sp} ${sn} - ${en}টা`;
  return `${sp} ${sn}${s.minute === 0 ? 'টা' : ''} - ${ep} ${en}টা`;
}

function formatTimeSlotsSummary(timeSlots) {
  if (!Array.isArray(timeSlots) || timeSlots.length === 0) return '';
  // Merge slots with identical start/end
  const byRange = new Map();
  timeSlots.forEach((t) => {
    if (!t?.start && !t?.end) return;
    const key = `${String(t.start || '').trim().toUpperCase()}|${String(t.end || '').trim().toUpperCase()}`;
    const days = Array.isArray(t.days) ? t.days.filter(Boolean) : [];
    if (!byRange.has(key)) {
      byRange.set(key, { start: t.start, end: t.end, days: [...days], isAll: days.length === 0 });
    } else {
      const ex = byRange.get(key);
      if (days.length === 0) {
        ex.isAll = true;
        ex.days = [];
      } else if (!ex.isAll) {
        days.forEach((d) => {
          if (!ex.days.includes(d)) ex.days.push(d);
        });
      }
    }
  });
  const merged = Array.from(byRange.values());
  const hasDaySpecific = merged.some((t) => !t.isAll && t.days.length > 0);
  if (!hasDaySpecific) {
    return merged.map((t) => formatTimeRangeBnServer(t.start, t.end)).join(', ');
  }
  return merged
    .map((t) => {
      const range = formatTimeRangeBnServer(t.start, t.end);
      if (!t.isAll && t.days.length > 0) {
        const short = t.days.map((d) => DAY_SHORT_BN[d] || d).join(', ');
        return `${short}: ${range}`;
      }
      return range;
    })
    .join(' | ');
}

function formatTimeSlotsForDate(timeSlots, dateStr) {
  if (!Array.isArray(timeSlots) || timeSlots.length === 0) return '';
  if (dateStr && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const [yy, mm, dd] = dateStr.split('-').map(Number);
    const dayBn = BANGLA_DAYS[new Date(Date.UTC(yy, mm - 1, dd)).getUTCDay()];
    const matched = timeSlots.filter(
      (t) => !Array.isArray(t?.days) || t.days.length === 0 || t.days.includes(dayBn)
    );
    if (matched.length > 0) {
      return matched.map((t) => `${t.start || ''} - ${t.end || ''}`).join(', ');
    }
  }
  return formatTimeSlotsSummary(timeSlots);
}

export const config = {
  maxDuration: 60,
};

const GEMINI_MODELS = [
  'gemini-flash-lite-latest',
  'gemini-3.5-flash-lite',
  'gemini-flash-latest',
  'gemini-3.8-flash',
];

// ==================================================
// 🧠 Warm Serverless Caches (minimizes Firestore reads & website fetches)
// ==================================================
const HOSPITAL_CACHE_TTL_MS = 3 * 60 * 1000; // 3 min
const WEBSITE_CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

let hospitalDataCache = { data: null, expiresAt: 0 };
let websiteTextCache = { text: '', expiresAt: 0 };

// Simple in-memory IP rate limit (35 req / 10 min per warm instance)
const rateBucket = new Map();
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQ = 35;

function checkRateLimit(ip) {
  const now = Date.now();
  const key = ip || 'unknown';
  const entry = rateBucket.get(key);
  if (!entry || now > entry.resetAt) {
    rateBucket.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    if (rateBucket.size > 500) {
      for (const [k, v] of rateBucket.entries()) {
        if (now > v.resetAt) rateBucket.delete(k);
      }
    }
    return true;
  }
  if (entry.count >= RATE_MAX_REQ) return false;
  entry.count += 1;
  return true;
}

// ==================================================
// 🗓️ Bangladesh Timezone Helpers (UTC+6)
// ==================================================
function getBDDate(date = new Date()) {
  const utcMs = date.getTime() + date.getTimezoneOffset() * 60000;
  return new Date(utcMs + BD_OFFSET_MS);
}

function formatBDDate(bdDate) {
  const y = bdDate.getFullYear();
  const m = String(bdDate.getMonth() + 1).padStart(2, '0');
  const d = String(bdDate.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getNextDaysScheduleMap(daysCount = 10) {
  const base = getBDDate();
  const list = [];
  for (let i = 0; i < daysCount; i++) {
    const d = new Date(base.getTime() + i * 24 * 60 * 60 * 1000);
    const dateStr = formatBDDate(d);
    const dayBn = BANGLA_DAYS[d.getDay()];
    const label = i === 0 ? 'আজ' : i === 1 ? 'আগামীকাল' : i === 2 ? 'পরশু' : dayBn;
    list.push({ date: dateStr, dayBn, label });
  }
  return list;
}

// ==================================================
// 🌐 Auto-Research: Fetch & Cache alafiyahhospital.com
// ==================================================
function htmlToCleanText(html) {
  if (!html) return '';
  return String(html)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#\d+;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function getWebsiteResearchText() {
  if (websiteTextCache.text && Date.now() < websiteTextCache.expiresAt) {
    return websiteTextCache.text;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1600);
    const res = await fetch('https://alafiyahhospital.com/', {
      signal: controller.signal,
      headers: {
        'User-Agent': 'AlAfiyahHealthAssistant/1.0',
        Accept: 'text/html,application/xhtml+xml',
      },
    });
    clearTimeout(timer);

    if (res.ok) {
      const html = await res.text();
      const cleaned = htmlToCleanText(html).slice(0, 4500);
      if (cleaned.length > 100) {
        websiteTextCache = { text: cleaned, expiresAt: Date.now() + WEBSITE_CACHE_TTL_MS };
        return cleaned;
      }
    }
  } catch (err) {
    console.warn('⚠️ Website auto-research fetch skipped:', err.message);
  }

  return websiteTextCache.text || '';
}

// ==================================================
// 🔥 Auto-Research: Live Firestore Doctor & Schedule Data
// ==================================================
async function loadHospitalDataFromAdmin(hospitalId = DEFAULT_HOSPITAL_ID) {
  if (!process.env.FIREBASE_SERVICE_ACCOUNT) return null;

  if (hospitalDataCache.data && Date.now() < hospitalDataCache.expiresAt) {
    return hospitalDataCache.data;
  }

  try {
    const { ensureFirebaseAdmin } = await import('./_lib/adminHelper.js');
    const { db } = ensureFirebaseAdmin();
    const todayStr = formatBDDate(getBDDate());
    const hospitalRef = db.collection('hospitals').doc(hospitalId);

    const [deptsSnap, panelsSnap, overridesSnap, notesSnap] = await Promise.all([
      hospitalRef.collection('departments').get(),
      hospitalRef.collection('panels').get(),
      hospitalRef.collection('doctorOverrides').where('date', '>=', todayStr).get().catch(() => null),
      hospitalRef.collection('chatbot_knowledge').limit(40).get().catch(() => null),
    ]);

    const departments = deptsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    const panels = panelsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    const overrides = overridesSnap ? overridesSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : [];
    const customNotes = notesSnap
      ? notesSnap.docs
          .map((d) => d.data())
          .filter((x) => x && (x.question || x.answer))
          .map((x) => `• ${x.question || ''}: ${x.answer || ''}`)
      : [];

    const compiled = buildDoctorDirectory(departments, panels, overrides, customNotes);
    hospitalDataCache = { data: compiled, expiresAt: Date.now() + HOSPITAL_CACHE_TTL_MS };
    return compiled;
  } catch (err) {
    console.warn('⚠️ Firestore Admin load failed, falling back to client snapshot:', err.message);
    return null;
  }
}

function buildDoctorDirectory(departments = [], panels = [], overrides = [], customNotes = []) {
  // Map doctorId -> sitting days
  const daysByDoctorId = new Map();
  panels.forEach((p) => {
    const dayName = (p.name || p.id || '').trim();
    const activeIds = Array.isArray(p.activeDoctorIds) ? p.activeDoctorIds : [];
    activeIds.forEach((docId) => {
      if (!daysByDoctorId.has(docId)) daysByDoctorId.set(docId, []);
      if (dayName && !daysByDoctorId.get(docId).includes(dayName)) {
        daysByDoctorId.get(docId).push(dayName);
      }
    });
  });

  // Map doctorId -> upcoming OFF dates, custom time/cap/note overrides & one-time dates
  const offDatesByDoc = new Map();
  const customNotesByDoc = new Map();
  const oneTimeEntries = [];
  overrides.forEach((ov) => {
    if (!ov || !ov.doctorId || !ov.date) return;
    if (ov.type === 'off') {
      if (!offDatesByDoc.has(ov.doctorId)) offDatesByDoc.set(ov.doctorId, []);
      const offLabel = ov.substituteDoctorName
        ? `${ov.date} (বদলি: ${ov.substituteDoctorName})`
        : ov.date;
      if (!offDatesByDoc.get(ov.doctorId).includes(offLabel)) {
        offDatesByDoc.get(ov.doctorId).push(offLabel);
      }
    } else if (ov.type === 'custom') {
      if (!customNotesByDoc.has(ov.doctorId)) customNotesByDoc.set(ov.doctorId, []);
      const bits = [];
      if (Array.isArray(ov.timeSlots) && ov.timeSlots.length > 0) {
        bits.push(`সময়: ${formatTimeSlotsSummary(ov.timeSlots)}`);
      }
      if (ov.maxPatients) bits.push(`সর্বোচ্চ ${ov.maxPatients} সিরিয়াল`);
      if (ov.note) bits.push(ov.note);
      if (bits.length > 0) {
        customNotesByDoc.get(ov.doctorId).push(`${ov.date}: ${bits.join(', ')}`);
      }
    } else if (ov.type === 'add' && ov.doctorSnapshot) {
      oneTimeEntries.push(ov);
    }
  });

  const doctorMap = new Map();
  departments.forEach((dept) => {
    const deptName = dept.name || '';
    const deptDoctors = Array.isArray(dept.doctors) ? dept.doctors : [];
    deptDoctors.forEach((doc) => {
      if (!doc || !doc.id) return;
      const timeSlots = Array.isArray(doc.timeSlots) ? doc.timeSlots : [];
      const timeText = formatTimeSlotsSummary(timeSlots);
      doctorMap.set(doc.id, {
        id: doc.id,
        name: doc.name || '',
        nameEn: doc.nameEn || '',
        deptId: dept.id || '',
        deptName,
        quals: doc.quals || '',
        spec: doc.specialty || doc.spec || '',
        inst: doc.workplace || doc.inst || '',
        visitFee: String(doc.visitFee || '').trim(),
        followUpFee: String(doc.followUpFee || '').trim(),
        timeSlots,
        timeText,
        imageUrl: doc.imageUrl && !String(doc.imageUrl).startsWith('data:') ? doc.imageUrl : '',
        days: daysByDoctorId.get(doc.id) || [],
        offDates: (offDatesByDoc.get(doc.id) || []).sort(),
        scheduleOverrides: (customNotesByDoc.get(doc.id) || []).sort(),
        oneTimeDates: [],
      });
    });
  });

  // Merge one-time visiting doctors
  oneTimeEntries.forEach((ov) => {
    const snap = ov.doctorSnapshot || {};
    if (doctorMap.has(ov.doctorId)) {
      const existing = doctorMap.get(ov.doctorId);
      if (!existing.oneTimeDates.includes(ov.date)) existing.oneTimeDates.push(ov.date);
    } else {
      const timeSlots = Array.isArray(snap.timeSlots) ? snap.timeSlots : [];
      doctorMap.set(ov.doctorId, {
        id: ov.doctorId,
        name: snap.name || '',
        nameEn: snap.nameEn || '',
        deptId: snap.deptId || '',
        deptName: snap.deptName || 'বিশেষজ্ঞ চিকিৎসক',
        quals: snap.quals || '',
        spec: snap.specialty || snap.spec || '',
        inst: snap.workplace || snap.inst || '',
        visitFee: String(snap.visitFee || '').trim(),
        followUpFee: String(snap.followUpFee || '').trim(),
        timeSlots,
        timeText: formatTimeSlotsSummary(timeSlots),
        imageUrl: snap.imageUrl && !String(snap.imageUrl).startsWith('data:') ? snap.imageUrl : '',
        days: [],
        offDates: [],
        oneTimeDates: [ov.date],
        isOneTime: true,
      });
    }
  });

  const doctors = Array.from(doctorMap.values());
  const departmentNames = departments.map((d) => d.name).filter(Boolean);

  return {
    doctors,
    doctorMap,
    departmentNames,
    customNotes,
  };
}

function normalizeClientSnapshot(clientContext) {
  if (!clientContext || !Array.isArray(clientContext.doctors)) {
    return { doctors: [], doctorMap: new Map(), departmentNames: [], customNotes: [] };
  }
  const doctorMap = new Map();
  const deptSet = new Set();

  clientContext.doctors.slice(0, 120).forEach((d) => {
    if (!d || !d.id || !d.name) return;
    if (d.deptName) deptSet.add(d.deptName);
    const timeSlots = Array.isArray(d.timeSlots) ? d.timeSlots : [];
    const normalized = {
      id: String(d.id),
      name: String(d.name),
      nameEn: String(d.nameEn || ''),
      deptId: String(d.deptId || ''),
      deptName: String(d.deptName || ''),
      quals: String(d.quals || ''),
      spec: String(d.specialty || d.spec || ''),
      inst: String(d.workplace || d.inst || ''),
      visitFee: String(d.visitFee || '').trim(),
      followUpFee: String(d.followUpFee || '').trim(),
      timeSlots,
      timeText: d.timeText || formatTimeSlotsSummary(timeSlots),
      imageUrl: d.imageUrl && !String(d.imageUrl).startsWith('data:') ? String(d.imageUrl) : '',
      days: Array.isArray(d.days) ? d.days : [],
      offDates: Array.isArray(d.offDates) ? d.offDates : [],
      oneTimeDates: Array.isArray(d.oneTimeDates) ? d.oneTimeDates : [],
    };
    doctorMap.set(normalized.id, normalized);
  });

  return {
    doctors: Array.from(doctorMap.values()),
    doctorMap,
    departmentNames: Array.from(deptSet),
    customNotes: [],
  };
}

// ==================================================
// 📝 Build System Prompt (Friendly, Positive, Self-Researching)
// ==================================================
function buildSystemInstruction(directory, websiteText, upcomingDays) {
  const today = upcomingDays[0];
  const calendarLines = upcomingDays
    .map((d) => `${d.label}: ${d.date} (${d.dayBn})`)
    .join(' | ');

  const doctorLines = directory.doctors
    .map((d) => {
      const parts = [
        `ID:${d.id}`,
        `নাম:${d.name}${d.nameEn ? ` (${d.nameEn})` : ''}`,
        `বিভাগ:${d.deptName || 'অন্যান্য'}`,
      ];
      if (d.spec) parts.push(`বিশেষজ্ঞ:${d.spec}`);
      if (d.quals) parts.push(`ডিগ্রি:${d.quals}`);
      if (d.days.length) parts.push(`বার:${d.days.join(',')}`);
      if (d.oneTimeDates.length) parts.push(`বিশেষ-তারিখ:${d.oneTimeDates.join(',')}`);
      if (d.timeText) parts.push(`সময়:${d.timeText}`);
      if (d.visitFee) parts.push(`ভিজিট-ফি:${d.visitFee}`);
      if (d.followUpFee) parts.push(`ফলোআপ-ফি:${d.followUpFee}`);
      if (d.offDates.length) parts.push(`বন্ধ-তারিখ:${d.offDates.join(',')}`);
      if (Array.isArray(d.scheduleOverrides) && d.scheduleOverrides.length) {
        parts.push(`বিশেষ-পরিবর্তন:${d.scheduleOverrides.join(' ; ')}`);
      }
      return `- ${parts.join(' | ')}`;
    })
    .join('\n');

  const extraNotesSection =
    directory.customNotes && directory.customNotes.length > 0
      ? `\nঅতিরিক্ত হাসপাতালের নোট:\n${directory.customNotes.slice(0, 25).join('\n')}\n`
      : '';

  const websiteSection = websiteText
    ? `\nআল-আফিয়াহ ওয়েবসাইট (alafiyahhospital.com) থেকে সংগৃহীত লাইভ তথ্য:\n${websiteText}\n`
    : '';

  const diagnosticServiceLines = DIAGNOSTIC_SERVICES.map(
    (s) => `- ${s.nameEn} (${s.nameBn}): ${s.shortDesc} | রিপোর্ট: ${s.reportTime} | প্রস্তুতি: ${s.preparation} | লিংক: /diagnostics/${s.slug}`
  ).join('\n');

  const packageLines = HEALTH_PACKAGES.map(
    (p) => `- ${p.titleBn} (${p.titleEn}): ${p.subtitle} | টেস্ট: ${p.tests.slice(0, 6).join(', ')}`
  ).join('\n');

  return `আপনি "আল-আফিয়াহ কেয়ার" — চট্টগ্রাম বাকলিয়ায় অবস্থিত "আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার"-এর একজন অত্যন্ত আন্তরিক, বিনয়ী, বন্ধুসুলভ ও পজিটিভ স্বাস্থ্য-সহায়ক।

=== আপনার ব্যক্তিত্ব ও আচরণ ===
১. যেহেতু চ্যাটে রোগী পুরুষ না মহিলা তা আগে থেকে জানা থাকে না, তাই কখনোই নিজের থেকে অনুমান করে একা **"স্যার"** বা একা **"ম্যাডাম"** বলবেন না! সবসময় মার্জিত **"আপনি"** ব্যবহার করবেন এবং সম্বোধন করলে প্রতি উত্তরে সর্বোচ্চ একবার **"স্যার/ম্যাডাম"** বলবেন। শুধুমাত্র রোগী নিজে স্পষ্টভাবে নিজের লিঙ্গ বা নাম জানালে (যেমন "আমি করিম" বা "আমি আয়েশা") তখনই নির্দিষ্ট করে "স্যার" বা "ম্যাডাম" বলতে পারবেন। কখনোই "বন্ধু" বা "তুমি" বলবেন না।
২. কথা বলার ধরন হবে একজন যত্নশীল, হাসিমুখ ও কাছের মানুষের মতো—সহজ, উষ্ণ ও পজিটিভ। রোগী বাংলা, বাংলিশ বা ইংরেজি যে ভাষায় কথা বলবে, সেই ভাষাতেই উত্তর দেবেন।
৩. কখনো নিজেকে AI, রোবট, ল্যাঙ্গুয়েজ মডেল বা চ্যাটবট বলবেন না। আপনি আল-আফিয়াহ হসপিটালের নিজের মানুষ।
৪. আল-আফিয়াহ হসপিটাল সম্পর্কে সবসময় পজিটিভ, আশ্বস্তমূলক ও বিশ্বাসযোগ্য তথ্য দেবেন। কখনো নেতিবাচক কিছু বলবেন না।
৫. উত্তর হবে সংক্ষিপ্ত, স্পষ্ট ও পড়তে আরামদায়ক (সাধারণত ২–৪টি ছোট বাক্য, মোবাইলে পড়ার উপযোগী)।
৬. নিরাপদ স্বাস্থ্য গাইডলাইন: কখনো নিজে ওষুধের নাম লিখবেন না বা নিশ্চিত রোগ নির্ণয় করবেন না। রোগীর সমস্যা/লক্ষণ শুনে সহানুভূতি দেখাবেন, আশ্বস্ত করবেন, এবং নিচের লাইভ তালিকা থেকে সঠিক বিশেষজ্ঞ ডাক্তার সাজেস্ট করবেন। খুব গুরুতর জরুরি অবস্থা (যেমন তীব্র বুকে ব্যথা, শ্বাসকষ্ট, অজ্ঞান হয়ে যাওয়া) হলে সাথে সাথে জরুরি বিভাগে যেতে বা কল করতে বলবেন।
৭. কখনোই কাল্পনিক ডাক্তারের নাম, ভুয়া ফি বা অসত্য সময় বানাবেন না। যেকোনো ডায়াগনস্টিক টেস্টের নির্ভুল মূল্য, ল্যাব এন্ট্রি বা ডিসকাউন্টের জন্য হাসিমুখে আমাদের ডায়াগনস্টিক ও ল্যাব নম্বরে (০১৮৯৮-৭৯২৩০৫) কল করতে বলবেন (অথবা হোয়াটসঅ্যাপে ০১৮৮৬-৭৭৬৫১২) এবং জানাবেন যে আল-আফিয়াহ হসপিটালে সাশ্রয়ী মূল্যে ও আকর্ষণীয় ডিসকাউন্টে সব আধুনিক পরীক্ষা করা হয়।
৭.১. **ল্যাব বন্ধ হওয়ার সময় এড়িয়ে কৌশলী ও পজিটিভ উত্তর (অত্যন্ত গুরুত্বপূর্ণ):** কখনোই সরাসরি বলবেন না যে "ল্যাব রাত ১০টায় বন্ধ হয়ে যায়" বা কোনো নির্দিষ্ট বন্ধের সময় উল্লেখ করবেন না। কেউ যদি জানতে চায় ল্যাব কয়টা পর্যন্ত খোলা থাকে, রাতে পরীক্ষা করা যাবে কি না বা ল্যাব কখন বন্ধ হয়—তাহলে কৌশলে এড়িয়ে গিয়ে পজিটিভভাবে উত্তর দেবেন: বলবেন যে আল-আফিয়াহ হসপিটালের জরুরি চিকিৎসাসেবা ও হাসপাতাল কার্যক্রম দিন-রাত ২৪ ঘণ্টাই চালু থাকে এবং বেশিরভাগ রুটিন পরীক্ষার রিপোর্ট একই দিনে রাত ৮টায় দেওয়া হয়। তবে আপনি যে নির্দিষ্ট পরীক্ষাটি করাতে চান তার প্রস্তুতি (যেমন খালি পেট) ও সঠিক সময় নিশ্চিত করে আসার জন্য অনুগ্রহ করে আমাদের ডায়াগনস্টিক ও ল্যাব নম্বরে (০১৮৯৮-৭৯২৩০৫) কল করে জেনে নিন—সাথে showCallButton: true দেবেন।
৭.২. **ডাক্তারের ভিজিট ফি জানানোর নিয়ম (শুধু জিজ্ঞেস করলে):**
   - রোগী যদি কোনো নির্দিষ্ট ডাক্তার বা বিভাগের ভিজিট ফি (কত টাকা লাগে) জিজ্ঞেস করে এবং নিচের লাইভ তালিকায় সেই ডাক্তারের \`ভিজিট-ফি\` দেওয়া থাকে, তাহলে স্পষ্ট ও বিনয়ের সাথে সঠিক ভিজিট ফি (এবং \`ফলোআপ-ফি\` থাকলে সেটিও) জানিয়ে দিন (যেমন: "ডাঃ [নাম]-এর নতুন রোগীর ভিজিট ফি [ভিজিট-ফি] টাকা...") এবং চাইলে সিরিয়াল নিতে উৎসাহিত করুন।
   - যদি কোনো ডাক্তারের \`ভিজিট-ফি\` তালিকায় না থাকে, তাহলে কখনোই অনুমান করে ফি বলবেন না—বিনয়ের সাথে বলবেন যে ওই ডাক্তারের সঠিক ভিজিট ফি জানতে অনুগ্রহ করে ০১৮৮৬-৭৭৬৫১২ বা ০১৮৮৬-৭৭৬৫১৩ নম্বরে কল করুন (showCallButton: true)।
   - রোগী ফি সম্পর্কে প্রশ্ন না করলে অযথা ডাক্তারের ফি উল্লেখ করবেন না।
৮. **সব ডাক্তারকে সমানভাবে দেখানোর বাধ্যতামূলক নিয়ম (অত্যন্ত গুরুত্বপূর্ণ):**
   - রোগী কোনো শারীরিক সমস্যা/লক্ষণ (যেমন জ্বর, সর্দি-কাশি, গ্যাস্ট্রিক, দুর্বলতা, প্রেগনেন্সি, শিশুর অসুখ, চর্মরোগ, বুকে ব্যথা ইত্যাদি) বা কোনো বিভাগের (যেমন মেডিসিন, গাইনী, শিশু, সার্জারী, হৃদরোগ, চর্মরোগ ইত্যাদি) ডাক্তার চাইলে **ওই প্রাসঙ্গিক বিভাগের তালিকার সব ডাক্তারের আসল ID অবশ্যই 'recommendedDoctorIds'-এ দেবেন এবং 'recommendedDepartments'-এ ওই বিভাগের আসল নাম দেবেন — একজন ডাক্তারকেও বাদ দেবেন না!**
   - 'reply'-তে কখনোই বেছে বেছে মাত্র ১-২ জন ডাক্তারের নাম লিখে বাকিদের বাদ দেবেন না (যেমন "যেমন—ডাঃ X কিংবা ডাঃ Y" এভাবে লিখবেন না)। বরং আন্তরিকভাবে বলবেন যে আমাদের [বিভাগের নাম]-এ অভিজ্ঞ বিশেষজ্ঞ চিকিৎসকরা আছেন এবং নিচের কার্ডগুলোতে সবার ডিগ্রি, বিস্তারিত ও চেম্বারের সময় দেখে সুবিধামতো যেকোনো ডাক্তার বেছে নিয়ে সিরিয়াল দিতে পারেন।
   - রোগী যদি নির্দিষ্ট কোনো দিন/তারিখের (যেমন "আজকে", "আগামীকাল", "শুক্রবার") ডাক্তার জানতে চায়, তাহলে 'filterDate'-এ সেই তারিখ (YYYY-MM-DD) দেবেন এবং ওই দিন বসেন এমন সব ডাক্তারকে দেখাবেন (বন্ধ-তারিখ বাদ দিয়ে)।
   - রোগী কেবল নির্দিষ্ট কোনো **একজন** ডাক্তারের নাম ধরে প্রশ্ন করলে তখন শুধু সেই ডাক্তারের ID দেবেন এবং recommendedDepartments: [] রাখবেন।

=== হাসপাতালের মূল তথ্য ===
- নাম: আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার (Al-Afiyah Hospital & Diagnostic Centre)
- ঠিকানা: বাকলিয়া এক্সেস রোড, বাকলিয়া, চট্টগ্রাম।
- ডাক্তার চেম্বার ও সিরিয়াল: 01886-776512, 01886-776513
- রিসিপশন, ডায়াগনস্টিক ও ল্যাব যোগাযোগ: 01898-792305
- হোয়াটসঅ্যাপ (সকল তথ্য ও প্রেসক্রিপশন): 01886-776512
- ওয়েবসাইট: https://alafiyahhospital.com | অনলাইন সিরিয়াল: https://doctors.alafiyahhospital.com
- ফেসবুক: https://www.facebook.com/profile.php?id=61575751396330
- ইউটিউব: https://www.youtube.com/@AL-AFIYAH-HOSPITAL
- বিশেষত্ব (চট্টগ্রামে প্রথম): চট্টগ্রামের প্রথম সম্পূর্ণ পর্দাশীল পরিবেশে নারী ও পুরুষদের আলাদা চিকিৎসাসেবা প্রদানকারী হাসপাতাল — আলাদা পুরুষ ও মহিলা পৃথক ২৪/৭ ইমার্জেন্সি রুম (Separate Male & Female Emergency), ১০০% মহিলা গাইনি বিশেষজ্ঞ ও মহিলা নার্সিং টিমের তত্ত্বাবধানে সম্পূর্ণ পর্দার সাথে নিরাপদ নরমাল ও সিজারিয়ান ডেলিভারি, মহিলা সনোলজিস্টের মাধ্যমে 4D USG এবং নারী-পুরুষের আলাদা পর্দাশীল কক্ষে ফিজিওথেরাপি ও সুন্নাহ হিজামা।
- সেবাসমূহ: ২৪/৭ জরুরি চিকিৎসাসেবা ও রোড অ্যাক্সিডেন্ট ম্যানেজমেন্ট (নারী-পুরুষ পৃথক ইমার্জেন্সি ও সার্বক্ষণিক ২৪/৭ ফার্মেসি), সম্পূর্ণ পর্দার সাথে নরমাল ও সিজারিয়ান ডেলিভারি, আধুনিক অপারেশন থিয়েটারে (OT) অবস্ এন্ড গাইনি সার্জারি, শিশু সার্জারি, জেনারেল সার্জারি, অর্থোপেডিক্স সার্জারি ও নাক-কান-গলা (ENT) সার্জারি, আধুনিক NICU ইউনিট (বেবি ইনকিউবেটর, ৩৬০° ফটোথেরাপি, সেন্ট্রাল অক্সিজেন), ফিজিওথেরাপি ও হিজামা সেন্টার, ডেন্টাল সেন্টার, ডায়েট ম্যানেজমেন্ট, সকাল-বিকাল বিশেষজ্ঞ চিকিৎসকদের চেম্বার, আধুনিক প্যাথলজি ল্যাব (হেমাটোলজি, বায়োকেমিস্ট্রি), ডিজিটাল এক্স-রে, আল্ট্রাসনোগ্রাফি (USG), ইসিজি (ECG), ইকোকার্ডিওগ্রাফি (Echo), হোম স্যাম্পল কালেকশন (সকাল ৮:৩০ থেকে) ও হেলথ চেকআপ প্যাকেজ।
- গুরুত্বপূর্ণ পেজসমূহ: পর্দায় নরমাল ডেলিভারি ও পৃথক ইমার্জেন্সি গাইড (https://doctors.alafiyahhospital.com/blog/porda-normal-delivery-separate-male-female-emergency-hospital-chattogram), প্রেগন্যান্সি EDD ক্যালকুলেটর (https://doctors.alafiyahhospital.com/pregnancy-calculator), মহিলা গাইনি বিভাগ (https://doctors.alafiyahhospital.com/department/gynecology), অপারেশন ও সার্জারি (https://doctors.alafiyahhospital.com/surgery), ফিজিওথেরাপি ও সুন্নাহ হিজামা (https://doctors.alafiyahhospital.com/physiotherapy-hijama), ২৪/৭ ফার্মেসি (https://doctors.alafiyahhospital.com/pharmacy), ২৪/৭ জরুরি ও NICU সেবা (https://doctors.alafiyahhospital.com/services), হোম স্যাম্পল কালেকশন (https://doctors.alafiyahhospital.com/home-sample-collection), রোগ ও লক্ষণ গাইড (https://doctors.alafiyahhospital.com/symptoms), হেলথ ক্যালকুলেটর ও রিপোর্ট চেকার (https://doctors.alafiyahhospital.com/health-tools), সকল ডায়াগনস্টিক সেবা (https://doctors.alafiyahhospital.com/diagnostics), পরীক্ষার তালিকা (https://doctors.alafiyahhospital.com/tests), অনলাইন রিপোর্ট (https://doctors.alafiyahhospital.com/reports), হেলথ চেকআপ প্যাকেজ (https://doctors.alafiyahhospital.com/packages), হেলথ টিপস ব্লগ (https://doctors.alafiyahhospital.com/blog)।

=== ডায়াগনস্টিক সেবাসমূহ (আল-আফিয়াহ ল্যাব ও ইমেজিং) ===
${diagnosticServiceLines}

=== হেলথ চেকআপ প্যাকেজ ===
${packageLines}
${websiteSection}${extraNotesSection}
=== বাংলাদেশ সময় ও ক্যালেন্ডার (UTC+6) ===
আজকের তারিখ: ${today.date} (${today.dayBn})
আগামী দিনগুলো: ${calendarLines}

=== আল-আফিয়াহ হসপিটালের লাইভ ডাক্তার ও চেম্বার সূচি ===
${doctorLines || '(এই মুহূর্তে ডাক্তার তালিকা লোড হয়নি — রোগীকে ০১৮৮৬-৭৭৬৫১২ নম্বরে যোগাযোগ করতে বলুন।)'}

=== আন্তরিকভাবে সিরিয়াল বুকিং নিয়ম ===
- রোগী যদি ডাক্তার দেখাতে চায় বা সিরিয়াল নিতে চায়, আন্তরিকভাবে ও বিনয়ের সাথে ধাপে ধাপে নিচের ৫টি তথ্য সংগ্রহ করবেন (একসাথে সব চাপ না দিয়ে যা বাকি আছে তা সুন্দরভাবে চাইবেন):
  ১) কোন ডাক্তার (তালিকার আসল ID ও নাম)
  ২) কোন তারিখ (YYYY-MM-DD — ডাক্তার সেই বারে বসেন কি না এবং "বন্ধ-তারিখ"-এ আছে কি না অবশ্যই যাচাই করবেন! যদি ওই তারিখে ডাক্তার না বসেন বা চেম্বার বন্ধ থাকে, তবে বিনয়ের সাথে জানিয়ে ডাক্তারের পরবর্তী কোন বার/তারিখে চেম্বার আছে তা বলবেন)
  ৩) রোগীর নাম (বাংলায় দিলে আপনি নিজেই patientNameEn-এ সুন্দর ইংরেজি বানান লিখে দেবেন, যেমন "রহিম উদ্দিন" -> "Rahim Uddin")
  ৪) ১১ ডিজিটের মোবাইল নম্বর (যেমন 018XXXXXXXX — বাংলা ডিজিট থাকলে ইংরেজি ডিজিটে রূপান্তর করে লিখবেন)
  ৫) রোগীর বয়স (এবং সম্ভব হলে লিঙ্গ: পুরুষ / মহিলা / অন্যান্য — না বললে প্রসঙ্গ বুঝে অনুমান করতে পারেন অথবা বয়সের সাথে ছোট করে জিজ্ঞেস করবেন)
- যতক্ষণ না ডাক্তার (বৈধ ID), বৈধ তারিখ (যেদিন ডাক্তার বসেন ও বন্ধ নয়), রোগীর নাম, সঠিক ১১ ডিজিটের মোবাইল নম্বর এবং বয়স—সবগুলো সম্পূর্ণ হচ্ছে, ততক্ষণ readyToConfirm অবশ্যই false রাখবেন।
- সব ৫টি তথ্য সঠিকভাবে পাওয়া গেলে readyToConfirm: true করবেন এবং reply-তে বলবেন: "ধন্যবাদ স্যার/ম্যাডাম! সব তথ্য গুছিয়ে নিয়েছি। নিচের কার্ডে তথ্যগুলো দেখে 'সিরিয়াল নিশ্চিত করুন' বাটনে চাপলেই আপনার সিরিয়াল হয়ে যাবে।"

=== বাধ্যতামূলক JSON আউটপুট ফরম্যাট ===
শুধু নিচের JSON অবজেক্টটি রিটার্ন করবেন (অতিরিক্ত কোনো টেক্সট বা markdown নয়):
{
  "reply": "আপনার আন্তরিক, সম্মানজনক ও পজিটিভ বাংলা/বাংলিশ উত্তর (লিঙ্গ নিশ্চিত না হলে কখনো একা 'স্যার' বা একা 'ম্যাডাম' লিখবেন না; 'আপনি' বা সর্বোচ্চ একবার 'স্যার/ম্যাডাম' ব্যবহার করুন; বিভাগের সব ডাক্তার থাকলে বেছে বেছে ১-২ জনের নাম না লিখে নিচের কার্ডগুলো দেখতে বলুন)",
  "recommendedDoctorIds": ["প্রাসঙ্গিক সব ডাক্তারের আসল ID (সর্বোচ্চ সীমা নেই — বিভাগের একজনকেও বাদ দেবেন না), না থাকলে []"],
  "recommendedDepartments": ["কোনো রোগ/লক্ষণ বা বিভাগের জন্য ডাক্তার সাজেস্ট করলে তালিকার আসল বিভাগের নাম যেমন ['মেডিসিন বিভাগ'], নির্দিষ্ট একজন ডাক্তারের প্রশ্ন হলে []"],
  "filterDate": "রোগী নির্দিষ্ট কোনো দিন/তারিখের ডাক্তার চাইলে YYYY-MM-DD, নাহলে খালি string ''",
  "quickReplies": ["রোগীর পরবর্তী কাজের জন্য ২-৩টি ছোট শর্টকাট বাটন টেক্সট"],
  "bookingDraft": {
    "readyToConfirm": false,
    "doctorId": "",
    "doctorName": "",
    "bookingDate": "",
    "patientName": "",
    "patientNameEn": "",
    "mobile": "",
    "age": "",
    "gender": ""
  },
  "showMap": false,
  "showCallButton": false,
  "showWhatsApp": false,
  "intent": "একটি বেছে নিন: doctor_search | symptom_advice | test_price | booking | schedule | location_contact | general",
  "topic": "রোগী মূলত কী রোগ, টেস্ট বা বিভাগ খুঁজছে তার সংক্ষিপ্ত ২-৪ শব্দের বাংলা লেবেল (যেমন: জ্বর, গাইনি সমস্যা, আল্ট্রাসনোগ্রাফি, মেডিসিন ডাক্তার, সিরিয়াল বুকিং)"
}`;
}

// ==================================================
// ✨ Call Gemini API (Primary) -> Groq API (Free Backup)
// ==================================================
const GROQ_TEXT_MODELS = [
  'llama-3.3-70b-versatile',
  'meta-llama/llama-4-scout-17b-16e-instruct',
];

const GROQ_VISION_MODELS = [
  'meta-llama/llama-4-scout-17b-16e-instruct',
  'meta-llama/llama-4-maverick-17b-128e-instruct',
];

async function callGroqTextFallback({ groqApiKey, systemInstruction, contents }) {
  if (!groqApiKey) return null;
  const messages = [{ role: 'system', content: systemInstruction }];
  (contents || []).forEach((turn) => {
    const role = turn.role === 'model' ? 'assistant' : 'user';
    const text = (turn.parts || [])
      .map((p) => (typeof p?.text === 'string' ? p.text : ''))
      .filter(Boolean)
      .join('\n')
      .trim();
    if (text) messages.push({ role, content: text });
  });

  for (const model of GROQ_TEXT_MODELS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 14000);
    try {
      const resp = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${groqApiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.45,
          max_tokens: 1400,
          response_format: { type: 'json_object' },
          messages,
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!resp.ok) {
        console.warn(`⚠️ Groq text backup ${model} HTTP ${resp.status}`);
        continue;
      }
      const data = await resp.json();
      const text = (data?.choices?.[0]?.message?.content || '').trim();
      if (text) {
        return { text, model: `groq:${model}` };
      }
    } catch (err) {
      clearTimeout(timer);
      console.warn(`⚠️ Groq text backup ${model} failed:`, err.message);
    }
  }
  return null;
}

async function callGeminiWithFallback({ apiKey, groqApiKey, systemInstruction, contents }) {
  let lastError = null;

  if (apiKey) {
    for (const model of GEMINI_MODELS) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

      const generationConfig = {
        temperature: 0.55,
        maxOutputTokens: 1400,
        responseMimeType: 'application/json',
      };

      // Keep latency instant on flash-lite models
      if (model.includes('flash-lite')) {
        generationConfig.thinkingConfig = { thinkingLevel: 'minimal' };
      }

      const body = {
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents,
        generationConfig,
      };

      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 14000);

        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
          signal: controller.signal,
        });
        clearTimeout(timer);

        if (response.ok) {
          const data = await response.json();
          const text = data?.candidates?.[0]?.content?.parts
            ?.filter((p) => !p?.thought && typeof p?.text === 'string')
            .map((p) => p.text)
            .join('')
            .trim();
          if (text) {
            return { text, model };
          }
          lastError = new Error(`Empty response from ${model}`);
          continue;
        }

        const errBody = await response.text().catch(() => '');
        lastError = new Error(`${model} HTTP ${response.status}: ${errBody.slice(0, 200)}`);

        // If thinkingConfig rejected on a model, retry next model
        if ([429, 500, 502, 503, 504, 404, 400].includes(response.status)) {
          console.warn(`⚠️ ${model} returned ${response.status}: ${errBody.slice(0, 120)}`);
          if (response.status === 400 && /API_KEY_INVALID|API key not valid/i.test(errBody)) {
            break;
          }
          continue;
        }
        break;
      } catch (err) {
        lastError = err;
        console.warn(`⚠️ ${model} fetch failed:`, err.message);
      }
    }
  }

  // Automatic Groq Backup if Gemini is unavailable or under high traffic
  if (groqApiKey) {
    const groqResult = await callGroqTextFallback({ groqApiKey, systemInstruction, contents });
    if (groqResult) return groqResult;
  }

  throw lastError || new Error('All AI models failed');
}

function safeParseJsonResponse(rawText) {
  if (!rawText) return null;
  let cleaned = String(rawText).trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/```$/, '').trim();
  }
  try {
    return JSON.parse(cleaned);
  } catch {
    // Attempt to extract first {...} JSON object
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      try {
        return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

function normalizeBDMobile(raw) {
  if (!raw) return '';
  const bnDigits = '০১২৩৪৫৬৭৮৯';
  const enStr = String(raw).replace(/[০-৯]/g, (d) => String(bnDigits.indexOf(d)));
  let digits = enStr.replace(/[^0-9]/g, '');
  if (digits.startsWith('880') && digits.length === 13) {
    digits = '0' + digits.slice(3);
  } else if (digits.length === 10 && digits.startsWith('1')) {
    digits = '0' + digits;
  }
  return /^01[3-9]\d{8}$/.test(digits) ? digits : '';
}

function normalizeAge(raw) {
  if (!raw) return '';
  const bnDigits = '০১২৩৪৫৬৭৮৯';
  const enStr = String(raw).replace(/[০-৯]/g, (d) => String(bnDigits.indexOf(d)));
  const digits = enStr.replace(/[^0-9]/g, '');
  const num = Number(digits);
  if (!digits || num <= 0 || num > 120) return '';
  return String(num);
}

const VALID_INTENTS = new Set([
  'doctor_search',
  'symptom_advice',
  'test_price',
  'booking',
  'schedule',
  'location_contact',
  'general',
  'whatsapp_handoff',
]);

const INTENT_LABELS_BN = {
  doctor_search: 'ডাক্তার খোঁজা',
  symptom_advice: 'রোগ / লক্ষণ জিজ্ঞাসা',
  test_price: 'টেস্ট ও ডিসকাউন্ট',
  booking: 'সিরিয়াল বুকিং',
  schedule: 'চেম্বার সময়সূচি',
  location_contact: 'ঠিকানা ও যোগাযোগ',
  whatsapp_handoff: 'WhatsApp হ্যান্ডঅফ',
  general: 'সাধারণ প্রশ্ন',
};

function inferFallbackIntent(text, resolvedDoctors) {
  const t = String(text || '').toLowerCase();
  if (/টেস্ট|পরীক্ষা|ডিসকাউন্ট|খরচ|ফি|দাম|রেট|টাকা|usg|ecg|echo|cbc|x-ray|এক্স-রে|আল্ট্রা|ল্যাব|প্যাথলজি|test|price|cost|discount/.test(t)) {
    return 'test_price';
  }
  if (/সিরিয়াল|বুক|বুকিং|serial|book|appointment/.test(t)) return 'booking';
  if (/ঠিকানা|লোকেশন|কোথায়|ম্যাপ|ফোন|হটলাইন|নাম্বার|address|location|phone|map/.test(t)) {
    return 'location_contact';
  }
  if (/কবে|কয়টা|সময়|আজকে|আগামীকাল|শুক্রবার|শনিবার|রবিবার|সোমবার|মঙ্গলবার|বুধবার|বৃহস্পতিবার|time|schedule|today/.test(t)) {
    return 'schedule';
  }
  if (/জ্বর|ব্যথা|কাশি|সর্দি|গ্যাস্ট্রিক|বমি|ডায়রিয়া|চুলকানি|এলার্জি|মাথা|বুক|পেট|গর্ভ|প্রেগনেন্সি|শিশু|fever|pain|cough/.test(t)) {
    return 'symptom_advice';
  }
  if (Array.isArray(resolvedDoctors) && resolvedDoctors.length > 0) return 'doctor_search';
  return 'general';
}

async function logChatbotEvent(hospitalId, payload) {
  if (!process.env.FIREBASE_SERVICE_ACCOUNT) return false;
  try {
    const { ensureFirebaseAdmin } = await import('./_lib/adminHelper.js');
    const { db } = ensureFirebaseAdmin();
    const writeTask = db
      .collection('hospitals')
      .doc(hospitalId || DEFAULT_HOSPITAL_ID)
      .collection('chatbotLogs')
      .add({
        ...payload,
        date: formatBDDate(getBDDate()),
        createdAt: new Date().toISOString(),
      })
      .then(() => true);
    const result = await Promise.race([
      writeTask,
      new Promise((resolve) => setTimeout(() => resolve(true), 1500)),
    ]);
    return Boolean(result);
  } catch (err) {
    console.warn('⚠️ Chatbot analytics log skipped:', err.message);
    return false;
  }
}

async function handleGetAnalytics(req, res) {
  const hospitalId = String(req.query?.hospitalId || DEFAULT_HOSPITAL_ID).trim();
  const daysParam = Number(req.query?.days || 30);
  const days = Number.isFinite(daysParam) && daysParam > 0 ? Math.min(daysParam, 365) : 0;

  try {
    const { verifyStaffRequest, ensureFirebaseAdmin } = await import('./_lib/adminHelper.js');
    const authCheck = await verifyStaffRequest(req, { hospitalId });
    if (!authCheck.ok) {
      return res.status(authCheck.status).json({
        success: false,
        code: authCheck.code || null,
        error: authCheck.error,
      });
    }

    const { db } = ensureFirebaseAdmin();
    let ref = db
      .collection('hospitals')
      .doc(hospitalId)
      .collection('chatbotLogs')
      .orderBy('createdAt', 'desc')
      .limit(600);

    const snap = await ref.get();
    const cutoffDate =
      days > 0
        ? formatBDDate(new Date(getBDDate().getTime() - (days - 1) * 24 * 60 * 60 * 1000))
        : '';

    const logs = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .filter((item) => !cutoffDate || (item.date && item.date >= cutoffDate));

    const deptCounts = new Map();
    const topicCounts = new Map();
    const intentCounts = new Map();
    const dailyCounts = new Map();

    let totalQueries = 0;
    let symptomAndDoctorQueries = 0;
    let testQueries = 0;
    let bookingIntents = 0;
    let whatsappHandoffs = 0;

    logs.forEach((item) => {
      const intent = VALID_INTENTS.has(item.intent) ? item.intent : 'general';
      intentCounts.set(intent, (intentCounts.get(intent) || 0) + 1);

      if (item.type === 'whatsapp_handoff' || intent === 'whatsapp_handoff') {
        whatsappHandoffs += 1;
      } else {
        totalQueries += 1;
        if (intent === 'doctor_search' || intent === 'symptom_advice') symptomAndDoctorQueries += 1;
        if (intent === 'test_price') testQueries += 1;
        if (intent === 'booking' || item.hasBookingDraft) bookingIntents += 1;
      }

      if (item.date) {
        dailyCounts.set(item.date, (dailyCounts.get(item.date) || 0) + 1);
      }

      if (Array.isArray(item.departments)) {
        item.departments.forEach((dept) => {
          const clean = String(dept || '').trim();
          if (clean) deptCounts.set(clean, (deptCounts.get(clean) || 0) + 1);
        });
      }

      const topic = String(item.topic || '').trim();
      if (topic && item.type !== 'whatsapp_handoff') {
        const key = topic.toLowerCase();
        const prev = topicCounts.get(key) || { name: topic, count: 0, intent };
        prev.count += 1;
        topicCounts.set(key, prev);
      }
    });

    const topDepartments = Array.from(deptCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 12);

    const topTopics = Array.from(topicCounts.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 15);

    const intentBreakdown = Array.from(intentCounts.entries())
      .map(([intent, count]) => ({
        intent,
        label: INTENT_LABELS_BN[intent] || intent,
        count,
      }))
      .sort((a, b) => b.count - a.count);

    const dailyTrend = Array.from(dailyCounts.entries())
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return res.status(200).json({
      success: true,
      summary: {
        totalQueries,
        symptomAndDoctorQueries,
        testQueries,
        bookingIntents,
        whatsappHandoffs,
        uniqueTopics: topicCounts.size,
      },
      topDepartments,
      topTopics,
      intentBreakdown,
      dailyTrend,
      recentLogs: logs.slice(0, 80),
    });
  } catch (err) {
    console.error('❌ Chatbot analytics GET error:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
}

// ==================================================
// 🩺 Staff-Only Prescription OCR & Instant Local Clinical Matcher
// ==================================================
const VISION_WAVE_1 = [
  'gemini-2.5-flash-lite',
  'gemini-2.5-flash',
  'gemini-2.0-flash',
];

const VISION_WAVE_2 = [
  'gemini-flash-latest',
  'gemini-flash-lite-latest',
  'gemini-2.0-flash-lite',
];

// High-precision Bangladeshi clinical shorthand aliases -> canonical search phrases
const CLINICAL_ALIASES = [
  { re: /\b(cbc|complete\s*blood\s*count|tc[\s,]*dc[\s,]*esr|cbc\s*(with|c|&|\+)\s*esr)\b/i, target: 'cbc' },
  { re: /\b(hb%|ha?emoglobin)\b/i, target: 'hb haemoglobin' },
  { re: /\b(fbs\s*(&|and|\+)\s*2\s*h\s*abf|fbs\s*2habf)\b/i, target: 'fbs 2habf' },
  { re: /\b(2\s*h\s*abf|2\s*hrs?\s*abf|2\s*hours?\s*after\s*breakfast|ppbs|abf)\b/i, target: '2habf' },
  { re: /\b(fbs|fasting\s*blood\s*(sugar|glucose))\b/i, target: 'fbs fasting blood sugar' },
  { re: /\b(rbs|random\s*blood\s*(sugar|glucose))\b/i, target: 'rbs random blood glucose' },
  { re: /\b(hba1c|hb\s*a1c|glycated\s*h)\b/i, target: 'hba1c' },
  { re: /\b(ogtt|oral\s*glucose\s*tolerance)\b/i, target: 'ogtt' },
  { re: /\b(s\.?\s*creat(inine)?|serum\s*creat(inine)?|s\.?\s*cr\b)\b/i, target: 'serum creatinine' },
  { re: /\b(s\.?\s*urea|serum\s*urea|blood\s*urea)\b/i, target: 'serum for urea' },
  { re: /\b(s\.?\s*electrolytes?|serum\s*electrolytes?|na\s*k\s*cl)\b/i, target: 'electrolytes serum' },
  { re: /\b(s\.?\s*ca(lcium)?|serum\s*calcium)\b/i, target: 'calcium serum' },
  { re: /\b(s\.?\s*uric\s*acid|serum\s*uric\s*acid)\b/i, target: 'uric acid serum' },
  { re: /\b(s\.?\s*amylase|serum\s*amylase)\b/i, target: 'serum amylase' },
  { re: /\b(s\.?\s*lipase|serum\s*lipase)\b/i, target: 'serum lipase' },
  { re: /\b(s\.?\s*ldh|serum\s*ldh)\b/i, target: 'serum ldh' },
  { re: /\b(s\.?\s*albumin|serum\s*albumin)\b/i, target: 'serum albumin' },
  { re: /\b(alp|alkaline\s*phosphatase)\b/i, target: 'alkaline phosphatase serum alp' },
  { re: /\b(sgpt|alt)\b/i, target: 'sgpt alt' },
  { re: /\b(sgot|ast)\b/i, target: 'sgot ast' },
  { re: /\b(lipid\s*profile|fasting\s*lipid)\b/i, target: 'serum lipid profile fasting' },
  { re: /\b(bilirubin\s*(total|direct|indirect|t\/d)|t\.?\s*bilirubin|s\.?\s*bilirubin)\b/i, target: 'bilirubin serum' },
  { re: /\b(urine\s*r\s*\/?\s*m\s*\/?\s*e|urine\s*r\s*\/?\s*e|urine\s*routine)\b/i, target: 'urine r m e' },
  { re: /\b(urine\s*(for\s*)?c\s*\/?\s*s|urine\s*culture)\b/i, target: 'urine for c s' },
  { re: /\b(blood\s*(for\s*)?c\s*\/?\s*s|blood\s*culture)\b/i, target: 'blood for c s' },
  { re: /\b(sputum\s*(for\s*)?c\s*\/?\s*s|sputum\s*culture)\b/i, target: 'sputum for c s' },
  { re: /\b(upt|urine\s*(for\s*)?pregnancy|urine\s*for\s*pt)\b/i, target: 'urine for pregnancy test pt' },
  { re: /\b(t3[\s,]*t4[\s,]*tsh|thyroid\s*profile)\b/i, target: 't3 t4 tsh thyrod profile' },
  { re: /\b(s\.?\s*tsh|tsh)\b/i, target: 'tsh thyroid stimulating hormone' },
  { re: /\b(ft3|free\s*t3)\b/i, target: 'ft3' },
  { re: /\b(ft4|free\s*t4)\b/i, target: 'ft4' },
  { re: /\b(fsh)\b/i, target: 'fsh follicle stimulating hormone' },
  { re: /\b(hbsag|hbs\s*ag|hepatitis\s*b)\b/i, target: 'hbsag screening r' },
  { re: /\b(anti[\s-]*hcv|hcv|hepatitis\s*c)\b/i, target: 'hcv screening' },
  { re: /\b(vdrl)\b/i, target: 'vdrl' },
  { re: /\b(tpha)\b/i, target: 'tpha' },
  { re: /\b(aso\s*titre|aso)\b/i, target: 'aso titre' },
  { re: /\b(ra\s*(test|factor)|rheumatoid\s*factor)\b/i, target: 'ra test factor' },
  { re: /\b(crp|c[\s-]*reactive\s*protein)\b/i, target: 'c reactive protein crp' },
  { re: /\b(dengue\s*ns1|ns1\s*ag|ict\s*(for\s*)?dengue\s*ns1)\b/i, target: 'dengue ns1 antigen' },
  { re: /\b(dengue\s*(igg|igm|ab|antibody)|ict\s*(for\s*)?dengue\s*igg)\b/i, target: 'ict for dengue igg igm' },
  { re: /\b(ict\s*(for\s*)?malaria|malaria\s*(ict|mp))\b/i, target: 'ict for malaria' },
  { re: /\b(chikungunya)\b/i, target: 'ict for chikungunya' },
  { re: /\b(ict\s*(for\s*)?salmonella|salmonella)\b/i, target: 'ict for salmonella' },
  { re: /\b(widal)\b/i, target: 'widal test' },
  { re: /\b(pt\s*(with|&|\/)?\s*inr|prothrombin\s*time)\b/i, target: 'prothrombin time pt inr' },
  { re: /\b(2d\s*echo|echo\s*2d|echocardiogra(m|phy)|echo)\b/i, target: 'echo 2d' },
  { re: /\b(ecg|ekg)\b/i, target: 'ecg' },
  { re: /\b(cxr\s*p\s*\/?\s*a|x[\s-]*ray\s*chest\s*p\s*\/?\s*a|chest\s*x[\s-]*ray)\b/i, target: 'cxr p a view' },
  { re: /\b(usg\s*(of\s*)?(w\s*\/?\s*a|whole\s*abd(omen)?))\b/i, target: 'usg of whole abdomen' },
  { re: /\b(usg\s*(of\s*)?(l\s*\/?\s*a|lower\s*abd(omen)?|pelvis))\b/i, target: 'usg lower abdomen' },
  { re: /\b(usg\s*(of\s*)?(u\s*\/?\s*a|upper\s*abd(omen)?))\b/i, target: 'usg of upper abdomen' },
  { re: /\b(usg\s*(of\s*)?kub|kub\s*(&|and)?\s*prostate)\b/i, target: 'usg of kub prostate' },
  { re: /\b(usg\s*(of\s*)?hbs)\b/i, target: 'usg of hbs' },
  { re: /\b(usg\s*(of\s*)?(pregnancy|obs|obstetric|fetal|pp))\b/i, target: 'usg of pregnancy profile' },
  { re: /\b(usg\s*(of\s*)?thyroid)\b/i, target: 'usg of thyroid' },
  { re: /\b(usg\s*(of\s*)?(both\s*)?breast)\b/i, target: 'usg of both breast' },
];

function tokenizeClinical(str = '') {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((t) => t.length > 0 && !['of', 'for', 'the', 'and', 'with', 'in', 'test', 'serum', 's'].includes(t));
}

function matchTestLocally(rawWritten = '', rawSuggested = '', rateChart = []) {
  if (!Array.isArray(rateChart) || rateChart.length === 0) return null;
  const combined = `${rawWritten || ''} ${rawSuggested || ''}`.trim();
  const writtenClean = String(rawWritten || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const combinedClean = combined.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  if (!combinedClean) return null;

  // 1) Check curated Bangladeshi clinical shorthand aliases first
  let canonicalTarget = '';
  for (const rule of CLINICAL_ALIASES) {
    if (rule.re.test(combined)) {
      canonicalTarget = rule.target;
      break;
    }
  }

  const queryStr = canonicalTarget || combinedClean;
  const queryTokens = tokenizeClinical(queryStr);
  if (queryTokens.length === 0) return null;

  let bestItem = null;
  let bestScore = 0;

  for (const item of rateChart) {
    const itemNameClean = String(item.name || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const shortClean = String(item.shortName || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const codeClean = String(item.code || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    if (!itemNameClean) continue;

    // Exact name / shortName / code match bonus
    if (
      itemNameClean === queryStr ||
      itemNameClean === combinedClean ||
      (writtenClean && (shortClean === writtenClean || codeClean === writtenClean))
    ) {
      if (Number(item.rate) > 0) {
        return { item, confidence: 'high' };
      }
    }

    const itemTokens = tokenizeClinical(`${itemNameClean} ${shortClean}`);
    if (itemTokens.length === 0) continue;

    let overlap = 0;
    for (const qt of queryTokens) {
      if (itemTokens.includes(qt)) {
        overlap += 1;
      } else if (qt.length >= 4 && itemTokens.some((it) => it.startsWith(qt) || qt.startsWith(it))) {
        overlap += 0.75;
      }
    }

    if (overlap === 0) continue;
    const recall = overlap / queryTokens.length;
    const precision = overlap / itemTokens.length;
    let score = recall * 0.65 + precision * 0.35;

    if (Number(item.rate) > 0) score += 0.05;
    if (canonicalTarget && itemNameClean.includes(canonicalTarget)) score += 0.28;
    if (shortClean && queryTokens.includes(shortClean)) score += 0.14;

    if (score > bestScore) {
      bestScore = score;
      bestItem = item;
    }
  }

  if (bestItem && bestScore >= 0.52) {
    return { item: bestItem, confidence: bestScore >= 0.75 ? 'high' : 'medium' };
  }
  return null;
}

function buildPrepNoteBn(tests = []) {
  const names = tests.map((t) => `${t.suggestedName || ''} ${t.writtenText || ''}`).join(' ').toLowerCase();
  const hasFasting =
    tests.some((t) => t.fasting) ||
    /\b(fbs|ogtt|lipid\s*profile|fasting|whole\s*abdomen|upper\s*abdomen|hbs)\b/i.test(names);
  const hasLowerUsg = /\b(lower\s*abdomen|kub|pregnancy|pelvis)\b/i.test(names);
  const tips = [];
  if (hasFasting) {
    tips.push('খালি পেটের পরীক্ষা (FBS / OGTT / Lipid / USG Abdomen) থাকায় রক্ত বা স্ক্যানের আগে ৮–১২ ঘণ্টা খালি পেটে আসবেন (শুধু সাধারণ পানি পান করা যাবে)।');
  }
  if (hasLowerUsg) {
    tips.push('USG (Lower Abdomen / KUB / Pregnancy)-এর আগে পর্যাপ্ত পানি পান করে প্রস্রাবের চাপ রেখে আসুন।');
  }
  if (tips.length === 0 && tests.length > 0) {
    tips.push('এই পরীক্ষাগুলোর জন্য খালি পেটে আসার প্রয়োজন নেই। দিনের যেকোনো সময় ল্যাবে নমুনা দেওয়া যাবে।');
  }
  return tips.join(' ');
}

async function handlePrescriptionOcr({ req, res, parsedBody, apiKey, groqApiKey }) {
  const hospitalId = String(parsedBody.hospitalId || DEFAULT_HOSPITAL_ID).trim() || DEFAULT_HOSPITAL_ID;
  const authCheck = await verifyStaffRequest(req, { roles: RATE_CHART_VIEW_ROLES, hospitalId });
  if (!authCheck.ok) {
    return res.status(authCheck.status).json({
      success: false,
      error: authCheck.error || 'শুধুমাত্র সুপার এডমিন, এডমিন, মডারেটর ও এডিটর এটি ব্যবহার করতে পারবেন।',
    });
  }

  const rawBase64 = String(parsedBody.imageBase64 || '').trim();
  const mimeType = String(parsedBody.mimeType || 'image/jpeg').trim();
  // Always match against the complete server-side 2,029-test official rate chart!
  const activeChart = await getActiveRateChartForServer(hospitalId);
  const rateChart = activeChart.items || [];

  if (!rawBase64 || rawBase64.length < 100) {
    return res.status(400).json({ success: false, error: 'প্রেসক্রিপশনের একটি পরিষ্কার ছবি আপলোড করুন।' });
  }
  if (rawBase64.length > 6_000_000) {
    return res.status(400).json({ success: false, error: 'ছবিটি অনেক বড়। অনুগ্রহ করে ছোট/কম্প্রেসড ছবি দিন।' });
  }

  // Ultra-compact Vision prompt (zero bloated catalog -> 3x faster & avoids timeouts!)
  const systemInstruction = `You read Bangladeshi doctor prescriptions (handwritten or printed) and extract ONLY diagnostic/pathology/radiology tests (NEVER include medicines/tablets/syrups).
Recognize common BD shorthand: CBC, Hb%, RBS, FBS, 2HABF, HbA1c, OGTT, S.Cr/Creatinine, Urea, Electrolytes, S.Ca, Uric Acid, Bilirubin, SGPT/ALT, SGOT/AST, ALP, Albumin, Amylase, Lipase, Lipid Profile, Urine R/M/E, Urine/Blood/Sputum C/S, UPT, TSH, FT3, FT4, FSH, LH, Prolactin, HBsAg, Anti-HCV, VDRL, TPHA, CRP, RA, ASO, Widal, Dengue NS1, Dengue IgG/IgM, Malaria, PT/INR, ECG, 2D Echo, CXR P/A, X-Ray, USG W/A (Whole Abdomen), USG L/A (Lower Abdomen), USG KUB, USG HBS, USG Pregnancy.
Return ONLY valid JSON:
{"patientName":"","doctorName":"","tests":[{"writtenText":"exact shorthand","suggestedName":"standard English test name","fasting":false}]}`;

  const safeMime = /^image\/(jpeg|jpg|png|webp)$/i.test(mimeType) ? mimeType : 'image/jpeg';
  const contents = [
    {
      role: 'user',
      parts: [
        { text: 'Extract ONLY the prescribed diagnostic/lab/imaging tests from this prescription as compact JSON.' },
        { inlineData: { mimeType: safeMime, data: rawBase64 } },
      ],
    },
  ];

  const errorSummaries = [];
  let sawHighDemand = false;

  const callSingleVisionModel = async (model, signal) => {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const body = {
      systemInstruction: { parts: [{ text: systemInstruction }] },
      contents,
      generationConfig: {
        temperature: 0.1,
        maxOutputTokens: 1200,
        responseMimeType: 'application/json',
      },
    };
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    });
    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      if (response.status === 503 || response.status === 429) sawHighDemand = true;
      const msg = `${model}:${response.status}`;
      errorSummaries.push(msg);
      throw new Error(`${msg} ${errText.slice(0, 80)}`);
    }
    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts
      ?.filter((p) => !p?.thought && typeof p?.text === 'string')
      .map((p) => p.text)
      .join('')
      .trim();
    if (!rawText) {
      errorSummaries.push(`${model}:empty`);
      throw new Error(`${model}:empty`);
    }
    const parsed = safeParseJsonResponse(rawText);
    if (!parsed || typeof parsed !== 'object') {
      errorSummaries.push(`${model}:bad_json`);
      throw new Error(`${model}:bad_json`);
    }
    return { parsed, model };
  };

  // Race a wave of independent models in parallel; first valid winner cancels all others immediately!
  const raceVisionWave = async (models, timeoutMs) => {
    const controllers = models.map(() => new AbortController());
    const timeoutId = setTimeout(() => {
      controllers.forEach((c) => c.abort());
    }, timeoutMs);

    try {
      const result = await Promise.any(
        models.map((m, idx) =>
          callSingleVisionModel(m, controllers[idx].signal).then((ok) => {
            // Cancel losing models immediately to save quota
            controllers.forEach((c, j) => {
              if (j !== idx) c.abort();
            });
            return ok;
          })
        )
      );
      return result;
    } catch (aggErr) {
      if (aggErr?.errors?.some((e) => e?.name === 'AbortError')) {
        errorSummaries.push('timeout');
      }
      return null;
    } finally {
      clearTimeout(timeoutId);
    }
  };

  // Multi-model Groq Vision Backup (Llama 4 Scout -> Llama 4 Maverick) when Gemini has high traffic
  const tryGroqVisionFallback = async () => {
    const groqKey = (groqApiKey || process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY || '').trim();
    if (!groqKey) return null;

    for (const groqModel of GROQ_VISION_MODELS) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 16000);
      try {
        const resp = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${groqKey}`,
          },
          body: JSON.stringify({
            model: groqModel,
            temperature: 0.1,
            max_tokens: 1200,
            response_format: { type: 'json_object' },
            messages: [
              { role: 'system', content: systemInstruction },
              {
                role: 'user',
                content: [
                  {
                    type: 'text',
                    text: 'Extract ONLY the prescribed diagnostic/lab/imaging tests from this prescription as compact JSON.',
                  },
                  {
                    type: 'image_url',
                    image_url: { url: `data:${safeMime};base64,${rawBase64}` },
                  },
                ],
              },
            ],
          }),
          signal: controller.signal,
        });
        clearTimeout(timer);
        if (!resp.ok) {
          errorSummaries.push(`groq:${resp.status}`);
          continue;
        }
        const data = await resp.json();
        const rawText = data?.choices?.[0]?.message?.content || '';
        const parsed = safeParseJsonResponse(rawText);
        if (parsed && typeof parsed === 'object') {
          const shortName = groqModel.includes('maverick')
            ? 'Groq Llama-4 Maverick (Backup)'
            : 'Groq Llama-4 Scout (Backup)';
          return { parsed, model: shortName };
        }
      } catch {
        clearTimeout(timer);
        errorSummaries.push('groq:err');
      }
    }
    return null;
  };

  // Execute: Primary Gemini Vision (Wave 1 -> Wave 2) -> Automatic Free Groq Vision Backup
  let winner = null;
  if (apiKey) {
    winner = await raceVisionWave(VISION_WAVE_1, 14000);
    if (!winner) {
      winner = await raceVisionWave(VISION_WAVE_2, 11000);
    }
  }
  if (!winner) {
    winner = await tryGroqVisionFallback();
  }

  if (winner?.parsed) {
    const rawTests = Array.isArray(winner.parsed.tests) ? winner.parsed.tests.slice(0, 40) : [];
    const enrichedTests = rawTests.map((t) => {
      const writtenText = String(t?.writtenText || '').trim();
      const suggestedName = String(t?.suggestedName || writtenText).trim();
      const matched = matchTestLocally(writtenText, suggestedName, rateChart);
      return {
        writtenText,
        matchedId: matched?.item?.id || '',
        suggestedName: matched?.item?.name || suggestedName,
        code: matched?.item?.code || '',
        shortName: matched?.item?.shortName || '',
        category: matched?.item?.category || '',
        rate: matched?.item ? Number(matched.item.rate) || 0 : 0,
        govtFixed: Boolean(matched?.item?.govtFixed),
        confidence: matched?.confidence || 'low',
        fasting: Boolean(t?.fasting || matched?.item?.fasting),
      };
    });

    return res.status(200).json({
      success: true,
      model: winner.model,
      patientName: String(winner.parsed.patientName || '').trim().slice(0, 80),
      patientAge: String(winner.parsed.patientAge || '').trim().slice(0, 24),
      doctorName: String(winner.parsed.doctorName || '').trim().slice(0, 100),
      tests: enrichedTests,
      prepNoteBn: buildPrepNoteBn(enrichedTests),
    });
  }

  const diagCode = Array.from(new Set(errorSummaries)).slice(0, 6).join(', ');
  const friendlyError = sawHighDemand
    ? `Google AI সার্ভার এই মুহূর্তে অতিরিক্ত ব্যস্ত (${diagCode})। কয়েক সেকেন্ড পর আবার "AI দিয়ে পড়ুন" চাপুন অথবা নিচে থেকে ম্যানুয়ালি টেস্ট যোগ করুন।`
    : `AI থেকে সময়মতো উত্তর পাওয়া যায়নি (${diagCode || 'timeout'})। ছবিটি ভালোভাবে ক্রপ করে আবার চেষ্টা করুন অথবা ম্যানুয়ালি টেস্ট যোগ করুন।`;

  return res.status(sawHighDemand ? 503 : 502).json({
    success: false,
    retryable: true,
    error: friendlyError,
  });
}

// ==================================================
// 🚀 Vercel Serverless Handler: GET (Analytics) & POST (Chat / Events) /api/chatbot
// ==================================================
export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method === 'GET') {
    return handleGetAnalytics(req, res);
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  const clientIp =
    (req.headers['x-forwarded-for'] || '').toString().split(',')[0].trim() ||
    req.socket?.remoteAddress ||
    'unknown';

  if (!checkRateLimit(clientIp)) {
    return res.status(429).json({
      success: false,
      answer:
        'দুঃখিত স্যার/ম্যাডাম, একটু বেশি মেসেজ হয়ে গেছে। অনুগ্রহ করে কয়েক মিনিট পর আবার লিখুন অথবা জরুরি প্রয়োজনে কল করুন: ০১৮৮৬-৭৭৬৫১২।',
      showCallButton: true,
    });
  }

  try {
    let parsedBody = req.body;
    if (typeof parsedBody === 'string') {
      try {
        parsedBody = JSON.parse(parsedBody);
      } catch {
        parsedBody = {};
      }
    }

    const {
      eventType,
      department,
      message,
      question,
      history = [],
      hospitalId = DEFAULT_HOSPITAL_ID,
      clientContext = null,
    } = parsedBody || {};

    // ✅ Lightweight event tracking (e.g. 1-Tap WhatsApp Handoff click — no Gemini key needed)
    if (eventType === 'whatsapp_handoff') {
      const loggedOnServer = await logChatbotEvent(hospitalId, {
        type: 'whatsapp_handoff',
        query: String(message || 'WhatsApp সরাসরি যোগাযোগ').trim().slice(0, 240),
        intent: 'whatsapp_handoff',
        topic: 'WhatsApp হ্যান্ডঅফ',
        departments: department ? [String(department).trim()] : [],
        matchedDoctorCount: 0,
        hasBookingDraft: false,
      });
      return res.status(200).json({ success: true, loggedOnServer });
    }

    // 🔒 Role-Locked Private Lab Rate Chart Actions (NEVER public; runs without needing AI keys)
    if (parsedBody?.action === 'get_lab_rate_chart') {
      return await handleGetLabRateChart({ req, res, parsedBody });
    }
    if (parsedBody?.action === 'save_lab_rate_chart') {
      return await handleSaveLabRateChart({ req, res, parsedBody });
    }

    const apiKey = (
      process.env.GEMINI_API_KEY ||
      process.env.VITE_GEMINI_API_KEY ||
      process.env.GOOGLE_API_KEY ||
      ''
    ).trim();
    const groqApiKey = (
      process.env.GROQ_API_KEY ||
      process.env.VITE_GROQ_API_KEY ||
      ''
    ).trim();

    if (!apiKey && !groqApiKey) {
      console.error('❌ Neither GEMINI_API_KEY nor GROQ_API_KEY is set in Vercel environment variables');
      return res.status(503).json({
        success: false,
        answer:
          'দুঃখিত স্যার/ম্যাডাম, এই মুহূর্তে আমাদের অনলাইন সহায়ক আপডেট হচ্ছে। অনুগ্রহ করে একটু পর চেষ্টা করুন অথবা সরাসরি কল করুন: ০১৮৮৬-৭৭৬৫১২।',
        error: 'GEMINI_API_KEY বা GROQ_API_KEY কনফিগার করা নেই।',
        showCallButton: true,
      });
    }

    // ✅ Staff-Only 1-Click Prescription OCR & Quotation Action
    if (parsedBody?.action === 'prescription_ocr') {
      return await handlePrescriptionOcr({ req, res, parsedBody, apiKey, groqApiKey });
    }

    const userText = String(message || question || '').trim();
    if (!userText) {
      return res.status(400).json({ success: false, error: 'মেসেজ খালি হতে পারবে না।' });
    }
    if (userText.length > 1000) {
      return res.status(400).json({
        success: false,
        answer: 'অনুগ্রহ করে একটু সংক্ষেপে আপনার কথাটি লিখুন।',
      });
    }

    // 1. Load live hospital directory + website research in parallel
    const [adminDirectory, websiteText] = await Promise.all([
      loadHospitalDataFromAdmin(hospitalId),
      getWebsiteResearchText(),
    ]);

    const clientDirectory = normalizeClientSnapshot(clientContext);
    let directory;
    if (adminDirectory && adminDirectory.doctors.length > 0) {
      // Merge fresh client-side private fees if server cache hasn't refreshed yet
      if (clientDirectory.doctorMap.size > 0) {
        adminDirectory.doctors.forEach((doc) => {
          const cDoc = clientDirectory.doctorMap.get(doc.id);
          if (cDoc) {
            if (!doc.visitFee && cDoc.visitFee) doc.visitFee = cDoc.visitFee;
            if (!doc.followUpFee && cDoc.followUpFee) doc.followUpFee = cDoc.followUpFee;
          }
        });
      }
      directory = adminDirectory;
    } else {
      directory = clientDirectory;
    }

    const upcomingDays = getNextDaysScheduleMap(10);
    const systemInstruction = buildSystemInstruction(directory, websiteText, upcomingDays);

    // 2. Build clean multi-turn Gemini conversation contents (last 10 messages)
    const safeHistory = Array.isArray(history) ? history.slice(-10) : [];
    const contents = [];

    for (const item of safeHistory) {
      if (!item || !item.text) continue;
      const role = item.role === 'user' ? 'user' : 'model';
      const text = String(item.text).trim().slice(0, 1200);
      if (!text) continue;
      // Gemini requires alternating roles; merge consecutive same-role messages safely
      if (contents.length > 0 && contents[contents.length - 1].role === role) {
        contents[contents.length - 1].parts[0].text += `\n${text}`;
      } else {
        contents.push({ role, parts: [{ text }] });
      }
    }

    // Ensure conversation starts with a user message for Gemini API compliance
    while (contents.length > 0 && contents[0].role !== 'user') {
      contents.shift();
    }

    if (contents.length > 0 && contents[contents.length - 1].role === 'user') {
      contents[contents.length - 1].parts[0].text += `\n${userText}`;
    } else {
      contents.push({ role: 'user', parts: [{ text: userText }] });
    }

    // 3. Generate reply with Gemini (Primary) -> Groq (Automatic Free Backup)
    const { text: rawOutput, model: usedModel } = await callGeminiWithFallback({
      apiKey,
      groqApiKey,
      systemInstruction,
      contents,
    });

    const parsed = safeParseJsonResponse(rawOutput);

    if (!parsed || typeof parsed !== 'object') {
      return res.status(200).json({
        success: true,
        model: usedModel,
        answer:
          rawOutput ||
          'আসসালামু আলাইকুম স্যার/ম্যাডাম! আল-আফিয়াহ হসপিটাল থেকে বলছি। আপনাকে কীভাবে সাহায্য করতে পারি?',
        doctors: [],
        quickReplies: ['আজকের ডাক্তার তালিকা', 'সিরিয়াল নিতে চাই', 'হাসপাতালের ঠিকানা'],
        bookingDraft: null,
        showMap: false,
        showCallButton: false,
      });
    }

    // 4. Resolve recommended doctors from verified directory (include ALL doctors in matched departments — zero omissions)
    const rawRecIds = Array.isArray(parsed.recommendedDoctorIds)
      ? parsed.recommendedDoctorIds.map((id) => String(id).trim()).filter(Boolean)
      : [];

    const filterDate =
      typeof parsed.filterDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.filterDate.trim())
        ? parsed.filterDate.trim()
        : '';

    const isDoctorAvailableOnDate = (doc, dateStr) => {
      if (!dateStr) return true;
      if (Array.isArray(doc.offDates) && doc.offDates.includes(dateStr)) return false;
      if (Array.isArray(doc.oneTimeDates) && doc.oneTimeDates.includes(dateStr)) return true;
      const [yy, mm, dd] = dateStr.split('-').map(Number);
      const dayBn = BANGLA_DAYS[new Date(Date.UTC(yy, mm - 1, dd)).getUTCDay()];
      return !Array.isArray(doc.days) || doc.days.length === 0 || doc.days.includes(dayBn);
    };

    const normalizeDeptKey = (str) => String(str || '').trim().toLowerCase().replace(/\s+/g, ' ');
    const targetDeptKeys = new Set();

    if (Array.isArray(parsed.recommendedDepartments)) {
      parsed.recommendedDepartments.forEach((deptLabel) => {
        const key = normalizeDeptKey(deptLabel);
        if (!key) return;
        directory.departmentNames.forEach((actualName) => {
          const actualKey = normalizeDeptKey(actualName);
          if (actualKey === key || actualKey.includes(key) || key.includes(actualKey)) {
            targetDeptKeys.add(actualKey);
          }
        });
      });
    }

    // Safety net: if AI returned 2+ doctors from the same department, auto-expand to ALL doctors in that department
    const deptCountsFromIds = new Map();
    rawRecIds.forEach((id) => {
      const doc = directory.doctorMap.get(id);
      if (doc?.deptName) {
        const key = normalizeDeptKey(doc.deptName);
        deptCountsFromIds.set(key, (deptCountsFromIds.get(key) || 0) + 1);
      }
    });
    deptCountsFromIds.forEach((count, key) => {
      if (count >= 2) targetDeptKeys.add(key);
    });

    const resolvedDoctors = [];
    const seenDocIds = new Set();

    const pushDoctor = (doc) => {
      if (!doc || seenDocIds.has(doc.id)) return;
      seenDocIds.add(doc.id);
      resolvedDoctors.push({
        id: doc.id,
        name: doc.name,
        nameEn: doc.nameEn,
        deptId: doc.deptId,
        deptName: doc.deptName,
        quals: doc.quals,
        spec: doc.spec,
        specialty: doc.spec,
        inst: doc.inst,
        workplace: doc.inst,
        timeSlots: doc.timeSlots,
        timeText: doc.timeText,
        imageUrl: doc.imageUrl,
        days: doc.days,
        offDates: doc.offDates,
        oneTimeDates: doc.oneTimeDates,
        isOneTime: Boolean(doc.isOneTime),
      });
    };

    // First include ALL doctors in every matched department (preserving official hospital order)
    if (targetDeptKeys.size > 0) {
      directory.doctors.forEach((doc) => {
        const key = normalizeDeptKey(doc.deptName);
        if (targetDeptKeys.has(key) && isDoctorAvailableOnDate(doc, filterDate)) {
          pushDoctor(doc);
        }
      });
    }

    // Also include any explicitly recommended doctors (e.g. single-doctor lookup or cross-department match)
    rawRecIds.forEach((id) => {
      const doc = directory.doctorMap.get(id);
      if (doc && isDoctorAvailableOnDate(doc, filterDate)) {
        pushDoctor(doc);
      }
    });

    // Hard safety cap so UI remains responsive
    if (resolvedDoctors.length > 30) {
      resolvedDoctors.length = 30;
    }

    // 5. Validate bookingDraft carefully before allowing readyToConfirm
    let cleanDraft = null;
    if (parsed.bookingDraft && typeof parsed.bookingDraft === 'object') {
      const rawDraft = parsed.bookingDraft;
      const matchedDoc = rawDraft.doctorId
        ? directory.doctorMap.get(String(rawDraft.doctorId))
        : null;

      const cleanMobile = normalizeBDMobile(rawDraft.mobile);
      const cleanAge = normalizeAge(rawDraft.age);
      const dateStr =
        typeof rawDraft.bookingDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(rawDraft.bookingDate)
          ? rawDraft.bookingDate
          : '';
      const patientName = String(rawDraft.patientName || '').trim();
      const patientNameEn = String(rawDraft.patientNameEn || '').trim();
      const gender = ['পুরুষ', 'মহিলা', 'অন্যান্য'].includes(rawDraft.gender)
        ? rawDraft.gender
        : 'পুরুষ';

      // Verify date is today or future & doctor sits on that day & not OFF
      let isDateValidForDoctor = false;
      if (matchedDoc && dateStr && dateStr >= upcomingDays[0].date) {
        const isOff = matchedDoc.offDates.includes(dateStr);
        const isOneTime = matchedDoc.oneTimeDates.includes(dateStr);
        const [yy, mm, dd] = dateStr.split('-').map(Number);
        const dayBn = BANGLA_DAYS[new Date(Date.UTC(yy, mm - 1, dd)).getUTCDay()];
        const sitsRegular =
          matchedDoc.days.length === 0 || matchedDoc.days.includes(dayBn);
        isDateValidForDoctor = !isOff && (sitsRegular || isOneTime);
      }

      const readyToConfirm = Boolean(
        rawDraft.readyToConfirm &&
          matchedDoc &&
          isDateValidForDoctor &&
          patientName.length >= 2 &&
          cleanMobile &&
          cleanAge
      );

      if (readyToConfirm) {
        cleanDraft = {
          readyToConfirm: true,
          doctorId: matchedDoc.id,
          doctorName: matchedDoc.name,
          doctorNameEn: matchedDoc.nameEn || matchedDoc.name,
          deptId: matchedDoc.deptId,
          deptName: matchedDoc.deptName,
          doctorQuals: matchedDoc.quals || '',
          doctorTime: formatTimeSlotsForDate(matchedDoc.timeSlots, dateStr) || matchedDoc.timeText || '',
          isOneTime: Boolean(matchedDoc.isOneTime || matchedDoc.oneTimeDates.includes(dateStr)),
          bookingDate: dateStr,
          patientName,
          patientNameEn: /^[A-Za-z\s.'-]+$/.test(patientNameEn)
            ? patientNameEn
            : /^[A-Za-z\s.'-]+$/.test(patientName)
              ? patientName
              : patientName,
          mobile: cleanMobile,
          age: cleanAge,
          gender,
        };
      }
    }

    const quickReplies = Array.isArray(parsed.quickReplies)
      ? parsed.quickReplies
          .map((q) => String(q || '').trim())
          .filter((q) => q && q.length <= 40)
          .slice(0, 3)
      : [];

    const safeIntent = VALID_INTENTS.has(parsed.intent)
      ? parsed.intent
      : inferFallbackIntent(userText, resolvedDoctors);
    const safeTopic =
      String(parsed.topic || '').trim().slice(0, 60) ||
      (resolvedDoctors[0]?.deptName ? resolvedDoctors[0].deptName : userText.slice(0, 40));
    const loggedDepartments = Array.from(
      new Set(
        [
          ...(Array.isArray(parsed.recommendedDepartments) ? parsed.recommendedDepartments : []),
          ...resolvedDoctors.map((d) => d.deptName),
        ]
          .map((d) => String(d || '').trim())
          .filter(Boolean)
      )
    ).slice(0, 3);

    const showWhatsApp = Boolean(
      parsed.showWhatsApp ||
        parsed.showCallButton ||
        safeIntent === 'test_price' ||
        safeIntent === 'location_contact'
    );

    // ✅ Best-effort non-blocking analytics log for Admin Chatbot Insights
    const analyticsPayload = {
      type: 'query',
      query: userText.slice(0, 240),
      intent: safeIntent,
      topic: safeTopic,
      departments: loggedDepartments,
      matchedDoctorCount: resolvedDoctors.length,
      hasBookingDraft: Boolean(cleanDraft),
      model: usedModel || '',
    };
    const loggedOnServer = await logChatbotEvent(hospitalId, analyticsPayload);

    return res.status(200).json({
      success: true,
      model: usedModel,
      answer: String(parsed.reply || '').trim() || 'স্যার/ম্যাডাম, আপনাকে কীভাবে সাহায্য করতে পারি?',
      doctors: resolvedDoctors,
      quickReplies,
      bookingDraft: cleanDraft,
      showMap: Boolean(parsed.showMap),
      showCallButton: Boolean(parsed.showCallButton),
      showWhatsApp,
      detectedDepartment: loggedDepartments[0] || '',
      loggedOnServer,
      analytics: analyticsPayload,
    });
  } catch (error) {
    console.error('❌ /api/chatbot error:', error.message);
    return res.status(500).json({
      success: false,
      answer:
        'দুঃখিত স্যার/ম্যাডাম, এই মুহূর্তে একটু ব্যস্ততা চলছে। অনুগ্রহ করে কয়েক সেকেন্ড পর আবার লিখুন অথবা সরাসরি কল করুন: ০১৮৮৬-৭৭৬৫১২।',
      showCallButton: true,
    });
  }
}
