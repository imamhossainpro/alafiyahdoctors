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
  FlaskConical,
  Clock,
  ShieldCheck,
  Gift,
} from 'lucide-react';
import DiagnosticLayout, {
  HeroWave,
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
    'সকল প্যাথলজি, রেডিওলজি ও হেলথ চেকআপ প্যাকেজে আকর্ষণীয় ডিসকাউন্ট'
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
      {/* Modern Architectural Hero */}
      <section className="diag-hero">
        <div className="diag-container" style={{ position: 'relative', zIndex: 2 }}>
          <div className="diag-breadcrumb">
            <Link to="/">হোম</Link>
            <span>›</span>
            <span className="diag-breadcrumb-cur">ডায়াগনস্টিক সেবা</span>
          </div>

          <div className="diag-hero-pill">
            <Sparkles size={14} color="#5eead4" />
            <span>{discountBanner}</span>
          </div>

          <h1>আল-আফিয়াহ আধুনিক ডায়াগনস্টিক সেবা</h1>
          <p className="diag-hero-lead">
            চট্টগ্রাম বাকলিয়ায় আন্তর্জাতিক মানের ল্যাবরেটরি, ডিজিটাল এক্স-রে, 4D আল্ট্রাসনোগ্রাফি, ইসিজি, ইকো ও বাসা থেকে নিরাপদ স্যাম্পল কালেকশন—নির্ভুল রিপোর্ট ও সাশ্রয়ী মূল্যে।
          </p>

          <form onSubmit={handleHeroSearch} className="diag-hero-search">
            <Search size={19} color="#64748b" style={{ flexShrink: 0 }} />
            <input
              type="text"
              placeholder="যেকোনো পরীক্ষা খুঁজুন (যেমন: CBC, থাইরয়েড, USG, ডায়াবেটিস, এক্স-রে)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button type="submit">
              খুঁজুন <ArrowRight size={16} />
            </button>
          </form>

          <div className="diag-hero-actions">
            <button
              type="button"
              className="diag-btn-white"
              onClick={() => {
                setBookingModalType('home_sample');
                setBookingModalOpen(true);
              }}
            >
              <Home size={16} color="#0d7c7b" /> হোম স্যাম্পল কালেকশন বুক করুন
            </button>
            <Link to="/tests" className="diag-btn-glass">
              সকল ৬৫+ পরীক্ষার তালিকা <ArrowRight size={15} />
            </Link>
            <Link to="/packages" className="diag-btn-glass">
              <Gift size={15} /> হেলথ চেকআপ প্যাকেজ
            </Link>
          </div>
        </div>
        <HeroWave />
      </section>

      {/* Overlapping Trust Metrics Bar */}
      <div className="diag-container diag-stats-wrap">
        <div className="diag-stats-grid">
          <div className="diag-stat-item">
            <div className="diag-stat-icon">
              <FlaskConical size={22} />
            </div>
            <div>
              <div className="diag-stat-val">১৪+ আধুনিক বিভাগ</div>
              <div className="diag-stat-lbl">প্যাথলজি, ইমেজিং ও কার্ডিয়াক</div>
            </div>
          </div>

          <div className="diag-stat-item">
            <div className="diag-stat-icon">
              <ShieldCheck size={22} />
            </div>
            <div>
              <div className="diag-stat-val">৬৫+ নির্ভুল টেস্ট</div>
              <div className="diag-stat-lbl">অটোমেটেড কোয়ালিটি ল্যাব</div>
            </div>
          </div>

          <div className="diag-stat-item">
            <div className="diag-stat-icon">
              <Clock size={22} />
            </div>
            <div>
              <div className="diag-stat-val">একই দিনে রিপোর্ট</div>
              <div className="diag-stat-lbl">বেশিরভাগ রুটিন পরীক্ষা ২–৬ ঘণ্টায়</div>
            </div>
          </div>

          <div className="diag-stat-item">
            <div className="diag-stat-icon">
              <Home size={22} />
            </div>
            <div>
              <div className="diag-stat-val">হোম স্যাম্পল সেবা</div>
              <div className="diag-stat-lbl">বাসা থেকে নিরাপদ নমুনা সংগ্রহ</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Stack */}
      <div className="diag-container diag-main-stack">
        {/* 5 Grouped Diagnostic Service Sections */}
        {DIAGNOSTIC_GROUPS.map((group) => {
          const groupServices = visibleServices.filter((s) => s.group === group.id);
          if (groupServices.length === 0) return null;

          return (
            <section key={group.id}>
              <div className="diag-section-head">
                <div className="diag-eyebrow">{group.badge}</div>
                <h2 className="diag-section-title">{group.titleBn}</h2>
                <p className="diag-section-sub">{group.subtitleBn}</p>
              </div>

              <div className="diag-services-grid">
                {groupServices.map((svc) => {
                  const testCount = getTestsByServiceSlug(svc.slug).length;
                  return (
                    <Link key={svc.slug} to={`/diagnostics/${svc.slug}`} className="diag-service-card">
                      <div>
                        <div className="diag-service-card-top">
                          <div className="diag-service-icon">
                            <ServiceIcon name={svc.icon} size={23} color="#ffffff" />
                          </div>
                          {testCount > 0 && (
                            <span className="diag-count-pill">{testCount}টি পরীক্ষা</span>
                          )}
                        </div>

                        <h3 className="diag-card-en">{svc.nameEn}</h3>
                        <div className="diag-card-bn">{svc.nameBn}</div>
                        <p className="diag-card-desc">{svc.shortDesc}</p>
                      </div>

                      <div className="diag-card-link">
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
        <section className="diag-explorer">
          <div className="diag-eyebrow">স্মার্ট গাইড</div>
          <h2 className="diag-section-title">লক্ষণ বা অঙ্গ অনুযায়ী প্রয়োজনীয় পরীক্ষা জানুন</h2>
          <p className="diag-section-sub">
            যেকোনো সমস্যা বা অঙ্গ সিলেক্ট করলে সাধারণত কোন পরীক্ষাগুলো করা হয় এবং কোন বিভাগে যোগাযোগ করবেন তা দেখতে পাবেন।
          </p>

          <div className="diag-explorer-tabs">
            {ORGAN_EXPLORER.map((item) => {
              const active = item.id === activeOrgan.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`diag-explorer-tab ${active ? 'active' : ''}`}
                  onClick={() => setSelectedOrgan(item.id)}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="diag-explorer-panel">
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: '#c95b3c', marginBottom: 6 }}>
                সাধারণ লক্ষণ: {activeOrgan.symptoms}
              </div>
              <h3 style={{ fontSize: 19, fontWeight: 700, color: '#0f2433', marginBottom: 14 }}>
                {activeOrgan.label}-এর প্রধান পরীক্ষাসমূহ
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 9 }}>
                {activeOrgan.keyTests.map((t) => (
                  <span key={t} className="diag-test-chip">
                    <CheckCircle2 size={15} color="#0d7c7b" /> {t}
                  </span>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: '#475569' }}>
                সংশ্লিষ্ট ডায়াগনস্টিক বিভাগ:
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {activeOrgan.services.map((slug) => {
                  const s = visibleServices.find((x) => x.slug === slug);
                  if (!s) return null;
                  return (
                    <Link key={slug} to={`/diagnostics/${slug}`} className="diag-dept-chip">
                      {s.nameEn} <ArrowRight size={14} />
                    </Link>
                  );
                })}
              </div>
              <Link
                to="/all-doctors"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 7,
                  fontSize: 14,
                  fontWeight: 700,
                  color: '#0d7c7b',
                  textDecoration: 'none',
                  marginTop: 6,
                }}
              >
                <Stethoscope size={17} /> বিশেষজ্ঞ ডাক্তারের পরামর্শ নিতে ডাক্তার তালিকা দেখুন →
              </Link>
            </div>
          </div>
        </section>

        {/* SEO FAQ Section */}
        <section>
          <div className="diag-section-head">
            <div className="diag-eyebrow">সাধারণ প্রশ্নোত্তর</div>
            <h2 className="diag-section-title">ডায়াগনস্টিক পরীক্ষা সম্পর্কে সাধারণ জিজ্ঞাসা</h2>
          </div>

          <div className="diag-faq-list">
            {DIAGNOSTIC_FAQS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={idx} className={`diag-faq-item ${isOpen ? 'open' : ''}`}>
                  <button
                    type="button"
                    className="diag-faq-btn"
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
                        color: '#0d7c7b',
                      }}
                    />
                  </button>
                  {isOpen && <div className="diag-faq-body">{item.a}</div>}
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom Consultation CTA */}
        <section className="diag-cta-card">
          <div>
            <h2>কোন পরীক্ষা দরকার বা ডিসকাউন্টেড মূল্য জানতে চান?</h2>
            <p>
              ডাক্তারের প্রেসক্রিপশনের ছবি WhatsApp-এ পাঠান অথবা সরাসরি আমাদের হটলাইনে কল করুন—আমাদের প্রতিনিধি সাথে সাথে সাহায্য করবেন।
            </p>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <a href="tel:01886776512" className="diag-cta">
              <PhoneCall size={16} /> ০১৮৮৬-৭৭৬৫১২
            </a>
            <a
              href="https://wa.me/8801886776512?text=%E0%A6%86%E0%A6%B8%E0%A6%B8%E0%A6%BE%E0%A6%B2%E0%A6%BE%E0%A6%AE%E0%A7%81%20%E0%A6%86%E0%A6%B2%E0%A6%BE%E0%A6%87%E0%A6%95%E0%A7%81%E0%A6%AE!%20%E0%A6%86%E0%A6%AE%E0%A6%BF%20%E0%A6%A1%E0%A6%BE%E0%A6%AF%E0%A6%BC%E0%A6%BE%E0%A6%97%E0%A6%A8%E0%A6%B8%E0%A7%8D%E0%A6%9F%E0%A6%BF%E0%A6%95%20%E0%A6%AA%E0%A6%B0%E0%A7%80%E0%A6%95%E0%A7%8D%E0%A6%B7%E0%A6%BE%E0%A6%B0%20%E0%A6%A6%E0%A6%BE%E0%A6%AE%20%E0%A6%93%20%E0%A6%A4%E0%A6%A5%E0%A7%8D%E0%A6%AF%20%E0%A6%9C%E0%A6%BE%E0%A6%A8%E0%A6%A4%E0%A7%87%20%E0%A6%9A%E0%A6%BE%E0%A6%87%E0%A5%A4"
              target="_blank"
              rel="noopener noreferrer"
              className="diag-btn-white"
            >
              <MessageCircle size={16} color="#15803d" /> প্রেসক্রিপশন পাঠান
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
