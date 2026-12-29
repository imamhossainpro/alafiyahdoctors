// src/components/HospitalServicesShowcase.jsx
// ==================================================
// 🏥 Apple Pro Dark Obsidian V2 Hero + Service Detail Modal
// ==================================================
// ✅ Sits cleanly right ABOVE the Doctors Panel (Navbar untouched)
// ✅ Eyebrow: "আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রাম"
// ✅ Embeds live SmartSymptomSearch + 3 Specular Dark-Glass Trust Cards
// ✅ Strictly .no-print & data-html2canvas-ignore — NEVER appears in Print / PDF / PNG
// ==================================================
import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  PhoneCall,
  MessageCircle,
  MapPin,
  ArrowRight,
  ChevronRight,
  ShieldCheck,
  Clock,
  FlaskConical,
  CheckCircle2,
  X,
  Stethoscope,
} from 'lucide-react';
import {
  SIGNATURE_HOSPITAL_SERVICES,
  HOSPITAL_MAPS_DIRECTIONS_URL,
  HOSPITAL_WHATSAPP_SERVICE,
} from '../data/hospitalServicesData';

const OBSIDIAN_CARD_META = {
  'emergency-24-7': {
    Icon: Clock,
    title: '২৪/৭ জরুরি বিভাগ',
    subPrefix: 'নারী-পুরুষ পৃথক · ',
    highlight: '০১৮৮৬-৭৭৬৫১৩',
    icoClass: 'obs-ico-red',
  },
  'maternal-women-care': {
    Icon: ShieldCheck,
    title: 'পূর্ণ পর্দায় ডেলিভারি ও OT',
    subPrefix: 'মহিলা চিকিৎসকে নরমাল ও সিজার',
    highlight: '',
    icoClass: 'obs-ico-blue',
  },
  'modern-nicu-unit': {
    Icon: FlaskConical,
    title: 'আধুনিক NICU ও ল্যাব',
    subPrefix: 'হোম স্যাম্পল: ',
    highlight: '০১৮৯৮-৭৯২৩০৫',
    icoClass: 'obs-ico-teal',
  },
};

