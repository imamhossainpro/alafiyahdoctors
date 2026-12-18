// src/utils/symptomSearch.js
// ==================================================
// 🔍 Smart Bengali / Banglish / English Symptom & Doctor Search Engine
// ==================================================
// Zero API cost, instant client-side matching against live Firestore
// departments & 7-day weekday panels.
// ==================================================

import { WEEKDAYS_BN, WEEKDAY_SHORT_BN } from './timeSlots';

/**
 * Curated quick-tap popular symptoms shown below the homepage search input.
 */
export const QUICK_SYMPTOM_CHIPS = [
  { id: 'fever', label: 'জ্বর ও কাশি', query: 'জ্বর ও কাশি' },
  { id: 'gynae', label: 'গাইনী ও প্রসূতি', query: 'গাইনী' },
  { id: 'child', label: 'শিশু রোগ', query: 'বাচ্চার জ্বর' },
  { id: 'heart', label: 'বুকে ব্যথা / হার্ট', query: 'বুকে ব্যথা' },
  { id: 'dental', label: 'দাঁতে ব্যথা', query: 'দাঁতে ব্যথা' },
  { id: 'ortho', label: 'কোমর ও হাঁটু ব্যথা', query: 'কোমর ব্যথা' },
  { id: 'diabetes', label: 'ডায়াবেটিস ও থাইরয়েড', query: 'ডায়াবেটিস' },
  { id: 'skin', label: 'চর্ম ও অ্যালার্জি', query: 'চুলকানি' },
  { id: 'ent', label: 'নাক-কান-গলা', query: 'কানে ব্যথা' },
  { id: 'surgery', label: 'সার্জারি / পাইলস', query: 'পাইলস' },
];

/**
 * Symptom-to-department knowledge rules (Bengali + Banglish + English).
 * Matches against live Firestore department names via `deptPattern`.
 */
