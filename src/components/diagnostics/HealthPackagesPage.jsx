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

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
function toBnNum(val) {
  return String(val ?? '').replace(/\d/g, (d) => BN_DIGITS[Number(d)] || d);
}

const pkgSvgProps = (size = 28, color = 'currentColor') => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: color,
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
});

// 🩺 বেসিক হেলথ চেকআপ — Stethoscope + Check Pulse
function BasicCheckupIcon({ size = 28, color = 'currentColor' }) {
  return (
    <svg {...pkgSvgProps(size, color)}>
      <path d="M5 4v5a5 5 0 0 0 10 0V4" />
      <path d="M5 4h2" />
      <path d="M13 4h2" />
      <path d="M10 14v2a4 4 0 0 0 8 0v-2.5" />
      <circle cx="18" cy="11.5" r="2" />
      <path d="M8.5 8h3" />
      <path d="M10 6.5v3" />
    </svg>
  );
}

// 💧 ডায়াবেটিস কেয়ার — Blood Glucose Drop + Glucometer Level Line
function DiabetesDropIcon({ size = 28, color = 'currentColor' }) {
  return (
    <svg {...pkgSvgProps(size, color)}>
      <path d="M12 2.8C8.2 7.3 5.5 10.9 5.5 14.5a6.5 6.5 0 0 0 13 0c0-3.6-2.7-7.2-6.5-11.7Z" />
      <path d="M9 14.5h2l1-2.5 1.4 4 1-1.5h1.6" />
    </svg>
  );
}

// ❤️ হার্ট ও কার্ডিয়াক — Heart + Live ECG Pulse Wave
function CardiacHeartIcon({ size = 28, color = 'currentColor' }) {
  return (
    <svg {...pkgSvgProps(size, color)}>
      <path d="M12 20.5s-7.5-4.7-9-9.4C2 7.8 4.2 4.5 7.6 4.5c2 0 3.5 1.1 4.4 2.5.9-1.4 2.4-2.5 4.4-2.5 3.4 0 5.6 3.3 4.6 6.6-1.5 4.7-9 9.4-9 9.4Z" />
      <path d="M6.2 12h2.4l1.3-2.7 2.1 5.2 1.4-2.5h2.6" />
    </svg>
  );
}

// 🦋 থাইরয়েড ও ভিটামিন — Butterfly Thyroid Gland + Wellness Spark
function ThyroidVitaminIcon({ size = 28, color = 'currentColor' }) {
  return (
    <svg {...pkgSvgProps(size, color)}>
      <path d="M12 8.5c-.8-2.4-3-4-5.2-3.5-2 .5-3 2.7-2.4 5.4.5 2.4 2.2 4.8 4.4 5.1 1.5.2 2.6-.7 3.2-2.2" />
      <path d="M12 8.5c.8-2.4 3-4 5.2-3.5 2 .5 3 2.7 2.4 5.4-.5 2.4-2.2 4.8-4.4 5.1-1.5.2-2.6-.7-3.2-2.2" />
      <path d="M12 4.5v15" />
      <path d="M9.5 19.5h5" />
    </svg>
  );
}

// 🌸 প্রেগন্যান্সি অ্যান্টিনেটাল — Maternal Care Lotus & Protective Crescent (ZERO human figure/face)
function MaternalCareIcon({ size = 28, color = 'currentColor' }) {
  return (
    <svg {...pkgSvgProps(size, color)}>
      <path d="M12 4.2c2.1 2.4 3.2 4.9 3.2 7.3 0 2.6-1.4 4.5-3.2 5.6-1.8-1.1-3.2-3-3.2-5.6 0-2.4 1.1-4.9 3.2-7.3Z" />
      <path d="M12 17.1c-3.3-.3-6.2-2.6-7.2-6 2.5-.5 4.9.4 6.4 2.1" />
      <path d="M12 17.1c3.3-.3 6.2-2.6 7.2-6-2.5-.5-4.9.4-6.4 2.1" />
      <path d="M6.5 20h11" />
    </svg>
  );
}

// 🛡️ এক্সিকিউটিভ ফুল বডি — 360° Complete Medical Shield + Clinical Cross
function ExecutiveShieldIcon({ size = 28, color = 'currentColor' }) {
  return (
    <svg {...pkgSvgProps(size, color)}>
      <path d="M12 2.8 4.5 6v5.8c0 4.6 3.1 8.4 7.5 9.7 4.4-1.3 7.5-5.1 7.5-9.7V6L12 2.8Z" />
      <path d="M12 8v7.6" />
      <path d="M8.2 11.8h7.6" />
    </svg>
  );
}

