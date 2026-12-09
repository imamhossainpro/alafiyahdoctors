// src/dpb/utils.js
import { BOOKING_BASE_URL, COLOR_THEMES } from './constants';

export const uid = () =>
  Math.random().toString(36).slice(2, 10);

export const buildBookingUrl = (doctorId, doctorName = '', source = 'qr') => {
  if (!doctorId) return null;
  const params = new URLSearchParams();

  if (source === 'qr') {
    params.set('utm_source', 'qr');
    params.set('utm_medium', 'offline');
    params.set('utm_campaign', `doctor_${doctorId}`);
    if (doctorName) params.set('utm_content', encodeURIComponent(doctorName));
  } else if (source === 'direct') {
    params.set('utm_source', 'website');
    params.set('utm_medium', 'web_button');
    params.set('utm_campaign', `doctor_${doctorId}`);
    if (doctorName) params.set('utm_content', encodeURIComponent(doctorName));
  }

  const queryString = params.toString();
  return `${BOOKING_BASE_URL}/booking/${doctorId}${queryString ? `?${queryString}` : ''}`;
};

export const html2canvasIgnoreElements = (el) => {
  if (!el) return false;
  if (typeof el.hasAttribute === 'function' && el.hasAttribute('data-html2canvas-ignore')) {
    return true;
  }
  if (!el.classList) return false;
  return (
    el.classList.contains('serial-booking-button') ||
    el.classList.contains('doctor-profile-link-wrap') ||
    el.classList.contains('poster-footer') ||
    el.classList.contains('no-print') ||
    el.classList.contains('footer-map-section') ||
    el.classList.contains('footer-map-embed')
  );
};

// ✅ Balanced 3-column masonry packing (zero vertical gaps between departments)
export const distributeDepartmentsIntoColumns = (departments = [], columnCount = 3) => {
  const cols = Array.from({ length: columnCount }, () => []);
  const heights = Array.from({ length: columnCount }, () => 0);

  departments.forEach((dept) => {
    const docs = Array.isArray(dept.doctors) ? dept.doctors : [];
    // Estimate visual height weight based on header + each doctor's text lines
    let weight = 1.6;
    docs.forEach((doc) => {
      const qualsLines = Math.ceil(String(doc.quals || '').length / 42);
      const specLines = Math.ceil(String(doc.specialty || doc.spec || '').length / 32);
      const workLines = Math.ceil(String(doc.workplace || doc.inst || '').length / 42);
      const slotLines = Array.isArray(doc.timeSlots) ? Math.max(1, doc.timeSlots.length) : 1;
      weight += 1.4 + (qualsLines + specLines + workLines) * 0.45 + slotLines * 0.55;
    });

    // Place into the currently shortest column so all 3 columns stay compact & balanced
    let targetIdx = 0;
    for (let i = 1; i < columnCount; i++) {
      if (heights[i] < heights[targetIdx]) {
        targetIdx = i;
      }
    }
    cols[targetIdx].push(dept);
    heights[targetIdx] += weight;
  });

  return cols;
};

// ✅ ডাক্তারের সংখ্যা ও কলামের উচ্চতা অনুযায়ী A4 পেজের ডাইনামিক ফন্ট-সাইজ টিয়ার নির্ধারণ
export const getPosterDensityClass = (departments = []) => {
  const cols = distributeDepartmentsIntoColumns(departments, 3);
  let totalDoctors = 0;
  let maxColWeight = 0;

  cols.forEach((colDepts) => {
    let colWeight = 0;
    colDepts.forEach((dept) => {
      const docs = Array.isArray(dept.doctors) ? dept.doctors : [];
      totalDoctors += docs.length;
      colWeight += 1.6;
      docs.forEach((doc) => {
        const qualsLines = Math.ceil(String(doc.quals || '').length / 42);
        const specLines = Math.ceil(String(doc.specialty || doc.spec || '').length / 32);
        const workLines = Math.ceil(String(doc.workplace || doc.inst || '').length / 42);
        const slotLines = Array.isArray(doc.timeSlots) ? Math.max(1, doc.timeSlots.length) : 1;
        colWeight += 1.4 + (qualsLines + specLines + workLines) * 0.45 + slotLines * 0.55;
      });
    });
    if (colWeight > maxColWeight) maxColWeight = colWeight;
  });

  if (totalDoctors <= 9 && maxColWeight <= 11.5) return 'poster-density-spacious';
  if (totalDoctors <= 15 && maxColWeight <= 18) return 'poster-density-standard';
  if (totalDoctors <= 21 && maxColWeight <= 23.5) return 'poster-density-compact';
  return 'poster-density-dense';
};

// ✅ FIXED: Robust sorting logic for department order
export const getOrderedDepartments = (departments, panelDepartmentOrder) => {
  if (!departments || departments.length === 0) return [];

  // যদি departmentOrder না থাকে বা খালি থাকে, তবে ডিফল্ট order অনুযায়ী সাজাও
  if (!panelDepartmentOrder || panelDepartmentOrder.length === 0) {
    return [...departments].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }

  const orderMap = {};
  panelDepartmentOrder.forEach((deptId, index) => {
    orderMap[deptId] = index;
  });

  return [...departments].sort((a, b) => {
    const aOrder = orderMap[a.id] ?? 9999;
    const bOrder = orderMap[b.id] ?? 9999;
    return aOrder - bOrder;
  });
};

const TIME_REGEX = /^(0?[1-9]|1[0-2]):([0-5][0-9])\s?(AM|PM|am|pm)$/;

export const validateTimeFormat = (timeStr) => {
  if (!timeStr || !timeStr.trim()) return false;
  return TIME_REGEX.test(timeStr.trim());
};

export const standardizeTime = (timeStr) => {
  if (!timeStr || !timeStr.trim()) return '';
  const match = timeStr.trim().match(TIME_REGEX);
  if (!match) return timeStr.trim();
  const [, hour, minute, period] = match;
  const h = hour.padStart(2, '0');
  const p = period.toUpperCase();
  return `${h}:${minute} ${p}`;
};

export const timeToMinutes = (timeStr) => {
  const match = timeStr?.trim().match(TIME_REGEX);
  if (!match) return null;
  let [, hour, minute, period] = match;
  let h = parseInt(hour, 10);
  const m = parseInt(minute, 10);
  const p = period.toUpperCase();
  if (p === 'PM' && h !== 12) h += 12;
  if (p === 'AM' && h === 12) h = 0;
  return h * 60 + m;
};

export function makeDoctor(overrides) {
  return {
    id: uid(),
    name: '',
    nameEn: '',
    quals: '',
    specialty: '',
    workplace: '',
    timeSlots: [],
    imageUrl: '',
    ...(overrides || {}),
  };
}

export function makeDepartment(overrides) {
  return {
    id: uid(),
    name: '',
    icon: 'Stethoscope',
    color: COLOR_THEMES[0],
    doctors: [],
    ...(overrides || {}),
  };
}