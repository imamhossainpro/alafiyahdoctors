// src/components/diagnostics/HealthPackagesPage.jsx
// ==================================================
// 🎁 Al-Afiyah Original Health Checkup Packages (/packages)
// ==================================================
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  AlertTriangle,
  CalendarCheck,
  PhoneCall,
  Sparkles,
  MessageCircle,
  ArrowLeft,
  Clock,
} from 'lucide-react';
import DiagnosticLayout, { DiagnosticBookingModal } from './DiagnosticLayout';
import {
  getDiagnosticSettings,
  resolveDiagnosticCatalog,
} from '../../services/diagnosticService';
import { applyPageSEO } from '../../utils/seoMeta';

export default function HealthPackagesPage() {
  const navigate = useNavigate();
  const [catalog, setCatalog] = useState(() => resolveDiagnosticCatalog());
  const [selectedPkg, setSelectedPkg] = useState(null);

  useEffect(() => {
    applyPageSEO({
      title: 'হেলথ চেকআপ প্যাকেজ ও ডিসকাউন্ট অফার | আল-আফিয়াহ হসপিটাল, চট্টগ্রাম',
      description:
        'চট্টগ্রাম বাকলিয়ায় সাশ্রয়ী মূল্যে ডায়াবেটিস, হার্ট, থাইরয়েড, প্রেগন্যান্সি ও ফুল বডি হেলথ চেকআপ প্যাকেজ—অনলাইনে বুক করুন আল-আফিয়াহ হসপিটালে।',
      path: '/packages',
      keywords:
        'health checkup package chattogram, full body checkup bakalia, diabetes heart checkup chittagong',
    });

    getDiagnosticSettings()
      .then((cfg) => setCatalog(resolveDiagnosticCatalog(cfg)))
      .catch(() => {});
  }, []);

  const packages = catalog.packages;

  return (
    <DiagnosticLayout>
      {/* Clean Light Editorial Header */}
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
              <Clock size={14} /> রুটিন রিপোর্ট একই দিনে রাত ৮টায়
            </span>
          </div>

          <div className="af-badge" style={{ marginBottom: 14 }}>
            <Sparkles size={14} color="#0d9488" />
            <span>বিশেষ ছাড়ে সাশ্রয়ী হেলথ চেকআপ</span>
          </div>

          <h1 style={{ fontSize: 'clamp(26px, 3.8vw, 40px)', lineHeight: 1.24, marginBottom: 10 }}>
            আল-আফিয়াহ হেলথ চেকআপ প্যাকেজ
          </h1>
          <p className="af-hero-lead" style={{ maxWidth: 680 }}>
            রোগ হওয়ার আগেই সচেতন হোন—ডায়াবেটিস, হৃদরোগ, থাইরয়েড, লিভার-কিডনি ও পূর্ণাঙ্গ শারীরিক চেকআপের বিশেষ প্যাকেজ এখন সাশ্রয়ী মূল্যে ও হোম স্যাম্পল সুবিধাসহ।
          </p>
        </div>
      </section>

      <div className="af-wrap">
        <div className="af-pkg-grid">
          {packages.map((pkg, idx) => {
            const customPrice = pkg.price;
            const isPopular = idx === 0;
            return (
              <article
                key={pkg.id}
                className={`af-pkg-card ${isPopular ? 'popular' : ''}`}
              >
                <div>
                  <div
                    className="af-pkg-top"
                    style={{
                      background: isPopular
                        ? 'linear-gradient(135deg, #eef5fc 0%, #ecfdf8 100%)'
                        : '#f8fafc',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 10,
                        marginBottom: 12,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 12.5,
                          fontWeight: 700,
                          color: isPopular ? '#ffffff' : pkg.color,
                          background: isPopular ? '#1c5fa8' : `${pkg.color}16`,
                          padding: '4px 12px',
                          borderRadius: 999,
                        }}
                      >
                        {pkg.badge}
                      </span>
                      <span style={{ fontSize: 13, fontWeight: 700, color: '#64748b' }}>
                        {pkg.tests.length}টি পরীক্ষা
                      </span>
                    </div>

                    <h2 style={{ fontSize: 20.5, lineHeight: 1.3, marginBottom: 4 }}>
                      {pkg.titleBn}
                    </h2>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#1c5fa8' }}>
                      {pkg.titleEn}
                    </div>
                  </div>

                  <div style={{ padding: '20px 24px' }}>
                    <p style={{ fontSize: 14, color: '#475569', lineHeight: 1.65, marginBottom: 14 }}>
                      {pkg.subtitle}
                    </p>

                    {pkg.fasting && (
                      <div style={{ marginBottom: 14 }}>
                        <span className="af-fasting-tag">
                          <AlertTriangle size={12} /> ৮–১২ ঘণ্টা খালি পেটে আসতে হবে
                        </span>
                      </div>
                    )}

                    <ul
                      style={{
                        listStyle: 'none',
                        padding: 0,
                        margin: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 9,
                      }}
                    >
                      {pkg.tests.map((t) => (
                        <li
                          key={t}
                          style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: 9,
                            fontSize: 14,
                            color: '#1e293b',
                            fontWeight: 500,
                            lineHeight: 1.45,
                          }}
                        >
                          <CheckCircle2
                            size={16}
                            color="#0d9488"
                            style={{ flexShrink: 0, marginTop: 2 }}
                          />
                          <span>{t}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div
                  style={{
                    padding: '18px 24px 24px',
                    borderTop: '1px solid #f1f5f9',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  {customPrice ? (
                    <div style={{ textAlign: 'center', marginBottom: 2 }}>
                      <span style={{ fontSize: 24, fontWeight: 700, color: '#0f172a' }}>
                        ৳{customPrice}
                      </span>{' '}
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#0d9488' }}>
                        (বিশেষ প্যাকেজ মূল্য)
                      </span>
                    </div>
                  ) : (
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0f766e', textAlign: 'center' }}>
                      আকর্ষণীয় ডিসকাউন্টেড প্যাকেজ মূল্য
                    </div>
                  )}

                  <button
                    type="button"
                    className={isPopular ? 'af-btn-primary' : 'af-btn-emerald'}
                    onClick={() => setSelectedPkg(pkg)}
                    style={{ width: '100%', padding: '12px 16px' }}
                  >
                    <CalendarCheck size={16} /> প্যাকেজ বুক করুন
                  </button>

                  <a
                    href="tel:01898792305"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      fontSize: 13.5,
                      fontWeight: 600,
                      color: '#475569',
                      textDecoration: 'none',
                      paddingTop: 2,
                    }}
                  >
                    <PhoneCall size={14} color="#1c5fa8" /> দাম জানতে কল: ০১৮৯৮-৭৯২৩০৫
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        {/* Custom / Corporate Checkup CTA */}
        <section className="af-callout" style={{ marginBottom: 72 }}>
          <div>
            <h2>পরিবার বা অফিসের জন্য কাস্টম হেলথ চেকআপ দরকার?</h2>
            <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.88)', maxWidth: 580 }}>
              আমাদের সাথে যোগাযোগ করলে আপনার প্রয়োজন অনুযায়ী সাশ্রয়ী কাস্টম প্যাকেজ ও বাসা/অফিস থেকে হোম স্যাম্পল কালেকশনের ব্যবস্থা করে দেব।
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
              href="https://wa.me/8801886776512?text=%E0%A6%86%E0%A6%B8%E0%A6%B8%E0%A6%BE%E0%A6%B2%E0%A6%BE%E0%A6%AE%E0%A7%81%20%E0%A6%86%E0%A6%B2%E0%A6%BE%E0%A6%87%E0%A6%95%E0%A7%81%E0%A6%AE!%20%E0%A6%86%E0%A6%AE%E0%A6%BF%20%E0%A6%B9%E0%A7%87%E0%A6%B2%E0%A6%A5%20%E0%A6%9A%E0%A7%87%E0%A6%95%E0%A6%86%E0%A6%AA%20%E0%A6%AA%E0%A7%8D%E0%A6%AF%E0%A6%BE%E0%A6%95%E0%A7%87%E0%A6%9C%20%E0%A6%B8%E0%A6%AE%E0%A7%8D%E0%A6%AA%E0%A6%B0%E0%A7%8D%E0%A6%95%E0%A7%87%20%E0%A6%9C%E0%A6%BE%E0%A6%A8%E0%A6%A4%E0%A7%87%20%E0%A6%9A%E0%A6%BE%E0%A6%87%E0%A5%A4"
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
              <MessageCircle size={16} /> WhatsApp-এ জানুন
            </a>
          </div>
        </section>
      </div>

      <DiagnosticBookingModal
        isOpen={Boolean(selectedPkg)}
        onClose={() => setSelectedPkg(null)}
        initialType="package"
        initialPackageTitle={selectedPkg ? `${selectedPkg.titleBn} (${selectedPkg.titleEn})` : ''}
        initialTests={selectedPkg?.tests || []}
      />
    </DiagnosticLayout>
  );
}
