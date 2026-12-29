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

// ✅ Modern Official Google Maps Embed endpoint (eliminates legacy output=embed 1/3 DPR mobile scaling bug)
// Exact verified coordinates: 22.3508119°N, 91.8475064°E (Al-Afiyah Hospital, Bakalia Access Road, Chattogram)
const HOSPITAL_MAP_EMBED_URL =
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1845.087!2d91.8475064!3d22.3508119!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMjLCsDIxJzAyLjkiTiA5McKwNTAnNTEuMCJF!5e0!3m2!1sbn!2sbd!4v1735460000000!5m2!1sbn!2sbd';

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
            border: 0,
            display: 'block',
            zIndex: 2,
          }}
        />
      )}
    </div>
  );
}
