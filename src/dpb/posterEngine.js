// src/dpb/posterEngine.js
// ==================================================
// 🎨 Automated Editorial Doctor Schedule Poster Engine (1080×1350 · 4:5)
// ==================================================
// Pure layout, weekday filtering, height-estimation, and multi-page
// pagination engine using the website's live Firestore departments & panels.
// ==================================================

import { getOrderedDepartments } from './utils';
import { WEEKDAYS_BN, formatDayTimeTextBn, toBengaliDigits } from '../utils/timeSlots';

export const POSTER_WIDTH = 1080;
export const POSTER_HEIGHT = 1350;

export const POSTER_BRAND = {
  navy: '#12366A',
  navyDeep: '#0D2850',
  teal: '#16A6A6',
  tealDark: '#0E8585',
  warmWhite: '#F5FAFA',
  softBlue: '#E6F2F6',
  pureWhite: '#FFFFFF',
  ink: '#172536',
  muted: '#4A5D73',
  divider: '#D6E6EE',
  hospitalName: 'আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার লিঃ',
  location: 'বাকলিয়া এক্সেস রোড, চট্টগ্রাম।',
  fullAddress: 'বাকলিয়া এক্সেস রোড, বাকলিয়া, চট্টগ্রাম।',
  bookingUrl: 'https://doctors.alafiyahhospital.com',
  bookingDomain: 'doctors.alafiyahhospital.com',
  mainDomain: 'alafiyahhospital.com',
  defaultPhones: ['01886 776 512', '01886 776 513'],
};

// Fixed editorial vertical chrome (px) within 1080×1350 canvas
const HEADER_HEIGHT_PX = 232;
const FOOTER_HEIGHT_PX = 178;
const BODY_HEIGHT_PX = POSTER_HEIGHT - HEADER_HEIGHT_PX - FOOTER_HEIGHT_PX; // 940px

export const WEEKDAY_POSSESSIVE_BN = {
  শনিবার: 'শনিবারের',
  রবিবার: 'রবিবারের',
  সোমবার: 'সোমবারের',
  মঙ্গলবার: 'মঙ্গলবারের',
  বুধবার: 'বুধবারের',
  বৃহস্পতিবার: 'বৃহস্পতিবারের',
  শুক্রবার: 'শুক্রবারের',
};

/**
 * Builds the canonical Bengali editorial title for a selected weekday panel.
 * Example: "বৃহস্পতিবার" -> "বৃহস্পতিবারের বিশেষজ্ঞ ডাক্তার তালিকা"
 */
export function buildWeekdayPosterTitle(weekdayName, panelTitle = '') {
  const cleanDay = String(weekdayName || '').trim();
  if (WEEKDAY_POSSESSIVE_BN[cleanDay]) {
    return `${WEEKDAY_POSSESSIVE_BN[cleanDay]} বিশেষজ্ঞ ডাক্তার তালিকা`;
  }
  const cleanTitle = String(panelTitle || '').trim();
  return cleanTitle || 'বিশেষজ্ঞ ডাক্তার তালিকা';
}

/**
 * Returns today's Bangla weekday name in Asia/Dhaka (UTC+6).
 */
export function getTodayWeekdayBn() {
  const jsDays = [
    'রবিবার',
    'সোমবার',
    'মঙ্গলবার',
    'বুধবার',
    'বৃহস্পতিবার',
    'শুক্রবার',
    'শনিবার',
  ];
  const now = new Date();
  const bd = new Date(now.getTime() + (now.getTimezoneOffset() + 360) * 60000);
  return jsDays[bd.getDay()] || 'বৃহস্পতিবার';
}

/**
 * Orders panels strictly by canonical Bangla weekday order (Sat -> Fri).
 */
export function getSortedWeekdayPanels(panels = []) {
  const list = Array.isArray(panels) ? [...panels] : [];
  return list.sort((a, b) => {
    const idxA = WEEKDAYS_BN.indexOf(String(a?.name || '').trim());
    const idxB = WEEKDAYS_BN.indexOf(String(b?.name || '').trim());
    const rankA = idxA === -1 ? 99 : idxA;
    const rankB = idxB === -1 ? 99 : idxB;
    return rankA - rankB;
  });
}

/**
 * Filters live website departments & doctors for a given weekday panel.
 * Strictly reuses existing panel.activeDoctorIds, panel.departmentOrder,
 * and optional today overrides without duplicating or mutating doctor data.
 */
