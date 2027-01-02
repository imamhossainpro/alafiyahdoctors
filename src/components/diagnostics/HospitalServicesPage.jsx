// src/components/diagnostics/HospitalServicesPage.jsx
// ==================================================
// 🏥 Dedicated SEO Hospital Services Page (/services)
// ==================================================
// ✅ Showcases: 24/7 Emergency, Porda Women's & Maternal Care, Modern NICU Unit
// ✅ Strictly NO online booking form — 1-Tap Direct Call, WhatsApp Info & Google Maps Route
// ✅ Full Bengali + English Local SEO + FAQPage JSON-LD
// ==================================================
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  PhoneCall,
  MessageCircle,
  MapPin,
  CheckCircle2,
  ShieldCheck,
  Baby,
  Siren,
  ChevronDown,
  Stethoscope,
  Clock,
  ArrowRight,
} from 'lucide-react';
import DiagnosticLayout from './DiagnosticLayout';
import LinkedPhoneText, { MapAddressLink } from '../ui/LinkedPhoneText';
import {
  SIGNATURE_HOSPITAL_SERVICES,
  SURGERY_DEPARTMENTS,
  ADDITIONAL_HOSPITAL_SERVICES,
  HOSPITAL_SERVICE_PHONES,
  HOSPITAL_MAPS_DIRECTIONS_URL,
  HOSPITAL_WHATSAPP_SERVICE,
  HOSPITAL_SERVICES_FAQS,
} from '../../data/hospitalServicesData';
import { applyPageSEO } from '../../utils/seoMeta';

const ICON_BY_ID = {
  'emergency-24-7': Siren,
  'maternal-women-care': ShieldCheck,
  'modern-nicu-unit': Baby,
};

