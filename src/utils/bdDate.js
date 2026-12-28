// src/utils/bdDate.js
// ==================================================
// 🇧🇩 Bangladesh Timezone (UTC+6) Date Utilities
// ==================================================
// ✅ Prevents midnight–6AM off-by-one date bugs caused by UTC toISOString()
// ==================================================

const BD_OFFSET_MS = 6 * 60 * 60 * 1000;

/**
 * Returns a Date shifted so UTC getters match Bangladesh wall-clock time (UTC+6).
 */
export function getBDDate(baseDate = new Date()) {
  const ms = baseDate instanceof Date ? baseDate.getTime() : new Date(baseDate).getTime();
  return new Date(ms + BD_OFFSET_MS);
}

/**
 * Formats any Date (or now) as YYYY-MM-DD in Bangladesh time (UTC+6).
 */
export function formatBDDateString(baseDate = new Date()) {
  const bd = getBDDate(baseDate);
  const y = bd.getUTCFullYear();
  const m = String(bd.getUTCMonth() + 1).padStart(2, '0');
  const d = String(bd.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Returns today's date in Bangladesh time as YYYY-MM-DD.
 */
export function getBDTodayString() {
  return formatBDDateString(new Date());
}

/**
 * Returns YYYY-MM-DD offset by `daysOffset` days from today in Bangladesh time.
 * Example: getBDOffsetDateString(-1) => yesterday in BD time.
 */
export function getBDOffsetDateString(daysOffset = 0) {
  const bd = getBDDate(new Date());
  bd.setUTCDate(bd.getUTCDate() + daysOffset);
  const y = bd.getUTCFullYear();
  const m = String(bd.getUTCMonth() + 1).padStart(2, '0');
  const d = String(bd.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Normalizes any appointment bookingDate (ISO string, Firestore Timestamp, Date)
 * into YYYY-MM-DD in Bangladesh time (UTC+6).
 */
export function normalizeBookingDate(bookingDate) {
  if (!bookingDate) return null;
  if (typeof bookingDate === 'string') {
    const trimmed = bookingDate.trim();
    if (!trimmed) return null;
    const match = trimmed.match(/^(\d{4}-\d{2}-\d{2})/);
    if (match) return match[1];
    const parsed = new Date(trimmed);
    return isNaN(parsed.getTime()) ? null : formatBDDateString(parsed);
  }
  if (typeof bookingDate?.toDate === 'function') {
    return formatBDDateString(bookingDate.toDate());
  }
  if (typeof bookingDate?.seconds === 'number') {
    return formatBDDateString(new Date(bookingDate.seconds * 1000));
  }
  try {
    const parsed = new Date(bookingDate);
    return isNaN(parsed.getTime()) ? null : formatBDDateString(parsed);
  } catch {
    return null;
  }
}

/**
 * Normalizes appointment status consistently (missing/empty status => 'pending').
 */
export function normalizeAppointmentStatus(status) {
  const s = String(status || '').trim().toLowerCase();
  return s || 'pending';
}

/**
 * Converts Bengali digits (০-৯) to ASCII digits (0-9) and extracts a valid age (0–130).
 */
const BN_DIGIT_MAP = {
  '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4',
  '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9',
};

export function parseBanglaAge(value) {
  if (value === null || value === undefined) return null;
  const ascii = String(value).replace(/[০-৯]/g, (ch) => BN_DIGIT_MAP[ch] ?? ch);
  const match = ascii.match(/\d+(\.\d+)?/);
  if (!match) return null;
  const num = Number(match[0]);
  if (!Number.isFinite(num) || num < 0 || num > 130) return null;
  return num;
}

/**
 * Returns YYYY-MM-DD start/end bounds in BD time for shared dashboard/table presets.
 */
export function getBDPresetRange(preset) {
  const today = getBDTodayString();
  switch (preset) {
    case 'today':
      return { start: today, end: today };
    case 'yesterday': {
      const y = getBDOffsetDateString(-1);
      return { start: y, end: y };
    }
    case 'week':
      return { start: getBDOffsetDateString(-6), end: today };
    case 'month':
      return { start: getBDOffsetDateString(-29), end: today };
    case 'this_month':
      return { start: `${today.slice(0, 7)}-01`, end: today };
    case 'year':
      return { start: getBDOffsetDateString(-364), end: today };
    case 'all':
    default:
      return { start: '', end: '' };
  }
}

/**
 * Returns 0 (Sun/রবি) .. 6 (Sat/শনি) accurately for any YYYY-MM-DD date string.
 */
export function getWeekdayIndexFromISO(isoDate) {
  if (!isoDate || typeof isoDate !== 'string') return -1;
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return -1;
  const [y, m, d] = parts;
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/**
 * Formats any YYYY-MM-DD (or Date/Timestamp) into standard dd/mm/yyyy (e.g. 29/12/2026).
 */
export function formatDateDDMMYYYY(dateInput) {
  const iso = normalizeBookingDate(dateInput);
  if (!iso) return typeof dateInput === 'string' ? dateInput : '';
  const [y, m, d] = iso.split('-');
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
}
