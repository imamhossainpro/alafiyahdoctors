// src/components/diagnostics/HomeSamplePage.jsx
// ==================================================
// 🏠 Home Sample Collection Dedicated SEO & Booking Page (/home-sample-collection)
// ==================================================
import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Home,
  PhoneCall,
  MessageCircle,
  CheckCircle2,
  MapPin,
  Clock,
  ShieldCheck,
  ChevronRight,
  Loader2,
  CalendarCheck,
  Sparkles,
} from 'lucide-react';
import DiagnosticLayout from './DiagnosticLayout';
import { DIAGNOSTIC_TESTS } from '../../data/diagnosticsData';
import { submitDiagnosticBooking } from '../../services/diagnosticService';
import { getBDTodayString } from '../../utils/bdDate';
import {
  CHATTOGRAM_LOCAL_AREAS,
  getTestSlug,
  LAB_PHONE_DISPLAY,
  LAB_PHONE_TEL,
  WHATSAPP_NUMBER,
} from '../../data/seoGrowthData';
import { applyPageSEO } from '../../utils/seoMeta';
import './seoGrowthPages.css';

const POPULAR_HOME_CODES = [
  'HEM-001', // CBC with ESR
  'BIO-001', // FBS
  'BIO-004', // HbA1c
  'BIO-006', // Lipid Profile
  'BIO-008', // Serum Creatinine
  'HOR-001', // Serum TSH
  'HOR-003', // Vitamin D
  'IMM-001', // Dengue NS1
  'BIO-007', // Bilirubin / LFT
  'PAT-001', // Urine R/E
];

const TIME_SLOTS = [
  'সকাল (৮:৩০ - ১০:৩০ — খালি পেটে টেস্টের জন্য সেরা)',
  'বেলা (১০:৩০ - দুপুর ১:০০)',
  'বিকাল (৩:০০ - সন্ধ্যা ৬:০০)',
  'সন্ধ্যা (৬:০০ - রাত ৯:০০)',
];

