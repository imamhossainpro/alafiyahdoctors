// src/components/diagnostics/SurgeryPage.jsx
// ==================================================
// 🏥 Dedicated Modern Surgery, Operation Theatre (OT) & Hospital Care Hub (/surgery)
// ==================================================
import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ShieldCheck,
  CheckCircle2,
  PhoneCall,
  MessageCircle,
  CalendarPlus,
  ChevronRight,
  ArrowRight,
  HelpCircle,
  Loader2,
  Sparkles,
  HeartPulse,
  MapPin,
} from 'lucide-react';
import DiagnosticLayout from './DiagnosticLayout';
import LinkedPhoneText, { DialButton } from '../ui/LinkedPhoneText';
import DoctorCard from '../all-doctors/DoctorCard';
import DoctorDetailsModal from '../all-doctors/DoctorDetailsModal';
import { useHospital } from '../../context/HospitalContext';
import { fetchAllDoctors } from '../../services/allDoctorsService';
import {
  SURGERY_DEPARTMENTS,
  OT_SAFETY_HIGHLIGHTS,
  ADDITIONAL_HOSPITAL_SERVICES,
  SURGERY_FAQS,
  HOSPITAL_MAPS_DIRECTIONS_URL,
  HOSPITAL_WHATSAPP_SERVICE,
} from '../../data/hospitalServicesData';
import {
  CHAMBER_PHONE_1,
  CHAMBER_PHONE_2,
  LAB_PHONE_DISPLAY,
  LAB_PHONE_TEL,
} from '../../data/seoGrowthData';
import { applyPageSEO } from '../../utils/seoMeta';
import './seoGrowthPages.css';

