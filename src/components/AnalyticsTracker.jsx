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
import { trackMetaPageView } from '../utils/metaPixel';

let lastTrackedPath = '';
let lastTrackedTs = 0;

export default function AnalyticsTracker() {
  const location = useLocation();

  useEffect(() => {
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

      // ✅ Meta Pixel PageView
      trackMetaPageView();
    }, 250);

    return () => window.clearTimeout(timer);
  }, [location.pathname, location.search]);

  return null;
}
