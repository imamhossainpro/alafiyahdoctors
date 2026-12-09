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
