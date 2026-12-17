// src/components/diagnostics/DiagnosticDetailPage.jsx
// ==================================================
// 🔬 Al-Afiyah Original Service Detail Page (/diagnostics/:slug)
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
  Check,
  AlertTriangle,
  Share2,
  ArrowLeft,
  X,
} from 'lucide-react';
import DiagnosticLayout, {
  ServiceIcon,
  DiagnosticBookingModal,
} from './DiagnosticLayout';
import {
  getDiagnosticSettings,
  resolveDiagnosticCatalog,
  getResolvedTestsForService,
} from '../../services/diagnosticService';
import { applyPageSEO } from '../../utils/seoMeta';

export default function DiagnosticDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [catalog, setCatalog] = useState(() => resolveDiagnosticCatalog());
  const [testSearch, setTestSearch] = useState('');
  const [selectedTestNames, setSelectedTestNames] = useState([]);
  const [bookingModal, setBookingModal] = useState({ open: false, type: 'hospital_visit' });
  const [copiedShare, setCopiedShare] = useState(false);

  const service = useMemo(
    () => catalog.services.find((s) => s.slug === slug) || null,
    [catalog.services, slug]
  );
  const allTests = useMemo(
    () => (service ? getResolvedTestsForService(catalog.tests, service.slug) : []),
    [catalog.tests, service]
  );

  useEffect(() => {
    getDiagnosticSettings()
      .then((cfg) => setCatalog(resolveDiagnosticCatalog(cfg)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  useEffect(() => {
    if (!service) return;
    applyPageSEO({
      title: service.seoTitle || `${service.nameEn} | আল-আফিয়াহ হসপিটাল`,
      description: service.seoDescription || service.overview,
      path: `/diagnostics/${service.slug}`,
      keywords: service.keywords || '',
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
        <div className="af-wrap" style={{ padding: '80px 24px', textAlign: 'center' }}>
          <h2 style={{ fontSize: 24, marginBottom: 10 }}>ডায়াগনস্টিক সেবাটি পাওয়া যায়নি</h2>
          <p style={{ color: '#64748b', marginBottom: 24 }}>
            অনুগ্রহ করে সকল ডায়াগনস্টিক সেবার তালিকা থেকে পছন্দ করুন।
          </p>
          <button
            type="button"
            className="af-btn-primary"
            onClick={() => navigate('/diagnostics')}
          >
            সকল ডায়াগনস্টিক সেবা দেখুন
          </button>
        </div>
      </DiagnosticLayout>
    );
  }

  const otherServices = catalog.visibleServices.filter((s) => s.slug !== service.slug);

  return (
    <DiagnosticLayout>
      {/* Clean Light Editorial Header */}
      <section className="af-hero af-hero--compact">
        <div className="af-wrap">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
              marginBottom: 22,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="af-back-pill"
                onClick={() => navigate('/diagnostics')}
              >
                <ArrowLeft size={14} /> সকল ডায়াগনস্টিক সেবা
              </button>
              <span style={{ fontSize: 13.5, color: '#64748b' }}>› {service.nameEn}</span>
            </div>

            <button type="button" onClick={handleShare} className="af-btn-outline" style={{ padding: '7px 14px', fontSize: 13.5 }}>
              <Share2 size={14} /> {copiedShare ? 'লিংক কপি হয়েছে!' : 'শেয়ার করুন'}
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 18, flexWrap: 'wrap' }}>
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: 18,
                background: `${service.color}16`,
                border: `1.5px solid ${service.color}30`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <ServiceIcon name={service.icon} size={29} color={service.color} />
            </div>

            <div style={{ flex: 1, minWidth: 260 }}>
              <h1 style={{ fontSize: 'clamp(26px, 3.6vw, 38px)', lineHeight: 1.24, marginBottom: 6 }}>
                {service.nameEn}
              </h1>
              <div style={{ fontSize: 17, fontWeight: 700, color: '#1c5fa8', marginBottom: 10 }}>
                {service.nameBn}
              </div>
              <p className="af-hero-lead" style={{ maxWidth: 780 }}>
                {service.overview}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="af-wrap" style={{ paddingTop: 28 }}>
        {/* Unified 3-Column Clinical Specification Strip */}
        <div className="af-spec-strip">
          <div className="af-spec-col">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: '#eef5fc',
                  color: '#1c5fa8',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ClipboardList size={18} />
              </div>
              <strong style={{ fontSize: 15.5, color: '#0f172a' }}>পরীক্ষার প্রস্তুতি</strong>
            </div>
            <p style={{ fontSize: 14, color: '#475569', lineHeight: 1.68 }}>{service.preparation}</p>
          </div>

          <div className="af-spec-col">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: '#ecfdf8',
                  color: '#0d9488',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Clock size={18} />
              </div>
              <strong style={{ fontSize: 15.5, color: '#0f172a' }}>রিপোর্ট পাওয়ার সময়</strong>
            </div>
            <p style={{ fontSize: 14, color: '#0f172a', fontWeight: 600, lineHeight: 1.68 }}>
              {service.reportTime}
            </p>
          </div>

          <div className="af-spec-col">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: '#f5f3ff',
                  color: '#7c3aed',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Cpu size={18} />
              </div>
              <strong style={{ fontSize: 15.5, color: '#0f172a' }}>ব্যবহৃত আধুনিক যন্ত্রপাতি</strong>
            </div>
            <p style={{ fontSize: 14, color: '#475569', lineHeight: 1.68 }}>{service.equipment}</p>
          </div>
        </div>

        {/* 2-Column Interactive Test Builder Workspace */}
        <div className="af-detail-workspace">
          {/* Left: Clickable Interactive Test Checklist */}
          <div className="af-panel" style={{ overflow: 'hidden' }}>
            <div
              style={{
                padding: '20px 22px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 14,
                flexWrap: 'wrap',
                background: '#f8fafc',
                borderBottom: '1px solid #e2e8f0',
              }}
            >
              <div>
                <h2 style={{ fontSize: 19, marginBottom: 3 }}>
                  উপলব্ধ পরীক্ষাসমূহ ({filteredTests.length})
                </h2>
                <p style={{ fontSize: 13.5, color: '#64748b' }}>
                  প্রয়োজনীয় পরীক্ষায় ক্লিক করে সিলেক্ট করুন, ডান পাশে বুকিং লিস্ট তৈরি হবে
                </p>
              </div>

              {allTests.length > 4 && (
                <div style={{ position: 'relative', minWidth: 210 }}>
                  <Search
                    size={15}
                    color="#64748b"
                    style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
                  />
                  <input
                    type="text"
                    placeholder="পরীক্ষা খুঁজুন..."
                    value={testSearch}
                    onChange={(e) => setTestSearch(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8.5px 12px 8.5px 34px',
                      borderRadius: 10,
                      border: '1.5px solid #cbd5e1',
                      fontSize: 13.5,
                      background: '#ffffff',
                      outline: 'none',
                    }}
                  />
                </div>
              )}
            </div>

            {allTests.length === 0 ? (
              <div style={{ padding: 32, textAlign: 'center', color: '#475569' }}>
                এই সেবার জন্য সরাসরি ডান পাশ থেকে বুকিং করুন অথবা কল করুন: ০১৮৮৬-৭৭৬৫১২।
              </div>
            ) : (
              <div>
                {filteredTests.map((t) => {
                  const isPicked = selectedTestNames.includes(t.name);
                  const customPrice = t.price;
                  return (
                    <div
                      key={t.code}
                      className={`af-test-row ${isPicked ? 'selected' : ''}`}
                      onClick={() => toggleTest(t.name)}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, flex: 1, minWidth: 220 }}>
                        <div className={`af-checkbox ${isPicked ? 'checked' : ''}`} style={{ marginTop: 2 }}>
                          {isPicked && <Check size={14} strokeWidth={3} />}
                        </div>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            <strong style={{ fontSize: 15, color: '#0f172a' }}>{t.name}</strong>
                            <span
                              style={{
                                fontSize: 11.5,
                                fontWeight: 700,
                                color: '#64748b',
                                background: '#f1f5f9',
                                padding: '2px 7px',
                                borderRadius: 6,
                              }}
                            >
                              {t.code}
                            </span>
                            {t.fasting && (
                              <span className="af-fasting-tag">
                                <AlertTriangle size={12} /> খালি পেটে আসতে হবে
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: 13.5, color: '#475569', marginTop: 3 }}>
                            {t.nameBn} · <span style={{ color: '#1c5fa8', fontWeight: 600 }}>নমুনা: {t.sample}</span> ·{' '}
                            <span style={{ color: '#0d9488', fontWeight: 600 }}>রিপোর্ট: {t.reportTime}</span>
                          </div>
                        </div>
                      </div>

                      {customPrice ? (
                        <strong style={{ fontSize: 15.5, color: '#0f172a', flexShrink: 0 }}>৳{customPrice}</strong>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Sticky Interactive Booking Cart Sidebar */}
          <aside className="af-sidebar">
            <div className="af-panel" style={{ padding: 24 }}>
              <h3 style={{ fontSize: 18.5, marginBottom: 6 }}>টেস্ট বুকিং ও মূল্য জানুন</h3>
              <p style={{ fontSize: 13.5, color: '#64748b', lineHeight: 1.6, marginBottom: 16 }}>
                বাম পাশ থেকে পরীক্ষা সিলেক্ট করে বুক করুন—আমরা কল করে ডিসকাউন্টেড মূল্য জানিয়ে দেব।
              </p>

              {/* Live Selected Tests Preview inside Sidebar */}
              {selectedTestNames.length > 0 && (
                <div
                  style={{
                    marginBottom: 16,
                    padding: 12,
                    borderRadius: 12,
                    background: '#ecfdf8',
                    border: '1px solid #b8ece0',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: 13,
                      fontWeight: 700,
                      color: '#0f766e',
                      marginBottom: 8,
                    }}
                  >
                    <span>নির্বাচিত পরীক্ষা ({selectedTestNames.length})</span>
                    <button
                      type="button"
                      onClick={() => setSelectedTestNames([])}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#dc2626',
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      সব মুছুন
                    </button>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {selectedTestNames.map((name) => (
                      <span
                        key={name}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                          fontSize: 12,
                          fontWeight: 600,
                          background: '#ffffff',
                          color: '#0f172a',
                          border: '1px solid #cbd5e1',
                          padding: '3px 9px',
                          borderRadius: 999,
                        }}
                      >
                        {name}
                        <X
                          size={12}
                          style={{ cursor: 'pointer', color: '#64748b' }}
                          onClick={() => toggleTest(name)}
                        />
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <button
                  type="button"
                  className="af-btn-primary"
                  onClick={() => setBookingModal({ open: true, type: 'hospital_visit' })}
                  style={{ width: '100%', padding: '12px 16px' }}
                >
                  <CalendarCheck size={16} /> এখনই ল্যাব বুক করুন
                </button>

                <button
                  type="button"
                  className="af-btn-emerald"
                  onClick={() => setBookingModal({ open: true, type: 'home_sample' })}
                  style={{ width: '100%', padding: '11.5px 16px' }}
                >
                  <Home size={16} /> হোম স্যাম্পল কালেকশন
                </button>

                <a
                  href={`https://wa.me/8801886776512?text=${encodeURIComponent(
                    `আসসালামু আলাইকুম! আমি আল-আফিয়াহ হসপিটালে ${service.nameEn} (${service.nameBn})${
                      selectedTestNames.length ? ` — ${selectedTestNames.join(', ')}` : ''
                    } সম্পর্কে জানতে চাই।`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    width: '100%',
                    padding: '10.5px 16px',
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
                    gap: 7,
                  }}
                >
                  <MessageCircle size={16} /> WhatsApp-এ প্রেসক্রিপশন পাঠান
                </a>

                <a href="tel:01886776512" className="af-btn-outline" style={{ width: '100%' }}>
                  <PhoneCall size={15} color="#1c5fa8" /> কল করুন: ০১৮৮৬-৭৭৬৫১২
                </a>
              </div>
            </div>

            {/* Compact Other Departments Pill Box */}
            <div className="af-panel" style={{ padding: 20 }}>
              <h3 style={{ fontSize: 15.5, marginBottom: 12 }}>অন্যান্য ডায়াগনস্টিক বিভাগ</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                {otherServices.map((s) => (
                  <Link
                    key={s.slug}
                    to={`/diagnostics/${s.slug}`}
                    className="af-quick-tag"
                    style={{ padding: '6px 12px', fontSize: 13 }}
                  >
                    {s.nameEn}
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>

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
