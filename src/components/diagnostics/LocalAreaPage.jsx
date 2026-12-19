// src/components/diagnostics/LocalAreaPage.jsx
// ==================================================
// 📍 Chattogram Hyper-Local Area SEO Landing Page (/chattogram/:areaSlug)
// ==================================================
import { useState, useEffect, useMemo } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Clock,
  Navigation,
  PhoneCall,
  CalendarPlus,
  Stethoscope,
  ShieldAlert,
  Baby,
  HeartHandshake,
  FlaskConical,
  Home,
  ChevronRight,
  User,
  CalendarDays,
  Loader2,
  ArrowRight,
  HelpCircle,
} from 'lucide-react';
import DiagnosticLayout from './DiagnosticLayout';
import { useHospital } from '../../context/HospitalContext';
import { fetchAllDoctors } from '../../services/allDoctorsService';
import {
  CHATTOGRAM_LOCAL_AREAS,
  findLocalAreaBySlug,
  CHAMBER_PHONE_1,
  CHAMBER_PHONE_2,
  LAB_PHONE_DISPLAY,
  LAB_PHONE_TEL,
  GOOGLE_REVIEW_URL,
} from '../../data/seoGrowthData';
import { applyPageSEO } from '../../utils/seoMeta';
import './seoGrowthPages.css';

