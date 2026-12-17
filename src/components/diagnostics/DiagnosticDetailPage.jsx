// src/components/diagnostics/DiagnosticDetailPage.jsx
// ==================================================
// 🔬 Individual Diagnostic Service Page (/diagnostics/:slug)
// ==================================================
import { useState, useEffect, useMemo } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  ClipboardList,
  Clock,
  Cpu,
  PhoneCall,
  CalendarCheck,
  Home,
  MessageCircle,
  Search,
  Plus,
  Check,
  AlertTriangle,
  Share2,
  ArrowRight,
} from 'lucide-react';
import DiagnosticLayout, {
  HeroWave,
  ServiceIcon,
  DiagnosticBookingModal,
} from './DiagnosticLayout';
import {
  DIAGNOSTIC_SERVICES,
  getServiceBySlug,
  getTestsByServiceSlug,
} from '../../data/diagnosticsData';
import { getDiagnosticSettings } from '../../services/diagnosticService';
import { applyPageSEO } from '../../utils/seoMeta';

export default function DiagnosticDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const service = useMemo(() => getServiceBySlug(slug), [slug]);
  const allTests = useMemo(
    () => (service ? getTestsByServiceSlug(service.slug) : []),
    [service]
  );

  const [testSearch, setTestSearch] = useState('');
  const [selectedTestNames, setSelectedTestNames] = useState([]);
  const [testPrices, setTestPrices] = useState({});
  const [bookingModal, setBookingModal] = useState({ open: false, type: 'hospital_visit' });
  const [copiedShare, setCopiedShare] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  useEffect(() => {
    if (!service) return;
    applyPageSEO({
      title: service.seoTitle,
      description: service.seoDescription,
      path: `/diagnostics/${service.slug}`,
      keywords: service.keywords,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'MedicalProcedure',
        name: `${service.nameEn} (${service.nameBn})`,
        description: service.overview,
        preparation: service.preparation,
        provider: {
          '@type': 'DiagnosticLab',
          name: 'Al-Afiyah Hospital & Diagnostic Centre',
          telephone: '+8801886776512',
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'Bakalia Access Road, Bakalia',
            addressLocality: 'Chattogram',
            addressCountry: 'BD',
          },
        },
      },
    });

    getDiagnosticSettings()
      .then((cfg) => {
        if (cfg?.testPrices) setTestPrices(cfg.testPrices);
      })
      .catch(() => {});
  }, [service]);

  const filteredTests = useMemo(() => {
    const q = testSearch.trim().toLowerCase();
    if (!q) return allTests;
    return allTests.filter((t) =>
      `${t.name} ${t.nameBn} ${t.code} ${t.sample}`.toLowerCase().includes(q)
    );
  }, [allTests, testSearch]);

  const toggleTest = (testName) => {
    setSelectedTestNames((prev) =>
      prev.includes(testName) ? prev.filter((x) => x !== testName) : [...prev, testName]
    );
  };

  const handleShare = async () => {
    const url = `https://doctors.alafiyahhospital.com/diagnostics/${service?.slug || ''}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: service?.seoTitle || 'আল-আফিয়াহ ডায়াগনস্টিক',
          text: service?.shortDesc || '',
          url,
        });
        return;
      } catch {
        // fallback copy
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      window.prompt('লিংকটি কপি করুন:', url);
    }
  };

  if (!service) {
    return (
      <DiagnosticLayout>
        <div className="diag-container" style={{ padding: '80px 24px', textAlign: 'center' }}>
          <h2 style={{ fontSize: 24, marginBottom: 10 }}>ডায়াগনস্টিক সেবাটি পাওয়া যায়নি</h2>
          <p style={{ color: '#64748b', marginBottom: 24 }}>
            অনুগ্রহ করে সকল ডায়াগনস্টিক সেবার তালিকা থেকে পছন্দ করুন।
          </p>
          <button
            type="button"
            className="diag-cta"
            onClick={() => navigate('/diagnostics')}
          >
            সকল ডায়াগনস্টিক সেবা দেখুন
          </button>
        </div>
      </DiagnosticLayout>
    );
  }

  const otherServices = DIAGNOSTIC_SERVICES.filter((s) => s.slug !== service.slug);

  return (
    <DiagnosticLayout>
      {/* Curved Hero Banner */}
      <section className="diag-hero diag-hero--compact">
        <div className="diag-container" style={{ position: 'relative', zIndex: 2 }}>
          <div className="diag-breadcrumb">
            <Link to="/">হোম</Link>
            <span>›</span>
            <Link to="/diagnostics">ডায়াগনস্টিক সেবা</Link>
            <span>›</span>
            <span className="diag-breadcrumb-cur">{service.nameEn}</span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: 20,
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 18, maxWidth: 780 }}>
              <div
                style={{
                  width: 62,
                  height: 62,
                  borderRadius: 18,
                  background: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  boxShadow: '0 14px 28px -8px rgba(4, 24, 34, 0.35)',
                }}
              >
                <ServiceIcon name={service.icon} size={29} color="#0d7c7b" />
              </div>
              <div>
                <h1 style={{ marginBottom: 6 }}>{service.nameEn}</h1>
                <div style={{ fontSize: 16.5, color: '#5eead4', fontWeight: 600, marginBottom: 6 }}>
                  {service.nameBn}
                </div>
                <p className="diag-hero-lead" style={{ fontSize: 15 }}>
                  {service.shortDesc}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleShare}
              className="diag-btn-glass"
              style={{ marginTop: 4 }}
            >
              <Share2 size={15} /> {copiedShare ? 'লিংক কপি হয়েছে!' : 'শেয়ার করুন'}
            </button>
          </div>
        </div>
        <HeroWave />
      </section>

      <div className="diag-container diag-detail-grid">
        {/* Left Content Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* About Service */}
          <div className="diag-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: '#ecf8f7',
                  color: '#0d7c7b',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ServiceIcon name={service.icon} size={19} color="#0d7c7b" />
              </div>
              <h2 style={{ fontSize: 20 }}>এই সেবা সম্পর্কে</h2>
            </div>

            <p style={{ fontSize: 15.5, color: '#334155', lineHeight: 1.8 }}>
              {service.overview}
            </p>

            <div
              style={{
                marginTop: 18,
                padding: '13px 16px',
                borderRadius: 13,
                background: '#f3fafa',
                border: '1px solid #d5ecea',
                fontSize: 14,
                color: '#0d6a69',
                fontWeight: 600,
              }}
            >
              যেকোনো পরীক্ষার ডিসকাউন্টেড মূল্য জানতে নিচে পরীক্ষা সিলেক্ট করে বুক করুন অথবা কল করুন: ০১৮৮৬-৭৭৬৫১২।
            </div>
          </div>

          {/* 3 Clean Highlight Cards */}
          <div className="diag-info-grid">
            <div className="diag-info-box">
              <div className="diag-info-head">
                <div className="diag-info-icon" style={{ background: '#ecf8f7', color: '#0d7c7b' }}>
                  <ClipboardList size={19} />
                </div>
                <strong style={{ fontSize: 15.5, color: '#0f2433' }}>পরীক্ষার প্রস্তুতি</strong>
              </div>
              <p style={{ fontSize: 14, color: '#475569', lineHeight: 1.68 }}>
                {service.preparation}
              </p>
            </div>

            <div className="diag-info-box diag-info-box--navy">
              <div className="diag-info-head">
                <div className="diag-info-icon" style={{ background: '#eff6ff', color: '#1c5fa8' }}>
                  <Clock size={19} />
                </div>
                <strong style={{ fontSize: 15.5, color: '#0f2433' }}>রিপোর্ট পাওয়ার সময়</strong>
              </div>
              <p style={{ fontSize: 14, color: '#475569', lineHeight: 1.68 }}>
                {service.reportTime}
              </p>
            </div>

            <div className="diag-info-box diag-info-box--coral">
              <div className="diag-info-head">
                <div className="diag-info-icon" style={{ background: '#fdf2ee', color: '#c95b3c' }}>
                  <Cpu size={19} />
                </div>
                <strong style={{ fontSize: 15.5, color: '#0f2433' }}>ব্যবহৃত যন্ত্রপাতি</strong>
              </div>
              <p style={{ fontSize: 14, color: '#475569', lineHeight: 1.68 }}>
                {service.equipment}
              </p>
            </div>
          </div>

          {/* Available Tests Table */}
          {allTests.length > 0 && (
            <div className="diag-table-card">
              <div
                style={{
                  padding: '22px 24px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 14,
                  flexWrap: 'wrap',
                  background: '#f8fbfb',
                  borderBottom: '1px solid #e3ecee',
                }}
              >
                <div>
                  <h2 style={{ fontSize: 19, marginBottom: 4 }}>
                    উপলব্ধ পরীক্ষাসমূহ ({filteredTests.length})
                  </h2>
                  <p style={{ fontSize: 13.5, color: '#64748b' }}>
                    প্রয়োজনীয় পরীক্ষাগুলোতে টিক দিয়ে একসাথে বুকিং বা হোম স্যাম্পল রিকোয়েস্ট পাঠান
                  </p>
                </div>

                {allTests.length > 4 && (
                  <div className="diag-search-input-wrap" style={{ flex: '0 1 250px', minWidth: 210 }}>
                    <Search
                      size={16}
                      color="#64748b"
                      style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)' }}
                    />
                    <input
                      type="text"
                      placeholder="পরীক্ষা খুঁজুন..."
                      value={testSearch}
                      onChange={(e) => setTestSearch(e.target.value)}
                      style={{ padding: '9px 12px 9px 38px', fontSize: 14 }}
                    />
                  </div>
                )}
              </div>

              <div>
                {filteredTests.map((t) => {
                  const isPicked = selectedTestNames.includes(t.name);
                  const customPrice = testPrices?.[t.code];
                  return (
                    <div
                      key={t.code}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 16,
                        padding: '16px 24px',
                        borderTop: '1px solid #f1f5f9',
                        flexWrap: 'wrap',
                      }}
                    >
                      <div style={{ flex: 1, minWidth: 230 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 9, flexWrap: 'wrap' }}>
                          <strong style={{ fontSize: 15.5, color: '#0f2433' }}>{t.name}</strong>
                          <span
                            style={{
                              fontSize: 11.5,
                              fontWeight: 700,
                              color: '#64748b',
                              background: '#f1f5f9',
                              padding: '2px 8px',
                              borderRadius: 6,
                            }}
                          >
                            {t.code}
                          </span>
                          {t.fasting && (
                            <span className="diag-fasting-badge">
                              <AlertTriangle size={12} /> খালি পেটে আসতে হবে
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: 13.5, color: '#475569', marginTop: 4 }}>
                          {t.nameBn} · <span style={{ color: '#0d7c7b', fontWeight: 600 }}>নমুনা: {t.sample}</span> ·{' '}
                          <span>রিপোর্ট: {t.reportTime}</span>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        {customPrice ? (
                          <span style={{ fontSize: 15.5, fontWeight: 700, color: '#0a2e3d' }}>
                            ৳{customPrice}
                          </span>
                        ) : null}

                        <button
                          type="button"
                          onClick={() => toggleTest(t.name)}
                          className={`diag-pick-btn ${isPicked ? 'picked' : ''}`}
                        >
                          {isPicked ? <Check size={15} /> : <Plus size={15} />}
                          {isPicked ? 'যুক্ত হয়েছে' : 'যোগ করুন'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div
                style={{
                  padding: '16px 24px',
                  background: '#f8fbfb',
                  borderTop: '1px solid #e3ecee',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  flexWrap: 'wrap',
                  fontSize: 14,
                  color: '#475569',
                }}
              >
                <span>যেকোনো পরীক্ষার ডিসকাউন্টেড মূল্য জানতে কল করুন বা অনলাইনে বুক করুন।</span>
                <a
                  href="tel:01886776512"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '7px 14px',
                    borderRadius: 999,
                    background: '#fdf2ee',
                    color: '#c95b3c',
                    fontWeight: 700,
                    textDecoration: 'none',
                    fontSize: 13.5,
                  }}
                >
                  <PhoneCall size={14} /> দাম জানতে কল করুন
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Right Sticky Sidebar */}
        <aside className="diag-sidebar">
          <div className="diag-card" style={{ borderTop: '4px solid #0d7c7b' }}>
            <h3 style={{ fontSize: 19, marginBottom: 8 }}>এই সেবা দরকার?</h3>
            <p style={{ fontSize: 14, color: '#475569', lineHeight: 1.65, marginBottom: 18 }}>
              অনলাইনে টেস্ট বুক করুন অথবা বাসা থেকে নিরাপদ নমুনা সংগ্রহের রিকোয়েস্ট দিন।
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
              <button
                type="button"
                className="diag-cta"
                onClick={() => setBookingModal({ open: true, type: 'hospital_visit' })}
                style={{ width: '100%', padding: '12px 16px' }}
              >
                <CalendarCheck size={17} /> এখনই বুক করুন
              </button>

              <button
                type="button"
                onClick={() => setBookingModal({ open: true, type: 'home_sample' })}
                style={{
                  width: '100%',
                  padding: '11px 16px',
                  borderRadius: 12,
                  border: '1.5px solid #0d7c7b',
                  background: '#ecf8f7',
                  color: '#0d7c7b',
                  fontWeight: 700,
                  fontSize: 14.5,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                }}
              >
                <Home size={16} /> হোম স্যাম্পল কালেকশন
              </button>

              <a
                href="tel:01886776512"
                style={{
                  width: '100%',
                  padding: '11px 16px',
                  borderRadius: 12,
                  border: '1.5px solid #cbd9df',
                  background: '#ffffff',
                  color: '#0f2433',
                  fontWeight: 700,
                  fontSize: 14.5,
                  textDecoration: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                }}
              >
                <PhoneCall size={15} color="#0d7c7b" /> ০১৮৮৬-৭৭৬৫১২
              </a>

              <a
                href={`https://wa.me/8801886776512?text=${encodeURIComponent(
                  `আসসালামু আলাইকুম! আমি আল-আফিয়াহ হসপিটালে ${service.nameEn} (${service.nameBn}) সম্পর্কে জানতে চাই।`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  width: '100%',
                  padding: '11px 16px',
                  borderRadius: 12,
                  background: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  color: '#15803d',
                  fontWeight: 700,
                  fontSize: 14,
                  textDecoration: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                }}
              >
                <MessageCircle size={16} /> WhatsApp-এ প্রেসক্রিপশন পাঠান
              </a>
            </div>
          </div>

          {/* Other Services Quick Switch */}
          <div className="diag-card" style={{ padding: '22px 24px' }}>
            <h3 style={{ fontSize: 16.5, marginBottom: 14 }}>অন্যান্য ডায়াগনস্টিক সেবা</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {otherServices.slice(0, 8).map((s) => (
                <Link
                  key={s.slug}
                  to={`/diagnostics/${s.slug}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '9px 10px',
                    borderRadius: 10,
                    textDecoration: 'none',
                    color: '#334155',
                    fontSize: 14,
                    fontWeight: 600,
                  }}
                >
                  <ServiceIcon name={s.icon} size={16} color="#0d7c7b" />
                  <span style={{ flex: 1 }}>{s.nameEn}</span>
                  <ArrowRight size={14} color="#94a3b8" />
                </Link>
              ))}
            </div>
            <Link
              to="/diagnostics"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                marginTop: 12,
                paddingTop: 12,
                borderTop: '1px solid #f1f5f9',
                width: '100%',
                fontSize: 14,
                fontWeight: 700,
                color: '#0d7c7b',
                textDecoration: 'none',
              }}
            >
              সকল ১৪টি সেবা দেখুন <ArrowRight size={15} />
            </Link>
          </div>
        </aside>
      </div>

      {/* Floating Selected Tests Bar */}
      {selectedTestNames.length > 0 && (
        <div className="diag-cart-bar">
          <span style={{ fontSize: 14, fontWeight: 700 }}>
            {selectedTestNames.length}টি পরীক্ষা নির্বাচিত
          </span>
          <button
            type="button"
            className="diag-cta"
            onClick={() => setBookingModal({ open: true, type: 'hospital_visit' })}
            style={{ padding: '8px 16px' }}
          >
            বুকিং / হোম স্যাম্পল <ArrowRight size={15} />
          </button>
          <button
            type="button"
            onClick={() => setSelectedTestNames([])}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94a3b8',
              fontSize: 13.5,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            মুছুন
          </button>
        </div>
      )}

      <DiagnosticBookingModal
        isOpen={bookingModal.open}
        onClose={() => setBookingModal({ open: false, type: 'hospital_visit' })}
        initialType={bookingModal.type}
        initialServiceName={`${service.nameEn} (${service.nameBn})`}
        initialTests={selectedTestNames}
      />
    </DiagnosticLayout>
  );
}
