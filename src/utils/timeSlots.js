// src/utils/timeSlots.js
// ==================================================
// ⏰ Day-wise Time Slots & Natural Bengali Time Formatter
// ==================================================
// Backend / Admin Edit stores standard AM/PM:
//   { start: '08:00 PM', end: '10:00 PM', days?: ['শনিবার', 'মঙ্গলবার'] }
// Public / Doctor Previews display clean Bengali times:
//   e.g. "রাত ৮ - ১০টা", "সকাল ৯ - ১১টা", "দুপুর ৩টা - বিকাল ৫টা"
// ==================================================

export const WEEKDAYS_BN = [
  'শনিবার',
  'রবিবার',
  'সোমবার',
  'মঙ্গলবার',
  'বুধবার',
  'বৃহস্পতিবার',
  'শুক্রবার',
];

export const WEEKDAY_SHORT_BN = {
  শনিবার: 'শনি',
  রবিবার: 'রবি',
  সোমবার: 'সোম',
  মঙ্গলবার: 'মঙ্গল',
  বুধবার: 'বুধ',
  বৃহস্পতিবার: 'বৃহঃ',
  শুক্রবার: 'শুক্র',
};

const JS_DAY_TO_BN = [
  'রবিবার',
  'সোমবার',
  'মঙ্গলবার',
  'বুধবার',
  'বৃহস্পতিবার',
  'শুক্রবার',
  'শনিবার',
];

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBengaliDigits(str) {
  return String(str ?? '').replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

export function getBanglaDayFromDateStr(dateStr) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(String(dateStr))) return '';
  const [y, m, d] = String(dateStr).split('-').map(Number);
  return JS_DAY_TO_BN[new Date(Date.UTC(y, m - 1, d)).getUTCDay()] || '';
}

export function normalizeSlotDays(days) {
  if (!Array.isArray(days) || days.length === 0) return [];
  const valid = new Set(
    days.map((d) => String(d || '').trim()).filter((d) => WEEKDAYS_BN.includes(d))
  );
  return WEEKDAYS_BN.filter((d) => valid.has(d));
}

export function formatSlotDaysShort(days) {
  const normalized = normalizeSlotDays(days);
  if (normalized.length === 0) return '';
  return normalized.map((d) => WEEKDAY_SHORT_BN[d] || d).join(', ');
}

function parseAmPmTime(raw) {
  if (!raw) return null;
  const m = String(raw).trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!m) return null;
  const hour12 = Number(m[1]);
  const minute = Number(m[2]);
  const period = m[3].toUpperCase();
  if (hour12 < 1 || hour12 > 12 || minute < 0 || minute > 59) return null;

  let hour24 = hour12 % 12;
  if (period === 'PM') hour24 += 12;
  return { hour12, minute, hour24, period };
}

function getBengaliPeriod(hour24) {
  if (hour24 >= 4 && hour24 < 6) return 'ভোর';
  if (hour24 >= 6 && hour24 < 12) return 'সকাল';
  if (hour24 >= 12 && hour24 < 16) return 'দুপুর';
  if (hour24 >= 16 && hour24 < 18) return 'বিকাল';
  if (hour24 >= 18 && hour24 < 20) return 'সন্ধ্যা';
  return 'রাত';
}

function formatHourMinBn(hour12, minute) {
  const h = toBengaliDigits(hour12);
  if (!minute) return h;
  const min = toBengaliDigits(String(minute).padStart(2, '0'));
  return `${h}:${min}`;
}

/**
 * Converts an AM/PM range into natural Bengali time:
 * - "08:00 PM", "10:00 PM" -> "রাত ৮ - ১০টা"
 * - "09:00 AM", "11:00 AM" -> "সকাল ৯ - ১১টা"
 * - "03:00 PM", "05:00 PM" -> "দুপুর ৩টা - বিকাল ৫টা"
 * - "07:30 PM", "09:30 PM" -> "সন্ধ্যা ৭:৩০ - রাত ৯:৩০টা"
 */
export function formatTimeRangeBn(start, end) {
  const s = parseAmPmTime(start);
  const e = parseAmPmTime(end);
  if (!s || !e) {
    return `${start || ''} - ${end || ''}`.trim();
  }

  const startPeriod = getBengaliPeriod(s.hour24);
  const endPeriod = getBengaliPeriod(e.hour24);
  const startNum = formatHourMinBn(s.hour12, s.minute);
  const endNum = formatHourMinBn(e.hour12, e.minute);

  if (startPeriod === endPeriod) {
    return `${startPeriod} ${startNum} - ${endNum}টা`;
  }
  const startUnit = s.minute === 0 ? 'টা' : '';
  return `${startPeriod} ${startNum}${startUnit} - ${endPeriod} ${endNum}টা`;
}

/**
 * Merges slots that share the exact same start & end time into one entry with combined days.
 * Example: [Sat 8-10 PM, Tue 8-10 PM] -> [{ start: 8 PM, end: 10 PM, days: [Sat, Tue] }]
 */