export default function LocalAreaPage() {
  const { areaSlug } = useParams();
  const navigate = useNavigate();
  const { currentHospital } = useHospital();
  const hospitalId = currentHospital?.id || 'alafiyah_main';

  const area = useMemo(() => findLocalAreaBySlug(areaSlug), [areaSlug]);

  const [departments, setDepartments] = useState([]);
  const [selectedDept, setSelectedDept] = useState('all');
  const [loadingDocs, setLoadingDocs] = useState(true);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [areaSlug]);

  useEffect(() => {
    let active = true;
    fetchAllDoctors(hospitalId)
      .then((res) => {
        if (!active) return;
        setDepartments(res?.departments || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingDocs(false);
      });
    return () => {
      active = false;
    };
  }, [hospitalId]);

  const localFaqs = useMemo(() => {
    if (!area) return [];
    return [
      {
        q: `${area.nameBn} থেকে আল-আফিয়াহ হসপিটালে আসতে কত সময় লাগে?`,
        a: `${area.routeHintBn} সাধারণত ${area.travelTimeBn} সময়েই সহজে পৌঁছানো যায়।`,
      },
      {
        q: `${area.nameBn} এলাকায় কি বাসা থেকে রক্ত পরীক্ষার স্যাম্পল কালেকশন পাওয়া যায়?`,
        a: `হ্যাঁ, আমাদের প্রশিক্ষিত ল্যাব টেকনোলজিস্ট টিম চট্টগ্রাম শহরের বিভিন্ন এলাকায় হোম স্যাম্পল কালেকশন দিয়ে থাকে। বুক করতে ডায়াগনস্টিক হটলাইন ${LAB_PHONE_DISPLAY}-এ কল করুন বা অনলাইনে রিকোয়েস্ট পাঠান।`,
      },
      {
        q: 'ডাক্তার দেখানোর জন্য কি আগে থেকে অনলাইনে সিরিয়াল নেওয়া যাবে?',
        a: `অবশ্যই! আমাদের ওয়েবসাইট থেকে মাত্র ৩০ সেকেন্ডে আপনার পছন্দের বিশেষজ্ঞ ডাক্তারের সিরিয়াল বুক করতে পারবেন অথবা ${CHAMBER_PHONE_1} নম্বরে কল করতে পারবেন।`,
      },
      {
        q: 'জরুরি বিভাগ ও NICU কি ২৪ ঘণ্টা খোলা থাকে?',
        a: 'হ্যাঁ, আল-আফিয়াহ হসপিটালের জরুরি বিভাগ, আধুনিক NICU ইউনিট, প্রসূতি ডেলিভারি এবং জরুরি ল্যাব পরীক্ষা ২৪/৭ খোলা থাকে।',
      },
    ];
  }, [area]);

  useEffect(() => {
    if (!area) return;
    applyPageSEO({
      title: area.seoTitle,
      description: area.seoDesc,
      path: `/chattogram/${area.slug}`,
      keywords: area.keywords,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'MedicalClinic',
          name: 'Al-Afiyah Hospital & Diagnostic Centre Ltd.',
          description: area.seoDesc,
          url: `https://doctors.alafiyahhospital.com/chattogram/${area.slug}`,
          telephone: '+8801886776512',
          areaServed: { '@type': 'Place', name: area.nameEn },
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
          mainEntity: localFaqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        },
      ],
    });
  }, [area, localFaqs]);

  const visibleDoctors = useMemo(() => {
    const list = [];
    departments.forEach((dept) => {
      if (selectedDept !== 'all' && dept.id !== selectedDept) return;
      (dept.doctors || []).forEach((doc) => list.push(doc));
    });
    return list.slice(0, 12);
  }, [departments, selectedDept]);

  if (!area) {
    return (
      <DiagnosticLayout>
        <div className="sg-page">
          <div className="af-wrap" style={{ padding: '72px 24px', textAlign: 'center' }}>
            <h1 className="sg-hero-title">এলাকার তথ্য পাওয়া যায়নি</h1>
            <p className="sg-hero-sub" style={{ margin: '0 auto 24px' }}>
              নিচে চট্টগ্রামের প্রধান এলাকাসমূহ থেকে আপনার এলাকা নির্বাচন করুন।
            </p>
            <div className="sg-chip-grid" style={{ justifyContent: 'center' }}>
              {CHATTOGRAM_LOCAL_AREAS.map((a) => (
                <Link key={a.slug} to={`/chattogram/${a.slug}`} className="sg-area-pill">
                  <MapPin size={14} /> {a.nameBn}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </DiagnosticLayout>
    );
  }

  return (
    <DiagnosticLayout>
      <div className="sg-page">
        {/* Hero */}
        <section className="sg-hero">
          <div className="af-wrap">
            <nav className="sg-breadcrumb" aria-label="Breadcrumb">
              <Link to="/">হোম</Link>
              <ChevronRight size={14} />
              <span>চট্টগ্রাম সেবা এলাকা</span>
              <ChevronRight size={14} />
              <span>{area.nameBn}</span>
            </nav>

            <div className="sg-glass-pill">
              <MapPin size={15} />
              <span>{area.distanceBn} · সময়: {area.travelTimeBn}</span>
            </div>

            <h1 className="sg-hero-title">
              {area.nameBn} এলাকার রোগীদের জন্য আল-আফিয়াহ হসপিটাল ও ডায়াগনস্টিক সেন্টার
            </h1>

            <p className="sg-hero-sub">{area.introBn}</p>

            <div className="sg-meta-row">
              <span className="sg-meta-chip sg-meta-chip--teal">
                <Clock size={15} /> যাতায়াত সময়: {area.travelTimeBn}
              </span>
              <span className="sg-meta-chip sg-meta-chip--navy">
                <Navigation size={15} /> কাছাকাছি: {area.landmarksBn}
              </span>
            </div>

            <div className="sg-btn-row">
              <Link to="/booking" className="sg-btn sg-btn--teal">
                <CalendarPlus size={17} /> অনলাইনে সিরিয়াল নিন
              </Link>
              <Link to="/home-sample-collection" className="sg-btn sg-btn--navy">
                <Home size={17} /> হোম স্যাম্পল কালেকশন
              </Link>
              <a href={GOOGLE_REVIEW_URL} target="_blank" rel="noreferrer" className="sg-btn sg-btn--outline">
                <Navigation size={16} /> Google Maps ডিরেকশন
              </a>
              <a href="tel:01886776512" className="sg-btn sg-btn--outline">
                <PhoneCall size={16} /> {CHAMBER_PHONE_1}
              </a>
            </div>
          </div>
        </section>

        {/* Core 4 Highlights */}
        <section className="sg-section">
          <div className="af-wrap">
            <div className="sg-grid-4">
              <div className="sg-card" style={{ borderLeft: '4px solid #DC2626' }}>
                <div className="sg-icon-badge sg-icon-badge--red" style={{ marginBottom: 10 }}>
                  <ShieldAlert size={20} />
                </div>
                <h2 style={{ fontSize: 17, color: '#12366A', marginBottom: 6 }}>২৪/৭ জরুরি বিভাগ</h2>
                <p style={{ fontSize: 13.5, color: '#475569' }}>
                  দিনরাত ২৪ ঘণ্টা অভিজ্ঞ মেডিকেল অফিসার ও ইমার্জেন্সি ট্রমা কেয়ার।
                </p>
              </div>
              <div className="sg-card" style={{ borderLeft: '4px solid #B8256E' }}>
                <div className="sg-icon-badge sg-icon-badge--berry" style={{ marginBottom: 10 }}>
                  <HeartHandshake size={20} />
                </div>
                <h2 style={{ fontSize: 17, color: '#12366A', marginBottom: 6 }}>মহিলা গাইনী ও ডেলিভারি</h2>
                <p style={{ fontSize: 13.5, color: '#475569' }}>
                  সম্পূর্ণ পর্দার সাথে মহিলা গাইনী বিশেষজ্ঞ ও নিরাপদ নরমাল/সিজারিয়ান ডেলিভারি।
                </p>
              </div>
              <div className="sg-card" style={{ borderLeft: '4px solid #0D7C73' }}>
                <div className="sg-icon-badge" style={{ marginBottom: 10 }}>
                  <Baby size={20} />
                </div>
                <h2 style={{ fontSize: 17, color: '#12366A', marginBottom: 6 }}>আধুনিক NICU ইউনিট</h2>
                <p style={{ fontSize: 13.5, color: '#475569' }}>
                  অপরিণত ও অসুস্থ নবজাতকের জন্য ২৪ ঘণ্টা নিবিড় পরিচর্যা (NICU)।
                </p>
              </div>
              <div className="sg-card" style={{ borderLeft: '4px solid #12366A' }}>
                <div className="sg-icon-badge sg-icon-badge--navy" style={{ marginBottom: 10 }}>
                  <FlaskConical size={20} />
                </div>
                <h2 style={{ fontSize: 17, color: '#12366A', marginBottom: 6 }}>একই দিনে ল্যাব রিপোর্ট</h2>
                <p style={{ fontSize: 13.5, color: '#475569' }}>
                  অটোমেটেড ল্যাব, 4D USG, ডিজিটাল X-Ray, ECG এবং হোম স্যাম্পল কালেকশন।
                </p>
              </div>
            </div>

            {/* Route Guide Card */}
            <div className="sg-alert-teal" style={{ marginTop: 24, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
              <div style={{ maxWidth: 740 }}>
                <h2 style={{ fontSize: 17.5, color: '#12366A', marginBottom: 4 }}>
                  কীভাবে {area.nameBn} থেকে আল-আফিয়াহ হসপিটালে আসবেন?
                </h2>
                <p style={{ fontSize: 14.5, color: '#334155' }}>
                  {area.routeHintBn} · হসপিটাল ঠিকানা: বাকলিয়া এক্সেস রোড, বাকলিয়া, চট্টগ্রাম।
                </p>
              </div>
              <a href={`tel:${LAB_PHONE_TEL}`} className="sg-btn sg-btn--teal">
                <PhoneCall size={16} /> ল্যাব কল: {LAB_PHONE_DISPLAY}
              </a>
            </div>
          </div>
        </section>

        {/* Live Firestore Doctors */}
        <section className="sg-section">
          <div className="af-wrap">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
              <div>
                <h2 style={{ fontSize: 23, color: '#12366A', marginBottom: 4 }}>
                  আমাদের বিশেষজ্ঞ ডাক্তারবৃন্দ
                </h2>
                <p style={{ fontSize: 14.5, color: '#64748B' }}>
                  {area.nameBn} থেকে অনলাইনে সিরিয়াল বুক করুন — লাইভ ডক্টরস প্যানেল থেকে আপডেটকৃত
                </p>
              </div>
              <Link to="/all-doctors" className="sg-btn sg-btn--outline" style={{ minHeight: 38, fontSize: 13.5 }}>
                সকল ডাক্তার দেখুন <ArrowRight size={15} />
              </Link>
            </div>

            {/* Dept Filter Pills */}
            {departments.length > 0 && (
              <div className="sg-chip-grid" style={{ marginBottom: 20 }}>
                <button
                  type="button"
                  className={`sg-area-pill ${selectedDept === 'all' ? 'sg-area-pill--active' : ''}`}
                  onClick={() => setSelectedDept('all')}
                  style={{ cursor: 'pointer' }}
                >
                  সব বিভাগ
                </button>
                {departments.slice(0, 10).map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    className={`sg-area-pill ${selectedDept === d.id ? 'sg-area-pill--active' : ''}`}
                    onClick={() => setSelectedDept(d.id)}
                    style={{ cursor: 'pointer' }}
                  >
                    {d.name} ({d.doctors?.length || 0})
                  </button>
                ))}
              </div>
            )}

            {loadingDocs ? (
              <div className="sg-card" style={{ textAlign: 'center', padding: 40, color: '#64748B' }}>
                <Loader2 size={24} className="animate-spin" style={{ display: 'inline-block', marginBottom: 8 }} />
                <div>বিশেষজ্ঞ ডাক্তারদের তালিকা লোড হচ্ছে...</div>
              </div>
            ) : (
              <div className="sg-grid-3">
                {visibleDoctors.map((doc) => (
                  <article key={doc.id} className="sg-doc-card">
                    <div className="sg-doc-strip" />
                    <div className="sg-doc-body">
                      <div className="sg-doc-top">
                        {doc.photo ? (
                          <img src={doc.photo} alt={doc.name} className="sg-doc-avatar" loading="lazy" />
                        ) : (
                          <div className="sg-doc-avatar">
                            <Stethoscope size={24} />
                          </div>
                        )}
                        <span className="sg-doc-dept">{doc.deptName}</span>
                      </div>
                      <h3 className="sg-doc-name">{doc.name}</h3>
                      {doc.degree && <p className="sg-doc-deg">{doc.degree}</p>}
                      {doc.specialty && <p className="sg-doc-spec">{doc.specialty}</p>}
                    </div>
                    <div className="sg-doc-foot">
                      <div className="sg-doc-days">
                        <CalendarDays size={14} color="#0D7C73" />
                        <span>চেম্বার: {(doc.chamberDays || []).join(', ')}</span>
                      </div>
                      <div className="sg-doc-actions">
                        <button
                          type="button"
                          className="sg-btn sg-btn--navy"
                          style={{ flex: 1, minHeight: 38, padding: '6px 12px', fontSize: 13.5 }}
                          onClick={() => navigate(`/booking/${doc.id}`)}
                        >
                          <CalendarPlus size={14} /> সিরিয়াল নিন
                        </button>
                        <Link
                          to={`/dr/${doc.id}`}
                          className="sg-btn sg-btn--outline"
                          style={{ minHeight: 38, padding: '6px 12px', fontSize: 13.5 }}
                        >
                          <User size={14} /> প্রোফাইল
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Local FAQs */}
        <section className="sg-section">
          <div className="af-wrap">
            <h2 style={{ fontSize: 22, color: '#12366A', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
              <HelpCircle size={22} color="#0D7C73" /> {area.nameBn} থেকে রোগীদের সাধারণ জিজ্ঞাসা
            </h2>
            <div className="sg-grid-2">
              {localFaqs.map((faq, idx) => (
                <div key={idx} className="sg-card">
                  <h3 style={{ fontSize: 16, color: '#12366A', marginBottom: 8 }}>{faq.q}</h3>
                  <p style={{ fontSize: 14.5, color: '#475569', lineHeight: 1.65 }}>{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Cross-Area Internal SEO Links */}
        <section className="sg-section">
          <div className="af-wrap">
            <div className="sg-card">
              <h2 style={{ fontSize: 18.5, color: '#12366A', marginBottom: 12 }}>
                চট্টগ্রামের অন্যান্য এলাকার সেবা তথ্য
              </h2>
              <div className="sg-chip-grid">
                {CHATTOGRAM_LOCAL_AREAS.map((other) => (
                  <Link
                    key={other.slug}
                    to={`/chattogram/${other.slug}`}
                    className={`sg-area-pill ${other.slug === area.slug ? 'sg-area-pill--active' : ''}`}
                  >
                    <MapPin size={14} /> {other.nameBn}
                  </Link>
                ))}
              </div>
              <div style={{ marginTop: 16, fontSize: 13.5, color: '#64748B' }}>
                ডাক্তার সিরিয়াল হটলাইন: <strong>{CHAMBER_PHONE_1}</strong> · <strong>{CHAMBER_PHONE_2}</strong> | রিসিপশন, ডায়াগনস্টিক ও ল্যাব: <strong>{LAB_PHONE_DISPLAY}</strong>
              </div>
            </div>
          </div>
        </section>
      </div>
    </DiagnosticLayout>
  );
}
