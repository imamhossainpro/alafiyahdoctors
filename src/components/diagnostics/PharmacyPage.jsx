// src/components/diagnostics/PharmacyPage.jsx
// ==================================================
// 💊 Dedicated SEO Page: 24/7 Hospital Pharmacy (/pharmacy)
// ==================================================
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Pill,
  ShieldCheck,
  CheckCircle2,
  PhoneCall,
  MessageCircle,
  MapPin,
  Clock,
  ChevronRight,
  HelpCircle,
  Siren,
  Stethoscope,
} from 'lucide-react';
import DiagnosticLayout from './DiagnosticLayout';
import LinkedPhoneText, { DialButton, MapAddressLink } from '../ui/LinkedPhoneText';
import {
  PHARMACY_CATEGORIES,
  PHARMACY_TRUST_POINTS,
  PHARMACY_FAQS,
} from '../../data/pharmacyData';
import { HOSPITAL_MAPS_DIRECTIONS_URL } from '../../data/hospitalServicesData';
import {
  CHAMBER_PHONE_1,
  CHAMBER_PHONE_2,
  LAB_PHONE_DISPLAY,
  LAB_PHONE_TEL,
  WHATSAPP_NUMBER,
} from '../../data/seoGrowthData';
import { applyPageSEO } from '../../utils/seoMeta';
import './seoGrowthPages.css';