const SYMPTOM_RULES = [
  {
    id: 'medicine',
    deptPattern: /মেডিসিন|medicine|জেনারেল|ফিজিশিয়ান|ফিজিশিয়ান/i,
    reasonBn: 'মেডিসিন ও সাধারণ রোগ',
    keywords: [
      'জ্বর', 'ঠান্ডা', 'কাশি', 'সর্দি', 'মাথা ব্যথা', 'মাথাব্যথা', 'মাইগ্রেন',
      'গ্যাস্ট্রিক', 'গ্যাস', 'এসিডিটি', 'অ্যাসিডিটি', 'পেট ব্যথা', 'পেটব্যথা',
      'বমি', 'পাতলা পায়খানা', 'পাতলা পায়খানা', 'ডায়রিয়া', 'ডায়রিয়া',
      'টাইফয়েড', 'টাইফয়েড', 'ডেঙ্গু', 'দুর্বলতা', 'শ্বাসকষ্ট', 'অ্যাজমা',
      'হাঁপানি', 'লিভার', 'জন্ডিস', 'বক্ষব্যাধি', 'প্রেসার', 'রক্তচাপ',
      'মেডিসিন', 'চেকআপ', 'শরীর ব্যথা', 'মাথা ঘোরা',
      'fever', 'cold', 'cough', 'headache', 'migraine', 'gastric', 'acidity',
      'stomach', 'vomiting', 'diarrhea', 'dengue', 'typhoid', 'weakness',
      'asthma', 'liver', 'jaundice', 'medicine', 'general', 'physician',
      'jor', 'kashi', 'sordi', 'matha betha', 'pet betha', 'gas', 'bomi',
    ],
  },
  {
    id: 'gynae',
    deptPattern: /গাইনী|প্রসূতি|নারী|gynae|gyne|obs/i,
    reasonBn: 'গাইনী ও প্রসূতি (মহিলা বিশেষজ্ঞ)',
    keywords: [
      'গাইনী', 'গাইনি', 'প্রসূতি', 'গর্ভবতী', 'গর্ভকালীন', 'প্রেগন্যান্সি',
      'প্রেগনেন্সি', 'ডেলিভারি', 'নরমাল ডেলিভারি', 'সিজার', 'সিজারিয়ান',
      'মাসিক', 'পিরিয়ড', 'পিরিয়ড', 'সাদা স্রাব', 'বন্ধ্যাত্ব', 'বাচ্চা না হওয়া',
      'জরায়ু', 'জরায়ু', 'টিউমার', 'সিস্ট', 'স্তন', 'মহিলা ডাক্তার', 'নারী',
      'gynae', 'gyne', 'gynecology', 'pregnancy', 'pregnant', 'delivery',
      'caesarean', 'c-section', 'period', 'infertility', 'female doctor',
      'masik', 'mohila', 'nari', 'gorbho',
    ],
  },
  {
    id: 'pediatrics',
    deptPattern: /শিশু|নবজাতক|nicu|pediatric|child/i,
    reasonBn: 'শিশু ও নবজাতক রোগ',
    keywords: [
      'শিশু', 'বাচ্চা', 'বাচ্চার', 'বাচ্চার জ্বর', 'বাচ্চার কাশি', 'বাচ্চার ঠান্ডা',
      'বাচ্চার বমি', 'বাচ্চার পাতলা পায়খানা', 'নবজাতক', 'ছোট বাচ্চা', 'টিকা',
      'নিউমোনিয়া', 'নিউমোনিয়া', 'এনআইসিইউ', 'খাবার অরুচি', 'কিশোর',
      'child', 'baby', 'infant', 'newborn', 'pediatric', 'pediatrician', 'nicu',
      'baccha', 'bacchar', 'shishu', 'bacchar jor', 'bacchar kashi',
    ],
  },
  {
    id: 'cardiology',
    deptPattern: /হৃদরোগ|কার্ডিও|cardio|heart/i,
    reasonBn: 'হৃদরোগ ও ব্লাড প্রেসার',
    keywords: [
      'হৃদরোগ', 'হার্ট', 'বুকে ব্যথা', 'বুক ব্যথা', 'বুক ধড়ফড়', 'বুক ধড়ফড়',
      'উচ্চ রক্তচাপ', 'প্রেসার', 'হাই প্রেসার', 'ব্লাড প্রেসার', 'হার্ট অ্যাটাক',
      'স্ট্রোক', 'ইসিজি', 'ইকো', 'শ্বাসকষ্ট', 'কার্ডিওলজি',
      'heart', 'chest pain', 'cardiology', 'cardiologist', 'cardiac', 'bp',
      'blood pressure', 'hypertension', 'ecg', 'echo', 'buke betha', 'buk betha',
    ],
  },
  {
    id: 'dental',
    deptPattern: /ডেন্টাল|দন্ত|দাঁত|dental/i,
    reasonBn: 'দাঁত ও মুখের চিকিৎসা',
    keywords: [
      'দাঁত', 'দাত', 'দাঁতে ব্যথা', 'দাঁত ব্যথা', 'দাতে ব্যথা', 'মাড়ি', 'মাড়ি',
      'মাড়ি দিয়ে রক্ত', 'দাঁত তোলা', 'দাঁত উত্তোলন', 'স্কেলিং', 'রুট ক্যানেল',
      'ফিলিং', 'মুখের ঘা', 'আক্কেল দাঁত', 'ডেন্টাল', 'দন্ত', 'মুখের দুর্গন্ধ',
      'dental', 'dentist', 'tooth', 'teeth', 'toothache', 'gum', 'root canal',
      'scaling', 'filling', 'dat', 'dath', 'date betha', 'dat betha',
    ],
  },
  {
    id: 'orthopedic',
    deptPattern: /অর্থো|হাড়|হাড়|জয়েন্ট|জয়েন্ট|বাত|ortho/i,
    reasonBn: 'হাড়, জয়েন্ট ও বাত ব্যথা',
    keywords: [
      'অর্থোপেডিক', 'হাড়', 'হাড়', 'হাড় ভাঙা', 'হাড় ভাঙা', 'কোমর ব্যথা',
      'কোমরব্যথা', 'হাঁটু ব্যথা', 'হাটু ব্যথা', 'ঘাড় ব্যথা', 'ঘাড় ব্যথা',
      'পিঠ ব্যথা', 'জয়েন্ট ব্যথা', 'জয়েন্ট ব্যথা', 'বাত', 'বাত ব্যথা',
      'মেরুদণ্ড', 'মচকে যাওয়া', 'আঘাত', 'পা ব্যথা', 'হাত ব্যথা', 'অ্যাক্সিডেন্ট',
      'ortho', 'orthopedic', 'bone', 'fracture', 'joint', 'back pain',
      'knee pain', 'neck pain', 'arthritis', 'spine', 'komor betha',
      'hatu betha', 'ghar betha', 'har', 'bat',
    ],
  },
  {
    id: 'surgery',
    deptPattern: /সার্জারী|সার্জারি|surgery|ল্যাপারো/i,
    reasonBn: 'জেনারেল ও ল্যাপারোস্কোপিক সার্জারি',
    keywords: [
      'সার্জারী', 'সার্জারি', 'অপারেশন', 'অ্যাপেন্ডিসাইটিস', 'এপেন্ডিসাইটিস',
      'হার্নিয়া', 'হার্নিয়া', 'পিত্তথলি', 'পিত্তথলির পাথর', 'পাথর', 'পাইলস',
      'অর্শ', 'ফিস্টুলা', 'এনাল ফিশার', 'মলদ্বার', 'টিউমার', 'ফোঁড়া', 'ফোড়া',
      'ল্যাপারোস্কোপি', 'স্তনের চাকা', 'খতনা', 'সুন্নতে খতনা',
      'surgery', 'surgeon', 'operation', 'piles', 'fistula', 'fissure',
      'hernia', 'appendix', 'appendicitis', 'gallstone', 'tumor', 'abscess',
      'laparoscopy',
    ],
  },
  {
    id: 'diabetes',
    deptPattern: /ডায়াবেটিস|ডায়াবেটিস|থাইরয়েড|থাইরয়েড|হরমোন|diabet|endocrin/i,
    reasonBn: 'ডায়াবেটিস, থাইরয়েড ও হরমোন',
    keywords: [
      'ডায়াবেটিস', 'ডায়াবেটিস', 'সুগার', 'রক্তে সুগার', 'ইনসুলিন', 'থাইরয়েড',
      'থাইরয়েড', 'হরমোন', 'গলগণ্ড', 'গলা ফোলা', 'ঘন ঘন প্রস্রাব',
      'diabetes', 'diabetic', 'sugar', 'insulin', 'thyroid', 'hormone',
      'endocrinology', 'endocrinologist', 'pcos',
    ],
  },
  {
    id: 'dermatology',
    deptPattern: /চর্ম|যৌন|skin|derma/i,
    reasonBn: 'চর্ম, অ্যালার্জি ও চুলের সমস্যা',
    keywords: [
      'চর্ম', 'চর্মরোগ', 'চুলকানি', 'অ্যালার্জি', 'এলার্জি', 'দাদ', 'একজিমা',
      'ব্রণ', 'ব্রন', 'মেছতা', 'দাগ', 'চুল পড়া', 'চুল পড়া', 'টাক', 'খুশকি',
      'নখ', 'যৌন', 'ফুসকুড়ি', 'ফুসকুড়ি', 'র‍্যাশ', 'ঘামাচি', 'খোসপাঁচড়া',
      'skin', 'dermatology', 'dermatologist', 'allergy', 'itching', 'eczema',
      'ringworm', 'acne', 'pimple', 'hair fall', 'dandruff', 'rash',
      'chulkani', 'bron', 'dad', 'chul pora', 'chormo',
    ],
  },
  {
    id: 'ent',
    deptPattern: /নাক|কান|গলা|ent/i,
    reasonBn: 'নাক, কান ও গলা (ENT)',
    keywords: [
      'নাক', 'কান', 'গলা', 'কানে ব্যথা', 'কান ব্যথা', 'কান পাকা', 'কান দিয়ে পুঁজ',
      'কানে কম শোনা', 'টনসিল', 'গলা ব্যথা', 'নাক বন্ধ', 'সাইনাস', 'সাইনোসাইটিস',
      'পলিপ', 'নাক দিয়ে রক্ত', 'গলার স্বর', 'নাক ডাকা',
      'ent', 'ear', 'nose', 'throat', 'tonsil', 'sinus', 'polyp', 'hearing',
      'kane betha', 'kan betha', 'gola betha', 'nak bondho',
    ],
  },
  {
    id: 'nutrition',
    deptPattern: /খাদ্য|পুষ্টি|nutrition|diet/i,
    reasonBn: 'খাদ্য, ডায়েট ও পুষ্টি পরামর্শ',
    keywords: [
      'খাদ্য', 'পুষ্টি', 'ডায়েট', 'ডায়েট', 'ওজন কমানো', 'ওজন বাড়ানো',
      'ওজন বাড়ানো', 'মোটা', 'চিকন', 'খাবার তালিকা', 'ডায়েট চার্ট',
      'diet', 'nutrition', 'nutritionist', 'dietitian', 'weight loss',
      'weight gain', 'obesity', 'khabar', 'pushti', 'ojon',
    ],
  },
];