export function getDepartmentsForPanel({
  departments = [],
  panel = null,
  offDoctorIds = null,
  oneTimeDoctors = [],
  isToday = false,
}) {
  const ordered = getOrderedDepartments(departments, panel?.departmentOrder);
  const activeIds = Array.isArray(panel?.activeDoctorIds)
    ? new Set(panel.activeDoctorIds)
    : null;
  const hasActiveFilter = Boolean(activeIds && activeIds.size > 0);
  const offSet = offDoctorIds instanceof Set ? offDoctorIds : new Set();

  const merged = ordered
    .map((dept) => ({
      ...dept,
      doctors: (dept.doctors || []).filter((doc) => {
        if (!doc || !doc.id) return false;
        if (hasActiveFilter && !activeIds.has(doc.id)) return false;
        if (isToday && offSet.has(doc.id)) return false;
        return true;
      }),
    }))
    .filter((dept) => dept.doctors.length > 0);

  // Merge one-time doctors if generating for today's live schedule
  if (isToday && Array.isArray(oneTimeDoctors) && oneTimeDoctors.length > 0) {
    const extraDocs = oneTimeDoctors
      .filter((entry) => entry?.doctorSnapshot)
      .map((entry) => ({
        ...entry.doctorSnapshot,
        id: entry.doctorId || entry.id,
        isOneTime: true,
      }))
      .filter((doc) => {
        const alreadyPresent = merged.some((d) =>
          d.doctors.some((existing) => existing.id === doc.id)
        );
        if (alreadyPresent) return false;
        if (hasActiveFilter && !activeIds.has(doc.id)) return false;
        if (offSet.has(doc.id)) return false;
        return true;
      });

    if (extraDocs.length > 0) {
      merged.push({
        id: '__one_time__',
        name: 'বিশেষ অতিরিক্ত চেম্বার',
        color: POSTER_BRAND.navy,
        doctors: extraDocs,
      });
    }
  }

  return merged;
}

/**
 * Editorial density tiers — carefully tuned for Bengali Hind Siliguri + Noto Sans Bengali
 * readability on mobile Facebook/Instagram feeds (minimum supporting text >= 12px).
 */
const EDITORIAL_TIERS = {
  spotlight: {
    id: 'spotlight',
    colCount: 1,
    bodyPadX: 54,
    bodyPadTop: 30,
    bodyPadBottom: 24,
    colGap: 0,
    deptGap: 26,
    deptFont: 23,
    deptPadY: 9,
    docPadY: 18,
    docPadX: 22,
    nameSize: 30,
    qualsSize: 16.5,
    specSize: 18.5,
    workSize: 15.5,
    timeSize: 16.5,
    timePadY: 6,
    timePadX: 14,
    centerVertically: true,
  },
  spacious: {
    id: 'spacious',
    colCount: 2,
    bodyPadX: 38,
    bodyPadTop: 26,
    bodyPadBottom: 22,
    colGap: 26,
    deptGap: 20,
    deptFont: 18.5,
    deptPadY: 7,
    docPadY: 13,
    docPadX: 16,
    nameSize: 22.5,
    qualsSize: 14,
    specSize: 15.5,
    workSize: 13.5,
    timeSize: 14.5,
    timePadY: 5,
    timePadX: 11,
    centerVertically: false,
  },
  balanced: {
    id: 'balanced',
    colCount: 2,
    bodyPadX: 34,
    bodyPadTop: 22,
    bodyPadBottom: 18,
    colGap: 22,
    deptGap: 15,
    deptFont: 16.5,
    deptPadY: 6,
    docPadY: 10,
    docPadX: 14,
    nameSize: 19.5,
    qualsSize: 12.8,
    specSize: 14,
    workSize: 12.4,
    timeSize: 13.2,
    timePadY: 4,
    timePadX: 10,
    centerVertically: false,
  },
  compact: {
    id: 'compact',
    colCount: 3,
    bodyPadX: 28,
    bodyPadTop: 20,
    bodyPadBottom: 18,
    colGap: 18,
    deptGap: 14,
    deptFont: 15.5,
    deptPadY: 5.5,
    docPadY: 9,
    docPadX: 12,
    nameSize: 17.5,
    qualsSize: 12,
    specSize: 13,
    workSize: 11.6,
    timeSize: 12.2,
    timePadY: 3.5,
    timePadX: 9,
    centerVertically: false,
  },
};

/**
 * Conservative Bengali text line counter for a given column width & font size.
 * Bengali glyphs + vowel signs (কার/ফলা) average ~0.58–0.64em width; we use 0.64em
 * conservatively so long doctor names and degrees never clip or overflow vertically.
 */
