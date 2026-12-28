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

  const cardStyle = {
    background: '#FFFFFF',
    border: '1px solid #E2E8F0',
    borderRadius: 18,
    padding: '22px 24px',
    boxShadow: '0 8px 24px -20px rgba(15, 41, 66, 0.2)',
  };

  return (
    <DiagnosticLayout>
      <div
        style={{
          maxWidth: 900,
          margin: '0 auto',
          padding: '28px 16px 64px',
          fontFamily: "'Hind Siliguri', 'Noto Sans Bengali', system-ui, sans-serif",
          color: '#0F172A',
        }}
      >
        {/* Top Back + Language Switcher */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 10,
            marginBottom: 18,
          }}
        >
          <Link
            to="/pregnancy-care"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '7px 14px',
              borderRadius: 999,
              border: '1px solid #CBD5E1',
              background: '#FFFFFF',
              color: '#0F2942',
              textDecoration: 'none',
              fontSize: 13.5,
              fontWeight: 700,
            }}
          >
            <ArrowLeft size={15} /> প্রেগন্যান্সি কেয়ার অ্যাপ
          </Link>

          <div
            style={{
              display: 'inline-flex',
              gap: 4,
              background: '#F1F5F9',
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
                  padding: '6px 12px',
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  background: lang === item.id ? '#0D7C73' : 'transparent',
                  color: lang === item.id ? '#FFFFFF' : '#475569',
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Hero Banner */}
        <div
          style={{
            background: 'linear-gradient(135deg, #0F2942 0%, #0D7C73 100%)',
            color: '#FFFFFF',
            borderRadius: 22,
            padding: '28px 26px',
            marginBottom: 20,
          }}
        >
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '5px 12px', borderRadius: 999, background: 'rgba(255,255,255,0.14)', fontSize: 12.5, fontWeight: 700, marginBottom: 12 }}>
            <ShieldCheck size={15} /> Official Privacy Policy & Data Safety
          </div>
          <h1 style={{ margin: 0, fontSize: 'clamp(22px, 4vw, 30px)', fontWeight: 800, lineHeight: 1.25 }}>
            Privacy Policy — Al-Afiyah Pregnancy Care
          </h1>
          <p style={{ margin: '8px 0 0', fontSize: 14.5, color: 'rgba(255,255,255,0.9)', lineHeight: 1.6 }}>
            <strong>Al-Afiyah Hospital &amp; Diagnostic Centre Ltd.</strong> (আল-আফিয়াহ হসপিটাল এন্ড ডায়াগনস্টিক সেন্টার লিমিটেড) · Bakalia Access Road, Chattogram, Bangladesh
          </p>
          <div style={{ marginTop: 12, fontSize: 12.5, color: 'rgba(255,255,255,0.82)', display: 'flex', flexWrap: 'wrap', gap: '6px 16px' }}>
            <span><strong>App Name:</strong> Al-Afiyah Pregnancy Care (আল-আফিয়াহ প্রেগন্যান্সি কেয়ার)</span>
            <span><strong>Effective Date:</strong> December 2026</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* 1. Overview */}
          <section style={cardStyle}>
            <h2 style={{ margin: '0 0 10px', fontSize: 18, fontWeight: 800, color: '#0F2942', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Lock size={18} color="#0D7C73" /> 1. Introduction &amp; Commitment / পরিচিতি ও গোপনীয়তার অঙ্গীকার
            </h2>
            {showBn && (
              <p style={{ margin: '0 0 10px', fontSize: 14.5, lineHeight: 1.7, color: '#334155' }}>
                <strong>আল-আফিয়াহ হসপিটাল এন্ড ডায়াগনস্টিক সেন্টার লিমিটেড</strong> আপনার ব্যক্তিগত ও মাতৃস্বাস্থ্য তথ্যের সর্বোচ্চ নিরাপত্তা ও গোপনীয়তা রক্ষায় প্রতিশ্রুতিবদ্ধ। এই প্রাইভেসি পলিসি <strong>আল-আফিয়াহ প্রেগন্যান্সি কেয়ার (Al-Afiyah Pregnancy Care)</strong> অ্যান্ড্রয়েড অ্যাপ এবং আমাদের ওয়েবসাইট (<code>doctors.alafiyahhospital.com</code>) ব্যবহারের ক্ষেত্রে কীভাবে আপনার তথ্য সংগ্রহ, ব্যবহার ও সুরক্ষিত রাখা হয় তা স্পষ্টভাবে ব্যাখ্যা করে।
              </p>
            )}
            {showEn && (
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.68, color: '#475569' }}>
                <strong>Al-Afiyah Hospital &amp; Diagnostic Centre Ltd.</strong> (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;) is committed to protecting the privacy and confidentiality of expectant mothers and patients using the <strong>Al-Afiyah Pregnancy Care</strong> mobile application and our website (<code>https://doctors.alafiyahhospital.com</code>). This Privacy Policy explains what information we collect, how we use it, how it is stored, and how you can delete your data at any time.
              </p>
            )}
          </section>

          {/* 2. Data We Collect */}
          <section style={cardStyle}>
            <h2 style={{ margin: '0 0 10px', fontSize: 18, fontWeight: 800, color: '#0F2942' }}>
              2. Information We Collect / আমরা কী কী তথ্য সংগ্রহ করি
            </h2>
            {showBn && (
              <div style={{ marginBottom: showEn ? 14 : 0, fontSize: 14.5, lineHeight: 1.7, color: '#334155' }}>
                <p style={{ margin: '0 0 8px' }}><strong>ক) প্রোফাইল ও মাতৃসেবা তথ্য (সার্ভারে সুরক্ষিতভাবে সংরক্ষিত):</strong></p>
                <ul style={{ margin: '0 0 10px', paddingLeft: 20 }}>
                  <li>মায়ের নাম ও ১১ সংখ্যার মোবাইল নম্বর (অ্যাকাউন্ট রিকভারি ও ফলো-আপের জন্য)।</li>
                  <li>শেষ মাসিকের তারিখ (LMP) বা সম্ভাব্য ডেলিভারির তারিখ (EDD) এবং সন্তানের ক্রম।</li>
                  <li>ঐচ্ছিক ঠিকানা (এলাকা, থানা, জেলা) — শুধুমাত্র আপনি লিখলে বা “অটো-ফিল” বাটনে ক্লিক করলে।</li>
                  <li>স্বাস্থ্য ঝুঁকি বা জরুরি বিপদসংকেত অ্যালার্ট (যদি আপনি নিজে সাবমিট করেন)।</li>
                </ul>
                <p style={{ margin: '0 0 8px' }}><strong>খ) সম্পূর্ণ ডিভাইস-ভিত্তিক তথ্য (শুধুমাত্র আপনার ফোনেই থাকে):</strong></p>
                <ul style={{ margin: 0, paddingLeft: 20 }}>
                  <li>ওষুধের রিমাইন্ডার, বেবি কিক কাউন্টার, কন্ট্রাকশন টাইমার, মুড ডায়েরি, পছন্দের শিশুর নাম, নবজাতকের EPI টিকা সূচি এবং আপলোড করা প্রেসক্রিপশন/রিপোর্টের ছবি — এগুলো আপনার ফোনের লোকাল স্টোরেজেই সংরক্ষিত থাকে।</li>
                </ul>
              </div>
            )}
            {showEn && (
              <div style={{ fontSize: 14, lineHeight: 1.68, color: '#475569' }}>
                <p style={{ margin: '0 0 6px' }}><strong>A. Account &amp; Maternal Care Data (Encrypted in transit via HTTPS/TLS and stored securely on Google Firebase Firestore):</strong></p>
                <ul style={{ margin: '0 0 10px', paddingLeft: 20 }}>
                  <li><strong>Personal Info:</strong> Mother&apos;s Name, Mobile Phone Number, and optional Address (Area, Thana, District).</li>
                  <li><strong>Health &amp; Pregnancy Info:</strong> Last Menstrual Period (LMP) or Expected Delivery Date (EDD), pregnancy order, optional self-reported risk conditions, and optional high blood pressure or red-flag emergency alerts triggered by the user.</li>
                </ul>
                <p style={{ margin: '0 0 6px' }}><strong>B. On-Device Local Data (Stored locally on your phone only):</strong></p>
                <ul style={{ margin: 0, paddingLeft: 20 }}>
                  <li>Medicine reminders, daily baby kick logs, contraction timer logs, mood/symptom notes, hospital bag checklist, favorite baby names, Bangladesh EPI vaccination records, and locally saved prescription/ultrasound images remain stored on your own device and are not sold or shared with third parties.</li>
                </ul>
              </div>
            )}
          </section>

          {/* 3. How We Use Information */}
          <section style={cardStyle}>
            <h2 style={{ margin: '0 0 10px', fontSize: 18, fontWeight: 800, color: '#0F2942' }}>
              3. How We Use Your Information / তথ্যের ব্যবহার
            </h2>
            {showBn && (
              <ul style={{ margin: '0 0 12px', paddingLeft: 20, fontSize: 14.5, lineHeight: 1.7, color: '#334155' }}>
                <li>সঠিক গর্ভকালের সপ্তাহ, আদর্শ শিশুর ওজন/দৈর্ঘ্য, চেকআপ রিমাইন্ডার ও খাবার গাইড দেখানোর জন্য।</li>
                <li>ফোন বদলালে বা অ্যাপ রিসেট হলে শুধু মোবাইল নম্বর দিয়ে আপনার প্রোফাইল ফিরিয়ে আনার জন্য।</li>
                <li>আপনার সম্মতি সাপেক্ষে ডেলিভারির আগে বা জরুরি প্রয়োজনে আল-আফিয়াহ হসপিটালের মাতৃসেবা টিম থেকে <strong>ফ্রি স্বাস্থ্য পরামর্শ (কাউন্সেলিং কল)</strong> ও চিকিৎসাসেবা দেওয়ার জন্য। আপনি চাইলে যেকোনো সময় কল বন্ধ করার অনুরোধ করতে পারবেন।</li>
                <li><strong>আমরা কখনোই আপনার কোনো তথ্য কোনো তৃতীয় পক্ষ, বিজ্ঞাপনদাতা বা বাইরের কোম্পানির কাছে বিক্রি বা শেয়ার করি না।</strong></li>
              </ul>
            )}
            {showEn && (
              <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, lineHeight: 1.68, color: '#475569' }}>
                <li>To calculate gestational age, weekly fetal milestones, checkup schedules, and personalized maternal wellness tips.</li>
                <li>To restore your saved pregnancy profile on a new device using your mobile number.</li>
                <li>With your explicit consent, to allow Al-Afiyah Hospital&apos;s maternal care team to provide free pre-delivery counseling calls, appointment support, or emergency guidance when a high-risk alert is triggered.</li>
                <li><strong>No Data Selling or Ad Tracking:</strong> We do <strong>not</strong> sell, rent, or share user personal or health data with third-party advertisers, data brokers, or marketing networks.</li>
              </ul>
            )}
          </section>

          {/* 4. Permissions */}
          <section style={cardStyle}>
            <h2 style={{ margin: '0 0 10px', fontSize: 18, fontWeight: 800, color: '#0F2942' }}>
              4. App Permissions / অ্যাপের অনুমতিসমূহ
            </h2>
            <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, lineHeight: 1.7, color: '#334155' }}>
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
          </section>

          {/* 5. Medical Disclaimer */}
          <section style={{ ...cardStyle, background: '#FFFBEB', borderColor: '#FDE68A' }}>
            <h2 style={{ margin: '0 0 10px', fontSize: 18, fontWeight: 800, color: '#92400E', display: 'flex', alignItems: 'center', gap: 8 }}>
              <HeartPulse size={18} color="#B45309" /> 5. Medical Disclaimer / চিকিৎসাসেবা বিষয়ক সতর্কতা
            </h2>
            {showBn && (
              <p style={{ margin: '0 0 8px', fontSize: 14.5, lineHeight: 1.7, color: '#78350F' }}>
                আল-আফিয়াহ প্রেগন্যান্সি কেয়ার অ্যাপের সকল তথ্য, সপ্তাহভিত্তিক গাইড, খাবারের তালিকা ও রিমাইন্ডার কেবল <strong>সচেতনতা ও শিক্ষামূলক সহায়তার</strong> জন্য তৈরি। এটি কোনোভাবেই রেজিস্টার্ড গাইনী বিশেষজ্ঞ ডাক্তারের সরাসরি পরীক্ষা বা চিকিৎসার বিকল্প নয়। যেকোনো জরুরি উপসর্গে (যেমন রক্তপাত, তীব্র পেটব্যথা, বাচ্চার নড়াচড়া কমে যাওয়া) অবিলম্বে নিকটস্থ হাসপাতালে বা আমাদের ২৪/৭ জরুরি নম্বরে যোগাযোগ করুন।
              </p>
            )}
            {showEn && (
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.68, color: '#92400E' }}>
                Al-Afiyah Pregnancy Care is an educational and maternal wellness tracking companion. It does <strong>not</strong> provide medical diagnosis, clinical prescriptions, or emergency medical intervention, and is not a substitute for professional consultation with a qualified obstetrician or gynecologist. In case of any medical emergency, please contact a hospital immediately.
              </p>
            )}
          </section>

          {/* 6. Data Security, Retention & Deletion */}
          <section style={cardStyle}>
            <h2 style={{ margin: '0 0 10px', fontSize: 18, fontWeight: 800, color: '#0F2942', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Trash2 size={18} color="#DC2626" /> 6. Data Security, Retention &amp; Deletion / ডেটা সুরক্ষা ও মুছে ফেলার অধিকার
            </h2>
            {showBn && (
              <p style={{ margin: '0 0 10px', fontSize: 14.5, lineHeight: 1.7, color: '#334155' }}>
                সকল ডেটা এনক্রিপ্টেড (HTTPS/TLS) সংযোগের মাধ্যমে Google Firebase-এ সুরক্ষিতভাবে সংরক্ষিত হয়। আপনি যেকোনো সময় অ্যাপ থেকে লগআউট করে ডিভাইসের ডেটা মুছতে পারবেন এবং আমাদের নিচের <strong>Data Deletion</strong> পেজের মাধ্যমে সার্ভার থেকে আপনার সব তথ্য স্থায়ীভাবে মুছে ফেলার অনুরোধ করতে পারবেন (যা যাচাই সাপেক্ষে সর্বোচ্চ ৭ কর্মদিবসের মধ্যে সম্পন্ন করা হয়)।
              </p>
            )}
            {showEn && (
              <p style={{ margin: '0 0 14px', fontSize: 14, lineHeight: 1.68, color: '#475569' }}>
                All network communications are encrypted via HTTPS/TLS and stored securely on Google Cloud Firebase with strict access controls. You have full control over your data and may request permanent deletion of your profile and associated records at any time via our dedicated Data Deletion page. Verified requests are permanently fulfilled within 7 working days.
              </p>
            )}
            <Link
              to="/data-deletion"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                padding: '10px 18px',
                borderRadius: 12,
                background: '#FEF2F2',
                border: '1px solid #FECACA',
                color: '#B91C1C',
                textDecoration: 'none',
                fontWeight: 800,
                fontSize: 14,
              }}
            >
              <Trash2 size={15} /> ডেটা মুছে ফেলার অনুরোধ করুন (Request Data Deletion) →
            </Link>
          </section>

          {/* 7. Children's Privacy & Contact */}
          <section style={cardStyle}>
            <h2 style={{ margin: '0 0 10px', fontSize: 18, fontWeight: 800, color: '#0F2942' }}>
              7. Children&apos;s Privacy &amp; Contact Us / যোগাযোগের তথ্য
            </h2>
            <p style={{ margin: '0 0 12px', fontSize: 14, lineHeight: 1.68, color: '#475569' }}>
              This application is intended for expectant mothers, parents, and adult caregivers. We do not knowingly collect personal data directly from children under 13 years of age. If you have any questions about this Privacy Policy or wish to exercise your privacy rights, please contact us:
            </p>
            <div
              style={{
                padding: '14px 16px',
                borderRadius: 14,
                background: '#F8FAFC',
                border: '1px solid #E2E8F0',
                fontSize: 14,
                lineHeight: 1.75,
                color: '#0F2942',
              }}
            >
              <div><strong>Al-Afiyah Hospital &amp; Diagnostic Centre Ltd.</strong></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <MapPin size={15} color="#0D7C73" /> Bakalia Access Road, Bakalia, Chattogram, Bangladesh (বাকলিয়া এক্সেস রোড, চট্টগ্রাম)
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <PhoneCall size={15} color="#0D7C73" /> Helpline: <a href="tel:01886776512" style={{ color: '#0D7C73', fontWeight: 700 }}>+880 1886-776512</a> · 24/7 Emergency: <a href="tel:01886776513" style={{ color: '#0D7C73', fontWeight: 700 }}>+880 1886-776513</a>
              </div>
              <div>
                Website: <a href="https://doctors.alafiyahhospital.com" style={{ color: '#0D7C73', fontWeight: 700 }}>https://doctors.alafiyahhospital.com</a>
              </div>
            </div>
          </section>
        </div>
      </div>
    </DiagnosticLayout>
  );
}
