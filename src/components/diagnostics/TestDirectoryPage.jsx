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
} from 'lucide-react';
import DiagnosticLayout, { DiagnosticBookingModal } from './DiagnosticLayout';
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
      <style>{`
        .td-hero { background: linear-gradient(135deg, #072244 0%, #0f4c81 52%, #0d9488 100%); color: #fff; padding: 38px 16px 60px; position: relative; }
        .td-hero::after { content: ''; position: absolute; left: 0; right: 0; bottom: -1px; height: 30px; background: #f5f9fc; border-radius: 50% 50% 0 0 / 100% 100% 0 0; }
        .td-container { max-width: 1140px; margin: 0 auto; padding: 20px 16px 90px; }
        .td-notice { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 14px; padding: 13px 16px; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 18px; }
        .td-search-row { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 14px; }
        .td-search-input-wrap { flex: 1; min-width: 240px; position: relative; }
        .td-search-input-wrap input { width: 100%; padding: 11px 14px 11px 40px; border-radius: 12px; border: 1.5px solid #cbd5e1; background: #fff; font-size: 14.5px; font-family: inherit; box-sizing: border-box; outline: none; }
        .td-search-input-wrap input:focus { border-color: #0d9488; }
        .td-chips { display: flex; gap: 7px; flex-wrap: wrap; margin-bottom: 18px; }
        .td-chip { padding: 6px 12px; border-radius: 999px; border: 1px solid #cbd5e1; background: #fff; color: #334155; font-size: 12.5px; font-weight: 700; cursor: pointer; font-family: inherit; }
        .td-chip.active { background: #0d9488; color: #fff; border-color: #0d9488; }
        .td-table-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 18px; overflow: hidden; box-shadow: 0 3px 16px rgba(15, 23, 42, 0.04); }
        .td-row { display: grid; grid-template-columns: 2.2fr 1.1fr 0.7fr 0.75fr auto; gap: 12px; align-items: center; padding: 13px 18px; border-top: 1px solid #f1f5f9; }
        .td-row:hover { background: #f8fafc; }
        .td-head { background: #f8fafc; font-size: 12.5px; font-weight: 800; color: #475569; border-top: none; }
        @media (max-width: 820px) {
          .td-head { display: none; }
          .td-row { grid-template-columns: 1fr; gap: 6px; padding: 14px; }
        }
      `}</style>

      <section className="td-hero">
        <div style={{ maxWidth: 1140, margin: '0 auto', position: 'relative', zIndex: 2 }}>
          <div style={{ fontSize: 13, color: '#bae6fd', marginBottom: 10, fontWeight: 600 }}>
            <Link to="/" style={{ color: '#bae6fd', textDecoration: 'none' }}>হোম</Link> ›{' '}
            <Link to="/diagnostics" style={{ color: '#bae6fd', textDecoration: 'none' }}>ডায়াগনস্টিক সেবা</Link> ›{' '}
            <span style={{ color: '#fff' }}>পরীক্ষার তালিকা</span>
          </div>
          <h1 style={{ margin: '0 0 6px', fontSize: 'clamp(24px, 3.6vw, 34px)', fontWeight: 800 }}>
            সকল পরীক্ষার তালিকা ({DIAGNOSTIC_TESTS.length}+)
          </h1>
          <p style={{ margin: 0, fontSize: 15, color: '#e2e8f0' }}>
            যেকোনো পরীক্ষা নাম বা কোড দিয়ে খুঁজুন, প্রস্তুতির নিয়ম জানুন এবং এক ক্লিকে বুক বা হোম স্যাম্পল রিকোয়েস্ট পাঠান।
          </p>
        </div>
      </section>

      <div className="td-container">
        <div className="td-notice">
          <div style={{ fontSize: 13.5, color: '#334155', fontWeight: 600 }}>
            💡 <strong style={{ color: '#0b2e59' }}>সকল পরীক্ষায় আকর্ষণীয় ডিসকাউন্ট!</strong> সঠিক মূল্য জানতে কল করুন অথবা প্রয়োজনীয় পরীক্ষা সিলেক্ট করে রিকোয়েস্ট দিন।
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <a
              href="tel:01886776512"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '7px 13px', borderRadius: 9, background: '#fee2e2', color: '#b91c1c', fontWeight: 800, fontSize: 13, textDecoration: 'none' }}
            >
              <PhoneCall size={14} /> ০১৮৮৬-৭৭৬৫১২
            </a>
            <button
              type="button"
              onClick={() => setBookingModal({ open: true, type: 'home_sample' })}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '7px 13px', borderRadius: 9, border: 'none', background: '#0d9488', color: '#fff', fontWeight: 700, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}
            >
              <Home size={14} /> হোম স্যাম্পল বুক
            </button>
          </div>
        </div>

        {/* Search + Fasting Filter */}
        <div className="td-search-row">
          <div className="td-search-input-wrap">
            <Search size={17} color="#64748b" style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)' }} />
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
              gap: 6,
              padding: '10px 14px',
              borderRadius: 12,
              border: fastingOnly ? '1.5px solid #d97706' : '1.5px solid #cbd5e1',
              background: fastingOnly ? '#fef3c7' : '#ffffff',
              color: fastingOnly ? '#92400e' : '#334155',
              fontSize: 13.5,
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <SlidersHorizontal size={15} /> খালি পেটের পরীক্ষা ({DIAGNOSTIC_TESTS.filter((t) => t.fasting).length})
          </button>
        </div>

        {/* Category Filter Chips */}
        <div className="td-chips">
          <button
            type="button"
            className={`td-chip ${activeCategory === 'all' ? 'active' : ''}`}
            onClick={() => setActiveCategory('all')}
          >
            সব ({DIAGNOSTIC_TESTS.length})
          </button>
          {DIAGNOSTIC_SERVICES.map((svc) => (
            <button
              key={svc.slug}
              type="button"
              className={`td-chip ${activeCategory === svc.slug ? 'active' : ''}`}
              onClick={() => setActiveCategory(svc.slug)}
            >
              {svc.nameEn}
            </button>
          ))}
        </div>

        {/* Test List */}
        <div className="td-table-card">
          <div className="td-row td-head">
            <span>পরীক্ষার নাম ও কোড</span>
            <span>বিভাগ</span>
            <span>নমুনা</span>
            <span>রিপোর্ট সময়</span>
            <span style={{ textAlign: 'right' }}>নির্বাচন</span>
          </div>

          {filteredTests.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: '#64748b' }}>
              এই সার্চে কোনো পরীক্ষা পাওয়া যায়নি। অন্য নাম লিখে চেষ্টা করুন অথবা সরাসরি কল করুন: ০১৮৮৬-৭৭৬৫১২।
            </div>
          ) : (
            filteredTests.map((t) => {
              const svc = serviceNameMap[t.serviceSlug];
              const isPicked = selectedTests.includes(t.name);
              const price = testPrices?.[t.code];
              return (
                <div key={t.code} className="td-row">
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: 14.5, color: '#0f172a' }}>{t.name}</strong>
                      <span style={{ fontSize: 11, color: '#64748b', background: '#f1f5f9', padding: '1px 6px', borderRadius: 5, fontWeight: 700 }}>
                        {t.code}
                      </span>
                    </div>
                    <div style={{ fontSize: 12.5, color: '#475569', marginTop: 2 }}>{t.nameBn}</div>
                    {t.fasting && (
                      <div style={{ marginTop: 4 }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 11, fontWeight: 700, color: '#b45309', background: '#fef3c7', padding: '2px 8px', borderRadius: 999 }}>
                          <AlertTriangle size={11} /> খালি পেটে আসতে হবে (Fasting)
                        </span>
                      </div>
                    )}
                  </div>

                  <div>
                    {svc && (
                      <Link
                        to={`/diagnostics/${svc.slug}`}
                        style={{
                          fontSize: 12.5,
                          fontWeight: 700,
                          color: svc.color,
                          background: `${svc.color}14`,
                          padding: '3px 9px',
                          borderRadius: 999,
                          textDecoration: 'none',
                          display: 'inline-block',
                        }}
                      >
                        {svc.nameEn}
                      </Link>
                    )}
                  </div>

                  <div style={{ fontSize: 13, color: '#475569', fontWeight: 600 }}>{t.sample}</div>
                  <div style={{ fontSize: 13, color: '#0f766e', fontWeight: 700 }}>{t.reportTime}</div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'flex-end' }}>
                    {price ? <strong style={{ fontSize: 14, color: '#0b2e59' }}>৳{price}</strong> : null}
                    <button
                      type="button"
                      onClick={() => toggleTest(t.name)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        padding: '6px 11px',
                        borderRadius: 8,
                        border: isPicked ? '1.5px solid #0d9488' : '1.5px solid #cbd5e1',
                        background: isPicked ? '#0d9488' : '#fff',
                        color: isPicked ? '#fff' : '#0f172a',
                        fontSize: 12.5,
                        fontWeight: 700,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                      }}
                    >
                      {isPicked ? <Check size={13} /> : <Plus size={13} />}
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
        <div
          style={{
            position: 'fixed',
            bottom: 18,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 90,
            background: '#09264a',
            color: '#fff',
            padding: '12px 18px',
            borderRadius: 16,
            boxShadow: '0 14px 40px rgba(9, 38, 74, 0.4)',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            maxWidth: 'calc(100vw - 24px)',
            flexWrap: 'wrap',
          }}
        >
          <span style={{ fontSize: 13.5, fontWeight: 700 }}>
            ✅ {selectedTests.length}টি পরীক্ষা নির্বাচিত
          </span>
          <button
            type="button"
            onClick={() => setBookingModal({ open: true, type: 'hospital_visit' })}
            style={{ padding: '8px 14px', borderRadius: 10, border: 'none', background: '#14b8a6', color: '#fff', fontWeight: 800, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}
          >
            বুকিং / হোম স্যাম্পল →
          </button>
          <button
            type="button"
            onClick={() => setSelectedTests([])}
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
        initialTests={selectedTests}
      />
    </DiagnosticLayout>
  );
}