export default function PharmacyPage() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    applyPageSEO({
      title:
        '২৪/৭ সার্বক্ষণিক ফার্মেসি — বাকলিয়া, চট্টগ্রাম (১০০% আসল ও জরুরি ওষুধ) | আল-আফিয়াহ হসপিটাল',
      description:
        'চট্টগ্রাম বাকলিয়া এক্সেস রোডে দিন-রাত ২৪ ঘণ্টা খোলা আল-আফিয়াহ হসপিটাল ফার্মেসি। জরুরি ও জীবনরক্ষাকারী ওষুধ, কোল্ড-চেইন ইনসুলিন-ভ্যাকসিন, মা-শিশু ও সার্জিক্যাল ওষুধ। কল: ০১৮৯৮-৭৯২৩০৫।',
      path: '/pharmacy',
      keywords:
        '24 hour pharmacy bakalia chattogram, 24/7 pharmacy near me chittagong, emergency medicine shop bakalia, insulin cold chain pharmacy chattogram, ২৪ ঘণ্টা ফার্মেসি চট্টগ্রাম বাকলিয়া',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'Pharmacy',
          name: 'Al-Afiyah Hospital 24/7 Pharmacy — Bakalia, Chattogram',
          url: 'https://doctors.alafiyahhospital.com/pharmacy',
          telephone: '+8801898792305',
          openingHours: 'Mo-Su 00:00-23:59',
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'Bakalia Access Road, Bakalia',
            addressLocality: 'Chattogram',
            addressCountry: 'BD',
          },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: PHARMACY_FAQS.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'হোম', item: 'https://doctors.alafiyahhospital.com/' },
            { '@type': 'ListItem', position: 2, name: '২৪/৭ হাসপাতাল সেবা', item: 'https://doctors.alafiyahhospital.com/services' },
            { '@type': 'ListItem', position: 3, name: '২৪/৭ ফার্মেসি', item: 'https://doctors.alafiyahhospital.com/pharmacy' },
          ],
        },
      ],
    });
  }, []);

  const whatsappRxUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    'আসসালামু আলাইকুম! আমি আল-আফিয়াহ হসপিটালের ২৪/৭ ফার্মেসি থেকে ওষুধের স্টক জানতে প্রেসক্রিপশন পাঠাচ্ছি:'
  )}`;

  return (
    <DiagnosticLayout>
      <div className="sg-page">
        {/* Hero */}
        <section className="sg-hero">
          <div className="af-wrap">
            <nav className="sg-breadcrumb" aria-label="Breadcrumb">
              <Link to="/">হোম</Link>
              <ChevronRight size={14} />
              <Link to="/services">২৪/৭ হাসপাতাল সেবা</Link>
              <ChevronRight size={14} />
              <span>২৪/৭ ফার্মেসি</span>
            </nav>

            <div className="sg-glass-pill" style={{ color: '#0F766E', borderColor: 'rgba(13,124,115,0.28)' }}>
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: '#16A34A',
                  boxShadow: '0 0 0 3px rgba(22,163,74,0.25)',
                }}
                aria-hidden="true"
              />
              <span>এখন খোলা আছে · দিন-রাত ২৪ ঘণ্টা (সপ্তাহের ৭ দিন)</span>
            </div>

            <h1 className="sg-hero-title">
              ২৪/৭ সার্বক্ষণিক ফার্মেসি — ১০০% আসল, অনুমোদিত ও জরুরি ওষুধ
            </h1>

            <p className="sg-hero-sub">
              চট্টগ্রাম বাকলিয়া এক্সেস রোডে আল-আফিয়াহ হসপিটালের ইন-হাউস ফার্মেসি দিন-রাত ২৪ ঘণ্টা খোলা থাকে। জরুরি জীবনরক্ষাকারী ওষুধ, ২°–৮°C কোল্ড-চেইন ইনসুলিন-ভ্যাকসিন, মা ও নবজাতক (NICU) মেডিসিন এবং সার্জিক্যাল সামগ্রী — সবই ন্যায্য মূল্যে।
            </p>

            <div className="sg-meta-row">
              <span className="sg-meta-chip sg-meta-chip--teal">
                <ShieldCheck size={15} /> ১০০% অনুমোদিত ও আসল ওষুধ
              </span>
              <span className="sg-meta-chip sg-meta-chip--navy">
                <Clock size={15} /> রাত-দিন ২৪ ঘণ্টা খোলা (শুক্রবারসহ)
              </span>
              <span className="sg-meta-chip">
                <Pill size={15} /> ২°–৮°C কোল্ড-চেইন ইনসুলিন ও ভ্যাকসিন
              </span>
            </div>

            <div className="sg-btn-row" style={{ marginBottom: 26 }}>
              <a href={whatsappRxUrl} target="_blank" rel="noreferrer" className="sg-btn sg-btn--whatsapp">
                <MessageCircle size={17} /> WhatsApp-এ প্রেসক্রিপশন পাঠান
              </a>
              <a href={`tel:${LAB_PHONE_TEL}`} className="sg-btn sg-btn--teal">
                <PhoneCall size={16} /> ফার্মেসি ও রিসিপশন: {LAB_PHONE_DISPLAY}
              </a>
              <a href="tel:01886776513" className="sg-btn sg-btn--navy">
                <Siren size={16} /> জরুরি কল: {CHAMBER_PHONE_2}
              </a>
              <a href={HOSPITAL_MAPS_DIRECTIONS_URL} target="_blank" rel="noreferrer" className="sg-btn sg-btn--outline">
                <MapPin size={16} /> Google Maps ডিরেকশন
              </a>
            </div>

            {/* Apple Glassmorphism 4-Card Trust Strip */}
            <div className="sg-grid-4">
              {PHARMACY_TRUST_POINTS.map((pt, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '16px 18px',
                    borderRadius: 16,
                    background: 'linear-gradient(180deg, rgba(255,255,255,0.88) 0%, rgba(248,252,252,0.8) 100%)',
                    backdropFilter: 'blur(18px) saturate(180%)',
                    WebkitBackdropFilter: 'blur(18px) saturate(180%)',
                    border: '1px solid rgba(255,255,255,0.92)',
                    boxShadow: '0 10px 26px -10px rgba(15, 23, 42, 0.1), inset 0 1px 0 #ffffff',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <CheckCircle2 size={18} color="#0D7C73" style={{ flexShrink: 0 }} />
                    <h2 style={{ fontSize: 15, color: '#12366A', margin: 0, lineHeight: 1.35 }}>
                      {pt.titleBn}
                    </h2>
                  </div>
                  <p style={{ fontSize: 13.5, color: '#475569', lineHeight: 1.55, margin: 0 }}>
                    {pt.descBn}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6 Pharmacy Categories */}
        <section className="sg-section">
          <div className="af-wrap">
            <div style={{ marginBottom: 18 }}>
              <h2 style={{ fontSize: 23, color: '#12366A', marginBottom: 4 }}>
                আমাদের ফার্মেসিতে যেসব ওষুধ ও সামগ্রী পাওয়া যায়
              </h2>
              <p style={{ fontSize: 14.5, color: '#475569' }}>
                হাসপাতালের ভর্তি রোগী ছাড়াও বাইরের যেকোনো প্রেসক্রিপশন নিয়ে যে কেউ ওষুধ নিতে পারবেন
              </p>
            </div>

            <div className="sg-grid-3">
              {PHARMACY_CATEGORIES.map((cat, idx) => (
                <article
                  key={idx}
                  className="sg-card"
                  style={{ borderTop: `4px solid ${cat.color}`, display: 'flex', flexDirection: 'column', height: '100%' }}
                >
                  <span
                    style={{
                      alignSelf: 'flex-start',
                      fontSize: 12,
                      fontWeight: 700,
                      color: cat.color,
                      background: `${cat.color}14`,
                      padding: '3px 10px',
                      borderRadius: 999,
                      marginBottom: 8,
                    }}
                  >
                    {cat.tagBn}
                  </span>
                  <h3 style={{ fontSize: 17.5, color: '#12366A', marginBottom: 8 }}>{cat.titleBn}</h3>
                  <p style={{ fontSize: 14, color: '#475569', lineHeight: 1.65 }}>{cat.descBn}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 3-Step Quick Prescription Stock Check */}
        <section className="sg-section">
          <div className="af-wrap">
            <div className="sg-alert-teal" style={{ padding: '22px 24px' }}>
              <h2 style={{ fontSize: 19.5, color: '#12366A', marginBottom: 12 }}>
                সময় বাঁচান: আসার আগেই WhatsApp-এ প্রেসক্রিপশন পাঠিয়ে ওষুধ প্রস্তুত রাখুন
              </h2>
              <div className="sg-grid-3">
                <div style={{ fontSize: 14.5, color: '#1E293B', lineHeight: 1.7 }}>
                  <strong>১. ছবি পাঠান:</strong> আপনার ডাক্তারের প্রেসক্রিপশনের পরিষ্কার ছবি WhatsApp-এ (<DialButton phone={CHAMBER_PHONE_1} variant="light" compact />) পাঠান।
                </div>
                <div style={{ fontSize: 14.5, color: '#1E293B' }}>
                  <strong>২. স্টক ও বিল জানুন:</strong> আমাদের ফার্মাসিস্ট দ্রুত স্টক ও মোট মূল্য জানিয়ে দেবেন।
                </div>
                <div style={{ fontSize: 14.5, color: '#1E293B' }}>
                  <strong>৩. লাইন ছাড়াই সংগ্রহ:</strong> ফার্মেসি কাউন্টার থেকে সাথে সাথেই প্যাকেট সংগ্রহ করে নিন।
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQs */}
        <section className="sg-section">
          <div className="af-wrap">
            <h2 style={{ fontSize: 22, color: '#12366A', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
              <HelpCircle size={22} color="#0D7C73" /> ২৪/৭ ফার্মেসি সম্পর্কে সাধারণ জিজ্ঞাসা
            </h2>
            <div className="sg-grid-2">
              {PHARMACY_FAQS.map((faq, idx) => (
                <div key={idx} className="sg-card">
                  <h3 style={{ fontSize: 16, color: '#12366A', marginBottom: 8 }}>{faq.q}</h3>
                  <p style={{ fontSize: 14.5, color: '#475569', lineHeight: 1.65 }}><LinkedPhoneText text={faq.a} /></p>
                </div>
              ))}
            </div>

            {/* Bottom Callout */}
            <div
              style={{
                marginTop: 28,
                padding: '22px 24px',
                borderRadius: 18,
                background: 'linear-gradient(135deg, #12366A 0%, #0D7C73 100%)',
                color: '#FFFFFF',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 16,
              }}
            >
              <div>
                <h2 style={{ fontSize: 20, color: '#FFFFFF', marginBottom: 4 }}>
                  রাত-দিন যেকোনো সময় জরুরি ওষুধ ও চিকিৎসাসেবায় আমরা পাশে আছি
                </h2>
                <p style={{ fontSize: 14.5, color: 'rgba(255,255,255,0.9)', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                  <MapAddressLink variant="dark">বাকলিয়া এক্সেস রোড, বাকলিয়া, চট্টগ্রাম</MapAddressLink>
                  <span>· ফার্মেসি/রিসিপশন:</span>
                  <DialButton phone={LAB_PHONE_DISPLAY} variant="dark" />
                </p>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <Link to="/services" className="sg-btn" style={{ background: '#FFFFFF', color: '#12366A' }}>
                  <Siren size={15} color="#DC2626" /> ২৪/৭ জরুরি বিভাগ
                </Link>
                <Link
                  to="/all-doctors"
                  className="sg-btn"
                  style={{ background: 'rgba(255,255,255,0.16)', color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.35)' }}
                >
                  <Stethoscope size={15} /> বিশেষজ্ঞ ডাক্তার
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </DiagnosticLayout>
  );
}
