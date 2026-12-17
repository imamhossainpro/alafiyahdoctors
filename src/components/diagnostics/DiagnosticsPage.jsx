// src/components/diagnostics/DiagnosticsPage.jsx
// ==================================================
// 🧪 SEO-Optimized Modern Diagnostic Services Hub (/diagnostics)
// ==================================================
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  PhoneCall,
  Home,
  Sparkles,
  ChevronDown,
  MessageCircle,
  CheckCircle2,
  Stethoscope,
} from 'lucide-react';
import DiagnosticLayout, {
  ServiceIcon,
  DiagnosticBookingModal,
} from './DiagnosticLayout';
import {
  DIAGNOSTIC_GROUPS,
  DIAGNOSTIC_SERVICES,
  DIAGNOSTIC_FAQS,
  ORGAN_EXPLORER,
  getTestsByServiceSlug,
} from '../../data/diagnosticsData';
import { getDiagnosticSettings } from '../../services/diagnosticService';
import { applyPageSEO } from '../../utils/seoMeta';

export default function DiagnosticsPage() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrgan, setSelectedOrgan] = useState(ORGAN_EXPLORER[0].id);
  const [openFaqIdx, setOpenFaqIdx] = useState(0);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingModalType, setBookingModalType] = useState('home_sample');
  const [hiddenSlugs, setHiddenSlugs] = useState([]);
  const [discountBanner, setDiscountBanner] = useState(
    'সকল প্যাথলজি, রেডিওলজি ও হেলথ চেকআপ প্যাকেজে আকর্ষণীয় ডিসকাউন্ট!'
  );

  useEffect(() => {
    applyPageSEO({
      title: 'ডায়াগনস্টিক সেবা — প্যাথলজি, USG, এক্স-রে, ECG ও হোম স্যাম্পল | আল-আফিয়াহ হসপিটাল',
      description:
        'চট্টগ্রাম বাকলিয়ায় আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টারে আধুনিক ল্যাবরেটরি, ডিজিটাল এক্স-রে, 4D আল্ট্রাসনোগ্রাফি, ইসিজি, ইকো, এন্ডোস্কপি ও হোম স্যাম্পল কালেকশন।',
      path: '/diagnostics',
      keywords:
        'diagnostic centre bakalia chattogram, pathology lab chittagong, usg x-ray ecg echo bakalia, home sample collection chattogram',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: DIAGNOSTIC_FAQS.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    });

    getDiagnosticSettings()
      .then((cfg) => {
        if (cfg?.discountBannerText) setDiscountBanner(cfg.discountBannerText);
        if (Array.isArray(cfg?.hiddenSlugs)) setHiddenSlugs(cfg.hiddenSlugs);
      })
      .catch(() => {});
  }, []);

  const visibleServices = DIAGNOSTIC_SERVICES.filter(
    (s) => !hiddenSlugs.includes(s.slug)
  );

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/tests?q=${encodeURIComponent(q)}` : '/tests');
  };

  const activeOrgan =
    ORGAN_EXPLORER.find((o) => o.id === selectedOrgan) || ORGAN_EXPLORER[0];

  return (
    <DiagnosticLayout>
      <style>{`
        .dh-hero { background: linear-gradient(135deg, #072244 0%, #0f4c81 52%, #0d9488 100%); color: #fff; padding: 48px 16px 70px; position: relative; overflow: hidden; }
        .dh-hero::after { content: ''; position: absolute; left: 0; right: 0; bottom: -1px; height: 34px; background: #f5f9fc; border-radius: 50% 50% 0 0 / 100% 100% 0 0; }
        .dh-hero-inner { max-width: 1180px; margin: 0 auto; position: relative; z-index: 2; }
        .dh-container { max-width: 1180px; margin: 0 auto; padding: 26px 16px 54px; display: flex; flex-direction: column; gap: 44px; }
        .dh-search-box { display: flex; gap: 8px; background: #fff; padding: 6px; border-radius: 14px; max-width: 620px; box-shadow: 0 12px 30px rgba(7, 34, 68, 0.25); }
        .dh-search-box input { flex: 1; min-width: 0; border: none; outline: none; padding: 10px 12px; font-size: 14.5px; font-family: inherit; color: #0f172a; }
        .dh-search-box button { padding: 10px 18px; border-radius: 10px; border: none; background: linear-gradient(135deg, #1c5fa8, #0d9488); color: #fff; font-weight: 700; font-size: 14px; cursor: pointer; font-family: inherit; display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
        .dh-group-head { margin-bottom: 16px; display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
        .dh-group-badge { display: inline-block; font-size: 11.5px; font-weight: 800; color: #0f766e; background: #ccfbf1; padding: 3px 10px; border-radius: 999px; margin-bottom: 5px; }
        .dh-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
        .dh-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 18px; padding: 20px; text-decoration: none; color: #0f172a; display: flex; flex-direction: column; justify-content: space-between; gap: 14px; box-shadow: 0 3px 14px rgba(15, 23, 42, 0.04); transition: transform 0.2s, box-shadow 0.2s, border-color 0.2s; position: relative; overflow: hidden; }
        .dh-card:hover { transform: translateY(-4px); box-shadow: 0 14px 32px rgba(15, 76, 129, 0.12); border-color: #0d9488; }
        .dh-card-icon { width: 48px; height: 48px; border-radius: 14px; display: flex; align-items: center; justify-content: center; }
        .dh-organ-wrap { background: #ffffff; border: 1px solid #dbe7f3; border-radius: 22px; padding: 24px; box-shadow: 0 6px 24px rgba(15, 23, 42, 0.05); }
        .dh-organ-tabs { display: flex; gap: 8px; flex-wrap: wrap; margin: 14px 0 18px; }
        .dh-organ-tab { padding: 8px 14px; border-radius: 999px; border: 1.5px solid #e2e8f0; background: #f8fafc; color: #334155; font-size: 13.5px; font-weight: 700; cursor: pointer; font-family: inherit; transition: all 0.15s; }
        .dh-faq-item { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; overflow: hidden; }
        .dh-faq-btn { width: 100%; padding: 15px 18px; background: transparent; border: none; text-align: left; display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 15px; font-weight: 700; color: #0f172a; cursor: pointer; font-family: inherit; }
        .dh-cta-banner { background: linear-gradient(135deg, #072244 0%, #0f4c81 55%, #0d9488 100%); color: #fff; border-radius: 22px; padding: 28px 26px; display: flex; align-items: center; justify-content: space-between; gap: 20px; flex-wrap: wrap; }
        @media (max-width: 1024px) { .dh-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        @media (max-width: 580px) { .dh-grid { grid-template-columns: 1fr; } .dh-hero { padding: 34px 16px 56px; } }
      `}</style>

      {/* Curved SEO Hero Banner */}
      <section className="dh-hero">
        <div className="dh-hero-inner">
          <div style={{ fontSize: 13, color: '#bae6fd', marginBottom: 10, fontWeight: 600 }}>
            <Link to="/" style={{ color: '#bae6fd', textDecoration: 'none' }}>হোম</Link> › ডায়াগনস্টিক সেবা
          </div>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.14)', border: '1px solid rgba(94,234,212,0.45)', padding: '5px 13px', borderRadius: 999, fontSize: 12.5, fontWeight: 700, color: '#5eead4', marginBottom: 12 }}>
            <Sparkles size={14} /> {discountBanner}
          </div>

          <h1 style={{ margin: '0 0 10px', fontSize: 'clamp(26px, 4vw, 38px)', fontWeight: 800, lineHeight: 1.2 }}>
            আল-আফিয়াহ আধুনিক ডায়াগনস্টিক সেবা
          </h1>
          <p style={{ margin: '0 0 22px', maxWidth: 680, fontSize: 15.5, color: '#e2e8f0', lineHeight: 1.6 }}>
            চট্টগ্রাম বাকলিয়ায় আন্তর্জাতিক মানের ল্যাবরেটরি, ডিজিটাল এক্স-রে, 4D আল্ট্রাসনোগ্রাফি, ইসিজি, ইকো ও বাসা থেকে নিরাপদ স্যাম্পল কালেকশন—নির্ভুল রিপোর্ট ও সাশ্রয়ী মূল্যে।
          </p>

          <form onSubmit={handleHeroSearch} className="dh-search-box">
            <input
              type="text"
              placeholder="যেকোনো পরীক্ষা খুঁজুন (যেমন: CBC, থাইরয়েড, USG, ডায়াবেটিস, এক্স-রে)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button type="submit">
              <Search size={16} /> খুঁজুন
            </button>
          </form>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 18 }}>
            <button
              type="button"
              onClick={() => {
                setBookingModalType('home_sample');
                setBookingModalOpen(true);
              }}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '10px 16px', borderRadius: 11, border: 'none', background: '#ffffff', color: '#0b2e59', fontWeight: 800, fontSize: 13.5, cursor: 'pointer', fontFamily: 'inherit' }}
            >
              <Home size={16} color="#0d9488" /> হোম স্যাম্পল কালেকশন বুক করুন
            </button>
            <Link
              to="/tests"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '10px 16px', borderRadius: 11, border: '1.5px solid rgba(255,255,255,0.35)', background: 'rgba(255,255,255,0.1)', color: '#fff', fontWeight: 700, fontSize: 13.5, textDecoration: 'none' }}
            >
              সকল ৬৫+ পরীক্ষার তালিকা <ArrowRight size={15} />
            </Link>
            <Link
              to="/packages"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '10px 16px', borderRadius: 11, border: '1.5px solid rgba(254,240,138,0.45)', background: 'rgba(254,240,138,0.14)', color: '#fef08a', fontWeight: 700, fontSize: 13.5, textDecoration: 'none' }}
            >
              🎁 হেলথ চেকআপ প্যাকেজ
            </Link>
          </div>
        </div>
      </section>

      <div className="dh-container">
        {/* 5 Grouped Diagnostic Service Sections */}
        {DIAGNOSTIC_GROUPS.map((group) => {
          const groupServices = visibleServices.filter((s) => s.group === group.id);
          if (groupServices.length === 0) return null;

          return (
            <section key={group.id}>
              <div className="dh-group-head">
                <div>
                  <span className="dh-group-badge">{group.badge}</span>
                  <h2 style={{ margin: 0, fontSize: 23, fontWeight: 800, color: '#0b2e59' }}>
                    {group.titleBn}
                  </h2>
                  <p style={{ margin: '4px 0 0', fontSize: 14, color: '#64748b' }}>
                    {group.subtitleBn}
                  </p>
                </div>
              </div>

              <div className="dh-grid">
                {groupServices.map((svc) => {
                  const testCount = getTestsByServiceSlug(svc.slug).length;
                  return (
                    <Link key={svc.slug} to={`/diagnostics/${svc.slug}`} className="dh-card">
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, marginBottom: 14 }}>
                          <div
                            className="dh-card-icon"
                            style={{ background: `${svc.color}16`, color: svc.color }}
                          >
                            <ServiceIcon name={svc.icon} size={23} color={svc.color} />
                          </div>
                          {testCount > 0 && (
                            <span style={{ fontSize: 11.5, fontWeight: 700, color: '#475569', background: '#f1f5f9', padding: '3px 9px', borderRadius: 999 }}>
                              {testCount}টি পরীক্ষা
                            </span>
                          )}
                        </div>

                        <h3 style={{ margin: '0 0 3px', fontSize: 16.5, fontWeight: 800, color: '#0f172a', lineHeight: 1.25 }}>
                          {svc.nameEn}
                        </h3>
                        <div style={{ fontSize: 13, fontWeight: 700, color: svc.color, marginBottom: 8 }}>
                          {svc.nameBn}
                        </div>
                        <p style={{ margin: 0, fontSize: 13.2, color: '#475569', lineHeight: 1.55 }}>
                          {svc.shortDesc}
                        </p>
                      </div>

                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 13.5, fontWeight: 800, color: '#0f766e' }}>
                        বিস্তারিত দেখুন <ArrowRight size={15} />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}

        {/* Interactive Organ / Symptom Quick Explorer */}
        <section className="dh-organ-wrap">
          <span className="dh-group-badge">স্মার্ট গাইড</span>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#0b2e59' }}>
            লক্ষণ বা অঙ্গ অনুযায়ী প্রয়োজনীয় পরীক্ষা জানুন
          </h2>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: '#64748b' }}>
            যেকোনো সমস্যা সিলেক্ট করলে সাধারণত কোন পরীক্ষাগুলো করা হয় এবং কোন বিভাগে যোগাযোগ করবেন তা দেখতে পাবেন।
          </p>

          <div className="dh-organ-tabs">
            {ORGAN_EXPLORER.map((item) => {
              const active = item.id === activeOrgan.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className="dh-organ-tab"
                  onClick={() => setSelectedOrgan(item.id)}
                  style={
                    active
                      ? { background: item.color, color: '#fff', borderColor: item.color }
                      : undefined
                  }
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div
            style={{
              background: '#f8fafc',
              borderRadius: 16,
              padding: 18,
              border: `1.5px solid ${activeOrgan.color}35`,
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: 18,
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: activeOrgan.color }}>
                সাধারণ লক্ষণ: {activeOrgan.symptoms}
              </div>
              <h3 style={{ margin: '6px 0 10px', fontSize: 18, fontWeight: 800, color: '#0f172a' }}>
                {activeOrgan.label}-এর প্রধান পরীক্ষাসমূহ:
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {activeOrgan.keyTests.map((t) => (
                  <span
                    key={t}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      padding: '5px 11px',
                      borderRadius: 9,
                      background: '#fff',
                      border: '1px solid #e2e8f0',
                      fontSize: 13,
                      fontWeight: 700,
                      color: '#1e293b',
                    }}
                  >
                    <CheckCircle2 size={14} color={activeOrgan.color} /> {t}
                  </span>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {activeOrgan.services.map((slug) => {
                  const s = visibleServices.find((x) => x.slug === slug);
                  if (!s) return null;
                  return (
                    <Link
                      key={slug}
                      to={`/diagnostics/${slug}`}
                      style={{
                        padding: '8px 13px',
                        borderRadius: 10,
                        background: '#ffffff',
                        border: '1px solid #cbd5e1',
                        color: '#0b2e59',
                        fontSize: 13,
                        fontWeight: 700,
                        textDecoration: 'none',
                      }}
                    >
                      {s.nameEn} →
                    </Link>
                  );
                })}
              </div>
              <Link
                to="/all-doctors"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 13.5,
                  fontWeight: 800,
                  color: '#0f766e',
                  textDecoration: 'none',
                  marginTop: 4,
                }}
              >
                <Stethoscope size={16} /> বিশেষজ্ঞ ডাক্তারের পরামর্শ নিতে ডাক্তার তালিকা দেখুন →
              </Link>
            </div>
          </div>
        </section>

        {/* SEO FAQ Section */}
        <section>
          <div className="dh-group-head">
            <div>
              <span className="dh-group-badge">সাধারণ প্রশ্নোত্তর</span>
              <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#0b2e59' }}>
                ডায়াগনস্টিক পরীক্ষা সম্পর্কে সাধারণ জিজ্ঞাসা (FAQ)
              </h2>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {DIAGNOSTIC_FAQS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={idx} className="dh-faq-item">
                  <button
                    type="button"
                    className="dh-faq-btn"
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
                        color: '#0d9488',
                      }}
                    />
                  </button>
                  {isOpen && (
                    <div style={{ padding: '0 18px 16px', fontSize: 14, color: '#475569', lineHeight: 1.65 }}>
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom High-Conversion CTA Banner */}
        <section className="dh-cta-banner">
          <div>
            <h2 style={{ margin: '0 0 6px', fontSize: 22, fontWeight: 800 }}>
              কোন পরীক্ষা দরকার বা ডিসকাউন্টেড মূল্য জানতে চান?
            </h2>
            <p style={{ margin: 0, fontSize: 14.5, color: '#bae6fd' }}>
              প্রেসক্রিপশনের ছবি WhatsApp-এ পাঠান অথবা সরাসরি হটলাইনে কল করুন—আমাদের প্রতিনিধি সাথে সাথে সাহায্য করবেন।
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <a
              href="tel:01886776512"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '11px 18px', borderRadius: 12, background: '#ffffff', color: '#0b2e59', fontWeight: 800, fontSize: 14.5, textDecoration: 'none' }}
            >
              <PhoneCall size={16} color="#0d9488" /> ০১৮৮৬-৭৭৬৫১২
            </a>
            <a
              href="https://wa.me/8801886776512?text=%E0%A6%86%E0%A6%B8%E0%A6%B8%E0%A6%BE%E0%A6%B2%E0%A6%BE%E0%A6%AE%E0%A7%81%20%E0%A6%86%E0%A6%B2%E0%A6%BE%E0%A6%87%E0%A6%95%E0%A7%81%E0%A6%AE!%20%E0%A6%86%E0%A6%AE%E0%A6%BF%20%E0%A6%A1%E0%A6%BE%E0%A6%AF%E0%A6%BC%E0%A6%BE%E0%A6%97%E0%A6%A8%E0%A6%B8%E0%A7%8D%E0%A6%9F%E0%A6%BF%E0%A6%95%20%E0%A6%AA%E0%A6%B0%E0%A7%80%E0%A6%95%E0%A7%8D%E0%A6%B7%E0%A6%BE%E0%A6%B0%20%E0%A6%A6%E0%A6%BE%E0%A6%AE%20%E0%A6%93%20%E0%A6%A4%E0%A6%A5%E0%A7%8D%E0%A6%AF%20%E0%A6%9C%E0%A6%BE%E0%A6%A8%E0%A6%A4%E0%A7%87%20%E0%A6%9A%E0%A6%BE%E0%A6%87%E0%A5%A4"
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '11px 18px', borderRadius: 12, background: '#16a34a', color: '#fff', fontWeight: 800, fontSize: 14.5, textDecoration: 'none' }}
            >
              <MessageCircle size={16} /> প্রেসক্রিপশন পাঠান
            </a>
          </div>
        </section>
      </div>

      <DiagnosticBookingModal
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        initialType={bookingModalType}
      />
    </DiagnosticLayout>
  );
}
