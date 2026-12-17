// src/components/diagnostics/HealthPackagesPage.jsx
// ==================================================
// 🎁 Health Checkup Packages & Offers Page (/packages)
// ==================================================
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  AlertTriangle,
  CalendarCheck,
  PhoneCall,
  Sparkles,
  MessageCircle,
} from 'lucide-react';
import DiagnosticLayout, { HeroWave, DiagnosticBookingModal } from './DiagnosticLayout';
import { HEALTH_PACKAGES } from '../../data/diagnosticsData';
import { getDiagnosticSettings } from '../../services/diagnosticService';
import { applyPageSEO } from '../../utils/seoMeta';

export default function HealthPackagesPage() {
  const [packagePrices, setPackagePrices] = useState({});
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
      .then((cfg) => {
        if (cfg?.packagePrices) setPackagePrices(cfg.packagePrices);
      })
      .catch(() => {});
  }, []);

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
            <span className="diag-breadcrumb-cur">হেলথ চেকআপ প্যাকেজ</span>
          </div>

          <div className="diag-hero-pill">
            <Sparkles size={14} color="#5eead4" />
            <span>বিশেষ ছাড়ে সাশ্রয়ী হেলথ চেকআপ প্যাকেজ</span>
          </div>

          <h1>আল-আফিয়াহ হেলথ চেকআপ প্যাকেজ</h1>
          <p className="diag-hero-lead">
            রোগ হওয়ার আগেই সচেতন হোন—ডায়াবেটিস, হৃদরোগ, থাইরয়েড, লিভার-কিডনি ও পূর্ণাঙ্গ শারীরিক চেকআপের বিশেষ প্যাকেজ এখন সাশ্রয়ী মূল্যে ও হোম স্যাম্পল সুবিধাসহ।
          </p>
        </div>
        <HeroWave />
      </section>

      <div className="diag-container">
        <div className="diag-pkg-grid">
          {HEALTH_PACKAGES.map((pkg, idx) => {
            const customPrice = packagePrices?.[pkg.id];
            const isFeatured = idx === 0;
            return (
              <article
                key={pkg.id}
                className={`diag-pkg-card ${isFeatured ? 'featured' : ''}`}
              >
                <div>
                  <div
                    className="diag-pkg-bar"
                    style={{ background: isFeatured ? '#0d7c7b' : '#cbd9df' }}
                  />

                  <div className="diag-pkg-body">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 10,
                        marginBottom: 14,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 12.5,
                          fontWeight: 700,
                          color: isFeatured ? '#ffffff' : '#0d7c7b',
                          background: isFeatured ? '#0d7c7b' : '#ecf8f7',
                          border: isFeatured ? 'none' : '1px solid #bfe5e2',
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

                    <h2 style={{ fontSize: 21, lineHeight: 1.3, marginBottom: 4 }}>
                      {pkg.titleBn}
                    </h2>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#0d7c7b', marginBottom: 12 }}>
                      {pkg.titleEn}
                    </div>

                    <p style={{ fontSize: 14.5, color: '#475569', lineHeight: 1.65, marginBottom: 16 }}>
                      {pkg.subtitle}
                    </p>

                    {pkg.fasting && (
                      <div style={{ marginBottom: 16 }}>
                        <span className="diag-fasting-badge">
                          <AlertTriangle size={12} /> ৮–১২ ঘণ্টা খালি পেটে আসতে হবে
                        </span>
                      </div>
                    )}

                    <div style={{ height: 1, background: '#eef4f5', margin: '0 0 16px' }} />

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
                            color="#0d7c7b"
                            style={{ flexShrink: 0, marginTop: 2 }}
                          />
                          <span>{t}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="diag-pkg-foot">
                  {customPrice ? (
                    <div style={{ textAlign: 'center', marginBottom: 4 }}>
                      <span style={{ fontSize: 24, fontWeight: 700, color: '#0a2e3d' }}>
                        ৳{customPrice}
                      </span>{' '}
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#0d7c7b' }}>
                        (বিশেষ প্যাকেজ মূল্য)
                      </span>
                    </div>
                  ) : (
                    <div
                      style={{
                        fontSize: 13.5,
                        fontWeight: 700,
                        color: '#0d7c7b',
                        textAlign: 'center',
                        marginBottom: 2,
                      }}
                    >
                      বিশেষ ডিসকাউন্টেড প্যাকেজ মূল্য
                    </div>
                  )}

                  <button
                    type="button"
                    className="diag-cta"
                    onClick={() => setSelectedPkg(pkg)}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      background: isFeatured ? '#c95b3c' : '#0d7c7b',
                      boxShadow: isFeatured
                        ? '0 6px 16px -6px rgba(201, 91, 60, 0.5)'
                        : '0 6px 16px -6px rgba(13, 124, 123, 0.45)',
                    }}
                  >
                    <CalendarCheck size={16} /> প্যাকেজ বুক করুন
                  </button>

                  <a
                    href="tel:01886776512"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      fontSize: 13.5,
                      fontWeight: 600,
                      color: '#475569',
                      textDecoration: 'none',
                      paddingTop: 4,
                    }}
                  >
                    <PhoneCall size={14} color="#0d7c7b" /> দাম জানতে কল: ০১৮৮৬-৭৭৬৫১২
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        {/* Custom / Corporate Checkup CTA */}
        <section className="diag-cta-card" style={{ marginBottom: 72 }}>
          <div>
            <h2>পরিবার বা অফিসের জন্য কাস্টম হেলথ চেকআপ দরকার?</h2>
            <p>
              আমাদের সাথে যোগাযোগ করলে আপনার প্রয়োজন অনুযায়ী সাশ্রয়ী কাস্টম প্যাকেজ ও বাসা/অফিস থেকে হোম স্যাম্পল কালেকশনের ব্যবস্থা করে দেব।
            </p>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <a href="tel:01886776512" className="diag-cta">
              <PhoneCall size={16} /> ০১৮৮৬-৭৭৬৫১২
            </a>
            <a
              href="https://wa.me/8801886776512?text=%E0%A6%86%E0%A6%B8%E0%A6%B8%E0%A6%BE%E0%A6%B2%E0%A6%BE%E0%A6%AE%E0%A7%81%20%E0%A6%86%E0%A6%B2%E0%A6%BE%E0%A6%87%E0%A6%95%E0%A7%81%E0%A6%AE!%20%E0%A6%86%E0%A6%AE%E0%A6%BF%20%E0%A6%B9%E0%A7%87%E0%A6%B2%E0%A6%A5%20%E0%A6%9A%E0%A7%87%E0%A6%95%E0%A6%86%E0%A6%AA%20%E0%A6%AA%E0%A7%8D%E0%A6%AF%E0%A6%BE%E0%A6%95%E0%A7%87%E0%A6%9C%20%E0%A6%B8%E0%A6%AE%E0%A7%8D%E0%A6%AA%E0%A6%B0%E0%A7%8D%E0%A6%95%E0%A7%87%20%E0%A6%9C%E0%A6%BE%E0%A6%A8%E0%A6%A4%E0%A7%87%20%E0%A6%9A%E0%A6%BE%E0%A6%87%E0%A5%A4"
              target="_blank"
              rel="noopener noreferrer"
              className="diag-btn-white"
            >
              <MessageCircle size={16} color="#15803d" /> WhatsApp-এ জানুন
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
