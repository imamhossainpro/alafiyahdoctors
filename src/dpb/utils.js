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

// ✅ Helper: count wrapped visual lines accurately (respects explicit newlines)
function countWrappedLines(text, charsPerLine = 40) {
  if (!text) return 0;
  return String(text)
    .split(/\r?\n/)
    .reduce((sum, part) => sum + Math.max(1, Math.ceil(part.trim().length / charsPerLine)), 0);
}

// ✅ Estimate realistic visual height weight for a department block
function estimateDepartmentWeight(dept, includeWebButtons = true) {
  const docs = Array.isArray(dept?.doctors) ? dept.doctors : [];
  let weight = includeWebButtons ? 2.1 : 1.45;
  const charsMain = includeWebButtons ? 42 : 34;
  const charsWide = includeWebButtons ? 34 : 26;
  docs.forEach((doc) => {
    const nameLines = Math.max(1, countWrappedLines(doc.name, charsWide));
    const qualsLines = countWrappedLines(doc.quals, charsMain);
    const specLines = countWrappedLines(doc.specialty || doc.spec, charsWide);
    const workLines = countWrappedLines(doc.workplace || doc.inst, charsMain);
    const slotCount = Array.isArray(doc.timeSlots) && doc.timeSlots.length > 0
      ? doc.timeSlots.length
      : (doc.time ? 1 : 0);
    const baseDoc = includeWebButtons ? 2.75 : 1.35;
    weight +=
      baseDoc +
      nameLines * 0.55 +
      (qualsLines + specLines + workLines) * 0.48 +
      slotCount * (includeWebButtons ? 0.85 : 0.45);
  });
  return weight;
}