export default function HospitalServicesPage() {
  const navigate = useNavigate();
  const { hash } = useLocation();
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  useEffect(() => {
    applyPageSEO({
      title: '২৪/৭ জরুরি বিভাগ, আধুনিক NICU ও সম্পূর্ণ পর্দায় মা-নারী স্বাস্থ্যসেবা | আল-আফিয়াহ হসপিটাল',
      description:
        'চট্টগ্রাম বাকলিয়ায় আল-আফিয়াহ হসপিটালে ২৪/৭ জরুরি চিকিৎসাসেবা ও রোড অ্যাক্সিডেন্ট ম্যানেজমেন্ট, আধুনিক NICU ইউনিট (ইনকিউবেটর ও ৩৬০° ফটোথেরাপি) এবং সম্পূর্ণ পর্দার সাথে নরমাল ও সিজারিয়ান ডেলিভারি সেবা। জরুরি কল: ০১৮৮৬-৭৭৬৫১৩।',
      path: '/services',
      keywords:
        '24/7 emergency hospital bakalia chattogram, nicu hospital chittagong, porda normal delivery hospital chattogram, women healthcare bakalia, al-afiyah hospital services',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: HOSPITAL_SERVICES_FAQS.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    });
  }, []);

  useEffect(() => {
    if (hash) {
      const targetId = hash.replace('#', '');
      const el = document.getElementById(targetId);
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [hash]);

  const scrollToService = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <DiagnosticLayout>
      {/* Editorial Hero */}
      <section className="af-hero af-hero--compact">
        <div className="af-wrap">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              flexWrap: 'wrap',
              marginBottom: 18,
            }}
          >
            <button
              type="button"
              className="af-back-pill"
              onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
            >
              <ArrowLeft size={14} /> হোমপেজে ফিরুন
            </button>

            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '5px 13px',
                borderRadius: 999,
                background: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#dc2626',
                fontSize: 12.5,
                fontWeight: 700,
              }}
            >
              <Clock size={14} /> ইমার্জেন্সি ও NICU — দিন-রাত ২৪ ঘণ্টা খোলা
            </span>
          </div>

          <div className="af-badge" style={{ marginBottom: 14 }}>
            <ShieldCheck size={14} color="#0d9488" />
            <span>আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার লিমিটেড</span>
          </div>

          <h1 style={{ fontSize: 'clamp(25px, 3.8vw, 40px)', lineHeight: 1.25, marginBottom: 10 }}>
            ২৪/৭ <span>জরুরি চিকিৎসাসেবা</span>, আধুনিক NICU ও সম্পূর্ণ পর্দায় মা-নারী স্বাস্থ্যসেবা
          </h1>
          <p className="af-hero-lead" style={{ maxWidth: 740 }}>
            কোনো অনলাইন বুকিং ফর্মের ঝামেলা ছাড়াই সরাসরি হাসপাতালে চলে আসুন অথবা তাৎক্ষণিক তথ্য ও বেডের জন্য সরাসরি আমাদের জরুরি হটলাইনে কল করুন।
          </p>

          {/* Direct Emergency Hotline Pills + Quick Jump */}
          <div className="af-btn-row" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 22 }}>
            {HOSPITAL_SERVICE_PHONES.map((ph, idx) => (
              <a
                key={ph.tel}
                href={`tel:${ph.tel}`}
                className={idx === 0 ? 'af-btn-primary' : 'af-btn-emerald'}
                style={{ padding: '11px 18px' }}
              >
                <PhoneCall size={15} /> {ph.label}: {ph.displayBn}
              </a>
            ))}
            <a
              href={HOSPITAL_MAPS_DIRECTIONS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="af-btn-outline"
              style={{ padding: '11px 16px' }}
            >
              <MapPin size={15} color="#1c5fa8" /> গুগল ম্যাপে রাস্তা দেখুন
            </a>
          </div>

          {/* Quick Jump Tabs */}
          <div className="af-tabs" style={{ marginTop: 22, marginBottom: 0 }}>
            {SIGNATURE_HOSPITAL_SERVICES.map((svc) => {
              const Icon = ICON_BY_ID[svc.id] || ShieldCheck;
              return (
                <button
                  key={svc.id}
                  type="button"
                  className="af-tab"
                  onClick={() => scrollToService(svc.id)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <Icon size={14} color={svc.accent} />
                  {svc.shortTitle}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main 3-Pillar Showcase Stack */}
      <div className="af-wrap af-section-stack">
        {SIGNATURE_HOSPITAL_SERVICES.map((svc) => {
          const Icon = ICON_BY_ID[svc.id] || ShieldCheck;
          const waUrl = `https://wa.me/${HOSPITAL_WHATSAPP_SERVICE}?text=${encodeURIComponent(
            svc.whatsappText
          )}`;
          return (
            <section
              key={svc.id}
              id={svc.id}
              style={{ scrollMarginTop: 88 }}
            >
              <div className="af-panel" style={{ overflow: 'hidden' }}>
                {/* Colored Banner Header */}
                <div
                  style={{
                    background: svc.gradient,
                    color: '#ffffff',
                    padding: '28px 26px 24px',
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 18,
                  }}
                >
                  <div style={{ flex: '1 1 360px', minWidth: 0 }}>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '4px 12px',
                        borderRadius: 999,
                        background: 'rgba(255,255,255,0.18)',
                        border: '1px solid rgba(255,255,255,0.3)',
                        fontSize: 12.5,
                        fontWeight: 700,
                        marginBottom: 12,
                      }}
                    >
                      <Icon size={14} /> {svc.badge}
                    </span>
                    <h2 style={{ color: '#ffffff', fontSize: 'clamp(21px, 3vw, 28px)', lineHeight: 1.28, marginBottom: 8 }}>
                      {svc.title}
                    </h2>
                    <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.92)', lineHeight: 1.6 }}>
                      {svc.tagline}
                    </p>
                  </div>

                  <div
                    style={{
                      padding: '14px 18px',
                      borderRadius: 16,
                      background: 'rgba(255,255,255,0.14)',
                      border: '1px solid rgba(255,255,255,0.26)',
                      textAlign: 'center',
                      minWidth: 210,
                    }}
                  >
                    <div style={{ fontSize: 12, opacity: 0.9, fontWeight: 600, marginBottom: 4 }}>
                      আমাদের অঙ্গীকার
                    </div>
                    <div style={{ fontSize: 15.5, fontWeight: 800, color: '#ffffff' }}>
                      {svc.highlightTag}
                    </div>
                  </div>
                </div>

                {/* Details + Features Grid + Direct Call/WhatsApp Strip */}
                <div className="af-panel--pad" style={{ padding: '26px' }}>
                  <p style={{ fontSize: 15, color: '#334155', lineHeight: 1.78, marginBottom: 22 }}>
                    {svc.description}
                  </p>

                  <h3 style={{ fontSize: 16.5, marginBottom: 14, color: '#0f172a' }}>
                    আমাদের বিশেষ সুবিধাসমূহ:
                  </h3>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
                      gap: 11,
                      marginBottom: 24,
                    }}
                  >
                    {svc.features.map((feat) => (
                      <div
                        key={feat}
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 9,
                          padding: '12px 14px',
                          borderRadius: 13,
                          background: svc.softBg,
                          border: `1px solid ${svc.border}`,
                          fontSize: 14,
                          fontWeight: 600,
                          color: '#0f172a',
                          lineHeight: 1.5,
                        }}
                      >
                        <CheckCircle2
                          size={17}
                          color={svc.accent}
                          style={{ flexShrink: 0, marginTop: 2 }}
                        />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>

                  {/* Direct Actions — Zero Online Booking Form */}
                  <div
                    className="af-btn-row"
                    style={{
                      paddingTop: 18,
                      borderTop: '1px solid #edf2f7',
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                    }}
                  >
                    <div className="af-btn-row" style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                      <a
                        href="tel:01886776513"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 7,
                          padding: '11px 18px',
                          borderRadius: 12,
                          background: svc.accent,
                          color: '#ffffff',
                          fontSize: 14,
                          fontWeight: 700,
                          textDecoration: 'none',
                        }}
                      >
                        <PhoneCall size={15} /> কল করুন: ০১৮৮৬-৭৭৬৫১৩
                      </a>

                      <a
                        href="tel:01898792305"
                        className="af-btn-outline"
                        style={{ padding: '10px 16px' }}
                      >
                        <PhoneCall size={15} color={svc.accent} /> ০১৮৯৮-৭৯২৩০৫
                      </a>

                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 7,
                          padding: '10px 16px',
                          borderRadius: 12,
                          background: '#f0fdf4',
                          border: '1px solid #bbf7d0',
                          color: '#15803d',
                          fontSize: 14,
                          fontWeight: 700,
                          textDecoration: 'none',
                        }}
                      >
                        <MessageCircle size={15} /> WhatsApp-এ তথ্য জানুন
                      </a>
                    </div>

                    <Link
                      to={svc.relatedDoctorLink}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: 14,
                        fontWeight: 700,
                        color: '#1c5fa8',
                        textDecoration: 'none',
                      }}
                    >
                      <Stethoscope size={15} /> {svc.relatedDoctorLabel} <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </div>
            </section>
          );
        })}

        {/* ==================================================
            MODERN OPERATION THEATRE (OT) & 6 SURGERY DEPARTMENTS
            ================================================== */}
        <section
          id="surgery-ot-services"
          style={{
            marginTop: 32,
            marginBottom: 32,
            padding: '28px 24px',
            borderRadius: 22,
            background: 'linear-gradient(180deg, rgba(255,255,255,0.92) 0%, rgba(244,250,250,0.88) 100%)',
            backdropFilter: 'blur(20px) saturate(180%)',
            WebkitBackdropFilter: 'blur(20px) saturate(180%)',
            border: '1px solid #d9ecea',
            boxShadow: '0 16px 36px -14px rgba(15, 23, 42, 0.08), inset 0 1px 0 #ffffff',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
            <div>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '4px 12px',
                  borderRadius: 999,
                  background: '#ECFDF8',
                  border: '1px solid #B8ECE0',
                  color: '#0D7C73',
                  fontSize: 12.5,
                  fontWeight: 700,
                  marginBottom: 8,
                }}
              >
                <ShieldCheck size={14} /> আধুনিক অপারেশন থিয়েটার (OT)
              </span>
              <h2 className="af-h2" style={{ margin: '0 0 6px', color: '#12366A' }}>
                আমাদের এখানে যেসব অপারেশন (সার্জারি) সম্পন্ন হয়
              </h2>
              <p style={{ fontSize: 14.5, color: '#475569', margin: 0 }}>
                অভিজ্ঞ সার্জন, দক্ষ অ্যানেসথেসিয়া টিম এবং শতভাগ জীবাণুমুক্ত পরিবেশে ৬টি বিভাগে নিয়মিত ও জরুরি অপারেশন সেবা।
              </p>
            </div>
            <Link to="/surgery" className="af-btn-emerald" style={{ padding: '10px 18px', fontSize: 14 }}>
              অপারেশন ও সার্জন বিস্তারিত <ArrowRight size={15} />
            </Link>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 14,
            }}
          >
            {SURGERY_DEPARTMENTS.map((op) => (
              <Link
                key={op.id}
                to={`/surgery#${op.id}`}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  padding: '18px 18px',
                  borderRadius: 16,
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderLeft: `4px solid ${op.accent}`,
                  textDecoration: 'none',
                  color: 'inherit',
                  boxShadow: '0 4px 14px rgba(15, 23, 42, 0.04)',
                }}
              >
                <span
                  style={{
                    alignSelf: 'flex-start',
                    fontSize: 11.5,
                    fontWeight: 700,
                    color: op.accent,
                    background: op.softBg,
                    padding: '3px 9px',
                    borderRadius: 999,
                    marginBottom: 8,
                  }}
                >
                  {op.badgeBn}
                </span>
                <h3 style={{ fontSize: 16.5, fontWeight: 700, color: '#12366A', margin: '0 0 6px', lineHeight: 1.35 }}>
                  {op.titleBn}
                </h3>
                <p style={{ fontSize: 13.5, color: '#475569', lineHeight: 1.6, margin: '0 0 10px' }}>
                  {op.proceduresBn.slice(0, 2).join(' · ')}
                </p>
                <span style={{ marginTop: 'auto', fontSize: 13, fontWeight: 700, color: '#0D7C73', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  বিস্তারিত দেখুন <ArrowRight size={13} />
                </span>
              </Link>
            ))}
          </div>

          {/* Additional Leaflet Services Grid */}
          <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid #e2e8f0' }}>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: '#12366A', marginBottom: 14 }}>
              অন্যান্য বিশেষায়িত সেবা — ফিজিওথেরাপি ও হিজামা, ডেন্টাল, ডায়েট ও ২৪/৭ ফার্মেসি
            </h3>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: 12,
              }}
            >
              {ADDITIONAL_HOSPITAL_SERVICES.map((svc) => (
                <div
                  key={svc.id}
                  style={{
                    padding: '14px 16px',
                    borderRadius: 14,
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <div style={{ fontSize: 15, fontWeight: 700, color: '#12366A', marginBottom: 4 }}>
                    {svc.titleBn}
                  </div>
                  <div style={{ fontSize: 13, color: '#475569', lineHeight: 1.55 }}>{svc.descBn}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="af-faq-grid">
          <div className="af-faq-aside">
            <span className="af-kicker">সাধারণ প্রশ্নোত্তর</span>
            <h2 className="af-h2" style={{ marginBottom: 10 }}>
              ইমার্জেন্সি, NICU ও ডেলিভারি সম্পর্কিত তথ্য
            </h2>
            <p style={{ fontSize: 14.5, color: '#475569', lineHeight: 1.7, marginBottom: 18 }}>
              <LinkedPhoneText text="যেকোনো জরুরি প্রয়োজনে সরাসরি আমাদের বাকলিয়া এক্সেস রোডের হাসপাতালে চলে আসুন অথবা ২৪ ঘণ্টা হটলাইনে যোগাযোগ করুন।" />
            </p>
            <a href="tel:01886776513" className="af-btn-primary">
              <PhoneCall size={15} /> জরুরি কল: ০১৮৮৬-৭৭৬৫১৩
            </a>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {HOSPITAL_SERVICES_FAQS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={idx} className={`af-faq-item ${isOpen ? 'open' : ''}`}>
                  <button
                    type="button"
                    className="af-faq-q"
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={18}
                      style={{
                        flexShrink: 0,
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s',
                        color: '#1c5fa8',
                      }}
                    />
                  </button>
                  {isOpen && <div className="af-faq-a"><LinkedPhoneText text={item.a} /></div>}
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom Direct Visit / Emergency Callout */}
        <section className="af-callout">
          <div>
            <h2>যেকোনো জরুরি প্রয়োজনে আমরা আছি দিন-রাত ২৪ ঘণ্টা</h2>
            <p style={{ fontSize: 14.5, color: 'rgba(255,255,255,0.9)', maxWidth: 600, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
              <span>আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার লিমিটেড ·</span>
              <MapAddressLink variant="dark">বাকলিয়া এক্সেস রোড, বাকলিয়া, চট্টগ্রাম</MapAddressLink>
            </p>
          </div>
          <div className="af-btn-row" style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <a
              href="tel:01886776513"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 7,
                padding: '11px 18px',
                borderRadius: 12,
                background: '#ffffff',
                color: '#0f172a',
                fontWeight: 700,
                fontSize: 14.5,
                textDecoration: 'none',
              }}
            >
              <PhoneCall size={15} color="#dc2626" /> ০১৮৮৬-৭৭৬৫১৩
            </a>
            <a
              href={HOSPITAL_MAPS_DIRECTIONS_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 7,
                padding: '11px 18px',
                borderRadius: 12,
                background: 'rgba(255,255,255,0.18)',
                border: '1px solid rgba(255,255,255,0.34)',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: 14.5,
                textDecoration: 'none',
              }}
            >
              <MapPin size={15} /> হাসপাতালের রাস্তা দেখুন
            </a>
          </div>
        </section>
      </div>
    </DiagnosticLayout>
  );
}
