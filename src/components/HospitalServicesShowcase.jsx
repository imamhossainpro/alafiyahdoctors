// src/components/HospitalServicesShowcase.jsx
// ==================================================
// 🏥 Option 1: Slim 3-Card Quick Highlight Strip + Click-to-Open Detail Modal
// ==================================================
// ✅ Sits cleanly right ABOVE the Doctors Panel (~72px desktop · horizontal swipe on mobile)
// ✅ Strictly .no-print & data-html2canvas-ignore — NEVER appears in Print / PDF / PNG
// ✅ ZERO online booking forms — Direct Call (01886-776513 / 01898-792305), WhatsApp & Map
// ==================================================
import { useState, useEffect } from 'react';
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
  HOSPITAL_MAPS_DIRECTIONS_URL,
  HOSPITAL_WHATSAPP_SERVICE,
} from '../data/hospitalServicesData';

const CARD_META = {
  'emergency-24-7': {
    Icon: Siren,
    eyebrow: 'খোলা আছে · ২৪ ঘণ্টা',
    subtitle: 'নারী-পুরুষ পৃথক · ০১৮৮৬-৭৭৬৫১৩',
    bg: 'linear-gradient(135deg, #fef2f2 0%, #ffffff 65%)',
    border: '#fecaca',
    iconBg: 'linear-gradient(135deg, #991b1b 0%, #dc2626 100%)',
    eyebrowColor: '#b91c1c',
    pulse: true,
  },
  'maternal-women-care': {
    Icon: ShieldCheck,
    eyebrow: 'সম্পূর্ণ পর্দার সাথে',
    subtitle: 'নরমাল ও সিজারিয়ান ডেলিভারি',
    bg: 'linear-gradient(135deg, #fdf2f8 0%, #ffffff 65%)',
    border: '#fbcfe8',
    iconBg: 'linear-gradient(135deg, #6b21a8 0%, #9d174d 100%)',
    eyebrowColor: '#9d174d',
    pulse: false,
  },
  'modern-nicu-unit': {
    Icon: Baby,
    eyebrow: 'নবজাতকের নিবিড় পরিচর্যা',
    subtitle: 'ইনকিউবেটর ও ৩৬০° ফটোথেরাপি',
    bg: 'linear-gradient(135deg, #ecfdf8 0%, #ffffff 65%)',
    border: '#b8ece0',
    iconBg: 'linear-gradient(135deg, #1c5fa8 0%, #0d9488 100%)',
    eyebrowColor: '#0f766e',
    pulse: false,
  },
};

export function EmergencyQuickStrip() {
  const [activeService, setActiveService] = useState(null);

  useEffect(() => {
    if (!activeService) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setActiveService(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeService]);

  return (
    <div className="no-print hss-strip-root" data-html2canvas-ignore="true">
      <style>{`
        .hss-strip-root {
          max-width: 1000px;
          margin: 12px auto 0;
          padding: 0 20px;
          box-sizing: border-box;
          font-family: 'Hind Siliguri', 'Noto Sans Bengali', Arial, sans-serif;
        }
        .hss-strip-meta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 8px;
        }
        .hss-strip-label {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          font-size: 12.5px;
          font-weight: 800;
          color: #475569;
        }
        .hss-strip-swipe-hint {
          display: none;
          font-size: 11.5px;
          font-weight: 700;
          color: #0f766e;
        }
        .hss-strip-all-link {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 12.5px;
          font-weight: 700;
          color: #1c5fa8;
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
          gap: 10px;
        }
        .hss-cards-track::-webkit-scrollbar { display: none; }
        .hss-mini-card {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 11px 12px;
          border-radius: 15px;
          border: 1.5px solid #e2e8f0;
          text-align: left;
          cursor: pointer;
          font-family: inherit;
          width: 100%;
          box-sizing: border-box;
          box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
          transition: transform 0.16s ease, box-shadow 0.16s ease;
        }
        .hss-mini-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px -8px rgba(15, 23, 42, 0.16);
        }
        .hss-mini-icon {
          width: 42px;
          height: 42px;
          border-radius: 12px;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 4px 10px -3px rgba(15, 23, 42, 0.25);
        }
        .hss-mini-text {
          flex: 1;
          min-width: 0;
        }
        .hss-mini-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 11px;
          font-weight: 800;
          line-height: 1.2;
        }
        .hss-mini-title {
          font-size: 14px;
          font-weight: 800;
          color: #0f172a;
          line-height: 1.25;
          margin-top: 2px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .hss-mini-sub {
          font-size: 11.5px;
          font-weight: 600;
          color: #475569;
          margin-top: 1px;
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

        /* Quick Detail Modal */
        .hss-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 1200;
          background: rgba(15, 23, 42, 0.6);
          backdrop-filter: blur(4px);
          -webkit-backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 14px;
        }
        .hss-modal-card {
          background: #ffffff;
          width: 100%;
          max-width: 540px;
          max-height: 88vh;
          border-radius: 20px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          box-shadow: 0 24px 60px rgba(15, 23, 42, 0.34);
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
        @media (max-width: 768px) {
          .hss-strip-root { padding: 0 10px; margin-top: 8px; }
          .hss-strip-all-link { display: none; }
          .hss-strip-swipe-hint { display: inline-block; }
          .hss-cards-track {
            display: flex;
            flex-wrap: nowrap;
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none;
            scroll-snap-type: x mandatory;
            padding-bottom: 4px;
          }
          .hss-mini-card {
            min-width: 252px;
            flex: 0 0 auto;
            scroll-snap-align: start;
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
          আমাদের বিশেষায়িত ২৪/৭ হাসপাতাল সেবা — ক্লিক করে বিস্তারিত দেখুন
        </span>
        <Link to="/services" className="hss-strip-all-link">
          সব বিস্তারিত <ArrowRight size={13} />
        </Link>
        <span className="hss-strip-swipe-hint">← সোয়াইপ করুন →</span>
      </div>

      <div className="hss-cards-track">
        {SIGNATURE_HOSPITAL_SERVICES.map((svc) => {
          const meta = CARD_META[svc.id] || CARD_META['emergency-24-7'];
          const Icon = meta.Icon;
          return (
            <button
              key={svc.id}
              type="button"
              className="hss-mini-card"
              onClick={() => setActiveService(svc)}
              style={{ background: meta.bg, borderColor: meta.border }}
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
          );
        })}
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
