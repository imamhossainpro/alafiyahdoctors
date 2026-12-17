// src/components/diagnostics/TestDirectoryPage.jsx
// ==================================================
// 📋 Full Searchable Diagnostic Test Directory (/tests)
// ==================================================
import { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  AlertTriangle,
  Plus,
  Check,
  PhoneCall,
  Home,
  SlidersHorizontal,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import DiagnosticLayout, { HeroWave, DiagnosticBookingModal } from './DiagnosticLayout';
import {
  DIAGNOSTIC_SERVICES,
  DIAGNOSTIC_TESTS,
} from '../../data/diagnosticsData';
import { getDiagnosticSettings } from '../../services/diagnosticService';
import { applyPageSEO } from '../../utils/seoMeta';

export default function TestDirectoryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [queryText, setQueryText] = useState(() => searchParams.get('q') || '');
  const [activeCategory, setActiveCategory] = useState('all');
  const [fastingOnly, setFastingOnly] = useState(false);
  const [selectedTests, setSelectedTests] = useState([]);
  const [testPrices, setTestPrices] = useState({});
  const [bookingModal, setBookingModal] = useState({ open: false, type: 'hospital_visit' });

  useEffect(() => {
    applyPageSEO({
      title: 'সকল ডায়াগনস্টিক পরীক্ষার তালিকা ও প্রস্তুতি | আল-আফিয়াহ হসপিটাল, চট্টগ্রাম',
      description:
        'চট্টগ্রাম বাকলিয়ায় আল-আফিয়াহ হসপিটালের ৬৫+ ডায়াগনস্টিক পরীক্ষার পূর্ণাঙ্গ তালিকা—সার্চ করুন, খালি পেটের নিয়ম জানুন ও অনলাইনে বুক করুন।',
      path: '/tests',
      keywords:
        'diagnostic test list chattogram, blood test bakalia, cbc lipid hba1c thyroid usg chittagong',
    });

    getDiagnosticSettings()
      .then((cfg) => {
        if (cfg?.testPrices) setTestPrices(cfg.testPrices);
      })
      .catch(() => {});
  }, []);

  const serviceNameMap = useMemo(() => {
    const map = {};
    DIAGNOSTIC_SERVICES.forEach((s) => {
      map[s.slug] = s;
    });
    return map;
  }, []);

  const filteredTests = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return DIAGNOSTIC_TESTS.filter((t) => {
      if (activeCategory !== 'all' && t.serviceSlug !== activeCategory) return false;
      if (fastingOnly && !t.fasting) return false;
      if (q) {
        const svc = serviceNameMap[t.serviceSlug];
        const hay = `${t.name} ${t.nameBn} ${t.code} ${t.sample} ${svc?.nameEn || ''} ${svc?.nameBn || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [queryText, activeCategory, fastingOnly, serviceNameMap]);

  const toggleTest = (name) => {
    setSelectedTests((prev) =>
      prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name]
    );
  };

  return (
    <DiagnosticLayout>
      {/* Curved Hero */}
      <section className="diag-hero diag-hero--compact">
        <div className="diag-container" style={{ position: 'relative', zIndex: 2 }}>
          <div className="diag-breadcrumb">
            <Link to="/">হোম</Link>
            <span>›</span>
            <Link to="/diagnostics">ডায়াগনস্টিক সেবা</Link>
            <span>›</span>
            <span className="diag-breadcrumb-cur">পরীক্ষার তালিকা</span>
          </div>

          <h1>সকল পরীক্ষার তালিকা ({DIAGNOSTIC_TESTS.length}+)</h1>
          <p className="diag-hero-lead">
            যেকোনো পরীক্ষা নাম, বাংলা নাম বা কোড দিয়ে খুঁজুন, খালি পেটের নিয়ম জানুন এবং এক ক্লিকে বুক বা হোম স্যাম্পল রিকোয়েস্ট পাঠান।
          </p>
        </div>
        <HeroWave />
      </section>

      <div className="diag-container" style={{ paddingBottom: 96 }}>
        {/* Overlapping Floating Search & Filter Toolbar */}
        <div className="diag-toolbar-card">
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <div className="diag-search-input-wrap">
              <Search
                size={18}
                color="#64748b"
                style={{ position: 'absolute', left: 15, top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                type="text"
                placeholder="পরীক্ষার নাম, বাংলা নাম বা কোড লিখুন (যেমন: CBC, থাইরয়েড, ডায়াবেটিস, USG)..."
                value={queryText}
                onChange={(e) => {
                  setQueryText(e.target.value);
                  if (searchParams.get('q')) setSearchParams({});
                }}
              />
            </div>

            <button
              type="button"
              onClick={() => setFastingOnly((v) => !v)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                padding: '11px 16px',
                borderRadius: 12,
                border: fastingOnly ? '1.5px solid #d97706' : '1.5px solid #cbd9df',
                background: fastingOnly ? '#fef3c7' : '#ffffff',
                color: fastingOnly ? '#92400e' : '#334155',
                fontSize: 14,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <SlidersHorizontal size={15} /> খালি পেটের পরীক্ষা ({DIAGNOSTIC_TESTS.filter((t) => t.fasting).length})
            </button>
          </div>

          {/* Category Filter Chips */}
          <div className="diag-chip-row">
            <button
              type="button"
              className={`diag-chip ${activeCategory === 'all' ? 'active' : ''}`}
              onClick={() => setActiveCategory('all')}
            >
              সব বিভাগ ({DIAGNOSTIC_TESTS.length})
            </button>
            {DIAGNOSTIC_SERVICES.map((svc) => (
              <button
                key={svc.slug}
                type="button"
                className={`diag-chip ${activeCategory === svc.slug ? 'active' : ''}`}
                onClick={() => setActiveCategory(svc.slug)}
              >
                {svc.nameEn}
              </button>
            ))}
          </div>
        </div>

        {/* Clean Discount & Action Strip */}
        <div
          style={{
            background: '#ffffff',
            border: '1px solid #e3ecee',
            borderLeft: '4px solid #0d7c7b',
            borderRadius: 16,
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
            flexWrap: 'wrap',
            marginBottom: 22,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14.5, color: '#334155' }}>
            <Sparkles size={18} color="#0d7c7b" style={{ flexShrink: 0 }} />
            <span>
              <strong style={{ color: '#0f2433' }}>সকল পরীক্ষায় বিশেষ ডিসকাউন্ট!</strong> সঠিক মূল্য জানতে কল করুন অথবা প্রয়োজনীয় পরীক্ষা সিলেক্ট করে রিকোয়েস্ট পাঠান।
            </span>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <a
              href="tel:01886776512"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 15px',
                borderRadius: 10,
                background: '#fdf2ee',
                color: '#c95b3c',
                fontWeight: 700,
                fontSize: 13.5,
                textDecoration: 'none',
              }}
            >
              <PhoneCall size={14} /> ০১৮৮৬-৭৭৬৫১২
            </a>
            <button
              type="button"
              onClick={() => setBookingModal({ open: true, type: 'home_sample' })}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 15px',
                borderRadius: 10,
                border: 'none',
                background: '#0d7c7b',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: 13.5,
                cursor: 'pointer',
              }}
            >
              <Home size={14} /> হোম স্যাম্পল বুক
            </button>
          </div>
        </div>

        {/* Test Table */}
        <div className="diag-table-card">
          <div className="diag-table-row diag-table-head">
            <span>পরীক্ষার নাম ও কোড</span>
            <span>বিভাগ</span>
            <span>নমুনা</span>
            <span>রিপোর্ট সময়</span>
            <span style={{ textAlign: 'right' }}>নির্বাচন</span>
          </div>

          {filteredTests.length === 0 ? (
            <div style={{ padding: 48, textAlign: 'center', color: '#64748b', fontSize: 15 }}>
              এই সার্চে কোনো পরীক্ষা পাওয়া যায়নি। অন্য নাম লিখে চেষ্টা করুন অথবা সরাসরি কল করুন: ০১৮৮৬-৭৭৬৫১২।
            </div>
          ) : (
            filteredTests.map((t) => {
              const svc = serviceNameMap[t.serviceSlug];
              const isPicked = selectedTests.includes(t.name);
              const price = testPrices?.[t.code];
              return (
                <div key={t.code} className="diag-table-row">
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: 15, color: '#0f2433' }}>{t.name}</strong>
                      <span
                        style={{
                          fontSize: 11.5,
                          color: '#64748b',
                          background: '#f1f5f9',
                          padding: '2px 7px',
                          borderRadius: 6,
                          fontWeight: 700,
                        }}
                      >
                        {t.code}
                      </span>
                    </div>
                    <div style={{ fontSize: 13.5, color: '#475569', marginTop: 3 }}>{t.nameBn}</div>
                    {t.fasting && (
                      <div style={{ marginTop: 6 }}>
                        <span className="diag-fasting-badge">
                          <AlertTriangle size={12} /> খালি পেটে আসতে হবে (Fasting)
                        </span>
                      </div>
                    )}
                  </div>

                  <div>
                    {svc && (
                      <Link
                        to={`/diagnostics/${svc.slug}`}
                        style={{
                          fontSize: 13,
                          fontWeight: 600,
                          color: '#0d7c7b',
                          background: '#ecf8f7',
                          border: '1px solid #d2ecea',
                          padding: '4px 11px',
                          borderRadius: 999,
                          textDecoration: 'none',
                          display: 'inline-block',
                        }}
                      >
                        {svc.nameEn}
                      </Link>
                    )}
                  </div>

                  <div style={{ fontSize: 14, color: '#475569', fontWeight: 600 }}>{t.sample}</div>
                  <div style={{ fontSize: 14, color: '#0d7c7b', fontWeight: 700 }}>{t.reportTime}</div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'flex-end' }}>
                    {price ? <strong style={{ fontSize: 15, color: '#0a2e3d' }}>৳{price}</strong> : null}
                    <button
                      type="button"
                      onClick={() => toggleTest(t.name)}
                      className={`diag-pick-btn ${isPicked ? 'picked' : ''}`}
                    >
                      {isPicked ? <Check size={14} /> : <Plus size={14} />}
                      {isPicked ? 'যুক্ত' : 'যোগ করুন'}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Floating Cart Bar */}
      {selectedTests.length > 0 && (
        <div className="diag-cart-bar">
          <span style={{ fontSize: 14, fontWeight: 700 }}>
            {selectedTests.length}টি পরীক্ষা নির্বাচিত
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
            onClick={() => setSelectedTests([])}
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
        initialTests={selectedTests}
      />
    </DiagnosticLayout>
  );
}
