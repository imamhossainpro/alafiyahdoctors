// src/components/HospitalServicesShowcase.jsx
// ==================================================
// 🏥 Homepage Signature Hospital Services Spotlight (No Online Booking)
// ==================================================
// ✅ Strictly .no-print & outside poster ref — NEVER appears in Print/PNG/PDF
// ✅ Direct Call (01886-776513 / 01898-792305), WhatsApp Info & Google Maps Route
// ==================================================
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
} from 'lucide-react';
import {
  SIGNATURE_HOSPITAL_SERVICES,
  HOSPITAL_MAPS_DIRECTIONS_URL,
  HOSPITAL_WHATSAPP_SERVICE,
} from '../data/hospitalServicesData';

const ICON_BY_ID = {
  'emergency-24-7': Siren,
  'maternal-women-care': ShieldCheck,
  'modern-nicu-unit': Baby,
};

export function EmergencyQuickStrip() {
  return (
    <div className="no-print hss-strip-wrap" data-html2canvas-ignore="true">
      <style>{`
        .hss-strip-wrap {
          max-width: 1000px;
          margin: 12px auto 0;
          padding: 0 20px;
          box-sizing: border-box;
        }
        .hss-strip {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
          padding: 9px 14px;
          border-radius: 13px;
          background: linear-gradient(90deg, #fef2f2 0%, #eff6ff 55%, #ecfdf8 100%);
          border: 1px solid #dbeafe;
          box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
          font-family: 'Hind Siliguri', 'Noto Sans Bengali', Arial, sans-serif;
        }
        .hss-strip-left {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
          font-size: 13.5px;
          font-weight: 700;
          color: #0f172a;
        }
        .hss-pulse-dot {
          width: 9px;
          height: 9px;
          border-radius: 50%;
          background: #dc2626;
          box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.55);
          animation: hssPulse 1.8s infinite;
          flex-shrink: 0;
        }
        @keyframes hssPulse {
          0% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.55); }
          70% { box-shadow: 0 0 0 7px rgba(220, 38, 38, 0); }
          100% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0); }
        }
        .hss-strip-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .hss-strip-link {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 5px 11px;
          border-radius: 999px;
          font-size: 12.5px;
          font-weight: 700;
          text-decoration: none;
          white-space: nowrap;
        }
        .hss-strip-link.call {
          background: #dc2626;
          color: #ffffff;
        }
        .hss-strip-link.more {
          background: #ffffff;
          color: #1c5fa8;
          border: 1px solid #bfdbfe;
        }
        @media (max-width: 640px) {
          .hss-strip-wrap { padding: 0 10px; margin-top: 8px; }
          .hss-strip { padding: 9px 11px; gap: 8px; }
          .hss-strip-left { font-size: 12.5px; }
        }
      `}</style>
      <div className="hss-strip">
        <div className="hss-strip-left">
          <span className="hss-pulse-dot" aria-hidden="true" />
          <span>২৪/৭ ইমার্জেন্সি ও আধুনিক NICU চালু</span>
          <span style={{ color: '#cbd5e1' }}>·</span>
          <span style={{ color: '#9d174d' }}>সম্পূর্ণ পর্দায় মা ও নারী স্বাস্থ্যসেবা</span>
        </div>
        <div className="hss-strip-actions">
          <a href="tel:01886776513" className="hss-strip-link call">
            <PhoneCall size={12} /> ০১৮৮৬-৭৭৬৫১৩
          </a>
          <Link to="/services" className="hss-strip-link more">
            বিস্তারিত দেখুন <ArrowRight size={12} />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function HospitalServicesShowcase() {
  return (
    <section
      className="no-print hss-root"
      data-html2canvas-ignore="true"
      aria-label="আল-আফিয়াহ বিশেষ হাসপাতাল সেবাসমূহ"
    >
      <style>{`
        .hss-root {
          max-width: 1000px;
          margin: 4px auto 28px;
          padding: 0 20px;
          box-sizing: border-box;
          font-family: 'Hind Siliguri', 'Noto Sans Bengali', Arial, sans-serif;
        }
        .hss-box {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 18px;
          padding: 24px 22px;
          box-shadow: 0 4px 22px rgba(15, 23, 42, 0.06);
        }
        .hss-head {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 14px;
          flex-wrap: wrap;
          margin-bottom: 18px;
        }
        .hss-kicker {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 3px 11px;
          border-radius: 999px;
          background: #eef5fc;
          border: 1px solid #c8def5;
          color: #1c5fa8;
          font-size: 12px;
          font-weight: 700;
          margin-bottom: 6px;
        }
        .hss-head h2 {
          font-size: 22px;
          font-weight: 800;
          color: #0f172a;
          line-height: 1.3;
          margin: 0 !important;
        }
        .hss-head p {
          font-size: 13.5px;
          color: #64748b;
          margin-top: 4px !important;
        }
        .hss-all-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 14px;
          border-radius: 10px;
          border: 1.5px solid #cbd5e1;
          background: #f8fafc;
          color: #0f172a;
          font-size: 13px;
          font-weight: 700;
          text-decoration: none;
          white-space: nowrap;
        }
        .hss-all-btn:hover {
          border-color: #1c5fa8;
          color: #1c5fa8;
          background: #eef5fc;
        }
        .hss-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 16px;
        }
        .hss-card {
          background: #ffffff;
          border: 1.5px solid #e2e8f0;
          border-radius: 16px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .hss-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 26px -10px rgba(15, 23, 42, 0.14);
        }
        .hss-card-top {
          padding: 16px 16px 14px;
          color: #ffffff;
        }
        .hss-card-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 3px 10px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.18);
          border: 1px solid rgba(255, 255, 255, 0.28);
          font-size: 11.5px;
          font-weight: 700;
          margin-bottom: 10px;
        }
        .hss-card-top h3 {
          font-size: 17.5px;
          font-weight: 800;
          color: #ffffff;
          line-height: 1.3;
          margin: 0 !important;
        }
        .hss-card-top p {
          font-size: 12.5px;
          color: rgba(255, 255, 255, 0.9);
          margin-top: 4px !important;
          line-height: 1.45;
        }
        .hss-card-body {
          padding: 14px 16px 16px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 14px;
          flex: 1;
        }
        .hss-list {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 7px;
        }
        .hss-list li {
          display: flex;
          align-items: flex-start;
          gap: 7px;
          font-size: 13px;
          color: #334155;
          line-height: 1.45;
        }
        .hss-card-actions {
          display: flex;
          flex-direction: column;
          gap: 7px;
          padding-top: 10px;
          border-top: 1px solid #f1f5f9;
        }
        .hss-btn-call {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 9px 12px;
          border-radius: 10px;
          color: #ffffff;
          font-size: 13.5px;
          font-weight: 700;
          text-decoration: none;
        }
        .hss-sub-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 6px;
        }
        .hss-btn-sub {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          padding: 7px 8px;
          border-radius: 9px;
          font-size: 12px;
          font-weight: 700;
          text-decoration: none;
          border: 1px solid #e2e8f0;
          background: #f8fafc;
          color: #1e293b;
        }
        .hss-btn-sub.wa {
          background: #f0fdf4;
          border-color: #bbf7d0;
          color: #15803d;
        }
        .hss-map-bar {
          margin-top: 16px;
          padding: 12px 15px;
          border-radius: 12px;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
          font-size: 13px;
          color: #334155;
        }
        @media (max-width: 900px) {
          .hss-grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 640px) {
          .hss-root { padding: 0 10px; margin-bottom: 18px; }
          .hss-box { padding: 18px 14px; border-radius: 14px; }
          .hss-head h2 { font-size: 19px; }
        }
      `}</style>

      <div className="hss-box">
        <div className="hss-head">
          <div>
            <div className="hss-kicker">🏥 আল-আফিয়াহ বিশেষায়িত হাসপাতাল সেবা</div>
            <h2>২৪/৭ ইমার্জেন্সি, আধুনিক NICU ও পর্দাশীল মাতৃসেবা</h2>
            <p>কোনো অনলাইন ফর্ম ছাড়াই সরাসরি কল করুন অথবা জরুরি প্রয়োজনে সরাসরি হাসপাতালে আসুন</p>
          </div>
          <Link to="/services" className="hss-all-btn">
            সব সুবিধার বিস্তারিত <ArrowRight size={14} />
          </Link>
        </div>

        <div className="hss-grid">
          {SIGNATURE_HOSPITAL_SERVICES.map((svc) => {
            const Icon = ICON_BY_ID[svc.id] || ShieldCheck;
            const waUrl = `https://wa.me/${HOSPITAL_WHATSAPP_SERVICE}?text=${encodeURIComponent(
              svc.whatsappText
            )}`;
            return (
              <article key={svc.id} className="hss-card">
                <div>
                  <div className="hss-card-top" style={{ background: svc.gradient }}>
                    <div className="hss-card-badge">
                      <Icon size={13} />
                      <span>{svc.badge}</span>
                    </div>
                    <h3>{svc.shortTitle}</h3>
                    <p>{svc.tagline}</p>
                  </div>

                  <div className="hss-card-body">
                    <ul className="hss-list">
                      {svc.features.slice(0, 4).map((feat) => (
                        <li key={feat}>
                          <CheckCircle2
                            size={15}
                            color={svc.accent}
                            style={{ flexShrink: 0, marginTop: 2 }}
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="hss-card-actions">
                      <a
                        href="tel:01886776513"
                        className="hss-btn-call"
                        style={{ background: svc.accent }}
                      >
                        <PhoneCall size={14} /> সরাসরি কল: ০১৮৮৬-৭৭৬৫১৩
                      </a>
                      <div className="hss-sub-row">
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hss-btn-sub wa"
                        >
                          <MessageCircle size={13} /> WhatsApp তথ্য
                        </a>
                        <Link to={`/services#${svc.id}`} className="hss-btn-sub">
                          বিস্তারিত <ArrowRight size={13} />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="hss-map-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 600 }}>
            <MapPin size={16} color="#1c5fa8" style={{ flexShrink: 0 }} />
            <span>জরুরি যোগাযোগ: <strong>০১৮৮৬-৭৭৬৫১৩</strong> · <strong>০১৮৯৮-৭৯২৩০৫</strong> (বাকলিয়া এক্সেস রোড, চট্টগ্রাম)</span>
          </div>
          <a
            href={HOSPITAL_MAPS_DIRECTIONS_URL}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '6px 12px',
              borderRadius: 9,
              background: '#eef5fc',
              border: '1px solid #c8def5',
              color: '#1c5fa8',
              fontSize: 12.5,
              fontWeight: 700,
              textDecoration: 'none',
              whiteSpace: 'nowrap',
            }}
          >
            <MapPin size={13} /> গুগল ম্যাপে রাস্তা দেখুন
          </a>
        </div>
      </div>
    </section>
  );
}