export default function SurgeryPage() {
  const navigate = useNavigate();
  const { currentHospital } = useHospital();
  const hospitalId = currentHospital?.id || 'alafiyah_main';

  const [activeDeptId, setActiveDeptId] = useState('all');
  const [departments, setDepartments] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    applyPageSEO({
      title:
        'আধুনিক অপারেশন (OT) ও সার্জারি বিভাগ — সিজার, গাইনী, শিশু, জেনারেল, অর্থোপেডিক ও ENT | আল-আফিয়াহ হসপিটাল চট্টগ্রাম',
      description:
        'চট্টগ্রাম বাকলিয়ায় আল-আফিয়াহ হসপিটালে সম্পূর্ণ পর্দার সাথে নরমাল ও সিজারিয়ান ডেলিভারি, অবস্ এন্ড গাইনি সার্জারি, শিশু সার্জারি, জেনারেল সার্জারি, অর্থোপেডিক্স সার্জারি, ENT সার্জারি এবং ফিজিওথেরাপি ও হিজামা সেবা। রিসিপশন: ০১৮৯৮-৭৯২৩০৫।',
      path: '/surgery',
      keywords:
        'surgery hospital bakalia chattogram, cesarean delivery chattogram porda, general surgery bakalia, pediatric surgery chittagong, orthopedic fracture surgery chattogram, ent tonsil surgery chattogram, physiotherapy hijama chattogram',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'MedicalClinic',
          name: 'Al-Afiyah Hospital Surgery & Operation Theatre — Bakalia, Chattogram',
          url: 'https://doctors.alafiyahhospital.com/surgery',
          telephone: '+8801898792305',
          medicalSpecialty: [
            'Obstetrics',
            'Gynecology',
            'PediatricSurgery',
            'GeneralSurgery',
            'Orthopedic',
            'Otolaryngology',
          ],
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
          mainEntity: SURGERY_FAQS.map((f) => ({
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
            { '@type': 'ListItem', position: 3, name: 'অপারেশন ও সার্জারি', item: 'https://doctors.alafiyahhospital.com/surgery' },
          ],
        },
      ],
    });
  }, []);

  useEffect(() => {
    let active = true;
    fetchAllDoctors(hospitalId)
      .then((res) => {
        if (active) setDepartments(res?.departments || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingDocs(false);
      });
    return () => {
      active = false;
    };
  }, [hospitalId]);

  const visibleSurgeries = useMemo(() => {
    if (activeDeptId === 'all') return SURGERY_DEPARTMENTS;
    return SURGERY_DEPARTMENTS.filter((s) => s.id === activeDeptId);
  }, [activeDeptId]);

  // Match live surgeons & surgical specialists from Firestore (Gynae, Surgery, Ortho, ENT, Pediatric)
  const surgicalDoctors = useMemo(() => {
    const activeSurgeries = visibleSurgeries;
    const kwSet = new Set();
    activeSurgeries.forEach((s) => (s.deptKeywords || []).forEach((k) => kwSet.add(k.toLowerCase())));
    const kws = Array.from(kwSet);

    const seen = new Set();
    const matched = [];
    departments.forEach((dept) => {
      const deptName = String(dept.name || '').toLowerCase();
      const deptMatch = kws.some((kw) => deptName.includes(kw));
      (dept.doctors || []).forEach((doc) => {
        if (seen.has(doc.id)) return;
        const hay = `${doc.name || ''} ${doc.specialty || ''} ${doc.quals || ''}`.toLowerCase();
        if (deptMatch || kws.some((kw) => hay.includes(kw))) {
          seen.add(doc.id);
          matched.push(doc);
        }
      });
    });
    return matched.slice(0, 9);
  }, [departments, visibleSurgeries]);

  const whatsappUrl = `https://wa.me/${HOSPITAL_WHATSAPP_SERVICE}?text=${encodeURIComponent(
    'আসসালামু আলাইকুম! আমি আল-আফিয়াহ হসপিটালে অপারেশন (সার্জারি) ও প্যাকেজ খরচ সম্পর্কে জানতে চাই।'
  )}`;

  return (
    <DiagnosticLayout>
      <div className="sg-page">
        {/* Hero with Apple Glassmorphism Pills & OT Highlights */}
        <section className="sg-hero">
          <div className="af-wrap">
            <nav className="sg-breadcrumb" aria-label="Breadcrumb">
              <Link to="/">হোম</Link>
              <ChevronRight size={14} />
              <Link to="/services">২৪/৭ হাসপাতাল সেবা</Link>
              <ChevronRight size={14} />
              <span>অপারেশন ও সার্জারি (OT)</span>
            </nav>

            <div className="sg-glass-pill">
              <Activity size={15} />
              <span>আধুনিক জীবাণুমুক্ত অপারেশন থিয়েটার (OT) · দিন-রাত ২৪ ঘণ্টা প্রস্তুত</span>
            </div>

            <h1 className="sg-hero-title">
              অভিজ্ঞ সার্জনদের তত্ত্বাবধানে নিরাপদ ও সাশ্রয়ী অপারেশন সেবা
            </h1>

            <p className="sg-hero-sub">
              চট্টগ্রাম বাকলিয়া এক্সেস রোডে আল-আফিয়াহ হসপিটালে সম্পূর্ণ পর্দার সাথে নরমাল ও সিজারিয়ান ডেলিভারি, অবস্ এন্ড গাইনি সার্জারি, শিশু সার্জারি, জেনারেল সার্জারি, অর্থোপেডিক্স সার্জারি এবং নাক-কান-গলা (ENT) সার্জারি নিয়মিত ও জরুরি ভিত্তিতে সম্পন্ন করা হয়।
            </p>

            {/* Primary Action Buttons */}
            <div className="sg-btn-row" style={{ marginBottom: 26 }}>
              <a href={`tel:${LAB_PHONE_TEL}`} className="sg-btn sg-btn--teal">
                <PhoneCall size={16} /> রিসিপশন, ডায়াগনস্টিক ও ল্যাব: {LAB_PHONE_DISPLAY}
              </a>
              <a href={whatsappUrl} target="_blank" rel="noreferrer" className="sg-btn sg-btn--whatsapp">
                <MessageCircle size={17} /> WhatsApp-এ অপারেশন খরচ জানুন
              </a>
              <Link to="/booking" className="sg-btn sg-btn--navy">
                <CalendarPlus size={16} /> সার্জন ডাক্তার সিরিয়াল নিন
              </Link>
              <a href={HOSPITAL_MAPS_DIRECTIONS_URL} target="_blank" rel="noreferrer" className="sg-btn sg-btn--outline">
                <MapPin size={16} /> হাসপাতালের লোকেশন
              </a>
            </div>

            {/* Apple Glassmorphism 4-Column OT Safety Strip */}
            <div className="sg-grid-4">
              {OT_SAFETY_HIGHLIGHTS.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '16px 18px',
                    borderRadius: 16,
                    background: 'linear-gradient(180deg, rgba(255,255,255,0.88) 0%, rgba(248,252,252,0.78) 100%)',
                    backdropFilter: 'blur(18px) saturate(180%)',
                    WebkitBackdropFilter: 'blur(18px) saturate(180%)',
                    border: '1px solid rgba(255,255,255,0.92)',
                    boxShadow: '0 10px 26px -10px rgba(15, 23, 42, 0.1), inset 0 1px 0 #ffffff',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <ShieldCheck size={18} color="#0D7C73" style={{ flexShrink: 0 }} />
                    <h2 style={{ fontSize: 15, color: '#12366A', margin: 0, lineHeight: 1.35 }}>
                      {item.titleBn}
                    </h2>
                  </div>
                  <p style={{ fontSize: 13.2, color: '#475569', lineHeight: 1.55, margin: 0 }}>
                    {item.descBn}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive Apple Glass Surgery Filter Dock + 6 Surgery Cards */}
        <section className="sg-section">
          <div className="af-wrap">
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <h2 style={{ fontSize: 'clamp(22px, 2.8vw, 28px)', color: '#12366A', marginBottom: 6 }}>
                আমাদের ৬টি প্রধান অপারেশন ও সার্জারি বিভাগ
              </h2>
              <p style={{ fontSize: 15, color: '#475569' }}>
                বিভাগ নির্বাচন করে বিস্তারিত অপারেশন তালিকা ও সংশ্লিষ্ট সার্জন ডাক্তার দেখুন
              </p>
            </div>

            {/* Apple Glassmorphism Pill Filter Dock */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: 8,
                padding: 8,
                borderRadius: 20,
                background: 'rgba(255, 255, 255, 0.82)',
                backdropFilter: 'blur(20px) saturate(185%)',
                WebkitBackdropFilter: 'blur(20px) saturate(185%)',
                border: '1px solid rgba(226, 232, 240, 0.9)',
                boxShadow: '0 12px 30px -10px rgba(15, 23, 42, 0.09), inset 0 1px 0 #ffffff',
                marginBottom: 26,
              }}
            >
              <button
                type="button"
                onClick={() => setActiveDeptId('all')}
                className={`sg-area-pill ${activeDeptId === 'all' ? 'sg-area-pill--active' : ''}`}
                style={{ cursor: 'pointer', fontSize: 13.5, padding: '8px 15px' }}
              >
                সব ৬টি অপারেশন বিভাগ
              </button>
              {SURGERY_DEPARTMENTS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveDeptId(s.id)}
                  className={`sg-area-pill ${activeDeptId === s.id ? 'sg-area-pill--active' : ''}`}
                  style={{ cursor: 'pointer', fontSize: 13.5, padding: '8px 15px' }}
                >
                  {s.id === 'cesarean-normal-delivery' ? 'নরমাল ও সিজার ডেলিভারি' : s.titleBn}
                </button>
              ))}
            </div>

            {/* 6 Surgery Department Cards */}
            <div className="sg-grid-2">
              {visibleSurgeries.map((svc) => {
                const svcWa = `https://wa.me/${HOSPITAL_WHATSAPP_SERVICE}?text=${encodeURIComponent(
                  `আসসালামু আলাইকুম! আমি আল-আফিয়াহ হসপিটালে "${svc.titleBn}" অপারেশন ও প্যাকেজ সম্পর্কে জানতে চাই।`
                )}`;
                return (
                  <article
                    key={svc.id}
                    id={svc.id}
                    className="sg-card"
                    style={{
                      borderTop: `4px solid ${svc.accent}`,
                      display: 'flex',
                      flexDirection: 'column',
                      height: '100%',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          padding: '4px 12px',
                          borderRadius: 999,
                          background: svc.softBg,
                          border: `1px solid ${svc.border}`,
                          color: svc.accent,
                          fontSize: 12.5,
                          fontWeight: 700,
                        }}
                      >
                        <HeartPulse size={13} /> {svc.badgeBn}
                      </span>
                      <span style={{ fontSize: 12, color: '#64748B', fontWeight: 600, fontFamily: "'Inter', sans-serif" }}>
                        {svc.titleEn}
                      </span>
                    </div>

                    <h3 style={{ fontSize: 20, color: '#12366A', marginBottom: 8 }}>{svc.titleBn}</h3>
                    <p style={{ fontSize: 14.5, color: '#475569', lineHeight: 1.65, marginBottom: 16 }}>
                      {svc.summaryBn}
                    </p>

                    <ul className="sg-list" style={{ marginBottom: 18 }}>
                      {svc.proceduresBn.map((proc, i) => (
                        <li key={i} style={{ fontSize: 14 }}>
                          <CheckCircle2 size={17} color={svc.accent} style={{ flexShrink: 0, marginTop: 3 }} />
                          <span>{proc}</span>
                        </li>
                      ))}
                    </ul>

                    <div
                      style={{
                        marginTop: 'auto',
                        paddingTop: 14,
                        borderTop: '1px solid #F1F5F9',
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 10,
                      }}
                    >
                      <a
                        href={`tel:${LAB_PHONE_TEL}`}
                        className="sg-btn sg-btn--teal"
                        style={{ flex: 1, minHeight: 40, fontSize: 13.5, padding: '8px 14px' }}
                      >
                        <PhoneCall size={14} /> অপারেশন তথ্য: {LAB_PHONE_DISPLAY}
                      </a>
                      <a
                        href={svcWa}
                        target="_blank"
                        rel="noreferrer"
                        className="sg-btn sg-btn--outline"
                        style={{ minHeight: 40, fontSize: 13.5, padding: '8px 14px' }}
                      >
                        <MessageCircle size={14} color="#16A34A" /> WhatsApp
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Live Firestore Surgeons & Specialists (Identical AllDoctors DoctorCard) */}
        <section className="sg-section">
          <div className="af-wrap">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
              <div>
                <h2 style={{ fontSize: 23, color: '#12366A', marginBottom: 4 }}>
                  আমাদের অভিজ্ঞ সার্জন ও অপারেশন বিশেষজ্ঞ চিকিৎসকবৃন্দ
                </h2>
                <p style={{ fontSize: 14.5, color: '#64748B' }}>
                  অপারেশন-পূর্ব পরামর্শের জন্য সরাসরি অনলাইনে সিরিয়াল বুক করুন
                </p>
              </div>
              <Link to="/all-doctors" className="sg-btn sg-btn--outline" style={{ minHeight: 38, fontSize: 13.5 }}>
                সকল ডাক্তার দেখুন <ArrowRight size={15} />
              </Link>
            </div>

            {loadingDocs ? (
              <div className="sg-card" style={{ textAlign: 'center', padding: 36, color: '#64748B' }}>
                <Loader2 size={24} className="animate-spin" style={{ display: 'inline-block', marginBottom: 8 }} />
                <div>সার্জন ও বিশেষজ্ঞ ডাক্তারদের তালিকা লোড হচ্ছে...</div>
              </div>
            ) : (
              <div className="ad-grid">
                {surgicalDoctors.map((doc) => (
                  <DoctorCard
                    key={doc.id}
                    doctor={doc}
                    onShowDetails={(d) => setSelectedDoctor(d)}
                    onBook={(d) => navigate(`/booking/${d.id}`)}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Additional Leaflet Services (Physiotherapy & Hijama, Dental, Diet, 24/7 Pharmacy) */}
        <section className="sg-section">
          <div className="af-wrap">
            <div style={{ marginBottom: 18 }}>
              <div className="sg-glass-pill" style={{ marginBottom: 10 }}>
                <Sparkles size={14} />
                <span>অপারেশন ও চেম্বারের পাশাপাশি আমাদের আরও বিশেষায়িত সেবা</span>
              </div>
              <h2 style={{ fontSize: 22, color: '#12366A', margin: 0 }}>
                ফিজিওথেরাপি ও হিজামা, ডেন্টাল, ডায়েট ও ২৪/৭ ফার্মেসি
              </h2>
            </div>

            <div className="sg-grid-3">
              {ADDITIONAL_HOSPITAL_SERVICES.map((item) => (
                <div
                  key={item.id}
                  className="sg-card"
                  style={{ borderLeft: `4px solid ${item.color}`, padding: 20 }}
                >
                  <span
                    style={{
                      display: 'inline-block',
                      fontSize: 12,
                      fontWeight: 700,
                      color: item.color,
                      background: `${item.color}14`,
                      padding: '3px 10px',
                      borderRadius: 999,
                      marginBottom: 8,
                    }}
                  >
                    {item.tagBn}
                  </span>
                  <h3 style={{ fontSize: 17.5, color: '#12366A', marginBottom: 6 }}>{item.titleBn}</h3>
                  <p style={{ fontSize: 14, color: '#475569', lineHeight: 1.65 }}>{item.descBn}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQs */}
        <section className="sg-section">
          <div className="af-wrap">
            <h2 style={{ fontSize: 22, color: '#12366A', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
              <HelpCircle size={22} color="#0D7C73" /> অপারেশন ও ভর্তি সংক্রান্ত সাধারণ জিজ্ঞাসা
            </h2>
            <div className="sg-grid-2">
              {SURGERY_FAQS.map((faq, idx) => (
                <div key={idx} className="sg-card">
                  <h3 style={{ fontSize: 16, color: '#12366A', marginBottom: 8 }}>{faq.q}</h3>
                  <p style={{ fontSize: 14.5, color: '#475569', lineHeight: 1.65 }}><LinkedPhoneText text={faq.a} /></p>
                </div>
              ))}
            </div>

            {/* Bottom Glass Hotline Callout */}
            <div
              style={{
                marginTop: 28,
                padding: '24px 26px',
                borderRadius: 20,
                background: 'linear-gradient(135deg, #12366A 0%, #0D7C73 100%)',
                color: '#FFFFFF',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 18,
                boxShadow: '0 18px 40px -14px rgba(18, 54, 106, 0.35)',
              }}
            >
              <div>
                <h2 style={{ fontSize: 21, color: '#FFFFFF', marginBottom: 6 }}>
                  জরুরি অপারেশন, ডেলিভারি বা ভর্তি তথ্যের জন্য সরাসরি কল করুন
                </h2>
                <p style={{ fontSize: 14.5, color: 'rgba(255,255,255,0.9)', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
                  <span>চেম্বার ও জরুরি:</span>
                  <DialButton phone={CHAMBER_PHONE_1} variant="dark" />
                  <DialButton phone={CHAMBER_PHONE_2} variant="dark" />
                  <span>| রিসিপশন, ডায়াগনস্টিক ও ল্যাব:</span>
                  <DialButton phone={LAB_PHONE_DISPLAY} variant="dark" />
                </p>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <a
                  href={`tel:${LAB_PHONE_TEL}`}
                  className="sg-btn"
                  style={{ background: '#FFFFFF', color: '#12366A' }}
                >
                  <PhoneCall size={16} color="#0D7C73" /> {LAB_PHONE_DISPLAY}
                </a>
                <Link
                  to="/services"
                  className="sg-btn"
                  style={{ background: 'rgba(255,255,255,0.16)', color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.35)' }}
                >
                  ২৪/৭ জরুরি ও NICU সেবা →
                </Link>
              </div>
            </div>
          </div>
        </section>

        {selectedDoctor && (
          <DoctorDetailsModal
            doctor={selectedDoctor}
            onClose={() => setSelectedDoctor(null)}
            onBook={(d) => {
              setSelectedDoctor(null);
              navigate(`/booking/${d.id}`);
            }}
          />
        )}
      </div>
    </DiagnosticLayout>
  );
}
