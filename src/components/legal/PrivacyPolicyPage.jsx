// src/components/legal/PrivacyPolicyPage.jsx
// ==================================================
// 🛡️ Google Play Store Compliant Public Privacy Policy
//    Covers Al-Afiyah Pregnancy Care App & doctors.alafiyahhospital.com
// ==================================================
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, Trash2, PhoneCall, MapPin, HeartPulse, ArrowLeft } from 'lucide-react';
import DiagnosticLayout from '../diagnostics/DiagnosticLayout';
import { applyPageSEO } from '../../utils/seoMeta';

export default function PrivacyPolicyPage() {
  const [lang, setLang] = useState('both'); // 'both' | 'bn' | 'en'

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    applyPageSEO({
      title: 'Privacy Policy | Al-Afiyah Pregnancy Care & Al-Afiyah Hospital',
      description:
        'Official Privacy Policy for Al-Afiyah Pregnancy Care mobile app and Al-Afiyah Hospital & Diagnostic Centre Ltd., Bakalia Access Road, Chattogram.',
      path: '/privacy-policy',
      keywords:
        'al afiyah hospital privacy policy, al afiyah pregnancy care privacy policy, data safety, medical disclaimer',
    });
  }, []);

  const showBn = lang === 'both' || lang === 'bn';
  const showEn = lang === 'both' || lang === 'en';

  return (
    <DiagnosticLayout>
      <style>{`
        .legal-shell {
          background: #F8FAFC;
          min-height: calc(100vh - 140px);
          padding: clamp(22px, 4vw, 42px) clamp(14px, 3vw, 24px) 76px;
          font-family: "Tiro Bangla", 'Hind Siliguri', 'Noto Sans Bengali', system-ui, sans-serif;
          color: #1E293B;
        }
        .legal-container {
          max-width: 920px;
          margin: 0 auto;
        }
        .legal-topbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 20px;
        }
        .legal-hero {
          background: linear-gradient(135deg, #0F2942 0%, #0D7C73 100%);
          color: #FFFFFF;
          border-radius: 22px;
          padding: clamp(24px, 4vw, 38px) clamp(20px, 4vw, 34px);
          margin-bottom: 24px;
          box-shadow: 0 18px 40px -24px rgba(15, 41, 66, 0.45);
        }
        .legal-hero h1 {
          margin: 0 0 10px !important;
          color: #FFFFFF !important;
          font-size: clamp(24px, 3.6vw, 34px) !important;
          font-weight: 800 !important;
          line-height: 1.28 !important;
        }
        .legal-hero p {
          margin: 0 !important;
          color: rgba(255, 255, 255, 0.92) !important;
          font-size: clamp(15px, 2vw, 17px) !important;
          line-height: 1.65 !important;
        }
        .legal-stack {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .legal-card {
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          border-radius: 20px;
          padding: clamp(20px, 3.2vw, 30px) clamp(18px, 3.4vw, 32px);
          box-shadow: 0 10px 28px -22px rgba(15, 41, 66, 0.18);
        }
        .legal-card.warn {
          background: #FFFBEB;
          border-color: #FCD34D;
        }
        .legal-card h2 {
          margin: 0 0 14px !important;
          font-size: clamp(19px, 2.4vw, 22px) !important;
          font-weight: 800 !important;
          color: #0F2942 !important;
          line-height: 1.38 !important;
          display: flex;
          align-items: center;
          gap: 9px;
        }
        .legal-card.warn h2 {
          color: #92400E !important;
        }
        .legal-bn {
          font-size: 16.5px;
          line-height: 1.82;
          color: #1E293B;
        }
        .legal-en {
          font-size: 15.5px;
          line-height: 1.78;
          color: #334155;
        }
        .legal-divider {
          height: 1px;
          background: #F1F5F9;
          margin: 16px 0;
        }
        .legal-card.warn .legal-divider {
          background: #FDE68A;
        }
        .legal-list {
          margin: 8px 0 12px;
          padding-left: 22px;
        }
        .legal-list li {
          margin-bottom: 8px;
        }
        .legal-list li:last-child {
          margin-bottom: 0;
        }
        .legal-card code {
          font-size: 14px;
          padding: 2px 7px;
          border-radius: 6px;
          background: #F1F5F9;
          color: #0F2942;
          display: inline;
        }
      `}</style>

      <div className="legal-shell">
        <div className="legal-container">
          {/* Top Back + Language Switcher */}
          <div className="legal-topbar">
            <Link
              to="/pregnancy-care"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                padding: '9px 16px',
                borderRadius: 999,
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                color: '#0F2942',
                textDecoration: 'none',
                fontSize: 14.5,
                fontWeight: 700,
              }}
            >
              <ArrowLeft size={16} /> প্রেগন্যান্সি কেয়ার অ্যাপ
            </Link>

            <div
              style={{
                display: 'inline-flex',
                gap: 4,
                background: '#E2E8F0',
                padding: 4,
                borderRadius: 999,
              }}
            >
              {[
                { id: 'both', label: 'বাংলা + English' },
                { id: 'bn', label: 'শুধু বাংলা' },
                { id: 'en', label: 'English Only' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLang(item.id)}
                  style={{
                    border: 'none',
                    borderRadius: 999,
                    padding: '7px 14px',
                    fontSize: 13.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    background: lang === item.id ? '#0D7C73' : 'transparent',
                    color: lang === item.id ? '#FFFFFF' : '#334155',
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Hero Banner */}
          <div className="legal-hero">
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 14px',
                borderRadius: 999,
                background: 'rgba(255,255,255,0.16)',
                color: '#FFFFFF',
                fontSize: 13.5,
                fontWeight: 700,
                marginBottom: 14,
              }}
            >
              <ShieldCheck size={16} /> Official Privacy Policy &amp; Data Safety
            </div>
            <h1>Privacy Policy — Al-Afiyah Pregnancy Care</h1>
            <p>
              <strong style={{ color: '#FFFFFF' }}>Al-Afiyah Hospital &amp; Diagnostic Centre Ltd.</strong>{' '}
              (আল-আফিয়াহ হসপিটাল এন্ড ডায়াগনস্টিক সেন্টার লিমিটেড) · বাকলিয়া এক্সেস রোড, চট্টগ্রাম
            </p>
            <div
              style={{
                marginTop: 16,
                paddingTop: 14,
                borderTop: '1px solid rgba(255,255,255,0.18)',
                fontSize: 14,
                color: 'rgba(255,255,255,0.9)',
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px 22px',
              }}
            >
              <span><strong style={{ color: '#FFFFFF' }}>App Name:</strong> Al-Afiyah Pregnancy Care (আল-আফিয়াহ প্রেগন্যান্সি কেয়ার)</span>
              <span><strong style={{ color: '#FFFFFF' }}>Effective Date:</strong> December 2026</span>
            </div>
          </div>

          <div className="legal-stack">
            {/* 1. Overview */}
            <section className="legal-card">
              <h2>
                <Lock size={20} color="#0D7C73" style={{ flexShrink: 0 }} />
                <span>১. পরিচিতি ও গোপনীয়তার অঙ্গীকার (Introduction)</span>
              </h2>
              {showBn && (
                <p className="legal-bn">
                  <strong>আল-আফিয়াহ হসপিটাল এন্ড ডায়াগনস্টিক সেন্টার লিমিটেড</strong> আপনার ব্যক্তিগত ও মাতৃস্বাস্থ্য তথ্যের সর্বোচ্চ নিরাপত্তা ও গোপনীয়তা রক্ষায় প্রতিশ্রুতিবদ্ধ। এই প্রাইভেসি পলিসি <strong>আল-আফিয়াহ প্রেগন্যান্সি কেয়ার (Al-Afiyah Pregnancy Care)</strong> অ্যান্ড্রয়েড অ্যাপ এবং আমাদের ওয়েবসাইট (<code>doctors.alafiyahhospital.com</code>) ব্যবহারের ক্ষেত্রে কীভাবে আপনার তথ্য সংগ্রহ, ব্যবহার ও সুরক্ষিত রাখা হয় তা স্পষ্টভাবে ব্যাখ্যা করে।
                </p>
              )}
              {showBn && showEn && <div className="legal-divider" />}
              {showEn && (
                <p className="legal-en">
                  <strong>Al-Afiyah Hospital &amp; Diagnostic Centre Ltd.</strong> (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;) is committed to protecting the privacy and confidentiality of expectant mothers and patients using the <strong>Al-Afiyah Pregnancy Care</strong> mobile application and our website (<code>https://doctors.alafiyahhospital.com</code>). This Privacy Policy explains what information we collect, how we use it, how it is stored, and how you can delete your data at any time.
                </p>
              )}
            </section>

            {/* 2. Data We Collect */}
            <section className="legal-card">
              <h2>২. আমরা কী কী তথ্য সংগ্রহ করি (Information We Collect)</h2>
              {showBn && (
                <div className="legal-bn">
                  <p style={{ marginBottom: 8 }}><strong>ক) প্রোফাইল ও মাতৃসেবা তথ্য (সার্ভারে সুরক্ষিতভাবে সংরক্ষিত):</strong></p>
                  <ul className="legal-list">
                    <li>মায়ের নাম ও ১১ সংখ্যার মোবাইল নম্বর (অ্যাকাউন্ট রিকভারি ও ফলো-আপের জন্য)।</li>
                    <li>শেষ মাসিকের তারিখ (LMP) বা সম্ভাব্য ডেলিভারির তারিখ (EDD) এবং সন্তানের ক্রম।</li>
                    <li>ঐচ্ছিক ঠিকানা (এলাকা, থানা, জেলা) — শুধুমাত্র আপনি লিখলে বা “অটো-ফিল” বাটনে ক্লিক করলে।</li>
                    <li>স্বাস্থ্য ঝুঁকি বা জরুরি বিপদসংকেত অ্যালার্ট (যদি আপনি নিজে সাবমিট করেন)।</li>
                  </ul>
                  <p style={{ marginTop: 14, marginBottom: 8 }}><strong>খ) সম্পূর্ণ ডিভাইস-ভিত্তিক তথ্য (শুধুমাত্র আপনার ফোনেই থাকে):</strong></p>
                  <ul className="legal-list">
                    <li>ওষুধের রিমাইন্ডার, বেবি কিক কাউন্টার, কন্ট্রাকশন টাইমার, মুড ডায়েরি, পছন্দের শিশুর নাম, নবজাতকের EPI টিকা সূচি এবং আপলোড করা প্রেসক্রিপশন/রিপোর্টের ছবি — এগুলো আপনার ফোনের লোকাল স্টোরেজেই সংরক্ষিত থাকে।</li>
                  </ul>
                </div>
              )}
              {showBn && showEn && <div className="legal-divider" />}
              {showEn && (
                <div className="legal-en">
                  <p style={{ marginBottom: 8 }}><strong>A. Account &amp; Maternal Care Data (Encrypted in transit via HTTPS/TLS and stored securely on Google Firebase Firestore):</strong></p>
                  <ul className="legal-list">
                    <li><strong>Personal Info:</strong> Mother&apos;s Name, Mobile Phone Number, and optional Address (Area, Thana, District).</li>
                    <li><strong>Health &amp; Pregnancy Info:</strong> Last Menstrual Period (LMP) or Expected Delivery Date (EDD), pregnancy order, optional self-reported risk conditions, and optional high blood pressure or red-flag emergency alerts triggered by the user.</li>
                  </ul>
                  <p style={{ marginTop: 14, marginBottom: 8 }}><strong>B. On-Device Local Data (Stored locally on your phone only):</strong></p>
                  <ul className="legal-list">
                    <li>Medicine reminders, daily baby kick logs, contraction timer logs, mood/symptom notes, hospital bag checklist, favorite baby names, Bangladesh EPI vaccination records, and locally saved prescription/ultrasound images remain stored on your own device and are not sold or shared with third parties.</li>
                  </ul>
                </div>
              )}
            </section>

            {/* 3. How We Use Information */}
            <section className="legal-card">
              <h2>৩. তথ্যের ব্যবহার (How We Use Your Information)</h2>
              {showBn && (
                <div className="legal-bn">
                  <ul className="legal-list">
                    <li>সঠিক গর্ভকালের সপ্তাহ, আদর্শ শিশুর ওজন/দৈর্ঘ্য, চেকআপ রিমাইন্ডার ও খাবার গাইড দেখানোর জন্য।</li>
                    <li>ফোন বদলালে বা অ্যাপ রিসেট হলে শুধু মোবাইল নম্বর দিয়ে আপনার প্রোফাইল ফিরিয়ে আনার জন্য।</li>
                    <li>আপনার সম্মতি সাপেক্ষে ডেলিভারির আগে বা জরুরি প্রয়োজনে আল-আফিয়াহ হসপিটালের মাতৃসেবা টিম থেকে <strong>ফ্রি স্বাস্থ্য পরামর্শ (কাউন্সেলিং কল)</strong> ও চিকিৎসাসেবা দেওয়ার জন্য। আপনি চাইলে যেকোনো সময় কল বন্ধ করার অনুরোধ করতে পারবেন।</li>
                    <li><strong>আমরা কখনোই আপনার কোনো তথ্য কোনো তৃতীয় পক্ষ, বিজ্ঞাপনদাতা বা বাইরের কোম্পানির কাছে বিক্রি বা শেয়ার করি না।</strong></li>
                  </ul>
                </div>
              )}
              {showBn && showEn && <div className="legal-divider" />}
              {showEn && (
                <div className="legal-en">
                  <ul className="legal-list">
                    <li>To calculate gestational age, weekly fetal milestones, checkup schedules, and personalized maternal wellness tips.</li>
                    <li>To restore your saved pregnancy profile on a new device using your mobile number.</li>
                    <li>With your explicit consent, to allow Al-Afiyah Hospital&apos;s maternal care team to provide free pre-delivery counseling calls, appointment support, or emergency guidance when a high-risk alert is triggered.</li>
                    <li><strong>No Data Selling or Ad Tracking:</strong> We do <strong>not</strong> sell, rent, or share user personal or health data with third-party advertisers, data brokers, or marketing networks.</li>
                  </ul>
                </div>
              )}
            </section>

            {/* 4. Permissions */}
            <section className="legal-card">
              <h2>৪. অ্যাপের অনুমতিসমূহ (App Permissions)</h2>
              <div className="legal-en">
                <ul className="legal-list">
                  <li>
                    <strong>Location (Optional — Foreground Only):</strong> Used strictly when you tap the <em>&ldquo;Auto-fill Location&rdquo;</em> button to fill your Area, Thana, and District. We do not track your location in the background.
                  </li>
                  <li>
                    <strong>Notifications &amp; Exact Alarms (Optional):</strong> Used strictly to ring offline medicine reminders and maternal care alerts at the exact times you schedule.
                  </li>
                  <li>
                    <strong>Photos / Media (Optional):</strong> Used only if you choose to store prescription or ultrasound report images locally inside your private on-device Report Vault.
                  </li>
                </ul>
              </div>
            </section>

            {/* 5. Medical Disclaimer */}
            <section className="legal-card warn">
              <h2>
                <HeartPulse size={20} color="#B45309" style={{ flexShrink: 0 }} />
                <span>৫. চিকিৎসাসেবা বিষয়ক সতর্কতা (Medical Disclaimer)</span>
              </h2>
              {showBn && (
                <p className="legal-bn" style={{ color: '#78350F' }}>
                  আল-আফিয়াহ প্রেগন্যান্সি কেয়ার অ্যাপের সকল তথ্য, সপ্তাহভিত্তিক গাইড, খাবারের তালিকা ও রিমাইন্ডার কেবল <strong>সচেতনতা ও শিক্ষামূলক সহায়তার</strong> জন্য তৈরি। এটি কোনোভাবেই রেজিস্টার্ড গাইনী বিশেষজ্ঞ ডাক্তারের সরাসরি পরীক্ষা বা চিকিৎসার বিকল্প নয়। যেকোনো জরুরি উপসর্গে (যেমন রক্তপাত, তীব্র পেটব্যথা, বাচ্চার নড়াচড়া কমে যাওয়া) অবিলম্বে নিকটস্থ হাসপাতালে বা আমাদের ২৪/৭ জরুরি নম্বরে যোগাযোগ করুন।
                </p>
              )}
              {showBn && showEn && <div className="legal-divider" />}
              {showEn && (
                <p className="legal-en" style={{ color: '#92400E' }}>
                  Al-Afiyah Pregnancy Care is an educational and maternal wellness tracking companion. It does <strong>not</strong> provide medical diagnosis, clinical prescriptions, or emergency medical intervention, and is not a substitute for professional consultation with a qualified obstetrician or gynecologist. In case of any medical emergency, please contact a hospital immediately.
                </p>
              )}
            </section>

            {/* 6. Data Security, Retention & Deletion */}
            <section className="legal-card">
              <h2>
                <Trash2 size={20} color="#DC2626" style={{ flexShrink: 0 }} />
                <span>৬. ডেটা সুরক্ষা ও মুছে ফেলার অধিকার (Data Deletion)</span>
              </h2>
              {showBn && (
                <p className="legal-bn">
                  সকল ডেটা এনক্রিপ্টেড (HTTPS/TLS) সংযোগের মাধ্যমে Google Firebase-এ সুরক্ষিতভাবে সংরক্ষিত হয়। আপনি যেকোনো সময় অ্যাপ থেকে লগআউট করে ডিভাইসের ডেটা মুছতে পারবেন এবং আমাদের নিচের <strong>Data Deletion</strong> পেজের মাধ্যমে সার্ভার থেকে আপনার সব তথ্য স্থায়ীভাবে মুছে ফেলার অনুরোধ করতে পারবেন (যা যাচাই সাপেক্ষে সর্বোচ্চ ৭ কর্মদিবসের মধ্যে সম্পন্ন করা হয়)।
                </p>
              )}
              {showBn && showEn && <div className="legal-divider" />}
              {showEn && (
                <p className="legal-en">
                  All network communications are encrypted via HTTPS/TLS and stored securely on Google Cloud Firebase with strict access controls. You have full control over your data and may request permanent deletion of your profile and associated records at any time via our dedicated Data Deletion page. Verified requests are permanently fulfilled within 7 working days.
                </p>
              )}
              <div style={{ marginTop: 18 }}>
                <Link
                  to="/data-deletion"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '12px 20px',
                    borderRadius: 12,
                    background: '#FEF2F2',
                    border: '1.5px solid #FECACA',
                    color: '#B91C1C',
                    textDecoration: 'none',
                    fontWeight: 800,
                    fontSize: 15,
                  }}
                >
                  <Trash2 size={16} /> ডেটা মুছে ফেলার অনুরোধ করুন (Request Data Deletion) →
                </Link>
              </div>
            </section>

            {/* 7. Children's Privacy & Contact */}
            <section className="legal-card">
              <h2>৭. যোগাযোগের তথ্য (Children&apos;s Privacy &amp; Contact Us)</h2>
              <p className="legal-en" style={{ marginBottom: 16 }}>
                This application is intended for expectant mothers, parents, and adult caregivers. We do not knowingly collect personal data directly from children under 13 years of age. If you have any questions about this Privacy Policy or wish to exercise your privacy rights, please contact us:
              </p>
              <div
                style={{
                  padding: '18px 20px',
                  borderRadius: 14,
                  background: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  fontSize: 15.5,
                  lineHeight: 1.85,
                  color: '#0F2942',
                }}
              >
                <div style={{ fontWeight: 800, fontSize: 16.5, marginBottom: 4 }}>
                  Al-Afiyah Hospital &amp; Diagnostic Centre Ltd.
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <MapPin size={16} color="#0D7C73" style={{ flexShrink: 0 }} />
                  <span>Bakalia Access Road, Bakalia, Chattogram, Bangladesh (বাকলিয়া এক্সেস রোড, চট্টগ্রাম)</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <PhoneCall size={16} color="#0D7C73" style={{ flexShrink: 0 }} />
                  <span>
                    Helpline: <a href="tel:01886776512" style={{ color: '#0D7C73', fontWeight: 700, textDecoration: 'none' }}>+880 1886-776512</a> · 24/7 Emergency: <a href="tel:01886776513" style={{ color: '#0D7C73', fontWeight: 700, textDecoration: 'none' }}>+880 1886-776513</a>
                  </span>
                </div>
                <div>
                  Website:{' '}
                  <a href="https://doctors.alafiyahhospital.com" style={{ color: '#0D7C73', fontWeight: 700, textDecoration: 'none' }}>
                    https://doctors.alafiyahhospital.com
                  </a>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </DiagnosticLayout>
  );
}
