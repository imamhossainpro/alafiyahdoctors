// src/components/diagnostics/DiagnosticDetailPage.jsx
// ==================================================
// 🔬 Al-Afiyah Polished Service Detail & Interactive Test Builder (/diagnostics/:slug)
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
  Plus,
  AlertTriangle,
  Share2,
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  X,
  Droplets,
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
  const [listFilter, setListFilter] = useState('all'); // 'all' | 'fasting' | 'selected'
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
          telephone: '+8801898792305',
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

  const fastingCount = useMemo(
    () => allTests.filter((t) => t.fasting).length,
    [allTests]
  );

  const filteredTests = useMemo(() => {
    const q = testSearch.trim().toLowerCase();
    return allTests.filter((t) => {
      if (listFilter === 'fasting' && !t.fasting) return false;
      if (listFilter === 'selected' && !selectedTestNames.includes(t.name)) return false;
      if (q) {
        const hay = `${t.name} ${t.nameBn} ${t.code} ${t.sample}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allTests, testSearch, listFilter, selectedTestNames]);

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

            <button
              type="button"
              onClick={handleShare}
              className="af-btn-outline"
              style={{ padding: '7px 14px', fontSize: 13.5 }}
            >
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

            <div style={{ flex: 1, minWidth: 0 }}>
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

        {/* 2-Column Balanced Interactive Test Workspace */}
        <div className="af-detail-workspace">
          {/* Left: Structured Test Checklist Card */}
          <div className="af-panel" style={{ overflow: 'hidden' }}>
            {/* Top Header + Search + Quick Sub-Filters */}
            <div
              style={{
                padding: '20px 22px 16px',
                background: '#f8fafc',
                borderBottom: '1px solid #e2e8f0',
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 14,
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                    <h2 style={{ fontSize: 19 }}>উপলব্ধ পরীক্ষাসমূহ</h2>
                    <span
                      style={{
                        fontSize: 12.5,
                        fontWeight: 700,
                        color: '#1c5fa8',
                        background: '#eef5fc',
                        border: '1px solid #c8def5',
                        padding: '2px 10px',
                        borderRadius: 999,
                      }}
                    >
                      {filteredTests.length}টি
                    </span>
                  </div>
                  <p style={{ fontSize: 13.5, color: '#64748b', marginTop: 3 }}>
                    প্রয়োজনীয় পরীক্ষায় ক্লিক করে সিলেক্ট করুন, ডান পাশে বুকিং লিস্ট তৈরি হবে
                  </p>
                </div>

                {allTests.length > 4 && (
                  <div style={{ position: 'relative', minWidth: 0, width: '100%', maxWidth: 280, flex: '1 1 220px' }}>
                    <Search
                      size={15}
                      color="#64748b"
                      style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
                    />
                    <input
                      type="text"
                      placeholder="পরীক্ষা বা কোড খুঁজুন..."
                      value={testSearch}
                      onChange={(e) => setTestSearch(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '9px 12px 9px 36px',
                        borderRadius: 11,
                        border: '1.5px solid #cbd5e1',
                        fontSize: 13.5,
                        background: '#ffffff',
                        color: '#0f172a',
                        outline: 'none',
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Clean Sub-Filter Pills */}
              {allTests.length > 0 && (
                <div className="af-subfilter-row">
                  <button
                    type="button"
                    className={`af-subfilter-btn ${listFilter === 'all' ? 'active' : ''}`}
                    onClick={() => setListFilter('all')}
                  >
                    সব ({allTests.length})
                  </button>
                  {fastingCount > 0 && (
                    <button
                      type="button"
                      className={`af-subfilter-btn ${listFilter === 'fasting' ? 'active' : ''}`}
                      onClick={() => setListFilter('fasting')}
                    >
                      খালি পেটে ({fastingCount})
                    </button>
                  )}
                  <button
                    type="button"
                    className={`af-subfilter-btn ${listFilter === 'selected' ? 'active' : ''}`}
                    onClick={() => setListFilter('selected')}
                  >
                    নির্বাচিত ({selectedTestNames.length})
                  </button>
                </div>
              )}
            </div>

            {allTests.length === 0 ? (
              <div style={{ padding: 36, textAlign: 'center', color: '#475569' }}>
                এই সেবার জন্য সরাসরি ডান পাশ থেকে বুকিং করুন অথবা কল করুন: ০১৮৯৮-৭৯২৩০৫।
              </div>
            ) : filteredTests.length === 0 ? (
              <div style={{ padding: 36, textAlign: 'center', color: '#64748b', fontSize: 14.5 }}>
                এই ফিল্টারে কোনো পরীক্ষা নেই।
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
                      {/* Left: Checkbox + Name + Bengali Subtitle */}
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 13, flex: 1, minWidth: 210 }}>
                        <div className={`af-checkbox ${isPicked ? 'checked' : ''}`} style={{ marginTop: 2 }}>
                          {isPicked && <Check size={13} strokeWidth={3} />}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            <strong style={{ fontSize: 15, color: '#0f172a', lineHeight: 1.3 }}>
                              {t.name}
                            </strong>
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
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
                            <span style={{ fontSize: 13.5, color: '#475569' }}>{t.nameBn}</span>
                            {t.fasting && (
                              <span className="af-fasting-tag" style={{ padding: '2px 8px', fontSize: 11.5 }}>
                                <AlertTriangle size={11} /> খালি পেটে
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right: Aligned Structured Pills (Sample, Report Time, Price, Select Button) */}
                      <div className="af-test-meta-right">
                        <span className="af-meta-pill">
                          <Droplets size={12} color="#64748b" /> {t.sample}
                        </span>
                        <span className="af-meta-pill af-meta-pill--time">
                          <Clock size={12} color="#0f766e" /> {t.reportTime}
                        </span>
                        {customPrice ? (
                          <strong style={{ fontSize: 14.5, color: '#0f172a', padding: '0 4px' }}>
                            ৳{customPrice}
                          </strong>
                        ) : null}
                        <span className="af-row-action">
                          {isPicked ? <Check size={13} strokeWidth={3} /> : <Plus size={13} />}
                          {isPicked ? 'যুক্ত' : 'যোগ'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Sticky Clean Booking Summary Sidebar */}
          <aside className="af-sidebar">
            <div className="af-panel" style={{ padding: 22 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  marginBottom: 6,
                }}
              >
                <h3 style={{ fontSize: 18 }}>টেস্ট বুকিং ও মূল্য</h3>
                {selectedTestNames.length > 0 && (
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: '#0f766e',
                      background: '#ecfdf8',
                      border: '1px solid #b8ece0',
                      padding: '3px 10px',
                      borderRadius: 999,
                    }}
                  >
                    {selectedTestNames.length}টি নির্বাচিত
                  </span>
                )}
              </div>

              <p style={{ fontSize: 13.5, color: '#64748b', lineHeight: 1.55, marginBottom: 16 }}>
                পরীক্ষা সিলেক্ট করে বুক করুন—আমাদের প্রতিনিধি কল করে ডিসকাউন্টেড মূল্য নিশ্চিত করবেন।
              </p>

              {/* Clean Numbered Selected List OR Empty Helper Box */}
              {selectedTestNames.length > 0 ? (
                <div
                  style={{
                    marginBottom: 16,
                    padding: 12,
                    borderRadius: 14,
                    background: '#f3fcf9',
                    border: '1px solid #ccf2e7',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: 12.5,
                      fontWeight: 700,
                      color: '#0f766e',
                      marginBottom: 8,
                    }}
                  >
                    <span>নির্বাচিত পরীক্ষাসমূহ</span>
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

                  <div className="af-cart-list">
                    {selectedTestNames.map((name, i) => (
                      <div key={name} className="af-cart-item">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                          <span className="af-cart-num">{i + 1}</span>
                          <span
                            style={{
                              fontWeight: 600,
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                            title={name}
                          >
                            {name}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="af-cart-remove"
                          aria-label={`${name} সরান`}
                          onClick={() => toggleTest(name)}
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div
                  style={{
                    marginBottom: 16,
                    padding: '12px 14px',
                    borderRadius: 12,
                    background: '#f8fafc',
                    border: '1px dashed #cbd5e1',
                    fontSize: 13,
                    color: '#64748b',
                    lineHeight: 1.55,
                  }}
                >
                  বাম তালিকা থেকে আপনার প্রয়োজনীয় পরীক্ষাগুলোতে ক্লিক করুন অথবা সরাসরি নিচে বুক করুন।
                </div>
              )}

              {/* Refined Button Hierarchy: 1 Primary + 2-Col Secondary Row + Subtle Hotline */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <button
                  type="button"
                  className="af-btn-primary"
                  onClick={() => setBookingModal({ open: true, type: 'hospital_visit' })}
                  style={{ width: '100%', padding: '12.5px 16px', fontSize: 14.5 }}
                >
                  <CalendarCheck size={17} />
                  {selectedTestNames.length > 0
                    ? `${selectedTestNames.length}টি পরীক্ষা বুক করুন`
                    : 'এখনই ল্যাব বুক করুন'}
                </button>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))', gap: 8 }}>
                  <button
                    type="button"
                    onClick={() => setBookingModal({ open: true, type: 'home_sample' })}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      padding: '10px 10px',
                      borderRadius: 11,
                      border: '1.5px solid #b8ece0',
                      background: '#ecfdf8',
                      color: '#0f766e',
                      fontWeight: 700,
                      fontSize: 13,
                      cursor: 'pointer',
                    }}
                  >
                    <Home size={15} /> হোম স্যাম্পল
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
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      padding: '10px 10px',
                      borderRadius: 11,
                      border: '1.5px solid #bbf7d0',
                      background: '#f0fdf4',
                      color: '#15803d',
                      fontWeight: 700,
                      fontSize: 13,
                      textDecoration: 'none',
                    }}
                  >
                    <MessageCircle size={15} /> WhatsApp
                  </a>
                </div>

                {/* Subtle Clean Hotline Bar */}
                <a
                  href="tel:01898792305"
                  style={{
                    marginTop: 4,
                    padding: '11px 14px',
                    borderRadius: 12,
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    textDecoration: 'none',
                    color: '#0f172a',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#475569', fontWeight: 600 }}>
                    <PhoneCall size={15} color="#1c5fa8" /> রিসিপশন, ডায়াগনস্টিক ও ল্যাব
                  </span>
                  <strong style={{ fontSize: 14, color: '#1c5fa8' }}>০১৮৯৮-৭৯২৩০৫</strong>
                </a>
              </div>
            </div>

            {/* Clean Structured "Other Departments" List */}
            <div className="af-panel" style={{ padding: '18px 18px 14px' }}>
              <h3 style={{ fontSize: 16, marginBottom: 10, paddingLeft: 4 }}>
                অন্যান্য ডায়াগনস্টিক বিভাগ
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {otherServices.slice(0, 7).map((s) => (
                  <Link key={s.slug} to={`/diagnostics/${s.slug}`} className="af-dept-list-link">
                    <div
                      className="af-dept-list-icon"
                      style={{ background: `${s.color}14`, color: s.color }}
                    >
                      <ServiceIcon name={s.icon} size={16} color={s.color} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13.5, fontWeight: 700, lineHeight: 1.2 }}>{s.nameEn}</div>
                      <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 1 }}>{s.nameBn}</div>
                    </div>
                    <ChevronRight size={15} color="#94a3b8" />
                  </Link>
                ))}
              </div>
              <Link
                to="/diagnostics"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  marginTop: 10,
                  paddingTop: 11,
                  borderTop: '1px solid #f1f5f9',
                  fontSize: 13.5,
                  fontWeight: 700,
                  color: '#1c5fa8',
                  textDecoration: 'none',
                }}
              >
                সব {catalog.visibleServices.length}টি বিভাগ দেখুন <ArrowRight size={14} />
              </Link>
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
