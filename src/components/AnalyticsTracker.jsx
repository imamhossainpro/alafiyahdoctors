// src/components/AnalyticsTracker.jsx
// ==================================================
// 📊 AnalyticsTracker — Accurate SPA GA4 + GTM + Meta Pixel PageView
// ==================================================
// ✅ Fires GA4 page_view after child page updates document.title
// ✅ Allows revisiting routes (only deduplicates StrictMode rapid double-fire)
// ✅ Pushes spa_page_view to GTM dataLayer + Meta Pixel PageView
// ==================================================
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { trackEvent } from '../firebase';
import { trackMetaPageView, trackMetaEvent } from '../utils/metaPixel';
import { createHeatmapSession } from '../utils/heatmapTracker';

let lastTrackedPath = '';
let lastTrackedTs = 0;
let hasCompletedInitialPageView = false;
let lastLeadEventKey = '';
let lastLeadEventTs = 0;

const INTERNAL_ROUTE_RE = /^\/(admin|dashboard|edit|doctors|doctor|checkin|mou)(\/|$)/i;

function isHeatmapPreviewMode() {
  try {
    return typeof window !== 'undefined' && window.location.search.includes('heatmap_preview=1');
  } catch {
    return false;
  }
}

export default function AnalyticsTracker() {
  const location = useLocation();

  // ✅ Built-in lightweight click & scroll heatmap collector (public routes only)
  useEffect(() => {
    if (isHeatmapPreviewMode()) return undefined;
    return createHeatmapSession(location.pathname);
  }, [location.pathname]);

  // ✅ Mask internal admin/staff routes in Microsoft Clarity if navigated via SPA from a public page
  useEffect(() => {
    if (typeof document === 'undefined' || !document.body) return;
    if (INTERNAL_ROUTE_RE.test(location.pathname || '/')) {
      document.body.setAttribute('data-clarity-mask', 'true');
    } else {
      document.body.removeAttribute('data-clarity-mask');
    }
  }, [location.pathname]);

  // ✅ Global delegated click tracker for Phone Call (tel:) & WhatsApp (wa.me / whatsapp.com)
  useEffect(() => {
    if (isHeatmapPreviewMode()) return undefined;

    const handleLeadClick = (e) => {
      const anchor = e.target?.closest?.('a[href]');
      if (!anchor) return;
      const href = String(anchor.getAttribute('href') || '').trim();
      if (!href) return;

      const isTel = /^tel:/i.test(href);
      const isWhatsApp = /wa\.me\/|api\.whatsapp\.com|whatsapp\.com\/send/i.test(href);
      if (!isTel && !isWhatsApp) return;

      const eventName = isTel ? 'phone_call_click' : 'whatsapp_click';
      const now = Date.now();
      const dedupeKey = `${eventName}:${href}`;
      if (dedupeKey === lastLeadEventKey && now - lastLeadEventTs < 800) return;
      lastLeadEventKey = dedupeKey;
      lastLeadEventTs = now;

      const pagePath = window.location.pathname || '/';
      const linkText = String(anchor.textContent || anchor.getAttribute('aria-label') || '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 80);
      const phoneNumber = isTel ? href.replace(/^tel:/i, '').trim() : '';

      const payload = {
        page_path: pagePath,
        link_text: linkText || (isTel ? 'Call' : 'WhatsApp'),
        ...(phoneNumber ? { phone_number: phoneNumber } : {}),
      };

      trackEvent(eventName, payload);

      if (typeof window.clarity === 'function') {
        try {
          window.clarity('event', eventName);
        } catch {
          // non-blocking
        }
      }

      if (Array.isArray(window.dataLayer)) {
        window.dataLayer.push({
          event: eventName,
          ...payload,
        });
      }

      try {
        trackMetaEvent('Contact', {
          content_name: isTel ? 'Phone Call Click' : 'WhatsApp Click',
          content_category: pagePath,
        });
      } catch {
        // non-blocking
      }
    };

    document.addEventListener('click', handleLeadClick, true);
    return () => document.removeEventListener('click', handleLeadClick, true);
  }, []);

  useEffect(() => {
    if (isHeatmapPreviewMode()) return undefined;

    const currentPath = location.pathname + location.search;
    const now = Date.now();

    // Prevent React.StrictMode immediate duplicate fire for the exact same route
    if (currentPath === lastTrackedPath && now - lastTrackedTs < 800) {
      return undefined;
    }
    lastTrackedPath = currentPath;
    lastTrackedTs = now;

    // Small delay so child route's applyPageSEO() updates document.title first
    const timer = window.setTimeout(() => {
      const pageTitle = document.title || 'Al-Afiyah Hospital';
      const pageLocation = window.location.href;

      // ✅ GA4 page_view via Firebase Analytics
      trackEvent('page_view', {
        page_path: currentPath,
        page_title: pageTitle,
        page_location: pageLocation,
      });

      // ✅ Sync with Google Tag Manager dataLayer
      if (Array.isArray(window.dataLayer)) {
        window.dataLayer.push({
          event: 'spa_page_view',
          page_path: currentPath,
          page_title: pageTitle,
          page_location: pageLocation,
        });
      }

      // ✅ Meta Pixel PageView: GTM Tag #5 fires initial PageView on gtm.js;
      // fire SPA PageView only on subsequent route navigations to avoid double-counting!
      if (hasCompletedInitialPageView) {
        trackMetaPageView();
      } else {
        hasCompletedInitialPageView = true;
      }
    }, 250);

    return () => window.clearTimeout(timer);
  }, [location.pathname, location.search]);

  return null;
}
