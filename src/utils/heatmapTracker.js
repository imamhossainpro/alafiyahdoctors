// src/utils/heatmapTracker.js
// ==================================================
// 🔥 Lightweight, Privacy-Safe Built-in Heatmap Collector
// ==================================================
// ✅ Captures normalized click coordinates (50x100 grid), top clicked elements,
//    dead clicks, and scroll depth milestones (25% / 50% / 75% / 90%)
// ✅ Batches into 1 lightweight beacon on route change / tab hide / page exit
// ✅ Never captures form input values, PII, admin/staff routes, bots, or preview iframes
// ==================================================

const INTERNAL_ROUTE_RE = /^\/(admin|dashboard|edit|doctors|doctor|checkin|mou)(\/|$)/i;
const BOT_UA_RE = /bot|crawler|spider|headless|lighthouse|pagespeed|prerender|slurp|bingpreview/i;
const INTERACTIVE_SELECTOR =
  'a[href], button, [role="button"], [role="link"], [role="tab"], input, textarea, select, label, summary, [data-clickable]';

function shouldTrackEnvironment() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const host = window.location.hostname || '';
    if (host === 'localhost' || host === '127.0.0.1') return false;
    if (window.self !== window.top) return false; // Never track inside heatmap preview iframe
    if (window.location.search && window.location.search.includes('heatmap_preview=1')) return false;
    if (navigator.webdriver || BOT_UA_RE.test(navigator.userAgent || '')) return false;
    return true;
  } catch {
    return false;
  }
}

function normalizePath(pathname) {
  const clean = String(pathname || '/').split('?')[0].split('#')[0].trim();
  const withSlash = clean.startsWith('/') ? clean : `/${clean}`;
  return withSlash.replace(/\/{2,}/g, '/').replace(/(.+)\/$/, '$1').slice(0, 120) || '/';
}

function getSafeElementInfo(target) {
  if (!target || typeof target.closest !== 'function') {
    return { tag: 'el', label: '', dead: false };
  }

  const interactive = target.closest(INTERACTIVE_SELECTOR);
  const el = interactive || target;
  const tag = String(el.tagName || 'el').toLowerCase();

  // Form inputs: record field intent via placeholder/aria-label/name ONLY — never .value
  if (tag === 'input' || tag === 'textarea' || tag === 'select') {
    const fieldName =
      el.getAttribute('aria-label') ||
      el.getAttribute('placeholder') ||
      el.getAttribute('name') ||
      tag;
    return {
      tag,
      label: `ফর্ম: ${String(fieldName).replace(/\s+/g, ' ').trim().slice(0, 48)}`,
      dead: false,
    };
  }

  const rawText =
    el.getAttribute('aria-label') ||
    el.getAttribute('title') ||
    el.textContent ||
    '';

  const label = String(rawText)
    .replace(/\s+/g, ' ')
    .replace(/\b01[3-9]\d{8}\b/g, '[phone]')
    .replace(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi, '[email]')
    .trim()
    .slice(0, 56);

  // Check if click appears to be a dead click (non-interactive element without pointer cursor)
  let dead = !interactive;
  if (dead) {
    try {
      const style = window.getComputedStyle(el);
      if (style && style.cursor === 'pointer') {
        dead = false;
      }
    } catch {
      // ignore
    }
  }

  return { tag, label, dead };
}

function sendPayload(payload) {
  try {
    const body = JSON.stringify(payload);
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([body], { type: 'application/json' });
      const ok = navigator.sendBeacon('/api/notify-booking', blob);
      if (ok) return;
    }
    fetch('/api/notify-booking', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // non-blocking
  }
}

export function createHeatmapSession(pathname) {
  if (!shouldTrackEnvironment()) return () => {};
  const path = normalizePath(pathname);
  if (INTERNAL_ROUTE_RE.test(path)) return () => {};

  const device = window.innerWidth < 768 ? 'mobile' : 'desktop';
  let clicks = [];
  let sentVisit = false;
  const reachedScroll = { s25: false, s50: false, s75: false, s90: false };
  const sentScroll = { s25: false, s50: false, s75: false, s90: false };
  let scrollRaf = 0;

  const getDocMetrics = () => {
    const docEl = document.documentElement;
    const docW = Math.max(docEl?.scrollWidth || 0, window.innerWidth || 1, 1);
    const docH = Math.max(
      docEl?.scrollHeight || 0,
      document.body?.scrollHeight || 0,
      window.innerHeight || 1,
      1
    );
    return { docW, docH };
  };

  const measureScroll = () => {
    scrollRaf = 0;
    const { docH } = getDocMetrics();
    const scrollBottom = (window.scrollY || window.pageYOffset || 0) + (window.innerHeight || 0);
    const pct = Math.min(100, Math.round((scrollBottom / docH) * 100));
    if (pct >= 25) reachedScroll.s25 = true;
    if (pct >= 50) reachedScroll.s50 = true;
    if (pct >= 75) reachedScroll.s75 = true;
    if (pct >= 90) reachedScroll.s90 = true;
  };

  const handleScroll = () => {
    if (scrollRaf) return;
    scrollRaf = window.requestAnimationFrame(measureScroll);
  };

  const flush = () => {
    measureScroll();
    const scrollDelta = {};
    let hasNewScroll = false;
    for (const key of ['s25', 's50', 's75', 's90']) {
      if (reachedScroll[key] && !sentScroll[key]) {
        scrollDelta[key] = true;
        sentScroll[key] = true;
        hasNewScroll = true;
      }
    }

    const isVisit = !sentVisit;
    const batchClicks = clicks;
    clicks = [];

    if (!isVisit && batchClicks.length === 0 && !hasNewScroll) return;
    sentVisit = true;

    const { docH } = getDocMetrics();
    sendPayload({
      action: 'heatmap_ingest',
      path,
      device,
      isVisit,
      docH: Math.round(docH),
      clicks: batchClicks,
      ...(hasNewScroll ? { scroll: scrollDelta } : {}),
    });
  };

  const handleClick = (e) => {
    if (!e || e.isTrusted === false) return;
    const { docW, docH } = getDocMetrics();
    const pageX = typeof e.pageX === 'number' ? e.pageX : e.clientX + (window.scrollX || 0);
    const pageY = typeof e.pageY === 'number' ? e.pageY : e.clientY + (window.scrollY || 0);

    const x = Math.min(49, Math.max(0, Math.floor((pageX / docW) * 50)));
    const y = Math.min(99, Math.max(0, Math.floor((pageY / docH) * 100)));
    const info = getSafeElementInfo(e.target);

    clicks.push({
      x,
      y,
      tag: info.tag,
      label: info.label,
      ...(info.dead ? { dead: true } : {}),
    });

    if (clicks.length >= 25) {
      flush();
    }
  };

  const handleVisibilityChange = () => {
    if (document.visibilityState === 'hidden') {
      flush();
    }
  };

  // Initial scroll check (short pages may already show >25% or >50% above fold)
  const initTimer = window.setTimeout(measureScroll, 600);

  document.addEventListener('click', handleClick, { capture: true, passive: true });
  window.addEventListener('scroll', handleScroll, { passive: true });
  document.addEventListener('visibilitychange', handleVisibilityChange);
  window.addEventListener('pagehide', flush);

  return () => {
    window.clearTimeout(initTimer);
    if (scrollRaf) window.cancelAnimationFrame(scrollRaf);
    document.removeEventListener('click', handleClick, { capture: true });
    window.removeEventListener('scroll', handleScroll);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    window.removeEventListener('pagehide', flush);
    flush();
  };
}
