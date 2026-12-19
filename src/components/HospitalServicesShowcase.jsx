// src/components/HospitalServicesShowcase.jsx
// ==================================================
// 🏥 Option 1: Slim 3-Card Highlight Strip (Desktop 3-Col · Mobile 3s Auto-Slider with Dots)
// ==================================================
// ✅ Sits cleanly right ABOVE the Doctors Panel
// ✅ Mobile: Smooth 3-second auto-sliding carousel + touch swipe + clickable dot indicators
// ✅ Strictly .no-print & data-html2canvas-ignore — NEVER appears in Print / PDF / PNG
// ✅ ZERO online booking forms — Direct Call (01886-776513 / 01898-792305), WhatsApp & Map
// ==================================================
import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  PhoneCall,
  MessageCircle,
  MapPin,
  ArrowRight,
  ShieldCheck,
  Baby,
  Siren,
  CheckCircle2,
  X,
  Stethoscope,
} from 'lucide-react';
import {
  SIGNATURE_HOSPITAL_SERVICES,
  SURGERY_DEPARTMENTS,
  HOSPITAL_MAPS_DIRECTIONS_URL,
  HOSPITAL_WHATSAPP_SERVICE,
} from '../data/hospitalServicesData';

const CARD_META = {
  'emergency-24-7': {
    Icon: Siren,
    eyebrow: 'খোলা আছে · ২৪ ঘণ্টা',
    subtitle: 'নারী-পুরুষ পৃথক · কল: ০১৮৮৬-৭৭৬৫১৩',
    accentBorder: '#DC2626',
    iconBg: 'linear-gradient(135deg, #b91c1c 0%, #dc2626 100%)',
    eyebrowColor: '#DC2626',
    dotColor: '#DC2626',
    pulse: true,
  },
  'maternal-women-care': {
    Icon: ShieldCheck,
    eyebrow: 'সম্পূর্ণ পর্দার সাথে',
    subtitle: 'নরমাল ও সিজারিয়ান ডেলিভারি',
    accentBorder: '#B8256E',
    iconBg: 'linear-gradient(135deg, #9d174d 0%, #B8256E 100%)',
    eyebrowColor: '#B8256E',
    dotColor: '#B8256E',
    pulse: false,
  },
  'modern-nicu-unit': {
    Icon: Baby,
    eyebrow: 'নবজাতকের নিবিড় পরিচর্যা',
    subtitle: 'ইনকিউবেটর ও ৩৬০° ফটোথেরাপি',
    accentBorder: '#0D7C73',
    iconBg: 'linear-gradient(135deg, #0A635C 0%, #0D7C73 100%)',
    eyebrowColor: '#0D7C73',
    dotColor: '#0D7C73',
    pulse: false,
  },
};

const TOTAL_SLIDES = SIGNATURE_HOSPITAL_SERVICES.length;

