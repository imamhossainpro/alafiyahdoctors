// src/utils/timeSlots.js
// ==================================================
// ⏰ Day-wise Time Slots Helper (100% Backward Compatible)
// ==================================================
// Slot shape: { start: '08:00 PM', end: '10:00 PM', days?: ['শনিবার', 'মঙ্গলবার'] }
// - If `days` is omitted or empty [], the slot applies to ALL sitting days ("সব বার").
// - If `days` has entries, the slot applies ONLY to those Bengali weekdays.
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
  // Keep consistent Bangla weekday ordering
  return WEEKDAYS_BN.filter((d) => valid.has(d));
}

export function formatSlotDaysShort(days) {
  const normalized = normalizeSlotDays(days);
  if (normalized.length === 0) return '';
  return normalized.map((d) => WEEKDAY_SHORT_BN[d] || d).join(', ');
}

/**
 * Returns slots applicable for a specific Bangla weekday (e.g. 'শুক্রবার').
 * If `dayName` is empty, returns all slots.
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
 * Formats a single slot with optional short day prefix (e.g. "শনি, মঙ্গল: 08:00 PM - 10:00 PM").
 */
export function formatSlotLabel(slot, { showDays = true } = {}) {
  if (!slot?.start && !slot?.end) return '';
  const range = `${slot.start || ''} - ${slot.end || ''}`.trim();
  if (!showDays) return range;
  const dayPrefix = formatSlotDaysShort(slot.days);
  return dayPrefix ? `${dayPrefix}: ${range}` : range;
}

/**
 * Formats time string for a specific Bangla weekday (no redundant day prefix).
 */
export function formatTimeSlotsForDay(timeSlots, dayName) {
  const slots = getSlotsForDay(timeSlots, dayName);
  if (slots.length === 0) {
    const fallback = Array.isArray(timeSlots) ? timeSlots.filter((s) => s?.start && s?.end) : [];
    return fallback.map((s) => `${s.start} - ${s.end}`).join(', ');
  }
  return slots.map((s) => `${s.start} - ${s.end}`).join(', ');
}

/**
 * Formats all slots cleanly for summary display (doctor profile, chatbot, SEO preview).
 */
export function formatAllTimeSlotsText(timeSlots) {
  const list = Array.isArray(timeSlots) ? timeSlots.filter((s) => s?.start && s?.end) : [];
  if (list.length === 0) return '';
  const hasDaySpecific = list.some((s) => normalizeSlotDays(s.days).length > 0);
  if (!hasDaySpecific) {
    return list.map((s) => `${s.start} - ${s.end}`).join(', ');
  }
  return list.map((s) => formatSlotLabel(s, { showDays: true })).join(' | ');
}