export default function HomeSamplePage() {
  const [patientName, setPatientName] = useState('');
  const [mobile, setMobile] = useState('');
  const [areaName, setAreaName] = useState('বাকলিয়া');
  const [address, setAddress] = useState('');
  const [preferredDate, setPreferredDate] = useState(() => getBDTodayString());
  const [preferredTime, setPreferredTime] = useState(TIME_SLOTS[0]);
  const [selectedTests, setSelectedTests] = useState(['CBC with ESR']);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedBooking, setSubmittedBooking] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    applyPageSEO({
      title: 'বাসা থেকে রক্ত ও ল্যাব টেস্ট (হোম স্যাম্পল কালেকশন) চট্টগ্রাম | আল-আফিয়াহ হসপিটাল',
      description:
        'চট্টগ্রামের বাকলিয়া, চকবাজার, বহদ্দারহাট, চান্দগাঁও, মুরাদপুর, কোতোয়ালী ও আশেপাশের এলাকায় বাসা থেকে নিরাপদ রক্ত ও ইউরিন স্যাম্পল কালেকশন। একই দিনে অনলাইন রিপোর্ট। কল: ০১৮৯৮-৭৯২৩০৫।',
      path: '/home-sample-collection',
      keywords:
        'home sample collection chattogram, home blood test chittagong, বাসা থেকে রক্ত পরীক্ষা চট্টগ্রাম, al afiyah diagnostic home sample',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'MedicalClinic',
          name: 'Al-Afiyah Hospital Home Sample Collection — Chattogram',
          telephone: '+8801898792305',
          url: 'https://doctors.alafiyahhospital.com/home-sample-collection',
          areaServed: CHATTOGRAM_LOCAL_AREAS.map((a) => ({ '@type': 'Place', name: a.nameEn })),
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
          mainEntity: [
            {
              '@type': 'Question',
              name: 'চট্টগ্রামে হোম স্যাম্পল কালেকশন কীভাবে বুক করব?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: `এই পেজের ফর্মটি পূরণ করে অথবা সরাসরি ডায়াগনস্টিক হটলাইন ${LAB_PHONE_DISPLAY} নম্বরে কল করে বাসা থেকে স্যাম্পল কালেকশন বুক করতে পারবেন।`,
              },
            },
            {
              '@type': 'Question',
              name: 'হোম স্যাম্পল দেওয়ার পর রিপোর্ট কীভাবে পাব?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'বেশিরভাগ রুটিন পরীক্ষার রিপোর্ট একই দিনে রাত ৮টায় আমাদের অনলাইন রিপোর্ট পোর্টাল অথবা WhatsApp-এ পেয়ে যাবেন।',
              },
            },
          ],
        },
      ],
    });
  }, []);

  const popularTests = useMemo(
    () =>
      POPULAR_HOME_CODES.map((code) => DIAGNOSTIC_TESTS.find((t) => t.code === code)).filter(Boolean),
    []
  );

  const toggleTest = (name) => {
    setSelectedTests((prev) =>
      prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError('');
    try {
      const fullAddress = `${areaName} — ${address.trim()}`;
      const created = await submitDiagnosticBooking('alafiyah_main', {
        patientName,
        mobile,
        bookingType: 'home_sample',
        preferredDate,
        preferredTime,
        address: fullAddress,
        serviceName: 'হোম স্যাম্পল কালেকশন',
        selectedTests,
        notes,
      });
      setSubmittedBooking(created);
    } catch (err) {
      setError(err?.message || 'রিকোয়েস্ট পাঠাতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `আসসালামু আলাইকুম! আমি চট্টগ্রাম (${areaName}) থেকে হোম স্যাম্পল কালেকশন বুক করতে চাই। পরীক্ষা: ${selectedTests.join(', ') || 'প্রেসক্রিপশন অনুযায়ী'}`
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
              <Link to="/diagnostics">ডায়াগনস্টিক সেবা</Link>
              <ChevronRight size={14} />
              <span>হোম স্যাম্পল কালেকশন</span>
            </nav>

            <div className="sg-glass-pill">
              <Home size={15} />
              <span>চট্টগ্রামে নিরাপদ হোম ব্লাড ও ইউরিন টেস্ট সার্ভিস</span>
            </div>

            <h1 className="sg-hero-title">
              ঘরে বসেই রক্ত ও ল্যাব পরীক্ষা — একই দিনে নির্ভুল রিপোর্ট
            </h1>
            <p className="sg-hero-sub">
              বয়স্ক রোগী, গর্ভবতী মা, শিশু বা ব্যস্ত কর্মজীবীদের জন্য আল-আফিয়াহ হসপিটালের প্রশিক্ষিত ল্যাব টেকনোলজিস্ট সরাসরি আপনার বাসায় গিয়ে সম্পূর্ণ জীবাণুমুক্ত পদ্ধতিতে নমুনা সংগ্রহ করে নিয়ে আসবেন।
            </p>

            <div className="sg-btn-row">
              <a href="#home-booking-form" className="sg-btn sg-btn--teal">
                <CalendarCheck size={17} /> নিচে ফর্ম পূরণ করে বুক করুন
              </a>
              <a href={`tel:${LAB_PHONE_TEL}`} className="sg-btn sg-btn--navy">
                <PhoneCall size={16} /> সরাসরি কল: {LAB_PHONE_DISPLAY}
              </a>
              <a href={whatsappHref} target="_blank" rel="noreferrer" className="sg-btn sg-btn--whatsapp">
                <MessageCircle size={17} /> WhatsApp-এ প্রেসক্রিপশন পাঠান
              </a>
            </div>
          </div>
        </section>

        {/* 3-Step Visual Flow */}
        <section className="sg-section">
          <div className="af-wrap">
            <div className="sg-grid-3">
              <div className="sg-card">
                <div className="sg-icon-badge" style={{ marginBottom: 12, fontWeight: 800, fontSize: 16 }}>
                  ১
                </div>
                <h2 style={{ fontSize: 18, color: '#12366A', marginBottom: 6 }}>অনলাইন বা ফোনে বুকিং</h2>
                <p style={{ fontSize: 14.5, color: '#475569' }}>
                  আপনার নাম, মোবাইল নম্বর, ঠিকানা ও পছন্দের সময় (সকাল/বিকাল) জানিয়ে বুকিং কনফার্ম করুন।
                </p>
              </div>
              <div className="sg-card">
                <div className="sg-icon-badge sg-icon-badge--navy" style={{ marginBottom: 12, fontWeight: 800, fontSize: 16 }}>
                  ২
                </div>
                <h2 style={{ fontSize: 18, color: '#12366A', marginBottom: 6 }}>বাসায় নমুনা সংগ্রহ</h2>
                <p style={{ fontSize: 14.5, color: '#475569' }}>
                  আমাদের অভিজ্ঞ ফ্লেবোটমিস্ট ওয়ান-টাইম জীবাণুমুক্ত সিরিঞ্জ ও কোল্ড-চেইন বক্সসহ বাসায় এসে স্যাম্পল নেবেন।
                </p>
              </div>
              <div className="sg-card">
                <div className="sg-icon-badge sg-icon-badge--berry" style={{ marginBottom: 12, fontWeight: 800, fontSize: 16 }}>
                  ৩
                </div>
                <h2 style={{ fontSize: 18, color: '#12366A', marginBottom: 6 }}>একই দিনে অনলাইন রিপোর্ট</h2>
                <p style={{ fontSize: 14.5, color: '#475569' }}>
                  অটোমেটেড ল্যাবে পরীক্ষা শেষে একই দিনে রাত ৮টার মধ্যে অনলাইন পোর্টাল বা WhatsApp-এ রিপোর্ট পাবেন।
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Main 2-Col: Booking Form + Popular Tests & Coverage */}
        <section id="home-booking-form" className="sg-section">
          <div className="af-wrap">
            <div className="sg-two-col">
              {/* Left: Interactive Booking Form */}
              <div className="sg-card">
                <h2 className="sg-card-title">
                  <span className="sg-icon-badge">
                    <Home size={20} />
                  </span>
                  হোম স্যাম্পল কালেকশন বুকিং ফর্ম
                </h2>

                {submittedBooking ? (
                  <div className="sg-alert-teal" style={{ padding: 24 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                      <CheckCircle2 size={26} color="#0D7C73" />
                      <h3 style={{ fontSize: 20, color: '#12366A', margin: 0 }}>
                        আপনার হোম স্যাম্পল বুকিং রিকোয়েস্ট গৃহীত হয়েছে!
                      </h3>
                    </div>
                    <p style={{ fontSize: 15, color: '#334155', marginBottom: 14 }}>
                      ধন্যবাদ <strong>{submittedBooking.patientName}</strong>! আমাদের ডায়াগনস্টিক কোঅর্ডিনেটর শীঘ্রই আপনার <strong>{submittedBooking.mobile}</strong> নম্বরে কল করে সময় ও ফি কনফার্ম করবেন।
                    </p>
                    <div className="sg-btn-row">
                      <a href={`tel:${LAB_PHONE_TEL}`} className="sg-btn sg-btn--teal">
                        <PhoneCall size={15} /> জরুরি প্রয়োজনে কল: {LAB_PHONE_DISPLAY}
                      </a>
                      <button
                        type="button"
                        className="sg-btn sg-btn--outline"
                        onClick={() => {
                          setSubmittedBooking(null);
                          setPatientName('');
                          setMobile('');
                          setAddress('');
                          setNotes('');
                        }}
                      >
                        আরেকটি বুকিং করুন
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div className="sg-grid-2">
                      <div>
                        <label className="sg-label" htmlFor="hs-name">রোগীর নাম *</label>
                        <input
                          id="hs-name"
                          type="text"
                          required
                          value={patientName}
                          onChange={(e) => setPatientName(e.target.value)}
                          placeholder="রোগীর পূর্ণ নাম লিখুন"
                          className="sg-input"
                        />
                      </div>
                      <div>
                        <label className="sg-label" htmlFor="hs-mobile">মোবাইল নম্বর *</label>
                        <input
                          id="hs-mobile"
                          type="tel"
                          required
                          value={mobile}
                          onChange={(e) => setMobile(e.target.value)}
                          placeholder="018XXXXXXXX"
                          className="sg-input"
                        />
                      </div>
                    </div>

                    <div className="sg-grid-2">
                      <div>
                        <label className="sg-label" htmlFor="hs-area">চট্টগ্রামের এলাকা *</label>
                        <select
                          id="hs-area"
                          value={areaName}
                          onChange={(e) => setAreaName(e.target.value)}
                          className="sg-select"
                        >
                          {CHATTOGRAM_LOCAL_AREAS.map((a) => (
                            <option key={a.slug} value={a.nameBn}>
                              {a.nameBn}
                            </option>
                          ))}
                          <option value="চট্টগ্রাম অন্যান্য এলাকা">চট্টগ্রাম অন্যান্য এলাকা</option>
                        </select>
                      </div>
                      <div>
                        <label className="sg-label" htmlFor="hs-date">তারিখ নির্বাচন *</label>
                        <input
                          id="hs-date"
                          type="date"
                          required
                          min={getBDTodayString()}
                          value={preferredDate}
                          onChange={(e) => setPreferredDate(e.target.value)}
                          className="sg-input"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="sg-label" htmlFor="hs-time">পছন্দের সময় স্লট</label>
                      <select
                        id="hs-time"
                        value={preferredTime}
                        onChange={(e) => setPreferredTime(e.target.value)}
                        className="sg-select"
                      >
                        {TIME_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="sg-label" htmlFor="hs-address">বাসার পূর্ণ ঠিকানা (রোড, বাসা নং, ফ্ল্যাট) *</label>
                      <input
                        id="hs-address"
                        type="text"
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="যেমন: বাসা-১২, রোড-৩, বাকলিয়া এক্সেস রোড (ইলিট পার্কের পাশে)"
                        className="sg-input"
                      />
                    </div>

                    {/* Quick Test Checkboxes */}
                    <div>
                      <label className="sg-label">
                        কোন কোন পরীক্ষা করাতে চান? (একাধিক নির্বাচন করা যাবে)
                      </label>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {popularTests.map((t) => {
                          const active = selectedTests.includes(t.name);
                          return (
                            <button
                              key={t.code}
                              type="button"
                              onClick={() => toggleTest(t.name)}
                              style={{
                                padding: '7px 13px',
                                borderRadius: 999,
                                border: active ? '1.5px solid #0D7C73' : '1px solid #CBD5E1',
                                background: active ? '#ECFDF8' : '#FFFFFF',
                                color: active ? '#0F766E' : '#334155',
                                fontSize: 13.5,
                                fontWeight: 700,
                                cursor: 'pointer',
                                fontFamily: 'inherit',
                              }}
                            >
                              {active ? '✓ ' : '+ '}
                              {t.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="sg-label" htmlFor="hs-notes">অন্যান্য পরীক্ষা বা বিশেষ নির্দেশনা (ঐচ্ছিক)</label>
                      <textarea
                        id="hs-notes"
                        rows={2}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="প্রেসক্রিপশনে অন্য কোনো টেস্ট থাকলে এখানে লিখতে পারেন..."
                        className="sg-textarea"
                      />
                    </div>

                    {error && (
                      <div style={{ padding: '10px 14px', borderRadius: 10, background: '#FEF2F2', color: '#B91C1C', fontSize: 14, fontWeight: 600 }}>
                        {error}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="sg-btn sg-btn--teal"
                      style={{ width: '100%', minHeight: 48, fontSize: 16 }}
                    >
                      {submitting ? (
                        <>
                          <Loader2 size={18} className="animate-spin" /> বুকিং পাঠানো হচ্ছে...
                        </>
                      ) : (
                        <>
                          <CheckCircle2 size={18} /> হোম স্যাম্পল বুকিং কনফার্ম করুন
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>

              {/* Right Column: Coverage & Safety */}
              <aside style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div className="sg-card">
                  <h2 className="sg-card-title" style={{ fontSize: 18 }}>
                    <span className="sg-icon-badge sg-icon-badge--navy">
                      <MapPin size={19} />
                    </span>
                    চট্টগ্রাম শহর ও পার্শ্ববর্তী এলাকাসমূহ
                  </h2>
                  <p style={{ fontSize: 13.5, color: '#475569', marginBottom: 12 }}>
                    সমগ্র চট্টগ্রাম শহরের যেকোনো এলাকা থেকে হোম স্যাম্পল বুক করতে পারবেন — অন্যান্য এলাকার জন্য সরাসরি কল করুন।
                  </p>
                  <div className="sg-chip-grid" style={{ marginBottom: 14 }}>
                    {CHATTOGRAM_LOCAL_AREAS.map((a) => (
                      <Link key={a.slug} to={`/chattogram/${a.slug}`} className="sg-area-pill" style={{ fontSize: 13, padding: '6px 12px' }}>
                        <MapPin size={13} /> {a.nameBn}
                      </Link>
                    ))}
                  </div>
                  <p style={{ fontSize: 13.5, color: '#64748B' }}>
                    <Clock size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                    প্রতিদিন সকাল ৮:৩০ থেকে রাত ৯:০০ পর্যন্ত হোম স্যাম্পল কালেকশন বুক করা যায়।
                  </p>
                </div>

                <div className="sg-card">
                  <h2 className="sg-card-title" style={{ fontSize: 18 }}>
                    <span className="sg-icon-badge">
                      <ShieldCheck size={19} />
                    </span>
                    কেন আল-আফিয়াহ হোম স্যাম্পল?
                  </h2>
                  <ul className="sg-list">
                    <li>
                      <CheckCircle2 size={17} color="#0D7C73" style={{ flexShrink: 0, marginTop: 3 }} />
                      <span>১০০% জীবাণুমুক্ত ওয়ান-টাইম ভ্যাকুটেইনার ও সূঁচ ব্যবহার।</span>
                    </li>
                    <li>
                      <CheckCircle2 size={17} color="#0D7C73" style={{ flexShrink: 0, marginTop: 3 }} />
                      <span>খালি পেটের টেস্ট (FBS, Lipid Profile) সকাল ৮:৩০-এ বাসায় নেওয়া যায়।</span>
                    </li>
                    <li>
                      <CheckCircle2 size={17} color="#0D7C73" style={{ flexShrink: 0, marginTop: 3 }} />
                      <span>একই দিনে রাত ৮টায় অনলাইনে পিডিএফ রিপোর্ট ও ফ্রি বাংলা রিপোর্ট চেকার।</span>
                    </li>
                  </ul>
                  <div style={{ marginTop: 14, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {popularTests.slice(0, 4).map((t) => (
                      <Link
                        key={t.code}
                        to={`/test/${getTestSlug(t)}`}
                        style={{ fontSize: 12.5, color: '#0D7C73', fontWeight: 700, textDecoration: 'underline' }}
                      >
                        {t.name} বিস্তারিত
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="sg-alert-teal">
                  <div style={{ fontSize: 14.5, fontWeight: 700, color: '#12366A', marginBottom: 6 }}>
                    <Sparkles size={15} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                    রিপোর্ট পাওয়ার পর বাংলায় মান বুঝতে চান?
                  </div>
                  <Link to="/health-tools" style={{ color: '#0D7C73', fontWeight: 700, fontSize: 14 }}>
                    ফ্রি বাংলা ল্যাব রিপোর্ট ভ্যালু চেকার খুলুন →
                  </Link>
                </div>
              </aside>
            </div>
          </div>
        </section>
      </div>
    </DiagnosticLayout>
  );
}