export function EmergencyQuickStrip() {
  const [activeService, setActiveService] = useState(null);
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const trackRef = useRef(null);
  const scrollTimerRef = useRef(null);

  const scrollToSlide = useCallback((idx) => {
    const el = trackRef.current;
    if (!el) return;
    const width = el.clientWidth;
    if (width <= 0) return;
    el.scrollTo({ left: idx * width, behavior: 'smooth' });
  }, []);

  // Auto-advance every 3 seconds on mobile viewports (paused during touch or open modal)
  useEffect(() => {
    if (paused || activeService) return undefined;
    const id = window.setInterval(() => {
      if (window.innerWidth > 768) return;
      setSlideIdx((prev) => {
        const next = (prev + 1) % TOTAL_SLIDES;
        scrollToSlide(next);
        return next;
      });
    }, 3000);
    return () => window.clearInterval(id);
  }, [paused, activeService, scrollToSlide]);

  // Keep active dot synced when user manually swipes
  const handleTrackScroll = () => {
    const el = trackRef.current;
    if (!el || window.innerWidth > 768) return;
    if (scrollTimerRef.current) window.clearTimeout(scrollTimerRef.current);
    scrollTimerRef.current = window.setTimeout(() => {
      const width = el.clientWidth || 1;
      const idx = Math.round(el.scrollLeft / width);
      if (idx >= 0 && idx < TOTAL_SLIDES) {
        setSlideIdx(idx);
      }
    }, 60);
  };

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current) window.clearTimeout(scrollTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!activeService) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setActiveService(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeService]);

  const handleDotClick = (idx) => {
    setSlideIdx(idx);
    scrollToSlide(idx);
  };

  return (
    <div className="no-print hss-strip-root" data-html2canvas-ignore="true">
      <style>{`
        .hss-strip-root {
          max-width: 1040px;
          margin: 14px auto 0;
          padding: 0 20px;
          width: 100%;
          box-sizing: border-box;
          font-family: 'Hind Siliguri', 'Noto Sans Bengali', 'Inter', Arial, sans-serif;
        }
        .hss-strip-meta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 10px;
        }
        .hss-strip-label {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          font-size: 13px;
          font-weight: 700;
          color: #475569;
        }
        .hss-strip-all-link {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 13px;
          font-weight: 700;
          color: #0D7C73;
          text-decoration: none;
        }
        .hss-strip-all-link:hover {
          text-decoration: underline;
        }
        .hss-pulse {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #dc2626;
          box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.55);
          animation: hssPulseDot 1.8s infinite;
          flex-shrink: 0;
        }
        @keyframes hssPulseDot {
          0% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.55); }
          70% { box-shadow: 0 0 0 7px rgba(220, 38, 38, 0); }
          100% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0); }
        }
        .hss-cards-track {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 14px;
        }
        .hss-cards-track::-webkit-scrollbar { display: none; }
        .hss-slide-item {
          min-width: 0;
        }
        .hss-mini-card {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 20px;
          border-radius: 16px;
          background: rgba(255, 255, 255, 0.82);
          backdrop-filter: blur(18px) saturate(180%);
          -webkit-backdrop-filter: blur(18px) saturate(180%);
          border: 1px solid rgba(255, 255, 255, 0.92);
          border-left-width: 4px;
          border-left-style: solid;
          text-align: left;
          cursor: pointer;
          font-family: inherit;
          width: 100%;
          box-sizing: border-box;
          box-shadow: 0 8px 24px -6px rgba(15, 23, 42, 0.07), inset 0 1px 0 rgba(255, 255, 255, 0.95);
          transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease, background 0.18s ease;
        }
        .hss-mini-card:hover {
          transform: translateY(-2px);
          background: rgba(255, 255, 255, 0.96);
          box-shadow: 0 14px 30px -8px rgba(15, 23, 42, 0.12), inset 0 1px 0 #ffffff;
          border-color: rgba(203, 213, 225, 0.9);
        }
        .hss-mini-icon {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 4px 12px -3px rgba(15, 23, 42, 0.22);
        }
        .hss-mini-text {
          flex: 1;
          min-width: 0;
        }
        .hss-mini-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 11.5px;
          font-weight: 700;
          line-height: 1.25;
        }
        .hss-mini-title {
          font-size: 15px;
          font-weight: 700;
          color: #0f172a;
          line-height: 1.3;
          margin-top: 3px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .hss-mini-sub {
          font-size: 12.5px;
          font-weight: 500;
          color: #64748b;
          margin-top: 2px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .hss-mini-arrow {
          flex-shrink: 0;
          transition: transform 0.16s ease;
        }
        .hss-mini-card:hover .hss-mini-arrow {
          transform: translateX(3px);
        }

        /* Mobile Slider Dots */
        .hss-dots {
          display: none;
          align-items: center;
          justify-content: center;
          gap: 7px;
          margin-top: 8px;
        }
        .hss-dot {
          width: 8px;
          height: 8px;
          border-radius: 999px;
          border: none;
          padding: 0;
          background: #cbd5e1;
          cursor: pointer;
          transition: width 0.25s ease, background 0.25s ease;
        }
        .hss-dot.is-active {
          width: 24px;
        }

        /* Quick Detail Modal (Apple Frosted Glass) */
        .hss-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 1200;
          background: rgba(15, 23, 42, 0.52);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 14px;
        }
        .hss-modal-card {
          background: rgba(255, 255, 255, 0.94);
          backdrop-filter: blur(22px) saturate(185%);
          -webkit-backdrop-filter: blur(22px) saturate(185%);
          border: 1px solid rgba(255, 255, 255, 0.88);
          width: 100%;
          max-width: 540px;
          max-height: 88vh;
          border-radius: 22px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          box-shadow: 0 26px 64px rgba(15, 23, 42, 0.32), inset 0 1px 0 #ffffff;
          font-family: 'Hind Siliguri', 'Noto Sans Bengali', Arial, sans-serif;
        }
        .hss-modal-head {
          padding: 20px 22px 18px;
          color: #ffffff;
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
        }
        .hss-modal-body {
          padding: 18px 20px 20px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .hss-modal-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
        }
        /* Compact Apple Glassmorphism Surgery & OT Strip */
        .hss-surgery-glass {
          margin-top: 12px;
          padding: 12px 16px;
          border-radius: 16px;
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.9) 0%, rgba(244, 250, 250, 0.82) 100%);
          backdrop-filter: blur(18px) saturate(185%);
          -webkit-backdrop-filter: blur(18px) saturate(185%);
          border: 1px solid rgba(13, 124, 115, 0.2);
          box-shadow: 0 8px 24px -10px rgba(15, 23, 42, 0.08), inset 0 1px 0 #ffffff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
        }
        .hss-surgery-head {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 13.5px;
          font-weight: 800;
          color: #12366A;
          white-space: nowrap;
        }
        .hss-surgery-badge {
          display: inline-flex;
          align-items: center;
          padding: 3px 9px;
          border-radius: 999px;
          background: #ECFDF8;
          border: 1px solid #B8ECE0;
          color: #0D7C73;
          font-size: 11.5px;
          font-weight: 700;
        }
        .hss-surgery-pills {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 7px;
          flex: 1;
          min-width: 220px;
        }
        .hss-surgery-pill {
          display: inline-flex;
          align-items: center;
          padding: 5px 11px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.94);
          border: 1px solid #DBE7EC;
          color: #1E293B;
          font-size: 12.5px;
          font-weight: 700;
          text-decoration: none;
          transition: all 0.16s ease;
        }
        .hss-surgery-pill:hover {
          background: #0D7C73;
          border-color: #0D7C73;
          color: #FFFFFF;
          transform: translateY(-1px);
        }
        .hss-surgery-cta {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 7px 14px;
          border-radius: 999px;
          background: linear-gradient(135deg, #0D7C73 0%, #0F968C 100%);
          color: #FFFFFF;
          font-size: 12.5px;
          font-weight: 700;
          text-decoration: none;
          white-space: nowrap;
          box-shadow: 0 6px 14px -5px rgba(13, 124, 115, 0.45);
          transition: transform 0.15s ease;
        }
        .hss-surgery-cta:hover {
          transform: translateY(-1px);
        }
        @media (max-width: 768px) {
          .hss-strip-root { padding: 0 10px; margin-top: 8px; }
          .hss-strip-meta { margin-bottom: 6px; }
          .hss-cards-track {
            display: flex;
            flex-wrap: nowrap;
            gap: 0;
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none;
            scroll-snap-type: x mandatory;
          }
          .hss-slide-item {
            flex: 0 0 100%;
            width: 100%;
            scroll-snap-align: center;
            scroll-snap-stop: always;
            box-sizing: border-box;
            padding: 0 1px;
          }
          .hss-mini-card {
            padding: 16px;
          }
          .hss-dots {
            display: flex;
          }
          .hss-surgery-glass {
            flex-direction: column;
            align-items: stretch;
            padding: 13px 14px;
            gap: 10px;
          }
          .hss-surgery-head {
            width: 100%;
            font-size: 13.5px;
            white-space: normal;
          }
          .hss-surgery-pills {
            flex: none;
            flex-wrap: nowrap;
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none;
            min-width: 0;
            width: 100%;
            padding: 2px 0;
          }
          .hss-surgery-pills::-webkit-scrollbar {
            display: none;
          }
          .hss-surgery-pill {
            flex-shrink: 0;
            white-space: nowrap;
            font-size: 12.5px;
            padding: 6px 12px;
          }
          .hss-surgery-cta {
            width: 100%;
            justify-content: center;
            padding: 9px 14px;
            font-size: 13.5px;
          }
        }
        @media (max-width: 520px) {
          .hss-modal-grid { grid-template-columns: 1fr; }
          .hss-modal-head { padding: 16px 16px 14px; }
          .hss-modal-body { padding: 14px 16px 16px; }
        }
      `}</style>

      <div className="hss-strip-meta">
        <span className="hss-strip-label">
          <span className="hss-pulse" aria-hidden="true" />
          আমাদের বিশেষায়িত ২৪/৭ হাসপাতাল সেবা
        </span>
        <Link to="/services" className="hss-strip-all-link">
          সব বিস্তারিত <ArrowRight size={13} />
        </Link>
      </div>

      <div
        ref={trackRef}
        className="hss-cards-track"
        onScroll={handleTrackScroll}
        onTouchStart={() => setPaused(true)}
        onTouchEnd={() => setPaused(false)}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {SIGNATURE_HOSPITAL_SERVICES.map((svc) => {
          const meta = CARD_META[svc.id] || CARD_META['emergency-24-7'];
          const Icon = meta.Icon;
          return (
            <div key={svc.id} className="hss-slide-item">
              <button
                type="button"
                className="hss-mini-card"
                onClick={() => setActiveService(svc)}
                style={{ borderLeftColor: meta.accentBorder }}
              >
                <div className="hss-mini-icon" style={{ background: meta.iconBg }}>
                  <Icon size={20} />
                </div>
                <div className="hss-mini-text">
                  <div className="hss-mini-eyebrow" style={{ color: meta.eyebrowColor }}>
                    {meta.pulse && <span className="hss-pulse" style={{ width: 6, height: 6 }} />}
                    <span>{meta.eyebrow}</span>
                  </div>
                  <div className="hss-mini-title">{svc.shortTitle}</div>
                  <div className="hss-mini-sub">{meta.subtitle}</div>
                </div>
                <ArrowRight size={16} color={meta.eyebrowColor} className="hss-mini-arrow" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Mobile Auto-Slider Dot Indicators */}
      <div className="hss-dots" role="tablist" aria-label="সেবা স্লাইডার">
        {SIGNATURE_HOSPITAL_SERVICES.map((svc, idx) => {
          const meta = CARD_META[svc.id] || CARD_META['emergency-24-7'];
          const active = idx === slideIdx;
          return (
            <button
              key={svc.id}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={svc.shortTitle}
              onClick={() => handleDotClick(idx)}
              className={`hss-dot ${active ? 'is-active' : ''}`}
              style={active ? { background: meta.dotColor } : undefined}
            />
          );
        })}
      </div>

      {/* Compact Apple Glassmorphism Surgery / OT & Additional Services Highlight Ribbon */}
      <div className="hss-surgery-glass" aria-label="অপারেশন ও বিশেষায়িত হাসপাতাল সেবা">
        <div className="hss-surgery-head">
          <span className="hss-surgery-badge">আধুনিক OT</span>
          <span>আমাদের অপারেশন ও বিশেষায়িত সেবা:</span>
        </div>
        <div className="hss-surgery-pills">
          {SURGERY_DEPARTMENTS.map((op) => (
            <Link key={op.id} to={`/surgery#${op.id}`} className="hss-surgery-pill">
              {op.id === 'cesarean-normal-delivery' ? 'নরমাল ও সিজার ডেলিভারি' : op.titleBn}
            </Link>
          ))}
          <Link to="/physiotherapy-hijama" className="hss-surgery-pill">
            ফিজিওথেরাপি ও হিজামা
          </Link>
          <Link to="/services" className="hss-surgery-pill">
            ২৪/৭ ফার্মেসি
          </Link>
        </div>
        <Link to="/surgery" className="hss-surgery-cta">
          সব অপারেশন দেখুন <ArrowRight size={13} />
        </Link>
      </div>

      {/* Quick Detail Popup Modal (No Online Booking Form — Direct Call / WhatsApp / Map) */}
      {activeService && (
        <div
          className="hss-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={activeService.title}
          onClick={() => setActiveService(null)}
        >
          <div className="hss-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="hss-modal-head" style={{ background: activeService.gradient }}>
              <div style={{ minWidth: 0 }}>
                <span
                  style={{
                    display: 'inline-block',
                    fontSize: 11.5,
                    fontWeight: 700,
                    padding: '3px 10px',
                    borderRadius: 999,
                    background: 'rgba(255,255,255,0.2)',
                    marginBottom: 8,
                  }}
                >
                  {activeService.badge}
                </span>
                <h3 style={{ margin: 0, fontSize: 18.5, fontWeight: 800, color: '#ffffff', lineHeight: 1.3 }}>
                  {activeService.title}
                </h3>
                <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'rgba(255,255,255,0.9)', lineHeight: 1.5 }}>
                  {activeService.tagline}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveService(null)}
                aria-label="বন্ধ করুন"
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  border: 'none',
                  background: 'rgba(255,255,255,0.2)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                <X size={18} />
              </button>
            </div>

            <div className="hss-modal-body">
              <div className="hss-modal-grid">
                {activeService.features.map((feat) => (
                  <div
                    key={feat}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 7,
                      padding: '9px 11px',
                      borderRadius: 11,
                      background: activeService.softBg,
                      border: `1px solid ${activeService.border}`,
                      fontSize: 13,
                      fontWeight: 600,
                      color: '#0f172a',
                      lineHeight: 1.45,
                    }}
                  >
                    <CheckCircle2
                      size={15}
                      color={activeService.accent}
                      style={{ flexShrink: 0, marginTop: 2 }}
                    />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>

              <div
                style={{
                  paddingTop: 12,
                  borderTop: '1px solid #e2e8f0',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <a
                    href="tel:01886776513"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      padding: '11px 12px',
                      borderRadius: 11,
                      background: activeService.accent,
                      color: '#ffffff',
                      fontSize: 13.5,
                      fontWeight: 700,
                      textDecoration: 'none',
                    }}
                  >
                    <PhoneCall size={14} /> ০১৮৮৬-৭৭৬৫১৩
                  </a>
                  <a
                    href="tel:01898792305"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      padding: '11px 12px',
                      borderRadius: 11,
                      background: '#f8fafc',
                      border: '1.5px solid #cbd5e1',
                      color: '#0f172a',
                      fontSize: 13.5,
                      fontWeight: 700,
                      textDecoration: 'none',
                    }}
                  >
                    <PhoneCall size={14} color={activeService.accent} /> ০১৮৯৮-৭৯২৩০৫
                  </a>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <a
                    href={`https://wa.me/${HOSPITAL_WHATSAPP_SERVICE}?text=${encodeURIComponent(
                      activeService.whatsappText
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      padding: '10px 10px',
                      borderRadius: 11,
                      background: '#f0fdf4',
                      border: '1px solid #bbf7d0',
                      color: '#15803d',
                      fontSize: 13,
                      fontWeight: 700,
                      textDecoration: 'none',
                    }}
                  >
                    <MessageCircle size={14} /> WhatsApp তথ্য
                  </a>
                  <a
                    href={HOSPITAL_MAPS_DIRECTIONS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      padding: '10px 10px',
                      borderRadius: 11,
                      background: '#eef5fc',
                      border: '1px solid #c8def5',
                      color: '#1c5fa8',
                      fontSize: 13,
                      fontWeight: 700,
                      textDecoration: 'none',
                    }}
                  >
                    <MapPin size={14} /> গুগল ম্যাপ রুট
                  </a>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, paddingTop: 4, flexWrap: 'wrap' }}>
                  <Link
                    to={activeService.relatedDoctorLink}
                    onClick={() => setActiveService(null)}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12.5, fontWeight: 700, color: '#475569', textDecoration: 'none' }}
                  >
                    <Stethoscope size={14} color="#1c5fa8" /> {activeService.relatedDoctorLabel}
                  </Link>
                  <Link
                    to={`/services#${activeService.id}`}
                    onClick={() => setActiveService(null)}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12.5, fontWeight: 700, color: '#0d9488', textDecoration: 'none' }}
                  >
                    সম্পূর্ণ পেজ দেখুন <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EmergencyQuickStrip;
