// src/components/diagnostics/TestDirectoryPage.jsx
// ==================================================
// 📋 Al-Afiyah Official Diagnostic Test Directory (/tests)
// ==================================================
// ✅ Full 2,100+ official diagnostic tests (100% price-free on public UI)
// ✅ Instant search by Test Name, Short Name, Bangla Category, or Official Code
// ✅ Fast department category tabs + Fasting filter + smooth pagination
// ==================================================
import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  AlertTriangle,
  Check,
  PhoneCall,
  Home,
  SlidersHorizontal,
  ArrowRight,
  ArrowLeft,
  Clock,
  ChevronDown,
} from 'lucide-react';
import DiagnosticLayout, { DiagnosticBookingModal } from './DiagnosticLayout';
import {
  getDiagnosticSettings,
  resolveDiagnosticCatalog,
} from '../../services/diagnosticService';
import { applyPageSEO } from '../../utils/seoMeta';
import { getTestSlug } from '../../data/seoGrowthData';
import publicTestCatalog from '../../data/publicTestCatalog.json';

const PAGE_SIZE = 60;

// Expand compact price-free public catalog once at module load
const OFFICIAL_PUBLIC_TESTS = (() => {
  const { cats, catBn, slugs, samples, times, rows } = publicTestCatalog;
  return rows.map((row, index) => {
    const code = row[0] || `EX-${index + 1}`;
    const name = row[1] || '';
    const shortName = row[2] || '';
    const category = cats[row[3]] || 'Clinical Pathology';
    const serviceSlug = slugs[row[4]] || 'pathology';
    const sample = samples[row[5]] || 'Blood';
    const fasting = row[6] === 1;
    const reportTime = times[row[7]] || 'একই দিনে রাত ৮টায়';
    const customBn = row[8] || '';
    const curatedCode = row[9] || '';
    const nameBn = customBn || catBn[category] || 'ডায়াগনস্টিক পরীক্ষা';

    return {
      id: `${code}-${index}`,
      code,
      name,
      shortName,
      nameBn,
      category,
      serviceSlug,
      sample,
      fasting,
      reportTime,
      curatedCode,
      searchHay: `${name} ${shortName} ${nameBn} ${code} ${category} ${sample}`.toLowerCase(),
    };
  });
})();