function estimateWrappedLines(text, fontSizePx, availableWidthPx) {
  const clean = String(text || '').trim();
  if (!clean) return 0;
  const avgCharPx = fontSizePx * 0.64;
  const charsPerLine = Math.max(10, Math.floor(availableWidthPx / avgCharPx));
  // Respect explicit line breaks if present
  return clean.split(/\r?\n/).reduce((sum, segment) => {
    const segLen = segment.trim().length;
    return sum + Math.max(1, Math.ceil(segLen / charsPerLine));
  }, 0);
}

/**
 * Estimates the exact rendered height (px) of a single doctor entry inside a column.
 */
export function estimateDoctorHeightPx(doc, tier, colInnerWidthPx, dayName) {
  const textWidth = Math.max(140, colInnerWidthPx - tier.docPadX * 2);
  let h = tier.docPadY * 2 + 2; // padding + hairline divider

  const nameLines = estimateWrappedLines(doc?.name || '', tier.nameSize, textWidth);
  h += nameLines * (tier.nameSize * 1.28);

  if (doc?.quals) {
    const qLines = estimateWrappedLines(doc.quals, tier.qualsSize, textWidth);
    h += 4 + qLines * (tier.qualsSize * 1.44);
  }

  const specText = doc?.specialty || doc?.spec || '';
  if (specText) {
    const sLines = estimateWrappedLines(specText, tier.specSize, textWidth);
    h += 4 + sLines * (tier.specSize * 1.34);
  }

  const workText = doc?.workplace || doc?.inst || '';
  if (workText) {
    const wLines = estimateWrappedLines(workText, tier.workSize, textWidth);
    h += 3 + wLines * (tier.workSize * 1.36);
  }

  const timeText = formatDayTimeTextBn(doc?.timeSlots, dayName);
  if (timeText) {
    const tLines = estimateWrappedLines(`সময়: ${timeText}`, tier.timeSize, textWidth - tier.timePadX * 2 - 22);
    h += 8 + tier.timePadY * 2 + tLines * (tier.timeSize * 1.32);
  }

  return Math.ceil(h);
}

function estimateDeptHeaderPx(deptName, tier, colWidthPx) {
  const lines = estimateWrappedLines(deptName, tier.deptFont, colWidthPx - 20);
  return Math.ceil(tier.deptPadY * 2 + lines * (tier.deptFont * 1.28) + 8);
}

/**
 * Attempts to pack all departments into pages using a specific tier.
 * Automatically splits overflowing schedules across Page 1, Page 2, ... without
 * ever clipping or breaking an individual doctor record.
 */
