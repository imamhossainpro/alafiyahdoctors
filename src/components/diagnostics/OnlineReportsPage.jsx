// src/components/diagnostics/OnlineReportsPage.jsx
// ==================================================
// 📄 Al-Afiyah Branded Online Lab Report Portal (/reports)
// ==================================================
// ✅ Clean HTTPS-safe portal wrapper for Al-Afiyah's Oracle APEX report server
// ✅ Admin-configurable reportPortalUrl & automatic HTTPS-only iframe embed toggle
// ✅ 1-Tap WhatsApp report request helper (for patients needing assistance)
// ✅ Full Bengali + English SEO metadata
// ==================================================
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  ExternalLink,
  Clock,
  PhoneCall,
  MessageCircle,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  FlaskConical,
  ArrowRight,
  Receipt,
} from 'lucide-react';
import DiagnosticLayout from './DiagnosticLayout';
import {
  getDiagnosticSettings,
  resolveDiagnosticCatalog,
} from '../../services/diagnosticService';
import { applyPageSEO } from '../../utils/seoMeta';

export default function OnlineReportsPage() {
  const navigate = useNavigate();
  const [catalog, setCatalog] = useState(() => resolveDiagnosticCatalog());
  const [invoiceNo, setInvoiceNo] = useState('');
  const [patientName, setPatientName] = useState('');

  useEffect(() => {
    applyPageSEO({
      title: 'অনলাইন ল্যাব রিপোর্ট ডাউনলোড | আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার',
      description:
        'চট্টগ্রাম বাকলিয়ায় আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টারের অনলাইন ল্যাব ও প্যাথলজি রিপোর্ট ডাউনলোড করুন। বেশিরভাগ রুটিন পরীক্ষার রিপোর্ট একই দিনে রাত ৮টায়।',
      path: '/reports',
      keywords:
        'al-afiyah hospital online report, lab report download chattogram, diagnostic report bakalia, অনলাইন রিপোর্ট আল আফিয়াহ',
    });

    getDiagnosticSettings()
      .then((cfg) => setCatalog(resolveDiagnosticCatalog(cfg)))
      .catch(() => {});
  }, []);

  const reportUrl =
    catalog.settings.reportPortalUrl || 'http://103.121.38.138:8080/ords/f?p=ONL:ONLINE';
  const canEmbedSafely =
    Boolean(catalog.settings.embedReportPortal) && /^https:\/\//i.test(reportUrl);

  const whatsappMessage = encodeURIComponent(
    `আসসালামু আলাইকুম! আমি আল-আফিয়াহ হসপিটাল থেকে আমার ডায়াগনস্টিক রিপোর্ট (PDF) সংগ্রহ করতে চাই।${
      patientName.trim() ? `\nরোগীর নাম: ${patientName.trim()}` : ''
    }${invoiceNo.trim() ? `\nরিসিট / ইনভয়েস নম্বর: ${invoiceNo.trim()}` : ''}`
  );

  return (
    <DiagnosticLayout>
      {/* Light Editorial Hero */}
      <section className="af-hero af-hero--compact">
        <div className="af-wrap">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
              marginBottom: 18,
            }}
          >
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
              <Clock size={14} /> {catalog.settings.reportBannerTitle || 'একই দিনে রাত ৮টায় রিপোর্ট'}
            </span>
          </div>

          <div className="af-badge" style={{ marginBottom: 14 }}>
            <FileText size={14} color="#1c5fa8" />
            <span>আল-আফিয়াহ অনলাইন রিপোর্ট ডেলিভারি</span>
          </div>

          <h1 style={{ fontSize: 'clamp(26px, 3.8vw, 40px)', lineHeight: 1.24, marginBottom: 10 }}>
            ঘরে বসেই আপনার <span>ল্যাব রিপোর্ট</span> দেখুন ও ডাউনলোড করুন
          </h1>
          <p className="af-hero-lead" style={{ maxWidth: 700 }}>
            {catalog.settings.reportBannerText ||
              'বেশিরভাগ রুটিন পরীক্ষার রিপোর্ট একই দিনে রাত ৮টায় প্রদান করা হয়।'}{' '}
            আপনার মানি রিসিট / ইনভয়েস নম্বর ব্যবহার করে অনলাইনে রিপোর্ট সংগ্রহ করুন অথবা WhatsApp-এ PDF নিন।
          </p>
        </div>
      </section>

      <div className="af-wrap" style={{ paddingTop: 30, paddingBottom: 84 }}>
        {/* Main 2-Column Workspace */}
        <div className="af-detail-workspace" style={{ paddingTop: 0, paddingBottom: 0 }}>
          {/* Left Main Report Access Card */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div className="af-panel af-panel--pad" style={{ padding: 28 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 15, marginBottom: 20 }}>
                <div
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: 16,
                    background: 'linear-gradient(135deg, #1c5fa8 0%, #0d9488 100%)',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    boxShadow: '0 10px 22px -8px rgba(28, 95, 168, 0.5)',
                  }}
                >
                  <FileText size={26} />
                </div>
                <div>
                  <h2 style={{ fontSize: 21, marginBottom: 5 }}>অনলাইন রিপোর্ট পোর্টাল</h2>
                  <p style={{ fontSize: 14.5, color: '#475569', lineHeight: 1.65 }}>
                    নিচের বাটনে ক্লিক করে আল-আফিয়াহ হসপিটালের অফিসিয়াল রিপোর্ট সার্ভারে প্রবেশ করুন এবং আপনার রিসিট/ইনভয়েস নম্বর দিয়ে রিপোর্ট PDF ডাউনলোড করুন।
                  </p>
                </div>
              </div>

              {/* Optional HTTPS-Only Embedded View */}
              {canEmbedSafely && (
                <div
                  style={{
                    marginBottom: 18,
                    borderRadius: 16,
                    overflow: 'hidden',
                    border: '1px solid #cbd5e1',
                    background: '#f8fafc',
                  }}
                >
                  <iframe
                    src={reportUrl}
                    title="আল-আফিয়াহ অনলাইন ল্যাব রিপোর্ট পোর্টাল"
                    style={{ width: '100%', height: 540, border: 'none', display: 'block' }}
                  />
                </div>
              )}

              <div className="af-btn-row" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                <a
                  href={reportUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="af-btn-primary"
                  style={{ padding: '13px 24px', fontSize: 15 }}
                >
                  <ExternalLink size={17} /> অনলাইন রিপোর্ট পোর্টাল খুলুন
                </a>

                <a
                  href="tel:01898792305"
                  className="af-btn-outline"
                  style={{ padding: '12px 18px', fontSize: 14.5 }}
                >
                  <PhoneCall size={15} color="#1c5fa8" /> ল্যাব রিপোর্ট হেল্পলাইন: ০১৮৯৮-৭৯২৩০৫
                </a>
              </div>

              <div
                style={{
                  marginTop: 18,
                  padding: '12px 15px',
                  borderRadius: 12,
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 9,
                  fontSize: 13.5,
                  color: '#475569',
                }}
              >
                <ShieldCheck size={17} color="#0d9488" style={{ flexShrink: 0 }} />
                <span>
                  নিরাপদ অ্যাক্সেস: রিপোর্ট পোর্টালটি একটি নতুন ব্রাউজার ট্যাবে খুলবে যাতে যেকোনো মোবাইল ও কম্পিউটারে কোনো বাধা ছাড়াই PDF ডাউনলোড হয়।
                </span>
              </div>
            </div>

            {/* 3-Step Simple Guide */}
            <div className="af-panel af-panel--pad" style={{ padding: 26 }}>
              <h3 style={{ fontSize: 18, marginBottom: 16 }}>কীভাবে অনলাইনে রিপোর্ট দেখবেন?</h3>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))',
                  gap: 14,
                }}
              >
                {[
                  {
                    step: '১',
                    title: 'মানি রিসিট হাতে নিন',
                    desc: 'হাসপাতাল থেকে দেওয়া মানি রিসিটের উপরের ইনভয়েস / প্যাসেন্ট আইডি নম্বরটি দেখে নিন।',
                  },
                  {
                    step: '২',
                    title: 'পোর্টাল ওপেন করুন',
                    desc: '"অনলাইন রিপোর্ট পোর্টাল খুলুন" বাটনে ক্লিক করে আপনার আইডি ও মোবাইল/পাসওয়ার্ড দিন।',
                  },
                  {
                    step: '৩',
                    title: 'PDF ডাউনলোড করুন',
                    desc: 'রিপোর্ট রেডি থাকলে সাথে সাথেই মোবাইলে দেখতে ও PDF সেভ করে ডাক্তারকে দেখাতে পারবেন।',
                  },
                ].map((item) => (
                  <div
                    key={item.step}
                    style={{
                      padding: 16,
                      borderRadius: 15,
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                    }}
                  >
                    <div
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 10,
                        background: '#eef5fc',
                        color: '#1c5fa8',
                        fontWeight: 800,
                        fontSize: 14,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: 10,
                      }}
                    >
                      {item.step}
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', marginBottom: 5 }}>
                      {item.title}
                    </div>
                    <p style={{ fontSize: 13.5, color: '#475569', lineHeight: 1.6 }}>{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Report Delivery Schedule Table */}
            <div className="af-panel af-panel--pad" style={{ padding: 26 }}>
              <h3 style={{ fontSize: 18, marginBottom: 14 }}>রিপোর্ট ডেলিভারির সময়সূচি</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { name: 'প্যাথলজি, রক্ত, প্রস্রাব, বায়োকেমিস্ট্রি ও থাইরয়েড (রুটিন)', time: 'একই দিনে রাত ৮টায়' },
                  { name: 'ডিজিটাল এক্স-রে, আল্ট্রাসনোগ্রাফি (USG) ও ইসিজি (ECG)', time: 'দ্রুত প্রদান করা হয়' },
                  { name: 'কালচার ও সেনসিটিভিটি (Urine / Blood C/S)', time: '৪৮–৭২ ঘণ্টা' },
                  { name: 'হিস্টোপ্যাথলজি, বায়োপসি ও FNAC', time: '৩–৭ কর্মদিবস' },
                ].map((row) => (
                  <div
                    key={row.name}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      flexWrap: 'wrap',
                      padding: '11px 14px',
                      borderRadius: 12,
                      background: '#f8fafc',
                      border: '1px solid #edf2f7',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 600, color: '#0f172a' }}>
                      <CheckCircle2 size={16} color="#0d9488" /> {row.name}
                    </span>
                    <span className="af-meta-pill af-meta-pill--time">{row.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Sticky WhatsApp Report Helper Sidebar */}
          <aside className="af-sidebar">
            <div className="af-panel af-panel--pad" style={{ padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 11,
                    background: '#f0fdf4',
                    border: '1px solid #bbf7d0',
                    color: '#15803d',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <MessageCircle size={19} />
                </div>
                <h3 style={{ fontSize: 17.5 }}>WhatsApp-এ রিপোর্ট চান?</h3>
              </div>

              <p style={{ fontSize: 13.5, color: '#64748b', lineHeight: 1.6, marginBottom: 16 }}>
                পোর্টালে ঢুকতে অসুবিধা হলে নিচে নাম ও রিসিট নম্বর লিখে পাঠান—আমাদের রিপোর্ট ডেস্ক WhatsApp-এ PDF পাঠিয়ে দেবে।
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#334155', marginBottom: 5 }}>
                    রোগীর নাম (ঐচ্ছিক)
                  </label>
                  <input
                    type="text"
                    placeholder="যেমন: মোঃ করিম উদ্দিন"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 11,
                      border: '1.5px solid #cbd5e1',
                      fontSize: 14,
                      background: '#ffffff',
                      outline: 'none',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#334155', marginBottom: 5 }}>
                    ইনভয়েস / রিসিট নম্বর (ঐচ্ছিক)
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Receipt size={15} color="#64748b" style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)' }} />
                    <input
                      type="text"
                      placeholder="রিসিটের নম্বর লিখুন"
                      value={invoiceNo}
                      onChange={(e) => setInvoiceNo(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px 12px 10px 34px',
                        borderRadius: 11,
                        border: '1.5px solid #cbd5e1',
                        fontSize: 14,
                        background: '#ffffff',
                        outline: 'none',
                      }}
                    />
                  </div>
                </div>

                <a
                  href={`https://wa.me/8801886776512?text=${whatsappMessage}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    borderRadius: 12,
                    background: '#16a34a',
                    color: '#ffffff',
                    fontWeight: 700,
                    fontSize: 14.5,
                    textDecoration: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    marginTop: 4,
                  }}
                >
                  <MessageCircle size={17} /> WhatsApp-এ রিপোর্ট চান
                </a>
              </div>
            </div>

            {/* Quick Link to Diagnostics */}
            <div className="af-panel" style={{ padding: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 8 }}>
                <FlaskConical size={18} color="#0d9488" />
                <strong style={{ fontSize: 15.5, color: '#0f172a' }}>নতুন পরীক্ষা করাতে চান?</strong>
              </div>
              <p style={{ fontSize: 13.5, color: '#64748b', lineHeight: 1.55, marginBottom: 14 }}>
                আমাদের ১৪টি ডায়াগনস্টিক বিভাগ, ২,০০০+ টেস্ট ও হোম স্যাম্পল কালেকশন দেখুন।
              </p>
              <Link to="/diagnostics" className="af-btn-outline" style={{ width: '100%' }}>
                ডায়াগনস্টিক সেবা দেখুন <ArrowRight size={15} />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </DiagnosticLayout>
  );
}
