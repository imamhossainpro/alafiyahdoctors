// src/services/smsCampaignService.js
// ==================================================
// 📲 Unified SMS Marketing, Campaign CRM & Blood Grouping Camp Service
// ==================================================
import { getAuthHeaders } from '../utils/authHeader';

const API_URL = '/api/send-promo';
const DEFAULT_HOSPITAL_ID = 'alafiyah_main';

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
export const ALL_BLOOD_GROUP_OPTIONS = [...BLOOD_GROUPS, 'Pending'];

export const CAMPAIGN_STATUS_OPTIONS = [
  { value: 'ongoing', label: 'চলমান (Ongoing)', shortLabel: 'চলমান', bg: '#DCFCE7', color: '#166534', border: '#86EFAC' },
  { value: 'upcoming', label: 'আপকামিং (Upcoming)', shortLabel: 'আপকামিং', bg: '#DBEAFE', color: '#1E40AF', border: '#93C5FD' },
  { value: 'pending', label: 'পেন্ডিং (Pending)', shortLabel: 'পেন্ডিং', bg: '#FEF3C7', color: '#92400E', border: '#FCD34D' },
  { value: 'completed', label: 'সম্পন্ন (Completed)', shortLabel: 'সম্পন্ন', bg: '#E2E8F0', color: '#334155', border: '#CBD5E1' },
];

export function getCampaignStatus(camp) {
  const s = String(camp?.status || '').toLowerCase();
  if (CAMPAIGN_STATUS_OPTIONS.some((o) => o.value === s)) return s;
  return camp?.active === false ? 'completed' : 'ongoing';
}

export function getCampaignStatusMeta(statusOrCamp) {
  const status = typeof statusOrCamp === 'string' ? statusOrCamp : getCampaignStatus(statusOrCamp);
  return CAMPAIGN_STATUS_OPTIONS.find((o) => o.value === status) || CAMPAIGN_STATUS_OPTIONS[0];
}

export const GENERAL_SMS_TEMPLATES = [
  {
    id: 'camp_followup',
    label: 'ক্যাম্প ফলো-আপ (বাংলা)',
    text: 'প্রিয় {{name}}, আল-আফিয়াহ হসপিটালের {{campaign}}-এ অংশগ্রহণের জন্য ধন্যবাদ! যেকোনো ডায়াগনস্টিক ও ডাক্তার সেবায় যোগাযোগ: 01898-792305, 01886-776512।',
  },
  {
    id: 'diagnostic_offer_bn',
    label: 'ডায়াগনস্টিক ছাড় (বাংলা)',
    text: 'প্রিয় {{name}}, আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রামে সব ডায়াগনস্টিক ও ল্যাব টেস্টে বিশেষ ছাড় চলছে! ল্যাব: 01898-792305। doctors.alafiyahhospital.com',
  },
  {
    id: 'diagnostic_offer_en',
    label: 'Diagnostic Offer (1 SMS · Low Cost)',
    text: 'Dear {{name}}, special discount on lab & diagnostic tests at Al-Afiyah Hospital, Bakalia. Lab: 01898-792305, Serial: 01886-776512.',
  },
  {
    id: 'diabetes_heart_40plus',
    label: '৪০+ ডায়াবেটিস ও হার্ট চেকআপ',
    text: 'প্রিয় {{name}}, ৪০+ বয়সে নিয়মিত ডায়াবেটিস ও হার্ট চেকআপ জরুরি। আল-আফিয়াহ হসপিটালে বিশেষজ্ঞ ডাক্তার ও ল্যাব সেবা: 01886-776512, 01898-792305।',
  },
  {
    id: 'gynae_maternity',
    label: 'মা ও নারী স্বাস্থ্যসেবা',
    text: 'প্রিয় {{name}}, আল-আফিয়াহ হসপিটালে সম্পূর্ণ পর্দার সাথে ২৪/৭ গাইনী, প্রসূতি ও আধুনিক NICU সেবা। সিরিয়াল: 01886-776512।',
  },
  {
    id: 'google_review_bn',
    label: '⭐ Google Review রিকোয়েস্ট (বাংলা)',
    text: 'প্রিয় {{name}}, আল-আফিয়াহ হসপিটালে সেবা নেওয়ার জন্য ধন্যবাদ! আমাদের সেবা ভালো লাগলে গুগল ম্যাপে ৫★ রিভিউ দিন: https://maps.google.com/?q=22.3508119,91.8475064',
  },
  {
    id: 'google_review_en',
    label: '⭐ Google Review (1 SMS · Low Cost)',
    text: 'Dear {{name}}, thank you for visiting Al-Afiyah Hospital! Please share a 5-star review on Google: https://maps.google.com/?q=22.3508119,91.8475064',
  },
];

