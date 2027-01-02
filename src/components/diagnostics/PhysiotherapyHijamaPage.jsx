// src/components/diagnostics/PhysiotherapyHijamaPage.jsx
// ==================================================
// 🌿 Dedicated SEO Page: Physiotherapy & Sunnah Hijama Center (/physiotherapy-hijama)
// ==================================================
import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ShieldCheck,
  CheckCircle2,
  PhoneCall,
  MessageCircle,
  CalendarCheck,
  ChevronRight,
  ArrowRight,
  HelpCircle,
  Sparkles,
  HeartPulse,
  MapPin,
  Clock,
  Loader2,
  Info,
} from 'lucide-react';
import DiagnosticLayout, { DiagnosticBookingModal } from './DiagnosticLayout';
import LinkedPhoneText, { DialButton } from '../ui/LinkedPhoneText';
import DoctorCard from '../all-doctors/DoctorCard';
import DoctorDetailsModal from '../all-doctors/DoctorDetailsModal';
import { useHospital } from '../../context/HospitalContext';
import { fetchAllDoctors } from '../../services/allDoctorsService';
import {
  PHYSIO_CONDITIONS,
  PHYSIO_MODALITIES,
  HIJAMA_BENEFITS,
  HIJAMA_SAFETY_PROTOCOL,
  HIJAMA_PREP_RULES,
  PHYSIO_HIJAMA_FAQS,
} from '../../data/physiotherapyHijamaData';
import { HOSPITAL_MAPS_DIRECTIONS_URL } from '../../data/hospitalServicesData';
import {
  CHAMBER_PHONE_1,
  LAB_PHONE_DISPLAY,
  LAB_PHONE_TEL,
  WHATSAPP_NUMBER,
} from '../../data/seoGrowthData';
import { applyPageSEO } from '../../utils/seoMeta';
import './seoGrowthPages.css';

