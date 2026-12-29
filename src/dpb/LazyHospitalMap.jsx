// src/dpb/LazyHospitalMap.jsx
// ==================================================
// 🌍 Deferred Google Earth / Satellite Map Embed
// ==================================================
// ✅ Loads ONLY AFTER page load finishes + user scrolls near footer
// ✅ Zero impact on initial page load / LCP / mobile speed
// ✅ Hidden automatically during PNG/PDF poster export
// ==================================================
import { useEffect, useRef, useState } from 'react';
import { MapPin } from 'lucide-react';

// ✅ Reliable 2D-Raster Google Maps Embed pinned at Al-Afiyah Hospital & Diagnostic Centre Limited
// (Avoids WebGL blank dark-box failure in low-GPU mobile WebViews & Chromium, and hides cluttered bubble with iwloc=)
const HOSPITAL_MAP_EMBED_URL =
  'https://maps.google.com/maps?q=Al+Afiyah+Hospital+%26+Diagnostic+Centre+Limited,+Bakalia+Access+Road,+Chattogram&ll=22.3508119,91.8475064&t=m&z=16&hl=bn&ie=UTF8&iwloc=&output=embed';

export default function LazyHospitalMap({ variant = 'default' }) {
  const containerRef = useRef(null);
  const [pageReady, setPageReady] = useState(false);
  const [inView, setInView] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  // Remount iframe cleanly if viewport width bucket or devicePixelRatio changes (fixes mobile 1/3 DPR corner bug)
  const [viewportKey, setViewportKey] = useState(() => {
    if (typeof window === 'undefined') return '0';
    const dpr = Math.round((window.devicePixelRatio || 1) * 10);
    const bucket = window.innerWidth <= 768 ? 'm' : 'd';
    return `${bucket}-${dpr}`;
  });

  useEffect(() => {
    let timer = null;
    const handleResize = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        const dpr = Math.round((window.devicePixelRatio || 1) * 10);
        const bucket = window.innerWidth <= 768 ? 'm' : 'd';
        const nextKey = `${bucket}-${dpr}`;
        setViewportKey((prev) => (prev === nextKey ? prev : nextKey));
      }, 250);
    };
    window.addEventListener('resize', handleResize, { passive: true });
    return () => {
      window.removeEventListener('resize', handleResize);
      if (timer) clearTimeout(timer);
    };
  }, []);

  // ১. পেজ সম্পূর্ণ লোড হওয়ার পরই ম্যাপ লোডের অনুমতি দিন
  useEffect(() => {
    let idleId = null;
    let timerId = null;

    const markReady = () => {
      if (typeof window.requestIdleCallback === 'function') {
        idleId = window.requestIdleCallback(() => setPageReady(true), { timeout: 1200 });
      } else {
        timerId = setTimeout(() => setPageReady(true), 600);
      }
    };

    if (document.readyState === 'complete') {
      markReady();
    } else {
      window.addEventListener('load', markReady, { once: true });
    }

    return () => {
      window.removeEventListener('load', markReady);
      if (idleId && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
      if (timerId) clearTimeout(timerId);
    };
  }, []);

  // ২. ইউজার ফুটারের কাছাকাছি স্ক্রল করলে তবেই iframe মাউন্ট হবে
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      const t = setTimeout(() => setInView(true), 0);
      return () => clearTimeout(t);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '450px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const shouldRenderMap = pageReady && inView;

  const isFooter = variant === 'footer';

  return (
    <div
      ref={containerRef}
      className={isFooter ? 'af-footer-map-embed no-print' : 'footer-map-embed no-print'}
    >
      {!iframeLoaded && (
        <div
          className={isFooter ? 'af-footer-map-placeholder' : 'footer-map-placeholder'}
          aria-label="ম্যাপ লোড হচ্ছে"
        >
          <MapPin size={20} color="#0D7C73" />
          <span>হসপিটালের ম্যাপ লোড হচ্ছে...</span>
        </div>
      )}

      {shouldRenderMap && (
        <iframe
          key={viewportKey}
          title="আল-আফিয়াহ হসপিটাল লোকেশন ম্যাপ"
          src={HOSPITAL_MAP_EMBED_URL}
          width="100%"
          height="100%"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          onLoad={() => setIframeLoaded(true)}
          style={{
            position: 'relative',
            zIndex: 2,
            width: '100%',
            height: '100%',
            border: 0,
            display: 'block',
          }}
        />
      )}
    </div>
  );
}