export const BLOOD_SMS_TEMPLATES = {
  result_bn:
    'Al-Afiyah Hospital: প্রিয় {{name}}, আপনার রক্তের গ্রুপ {{bloodGroup}}। সুস্থ থাকুন। ডায়াগনস্টিক ও ল্যাব: 01898-792305, চেম্বার: 01886-776512',
  result_en:
    'Al-Afiyah Hospital: Dear {{name}}, your Blood Group is {{bloodGroup}}. Stay healthy. Lab: 01898-792305, Serial: 01886-776512.',
  emergency_bn:
    'জরুরি রক্তের প্রয়োজন! আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রামে একজন রোগীর জন্য {{bloodGroup}} রক্ত প্রয়োজন। সাহায্য করতে পারলে দ্রুত কল করুন: 01886-776512।',
  emergency_en:
    'URGENT BLOOD NEEDED! {{bloodGroup}} blood needed at Al-Afiyah Hospital, Bakalia, Chattogram. Please help if eligible. Contact: 01886-776512.',
  followup_bn:
    'প্রিয় {{name}}, আল-আফিয়াহ হসপিটালের ব্লাড গ্রুপিং ক্যাম্পে অংশ নেওয়ার জন্য ধন্যবাদ! রক্তদানের মহান উদ্যোগে পাশে থাকুন। হটলাইন: 01886-776512।',
};

const BN_TO_EN_DIGITS = {
  '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4',
  '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9',
};

const EN_TO_BN_DIGITS = {
  '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪',
  '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯',
};

export function toBanglaNum(val) {
  return String(val ?? '').replace(/[0-9]/g, (d) => EN_TO_BN_DIGITS[d] || d);
}

export function normalizeDigitsToEnglish(raw) {
  return String(raw ?? '').replace(/[০-৯]/g, (d) => BN_TO_EN_DIGITS[d] || d);
}

