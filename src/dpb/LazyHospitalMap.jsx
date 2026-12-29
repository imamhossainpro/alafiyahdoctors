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

// ✅ Clean Light-Mode Standard Road Map View at Al-Afiyah Hospital verified coordinates
const HOSPITAL_MAP_EMBED_URL =
  'https://maps.google.com/maps?q=22.3508119,91.8475064+(Al-Afiyah+Hospital)&t=m&z=16&ie=UTF8&iwloc=B&output=embed';

export default function LazyHospitalMap({ variant = 'default' }) {
  const containerRef = useRef(null);
  const [pageReady, setPageReady] = useState(false);
  const [inView, setInView] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);

  // ১. পেজ সম্পূর্ণ লোড হওয়ার পরই ম্যাপ লোডের অনুমতি দিন
  useEffect(() => {
    let idleId = null;
    let timerId = null;

    const markReady = () => {
      if (typeof window.requestIdleCallback === 'function') {
        idleId = window.requestIdleCallback(() => setPageReady(true), { timeout: 1500 });
      } else {
        timerId = setTimeout(() => setPageReady(true), 800);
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
      { rootMargin: '500px 0px' }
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
          <span className="af-map-pin-badge" aria-hidden="true">
            <MapPin size={20} color="#ffffff" />
          </span>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontWeight: 700, color: '#0F2942', fontSize: 13.5 }}>
              আল-আফিয়াহ হসপিটাল • বাকলিয়া এক্সেস রোড
            </div>
            <div style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>
              গুগল ম্যাপ লোড হচ্ছে...
            </div>
          </div>
        </div>
      )}

      {shouldRenderMap && (
        <iframe
          title="আল-আফিয়াহ হসপিটাল লোকেশন ম্যাপ"
          src={HOSPITAL_MAP_EMBED_URL}
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
          onLoad={() => setIframeLoaded(true)}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            minHeight: '100%',
            border: 0,
            display: 'block',
            opacity: iframeLoaded ? 1 : 0,
            transition: 'opacity 0.25s ease',
          }}
        />
      )}
    </div>
  );
}
