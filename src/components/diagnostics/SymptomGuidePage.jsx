// src/components/diagnostics/SymptomGuidePage.jsx
// ==================================================
// 🩺 Bangla Symptoms & Disease Guide Hub (/symptoms) + Detail (/symptoms/:slug)
// ==================================================
import { useState, useEffect, useMemo } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  Stethoscope,
  Search,
  AlertTriangle,
  CheckCircle2,
  HeartPulse,
  FlaskConical,
  PhoneCall,
  CalendarPlus,
  CalendarDays,
  User,
  ChevronRight,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Sparkles,
} from 'lucide-react';
import DiagnosticLayout from './DiagnosticLayout';
import { useHospital } from '../../context/HospitalContext';
import { fetchAllDoctors } from '../../services/allDoctorsService';
import { DIAGNOSTIC_TESTS } from '../../data/diagnosticsData';
import {
  SYMPTOM_GUIDES,
  findSymptomGuideBySlug,
  getTestSlug,
  CHAMBER_PHONE_1,
  CHAMBER_PHONE_2,
  LAB_PHONE_DISPLAY,
  LAB_PHONE_TEL,
} from '../../data/seoGrowthData';
import { applyPageSEO } from '../../utils/seoMeta';
import './seoGrowthPages.css';

export default function SymptomGuidePage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { currentHospital } = useHospital();
  const hospitalId = currentHospital?.id || 'alafiyah_main';

  const guide = useMemo(() => (slug ? findSymptomGuideBySlug(slug) : null), [slug]);
  const [searchQuery, setSearchQuery] = useState('');
  const [departments, setDepartments] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(Boolean(slug));

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  useEffect(() => {
    if (!slug) return;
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
  }, [hospitalId, slug]);

  // SEO Meta for Hub or Detail
  useEffect(() => {
    if (!slug) {
      applyPageSEO({
        title: 'বাংলা রোগ ও লক্ষণ গাইড — কোন লক্ষণে কোন ডাক্তার দেখাবেন | আল-আফিয়াহ হসপিটাল চট্টগ্রাম',
        description:
          'ডেঙ্গু জ্বর, গর্ভকালীন যত্ন, শিশুর নিউমোনিয়া, বুকে ব্যথা, থাইরয়েড, ডায়াবেটিস, গ্যাস্ট্রিক, কোমর ব্যথা ও জন্ডিসের লক্ষণ, জরুরি পরীক্ষা এবং চট্টগ্রামে বিশেষজ্ঞ ডাক্তার বুকিং গাইড।',
        path: '/symptoms',
        keywords:
          'রোগ ও লক্ষণ গাইড বাংলা, ডেঙ্গু জ্বরের লক্ষণ, থাইরয়েড লক্ষণ, বুকে ব্যথা, ডায়াবেটিস লক্ষণ, কোন লক্ষণে কোন ডাক্তার চট্টগ্রাম',
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'বাংলা রোগ ও লক্ষণ গাইড — আল-আফিয়াহ হসপিটাল',
          url: 'https://doctors.alafiyahhospital.com/symptoms',
        },
      });
      return;
    }

    if (guide) {
      applyPageSEO({
        title: `${guide.titleBn} | আল-আফিয়াহ হসপিটাল চট্টগ্রাম`,
        description: guide.seoDesc,
        path: `/symptoms/${guide.slug}`,
        keywords: `${guide.shortTitleBn}, ${guide.categoryBn}, আল-আফিয়াহ হসপিটাল চট্টগ্রাম`,
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'MedicalWebPage',
            name: guide.titleBn,
            description: guide.seoDesc,
            url: `https://doctors.alafiyahhospital.com/symptoms/${guide.slug}`,
            inLanguage: 'bn-BD',
            publisher: {
              '@type': 'Hospital',
              name: 'Al-Afiyah Hospital & Diagnostic Centre Ltd.',
            },
          },
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: [
              {
                '@type': 'Question',
                name: `${guide.shortTitleBn}-এর প্রধান লক্ষণগুলো কী কী?`,
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: guide.symptomsBn.join('। ') + '।',
                },
              },
              {
                '@type': 'Question',
                name: `${guide.shortTitleBn} হলে কখন জরুরি বিভাগে যেতে হবে?`,
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: guide.redFlagsBn.join('। ') + '।',
                },
              },
            ],
          },
        ],
      });
    }
  }, [slug, guide]);

  const filteredGuides = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return SYMPTOM_GUIDES;
    return SYMPTOM_GUIDES.filter((g) => {
      const hay = `${g.titleBn} ${g.shortTitleBn} ${g.categoryBn} ${g.summaryBn} ${g.symptomsBn.join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [searchQuery]);

  const matchedDoctors = useMemo(() => {
    if (!guide || departments.length === 0) return [];
    const kws = (guide.deptKeywords || []).map((k) => k.toLowerCase());
    const matched = [];
    departments.forEach((dept) => {
      const deptName = String(dept.name || '').toLowerCase();
      const deptMatch = kws.some((kw) => deptName.includes(kw));
      (dept.doctors || []).forEach((doc) => {
        const docText = `${doc.name || ''} ${doc.specialty || ''} ${doc.degree || ''}`.toLowerCase();
        if (deptMatch || kws.some((kw) => docText.includes(kw))) {
          matched.push(doc);
        }
      });
    });
    if (matched.length > 0) return matched.slice(0, 6);
    // Graceful fallback: first 6 active doctors
    const fallback = [];
    departments.forEach((d) => (d.doctors || []).forEach((doc) => fallback.push(doc)));
    return fallback.slice(0, 6);
  }, [guide, departments]);

  const recommendedTests = useMemo(() => {
    if (!guide) return [];
    return (guide.recommendedTestCodes || [])
      .map((code) => DIAGNOSTIC_TESTS.find((t) => t.code === code))
      .filter(Boolean);
  }, [guide]);

  // ---- HUB VIEW (/symptoms) ----
  if (!slug) {
    return (
      <DiagnosticLayout>
        <div className="sg-page">
          <section className="sg-hero">
            <div className="af-wrap">
              <nav className="sg-breadcrumb" aria-label="Breadcrumb">
                <Link to="/">হোম</Link>
                <ChevronRight size={14} />
                <span>রোগ ও লক্ষণ গাইড</span>
              </nav>

              <div className="sg-glass-pill">
                <HeartPulse size={15} />
                <span>চিকিৎসক-পর্যালোচিত বাংলা স্বাস্থ্য গাইড</span>
              </div>

              <h1 className="sg-hero-title">
                কোন লক্ষণে কোন ডাক্তার ও কোন পরীক্ষা করাবেন?
              </h1>
              <p className="sg-hero-sub">
                জ্বর, গর্ভকালীন যত্ন, শিশুর নিউমোনিয়া, বুকে ব্যথা, থাইরয়েড, ডায়াবেটিস বা জন্ডিস — আপনার উপসর্গ অনুযায়ী সঠিক বাংলা গাইড, জরুরি বিপদচিহ্ন, প্রয়োজনীয় ল্যাব টেস্ট এবং সংশ্লিষ্ট বিশেষজ্ঞ ডাক্তার খুঁজুন।
              </p>

              {/* Search Bar */}
              <div style={{ maxWidth: 520, position: 'relative' }}>
                <Search
                  size={18}
                  color="#64748B"
                  style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="লক্ষণ বা রোগের নাম লিখুন (যেমন: ডেঙ্গু, থাইরয়েড, গ্যাস্ট্রিক)..."
                  className="sg-input"
                  style={{ paddingLeft: 44, borderRadius: 999, height: 48, boxShadow: '0 6px 20px rgba(15,23,42,0.06)' }}
                />
              </div>
            </div>
          </section>

          <section className="sg-section">
            <div className="af-wrap">
              <div className="sg-grid-3">
                {filteredGuides.map((g) => (
                  <Link key={g.slug} to={`/symptoms/${g.slug}`} className="sg-sym-card">
                    <span
                      style={{
                        display: 'inline-block',
                        alignSelf: 'flex-start',
                        padding: '4px 11px',
                        borderRadius: 999,
                        fontSize: 12,
                        fontWeight: 700,
                        background: `${g.color}14`,
                        color: g.color,
                        marginBottom: 10,
                      }}
                    >
                      {g.categoryBn}
                    </span>
                    <h2 style={{ fontSize: 18, color: '#12366A', marginBottom: 8 }}>{g.titleBn}</h2>
                    <p style={{ fontSize: 14, color: '#475569', lineHeight: 1.65, marginBottom: 16 }}>
                      {g.summaryBn}
                    </p>
                    <span
                      style={{
                        marginTop: 'auto',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        fontSize: 14,
                        fontWeight: 700,
                        color: '#0D7C73',
                      }}
                    >
                      বিস্তারিত লক্ষণ ও ডাক্তার দেখুন <ArrowRight size={15} />
                    </span>
                  </Link>
                ))}
              </div>

              {filteredGuides.length === 0 && (
                <div className="sg-card" style={{ textAlign: 'center', padding: 40 }}>
                  <p style={{ color: '#475569', marginBottom: 14 }}>
                    “{searchQuery}” নামে কোনো গাইড পাওয়া যায়নি।
                  </p>
                  <button type="button" className="sg-btn sg-btn--teal" onClick={() => setSearchQuery('')}>
                    সব গাইড দেখুন
                  </button>
                </div>
              )}

              {/* Bottom CTA to Health Tools */}
              <div className="sg-alert-teal" style={{ marginTop: 32, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                <div>
                  <h2 style={{ fontSize: 18.5, color: '#12366A', marginBottom: 4 }}>
                    হাতে ল্যাব রিপোর্ট আছে? ফ্রি বাংলা ভ্যালু চেকার দিয়ে যাচাই করুন
                  </h2>
                  <p style={{ fontSize: 14.5, color: '#334155' }}>
                    হিমোগ্লোবিন, ব্লাড সুগার, HbA1c, TSH, ক্রিয়েটিনিন, প্লেটলেট, কোলেস্টেরল ও বিলিরুবিন তাৎক্ষণিক বাংলায় বুঝুন।
                  </p>
                </div>
                <Link to="/health-tools" className="sg-btn sg-btn--teal">
                  <Sparkles size={16} /> হেলথ ক্যালকুলেটর ও রিপোর্ট চেকার →
                </Link>
              </div>
            </div>
          </section>
        </div>
      </DiagnosticLayout>
    );
  }

  // ---- NOT FOUND ----
  if (!guide) {
    return (
      <DiagnosticLayout>
        <div className="sg-page">
          <div className="af-wrap" style={{ padding: '72px 24px', textAlign: 'center' }}>
            <h1 className="sg-hero-title">স্বাস্থ্য গাইডটি পাওয়া যায়নি</h1>
            <button type="button" className="sg-btn sg-btn--teal" onClick={() => navigate('/symptoms')}>
              <ArrowLeft size={16} /> সকল রোগ ও লক্ষণ গাইড দেখুন
            </button>
          </div>
        </div>
      </DiagnosticLayout>
    );
  }

  // ---- DETAIL VIEW (/symptoms/:slug) ----
  const otherGuides = SYMPTOM_GUIDES.filter((g) => g.slug !== guide.slug).slice(0, 6);

  return (
    <DiagnosticLayout>
      <div className="sg-page">
        <section className="sg-hero">
          <div className="af-wrap">
            <nav className="sg-breadcrumb" aria-label="Breadcrumb">
              <Link to="/">হোম</Link>
              <ChevronRight size={14} />
              <Link to="/symptoms">রোগ ও লক্ষণ গাইড</Link>
              <ChevronRight size={14} />
              <span>{guide.shortTitleBn}</span>
            </nav>

            <div className="sg-glass-pill" style={{ color: guide.color, borderColor: `${guide.color}38` }}>
              <HeartPulse size={15} />
              <span>{guide.categoryBn}</span>
            </div>

            <h1 className="sg-hero-title">{guide.titleBn}</h1>
            <p className="sg-hero-sub">{guide.summaryBn}</p>

            <div className="sg-btn-row">
              <Link to="/booking" className="sg-btn sg-btn--teal">
                <CalendarPlus size={17} /> বিশেষজ্ঞ ডাক্তার সিরিয়াল নিন
              </Link>
              <Link to="/home-sample-collection" className="sg-btn sg-btn--navy">
                <FlaskConical size={16} /> হোম স্যাম্পল ল্যাব টেস্ট
              </Link>
              <a href="tel:01886776512" className="sg-btn sg-btn--outline">
                <PhoneCall size={16} /> জরুরি হটলাইন: {CHAMBER_PHONE_1}
              </a>
            </div>
          </div>
        </section>

        <section className="sg-section">
          <div className="af-wrap">
            <div className="sg-two-col">
              {/* Left Main Content */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                {/* Symptoms Checklist */}
                <div className="sg-card">
                  <h2 className="sg-card-title">
                    <span className="sg-icon-badge">
                      <CheckCircle2 size={20} />
                    </span>
                    সাধারণ লক্ষণসমূহ (Symptoms)
                  </h2>
                  <ul className="sg-list">
                    {guide.symptomsBn.map((s, i) => (
                      <li key={i}>
                        <CheckCircle2 size={18} color="#0D7C73" style={{ flexShrink: 0, marginTop: 3 }} />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Red Flags Emergency Alert */}
                <div className="sg-alert-red">
                  <h2 style={{ fontSize: 18.5, color: '#991B1B', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                    <AlertTriangle size={20} color="#DC2626" /> বিপদচিহ্ন — কখন দেরি না করে জরুরি বিভাগে আসবেন?
                  </h2>
                  <ul className="sg-list">
                    {guide.redFlagsBn.map((rf, i) => (
                      <li key={i} style={{ color: '#7F1D1D' }}>
                        <AlertTriangle size={16} color="#DC2626" style={{ flexShrink: 0, marginTop: 4 }} />
                        <span>{rf}</span>
                      </li>
                    ))}
                  </ul>
                  <div style={{ marginTop: 14, fontSize: 13.5, fontWeight: 700, color: '#991B1B' }}>
                    ২৪/৭ জরুরি বিভাগ (আল-আফিয়াহ হসপিটাল, বাকলিয়া): {CHAMBER_PHONE_1} · {CHAMBER_PHONE_2}
                  </div>
                </div>

                {/* Home Care & Prevention Tips */}
                <div className="sg-card">
                  <h2 className="sg-card-title">
                    <span className="sg-icon-badge sg-icon-badge--navy">
                      <HeartPulse size={20} />
                    </span>
                    প্রাথমিক করণীয় ও প্রতিরোধ পরামর্শ
                  </h2>
                  <ul className="sg-list">
                    {guide.tipsBn.map((tip, i) => (
                      <li key={i}>
                        <CheckCircle2 size={18} color="#12366A" style={{ flexShrink: 0, marginTop: 3 }} />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Right Sidebar: Recommended Tests + Quick Help */}
              <aside style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                {recommendedTests.length > 0 && (
                  <div className="sg-card sg-card--sticky">
                    <h2 className="sg-card-title" style={{ fontSize: 18 }}>
                      <span className="sg-icon-badge">
                        <FlaskConical size={19} />
                      </span>
                      প্রয়োজনীয় ডায়াগনস্টিক পরীক্ষা
                    </h2>
                    <p style={{ fontSize: 13.5, color: '#64748B', marginBottom: 14 }}>
                      চিকিৎসকের পরামর্শ অনুযায়ী নিচের পরীক্ষাগুলো আমাদের আধুনিক ল্যাবে একই দিনে করাতে পারবেন:
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {recommendedTests.map((t) => (
                        <Link
                          key={t.code}
                          to={`/test/${getTestSlug(t)}`}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: 10,
                            padding: '12px 14px',
                            borderRadius: 12,
                            background: '#F8FAFC',
                            border: '1px solid #E2E8F0',
                            textDecoration: 'none',
                            color: '#12366A',
                            fontWeight: 700,
                            fontSize: 14,
                          }}
                        >
                          <div>
                            <div>{t.name}</div>
                            <div style={{ fontSize: 12.5, fontWeight: 500, color: '#64748B' }}>
                              {t.nameBn} · {t.fasting ? 'খালি পেটে' : 'যেকোনো সময়'}
                            </div>
                          </div>
                          <ArrowRight size={16} color="#0D7C73" style={{ flexShrink: 0 }} />
                        </Link>
                      ))}
                    </div>
                    <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <Link to="/home-sample-collection" className="sg-btn sg-btn--teal" style={{ width: '100%' }}>
                        বাসা থেকে স্যাম্পল দিন
                      </Link>
                      <a href={`tel:${LAB_PHONE_TEL}`} className="sg-btn sg-btn--outline" style={{ width: '100%' }}>
                        <PhoneCall size={15} /> ল্যাব কল: {LAB_PHONE_DISPLAY}
                      </a>
                    </div>
                  </div>
                )}
              </aside>
            </div>

            {/* Live Matched Specialist Doctors */}
            <div style={{ marginTop: 40 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
                <div>
                  <h2 style={{ fontSize: 22, color: '#12366A', marginBottom: 4 }}>
                    {guide.shortTitleBn}-এর জন্য আল-আফিয়াহ হসপিটালের বিশেষজ্ঞ ডাক্তারবৃন্দ
                  </h2>
                  <p style={{ fontSize: 14.5, color: '#64748B' }}>
                    সরাসরি অনলাইনে সিরিয়াল বুক করুন বা ডাক্তারের সম্পূর্ণ প্রোফাইল দেখুন
                  </p>
                </div>
                <Link to="/all-doctors" className="sg-btn sg-btn--outline" style={{ minHeight: 38, fontSize: 13.5 }}>
                  সকল ডাক্তার <ArrowRight size={15} />
                </Link>
              </div>

              {loadingDocs ? (
                <div className="sg-card" style={{ textAlign: 'center', padding: 36, color: '#64748B' }}>
                  <Loader2 size={22} className="animate-spin" style={{ display: 'inline-block', marginBottom: 6 }} />
                  <div>সংশ্লিষ্ট বিশেষজ্ঞ ডাক্তার লোড হচ্ছে...</div>
                </div>
              ) : (
                <div className="sg-grid-3">
                  {matchedDoctors.map((doc) => (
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

            {/* Other Guides */}
            <div style={{ marginTop: 36 }}>
              <h2 style={{ fontSize: 19, color: '#12366A', marginBottom: 14 }}>অন্যান্য রোগ ও লক্ষণ গাইড</h2>
              <div className="sg-chip-grid">
                {otherGuides.map((og) => (
                  <Link key={og.slug} to={`/symptoms/${og.slug}`} className="sg-area-pill">
                    {og.shortTitleBn}
                  </Link>
                ))}
                <Link to="/symptoms" className="sg-area-pill sg-area-pill--active">
                  সব ১২টি গাইড দেখুন →
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </DiagnosticLayout>
  );
}