export function getDaysUntilEligible(lastDonatedDate) {
  if (!lastDonatedDate) return 0;
  const parsed = new Date(`${lastDonatedDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return 0;
  const diffDays = Math.floor((Date.now() - parsed.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(0, 90 - diffDays);
}

export function getNextFridayDateString() {
  const bdNow = new Date(Date.now() + 6 * 60 * 60 * 1000);
  const day = bdNow.getUTCDay(); // 5 = Friday
  const daysAhead = (5 - day + 7) % 7 || 7;
  const target = new Date(bdNow.getTime() + daysAhead * 24 * 60 * 60 * 1000);
  const y = target.getUTCFullYear();
  const m = String(target.getUTCMonth() + 1).padStart(2, '0');
  const d = String(target.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function normalizeBDMobile(raw) {
  if (!raw) return '';
  let str = String(raw).replace(/[০-৯]/g, (d) => BN_TO_EN_DIGITS[d] || d);
  str = str.replace(/[^0-9]/g, '');
  if (str.startsWith('880') && str.length === 13) str = str.slice(2);
  else if (str.startsWith('88') && str.length === 13) str = str.slice(2);
  if (str.length === 10 && str.startsWith('1')) str = '0' + str;
  if (!/^01[3-9]\d{8}$/.test(str)) return '';
  return str;
}

export function normalizeAge(raw) {
  if (raw === '' || raw === null || raw === undefined) return '';
  const cleaned = String(raw)
    .replace(/[০-৯]/g, (d) => BN_TO_EN_DIGITS[d] || d)
    .replace(/[^0-9]/g, '');
  if (!cleaned) return '';
  const num = parseInt(cleaned, 10);
  if (Number.isNaN(num) || num < 0 || num > 120) return '';
  return num;
}

export function normalizeBloodGroup(val) {
  const raw = String(val || '').trim().toUpperCase().replace(/\s+/g, '');
  if (!raw || raw === 'PENDING' || raw === 'UNKNOWN' || raw === 'অজানা' || raw === '-') {
    return 'Pending';
  }
  const map = {
    'A+': 'A+', 'A+VE': 'A+', 'APOS': 'A+', 'APOSITIVE': 'A+', 'এ+': 'A+',
    'A-': 'A-', 'A-VE': 'A-', 'ANEG': 'A-', 'ANEGATIVE': 'A-', 'এ-': 'A-',
    'B+': 'B+', 'B+VE': 'B+', 'BPOS': 'B+', 'BPOSITIVE': 'B+', 'বি+': 'B+',
    'B-': 'B-', 'B-VE': 'B-', 'BNEG': 'B-', 'BNEGATIVE': 'B-', 'বি-': 'B-',
    'O+': 'O+', 'O+VE': 'O+', 'OPOS': 'O+', 'OPOSITIVE': 'O+', 'ও+': 'O+',
    'O-': 'O-', 'O-VE': 'O-', 'ONEG': 'O-', 'ONEGATIVE': 'O-', 'ও-': 'O-',
    'AB+': 'AB+', 'AB+VE': 'AB+', 'ABPOS': 'AB+', 'ABPOSITIVE': 'AB+', 'এবি+': 'AB+',
    'AB-': 'AB-', 'AB-VE': 'AB-', 'ABNEG': 'AB-', 'ABNEGATIVE': 'AB-', 'এবি-': 'AB-',
  };
  return map[raw] || (BLOOD_GROUPS.includes(raw) ? raw : 'Pending');
}

export function isEligibleToDonate(lastDonatedDate) {
  if (!lastDonatedDate) return true;
  const parsed = new Date(`${lastDonatedDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return true;
  const diffDays = Math.floor((Date.now() - parsed.getTime()) / (1000 * 60 * 60 * 24));
  return diffDays >= 90;
}

export function renderSmsTemplate(template, contact = {}) {
  return String(template || '')
    .replace(/\{\{\s*name\s*\}\}/gi, contact.name || 'সুধী')
    .replace(/\{\{\s*age\s*\}\}/gi, contact.age !== '' && contact.age !== undefined ? String(contact.age) : '')
    .replace(/\{\{\s*address\s*\}\}/gi, contact.address || contact.area || '')
    .replace(/\{\{\s*area\s*\}\}/gi, contact.area || contact.address || '')
    .replace(/\{\{\s*department\s*\}\}/gi, contact.department || 'বিশেষজ্ঞ চেম্বার')
    .replace(/\{\{\s*bloodGroup\s*\}\}/gi, contact.bloodGroup || '')
    .replace(/\{\{\s*campaign\s*\}\}/gi, contact.campaignName || 'আল-আফিয়াহ হসপিটাল')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function deduplicateLeadsByMobile(rows = []) {
  const byMobile = new Map();
  rows.forEach((r) => {
    const mob = normalizeBDMobile(r.mobile);
    if (!mob) return;
    const prev = byMobile.get(mob);
    if (!prev) {
      byMobile.set(mob, {
        ...r,
        mobile: mob,
        allSources: r.campaignName ? [r.campaignName] : [],
      });
    } else {
      const mergedSources = new Set(prev.allSources || []);
      if (r.campaignName) mergedSources.add(r.campaignName);
      byMobile.set(mob, {
        ...prev,
        name: prev.name || r.name,
        age: prev.age !== '' && prev.age !== undefined ? prev.age : r.age,
        address: prev.address || r.address,
        area: prev.area || r.area,
        thana: prev.thana || r.thana,
        district: prev.district || r.district,
        department: prev.department || r.department,
        departments: Array.from(new Set([...(prev.departments || []), ...(r.departments || []), ...(r.department ? [r.department] : [])])),
        lastDoctorName: prev.lastDoctorName || r.lastDoctorName,
        visitCount: Math.max(prev.visitCount || 0, r.visitCount || 0),
        smsOptOut: Boolean(prev.smsOptOut || r.smsOptOut),
        allSources: Array.from(mergedSources),
      });
    }
  });
  return Array.from(byMobile.values());
}

export function analyzeSmsMetrics(text = '') {
  const str = String(text || '');
  const trimmed = str.trim();
  const charCount = str.length;
  const wordCount = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
  const isUnicode = /[^\x20-\x7E\r\n\t]/.test(str);
  const singleLimit = isUnicode ? 70 : 160;
  const multiLimit = isUnicode ? 67 : 153;

  let parts = 0;
  if (charCount > 0) {
    parts = charCount <= singleLimit ? 1 : Math.ceil(charCount / multiLimit);
  }
  const currentLimit = parts <= 1 ? singleLimit : parts * multiLimit;
  const remaining = Math.max(0, currentLimit - charCount);

  return {
    charCount,
    wordCount,
    isUnicode,
    encoding: isUnicode ? 'unicode' : 'text',
    languageLabel: isUnicode ? 'বাংলা / Unicode' : 'ইংরেজি (ASCII)',
    encodingLabel: isUnicode ? 'বাংলা Unicode (৭০ অক্ষর = ১ SMS)' : 'ইংরেজি ASCII (১৬০ অক্ষর = ১ SMS)',
    parts,
    remaining,
    singleLimit,
    multiLimit,
    currentLimit,
  };
}

// ==================================================
// 📄 Zero-Dependency CSV / TSV / Excel Paste Parser
// ==================================================
function splitDelimitedLine(line, delimiter) {
  const cols = [];
  let cur = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      cols.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  cols.push(cur.trim());
  return cols;
}

export function parseCsvOrExcelText(rawText, moduleType = 'general') {
  const cleaned = String(rawText || '').replace(/^\uFEFF/, '').trim();
  if (!cleaned) {
    return { validRows: [], invalidRows: [], duplicateCount: 0 };
  }

  const lines = cleaned.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) {
    return { validRows: [], invalidRows: [], duplicateCount: 0 };
  }

  // Detect tab (Excel copy-paste) vs comma vs semicolon
  const firstLine = lines[0];
  const delimiter = firstLine.includes('\t')
    ? '\t'
    : firstLine.split(';').length > firstLine.split(',').length
    ? ';'
    : ',';

  const firstCells = splitDelimitedLine(firstLine, delimiter).map((c) => c.toLowerCase());
  const headerKeywords = [
    'name', 'নাম', 'mobile', 'phone', 'মোবাইল', 'ফোন', 'age', 'বয়স', 'বয়স',
    'address', 'ঠিকানা', 'area', 'এলাকা', 'blood', 'ব্লাড', 'group', 'গ্রুপ',
  ];
  const hasHeader = firstCells.some((cell) => headerKeywords.some((kw) => cell.includes(kw)));

  const colMap = {
    name: 0,
    age: 1,
    mobile: 2,
    address: 3,
    bloodGroup: 4,
    gender: 5,
    willingDonor: 6,
    lastDonatedDate: 7,
  };

  if (hasHeader) {
    const findIdx = (patterns) =>
      firstCells.findIndex((c) => patterns.some((p) => c.includes(p)));
    const idxName = findIdx(['name', 'নাম', 'patient', 'member', 'সদস্য']);
    const idxAge = findIdx(['age', 'বয়স', 'বয়স']);
    const idxMobile = findIdx(['mobile', 'phone', 'মোবাইল', 'ফোন', 'number', 'নম্বর', 'contact']);
    const idxAddress = findIdx(['address', 'ঠিকানা', 'area', 'এলাকা', 'location']);
    const idxBlood = findIdx(['blood', 'ব্লাড', 'রক্ত', 'group', 'গ্রুপ']);
    const idxGender = findIdx(['gender', 'sex', 'লিঙ্গ']);
    const idxDonor = findIdx(['donor', 'willing', 'আগ্রহী', 'রক্তদান']);
    const idxLastDate = findIdx(['last', 'শেষ', 'donated']);

    if (idxName >= 0) colMap.name = idxName;
    if (idxAge >= 0) colMap.age = idxAge;
    if (idxMobile >= 0) colMap.mobile = idxMobile;
    if (idxAddress >= 0) colMap.address = idxAddress;
    if (idxBlood >= 0) colMap.bloodGroup = idxBlood;
    if (idxGender >= 0) colMap.gender = idxGender;
    if (idxDonor >= 0) colMap.willingDonor = idxDonor;
    if (idxLastDate >= 0) colMap.lastDonatedDate = idxLastDate;
  }

  const startIdx = hasHeader ? 1 : 0;
  const seenMobiles = new Set();
  const validRows = [];
  const invalidRows = [];
  let duplicateCount = 0;

  for (let i = startIdx; i < lines.length; i++) {
    const cells = splitDelimitedLine(lines[i], delimiter);
    if (cells.every((c) => !c)) continue;

    let name = cells[colMap.name] || '';
    let age = normalizeAge(cells[colMap.age]);
    let mobile = normalizeBDMobile(cells[colMap.mobile]);
    let address = cells[colMap.address] || '';

    // Smart auto-detection if user pasted Name + Mobile + Address in arbitrary order without header
    if (!mobile && !hasHeader) {
      const foundMobileIdx = cells.findIndex((c) => normalizeBDMobile(c));
      if (foundMobileIdx >= 0) {
        mobile = normalizeBDMobile(cells[foundMobileIdx]);
        const rest = cells.filter((_, idx) => idx !== foundMobileIdx);
        name = rest[0] || '';
        const maybeAge = normalizeAge(rest[1]);
        if (maybeAge !== '' && String(rest[1] || '').trim().length <= 3) {
          age = maybeAge;
          address = rest[2] || '';
        } else {
          age = '';
          address = rest[1] || '';
        }
      }
    }

    if (!mobile || name.trim().length < 2) {
      invalidRows.push({
        line: i + 1,
        raw: lines[i].slice(0, 100),
        reason: !mobile ? 'মোবাইল নম্বর সঠিক নয়' : 'নাম খালি/অসম্পূর্ণ',
      });
      continue;
    }

    if (seenMobiles.has(mobile)) {
      duplicateCount++;
      continue;
    }
    seenMobiles.add(mobile);

    const row = {
      name: name.trim().slice(0, 100),
      age,
      mobile,
      address: address.trim().slice(0, 220),
    };

    if (moduleType === 'blood') {
      row.bloodGroup = normalizeBloodGroup(cells[colMap.bloodGroup]);
      const gRaw = String(cells[colMap.gender] || '').toLowerCase();
      row.gender = gRaw.includes('f') || gRaw.includes('নারী') || gRaw.includes('মহিলা')
        ? 'female'
        : gRaw.includes('m') || gRaw.includes('পুরুষ')
        ? 'male'
        : '';
      const dRaw = String(cells[colMap.willingDonor] || '').trim().toLowerCase();
      row.willingDonor = ['yes', 'true', '1', 'হ্যাঁ', 'হ্যা', 'y', 'donor', 'ডোনার'].includes(dRaw);
      const dateRaw = String(cells[colMap.lastDonatedDate] || '').trim();
      row.lastDonatedDate = /^\d{4}-\d{2}-\d{2}$/.test(dateRaw) ? dateRaw : '';
    }

    validRows.push(row);
  }

  return { validRows, invalidRows, duplicateCount };
}

function escapeCsvCell(val) {
  const s = String(val ?? '');
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function exportLeadsToCsv(rows = [], moduleType = 'general', filename = 'alafiyah-leads.csv') {
  const isBlood = moduleType === 'blood';
  const headers = isBlood
    ? ['নাম', 'বয়স', 'লিঙ্গ', 'মোবাইল', 'ব্লাড গ্রুপ', 'ঠিকানা', 'রক্তদানে আগ্রহী', 'শেষ রক্তদান', 'ক্যাম্পেইন', 'রেজাল্ট SMS']
    : ['নাম', 'বয়স', 'মোবাইল', 'এলাকা', 'থানা', 'জেলা', 'সম্পূর্ণ ঠিকানা', 'বিভাগ', 'সর্বশেষ ডাক্তার', 'মোট ভিজিট', 'ক্যাম্পেইন / উৎস', 'তারিখ'];

  const lines = [headers.map(escapeCsvCell).join(',')];

  rows.forEach((r) => {
    const sourceText =
      Array.isArray(r.allSources) && r.allSources.length > 0
        ? r.allSources.join(' | ')
        : r.campaignName ||
          (r.source === 'serial_sync'
            ? 'অনলাইন সিরিয়াল রোগী'
            : r.source === 'diagnostic_sync'
            ? 'ডায়াগনস্টিক বুকিং'
            : r.source === 'qr_form'
            ? 'QR ফর্ম'
            : r.source === 'csv_import'
            ? 'CSV আপলোড'
            : 'অ্যাডমিন');
    const vals = isBlood
      ? [
          r.name || '',
          r.age ?? '',
          r.gender === 'female' ? 'নারী' : r.gender === 'male' ? 'পুরুষ' : '',
          r.mobile || '',
          r.bloodGroup || 'Pending',
          r.address || '',
          r.willingDonor ? 'হ্যাঁ' : 'না',
          r.lastDonatedDate || '',
          r.campaignName || '',
          r.resultSmsSent ? 'পাঠানো হয়েছে' : 'বাকি',
        ]
      : [
          r.name || '',
          r.age ?? '',
          r.mobile || '',
          r.area || '',
          r.thana || '',
          r.district || '',
          r.address || '',
          Array.isArray(r.departments) && r.departments.length > 0
            ? r.departments.join(' | ')
            : r.department || '',
          r.lastDoctorName || '',
          r.visitCount || 1,
          sourceText,
          String(r.lastVisitDate || r.createdAt || '').slice(0, 10),
        ];
    lines.push(vals.map(escapeCsvCell).join(','));
  });

  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadSampleCsv(moduleType = 'general') {
  const isBlood = moduleType === 'blood';
  const content = isBlood
    ? [
        'Name,Age,Mobile,Address,BloodGroup,Gender,WillingDonor,LastDonatedDate',
        'মোঃ রফিকুল ইসলাম,28,01812345678,বাকলিয়া এক্সেস রোড চট্টগ্রাম,B+,male,Yes,2026-01-15',
        'ফারজানা আক্তার,24,01712345679,চকবাজার চট্টগ্রাম,O+,female,Yes,',
        'আব্দুল্লাহ আল মামুন,35,01912345670,চান্দগাঁও আবাসিক চট্টগ্রাম,A-,male,No,',
      ].join('\r\n')
    : [
        'Name,Age,Mobile,Address',
        'মোঃ করিম উদ্দিন,45,01812345678,বাকলিয়া এক্সেস রোড চট্টগ্রাম',
        'নাসরিন সুলতানা,32,01712345679,চকবাজার চট্টগ্রাম',
        'জাহিদুল ইসলাম,52,01912345670,বহদ্দারহাট চট্টগ্রাম',
      ].join('\r\n');

  const blob = new Blob(['\uFEFF' + content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = isBlood ? 'sample-blood-camp.csv' : 'sample-campaign-leads.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ==================================================
// 🪪 Digital Blood Group Card PNG Generator (Canvas)
// ==================================================
export async function downloadBloodGroupCardPng(member) {
  const QRCode = (await import('qrcode')).default;
  const W = 1080;
  const H = 640;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);

  // Subtle decorative top band (Deep Navy + Crimson accent)
  const headerGrad = ctx.createLinearGradient(0, 0, W, 165);
  headerGrad.addColorStop(0, '#12366A');
  headerGrad.addColorStop(1, '#1B4B8A');
  ctx.fillStyle = headerGrad;
  ctx.fillRect(0, 0, W, 165);

  ctx.fillStyle = '#BE123C';
  ctx.fillRect(0, 165, W, 12);

  // Hospital Title
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 36px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
  ctx.fillText('আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার লিঃ', 48, 72);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = '500 22px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
  ctx.fillText('বাকলিয়া এক্সেস রোড, বাকলিয়া, চট্টগ্রাম · ডিজিটাল ব্লাড গ্রুপ কার্ড', 48, 114);

  ctx.fillStyle = '#FDA4AF';
  ctx.font = '700 20px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
  ctx.fillText(member.campaignName || 'ব্লাড গ্রুপিং ক্যাম্পেইন', 48, 148);

  // Blood Group Big Badge (Right Side)
  const badgeX = W - 265;
  const badgeY = 220;
  const badgeW = 215;
  const badgeH = 215;
  ctx.fillStyle = '#FFF1F2';
  ctx.strokeStyle = '#BE123C';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 28);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#9F1239';
  ctx.font = '600 20px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('রক্তের গ্রুপ', badgeX + badgeW / 2, badgeY + 46);

  ctx.fillStyle = '#BE123C';
  ctx.font = '800 84px Inter, system-ui, sans-serif';
  ctx.fillText(member.bloodGroup || 'N/A', badgeX + badgeW / 2, badgeY + 148);

  ctx.fillStyle = '#0D7C73';
  ctx.font = '600 18px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
  ctx.fillText(member.willingDonor ? 'স্বেচ্ছায় রক্তদাতা' : 'সদস্য', badgeX + badgeW / 2, badgeY + 190);

  // Member Details (Left Side)
  ctx.textAlign = 'left';
  ctx.fillStyle = '#64748B';
  ctx.font = '600 20px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
  ctx.fillText('সদস্যের নাম', 52, 245);

  ctx.fillStyle = '#0F172A';
  ctx.font = '700 38px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
  ctx.fillText(String(member.name || '—').slice(0, 32), 52, 294);

  const infoRows = [
    ['মোবাইল নম্বর:', member.mobile || '—'],
    ['বয়স:', member.age !== '' && member.age !== undefined ? `${toBanglaNum(member.age)} বছর` : '—'],
    ['ঠিকানা:', String(member.address || '—').slice(0, 44)],
  ];

  let yPos = 355;
  infoRows.forEach(([label, val]) => {
    ctx.fillStyle = '#64748B';
    ctx.font = '600 22px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
    ctx.fillText(label, 52, yPos);
    ctx.fillStyle = '#1E293B';
    ctx.font = '700 24px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
    ctx.fillText(val, 210, yPos);
    yPos += 46;
  });

  // Footer strip
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, H - 110, W, 110);
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, H - 110);
  ctx.lineTo(W, H - 110);
  ctx.stroke();

  // QR Code
  try {
    const qrDataUrl = await QRCode.toDataURL('https://doctors.alafiyahhospital.com', {
      width: 84,
      margin: 1,
      color: { dark: '#12366A', light: '#FFFFFF' },
    });
    const qrImg = await new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = qrDataUrl;
    });
    ctx.drawImage(qrImg, W - 128, H - 96, 82, 82);
  } catch {
    // ignore qr draw failure
  }

  ctx.fillStyle = '#12366A';
  ctx.font = '700 22px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
  ctx.fillText('ডাক্তার চেম্বার: 01886-776512 · 01886-776513   |   রিসিপশন, ডায়াগনস্টিক ও ল্যাব: 01898-792305', 48, H - 62);

  ctx.fillStyle = '#0D7C73';
  ctx.font = '600 20px Inter, sans-serif';
  ctx.fillText('doctors.alafiyahhospital.com', 48, H - 28);

  const link = document.createElement('a');
  const safeName = String(member.name || 'blood-card').replace(/[^a-zA-Z0-9\u0980-\u09FF_-]/g, '_');
  link.download = `Blood_Card_${member.bloodGroup || 'Group'}_${safeName}.png`;
  link.href = canvas.toDataURL('image/png', 1.0);
  link.click();
}

// ==================================================
// 🪧 Printable Campaign QR Standee PNG Generator
// ==================================================
export async function downloadCampaignQrPosterPng(campaign, publicUrl) {
  const QRCode = (await import('qrcode')).default;
  const isBlood = campaign?.type === 'blood_grouping';
  const W = 900;
  const H = 1200;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);

  // Header gradient
  const grad = ctx.createLinearGradient(0, 0, W, 270);
  if (isBlood) {
    grad.addColorStop(0, '#881337');
    grad.addColorStop(1, '#BE123C');
  } else {
    grad.addColorStop(0, '#0F3057');
    grad.addColorStop(1, '#0D7C73');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, 270);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 38px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
  ctx.fillText('আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার', W / 2, 82);

  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.font = '500 24px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
  ctx.fillText('বাকলিয়া এক্সেস রোড, বাকলিয়া, চট্টগ্রাম', W / 2, 126);

  // Badge pill
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath();
  ctx.roundRect(W / 2 - 220, 160, 440, 56, 28);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 26px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
  ctx.fillText(isBlood ? 'ফ্রি ব্লাড গ্রুপিং ক্যাম্পেইন' : 'বিশেষ স্বাস্থ্যসেবা ক্যাম্পেইন', W / 2, 197);

  // Campaign title
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 38px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
  ctx.fillText(String(campaign?.title || 'ক্যাম্প রেজিস্ট্রেশন').slice(0, 42), W / 2, 345);

  const metaParts = [campaign?.date, campaign?.venue].filter(Boolean).join(' · ');
  if (metaParts) {
    ctx.fillStyle = '#475569';
    ctx.font = '600 24px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
    ctx.fillText(metaParts.slice(0, 60), W / 2, 392);
  }

  // QR Box
  const qrSize = 440;
  const qrX = (W - qrSize) / 2;
  const qrY = 435;

  ctx.fillStyle = isBlood ? '#FFF1F2' : '#F0FAF9';
  ctx.strokeStyle = isBlood ? '#BE123C' : '#0D7C73';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(qrX - 30, qrY - 30, qrSize + 60, qrSize + 60, 32);
  ctx.fill();
  ctx.stroke();

  const qrUrl = await QRCode.toDataURL(publicUrl, {
    width: qrSize,
    margin: 2,
    color: { dark: '#0F172A', light: '#FFFFFF' },
  });
  const qrImg = await new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = qrUrl;
  });
  ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);

  ctx.fillStyle = isBlood ? '#BE123C' : '#0D7C73';
  ctx.font = '700 34px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
  ctx.fillText('রেজিস্ট্রেশন করতে মোবাইল দিয়ে স্ক্যান করুন', W / 2, 978);

  ctx.fillStyle = '#475569';
  ctx.font = '500 22px Inter, sans-serif';
  ctx.fillText(publicUrl, W / 2, 1025);

  // Footer
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, H - 115, W, 115);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 25px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
  ctx.fillText('চেম্বার: 01886-776512 · 01886-776513  |  রিসিপশন, ডায়াগনস্টিক ও ল্যাব: 01898-792305', W / 2, H - 64);
  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 20px Inter, sans-serif';
  ctx.fillText('doctors.alafiyahhospital.com', W / 2, H - 26);

  const link = document.createElement('a');
  link.download = `QR_${campaign?.id || 'campaign'}.png`;
  link.href = canvas.toDataURL('image/png', 1.0);
  link.click();
}