export default function TestDirectoryPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [queryText, setQueryText] = useState(() => searchParams.get('q') || '');
  const [activeCategory, setActiveCategory] = useState('all');
  const [fastingOnly, setFastingOnly] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [catalog, setCatalog] = useState(() => resolveDiagnosticCatalog());
  const [selectedTests, setSelectedTests] = useState([]);
  const [bookingModal, setBookingModal] = useState({ open: false, type: 'hospital_visit' });

  // Merge official 2,133+ public tests with any custom admin-added Firestore tests (strictly NO prices)
  const allTests = useMemo(() => {
    const customTests = Array.isArray(catalog.settings?.tests) ? catalog.settings.tests : [];
    if (customTests.length === 0) return OFFICIAL_PUBLIC_TESTS;

    const seen = new Set(
      OFFICIAL_PUBLIC_TESTS.map((t) => `${t.code.toLowerCase()}::${t.name.toLowerCase()}`)
    );
    const extras = [];
    customTests.forEach((t, i) => {
      const code = String(t.code || `CUST-${i + 1}`).trim();
      const name = String(t.name || '').trim();
      if (!name) return;
      const key = `${code.toLowerCase()}::${name.toLowerCase()}`;
      if (seen.has(key)) return;
      seen.add(key);
      const category = t.category || 'Clinical Pathology';
      extras.push({
        id: `custom-${code}-${i}`,
        code,
        name,
        shortName: String(t.shortName || '').trim(),
        nameBn: t.nameBn || 'ডায়াগনস্টিক পরীক্ষা',
        category,
        serviceSlug: t.serviceSlug || 'pathology',
        sample: t.sample || 'Blood',
        fasting: Boolean(t.fasting),
        reportTime: t.reportTime || 'একই দিনে রাত ৮টায়',
        curatedCode: t.code || '',
        searchHay: `${name} ${t.nameBn || ''} ${code} ${category} ${t.sample || ''}`.toLowerCase(),
      });
    });

    return extras.length > 0 ? [...extras, ...OFFICIAL_PUBLIC_TESTS] : OFFICIAL_PUBLIC_TESTS;
  }, [catalog.settings?.tests]);

  useEffect(() => {
    applyPageSEO({
      title: `সকল ডায়াগনস্টিক পরীক্ষার তালিকা (${allTests.length.toLocaleString('en-US')}+) | আল-আফিয়াহ হসপিটাল, চট্টগ্রাম`,
      description: `চট্টগ্রাম বাকলিয়ায় আল-আফিয়াহ হসপিটালের ${allTests.length.toLocaleString('en-US')}+ ডায়াগনস্টিক পরীক্ষার পূর্ণাঙ্গ তালিকা—প্যাথলজি, বায়োকেমিস্ট্রি, হরমোন, এক্স-রে, আল্ট্রাসনোগ্রাফি, সিটি স্ক্যান ও এমআরআই সার্চ করুন এবং অনলাইনে বুক করুন।`,
      path: '/tests',
      keywords:
        'diagnostic test list chattogram, 2000 diagnostic tests bakalia, blood test cbc lipid hba1c thyroid usg ct mri chittagong',
    });

    getDiagnosticSettings()
      .then((cfg) => setCatalog(resolveDiagnosticCatalog(cfg)))
      .catch(() => {});
  }, [allTests.length]);

  const serviceNameMap = useMemo(() => {
    const map = {};
    catalog.services.forEach((s) => {
      map[s.slug] = s;
    });
    return map;
  }, [catalog.services]);

  const categoryTabs = useMemo(() => {
    const counts = {};
    allTests.forEach((t) => {
      counts[t.category] = (counts[t.category] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));
  }, [allTests]);

  const fastingCount = useMemo(
    () => allTests.filter((t) => t.fasting).length,
    [allTests]
  );

  const filteredTests = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
    return allTests.filter((t) => {
      if (activeCategory !== 'all' && t.category !== activeCategory) return false;
      if (fastingOnly && !t.fasting) return false;
      if (tokens.length > 0) {
        for (let i = 0; i < tokens.length; i += 1) {
          if (!t.searchHay.includes(tokens[i])) return false;
        }
      }
      return true;
    });
  }, [allTests, queryText, activeCategory, fastingOnly]);

  // Reset pagination whenever filters change
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [queryText, activeCategory, fastingOnly]);

  const displayedTests = useMemo(
    () => filteredTests.slice(0, visibleCount),
    [filteredTests, visibleCount]
  );

  const toggleTest = (name) => {
    setSelectedTests((prev) =>
      prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name]
    );
  };

  return (
    <DiagnosticLayout>
      {/* Clean Light Editorial Header + Integrated Search */}
      <section className="af-hero af-hero--compact">
        <div className="af-wrap">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 18 }}>
            <button
              type="button"
              className="af-back-pill"
              onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/diagnostics'))}
            >
              <ArrowLeft size={14} /> পিছনে যান
            </button>

            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 13,
                fontWeight: 700,
                color: '#0f766e',
                background: '#ecfdf8',
                border: '1px solid #b8ece0',
                padding: '5px 13px',
                borderRadius: 999,
              }}
            >
              <Clock size={14} /> বেশিরভাগ রুটিন রিপোর্ট একই দিনে রাত ৮টায়
            </span>
          </div>

          <h1 style={{ fontSize: 'clamp(26px, 3.6vw, 38px)', lineHeight: 1.24, marginBottom: 8 }}>
            সকল ডায়াগনস্টিক পরীক্ষার তালিকা ({allTests.length.toLocaleString('en-US')}+)
          </h1>
          <p className="af-hero-lead" style={{ maxWidth: 760 }}>
            প্যাথলজি, বায়োকেমিস্ট্রি, হরমোন, এক্স-রে, আল্ট্রাসনোগ্রাফি, সিটি স্ক্যান ও এমআরআই-সহ {allTests.length.toLocaleString('en-US')}+ পরীক্ষা নাম বা কোড দিয়ে খুঁজুন এবং টিক দিয়ে সরাসরি বুকিং বা হোম স্যাম্পল রিকোয়েস্ট পাঠান।
          </p>

          {/* Integrated Search + Fasting Toggle */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginTop: 20 }}>
            <div className="af-search-pill" style={{ flex: '1 1 260px', minWidth: 0, width: '100%', marginTop: 0 }}>
              <div className="af-search-input-row">
                <Search size={18} color="#64748b" style={{ flexShrink: 0 }} />
                <input
                  type="search"
                  aria-label="পরীক্ষার নাম বা কোড দিয়ে খুঁজুন"
                  placeholder="পরীক্ষার নাম, শর্ট নাম বা কোড লিখুন (যেমন: CBC, TSH, USG, MRI, X-Ray)..."
                  value={queryText}
                  onChange={(e) => {
                    setQueryText(e.target.value);
                    if (searchParams.get('q')) setSearchParams({});
                  }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setFastingOnly((v) => !v)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                padding: '12px 18px',
                borderRadius: 14,
                border: fastingOnly ? '1.5px solid #d97706' : '1.5px solid #cbd5e1',
                background: fastingOnly ? '#fef3c7' : '#ffffff',
                color: fastingOnly ? '#92400e' : '#334155',
                fontSize: 14,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <SlidersHorizontal size={15} /> খালি পেটের পরীক্ষা ({fastingCount})
            </button>

            <button
              type="button"
              className="af-btn-emerald"
              style={{ padding: '12px 18px' }}
              onClick={() => setBookingModal({ open: true, type: 'home_sample' })}
            >
              <Home size={15} /> হোম স্যাম্পল বুক
            </button>
          </div>
        </div>
      </section>

      <div className="af-wrap" style={{ paddingTop: 26, paddingBottom: 96 }}>
        {/* Official Department Category Filter Tabs */}
        <div className="af-tabs">
          <button
            type="button"
            className={`af-tab ${activeCategory === 'all' ? 'active' : ''}`}
            onClick={() => setActiveCategory('all')}
          >
            সব বিভাগ ({allTests.length.toLocaleString('en-US')})
          </button>
          {categoryTabs.map((cat) => (
            <button
              key={cat.name}
              type="button"
              className={`af-tab ${activeCategory === cat.name ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat.name)}
            >
              {cat.name} ({cat.count})
            </button>
          ))}
        </div>

        {/* Live Match Count Strip */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 8,
            marginBottom: 12,
            fontSize: 13.5,
            color: '#475569',
            fontWeight: 600,
          }}
        >
          <span>
            মোট <strong>{filteredTests.length.toLocaleString('en-US')}টি</strong> পরীক্ষা পাওয়া গেছে
            {filteredTests.length > displayedTests.length
              ? ` (প্রদর্শিত ${displayedTests.length}টি)`
              : ''}
          </span>
          {(queryText || activeCategory !== 'all' || fastingOnly) && (
            <button
              type="button"
              onClick={() => {
                setQueryText('');
                setActiveCategory('all');
                setFastingOnly(false);
                if (searchParams.get('q')) setSearchParams({});
              }}
              style={{
                border: '1px solid #cbd5e1',
                background: '#ffffff',
                color: '#0f172a',
                borderRadius: 999,
                padding: '4px 12px',
                fontSize: 12.5,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              ফিল্টার রিসেট করুন
            </button>
          )}
        </div>

        {/* Interactive Clickable Test Directory Table (Strictly NO Prices) */}
        <div className="af-panel" style={{ overflow: 'hidden' }}>
          <div className="af-dir-row af-dir-head">
            <span />
            <span>পরীক্ষার নাম ও কোড</span>
            <span>বিভাগ</span>
            <span>নমুনা</span>
            <span>রিপোর্ট সময়</span>
            <span style={{ textAlign: 'right' }}>নির্বাচন</span>
          </div>

          {displayedTests.length === 0 ? (
            <div style={{ padding: 48, textAlign: 'center', color: '#64748b', fontSize: 15 }}>
              এই সার্চে কোনো পরীক্ষা পাওয়া যায়নি। অন্য নাম লিখে চেষ্টা করুন অথবা সরাসরি কল করুন:{' '}
              <a href="tel:01898792305" style={{ color: '#1c5fa8', fontWeight: 700 }}>
                ০১৮৯৮-৭৯২৩০৫
              </a>
            </div>
          ) : (
            displayedTests.map((t) => {
              const svc = serviceNameMap[t.serviceSlug];
              const isPicked = selectedTests.includes(t.name);
              return (
                <div
                  key={t.id}
                  className={`af-dir-row ${isPicked ? 'selected' : ''}`}
                  onClick={() => toggleTest(t.name)}
                >
                  <div className={`af-checkbox ${isPicked ? 'checked' : ''}`} style={{ marginTop: 2 }}>
                    {isPicked && <Check size={14} strokeWidth={3} />}
                  </div>

                  <div className="af-dir-col">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: 15, color: '#0f172a' }}>{t.name}</strong>
                      <span
                        style={{
                          fontSize: 11.5,
                          color: '#475569',
                          background: '#f1f5f9',
                          padding: '2px 7px',
                          borderRadius: 6,
                          fontWeight: 700,
                        }}
                      >
                        {t.code}
                      </span>
                      {t.shortName && t.shortName.toLowerCase() !== t.name.toLowerCase() && (
                        <span
                          style={{
                            fontSize: 11.5,
                            color: '#0f766e',
                            background: '#f0fdfa',
                            border: '1px solid #ccfbf1',
                            padding: '1px 7px',
                            borderRadius: 6,
                            fontWeight: 700,
                          }}
                        >
                          {t.shortName}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 13.5, color: '#475569', marginTop: 2 }}>{t.nameBn}</div>
                    <div style={{ marginTop: 6, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                      {t.fasting && (
                        <span className="af-fasting-tag">
                          <AlertTriangle size={12} /> খালি পেটে আসতে হবে
                        </span>
                      )}
                      {t.curatedCode && (
                        <Link
                          to={`/test/${getTestSlug({ code: t.curatedCode, name: t.name })}`}
                          onClick={(e) => e.stopPropagation()}
                          style={{
                            fontSize: 12.5,
                            fontWeight: 700,
                            color: '#0D7C73',
                            textDecoration: 'none',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 3,
                          }}
                        >
                          <span>বিস্তারিত ও নরমাল রেঞ্জ</span> <ArrowRight size={12} aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  </div>

                  <div className="af-dir-col">
                    {svc ? (
                      <Link
                        to={`/diagnostics/${svc.slug}`}
                        onClick={(e) => e.stopPropagation()}
                        style={{
                          fontSize: 12.5,
                          fontWeight: 700,
                          color: svc.color || '#1c5fa8',
                          background: `${svc.color || '#1c5fa8'}14`,
                          padding: '4px 10px',
                          borderRadius: 999,
                          textDecoration: 'none',
                          display: 'inline-block',
                        }}
                      >
                        {t.category}
                      </Link>
                    ) : (
                      <span
                        style={{
                          fontSize: 12.5,
                          fontWeight: 700,
                          color: '#07547b',
                          background: '#eef8f7',
                          padding: '4px 10px',
                          borderRadius: 999,
                          display: 'inline-block',
                        }}
                      >
                        {t.category}
                      </span>
                    )}
                  </div>

                  <div className="af-dir-col">
                    <span className="af-meta-pill">{t.sample}</span>
                  </div>
                  <div className="af-dir-col">
                    <span className="af-meta-pill af-meta-pill--time">{t.reportTime}</span>
                  </div>

                  <div className="af-dir-col" style={{ textAlign: 'right' }}>
                    <span
                      className="af-row-action"
                      style={
                        isPicked
                          ? { borderColor: '#0d9488', background: '#0d9488', color: '#ffffff' }
                          : undefined
                      }
                    >
                      {isPicked ? '✓ যুক্ত' : '+ যোগ'}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Smooth Load More Pagination */}
        {filteredTests.length > displayedTests.length && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap', marginTop: 20 }}>
            <button
              type="button"
              className="af-btn-primary"
              onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              style={{ padding: '11px 22px', fontSize: 14.5 }}
            >
              <ChevronDown size={16} aria-hidden="true" />
              <span>
                আরও {Math.min(PAGE_SIZE, filteredTests.length - displayedTests.length)}টি পরীক্ষা দেখুন (বাকি{' '}
                {(filteredTests.length - displayedTests.length).toLocaleString('en-US')}টি)
              </span>
            </button>
          </div>
        )}

        {/* Helpful Footer Call Strip */}
        <div
          style={{
            marginTop: 22,
            padding: '16px 20px',
            borderRadius: 16,
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
            fontSize: 14,
            color: '#475569',
          }}
        >
          <span>পরীক্ষার রেট বা প্রস্তুতি জানতে চান? সরাসরি আমাদের ল্যাব রিসিপশনে কল করুন।</span>
          <a href="tel:01898792305" className="af-btn-outline" style={{ padding: '8px 15px', fontSize: 13.5 }}>
            <PhoneCall size={14} color="#1c5fa8" /> ল্যাব কল: ০১৮৯৮-৭৯২৩০৫
          </a>
        </div>
      </div>

      {/* Floating Cart Dock */}
      {selectedTests.length > 0 && (
        <div className="af-cart-dock">
          <span style={{ fontSize: 14, fontWeight: 700 }}>
            {selectedTests.length}টি পরীক্ষা নির্বাচিত
          </span>
          <button
            type="button"
            className="af-btn-emerald"
            onClick={() => setBookingModal({ open: true, type: 'hospital_visit' })}
            style={{ padding: '8px 16px' }}
          >
            <span>বুকিং / হোম স্যাম্পল</span> <ArrowRight size={15} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setSelectedTests([])}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#cbd5e1',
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