function packWithTier(departments, tier, dayName) {
  const usableWidth = POSTER_WIDTH - tier.bodyPadX * 2;
  const colWidthPx =
    (usableWidth - tier.colGap * (tier.colCount - 1)) / tier.colCount;
  // Safe vertical budget with 34px safety buffer so Bengali descenders never touch footer
  const maxColHeightPx =
    BODY_HEIGHT_PX - tier.bodyPadTop - tier.bodyPadBottom - 34;

  const pages = [];

  const createPage = () => ({
    columns: Array.from({ length: tier.colCount }, () => []),
    heights: Array.from({ length: tier.colCount }, () => 0),
  });

  let currentPage = createPage();
  pages.push(currentPage);

  // Queue of department chunks (supports splitting huge departments cleanly across columns/pages)
  const queue = departments.map((dept) => ({
    ...dept,
    doctors: [...(dept.doctors || [])],
    isContinuation: false,
  }));

  let guard = 0;
  while (queue.length > 0 && guard < 300) {
    guard += 1;
    const chunk = queue.shift();
    if (!chunk.doctors || chunk.doctors.length === 0) continue;

    const headerLabel = chunk.isContinuation
      ? `${chunk.name} (চলমান)`
      : chunk.name;
    const headerH = estimateDeptHeaderPx(headerLabel, tier, colWidthPx);
    const docHeights = chunk.doctors.map((doc) =>
      estimateDoctorHeightPx(doc, tier, colWidthPx, dayName)
    );
    const fullBlockH = headerH + docHeights.reduce((a, b) => a + b, 0);

    // 1. Try shortest column on current page where the ENTIRE department chunk fits
    let bestFullCol = -1;
    let bestFullHeight = Infinity;
    for (let c = 0; c < tier.colCount; c++) {
      const gap = currentPage.columns[c].length > 0 ? tier.deptGap : 0;
      const projected = currentPage.heights[c] + gap + fullBlockH;
      if (projected <= maxColHeightPx && currentPage.heights[c] < bestFullHeight) {
        bestFullHeight = currentPage.heights[c];
        bestFullCol = c;
      }
    }

    if (bestFullCol !== -1) {
      const gap = currentPage.columns[bestFullCol].length > 0 ? tier.deptGap : 0;
      currentPage.columns[bestFullCol].push({
        ...chunk,
        displayName: headerLabel,
      });
      currentPage.heights[bestFullCol] += gap + fullBlockH;
      continue;
    }

    // 2. If full chunk doesn't fit on current page:
    //    Check if the chunk itself is taller than an empty column -> split cleanly into fitting prefix + continuation
    if (fullBlockH > maxColHeightPx) {
      // Find column on current page with most remaining space
      let roomiestCol = 0;
      for (let c = 1; c < tier.colCount; c++) {
        if (currentPage.heights[c] < currentPage.heights[roomiestCol]) {
          roomiestCol = c;
        }
      }

      const gap = currentPage.columns[roomiestCol].length > 0 ? tier.deptGap : 0;
      let remaining = maxColHeightPx - currentPage.heights[roomiestCol] - gap;

      // If not even header + first doctor fits, move to a fresh page
      if (remaining < headerH + docHeights[0]) {
        currentPage = createPage();
        pages.push(currentPage);
        roomiestCol = 0;
        remaining = maxColHeightPx;
      }

      let used = headerH;
      let takeCount = 0;
      for (let i = 0; i < docHeights.length; i++) {
        if (used + docHeights[i] <= remaining || takeCount === 0) {
          used += docHeights[i];
          takeCount += 1;
        } else {
          break;
        }
      }

      const fittingDocs = chunk.doctors.slice(0, takeCount);
      const leftoverDocs = chunk.doctors.slice(takeCount);

      const usedGap = currentPage.columns[roomiestCol].length > 0 ? tier.deptGap : 0;
      currentPage.columns[roomiestCol].push({
        ...chunk,
        displayName: headerLabel,
        doctors: fittingDocs,
      });
      currentPage.heights[roomiestCol] += usedGap + used;

      if (leftoverDocs.length > 0) {
        queue.unshift({
          ...chunk,
          doctors: leftoverDocs,
          isContinuation: true,
        });
      }
      continue;
    }

    // 3. Full chunk fits in an empty column, just not on currentPage:
    //    Try splitting ONLY if current page has >= 180px free and chunk has >= 2 doctors
    let bestPartialCol = -1;
    let maxFreeSpace = 0;
    for (let c = 0; c < tier.colCount; c++) {
      const gap = currentPage.columns[c].length > 0 ? tier.deptGap : 0;
      const free = maxColHeightPx - currentPage.heights[c] - gap;
      if (free > maxFreeSpace) {
        maxFreeSpace = free;
        bestPartialCol = c;
      }
    }

    if (
      bestPartialCol !== -1 &&
      chunk.doctors.length >= 2 &&
      maxFreeSpace >= headerH + docHeights[0] + 20 &&
      currentPage.heights[bestPartialCol] > 0
    ) {
      let used = headerH;
      let takeCount = 0;
      for (let i = 0; i < docHeights.length; i++) {
        if (used + docHeights[i] <= maxFreeSpace) {
          used += docHeights[i];
          takeCount += 1;
        } else {
          break;
        }
      }
      if (takeCount >= 1 && takeCount < chunk.doctors.length) {
        const gap = currentPage.columns[bestPartialCol].length > 0 ? tier.deptGap : 0;
        currentPage.columns[bestPartialCol].push({
          ...chunk,
          displayName: headerLabel,
          doctors: chunk.doctors.slice(0, takeCount),
        });
        currentPage.heights[bestPartialCol] += gap + used;
        queue.unshift({
          ...chunk,
          doctors: chunk.doctors.slice(takeCount),
          isContinuation: true,
        });
        continue;
      }
    }

    // Otherwise open a clean new page and put the whole department chunk there
    currentPage = createPage();
    pages.push(currentPage);
    currentPage.columns[0].push({
      ...chunk,
      displayName: headerLabel,
    });
    currentPage.heights[0] = fullBlockH;
  }

  // Filter out any completely empty trailing page
  const nonEmptyPages = pages.filter((pg) =>
    pg.columns.some((col) => col.length > 0)
  );

  // If a single-page result actually only used fewer columns than tier.colCount, trim empty columns cleanly
  const normalizedPages = nonEmptyPages.map((pg, idx) => {
    const activeCols = pg.columns.filter((col) => col.length > 0);
    return {
      pageNumber: idx + 1,
      totalPages: nonEmptyPages.length,
      colCount: Math.max(1, activeCols.length),
      columns: activeCols.length > 0 ? activeCols : [[]],
      doctorCount: activeCols.reduce(
        (sum, col) =>
          sum + col.reduce((s, d) => s + (d.doctors?.length || 0), 0),
        0
      ),
    };
  });

  return {
    tier,
    pages: normalizedPages.length > 0
      ? normalizedPages
      : [{ pageNumber: 1, totalPages: 1, colCount: 1, columns: [[]], doctorCount: 0 }],
  };
}