const GENERIC_STOP_TOKENS = new Set([
  'ব্যথা',
  'রোগ',
  'সমস্যা',
  'চিকিৎসা',
  'ডাক্তার',
  'বিভাগ',
  'বিশেষজ্ঞ',
  'ও',
  'এবং',
  'এর',
  'জন্য',
  'pain',
  'doctor',
  'dr',
  'problem',
  'treatment',
  'department',
  'betha',
]);

function normalizeText(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[।,.:;()\-_/]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Builds a lookup map: doctorId -> ordered Bangla weekday names where the doctor sits.
 */
export function buildDoctorDaysMap(panels = []) {
  const map = new Map();
  (panels || []).forEach((panel) => {
    const dayName = String(panel?.name || '').trim();
    if (!dayName) return;
    const ids = Array.isArray(panel?.activeDoctorIds) ? panel.activeDoctorIds : [];
    ids.forEach((docId) => {
      if (!map.has(docId)) map.set(docId, new Set());
      map.get(docId).add(dayName);
    });
  });

  const ordered = new Map();
  map.forEach((daySet, docId) => {
    const sorted = WEEKDAYS_BN.filter((d) => daySet.has(d));
    ordered.set(docId, sorted.length > 0 ? sorted : Array.from(daySet));
  });
  return ordered;
}

export function formatDoctorDaysCompactBn(days = []) {
  if (!Array.isArray(days) || days.length === 0) return '';
  if (days.length >= 7) return 'প্রতিদিন';
  return days.map((d) => WEEKDAY_SHORT_BN[d] || d).join(', ');
}

/**
 * Searches live website departments & doctors by symptom, specialty, department, or name.
 *
 * @returns {{
 *   query: string,
 *   matchedDepts: Array<{ id: string, name: string, color: string, reason: string }>,
 *   doctors: Array<object>,
 * }}
 */
export function searchDoctorsBySymptomOrQuery({
  query = '',
  departments = [],
  panels = [],
  todayWeekday = '',
  offDoctorIds = null,
}) {
  const cleanQuery = normalizeText(query);
  if (!cleanQuery) {
    return { query: '', matchedDepts: [], doctors: [] };
  }

  const tokens = cleanQuery
    .split(' ')
    .filter((t) => t.length >= 2 && !GENERIC_STOP_TOKENS.has(t));
  const doctorDaysMap = buildDoctorDaysMap(panels);
  const offSet = offDoctorIds instanceof Set ? offDoctorIds : new Set();

  // 1. Identify symptom-matched rules
  const rawMatchedRules = [];
  SYMPTOM_RULES.forEach((rule) => {
    let strength = 0;
    for (const kw of rule.keywords) {
      const nkw = normalizeText(kw);
      if (!nkw) continue;
      if (cleanQuery === nkw) {
        strength = Math.max(strength, 100);
      } else if (cleanQuery.includes(nkw) && nkw.length >= 2) {
        strength = Math.max(strength, 88);
      } else if (nkw.includes(cleanQuery) && cleanQuery.length >= 2) {
        strength = Math.max(strength, 74);
      } else if (
        tokens.length > 0 &&
        tokens.some((tok) => nkw.includes(tok) || tok.includes(nkw))
      ) {
        strength = Math.max(strength, 58);
      }
    }
    if (strength > 0) {
      rawMatchedRules.push({ rule, strength });
    }
  });

  // If we have strong/exact phrase matches (e.g. "দাঁতে ব্যথা", "বাচ্চার জ্বর"),
  // drop weak single-token fallback matches so results stay laser-accurate!
  const bestStrength = rawMatchedRules.reduce((m, r) => Math.max(m, r.strength), 0);
  const minAcceptedStrength = bestStrength >= 88 ? 82 : 0;
  const matchedRuleSet = new Map();
  rawMatchedRules
    .filter((r) => r.strength >= minAcceptedStrength)
    .forEach((r) => matchedRuleSet.set(r.rule.id, r));

  // 2. Score every department & doctor from live Firestore data
  const matchedDeptsMap = new Map();
  const scoredDoctors = [];

  (departments || []).forEach((dept) => {
    const deptNameNorm = normalizeText(dept?.name || '');
    let deptSymptomScore = 0;
    let deptReason = '';

    // Check symptom rules targeting this department
    matchedRuleSet.forEach(({ rule, strength }) => {
      if (rule.deptPattern.test(dept?.name || '')) {
        if (strength > deptSymptomScore) {
          deptSymptomScore = strength;
          deptReason = rule.reasonBn;
        }
      }
    });

    // Check direct department name match
    const directDeptMatch =
      deptNameNorm.includes(cleanQuery) ||
      (tokens.length > 0 && tokens.some((t) => deptNameNorm.includes(t)));
    if (directDeptMatch) {
      deptSymptomScore = Math.max(deptSymptomScore, 92);
      if (!deptReason) deptReason = dept.name;
    }

    if (deptSymptomScore > 0) {
      matchedDeptsMap.set(dept.id, {
        id: dept.id,
        name: dept.name,
        color: dept.color || '#12366A',
        reason: deptReason || dept.name,
        score: deptSymptomScore,
      });
    }

    (dept.doctors || []).forEach((doc) => {
      if (!doc || !doc.id) return;

      const nameNorm = normalizeText(`${doc.name || ''} ${doc.nameEn || ''}`);
      const specNorm = normalizeText(`${doc.specialty || ''} ${doc.spec || ''}`);
      const qualsNorm = normalizeText(`${doc.quals || ''} ${doc.workplace || ''} ${doc.inst || ''}`);

      let score = 0;
      let matchType = 'symptom';

      if (nameNorm.includes(cleanQuery)) {
        score = 130;
        matchType = 'name';
      } else if (tokens.length > 0 && tokens.every((t) => nameNorm.includes(t))) {
        score = 115;
        matchType = 'name';
      } else if (specNorm.includes(cleanQuery)) {
        score = 98;
        matchType = 'specialty';
      } else if (deptSymptomScore > 0) {
        score = deptSymptomScore;
        matchType = directDeptMatch ? 'department' : 'symptom';
      } else if (
        tokens.length > 0 &&
        tokens.some((t) => nameNorm.includes(t) || specNorm.includes(t) || qualsNorm.includes(t))
      ) {
        score = 50;
        matchType = 'keyword';
      }

      if (score <= 0) return;

      const days = doctorDaysMap.get(doc.id) || [];
      const sitsToday = Boolean(todayWeekday && days.includes(todayWeekday));
      const isOffToday = sitsToday && offSet.has(doc.id);

      // Slight priority boost for doctors available today (not OFF)
      const finalScore = score + (sitsToday && !isOffToday ? 12 : 0);

      scoredDoctors.push({
        ...doc,
        deptId: dept.id,
        deptName: dept.name,
        deptColor: dept.color || '#12366A',
        days,
        daysCompactBn: formatDoctorDaysCompactBn(days),
        sitsToday,
        isOffToday,
        matchType,
        score: finalScore,
      });
    });
  });

  scoredDoctors.sort((a, b) => b.score - a.score);

  const matchedDepts = Array.from(matchedDeptsMap.values()).sort(
    (a, b) => b.score - a.score
  );

  return {
    query: cleanQuery,
    matchedDepts,
    doctors: scoredDoctors.slice(0, 12),
  };
}