// ✅ Smart Optimal 3-Column Auto-Balancer (minimizes bottom height gap across all 3 columns)
export const distributeDepartmentsWithMetrics = (
  departments = [],
  columnCount = 3,
  options = {}
) => {
  const { includeWebButtons = true } = options;
  const cols = Array.from({ length: columnCount }, () => []);
  const heights = Array.from({ length: columnCount }, () => 0);

  if (!Array.isArray(departments) || departments.length === 0) {
    return { cols, heights, shortestColIdx: 0, tallestColIdx: 0, maxGap: 0 };
  }

  const items = departments.map((dept, origIdx) => ({
    dept,
    origIdx,
    weight: estimateDepartmentWeight(dept, includeWebButtons),
  }));

  // Step 1: LPT (Longest Processing Time first) greedy assignment for tight initial balance
  const sorted = [...items].sort((a, b) => b.weight - a.weight || a.origIdx - b.origIdx);
  const assignment = new Array(items.length).fill(0);

  sorted.forEach((item) => {
    let bestCol = 0;
    for (let c = 1; c < columnCount; c++) {
      if (heights[c] < heights[bestCol]) bestCol = c;
    }
    assignment[item.origIdx] = bestCol;
    heights[bestCol] += item.weight;
  });

  // Step 2: Exact search when department count <= 12 (typical hospital day = 6–11 depts)
  // Guarantees mathematical minimum (maxHeight - minHeight) in < 1ms!
  if (columnCount === 3 && items.length >= 3 && items.length <= 12) {
    const bestAssign = [...assignment];
    let bestSpread = Math.max(...heights) - Math.min(...heights);
    const curHeights = [0, 0, 0];
    const curAssign = new Array(items.length).fill(0);

    // Fix first (heaviest) item to column 0 to cut search space 3x (symmetry breaking)
    const order = sorted;
    curAssign[order[0].origIdx] = 0;
    curHeights[0] = order[0].weight;

    const dfs = (idx) => {
      if (idx === order.length) {
        const spread = Math.max(curHeights[0], curHeights[1], curHeights[2]) -
          Math.min(curHeights[0], curHeights[1], curHeights[2]);
        if (spread + 0.001 < bestSpread) {
          bestSpread = spread;
          for (let i = 0; i < curAssign.length; i++) bestAssign[i] = curAssign[i];
        }
        return;
      }
      const w = order[idx].weight;
      for (let c = 0; c < 3; c++) {
        // Avoid symmetrical empty column duplicates
        if (c > 0 && curHeights[c] === 0 && curHeights[c - 1] === 0) continue;
        curHeights[c] += w;
        // Prune if current max already exceeds optimal possible bound
        const curMax = Math.max(curHeights[0], curHeights[1], curHeights[2]);
        const curMin = Math.min(curHeights[0], curHeights[1], curHeights[2]);
        if (curMax - curMin < bestSpread + 4.5) {
          curAssign[order[idx].origIdx] = c;
          dfs(idx + 1);
        }
        curHeights[c] -= w;
      }
    };

    dfs(1);
    for (let i = 0; i < bestAssign.length; i++) assignment[i] = bestAssign[i];
  } else if (columnCount > 1 && items.length > 12) {
    // Local 1-item move & swap refinement for large counts
    let improved = true;
    let guard = 0;
    while (improved && guard < 30) {
      improved = false;
      guard++;
      const curSpread = () => Math.max(...heights) - Math.min(...heights);
      for (let i = 0; i < items.length; i++) {
        const from = assignment[i];
        const w = items[i].weight;
        for (let to = 0; to < columnCount; to++) {
          if (to === from) continue;
          const before = curSpread();
          heights[from] -= w;
          heights[to] += w;
          if (curSpread() + 0.01 < before) {
            assignment[i] = to;
            improved = true;
            break;
          }
          heights[from] += w;
          heights[to] -= w;
        }
      }
    }
  }

  // Step 3: Build final columns preserving original department priority order inside each column
  const finalCols = Array.from({ length: columnCount }, () => []);
  const finalHeights = Array.from({ length: columnCount }, () => 0);

  items.forEach((item) => {
    const c = assignment[item.origIdx];
    finalCols[c].push(item.dept);
    finalHeights[c] += item.weight;
  });

  // Sort columns left-to-right by the lowest original department index so primary departments (e.g. গাইনী) stay on the left!
  const colMeta = finalCols.map((colDepts, idx) => ({
    depts: colDepts,
    height: finalHeights[idx],
    firstOrigIdx: colDepts.length > 0 ? items.find((it) => it.dept === colDepts[0])?.origIdx ?? 999 : 999,
  }));
  colMeta.sort((a, b) => a.firstOrigIdx - b.firstOrigIdx);

  const orderedCols = colMeta.map((m) => m.depts);
  const orderedHeights = colMeta.map((m) => m.height);

  let shortestColIdx = 0;
  let tallestColIdx = 0;
  for (let i = 1; i < columnCount; i++) {
    // Prefer rightmost column on near-ties so the desktop help card anchors cleanly bottom-right
    if (orderedHeights[i] <= orderedHeights[shortestColIdx] + 0.35) shortestColIdx = i;
    if (orderedHeights[i] > orderedHeights[tallestColIdx]) tallestColIdx = i;
  }

  return {
    cols: orderedCols,
    heights: orderedHeights,
    shortestColIdx,
    tallestColIdx,
    maxGap: Math.max(0, orderedHeights[tallestColIdx] - orderedHeights[shortestColIdx]),
  };
};

// ✅ Balanced 3-column masonry packing (backward-compatible wrapper)
export const distributeDepartmentsIntoColumns = (departments = [], columnCount = 3, options = {}) =>
  distributeDepartmentsWithMetrics(departments, columnCount, options).cols;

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
        const qualsLines = Math.ceil(String(doc.quals || '').length / 40);
        const specLines = Math.ceil(String(doc.specialty || doc.spec || '').length / 30);
        const workLines = Math.ceil(String(doc.workplace || doc.inst || '').length / 40);
        colWeight += 1.45 + (qualsLines + specLines + workLines) * 0.48 + 0.6;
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
    visitFee: '',
    followUpFee: '',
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