export function EmergencyQuickStrip({ searchSlot = null }) {
  const [activeService, setActiveService] = useState(null);
  const heroRef = useRef(null);
  const waveCanvasRef = useRef(null);
  const tiltRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!activeService) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setActiveService(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeService]);

  // ✅ Flagship 3D Silk Particle Wave Ocean (60fps, auto-pauses when off-screen/hidden)
  useEffect(() => {
    const canvas = waveCanvasRef.current;
    const heroEl = heroRef.current;
    if (!canvas || !heroEl) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let isVisible = true;
    let tick = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = heroEl.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(300, Math.round(rect.width));
      height = Math.max(260, Math.round(rect.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (t) => {
      ctx.clearRect(0, 0, width, height);
      const isCompact = width < 640;
      const cols = isCompact ? 22 : 38;
      const rows = isCompact ? 10 : 14;
      const tx = tiltRef.current.x;
      const ty = tiltRef.current.y;

      for (let r = 0; r < rows; r++) {
        const depth = r / (rows - 1);
        const perspective = 0.45 + depth * 0.75;
        const baseY = height * (0.44 + depth * 0.56) + ty * 12 * depth;
        for (let c = 0; c < cols; c++) {
          const nx = c / (cols - 1) - 0.5;
          const x = width * 0.5 + nx * width * 1.18 * perspective + tx * 16 * depth;
          const wave =
            Math.sin(c * 0.34 + t + r * 0.45) * (15 * perspective) +
            Math.cos(c * 0.18 - t * 0.8 + r * 0.3) * (9 * perspective);
          const y = baseY + wave;
          const radius = 1.0 + depth * 1.9;
          const alpha = (0.14 + depth * 0.52) * Math.max(0.15, 1 - Math.abs(nx) * 0.78);
          ctx.fillStyle =
            (c + r) % 3 === 0
              ? `rgba(56, 189, 248, ${alpha.toFixed(3)})`
              : `rgba(45, 212, 191, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    resize();

    if (prefersReducedMotion) {
      drawFrame(0.8);
      return undefined;
    }

    const loop = () => {
      if (isVisible && !document.hidden) {
        tick += 0.022;
        drawFrame(tick);
      }
      rafId = window.requestAnimationFrame(loop);
    };

    let ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(resize);
      ro.observe(heroEl);
    } else {
      window.addEventListener('resize', resize);
    }

    let io = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          isVisible = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0.05 }
      );
      io.observe(heroEl);
    }

    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
      else window.removeEventListener('resize', resize);
      if (io) io.disconnect();
    };
  }, []);

  const handleMouseMove = (e) => {
    const el = heroRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
    tiltRef.current.x = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
    tiltRef.current.y = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
  };

  return (
    <div className="no-print obs-hero-root" data-html2canvas-ignore="true">
      <style>{`
        .obs-hero-root {
          width: 100%;
          margin: 0 0 20px !important;
          padding: 0 !important;
          box-sizing: border-box;
          font-family: 'Hind Siliguri', 'Noto Sans Bengali', 'Inter', Arial, sans-serif;
        }
        .obs-hero {
          position: relative;
          overflow: visible;
          background:
            radial-gradient(680px 340px at 50% -10%, rgba(13, 148, 136, 0.30), transparent 72%),
            radial-gradient(420px 260px at 12% 100%, rgba(56, 189, 248, 0.14), transparent 70%),
            linear-gradient(180deg, #061222 0%, #091B33 100%);
          color: #FFFFFF;
          border-radius: 22px;
          padding: 36px 32px 32px;
          box-shadow: 0 22px 52px -22px rgba(7, 20, 38, 0.42);
          border: 1px solid rgba(255, 255, 255, 0.08);
          width: 100%;
          box-sizing: border-box;
        }
        .obs-bg-clip {
          position: absolute;
          inset: 0;
          border-radius: 22px;
          overflow: hidden;
          pointer-events: none;
        }
        .obs-grid-bg {
          position: absolute;
          inset: 0;
          opacity: 0.22;
          background-image: radial-gradient(rgba(148, 163, 184, 0.55) 1px, transparent 1px);
          background-size: 26px 26px;
          mask-image: radial-gradient(ellipse 80% 70% at 50% 35%, #000 40%, transparent 100%);
          -webkit-mask-image: radial-gradient(ellipse 80% 70% at 50% 35%, #000 40%, transparent 100%);
        }
        .obs-spotlight {
          position: absolute;
          inset: 0;
          background: radial-gradient(460px circle at var(--mx, 50%) var(--my, 30%), rgba(94, 234, 212, 0.14), transparent 65%);
        }
        .obs-liquid-aurora {
          position: absolute;
          inset: -28% -18%;
          background:
            radial-gradient(ellipse 52% 40% at 22% 28%, rgba(20, 184, 166, 0.34), transparent 70%),
            radial-gradient(ellipse 48% 44% at 78% 24%, rgba(56, 189, 248, 0.28), transparent 70%),
            radial-gradient(ellipse 58% 36% at 50% 82%, rgba(16, 185, 129, 0.22), transparent 70%);
          filter: blur(40px);
          opacity: 0.72;
          animation: obsAuroraMorph 13s ease-in-out infinite alternate;
          will-change: transform;
        }
        @keyframes obsAuroraMorph {
          0% { transform: translate(-3%, -2%) scale(1) rotate(0deg); }
          50% { transform: translate(3%, 3%) scale(1.09) rotate(3deg); }
          100% { transform: translate(-2%, 2%) scale(1.04) rotate(-3deg); }
        }
        .obs-particle-wave {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: block;
          opacity: 0.86;
        }
        .obs-arch-frame {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
        }
        .obs-gold-sweep {
          position: absolute;
          inset: -40%;
          background: linear-gradient(112deg, transparent 41%, rgba(251, 191, 36, 0.08) 49%, rgba(45, 212, 191, 0.11) 53%, transparent 61%);
          animation: obsGoldSweep 9s ease-in-out infinite;
          pointer-events: none;
        }
        @keyframes obsGoldSweep {
          0% { transform: translateX(-45%); }
          100% { transform: translateX(45%); }
        }
        @media (prefers-reduced-motion: reduce) {
          .obs-liquid-aurora, .obs-gold-sweep { animation: none; }
        }
        .obs-inner {
          position: relative;
          z-index: 2;
          width: 100%;
          max-width: 920px;
          margin: 0 auto !important;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center !important;
        }
        .obs-eyebrow {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 6px 16px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(94, 234, 212, 0.28);
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14);
          color: #5EEAD4;
          font-size: 13px;
          font-weight: 700;
          margin: 0 auto 14px !important;
          line-height: 1.35;
        }
        .obs-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #34D399;
          flex-shrink: 0;
          box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.75);
          animation: obsDotPulse 2s infinite;
        }
        @keyframes obsDotPulse {
          0% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.75); }
          70% { box-shadow: 0 0 0 9px rgba(52, 211, 153, 0); }
          100% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0); }
        }
        .obs-title {
          font-family: 'Hind Siliguri', 'Noto Sans Bengali', sans-serif;
          font-size: clamp(24px, 3.5vw, 40px);
          font-weight: 700;
          line-height: 1.26;
          color: #FFFFFF;
          max-width: 740px;
          width: 100%;
          margin: 0 auto 10px !important;
          text-align: center !important;
          letter-spacing: 0;
          text-wrap: balance;
        }
        .obs-title-accent {
          background: linear-gradient(90deg, #5EEAD4 0%, #38BDF8 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .obs-sub {
          font-size: clamp(13.5px, 1.45vw, 15px);
          color: rgba(226, 232, 240, 0.82);
          max-width: 680px;
          width: 100%;
          margin: 0 auto 22px !important;
          text-align: center !important;
          line-height: 1.62;
        }
        .obs-search-slot {
          position: relative;
          z-index: 15;
          width: 100%;
          max-width: 920px;
          margin: 0 auto !important;
        }
        .obs-cards {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 12px;
          width: 100%;
          margin: 24px 0 0 !important;
          text-align: left;
        }
        .obs-card {
          position: relative;
          overflow: hidden;
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 15px 16px;
          border-radius: 18px;
          background: rgba(10, 28, 48, 0.56);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid rgba(148, 163, 184, 0.22);
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16);
          color: #FFFFFF;
          text-align: left;
          cursor: pointer;
          font-family: inherit;
          width: 100%;
          box-sizing: border-box;
          transition: background 0.25s ease, border-color 0.25s ease, transform 0.25s ease, box-shadow 0.25s ease;
        }
        .obs-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 72%;
          height: 1.5px;
          background: linear-gradient(90deg, transparent, #2dd4bf, #38bdf8, transparent);
          transition: left 0.55s ease;
          pointer-events: none;
        }
        .obs-card:hover {
          background: rgba(15, 39, 64, 0.72);
          border-color: rgba(45, 212, 191, 0.55);
          box-shadow: 0 14px 30px -10px rgba(45, 212, 191, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.22);
          transform: translateY(-3px);
        }
        .obs-card:hover::before {
          left: 125%;
        }
        .obs-card:hover .obs-ico-box {
          transform: scale(1.08) rotate(-3deg);
        }
        .obs-card:hover .obs-arrow {
          transform: translateX(4px);
          color: #5eead4;
        }
          border-color: rgba(94, 234, 212, 0.48);
          transform: translateY(-2px);
        }
        .obs-ico-box {
          width: 42px;
          height: 42px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .obs-ico-red {
          background: rgba(239, 68, 68, 0.16);
          color: #FCA5A5;
          border: 1px solid rgba(239, 68, 68, 0.32);
        }
        .obs-ico-blue {
          background: rgba(56, 189, 248, 0.16);
          color: #7DD3FC;
          border: 1px solid rgba(56, 189, 248, 0.32);
        }
        .obs-ico-teal {
          background: rgba(94, 234, 212, 0.15);
          color: #5EEAD4;
          border: 1px solid rgba(94, 234, 212, 0.32);
        }
        .obs-card-body {
          flex: 1;
          min-width: 0;
        }
        .obs-card-title {
          font-size: 14.5px;
          font-weight: 700;
          color: #FFFFFF;
          line-height: 1.3;
        }
        .obs-card-sub {
          font-size: 12.5px;
          color: rgba(203, 213, 225, 0.86);
          margin-top: 2px;
          line-height: 1.4;
        }
        .obs-card-phone {
          color: #5EEAD4;
          font-weight: 700;
        }
        .obs-arrow {
          color: rgba(148, 163, 184, 0.72);
          flex-shrink: 0;
          transition: transform 0.18s ease, color 0.18s ease;
        }
        .obs-card:hover .obs-arrow {
          transform: translateX(3px);
          color: #5EEAD4;
        }

        /* Service Detail Popup Modal */
        .hss-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          background: rgba(15, 23, 42, 0.56);
          backdrop-filter: blur(5px);
          -webkit-backdrop-filter: blur(5px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
        }
        .hss-modal-card {
          width: 100%;
          max-width: 520px;
          max-height: 90vh;
          overflow-y: auto;
          background: #ffffff;
          border-radius: 20px;
          box-shadow: 0 28px 64px -16px rgba(15, 23, 42, 0.42);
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
          padding: 18px 22px 20px;
        }
        .hss-modal-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
          margin-bottom: 16px;
        }

        @media (max-width: 820px) {
          .obs-hero-root {
            padding: 0 !important;
            margin-bottom: 14px !important;
          }
          .obs-hero {
            padding: 24px 16px 20px;
            border-radius: 18px;
          }
          .obs-bg-clip {
            border-radius: 18px;
          }
          .obs-cards {
            grid-template-columns: 1fr;
            gap: 9px;
            margin-top: 18px !important;
          }
          .obs-card {
            padding: 13px 14px;
          }
          .obs-eyebrow {
            font-size: 12px;
            padding: 5px 12px;
          }
        }
        @media (max-width: 520px) {
          .hss-modal-grid { grid-template-columns: 1fr; }
          .hss-modal-head { padding: 16px 16px 14px; }
          .hss-modal-body { padding: 14px 16px 16px; }
        }
      `}</style>

      <section className="obs-hero" ref={heroRef} onMouseMove={handleMouseMove}>
        <div className="obs-bg-clip" aria-hidden="true">
          <div className="obs-liquid-aurora" />
          <div className="obs-gold-sweep" />
          <canvas ref={waveCanvasRef} className="obs-particle-wave" />
          <svg className="obs-arch-frame" viewBox="0 0 1080 420" preserveAspectRatio="none">
            <defs>
              <linearGradient id="obsArchGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.52" />
                <stop offset="50%" stopColor="#fbbf24" stopOpacity="0.46" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.52" />
              </linearGradient>
            </defs>
            <path
              d="M18,404 L18,116 Q18,18 134,18 L430,18 Q540,3 650,18 L946,18 Q1062,18 1062,116 L1062,404"
              fill="none"
              stroke="url(#obsArchGrad)"
              strokeWidth="1.35"
              opacity="0.62"
            />
            <path
              d="M30,396 L30,122 Q30,30 142,30 L436,30 Q540,16 644,30 L938,30 Q1050,30 1050,122 L1050,396"
              fill="none"
              stroke="rgba(94, 234, 212, 0.22)"
              strokeWidth="1"
              strokeDasharray="6 6"
            />
            <g stroke="rgba(251, 191, 36, 0.42)" fill="none" strokeWidth="1">
              <polygon points="84,74 92,92 110,100 92,108 84,126 76,108 58,100 76,92" />
              <polygon points="996,74 1004,92 1022,100 1004,108 996,126 988,108 970,100 988,92" />
            </g>
          </svg>
          <div className="obs-spotlight" />
        </div>

        <div className="obs-inner">
          <div className="obs-eyebrow">
            <span className="obs-dot" aria-hidden="true" />
            <span>আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রাম</span>
          </div>

          <h2 className="obs-title">
            বিশেষজ্ঞ ডাক্তারের চেম্বার{' '}
            <span className="obs-title-accent">সিরিয়াল নিন সহজেই</span>
          </h2>

          <p className="obs-sub">
            নির্ভুল{' '}
            <strong style={{ color: '#5EEAD4', fontWeight: 700 }}>
              প্যাথলজি, ডিজিটাল এক্স-রে, ইসিজি (ECG), ইকোকার্ডিওগ্রাফি ও আল্ট্রাসনোগ্রাফিসহ
            </strong>{' '}
            সকল ডায়াগনস্টিক সেবা।
          </p>

          {searchSlot && <div className="obs-search-slot">{searchSlot}</div>}

          <div className="obs-cards">
            {SIGNATURE_HOSPITAL_SERVICES.map((svc) => {
              const meta = OBSIDIAN_CARD_META[svc.id] || OBSIDIAN_CARD_META['emergency-24-7'];
              const Icon = meta.Icon;
              return (
                <button
                  key={svc.id}
                  type="button"
                  className="obs-card"
                  onClick={() => setActiveService(svc)}
                >
                  <div className={`obs-ico-box ${meta.icoClass}`} aria-hidden="true">
                    <Icon size={20} />
                  </div>
                  <div className="obs-card-body">
                    <div className="obs-card-title">{meta.title}</div>
                    <div className="obs-card-sub">
                      {meta.subPrefix}
                      {meta.highlight && <span className="obs-card-phone">{meta.highlight}</span>}
                    </div>
                  </div>
                  <ChevronRight size={17} className="obs-arrow" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Quick Detail Popup Modal (Direct Call / WhatsApp / Map) */}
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
