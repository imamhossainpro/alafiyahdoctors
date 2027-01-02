// src/components/diagnostics/TestDetailPage.jsx
// ==================================================
// 🧪 Dedicated Diagnostic Test SEO Detail Page (/test/:slug)
// ==================================================
import { useState, useEffect, useMemo } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  FlaskConical,
  Clock,
  Droplets,
  Home,
  PhoneCall,
  CalendarCheck,
  MessageCircle,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  ArrowLeft,
  ArrowRight,
  HelpCircle,
  ShieldCheck,
  Stethoscope,
  Sparkles,
} from 'lucide-react';
import DiagnosticLayout, { DiagnosticBookingModal } from './DiagnosticLayout';
import LinkedPhoneText, { MapAddressLink } from '../ui/LinkedPhoneText';
import {
  getDiagnosticSettings,
  resolveDiagnosticCatalog,
} from '../../services/diagnosticService';
import {
  findTestBySlug,
  getTestSlug,
  LAB_PHONE_DISPLAY,
  LAB_PHONE_TEL,
  WHATSAPP_NUMBER,
} from '../../data/seoGrowthData';
import { applyPageSEO } from '../../utils/seoMeta';
import './seoGrowthPages.css';

export default function TestDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [catalog, setCatalog] = useState(() => resolveDiagnosticCatalog());
  const [bookingModal, setBookingModal] = useState({ open: false, type: 'hospital_visit' });

  useEffect(() => {
    getDiagnosticSettings()
      .then((cfg) => setCatalog(resolveDiagnosticCatalog(cfg)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  const test = useMemo(
    () => findTestBySlug(slug, catalog.tests),
    [slug, catalog.tests]
  );

  const relatedTests = useMemo(() => {
    if (!test) return [];
    return catalog.tests
      .filter((t) => t.serviceSlug === test.serviceSlug && t.code !== test.code)
      .slice(0, 6);
  }, [catalog.tests, test]);

  useEffect(() => {
    if (!test) return;
    const title = `${test.name} (${test.nameBn || test.name}) Test Price, Normal Range & Preparation in Chattogram (Chittagong) | আল-আফিয়াহ হসপিটাল`;
    const description = `${test.name} (${test.nameBn || ''}) test price, normal reference range & preparation at Al-Afiyah Hospital & Diagnostic Centre, Bakalia, Chattogram (Chittagong). নমুনা: ${test.sample}, রিপোর্ট: ${test.reportTime || 'একই দিনে রাত ৮টায়'}। ${test.fasting ? 'খালি পেটে আসতে হবে।' : 'খালি পেটে আসার প্রয়োজন নেই।'} হোম স্যাম্পল ও ল্যাব কল: ${LAB_PHONE_DISPLAY}।`;

    applyPageSEO({
      title,
      description,
      path: `/test/${test.slug}`,
      keywords: `${test.name} test price in chattogram, ${test.name} test cost chittagong, ${test.name} normal range bangla, ${test.nameBn || ''} খরচ চট্টগ্রাম, home sample collection chattogram, al afiyah diagnostic bakalia`,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'MedicalTest',
          name: `${test.name} (${test.nameBn || test.name})`,
          description: test.whyBn,
          usesDevice: test.service?.nameEn || 'Automated Diagnostic Analyzer',
          normalRange:
            test.ranges?.length > 0
              ? test.ranges.map((r) => `${r.param}: ${r.range}`).join('; ')
              : undefined,
          provider: {
            '@type': 'DiagnosticLab',
            name: 'Al-Afiyah Hospital & Diagnostic Centre Ltd.',
            telephone: '+8801898792305',
            address: {
              '@type': 'PostalAddress',
              streetAddress: 'Bakalia Access Road, Bakalia',
              addressLocality: 'Chattogram',
              addressCountry: 'BD',
            },
          },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: (test.faqs || []).map((f) => ({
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
            { '@type': 'ListItem', position: 2, name: 'পরীক্ষার তালিকা', item: 'https://doctors.alafiyahhospital.com/tests' },
            { '@type': 'ListItem', position: 3, name: test.name, item: `https://doctors.alafiyahhospital.com/test/${test.slug}` },
          ],
        },
      ],
    });
  }, [test]);

  if (!test) {
    return (
      <DiagnosticLayout>
        <div className="sg-page">
          <div className="af-wrap" style={{ padding: '72px 24px', textAlign: 'center' }}>
            <h1 className="sg-hero-title">ডায়াগনস্টিক পরীক্ষাটি পাওয়া যায়নি</h1>
            <p className="sg-hero-sub" style={{ margin: '0 auto 24px' }}>
              অনুগ্রহ করে আমাদের সম্পূর্ণ পরীক্ষার তালিকা থেকে আপনার প্রয়োজনীয় টেস্টটি খুঁজে নিন।
            </p>
            <button
              type="button"
              className="sg-btn sg-btn--teal"
              onClick={() => navigate('/tests')}
            >
              <ArrowLeft size={16} /> সকল পরীক্ষার তালিকা দেখুন
            </button>
          </div>
        </div>
      </DiagnosticLayout>
    );
  }

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `আসসালামু আলাইকুম! আমি আল-আফিয়াহ হসপিটালে "${test.name}" (${test.nameBn || ''}) পরীক্ষার মূল্য ও বুকিং সম্পর্কে জানতে চাই।`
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
              <Link to="/tests">সকল পরীক্ষার তালিকা</Link>
              <ChevronRight size={14} />
              {test.service && (
                <>
                  <Link to={`/diagnostics/${test.service.slug}`}>{test.service.nameBn}</Link>
                  <ChevronRight size={14} />
                </>
              )}
              <span>{test.name}</span>
            </nav>

            <div className="sg-glass-pill">
              <FlaskConical size={15} />
              <span>{test.service?.nameBn || 'ডায়াগনস্টিক ল্যাব'} · কোড: {test.code}</span>
            </div>

            <h1 className="sg-hero-title">
              {test.name}
              {test.nameBn ? ` — ${test.nameBn}` : ''}
            </h1>

            <p className="sg-hero-sub">{test.whyBn}</p>

            {/* Quick Facts Chips */}
            <div className="sg-meta-row">
              <span className="sg-meta-chip sg-meta-chip--navy">
                <Droplets size={15} /> নমুনা: {test.sample || 'Blood'}
              </span>
              <span className={`sg-meta-chip ${test.fasting ? 'sg-meta-chip--amber' : 'sg-meta-chip--teal'}`}>
                {test.fasting ? <AlertCircle size={15} /> : <CheckCircle2 size={15} />}
                {test.fasting ? 'খালি পেটে আসতে হবে (৮–১২ ঘণ্টা)' : 'খালি পেটে আসার প্রয়োজন নেই'}
              </span>
              <span className="sg-meta-chip">
                <Clock size={15} /> রিপোর্ট: {test.reportTime || 'একই দিনে রাত ৮টায়'}
              </span>
              {test.homeCollectable && (
                <span className="sg-meta-chip sg-meta-chip--teal">
                  <Home size={15} /> বাসা থেকে স্যাম্পল কালেকশন সুবিধা আছে
                </span>
              )}
            </div>

            {/* Primary CTAs */}
            <div className="sg-btn-row">
              <button
                type="button"
                className="sg-btn sg-btn--teal"
                onClick={() => setBookingModal({ open: true, type: 'hospital_visit' })}
              >
                <CalendarCheck size={17} /> এই পরীক্ষা বুক করুন
              </button>
              {test.homeCollectable && (
                <button
                  type="button"
                  className="sg-btn sg-btn--navy"
                  onClick={() => setBookingModal({ open: true, type: 'home_sample' })}
                >
                  <Home size={17} /> হোম স্যাম্পল বুকিং
                </button>
              )}
              <a href={whatsappUrl} target="_blank" rel="noreferrer" className="sg-btn sg-btn--whatsapp">
                <MessageCircle size={17} /> WhatsApp-এ মূল্য জানুন
              </a>
              <a href={`tel:${LAB_PHONE_TEL}`} className="sg-btn sg-btn--outline">
                <PhoneCall size={16} /> ল্যাব: {LAB_PHONE_DISPLAY}
              </a>
            </div>
          </div>
        </section>

        {/* Body 2-Column */}
        <section className="sg-section">
          <div className="af-wrap">
            <div className="sg-two-col">
              {/* Left Column */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                {/* Normal Reference Range Table */}
                {Array.isArray(test.ranges) && test.ranges.length > 0 && (
                  <div className="sg-card">
                    <h2 className="sg-card-title">
                      <span className="sg-icon-badge">
                        <ShieldCheck size={20} />
                      </span>
                      স্বাভাবিক রেফারেন্স রেঞ্জ (Normal Range)
                    </h2>
                    <p style={{ color: '#475569', fontSize: 14.5, marginBottom: 14 }}>
                      নিচের মানগুলো সাধারণ ক্লিনিক্যাল রেফারেন্স হিসেবে দেওয়া হলো। বয়স, লিঙ্গ ও ল্যাব মেথড ভেদে সামান্য পার্থক্য হতে পারে—চূড়ান্ত ব্যাখ্যার জন্য বিশেষজ্ঞ চিকিৎসকের পরামর্শ নিন।
                    </p>
                    <div className="sg-table-wrap">
                      <table className="sg-table">
                        <thead>
                          <tr>
                            <th>প্যারামিটার</th>
                            <th>স্বাভাবিক মাত্রা (Reference Range)</th>
                          </tr>
                        </thead>
                        <tbody>
                          {test.ranges.map((r, idx) => (
                            <tr key={idx}>
                              <td>{r.param}</td>
                              <td>{r.range}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div style={{ marginTop: 14, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                      <Link to="/health-tools" className="sg-btn sg-btn--outline" style={{ minHeight: 38, fontSize: 13.5 }}>
                        <Sparkles size={15} /> ফ্রি বাংলা ল্যাব রিপোর্ট ভ্যালু চেকার ব্যবহার করুন →
                      </Link>
                    </div>
                  </div>
                )}

                {/* Preparation & Process */}
                <div className="sg-card">
                  <h2 className="sg-card-title">
                    <span className="sg-icon-badge sg-icon-badge--navy">
                      <CheckCircle2 size={20} />
                    </span>
                    পরীক্ষার আগে প্রস্তুতি ও করণীয়
                  </h2>
                  <ul className="sg-list">
                    <li>
                      <CheckCircle2 size={18} color="#0D7C73" style={{ flexShrink: 0, marginTop: 3 }} />
                      <span>
                        {test.fasting
                          ? 'রক্ত/নমুনা দেওয়ার আগে ৮ থেকে ১২ ঘণ্টা খালি পেটে থাকুন। সাধারণ পানি পান করা যাবে, তবে চা, কফি বা ভারী খাবার খাবেন না।'
                          : 'এই পরীক্ষার জন্য খালি পেটে থাকার প্রয়োজন নেই। দিনের যেকোনো সময় সুবিধামতো এসে নমুনা দিতে পারবেন।'}
                      </span>
                    </li>
                    <li>
                      <CheckCircle2 size={18} color="#0D7C73" style={{ flexShrink: 0, marginTop: 3 }} />
                      <span>ডাক্তারের প্রেসক্রিপশন বা পূর্ববর্তী রিপোর্ট সাথে নিয়ে এলে তুলনামূলক যাচাই করা সহজ হয়।</span>
                    </li>
                    <li>
                      <CheckCircle2 size={18} color="#0D7C73" style={{ flexShrink: 0, marginTop: 3 }} />
                      <span>আল-আফিয়াহ হসপিটালে অটোমেটেড অ্যানালাইজার ও কোয়ালিটি কন্ট্রোলড রিএজেন্টে পরীক্ষা সম্পন্ন করে অভিজ্ঞ প্যাথলজিস্ট দ্বারা রিপোর্ট ভেরিফাই করা হয়।</span>
                    </li>
                  </ul>
                </div>

                {/* FAQs */}
                {Array.isArray(test.faqs) && test.faqs.length > 0 && (
                  <div className="sg-card">
                    <h2 className="sg-card-title">
                      <span className="sg-icon-badge sg-icon-badge--berry">
                        <HelpCircle size={20} />
                      </span>
                      সাধারণ জিজ্ঞাসা (FAQ)
                    </h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                      {test.faqs.map((faq, idx) => (
                        <div
                          key={idx}
                          style={{
                            padding: '14px 16px',
                            borderRadius: 14,
                            background: '#F8FAFC',
                            border: '1px solid #E2E8F0',
                          }}
                        >
                          <h3 style={{ fontSize: 15.5, color: '#12366A', marginBottom: 6 }}>
                            {faq.q}
                          </h3>
                          <p style={{ fontSize: 14.5, color: '#475569', lineHeight: 1.65 }}>
                            <LinkedPhoneText text={faq.a} />
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Sticky Card */}
              <aside style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div className="sg-card sg-card--sticky">
                  <div
                    style={{
                      background: 'linear-gradient(135deg, #12366A 0%, #0D7C73 100%)',
                      color: '#FFFFFF',
                      borderRadius: 14,
                      padding: '18px 20px',
                      marginBottom: 18,
                    }}
                  >
                    <div style={{ fontSize: 13, opacity: 0.95, marginBottom: 6 }}>
                      <MapAddressLink variant="dark" compact>
                        আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রাম
                      </MapAddressLink>
                    </div>
                    <div style={{ fontSize: 22, fontWeight: 800, fontFamily: "'Tiro Bangla', 'Hind Siliguri', sans-serif" }}>
                      সাশ্রয়ী ও ডিসকাউন্ট মূল্য
                    </div>
                    <div style={{ fontSize: 13, opacity: 0.92, marginTop: 4 }}>
                      সঠিক টেস্ট ফি ও প্যাকেজ ডিসকাউন্ট জানতে কল বা WhatsApp করুন
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <button
                      type="button"
                      className="sg-btn sg-btn--teal"
                      style={{ width: '100%' }}
                      onClick={() => setBookingModal({ open: true, type: 'hospital_visit' })}
                    >
                      <CalendarCheck size={17} /> সরাসরি ল্যাব টেস্ট বুক করুন
                    </button>
                    {test.homeCollectable && (
                      <Link to="/home-sample-collection" className="sg-btn sg-btn--outline" style={{ width: '100%' }}>
                        <Home size={16} /> বাসা থেকে স্যাম্পল কালেকশন
                      </Link>
                    )}
                    <a href={`tel:${LAB_PHONE_TEL}`} className="sg-btn sg-btn--outline" style={{ width: '100%' }}>
                      <PhoneCall size={16} /> ডায়াগনস্টিক হটলাইন: {LAB_PHONE_DISPLAY}
                    </a>
                    <Link to="/all-doctors" className="sg-btn sg-btn--navy" style={{ width: '100%' }}>
                      <Stethoscope size={16} /> রিপোর্ট দেখাতে বিশেষজ্ঞ ডাক্তার খুঁজুন
                    </Link>
                  </div>

                  <div className="sg-alert-teal" style={{ marginTop: 16, fontSize: 13.5, color: '#0F5132', lineHeight: 1.75 }}>
                    <strong>ঠিকানা:</strong>{' '}
                    <MapAddressLink variant="light" compact>
                      বাকলিয়া এক্সেস রোড, বাকলিয়া, চট্টগ্রাম
                    </MapAddressLink>
                    । প্রতিদিন সকাল ৭টা থেকে রাত ১১টা পর্যন্ত স্যাম্পল কালেকশন ও ২৪/৭ জরুরি ল্যাব খোলা থাকে।
                  </div>
                </div>
              </aside>
            </div>

            {/* Related Tests */}
            {relatedTests.length > 0 && (
              <div style={{ marginTop: 36 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
                  <h2 style={{ fontSize: 21, color: '#12366A', margin: 0 }}>
                    একই বিভাগের আরও পরীক্ষা ({test.service?.nameBn})
                  </h2>
                  <Link to="/tests" style={{ color: '#0D7C73', fontWeight: 700, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    সব পরীক্ষা দেখুন <ArrowRight size={15} />
                  </Link>
                </div>
                <div className="sg-grid-3">
                  {relatedTests.map((rt) => (
                    <Link
                      key={rt.code}
                      to={`/test/${getTestSlug(rt)}`}
                      className="sg-sym-card"
                    >
                      <span style={{ fontSize: 12, fontWeight: 700, color: '#0D7C73', marginBottom: 4 }}>
                        {rt.code} · {rt.sample}
                      </span>
                      <h3 style={{ fontSize: 16.5, color: '#12366A', marginBottom: 4 }}>{rt.name}</h3>
                      <p style={{ fontSize: 13.5, color: '#64748B', marginBottom: 12 }}>{rt.nameBn}</p>
                      <span style={{ marginTop: 'auto', fontSize: 13.5, fontWeight: 700, color: '#0D7C73', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        বিস্তারিত ও নরমাল রেঞ্জ <ArrowRight size={14} />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        <DiagnosticBookingModal
          isOpen={bookingModal.open}
          onClose={() => setBookingModal({ open: false, type: 'hospital_visit' })}
          initialType={bookingModal.type}
          initialServiceName={test.service?.nameBn || ''}
          initialTests={[test.name]}
        />
      </div>
    </DiagnosticLayout>
  );
}