// ==================================================
// 🌐 API Client Methods
// ==================================================
async function apiPost(payload, { requireAuth = true } = {}) {
  const headers = requireAuth
    ? await getAuthHeaders({ 'Content-Type': 'application/json' })
    : { 'Content-Type': 'application/json' };
  const res = await fetch(API_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    throw new Error(data.error || `সার্ভার ত্রুটি (${res.status})`);
  }
  return data;
}

export async function fetchCampaignModuleData(moduleType = 'general', hospitalId = DEFAULT_HOSPITAL_ID) {
  const headers = await getAuthHeaders();
  const params = new URLSearchParams({
    action: 'list_data',
    module: moduleType,
    hospitalId,
  });
  const res = await fetch(`${API_URL}?${params.toString()}`, { headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    throw new Error(data.error || `ডেটা লোড করা যায়নি (${res.status})`);
  }
  return data;
}

export async function fetchPublicCampaignInfo(campaignId, hospitalId = DEFAULT_HOSPITAL_ID) {
  const params = new URLSearchParams({
    action: 'public_campaign',
    id: campaignId,
    hospitalId,
  });
  const res = await fetch(`${API_URL}?${params.toString()}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'ক্যাম্পেইনটি খুঁজে পাওয়া যায়নি');
  }
  return data.campaign;
}

export async function submitPublicCampaignRegistration({
  hospitalId = DEFAULT_HOSPITAL_ID,
  campaignId,
  leadType = 'general',
  data,
}) {
  return apiPost(
    {
      action: 'public_register',
      hospitalId,
      campaignId,
      leadType,
      data,
    },
    { requireAuth: false }
  );
}

export async function saveCampaignRecord(campaign, hospitalId = DEFAULT_HOSPITAL_ID) {
  return apiPost({ action: 'save_campaign', hospitalId, campaign });
}

export async function updateCampaignStatus(campaignId, status, hospitalId = DEFAULT_HOSPITAL_ID) {
  return apiPost({ action: 'update_campaign_status', hospitalId, campaignId, status });
}

export async function deleteCampaignRecord(campaignId, hospitalId = DEFAULT_HOSPITAL_ID) {
  return apiPost({ action: 'delete_campaign', hospitalId, campaignId });
}

export async function saveLeadRecord({
  module = 'general',
  lead,
  sendResultSmsNow = false,
  customSmsMessage = '',
  hospitalId = DEFAULT_HOSPITAL_ID,
}) {
  return apiPost({
    action: 'save_lead',
    hospitalId,
    module,
    lead,
    sendResultSmsNow,
    customSmsMessage,
  });
}

export async function deleteLeadRecords({ module = 'general', ids = [], hospitalId = DEFAULT_HOSPITAL_ID }) {
  return apiPost({ action: 'delete_leads', hospitalId, module, ids });
}

export async function toggleLeadOptOut({ module = 'general', id, smsOptOut, hospitalId = DEFAULT_HOSPITAL_ID }) {
  return apiPost({ action: 'toggle_optout', hospitalId, module, id, smsOptOut });
}

export async function toggleBloodDonorStatus({ id, willingDonor, hospitalId = DEFAULT_HOSPITAL_ID }) {
  return apiPost({ action: 'toggle_donor', hospitalId, id, willingDonor });
}

export async function markBloodDonationCompleted({ id, donatedDate = '', hospitalId = DEFAULT_HOSPITAL_ID }) {
  return apiPost({ action: 'mark_donated', hospitalId, id, donatedDate });
}

export async function quickUpdateBloodGroup({
  id,
  bloodGroup,
  sendResultSmsNow = true,
  customSmsMessage = '',
  hospitalId = DEFAULT_HOSPITAL_ID,
}) {
  return apiPost({
    action: 'quick_update_blood_group',
    hospitalId,
    id,
    bloodGroup,
    sendResultSmsNow,
    customSmsMessage,
  });
}

export async function fetchAutomasBalance(hospitalId = DEFAULT_HOSPITAL_ID) {
  const headers = await getAuthHeaders();
  const params = new URLSearchParams({ action: 'sms_balance', hospitalId });
  const res = await fetch(`${API_URL}?${params.toString()}`, { headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'ব্যালেন্স যাচাই করা যায়নি');
  }
  return data;
}

export async function saveCustomSmsTemplate({
  module = 'general',
  label,
  text,
  id = '',
  hospitalId = DEFAULT_HOSPITAL_ID,
}) {
  return apiPost({ action: 'save_sms_template', hospitalId, module, label, text, id });
}

export async function deleteCustomSmsTemplate(id, hospitalId = DEFAULT_HOSPITAL_ID) {
  return apiPost({ action: 'delete_sms_template', hospitalId, id });
}

export async function syncSerialPatientsToSms({
  includeDiagnostic = true,
  includeCancelled = false,
  hospitalId = DEFAULT_HOSPITAL_ID,
} = {}) {
  return apiPost({
    action: 'sync_serial_patients',
    hospitalId,
    includeDiagnostic,
    includeCancelled,
  });
}

export async function bulkImportLeads({
  module = 'general',
  campaignId,
  campaignName,
  rows = [],
  overwriteDuplicates = false,
  hospitalId = DEFAULT_HOSPITAL_ID,
  onProgress,
}) {
  const CHUNK_SIZE = 200;
  let totalImported = 0;
  let totalUpdated = 0;
  let totalSkipped = 0;
  let totalInvalid = 0;

  for (let i = 0; i < rows.length; i += CHUNK_SIZE) {
    const chunk = rows.slice(i, i + CHUNK_SIZE);
    const res = await apiPost({
      action: 'bulk_import',
      hospitalId,
      module,
      campaignId,
      campaignName,
      rows: chunk,
      overwriteDuplicates,
    });
    totalImported += res.imported || 0;
    totalUpdated += res.updated || 0;
    totalSkipped += res.skipped || 0;
    totalInvalid += res.invalid || 0;
    if (onProgress) {
      onProgress(Math.min(rows.length, i + chunk.length), rows.length);
    }
  }

  return {
    imported: totalImported,
    updated: totalUpdated,
    skipped: totalSkipped,
    invalid: totalInvalid,
  };
}

export async function sendSmsBatch({
  module = 'general',
  recipients = [],
  messageTemplate,
  markBloodResultSent = false,
  scheduledDateTime = '',
  hospitalId = DEFAULT_HOSPITAL_ID,
}) {
  return apiPost({
    action: 'send_sms_batch',
    hospitalId,
    module,
    recipients,
    messageTemplate,
    markBloodResultSent,
    scheduledDateTime,
  });
}

export async function saveSmsCampaignLog(log, hospitalId = DEFAULT_HOSPITAL_ID) {
  return apiPost({ action: 'save_sms_log', hospitalId, log });
}
