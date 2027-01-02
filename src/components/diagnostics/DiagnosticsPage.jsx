// src/components/diagnostics/DiagnosticsPage.jsx
// ==================================================
// 🧪 Al-Afiyah Original Creative Diagnostic Hub (/diagnostics)
// ==================================================
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  ArrowLeft,
  PhoneCall,
  Home,
  Sparkles,
  ChevronDown,
  ChevronRight,
  MessageCircle,
  CheckCircle2,
  Stethoscope,
  Clock,
  CalendarCheck,
  Gift,
} from 'lucide-react';
import LinkedPhoneText from '../ui/LinkedPhoneText';
import DiagnosticLayout, {
  ServiceIcon,
  DiagnosticBookingModal,
} from './DiagnosticLayout';
import {
  DIAGNOSTIC_GROUPS,
  ORGAN_EXPLORER,
} from '../../data/diagnosticsData';
import {
  getDiagnosticSettings,
  resolveDiagnosticCatalog,
  getResolvedTestsForService,
} from '../../services/diagnosticService';
import { applyPageSEO } from '../../utils/seoMeta';

const POPULAR_SEARCHES = ['CBC', 'Thyroid', 'Lipid Profile', 'USG', 'ECG', 'HbA1c'];

export default function DiagnosticsPage() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeGroup, setActiveGroup] = useState('all');
  const [selectedOrgan, setSelectedOrgan] = useState(ORGAN_EXPLORER[0].id);
  const [openFaqIdx, setOpenFaqIdx] = useState(0);
  const [bookingModal, setBookingModal] = useState({
    open: false,
    type: 'home_sample',
    tests: [],
    serviceName: '',
  });
  const [catalog, setCatalog] = useState(() => resolveDiagnosticCatalog());

  useEffect(() => {
    applyPageSEO({
      title: 'ডায়াগনস্টিক সেবা — প্যাথলজি, USG, এক্স-রে, ECG ও হোম স্যাম্পল | আল-আফিয়াহ হসপিটাল',
      description:
        'চট্টগ্রাম বাকলিয়ায় আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টারে আধুনিক ল্যাবরেটরি, ডিজিটাল এক্স-রে, 4D আল্ট্রাসনোগ্রাফি, ইসিজি, ইকো ও হোম স্যাম্পল কালেকশন। বেশিরভাগ রুটিন রিপোর্ট একই দিনে রাত ৮টায়।',
      path: '/diagnostics',
      keywords:
        'diagnostic centre bakalia chattogram, pathology lab chittagong, usg x-ray ecg echo bakalia, home sample collection chattogram',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: catalog.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    });

    getDiagnosticSettings()
      .then((cfg) => setCatalog(resolveDiagnosticCatalog(cfg)))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const visibleServices = catalog.visibleServices;
  const allTests = catalog.tests;
  const faqs = catalog.faqs;
  const {
    discountBannerText,
    heroTitle,
    heroSubtitle,
    reportBannerTitle,
    reportBannerText,
  } = catalog.settings;

  const filteredServices =
    activeGroup === 'all'
      ? visibleServices
      : visibleServices.filter((s) => s.group === activeGroup);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/tests?q=${encodeURIComponent(q)}` : '/tests');
  };

  const activeOrgan =
    ORGAN_EXPLORER.find((o) => o.id === selectedOrgan) || ORGAN_EXPLORER[0];

  return (
    <DiagnosticLayout>
      {/* Original Luminous Light-Mesh Split Hero */}
      <section className="af-hero">
        <div className="af-wrap">
          <div style={{ marginBottom: 18 }}>
            <button
              type="button"
              className="af-back-pill"
              onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
            >
              <ArrowLeft size={14} /> হোমপেজে ফিরুন
            </button>
          </div>

          <div className="af-hero-split">
            {/* Left Editorial Column */}
            <div>
              <div className="af-badge">
                <Sparkles size={14} color="#0d9488" />
                <span>{discountBannerText}</span>
              </div>

              <h1 className="af-hero-title">{heroTitle}</h1>
              <p className="af-hero-lead">{heroSubtitle}</p>

              <form onSubmit={handleHeroSearch} className="af-search-pill">
                <div className="af-search-input-row">
                  <Search size={19} color="#64748b" style={{ flexShrink: 0 }} />
                  <input
                    type="text"
                    placeholder="পরীক্ষার নাম লিখুন (যেমন: CBC, থাইরয়েড, USG, ডায়াবেটিস)..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <button type="submit" className="af-btn-primary">
                  খুঁজুন <ArrowRight size={15} />
                </button>
              </form>

              <div className="af-quick-tags">
                <span style={{ fontSize: 12.5, fontWeight: 700, color: '#64748b' }}>জনপ্রিয়:</span>
                {POPULAR_SEARCHES.map((tag) => (
                  <Link
                    key={tag}
                    to={`/tests?q=${encodeURIComponent(tag)}`}
                    className="af-quick-tag"
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            </div>

            {/* Right Interactive Bento Care Card */}
            <div className="af-bento-hero">
              <div className="af-bento-tile af-bento-tile--full af-bento-tile--report">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: 12.5,
                      fontWeight: 700,
                      background: 'rgba(255,255,255,0.16)',
                      padding: '4px 11px',
                      borderRadius: 999,
                    }}
                  >
                    <Clock size={13} /> রিপোর্ট ডেলিভারি সময়
                  </span>
                  <span style={{ fontSize: 12.5, opacity: 0.9, fontWeight: 600 }}>প্রতিদিন</span>
                </div>
                <div>
                  <div style={{ fontSize: 21, fontWeight: 700, lineHeight: 1.3 }}>
                    {reportBannerTitle}
                  </div>
                  <div style={{ fontSize: 13.5, opacity: 0.9, marginTop: 4, lineHeight: 1.55 }}>
                    {reportBannerText}
                  </div>
                  <Link
                    to="/reports"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      marginTop: 10,
                      padding: '6px 13px',
                      borderRadius: 999,
                      background: 'rgba(255,255,255,0.2)',
                      color: '#ffffff',
                      fontSize: 12.5,
                      fontWeight: 700,
                      textDecoration: 'none',
                    }}
                  >
                    অনলাইন রিপোর্ট দেখুন <ArrowRight size={13} />
                  </Link>
                </div>
              </div>

              <button
                type="button"
                className="af-bento-tile af-bento-tile--home"
                onClick={() =>
                  setBookingModal({
                    open: true,
                    type: 'home_sample',
                    tests: [],
                    serviceName: 'হোম স্যাম্পল কালেকশন',
                  })
                }
              >
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    background: '#0d9488',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Home size={20} />
                </div>
                <div>
                  <div style={{ fontSize: 16.5, fontWeight: 700, color: '#0f172a' }}>হোম স্যাম্পল</div>
                  <div style={{ fontSize: 13.5, color: '#475569', marginTop: 2 }}>
                    বাসা থেকে রক্ত সংগ্রহ{'\u00A0'}→
                  </div>
                </div>
              </button>

              <a
                href="https://wa.me/8801886776512?text=%E0%A6%86%E0%A6%B8%E0%A6%B8%E0%A6%BE%E0%A6%B2%E0%A6%BE%E0%A6%AE%E0%A7%81%20%E0%A6%86%E0%A6%B2%E0%A6%BE%E0%A6%87%E0%A6%95%E0%A7%81%E0%A6%AE!%20%E0%A6%86%E0%A6%AE%E0%A6%BF%20%E0%A6%A1%E0%A6%BE%E0%A6%AF%E0%A6%BC%E0%A6%BE%E0%A6%97%E0%A6%A8%E0%A6%B8%E0%A7%8D%E0%A6%9F%E0%A6%BF%E0%A6%95%20%E0%A6%AA%E0%A6%B0%E0%A7%80%E0%A6%95%E0%A7%8D%E0%A6%B7%E0%A6%BE%E0%A6%B0%20%E0%A6%A6%E0%A6%BE%E0%A6%AE%20%E0%A6%9C%E0%A6%BE%E0%A6%A8%E0%A6%A4%E0%A7%87%20%E0%A6%AA%E0%A7%8D%E0%A6%B0%E0%A7%87%E0%A6%B8%E0%A6%95%E0%A7%8D%E0%A6%B0%E0%A6%BF%E0%A6%AA%E0%A6%B6%E0%A6%A8%20%E0%A6%AA%E0%A6%BE%E0%A6%A0%E0%A6%BE%E0%A6%9A%E0%A7%8D%E0%A6%9B%E0%A6%BF%E0%A5%A4"
                target="_blank"
                rel="noopener noreferrer"
                className="af-bento-tile af-bento-tile--wa"
              >
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    background: '#16a34a',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <MessageCircle size={20} />
                </div>
                <div>
                  <div style={{ fontSize: 16.5, fontWeight: 700, color: '#0f172a' }}>প্রেসক্রিপশন পাঠান</div>
                  <div style={{ fontSize: 13.5, color: '#475569', marginTop: 2 }}>
                    WhatsApp-এ দাম জানুন{'\u00A0'}→
                  </div>
                </div>
              </a>

              <div
                className="af-bento-tile af-bento-tile--full"
                style={{
                  background: '#f8fafc',
                  borderColor: '#e2e8f0',
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  flexWrap: 'wrap',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', gap: 18, fontSize: 13.5, fontWeight: 700, color: '#0f172a' }}>
                  <span>{visibleServices.length}+ বিভাগ</span>
                  <span style={{ color: '#cbd5e1' }}>|</span>
                  <span>{allTests.length}+ পরীক্ষা</span>
                </div>
                <Link
                  to="/packages"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    fontSize: 13.5,
                    fontWeight: 700,
                    color: '#1c5fa8',
                    textDecoration: 'none',
                  }}
                >
                  <Gift size={15} /> হেলথ চেকআপ প্যাকেজ →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Stack */}
      <div className="af-wrap af-section-stack">
        {/* Interactive Filterable Diagnostic Departments */}
        <section>
          <div className="af-section-header">
            <div>
              <span className="af-kicker">আমাদের বিভাগসমূহ</span>
              <h2 className="af-h2">আধুনিক ডায়াগনস্টিক ও ল্যাবরেটরি সেবা</h2>
              <p className="af-sub">
                বিভাগ অনুযায়ী ফিল্টার করে আপনার প্রয়োজনীয় পরীক্ষা, প্রস্তুতি ও রিপোর্ট পাওয়ার সময় দেখুন।
              </p>
            </div>
            <Link to="/tests" className="af-btn-outline">
              সকল ২,০০০+ পরীক্ষার তালিকা <ArrowRight size={15} />
            </Link>
          </div>

          {/* Segmented Category Filter Tabs */}
          <div className="af-tabs">
            <button
              type="button"
              className={`af-tab ${activeGroup === 'all' ? 'active' : ''}`}
              onClick={() => setActiveGroup('all')}
            >
              সব বিভাগ ({visibleServices.length})
            </button>
            {DIAGNOSTIC_GROUPS.map((g) => {
              const count = visibleServices.filter((s) => s.group === g.id).length;
              if (count === 0) return null;
              return (
                <button
                  key={g.id}
                  type="button"
                  className={`af-tab ${activeGroup === g.id ? 'active' : ''}`}
                  onClick={() => setActiveGroup(g.id)}
                >
                  {g.badge} ({count})
                </button>
              );
            })}
          </div>

          {/* Original 3-Column Bento Service Cards */}
          <div className="af-svc-grid">
            {filteredServices.map((svc) => {
              const testCount = getResolvedTestsForService(allTests, svc.slug).length;
              return (
                <Link key={svc.slug} to={`/diagnostics/${svc.slug}`} className="af-svc-card">
                  <div>
                    <div className="af-svc-head">
                      <div
                        className="af-svc-icon"
                        style={{ background: `${svc.color}15`, color: svc.color }}
                      >
                        <ServiceIcon name={svc.icon} size={23} color={svc.color} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <h3 style={{ fontSize: 17, lineHeight: 1.3, color: '#0f172a' }}>
                          {svc.nameEn}
                        </h3>
                        <div style={{ fontSize: 13.5, fontWeight: 600, color: '#1c5fa8', marginTop: 2 }}>
                          {svc.nameBn}
                        </div>
                      </div>
                    </div>

                    <p style={{ fontSize: 14, color: '#475569', lineHeight: 1.65, marginTop: 14 }}>
                      {svc.shortDesc}
                    </p>
                  </div>

                  <div className="af-svc-foot">
                    <span style={{ color: '#64748b', fontWeight: 600 }}>
                      {testCount > 0 ? `${testCount}টি পরীক্ষা` : 'বিশেষ সেবা'}
                    </span>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        color: '#0d9488',
                        fontWeight: 700,
                      }}
                    >
                      বিস্তারিত <ArrowRight size={15} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Creative Vertical-Tab Symptom & Organ Explorer */}
        <section>
          <div className="af-section-header">
            <div>
              <span className="af-kicker">স্মার্ট স্বাস্থ্য গাইড</span>
              <h2 className="af-h2">শারীরিক লক্ষণ অনুযায়ী প্রয়োজনীয় পরীক্ষা জানুন</h2>
              <p className="af-sub">
                বাম পাশ থেকে যেকোনো সমস্যা সিলেক্ট করলে সাধারণত কোন পরীক্ষাগুলো করা হয় তা দেখতে ও সরাসরি বুক করতে পারবেন।
              </p>
            </div>
          </div>

          <div className="af-guide-box">
            <div className="af-guide-nav">
              {ORGAN_EXPLORER.map((item) => {
                const isActive = item.id === activeOrgan.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`af-guide-btn ${isActive ? 'active' : ''}`}
                    onClick={() => setSelectedOrgan(item.id)}
                  >
                    <span>{item.label}</span>
                    <ChevronRight size={16} opacity={isActive ? 1 : 0.35} />
                  </button>
                );
              })}
            </div>

            <div className="af-guide-content">
              <div>
                <div
                  style={{
                    display: 'inline-block',
                    fontSize: 13,
                    fontWeight: 700,
                    color: '#0f766e',
                    background: '#ecfdf8',
                    border: '1px solid #b8ece0',
                    padding: '4px 12px',
                    borderRadius: 999,
                    marginBottom: 12,
                  }}
                >
                  সাধারণ লক্ষণ: {activeOrgan.symptoms}
                </div>

                <h3 style={{ fontSize: 22, marginBottom: 16 }}>
                  {activeOrgan.label}-এর প্রধান পরীক্ষাসমূহ
                </h3>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 22 }}>
                  {activeOrgan.keyTests.map((t) => (
                    <span
                      key={t}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 7,
                        padding: '8px 14px',
                        borderRadius: 11,
                        background: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        fontSize: 14,
                        fontWeight: 600,
                        color: '#0f172a',
                      }}
                    >
                      <CheckCircle2 size={15} color="#0d9488" /> {t}
                    </span>
                  ))}
                </div>

                <div style={{ fontSize: 13.5, fontWeight: 700, color: '#64748b', marginBottom: 10 }}>
                  সংশ্লিষ্ট বিভাগ:
                </div>
                <div style={{ display: 'flex', gap: 9, flexWrap: 'wrap' }}>
                  {activeOrgan.services.map((slug) => {
                    const s = visibleServices.find((x) => x.slug === slug);
                    if (!s) return null;
                    return (
                      <Link key={slug} to={`/diagnostics/${slug}`} className="af-btn-outline" style={{ padding: '7px 14px', fontSize: 13.5 }}>
                        {s.nameEn} →
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div
                style={{
                  paddingTop: 18,
                  borderTop: '1px solid #f1f5f9',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 14,
                  flexWrap: 'wrap',
                }}
              >
                <button
                  type="button"
                  className="af-btn-emerald"
                  onClick={() =>
                    setBookingModal({
                      open: true,
                      type: 'hospital_visit',
                      tests: activeOrgan.keyTests,
                      serviceName: activeOrgan.label,
                    })
                  }
                >
                  <CalendarCheck size={16} /> এই পরীক্ষাগুলো বুক করুন
                </button>

                <Link
                  to="/all-doctors"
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
                  <Stethoscope size={16} /> বিশেষজ্ঞ ডাক্তার দেখুন →
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 2-Column Editorial FAQ */}
        <section className="af-faq-grid">
          <div className="af-faq-aside">
            <span className="af-kicker">সাধারণ প্রশ্নোত্তর</span>
            <h2 className="af-h2" style={{ marginBottom: 12 }}>
              ডায়াগনস্টিক পরীক্ষা সম্পর্কে প্রায়ই জিজ্ঞাসিত প্রশ্ন
            </h2>
            <p style={{ fontSize: 15, color: '#475569', lineHeight: 1.7, marginBottom: 20 }}>
              কোন পরীক্ষার আগে খালি পেটে আসতে হবে, রিপোর্ট কখন পাবেন বা বাসা থেকে স্যাম্পল দেবেন কীভাবে—সব উত্তর এক জায়গায়।
            </p>
            <a href="tel:01898792305" className="af-btn-primary">
              <PhoneCall size={15} /> ল্যাব ও ডায়াগনস্টিক: ০১৮৯৮-৭৯২৩০৫
            </a>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {faqs.map((item, idx) => {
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
                      size={19}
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

        {/* Bottom Modern Callout */}
        <section className="af-callout">
          <div>
            <h2>কোন পরীক্ষা দরকার বা ডিসকাউন্টেড মূল্য জানতে চান?</h2>
            <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.88)', maxWidth: 580 }}>
              ডাক্তারের প্রেসক্রিপশনের ছবি WhatsApp-এ পাঠান অথবা সরাসরি হটলাইনে কল করুন—আমাদের প্রতিনিধি সাথে সাথে সাহায্য করবেন।
            </p>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <a
              href="tel:01898792305"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                padding: '11px 20px',
                borderRadius: 12,
                background: '#ffffff',
                color: '#0f172a',
                fontWeight: 700,
                fontSize: 14.5,
                textDecoration: 'none',
              }}
            >
              <PhoneCall size={16} color="#1c5fa8" /> ০১৮৯৮-৭৯২৩০৫
            </a>
            <a
              href="https://wa.me/8801886776512?text=%E0%A6%86%E0%A6%B8%E0%A6%B8%E0%A6%BE%E0%A6%B2%E0%A6%BE%E0%A6%AE%E0%A7%81%20%E0%A6%86%E0%A6%B2%E0%A6%BE%E0%A6%87%E0%A6%95%E0%A7%81%E0%A6%AE!%20%E0%A6%86%E0%A6%AE%E0%A6%BF%20%E0%A6%A1%E0%A6%BE%E0%A6%AF%E0%A6%BC%E0%A6%BE%E0%A6%97%E0%A6%A8%E0%A6%B8%E0%A7%8D%E0%A6%9F%E0%A6%BF%E0%A6%95%20%E0%A6%AA%E0%A6%B0%E0%A7%80%E0%A6%95%E0%A7%8D%E0%A6%B7%E0%A6%BE%E0%A6%B0%20%E0%A6%A6%E0%A6%BE%E0%A6%AE%20%E0%A6%93%20%E0%A6%A4%E0%A6%A5%E0%A7%8D%E0%A6%AF%20%E0%A6%9C%E0%A6%BE%E0%A6%A8%E0%A6%A4%E0%A7%87%20%E0%A6%9A%E0%A6%BE%E0%A6%87%E0%A5%A4"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                padding: '11px 20px',
                borderRadius: 12,
                background: '#16a34a',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: 14.5,
                textDecoration: 'none',
              }}
            >
              <MessageCircle size={16} /> প্রেসক্রিপশন পাঠান
            </a>
          </div>
        </section>
      </div>

      <DiagnosticBookingModal
        isOpen={bookingModal.open}
        onClose={() => setBookingModal((prev) => ({ ...prev, open: false }))}
        initialType={bookingModal.type}
        initialServiceName={bookingModal.serviceName}
        initialTests={bookingModal.tests}
      />
    </DiagnosticLayout>
  );
}