export function mergeIdenticalTimeSlots(timeSlots) {
  const list = Array.isArray(timeSlots) ? timeSlots.filter((s) => s?.start && s?.end) : [];
  if (list.length <= 1) {
    return list.map((s) => ({
      start: s.start,
      end: s.end,
      days: normalizeSlotDays(s.days),
    }));
  }

  const byRange = new Map();
  list.forEach((s) => {
    const key = `${String(s.start).trim().toUpperCase()}|${String(s.end).trim().toUpperCase()}`;
    const days = normalizeSlotDays(s.days);
    if (!byRange.has(key)) {
      byRange.set(key, {
        start: s.start,
        end: s.end,
        days,
        isAllDays: days.length === 0,
      });
    } else {
      const existing = byRange.get(key);
      if (days.length === 0) {
        existing.isAllDays = true;
        existing.days = [];
      } else if (!existing.isAllDays) {
        existing.days = normalizeSlotDays([...existing.days, ...days]);
      }
    }
  });

  return Array.from(byRange.values()).map(({ start, end, days, isAllDays }) => ({
    start,
    end,
    days: isAllDays ? [] : days,
  }));
}

/**
 * Returns slots applicable for a specific Bangla weekday (e.g. 'শুক্রবার').
 */
export function getSlotsForDay(timeSlots, dayName) {
  const list = Array.isArray(timeSlots) ? timeSlots.filter((s) => s?.start && s?.end) : [];
  if (list.length === 0 || !dayName) return list;
  const cleanDay = String(dayName).trim();
  const matched = list.filter((s) => {
    const days = normalizeSlotDays(s.days);
    return days.length === 0 || days.includes(cleanDay);
  });
  return matched;
}

/**
 * Formats a single slot in Bengali (with optional day prefix).
 */
export function formatSlotLabelBn(slot, { showDays = true } = {}) {
  if (!slot?.start && !slot?.end) return '';
  const rangeBn = formatTimeRangeBn(slot.start, slot.end);
  if (!showDays) return rangeBn;
  const dayPrefix = formatSlotDaysShort(slot.days);
  return dayPrefix ? `${dayPrefix}: ${rangeBn}` : rangeBn;
}

/**
 * Formats a single slot in AM/PM (for admin editor/list).
 */
export function formatSlotLabel(slot, { showDays = true } = {}) {
  if (!slot?.start && !slot?.end) return '';
  const range = `${slot.start || ''} - ${slot.end || ''}`.trim();
  if (!showDays) return range;
  const dayPrefix = formatSlotDaysShort(slot.days);
  return dayPrefix ? `${dayPrefix}: ${range}` : range;
}

/**
 * Returns ONE clean Bengali time string for a specific panel day (NO multiple stacked boxes, NO AM/PM).
 * - If day matches specific/all-day slots -> returns those merged times (e.g. "রাত ৮ - ১০টা").
 * - If no slot explicitly matches dayName -> returns only the first unique slot's Bengali time cleanly.
 */
export function formatDayTimeTextBn(timeSlots, dayName) {
  const list = Array.isArray(timeSlots) ? timeSlots.filter((s) => s?.start && s?.end) : [];
  if (list.length === 0) return '';

  const matched = dayName ? getSlotsForDay(list, dayName) : [];
  if (matched.length > 0) {
    const deduped = mergeIdenticalTimeSlots(matched);
    return deduped.map((s) => formatTimeRangeBn(s.start, s.end)).join(', ');
  }

  // Fallback when viewing a day not tagged on any slot: show only 1 clean time (no multi-slot clutter)
  const first = list[0];
  return formatTimeRangeBn(first.start, first.end);
}

/**
 * Formats English AM/PM time string for a specific Bangla weekday (for backend/SMS).
 */
export function formatTimeSlotsForDay(timeSlots, dayName) {
  const slots = getSlotsForDay(timeSlots, dayName);
  if (slots.length === 0) {
    const fallback = Array.isArray(timeSlots) ? timeSlots.filter((s) => s?.start && s?.end) : [];
    return fallback.length > 0 ? `${fallback[0].start} - ${fallback[0].end}` : '';
  }
  const deduped = mergeIdenticalTimeSlots(slots);
  return deduped.map((s) => `${s.start} - ${s.end}`).join(', ');
}

/**
 * Formats all slots cleanly in Bengali for summary views (doctor profile, chatbot, SEO preview).
 * Merges identical time ranges automatically (e.g. "শনি, মঙ্গল: রাত ৮ - ১০টা | শুক্র: দুপুর ৩টা - বিকাল ৫টা").
 */
export function formatAllTimeSlotsBn(timeSlots) {
  const merged = mergeIdenticalTimeSlots(timeSlots);
  if (merged.length === 0) return '';
  const hasDaySpecific = merged.some((s) => s.days.length > 0);
  if (!hasDaySpecific) {
    return merged.map((s) => formatTimeRangeBn(s.start, s.end)).join(', ');
  }
  return merged.map((s) => formatSlotLabelBn(s, { showDays: true })).join(' | ');
}

/**
 * Legacy alias (returns Bengali formatted summary).
 */
export function formatAllTimeSlotsText(timeSlots) {
  return formatAllTimeSlotsBn(timeSlots);
}