/**
 * Selects the most readable human-editorial tier that fits on 1 page if possible,
 * or paginates cleanly into crisp multi-page 1080×1350 posters when doctors overflow.
 */
export function paginateScheduleForPoster(departments = [], dayName = '', fontScale = 1) {
  const totalDoctors = departments.reduce(
    (sum, d) => sum + (d.doctors?.length || 0),
    0
  );

  const scaleTier = (baseTier) => {
    if (fontScale === 1) return baseTier;
    const s = (n) => Number((n * fontScale).toFixed(2));
    return {
      ...baseTier,
      deptFont: s(baseTier.deptFont),
      nameSize: s(baseTier.nameSize),
      qualsSize: s(baseTier.qualsSize),
      specSize: s(baseTier.specSize),
      workSize: s(baseTier.workSize),
      timeSize: s(baseTier.timeSize),
    };
  };

  if (totalDoctors === 0) {
    return {
      tier: scaleTier(EDITORIAL_TIERS.spotlight),
      pages: [{ pageNumber: 1, totalPages: 1, colCount: 1, columns: [[]], doctorCount: 0 }],
      totalDoctors: 0,
    };
  }

  // Try progressively denser editorial tiers ONLY down to `compact` (never unreadable!)
  const candidateOrder =
    totalDoctors <= 3
      ? ['spotlight', 'spacious', 'balanced', 'compact']
      : totalDoctors <= 8
        ? ['spacious', 'balanced', 'compact']
        : totalDoctors <= 14
          ? ['balanced', 'compact']
          : ['compact'];

  let fallbackResult = null;
  for (const tierKey of candidateOrder) {
    const scaled = scaleTier(EDITORIAL_TIERS[tierKey]);
    const packed = packWithTier(departments, scaled, dayName);
    fallbackResult = packed;
    if (packed.pages.length === 1) {
      return { ...packed, totalDoctors };
    }
  }

  // Multi-page: if compact still spans 2+ pages, check if balanced (2-col) fits in the SAME page count
  // for much bigger, cleaner editorial typography!
  const balancedPacked = packWithTier(
    departments,
    scaleTier(EDITORIAL_TIERS.balanced),
    dayName
  );
  if (balancedPacked.pages.length <= fallbackResult.pages.length) {
    return { ...balancedPacked, totalDoctors };
  }

  return { ...fallbackResult, totalDoctors };
}

/**
 * Generates ready-to-paste Bengali Facebook/Instagram caption synchronized with real data.
 */
export function buildSocialCaption({
  posterHeadline,
  departments = [],
  weekdayName = '',
  phones = POSTER_BRAND.defaultPhones,
}) {
  const totalDoctors = departments.reduce(
    (sum, d) => sum + (d.doctors?.length || 0),
    0
  );

  let doctorLines;
  if (departments.length <= 4 && totalDoctors <= 10) {
    doctorLines = departments
      .map((dept) => {
        const docs = (dept.doctors || [])
          .map((doc) => {
            const dayTime = formatDayTimeTextBn(doc.timeSlots, weekdayName);
            const timePart = dayTime ? ` (${dayTime})` : '';
            return `• ${doc.name}${timePart}`;
          })
          .join('\n');
        return `${dept.name}:\n${docs}`;
      })
      .join('\n\n');
  } else {
    const deptNames = departments
      .map((d) => d.name)
      .filter(Boolean)
      .join(' • ');
    doctorLines = `বিভাগসমূহ (${toBengaliDigits(totalDoctors)} জন বিশেষজ্ঞ চিকিৎসক):\n${deptNames}`;
  }

  return `${posterHeadline}
${POSTER_BRAND.hospitalName}

${doctorLines}

অনলাইন অ্যাপয়েন্টমেন্ট ও সিরিয়াল:
${POSTER_BRAND.bookingUrl}

সিরিয়াল ও তথ্যের জন্য কল করুন:
${phones.join(' | ')}

ঠিকানা: ${POSTER_BRAND.fullAddress}
ওয়েবসাইট: https://${POSTER_BRAND.mainDomain}

#AlAfiyahHospital #ChattogramDoctors #Bakalia #DoctorSchedule #ChattogramHealthcare`;
}
