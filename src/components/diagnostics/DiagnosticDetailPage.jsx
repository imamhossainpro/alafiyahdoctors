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
        <div style={{ maxWidth: 600, margin: '70px auto', padding: 24, textAlign: 'center' }}>
          <h2 style={{ color: '#0b2e59', marginBottom: 8 }}>ডায়াগনস্টিক সেবাটি পাওয়া যায়নি</h2>
          <p style={{ color: '#64748b', marginBottom: 20 }}>
            অনুগ্রহ করে সকল ডায়াগনস্টিক সেবার তালিকা থেকে পছন্দ করুন।
          </p>
          <button
            type="button"
            onClick={() => navigate('/diagnostics')}
            style={{ padding: '10px 20px', borderRadius: 10, border: 'none', background: '#1c5fa8', color: '#fff', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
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
      <style>{`
        .dd-hero { background: linear-gradient(135deg, #072244 0%, #0f4c81 52%, #0d9488 100%); color: #fff; padding: 40px 16px 64px; position: relative; overflow: hidden; }
        .dd-hero::after { content: ''; position: absolute; left: 0; right: 0; bottom: -1px; height: 32px; background: #f5f9fc; border-radius: 50% 50% 0 0 / 100% 100% 0 0; }
        .dd-hero-inner { max-width: 1140px; margin: 0 auto; position: relative; z-index: 2; }
        .dd-layout { max-width: 1140px; margin: 0 auto; padding: 24px 16px 64px; display: grid; grid-template-columns: minmax(0, 1fr) 330px; gap: 24px; align-items: start; }
        .dd-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 18px; padding: 22px; box-shadow: 0 3px 16px rgba(15, 23, 42, 0.04); }
        .dd-info-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
        .dd-info-box { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 16px; box-shadow: 0 2px 10px rgba(15, 23, 42, 0.03); display: flex; flex-direction: column; gap: 8px; }
        .dd-info-head { display: flex; align-items: center; gap: 9px; }
        .dd-info-icon { width: 34px; height: 34px; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .dd-test-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 13px 14px; border-top: 1px solid #f1f5f9; flex-wrap: wrap; }
        .dd-test-row:hover { background: #f8fafc; }
        .dd-sidebar { position: sticky; top: 82px; display: flex; flex-direction: column; gap: 16px; }
        .dd-cart-bar { position: fixed; bottom: 18px; left: 50%; transform: translateX(-50%); z-index: 90; background: #09264a; color: #fff; padding: 12px 18px; border-radius: 16px; box-shadow: 0 14px 40px rgba(9, 38, 74, 0.38); display: flex; align-items: center; gap: 14px; max-width: calc(100vw - 24px); flex-wrap: wrap; }
        @media (max-width: 920px) { .dd-layout { grid-template-columns: 1fr; } .dd-sidebar { position: static; } }
        @media (max-width: 680px) { .dd-info-grid { grid-template-columns: 1fr; } }
      `}</style>

      {/* Curved Hero */}
      <section className="dd-hero">
        <div className="dd-hero-inner">
          <div style={{ fontSize: 13, color: '#bae6fd', marginBottom: 12, fontWeight: 600 }}>
            <Link to="/" style={{ color: '#bae6fd', textDecoration: 'none' }}>হোম</Link> ›{' '}
            <Link to="/diagnostics" style={{ color: '#bae6fd', textDecoration: 'none' }}>ডায়াগনস্টিক সেবা</Link> ›{' '}
            <span style={{ color: '#fff' }}>{service.nameEn}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: 16,
                  background: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  boxShadow: '0 8px 20px rgba(0,0,0,0.2)',
                }}
              >
                <ServiceIcon name={service.icon} size={28} color={service.color} />
              </div>
              <div>
                <h1 style={{ margin: 0, fontSize: 'clamp(23px, 3.6vw, 34px)', fontWeight: 800, lineHeight: 1.2 }}>
                  {service.nameEn}
                </h1>
                <div style={{ fontSize: 16, color: '#5eead4', fontWeight: 700, marginTop: 3 }}>
                  {service.nameBn}
                </div>
                <p style={{ margin: '5px 0 0', fontSize: 14.5, color: '#e2e8f0' }}>
                  {service.shortDesc}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleShare}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '9px 14px',
                borderRadius: 10,
                border: '1px solid rgba(255,255,255,0.3)',
                background: 'rgba(255,255,255,0.12)',
                color: '#fff',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              <Share2 size={15} /> {copiedShare ? 'লিংক কপি হয়েছে!' : 'শেয়ার করুন'}
            </button>
          </div>
        </div>
      </section>

      <div className="dd-layout">
        {/* Left Content Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* About Service */}
          <div className="dd-card">
            <h2 style={{ margin: '0 0 10px', fontSize: 18, fontWeight: 800, color: '#0b2e59', display: 'flex', alignItems: 'center', gap: 8 }}>
              <ServiceIcon name={service.icon} size={19} color={service.color} /> এই সেবা সম্পর্কে
            </h2>
            <p style={{ margin: 0, fontSize: 14.5, color: '#334155', lineHeight: 1.75 }}>
              {service.overview}
            </p>
            <p style={{ margin: '10px 0 0', fontSize: 13.8, color: '#0f766e', fontWeight: 600 }}>
              যেকোনো পরীক্ষার ডিসকাউন্টেড মূল্য জানতে নিচে পরীক্ষা সিলেক্ট করে বুক করুন অথবা কল করুন: ০১৮৮৬-৭৭৬৫১২।
            </p>
          </div>

          {/* 3 Clean Non-Overlapping Highlight Cards */}
          <div className="dd-info-grid">
            <div className="dd-info-box">
              <div className="dd-info-head">
                <div className="dd-info-icon" style={{ background: '#eff6ff', color: '#1c5fa8' }}>
                  <ClipboardList size={18} />
                </div>
                <strong style={{ fontSize: 14.5, color: '#0f172a' }}>পরীক্ষার প্রস্তুতি</strong>
              </div>
              <p style={{ margin: 0, fontSize: 13.2, color: '#475569', lineHeight: 1.55 }}>
                {service.preparation}
              </p>
            </div>

            <div className="dd-info-box">
              <div className="dd-info-head">
                <div className="dd-info-icon" style={{ background: '#f0fdfa', color: '#0d9488' }}>
                  <Clock size={18} />
                </div>
                <strong style={{ fontSize: 14.5, color: '#0f172a' }}>রিপোর্ট পাওয়ার সময়</strong>
              </div>
              <p style={{ margin: 0, fontSize: 13.2, color: '#475569', lineHeight: 1.55 }}>
                {service.reportTime}
              </p>
            </div>

            <div className="dd-info-box">
              <div className="dd-info-head">
                <div className="dd-info-icon" style={{ background: '#fdf2f8', color: '#db2777' }}>
                  <Cpu size={18} />
                </div>
                <strong style={{ fontSize: 14.5, color: '#0f172a' }}>ব্যবহৃত যন্ত্রপাতি</strong>
              </div>
              <p style={{ margin: 0, fontSize: 13.2, color: '#475569', lineHeight: 1.55 }}>
                {service.equipment}
              </p>
            </div>
          </div>

          {/* Available Tests Table */}
          {allTests.length > 0 && (
            <div className="dd-card" style={{ padding: 0, overflow: 'hidden' }}>
              <div
                style={{
                  padding: '18px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  flexWrap: 'wrap',
                  background: '#f8fafc',
                  borderBottom: '1px solid #e2e8f0',
                }}
              >
                <div>
                  <h2 style={{ margin: 0, fontSize: 17.5, fontWeight: 800, color: '#0b2e59' }}>
                    উপলব্ধ পরীক্ষাসমূহ ({filteredTests.length})
                  </h2>
                  <p style={{ margin: '2px 0 0', fontSize: 12.5, color: '#64748b' }}>
                    প্রয়োজনীয় পরীক্ষাগুলোতে টিক দিয়ে একসাথে বুকিং বা হোম স্যাম্পল রিকোয়েস্ট পাঠান
                  </p>
                </div>

                {allTests.length > 4 && (
                  <div style={{ position: 'relative', minWidth: 210 }}>
                    <Search size={15} color="#64748b" style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }} />
                    <input
                      type="text"
                      placeholder="পরীক্ষা খুঁজুন..."
                      value={testSearch}
                      onChange={(e) => setTestSearch(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '8px 10px 8px 32px',
                        borderRadius: 10,
                        border: '1px solid #cbd5e1',
                        fontSize: 13.5,
                        fontFamily: 'inherit',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>
                )}
              </div>

              <div>
                {filteredTests.map((t) => {
                  const isPicked = selectedTestNames.includes(t.name);
                  const customPrice = testPrices?.[t.code];
                  return (
                    <div key={t.code} className="dd-test-row">
                      <div style={{ flex: 1, minWidth: 220 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <strong style={{ fontSize: 14.8, color: '#0f172a' }}>{t.name}</strong>
                          <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b', background: '#f1f5f9', padding: '1px 7px', borderRadius: 6 }}>
                            {t.code}
                          </span>
                          {t.fasting && (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 11, fontWeight: 700, color: '#b45309', background: '#fef3c7', padding: '2px 8px', borderRadius: 999 }}>
                              <AlertTriangle size={11} /> খালি পেটে আসতে হবে
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: 12.8, color: '#475569', marginTop: 2 }}>
                          {t.nameBn} · <span style={{ color: '#0f766e', fontWeight: 600 }}>নমুনা: {t.sample}</span> · <span>রিপোর্ট: {t.reportTime}</span>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {customPrice ? (
                          <span style={{ fontSize: 14, fontWeight: 800, color: '#0b2e59' }}>
                            ৳{customPrice}
                          </span>
                        ) : null}

                        <button
                          type="button"
                          onClick={() => toggleTest(t.name)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                            padding: '7px 12px',
                            borderRadius: 9,
                            border: isPicked ? '1.5px solid #0d9488' : '1.5px solid #cbd5e1',
                            background: isPicked ? '#0d9488' : '#ffffff',
                            color: isPicked ? '#ffffff' : '#0f172a',
                            fontSize: 12.5,
                            fontWeight: 700,
                            cursor: 'pointer',
                            fontFamily: 'inherit',
                          }}
                        >
                          {isPicked ? <Check size={14} /> : <Plus size={14} />}
                          {isPicked ? 'যুক্ত হয়েছে' : 'যোগ করুন'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div
                style={{
                  padding: '13px 18px',
                  background: '#f8fafc',
                  borderTop: '1px solid #e2e8f0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  flexWrap: 'wrap',
                  fontSize: 13,
                  color: '#475569',
                }}
              >
                <span>যেকোনো পরীক্ষার ডিসকাউন্টেড মূল্য জানতে কল করুন বা অনলাইনে বুক করুন।</span>
                <a
                  href="tel:01886776512"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '6px 12px', borderRadius: 999, background: '#fee2e2', color: '#b91c1c', fontWeight: 700, textDecoration: 'none', fontSize: 12.5 }}
                >
                  <PhoneCall size={13} /> দাম জানতে কল করুন
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Right Sticky Sidebar */}
        <aside className="dd-sidebar">
          <div className="dd-card" style={{ borderColor: '#bfdbfe', background: 'linear-gradient(180deg, #ffffff 0%, #f0f9ff 100%)' }}>
            <h3 style={{ margin: '0 0 6px', fontSize: 17, fontWeight: 800, color: '#0b2e59' }}>
              এই সেবা দরকার?
            </h3>
            <p style={{ margin: '0 0 14px', fontSize: 13, color: '#475569', lineHeight: 1.5 }}>
              অনলাইনে টেস্ট বুক করুন অথবা বাসা থেকে নমুনা সংগ্রহের রিকোয়েস্ট দিন।
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              <button
                type="button"
                onClick={() => setBookingModal({ open: true, type: 'hospital_visit' })}
                style={{ width: '100%', padding: '11px 14px', borderRadius: 11, border: 'none', background: 'linear-gradient(135deg, #1c5fa8, #0d9488)', color: '#fff', fontWeight: 700, fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, fontFamily: 'inherit' }}
              >
                <CalendarCheck size={16} /> এখনই বুক করুন
              </button>

              <button
                type="button"
                onClick={() => setBookingModal({ open: true, type: 'home_sample' })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 11, border: '1.5px solid #0d9488', background: '#fff', color: '#0f766e', fontWeight: 700, fontSize: 13.8, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, fontFamily: 'inherit' }}
              >
                <Home size={16} /> হোম স্যাম্পল কালেকশন
              </button>

              <a
                href="tel:01886776512"
                style={{ width: '100%', padding: '10px 14px', borderRadius: 11, border: '1.5px solid #cbd5e1', background: '#fff', color: '#0f172a', fontWeight: 800, fontSize: 14, textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, boxSizing: 'border-box' }}
              >
                <PhoneCall size={15} color="#1c5fa8" /> ০১৮৮৬-৭৭৬৫১২
              </a>

              <a
                href={`https://wa.me/8801886776512?text=${encodeURIComponent(`আসসালামু আলাইকুম! আমি আল-আফিয়াহ হসপিটালে ${service.nameEn} (${service.nameBn}) সম্পর্কে জানতে চাই।`)}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{ width: '100%', padding: '10px 14px', borderRadius: 11, background: '#dcfce7', color: '#15803d', fontWeight: 700, fontSize: 13.5, textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, boxSizing: 'border-box' }}
              >
                <MessageCircle size={16} /> WhatsApp-এ প্রেসক্রিপশন পাঠান
              </a>
            </div>
          </div>

          <div className="dd-card">
            <h3 style={{ margin: '0 0 12px', fontSize: 15.5, fontWeight: 800, color: '#0b2e59' }}>
              অন্যান্য ডায়াগনস্টিক সেবা
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 340, overflowY: 'auto' }}>
              {otherServices.map((item) => (
                <Link
                  key={item.slug}
                  to={`/diagnostics/${item.slug}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 9,
                    padding: '8px 10px',
                    borderRadius: 10,
                    textDecoration: 'none',
                    color: '#1e293b',
                    fontSize: 13.5,
                    fontWeight: 600,
                    background: '#f8fafc',
                  }}
                >
                  <ServiceIcon name={item.icon} size={15} color={item.color} />
                  <span style={{ flex: 1, minWidth: 0 }}>{item.nameEn}</span>
                  <ArrowRight size={13} color="#94a3b8" />
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* Floating Test Cart Bar */}
      {selectedTestNames.length > 0 && (
        <div className="dd-cart-bar">
          <div style={{ fontSize: 13.5, fontWeight: 700 }}>
            ✅ {selectedTestNames.length}টি পরীক্ষা নির্বাচিত
          </div>
          <button
            type="button"
            onClick={() => setBookingModal({ open: true, type: 'hospital_visit' })}
            style={{ padding: '8px 14px', borderRadius: 10, border: 'none', background: '#14b8a6', color: '#fff', fontWeight: 800, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}
          >
            বুকিং / হোম স্যাম্পল রিকোয়েস্ট →
          </button>
          <button
            type="button"
            onClick={() => setSelectedTestNames([])}
            style={{ background: 'transparent', border: 'none', color: '#94a3b8', fontSize: 12.5, cursor: 'pointer', fontFamily: 'inherit' }}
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