export default function PhysiotherapyHijamaPage() {
  const navigate = useNavigate();
  const { currentHospital } = useHospital();
  const hospitalId = currentHospital?.id || 'alafiyah_main';

  const [activeTab, setActiveTab] = useState('both'); // 'both' | 'physio' | 'hijama'
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingServiceLabel, setBookingServiceLabel] = useState('ফিজিওথেরাপি ও হিজামা সেন্টার');
  const [departments, setDepartments] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    applyPageSEO({
      title:
        'চট্টগ্রামে ফিজিওথেরাপি ও সুন্নাহ হিজামা সেন্টার (নারী-পুরুষ পৃথক ব্যবস্থা) | আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রাম',
      description:
        'চট্টগ্রাম বাকলিয়ায় আল-আফিয়াহ হসপিটালে কোমর-ঘাড়-হাঁটু ব্যথা ও স্ট্রোক রিহ্যাবের আধুনিক ফিজিওথেরাপি এবং সম্পূর্ণ পর্দা ও ১০০% জীবাণুমুক্ত সুন্নাহসম্মত হিজামা (কাপিং থেরাপি)। রিসিপশন: ০১৮৯৮-৭৯২৩০৫।',
      path: '/physiotherapy-hijama',
      keywords:
        'hijama center chattogram, hijama chittagong bakalia, ladies hijama chattogram, physiotherapy center chattogram, stroke physiotherapy bakalia, কোমর ব্যথা ফিজিওথেরাপি চট্টগ্রাম, হিজামা সেন্টার চট্টগ্রাম',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'MedicalClinic',
          name: 'Al-Afiyah Physiotherapy & Sunnah Hijama Center — Bakalia, Chattogram',
          url: 'https://doctors.alafiyahhospital.com/physiotherapy-hijama',
          telephone: '+8801898792305',
          medicalSpecialty: ['Physiotherapy', 'Orthopedic', 'PainManagement'],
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
          mainEntity: PHYSIO_HIJAMA_FAQS.map((f) => ({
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
            { '@type': 'ListItem', position: 3, name: 'ফিজিওথেরাপি ও হিজামা', item: 'https://doctors.alafiyahhospital.com/physiotherapy-hijama' },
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

  const relatedDoctors = useMemo(() => {
    const kws = ['অর্থোপেডিক', 'ortho', 'বাত', 'মেডিসিন', 'নিউরো', 'medicine'];
    const seen = new Set();
    const matched = [];
    departments.forEach((dept) => {
      const dn = String(dept.name || '').toLowerCase();
      const dm = kws.some((k) => dn.includes(k));
      (dept.doctors || []).forEach((doc) => {
        if (seen.has(doc.id)) return;
        const hay = `${doc.name || ''} ${doc.specialty || ''} ${doc.quals || ''}`.toLowerCase();
        if (dm || kws.some((k) => hay.includes(k))) {
          seen.add(doc.id);
          matched.push(doc);
        }
      });
    });
    return matched.slice(0, 6);
  }, [departments]);

  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    'আসসালামু আলাইকুম! আমি আল-আফিয়াহ হসপিটালে ফিজিওথেরাপি / সুন্নাহ হিজামা সেশন ও সময় সম্পর্কে জানতে চাই।'
  )}`;

  const openBooking = (label) => {
    setBookingServiceLabel(label);
    setBookingModalOpen(true);
  };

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
              <span>ফিজিওথেরাপি ও সুন্নাহ হিজামা</span>
            </nav>

            <div className="sg-glass-pill">
              <Sparkles size={15} />
              <span>নারী ও পুরুষের সম্পূর্ণ পৃথক পর্দাসম্মত কক্ষ · ১০০% জীবাণুমুক্ত মেডিকেল প্রোটোকল</span>
            </div>

            <h1 className="sg-hero-title">
              আধুনিক ফিজিওথেরাপি ও সুন্নাহসম্মত হিজামা সেন্টার — চট্টগ্রাম
            </h1>

            <p className="sg-hero-sub">
              কোমর, ঘাড় ও হাঁটু ব্যথা, স্ট্রোক-পরবর্তী প্যারালাইসিস এবং দীর্ঘমেয়াদি বাত-ব্যথা ও মাইগ্রেন থেকে ওষুধমুক্ত প্রশান্তির জন্য চট্টগ্রাম বাকলিয়ায় আল-আফিয়াহ হসপিটালে রয়েছে আধুনিক মেশিনসমৃদ্ধ ফিজিওথেরাপি ও শতভাগ জীবাণুমুক্ত সুন্নাহ হিজামা (কাপিং থেরাপি) সেন্টার।
            </p>

            <div className="sg-meta-row">
              <span className="sg-meta-chip sg-meta-chip--teal">
                <ShieldCheck size={15} /> মহিলাদের জন্য দক্ষ মহিলা থেরাপিস্ট
              </span>
              <span className="sg-meta-chip sg-meta-chip--navy">
                <CheckCircle2 size={15} /> প্রতিবার নতুন ওয়ান-টাইম কাপ ও ব্লেড
              </span>
              <span className="sg-meta-chip">
                <Clock size={15} /> প্রতিদিন সকাল ৮:৩০ – রাত ৯:০০
              </span>
            </div>

            <div className="sg-btn-row">
              <button
                type="button"
                className="sg-btn sg-btn--teal"
                onClick={() => openBooking('ফিজিওথেরাপি ও হিজামা সেশন')}
              >
                <CalendarCheck size={17} /> অনলাইনে সেশন বুক করুন
              </button>
              <a href={`tel:${LAB_PHONE_TEL}`} className="sg-btn sg-btn--navy">
                <PhoneCall size={16} /> রিসিপশন: {LAB_PHONE_DISPLAY}
              </a>
              <a href={whatsappHref} target="_blank" rel="noreferrer" className="sg-btn sg-btn--whatsapp">
                <MessageCircle size={17} /> WhatsApp-এ সময় ও ফি জানুন
              </a>
              <a href={HOSPITAL_MAPS_DIRECTIONS_URL} target="_blank" rel="noreferrer" className="sg-btn sg-btn--outline">
                <MapPin size={16} /> হাসপাতালের রাস্তা
              </a>
            </div>
          </div>
        </section>

        {/* Apple Glassmorphism Mode Switcher */}
        <section className="sg-section">
          <div className="af-wrap">
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: 8,
                padding: 8,
                borderRadius: 20,
                background: 'rgba(255, 255, 255, 0.85)',
                backdropFilter: 'blur(20px) saturate(185%)',
                WebkitBackdropFilter: 'blur(20px) saturate(185%)',
                border: '1px solid rgba(226, 232, 240, 0.9)',
                boxShadow: '0 12px 30px -10px rgba(15, 23, 42, 0.09), inset 0 1px 0 #ffffff',
                marginBottom: 28,
              }}
            >
              {[
                { id: 'both', label: 'ফিজিওথেরাপি ও হিজামা (উভয়)' },
                { id: 'physio', label: 'আধুনিক ফিজিওথেরাপি' },
                { id: 'hijama', label: 'সুন্নাহ হিজামা (কাপিং)' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`sg-area-pill ${activeTab === t.id ? 'sg-area-pill--active' : ''}`}
                  style={{ cursor: 'pointer', fontSize: 14, padding: '8px 18px' }}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* SECTION 1: PHYSIOTHERAPY */}
            {(activeTab === 'both' || activeTab === 'physio') && (
              <div id="physiotherapy" style={{ marginBottom: 40 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
                  <div>
                    <span className="sg-glass-pill" style={{ marginBottom: 8 }}>
                      <Activity size={14} /> আধুনিক ফিজিওথেরাপি ও রিহ্যাবিলিটেশন
                    </span>
                    <h2 style={{ fontSize: 24, color: '#12366A', margin: '0 0 4px' }}>
                      যেসব ব্যথা ও প্যারালাইসিসে ফিজিওথেরাপি দেওয়া হয়
                    </h2>
                    <p style={{ fontSize: 14.5, color: '#475569' }}>
                      অভিজ্ঞ ফিজিওথেরাপিস্ট ও আধুনিক ইলেকট্রোথেরাপি মেশিনের সমন্বয়ে নিরাপদ চিকিৎসা
                    </p>
                  </div>
                  <button
                    type="button"
                    className="sg-btn sg-btn--teal"
                    style={{ minHeight: 40, fontSize: 14 }}
                    onClick={() => openBooking('ফিজিওথেরাপি সেশন')}
                  >
                    <CalendarCheck size={15} /> ফিজিওথেরাপি বুক করুন
                  </button>
                </div>

                <div className="sg-grid-3" style={{ marginBottom: 20 }}>
                  {PHYSIO_CONDITIONS.map((item, idx) => (
                    <article
                      key={idx}
                      className="sg-card"
                      style={{ borderTop: `4px solid ${item.color}`, display: 'flex', flexDirection: 'column', height: '100%' }}
                    >
                      <span
                        style={{
                          alignSelf: 'flex-start',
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
                      <h3 style={{ fontSize: 17.5, color: '#12366A', marginBottom: 8 }}>{item.titleBn}</h3>
                      <p style={{ fontSize: 14, color: '#475569', lineHeight: 1.65 }}>{item.descBn}</p>
                    </article>
                  ))}
                </div>

                <div className="sg-card">
                  <h3 className="sg-card-title" style={{ fontSize: 18 }}>
                    <span className="sg-icon-badge">
                      <CheckCircle2 size={19} />
                    </span>
                    আমাদের ফিজিওথেরাপি মেশিন ও থেরাপি সুবিধাসমূহ
                  </h3>
                  <div className="sg-grid-2">
                    {PHYSIO_MODALITIES.map((m, idx) => (
                      <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: 9, fontSize: 14.5, color: '#334155' }}>
                        <CheckCircle2 size={17} color="#0D7C73" style={{ flexShrink: 0, marginTop: 3 }} />
                        <span>{m}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 2: SUNNAH HIJAMA */}
            {(activeTab === 'both' || activeTab === 'hijama') && (
              <div id="hijama" style={{ marginBottom: 40 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
                  <div>
                    <span className="sg-glass-pill" style={{ marginBottom: 8, color: '#B8256E', borderColor: 'rgba(184,37,110,0.28)' }}>
                      <HeartPulse size={14} /> সুন্নাহসম্মত মেডিকেল হিজামা (কাপিং থেরাপি)
                    </span>
                    <h2 style={{ fontSize: 24, color: '#12366A', margin: '0 0 4px' }}>
                      সম্পূর্ণ পর্দা ও ১০০% জীবাণুমুক্ত পরিবেশে হিজামা থেরাপি
                    </h2>
                    <p style={{ fontSize: 14.5, color: '#475569' }}>
                      নারী ও পুরুষের পৃথক কক্ষ, ওয়ান-টাইম ডিসপোজেবল সামগ্রী এবং হাসপাতাল-গ্রেড নিরাপত্তা
                    </p>
                  </div>
                  <button
                    type="button"
                    className="sg-btn sg-btn--navy"
                    style={{ minHeight: 40, fontSize: 14 }}
                    onClick={() => openBooking('সুন্নাহ হিজামা থেরাপি')}
                  >
                    <CalendarCheck size={15} /> হিজামা অ্যাপয়েন্টমেন্ট নিন
                  </button>
                </div>

                {/* Benefits Grid */}
                <div className="sg-grid-2" style={{ marginBottom: 20 }}>
                  {HIJAMA_BENEFITS.map((b, idx) => (
                    <div key={idx} className="sg-card" style={{ borderLeft: '4px solid #B8256E' }}>
                      <h3 style={{ fontSize: 17.5, color: '#12366A', marginBottom: 6 }}>{b.titleBn}</h3>
                      <p style={{ fontSize: 14.2, color: '#475569', lineHeight: 1.65 }}>{b.descBn}</p>
                    </div>
                  ))}
                </div>

                {/* Safety Protocol + Sunnah Dates */}
                <div className="sg-two-col" style={{ marginBottom: 20 }}>
                  <div className="sg-card">
                    <h3 className="sg-card-title" style={{ fontSize: 18 }}>
                      <span className="sg-icon-badge sg-icon-badge--berry">
                        <ShieldCheck size={19} />
                      </span>
                      কেন আল-আফিয়াহ হসপিটালে হিজামা করবেন? (নিরাপত্তা গ্যারান্টি)
                    </h3>
                    <ul className="sg-list">
                      {HIJAMA_SAFETY_PROTOCOL.map((s, idx) => (
                        <li key={idx}>
                          <CheckCircle2 size={18} color="#0D7C73" style={{ flexShrink: 0, marginTop: 3 }} />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="sg-alert-teal" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 17, fontWeight: 800, color: '#12366A' }}>
                      <Info size={19} color="#0D7C73" /> সুন্নাহর উত্তম তারিখ ও সময়সূচি
                    </div>
                    <p style={{ fontSize: 14.5, color: '#1E293B', lineHeight: 1.68 }}>
                      {HIJAMA_PREP_RULES.sunnahNote}
                    </p>
                    <div style={{ fontSize: 13.5, color: '#0F5132', fontWeight: 700, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
                      <span>রিসিপশন ও বুকিং হটলাইন:</span>
                      <DialButton phone={LAB_PHONE_DISPLAY} variant="light" />
                      <span>· চেম্বার:</span>
                      <DialButton phone={CHAMBER_PHONE_1} variant="light" />
                    </div>
                  </div>
                </div>

                {/* Before & After Hijama Guide */}
                <div className="sg-grid-2">
                  <div className="sg-card">
                    <h3 style={{ fontSize: 17, color: '#12366A', marginBottom: 12 }}>হিজামার আগে করণীয়</h3>
                    <ul className="sg-list">
                      {HIJAMA_PREP_RULES.before.map((r, i) => (
                        <li key={i} style={{ fontSize: 14 }}>
                          <CheckCircle2 size={16} color="#0D7C73" style={{ flexShrink: 0, marginTop: 3 }} />
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="sg-card">
                    <h3 style={{ fontSize: 17, color: '#12366A', marginBottom: 12 }}>হিজামার পরে করণীয়</h3>
                    <ul className="sg-list">
                      {HIJAMA_PREP_RULES.after.map((r, i) => (
                        <li key={i} style={{ fontSize: 14 }}>
                          <CheckCircle2 size={16} color="#12366A" style={{ flexShrink: 0, marginTop: 3 }} />
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Live Related Orthopedic / Medicine Doctors */}
            <div style={{ marginBottom: 40 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
                <div>
                  <h2 style={{ fontSize: 22, color: '#12366A', marginBottom: 4 }}>
                    ব্যথা, অর্থোপেডিক ও মেডিসিন বিশেষজ্ঞ চিকিৎসকবৃন্দ
                  </h2>
                  <p style={{ fontSize: 14.5, color: '#64748B' }}>
                    থেরাপির আগে বা সাথে বিশেষজ্ঞ ডাক্তারের পরামর্শ নিতে অনলাইনে সিরিয়াল দিন
                  </p>
                </div>
                <Link to="/all-doctors" className="sg-btn sg-btn--outline" style={{ minHeight: 38, fontSize: 13.5 }}>
                  সকল ডাক্তার <ArrowRight size={15} />
                </Link>
              </div>

              {loadingDocs ? (
                <div className="sg-card" style={{ textAlign: 'center', padding: 36, color: '#64748B' }}>
                  <Loader2 size={22} className="animate-spin" style={{ display: 'inline-block', marginBottom: 6 }} />
                  <div>বিশেষজ্ঞ ডাক্তার লোড হচ্ছে...</div>
                </div>
              ) : (
                <div className="ad-grid">
                  {relatedDoctors.map((doc) => (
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

            {/* FAQs */}
            <div>
              <h2 style={{ fontSize: 22, color: '#12366A', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
                <HelpCircle size={22} color="#0D7C73" /> ফিজিওথেরাপি ও হিজামা সম্পর্কে সাধারণ জিজ্ঞাসা
              </h2>
              <div className="sg-grid-2">
                {PHYSIO_HIJAMA_FAQS.map((faq, idx) => (
                  <div key={idx} className="sg-card">
                    <h3 style={{ fontSize: 16, color: '#12366A', marginBottom: 8 }}>{faq.q}</h3>
                    <p style={{ fontSize: 14.5, color: '#475569', lineHeight: 1.65 }}><LinkedPhoneText text={faq.a} /></p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <DiagnosticBookingModal
          isOpen={bookingModalOpen}
          onClose={() => setBookingModalOpen(false)}
          initialType="hospital_visit"
          initialServiceName={bookingServiceLabel}
        />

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
