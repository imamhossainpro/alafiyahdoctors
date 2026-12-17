// src/components/diagnostics/HealthPackagesPage.jsx
// ==================================================
// 🎁 Health Checkup Packages & Offers Page (/packages)
// ==================================================
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, AlertTriangle, CalendarCheck, PhoneCall, Sparkles } from 'lucide-react';
import DiagnosticLayout, { DiagnosticBookingModal } from './DiagnosticLayout';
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
      <style>{`
        .hp-hero { background: linear-gradient(135deg, #072244 0%, #0f4c81 52%, #0d9488 100%); color: #fff; padding: 40px 16px 64px; position: relative; }
        .hp-hero::after { content: ''; position: absolute; left: 0; right: 0; bottom: -1px; height: 32px; background: #f5f9fc; border-radius: 50% 50% 0 0 / 100% 100% 0 0; }
        .hp-grid { max-width: 1140px; margin: 0 auto; padding: 24px 16px 60px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; }
        .hp-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 20px; overflow: hidden; display: flex; flex-direction: column; justify-content: space-between; box-shadow: 0 4px 20px rgba(15, 23, 42, 0.05); transition: transform 0.2s, box-shadow 0.2s; }
        .hp-card:hover { transform: translateY(-4px); box-shadow: 0 16px 36px rgba(15, 76, 129, 0.13); }
        @media (max-width: 960px) { .hp-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        @media (max-width: 620px) { .hp-grid { grid-template-columns: 1fr; } }
      `}</style>

      <section className="hp-hero">
        <div style={{ maxWidth: 1140, margin: '0 auto', position: 'relative', zIndex: 2 }}>
          <div style={{ fontSize: 13, color: '#bae6fd', marginBottom: 10, fontWeight: 600 }}>
            <Link to="/" style={{ color: '#bae6fd', textDecoration: 'none' }}>হোম</Link> ›{' '}
            <span style={{ color: '#fff' }}>হেলথ চেকআপ প্যাকেজ</span>
          </div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 12px', borderRadius: 999, background: 'rgba(254,240,138,0.16)', color: '#fef08a', fontSize: 12.5, fontWeight: 700, marginBottom: 10 }}>
            <Sparkles size={14} /> বিশেষ ছাড়ে সাশ্রয়ী হেলথ চেকআপ
          </div>
          <h1 style={{ margin: '0 0 8px', fontSize: 'clamp(24px, 3.8vw, 36px)', fontWeight: 800 }}>
            আল-আফিয়াহ হেলথ চেকআপ প্যাকেজ
          </h1>
          <p style={{ margin: 0, maxWidth: 660, fontSize: 15, color: '#e2e8f0', lineHeight: 1.6 }}>
            রোগ হওয়ার আগেই সচেতন হোন—ডায়াবেটিস, হৃদরোগ, থাইরয়েড ও পূর্ণাঙ্গ শারীরিক চেকআপের বিশেষ প্যাকেজ এখন সাশ্রয়ী মূল্যে ও হোম স্যাম্পল সুবিধাসহ।
          </p>
        </div>
      </section>

      <div className="hp-grid">
        {HEALTH_PACKAGES.map((pkg) => {
          const customPrice = packagePrices?.[pkg.id];
          return (
            <article key={pkg.id} className="hp-card">
              <div>
                <div style={{ background: `linear-gradient(135deg, ${pkg.color}, #0b2e59)`, color: '#fff', padding: '20px 20px 18px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <span style={{ fontSize: 11.5, fontWeight: 800, background: 'rgba(255,255,255,0.2)', padding: '3px 10px', borderRadius: 999 }}>
                      {pkg.badge}
                    </span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#fef08a' }}>
                      {pkg.tests.length}টি পরীক্ষা
                    </span>
                  </div>
                  <h2 style={{ margin: '0 0 4px', fontSize: 19, fontWeight: 800, lineHeight: 1.25 }}>
                    {pkg.titleBn}
                  </h2>
                  <div style={{ fontSize: 12.5, opacity: 0.88 }}>{pkg.titleEn}</div>
                </div>

                <div style={{ padding: 20 }}>
                  <p style={{ margin: '0 0 14px', fontSize: 13.5, color: '#475569', lineHeight: 1.55 }}>
                    {pkg.subtitle}
                  </p>

                  {pkg.fasting && (
                    <div style={{ marginBottom: 12 }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11.5, fontWeight: 700, color: '#b45309', background: '#fef3c7', padding: '3px 9px', borderRadius: 999 }}>
                        <AlertTriangle size={12} /> ৮–১২ ঘণ্টা খালি পেটে আসতে হবে
                      </span>
                    </div>
                  )}

                  <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 7 }}>
                    {pkg.tests.map((t) => (
                      <li key={t} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 13.5, color: '#1e293b', fontWeight: 600 }}>
                        <CheckCircle2 size={15} color={pkg.color} style={{ flexShrink: 0 }} />
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div style={{ padding: '14px 20px 20px', borderTop: '1px solid #f1f5f9', display: 'flex', flexDirection: 'column', gap: 9 }}>
                {customPrice ? (
                  <div style={{ fontSize: 22, fontWeight: 800, color: '#0b2e59', textAlign: 'center' }}>
                    ৳{customPrice}{' '}
                    <span style={{ fontSize: 12.5, fontWeight: 600, color: '#0d9488' }}>(বিশেষ প্যাকেজ মূল্য)</span>
                  </div>
                ) : (
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#0f766e', textAlign: 'center' }}>
                    আকর্ষণীয় ডিসকাউন্টেড প্যাকেজ মূল্য
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setSelectedPkg(pkg)}
                  style={{
                    width: '100%',
                    padding: '11px',
                    borderRadius: 11,
                    border: 'none',
                    background: `linear-gradient(135deg, ${pkg.color}, #0d9488)`,
                    color: '#fff',
                    fontSize: 14,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    fontFamily: 'inherit',
                  }}
                >
                  <CalendarCheck size={16} /> প্যাকেজ বুক করুন
                </button>

                <a
                  href="tel:01886776512"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, fontSize: 12.5, fontWeight: 700, color: '#475569', textDecoration: 'none' }}
                >
                  <PhoneCall size={13} color="#1c5fa8" /> দাম জানতে কল: ০১৮৮৬-৭৭৬৫১২
                </a>
              </div>
            </article>
          );
        })}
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