// 🎨 Color Psychology & Instant-Recognition Theme per Health Checkup Package
function getPackagePsychologyTheme(pkg = {}) {
  const key = `${pkg.id || ''} ${pkg.titleBn || ''} ${pkg.titleEn || ''}`.toLowerCase();

  // 1. হার্ট / কার্ডিয়াক — Vital Crimson Red (হৃদস্পন্দন, প্রাণশক্তি ও জরুরি সুরক্ষা)
  if (/heart|cardiac|হার্ট|কার্ডিয়াক|কার্ডিয়াক|হৃদ/.test(key)) {
    return {
      Icon: CardiacHeartIcon,
      primary: '#dc2626',
      gradient: 'linear-gradient(135deg, #b91c1c 0%, #ef4444 100%)',
      headerBg: 'linear-gradient(135deg, #fff5f5 0%, #ffe8ec 100%)',
      border: '#fecaca',
      badgeBg: '#dc2626',
      badgeText: '#ffffff',
      countBg: '#ffffff',
      countBorder: '#fecaca',
      shadow: 'rgba(220, 38, 38, 0.30)',
    };
  }

  // 2. ডায়াবেটিস — International Diabetes Clinical Royal Blue (স্থিরতা, নিয়ন্ত্রণ ও আস্থা)
  if (/diabetes|sugar|ডায়াবেটিস|ডায়াবেটিস/.test(key)) {
    return {
      Icon: DiabetesDropIcon,
      primary: '#1d4ed8',
      gradient: 'linear-gradient(135deg, #1e40af 0%, #2563eb 100%)',
      headerBg: 'linear-gradient(135deg, #eff6ff 0%, #e4efff 100%)',
      border: '#bfdbfe',
      badgeBg: '#1d4ed8',
      badgeText: '#ffffff',
      countBg: '#ffffff',
      countBorder: '#bfdbfe',
      shadow: 'rgba(29, 78, 216, 0.30)',
    };
  }

  // 3. থাইরয়েড ও ভিটামিন — Endocrine Royal Violet (হরমোন ভারসাম্য ও এনার্জি সজীবতা)
  if (/thyroid|vitamin|hormone|থাইরয়েড|থাইরয়েড|ভিটামিন|হরমোন/.test(key)) {
    return {
      Icon: ThyroidVitaminIcon,
      primary: '#7c3aed',
      gradient: 'linear-gradient(135deg, #6d28d9 0%, #9333ea 100%)',
      headerBg: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)',
      border: '#ddd6fe',
      badgeBg: '#7c3aed',
      badgeText: '#ffffff',
      countBg: '#ffffff',
      countBorder: '#ddd6fe',
      shadow: 'rgba(124, 58, 237, 0.30)',
    };
  }

  // 4. প্রেগন্যান্সি / মাতৃসেবা — Warm Maternal Rose-Pink (মাতৃত্বের কোমলতা ও পর্দাশীল সুরক্ষা)
  if (/pregnancy|maternal|antenatal|প্রেগন্যান্সি|মাতৃ|গর্ভ/.test(key)) {
    return {
      Icon: MaternalCareIcon,
      primary: '#be185d',
      gradient: 'linear-gradient(135deg, #9d174d 0%, #ec4899 100%)',
      headerBg: 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%)',
      border: '#fbcfe8',
      badgeBg: '#be185d',
      badgeText: '#ffffff',
      countBg: '#ffffff',
      countBorder: '#fbcfe8',
      shadow: 'rgba(190, 24, 93, 0.30)',
    };
  }

  // 5. এক্সিকিউটিভ ফুল বডি — Deep Executive Ocean + Warm Amber Gold (৩৬০° প্রিমিয়াম সুরক্ষা)
  if (/executive|full-body|full body|এক্সিকিউটিভ|ফুল বডি/.test(key)) {
    return {
      Icon: ExecutiveShieldIcon,
      primary: '#07547b',
      gradient: 'linear-gradient(135deg, #031526 0%, #07547b 100%)',
      headerBg: 'linear-gradient(135deg, #eef8f7 0%, #e0f1f6 100%)',
      border: '#bae6fd',
      badgeBg: '#b45309',
      badgeText: '#ffffff',
      countBg: '#ffffff',
      countBorder: '#bae6fd',
      shadow: 'rgba(7, 84, 123, 0.34)',
    };
  }

  // 6. বেসিক হেলথ চেকআপ (ডিফল্ট) — Fresh Preventive Emerald-Teal (নিয়মিত সতেজতা ও প্রতিরোধমূলক যত্ন)
  return {
    Icon: BasicCheckupIcon,
    primary: '#0f766e',
    gradient: 'linear-gradient(135deg, #115e59 0%, #0d9488 100%)',
    headerBg: 'linear-gradient(135deg, #f0fdfa 0%, #e2faf5 100%)',
    border: '#99f6e4',
    badgeBg: '#0f766e',
    badgeText: '#ffffff',
    countBg: '#ffffff',
    countBorder: '#99f6e4',
    shadow: 'rgba(15, 118, 110, 0.30)',
  };
}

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
            const theme = getPackagePsychologyTheme(pkg);
            const PkgIcon = theme.Icon;
            return (
              <article
                key={pkg.id}
                className={`af-pkg-card ${isPopular ? 'popular' : ''}`}
                style={{
                  borderColor: theme.border,
                  borderTop: `4px solid ${theme.primary}`,
                }}
              >
                <div>
                  <div
                    className="af-pkg-top"
                    style={{
                      position: 'relative',
                      overflow: 'hidden',
                      background: theme.headerBg,
                      borderBottom: `1px solid ${theme.border}`,
                    }}
                  >
                    {/* Subtle Giant Watermark Icon in Background for Instant Visual Recognition */}
                    <div
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        right: -14,
                        bottom: -18,
                        opacity: 0.085,
                        color: theme.primary,
                        pointerEvents: 'none',
                        transform: 'rotate(-8deg)',
                      }}
                    >
                      <PkgIcon size={118} color={theme.primary} />
                    </div>

                    <div
                      style={{
                        position: 'relative',
                        zIndex: 1,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 10,
                        marginBottom: 16,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 12.5,
                          fontWeight: 700,
                          color: theme.badgeText,
                          background: theme.badgeBg,
                          padding: '4px 13px',
                          borderRadius: 999,
                          boxShadow: `0 4px 12px -3px ${theme.shadow}`,
                        }}
                      >
                        {pkg.badge}
                      </span>
                      <span
                        style={{
                          fontSize: 13,
                          fontWeight: 700,
                          color: theme.primary,
                          background: theme.countBg,
                          border: `1px solid ${theme.countBorder}`,
                          padding: '3px 11px',
                          borderRadius: 999,
                        }}
                      >
                        {toBnNum(pkg.tests.length)}টি পরীক্ষা
                      </span>
                    </div>

                    {/* Prominent Instant-Recognition Icon + Package Title */}
                    <div
                      style={{
                        position: 'relative',
                        zIndex: 1,
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 14,
                      }}
                    >
                      <div
                        className="af-pkg-icon-badge"
                        style={{
                          width: 54,
                          height: 54,
                          borderRadius: 16,
                          background: theme.gradient,
                          color: '#ffffff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          boxShadow: `0 10px 22px -6px ${theme.shadow}`,
                        }}
                      >
                        <PkgIcon size={28} color="#ffffff" />
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <h2 style={{ fontSize: 20.5, lineHeight: 1.28, marginBottom: 4, color: '#06202f' }}>
                          {pkg.titleBn}
                        </h2>
                        <div style={{ fontSize: 13.5, fontWeight: 700, color: theme.primary }}>
                          {pkg.titleEn}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div style={{ padding: '20px 24px' }}>
                    <p style={{ fontSize: 14.5, color: '#3f6271', lineHeight: 1.65, marginBottom: 14 }}>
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
                            fontSize: 14.5,
                            color: '#1e293b',
                            fontWeight: 500,
                            lineHeight: 1.45,
                          }}
                        >
                          <CheckCircle2
                            size={16}
                            color={theme.primary}
                            style={{ flexShrink: 0, marginTop: 3 }}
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
                      <span style={{ fontSize: 24, fontWeight: 700, color: '#06202f' }}>
                        ৳{customPrice}
                      </span>{' '}
                      <span style={{ fontSize: 13, fontWeight: 600, color: theme.primary }}>
                        (বিশেষ প্যাকেজ মূল্য)
                      </span>
                    </div>
                  ) : (
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: theme.primary, textAlign: 'center' }}>
                      আকর্ষণীয় ডিসকাউন্টেড প্যাকেজ মূল্য
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setSelectedPkg(pkg)}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      borderRadius: 12,
                      border: 'none',
                      background: theme.gradient,
                      color: '#ffffff',
                      fontSize: 15,
                      fontWeight: 700,
                      fontFamily: 'inherit',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 7,
                      boxShadow: `0 10px 22px -6px ${theme.shadow}`,
                      transition: 'transform 0.16s ease, box-shadow 0.16s ease',
                    }}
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
                      color: '#3f6271',
                      textDecoration: 'none',
                      paddingTop: 2,
                    }}
                  >
                    <PhoneCall size={14} color={theme.primary} /> দাম জানতে কল: ০১৮৯৮-৭৯২৩০৫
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
