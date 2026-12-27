// src/components/pregnancy/PregnancyCareLanding.jsx
// ==================================================
// 📱 Al-Afiyah Pregnancy Care — Brand-Matched App Promotion & Install Landing Page
// ==================================================
// ✅ 70% Medical Teal (#0D7C73) + Deep Navy (#0F2942) + White | 10% Maternal Berry (#B8256E)
// ✅ Interactive Phone Frame showing live App UI screens (Week Guide / Kick Counter / Islamic Care)
// ✅ 1-Click PWA Install (Android/Chrome) + 2-Step iOS/Browser Install Guide
// ✅ Step-by-Step Guide + 6 Core Features + Al-Afiyah Parda Delivery & 24/7 NICU Band
// ==================================================
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Download,
  Sparkles,
  ShieldCheck,
  Baby,
  Heart,
  CalendarCheck,
  BookOpen,
  AlertTriangle,
  Timer,
  Utensils,
  PhoneCall,
  CheckCircle2,
  ArrowRight,
  Smartphone,
  X,
  FlaskConical,
  BriefcaseMedical,
} from 'lucide-react';

export default function PregnancyCareLanding({ onStartRegistration }) {
  const [phoneScreen, setPhoneScreen] = useState('week');
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showInstallHelp, setShowInstallHelp] = useState(false);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      try {
        await deferredPrompt.userChoice;
      } catch {
        // ignore
      }
      setDeferredPrompt(null);
      return;
    }
    setShowInstallHelp(true);
  };

  return (
    <div className="pcl-page">
      <style>{`
        .pcl-page {
          background: #F3F7F9;
          color: #0F172A;
          font-family: 'Hind Siliguri', 'Noto Sans Bengali', sans-serif;
          overflow-x: hidden;
        }
        .pcl-wrap {
          max-width: 1120px;
          margin: 0 auto;
          padding: 0 20px;
        }

        /* 1. HERO SECTION (Medical Teal + Deep Navy + Soft Maternal Accent) */
        .pcl-hero {
          position: relative;
          background:
            radial-gradient(640px 340px at 86% 12%, rgba(13, 124, 115, 0.14), transparent 70%),
            radial-gradient(460px 280px at 10% 85%, rgba(184, 37, 110, 0.08), transparent 68%),
            linear-gradient(180deg, #F0FDFA 0%, #FFFFFF 65%, #F3F7F9 100%);
          padding: 44px 0 54px;
          border-bottom: 1px solid #E2E8F0;
        }
        .pcl-hero-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.15fr) minmax(300px, 0.85fr);
          gap: 38px;
          align-items: center;
        }
        .pcl-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 15px;
          border-radius: 999px;
          background: #FFFFFF;
          border: 1px solid rgba(13, 124, 115, 0.25);
          color: #0D7C73;
          font-size: 13px;
          font-weight: 700;
          box-shadow: 0 6px 18px -10px rgba(13, 124, 115, 0.3);
          margin-bottom: 16px;
        }
        .pcl-h1 {
          font-size: clamp(29px, 4vw, 46px);
          font-weight: 700;
          line-height: 1.24;
          color: #0F2942;
          margin: 0 0 14px;
          letter-spacing: 0;
        }
        .pcl-h1 span {
          color: #0D7C73;
        }
        .pcl-sub {
          font-size: 15.5px;
          color: #475569;
          line-height: 1.7;
          margin: 0 0 24px;
          max-width: 560px;
        }
        .pcl-cta-row {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 20px;
        }
        .pcl-btn-primary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 13px 24px;
          border-radius: 14px;
          border: none;
          background: linear-gradient(135deg, #0D7C73 0%, #0D9488 100%);
          color: #FFFFFF;
          font-family: inherit;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 12px 26px -10px rgba(13, 124, 115, 0.6);
          transition: transform 0.18s ease, box-shadow 0.18s ease;
        }
        .pcl-btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 16px 32px -10px rgba(13, 124, 115, 0.7);
        }
        .pcl-btn-secondary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 12.5px 22px;
          border-radius: 14px;
          border: 1.5px solid #0F2942;
          background: #FFFFFF;
          color: #0F2942;
          font-family: inherit;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.18s ease;
        }
        .pcl-btn-secondary:hover {
          background: #0F2942;
          color: #FFFFFF;
        }
        .pcl-trust-list {
          display: flex;
          flex-wrap: wrap;
          gap: 14px;
          font-size: 13.5px;
          font-weight: 700;
          color: #334155;
        }
        .pcl-trust-list span {
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }

        /* INTERACTIVE PHONE MOCKUP (Shows Real App UI Screens!) */
        .pcl-phone-stage {
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .pcl-phone {
          width: 300px;
          max-width: 100%;
          background: #0F2942;
          border-radius: 40px;
          padding: 11px;
          box-shadow:
            0 30px 64px -22px rgba(15, 41, 66, 0.42),
            0 0 0 2px rgba(255, 255, 255, 0.85);
          position: relative;
        }
        .pcl-phone-notch {
          width: 96px;
          height: 20px;
          background: #0F2942;
          border-radius: 0 0 14px 14px;
          margin: 0 auto -12px;
          position: relative;
          z-index: 4;
        }
        .pcl-phone-screen {
          background: #F8FAFC;
          border-radius: 30px;
          overflow: hidden;
          min-height: 445px;
          display: flex;
          flex-direction: column;
        }
        .pcl-app-bar {
          background: linear-gradient(135deg, #0F2942 0%, #0D7C73 100%);
          color: #FFFFFF;
          padding: 22px 16px 16px;
        }
        .pcl-screen-body {
          padding: 14px;
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .pcl-mini-card {
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          border-radius: 14px;
          padding: 11px 12px;
          box-shadow: 0 4px 12px -8px rgba(15, 23, 42, 0.12);
        }
        .pcl-phone-switcher {
          display: inline-flex;
          gap: 6px;
          padding: 5px;
          border-radius: 999px;
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          margin-top: 14px;
          box-shadow: 0 8px 20px -12px rgba(15, 41, 66, 0.16);
        }
        .pcl-sw-btn {
          border: none;
          background: transparent;
          color: #475569;
          padding: 6px 12px;
          border-radius: 999px;
          font-family: inherit;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
        }
        .pcl-sw-btn.active {
          background: #0D7C73;
          color: #FFFFFF;
        }

        /* SECTIONS */
        .pcl-section {
          padding: 52px 0;
        }
        .pcl-sec-head {
          text-align: center;
          max-width: 680px;
          margin: 0 auto 30px;
        }
        .pcl-sec-tag {
          display: inline-block;
          font-size: 12.5px;
          font-weight: 700;
          color: #0D7C73;
          background: #ECFDF8;
          border: 1px solid #B8ECE0;
          padding: 4px 13px;
          border-radius: 999px;
          margin-bottom: 8px;
        }
        .pcl-sec-title {
          font-size: clamp(24px, 3vw, 34px);
          font-weight: 700;
          color: #0F2942;
          margin: 0 0 8px;
        }
        .pcl-sec-sub {
          font-size: 15px;
          color: #475569;
          margin: 0;
        }

        /* Step-by-Step 3-Column Guide */
        .pcl-steps-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 18px;
        }
        .pcl-step-card {
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          border-radius: 22px;
          padding: 24px 22px;
          box-shadow: 0 10px 26px -18px rgba(15, 41, 66, 0.14);
        }
        .pcl-step-num {
          width: 40px;
          height: 40px;
          border-radius: 13px;
          background: linear-gradient(135deg, #0D7C73, #0F2942);
          color: #FFFFFF;
          font-size: 16px;
          font-weight: 800;
          display: grid;
          place-items: center;
          margin-bottom: 14px;
        }

        /* 6 Features Grid */
        .pcl-feat-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 16px;
        }
        .pcl-feat-card {
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          border-radius: 20px;
          padding: 22px 20px;
          transition: transform 0.2s ease, border-color 0.2s ease;
        }
        .pcl-feat-card:hover {
          transform: translateY(-3px);
          border-color: #0D7C73;
        }
        .pcl-feat-ico {
          width: 46px;
          height: 46px;
          border-radius: 14px;
          display: grid;
          place-items: center;
          margin-bottom: 14px;
        }

        /* Parda Delivery & Bottom CTA Band */
        .pcl-cta-band {
          background: linear-gradient(135deg, #0F2942 0%, #12366A 52%, #0D7C73 100%);
          color: #FFFFFF;
          border-radius: 28px;
          padding: 36px 32px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 24px;
          flex-wrap: wrap;
          box-shadow: 0 24px 54px -22px rgba(15, 41, 66, 0.42);
        }

        @media (max-width: 900px) {
          .pcl-hero-grid, .pcl-steps-grid, .pcl-feat-grid {
            grid-template-columns: 1fr;
          }
          .pcl-hero { padding: 28px 0 38px; }
          .pcl-section { padding: 36px 0; }
          .pcl-cta-band { padding: 26px 20px; }
        }
      `}</style>

      {/* 1. HERO WITH INTERACTIVE PHONE MOCKUP */}
      <section className="pcl-hero">
        <div className="pcl-wrap">
          <div className="pcl-hero-grid">
            <div>
              <div className="pcl-badge">
                <Sparkles size={14} /> আল-আফিয়াহ হসপিটাল · ১০০% ফ্রি বাংলা মাতৃসেবা অ্যাপ
              </div>

              <h1 className="pcl-h1">
                গর্ভবতী মায়ের ৯ মাসের বিশ্বস্ত সঙ্গী — <span>আল-আফিয়াহ প্রেগন্যান্সি কেয়ার</span>
              </h1>

              <p className="pcl-sub">
                ১ম থেকে ৪০তম সপ্তাহের শিশুর বৃদ্ধি, বেবি কিক কাউন্টার, প্রসব বেদনা টাইমার, ত্রৈমাসিক টেস্ট রিমাইন্ডার, মাসনুন দুআ এবং সরাসরি আল-আফিয়াহ-র মহিলা গাইনী ডাক্তারের সিরিয়াল—সব এক অ্যাপে।
              </p>

              <div className="pcl-cta-row">
                <button type="button" className="pcl-btn-primary" onClick={handleInstallClick}>
                  <Download size={18} /> ফোনে অ্যাপ ইনস্টল করুন (ফ্রি)
                </button>
                <button type="button" className="pcl-btn-secondary" onClick={onStartRegistration}>
                  এখনই শুরু করুন (ফ্রি রেজিস্ট্রেশন) <ArrowRight size={16} />
                </button>
              </div>

              <div className="pcl-trust-list">
                <span><CheckCircle2 size={15} color="#0D7C73" /> ১০০% ফ্রি ও বিজ্ঞাপনমুক্ত</span>
                <span><CheckCircle2 size={15} color="#0D7C73" /> পর্দাশীল মাতৃসেবা ও ২৪/৭ NICU</span>
                <span><CheckCircle2 size={15} color="#0D7C73" /> বাংলায় সহজ ব্যবহার</span>
              </div>
            </div>

            {/* Interactive Mobile Phone Mockup */}
            <div className="pcl-phone-stage">
              <div className="pcl-phone" aria-label="অ্যাপ প্রিভিউ">
                <div className="pcl-phone-notch" />
                <div className="pcl-phone-screen">
                  <div className="pcl-app-bar">
                    <div style={{ fontSize: 11, color: '#5EEAD4', fontWeight: 700 }}>
                      আল-আফিয়াহ প্রেগন্যান্সি কেয়ার
                    </div>
                    <div style={{ fontSize: 17, fontWeight: 700, marginTop: 2 }}>
                      {phoneScreen === 'week'
                        ? 'সপ্তাহ ২৪ · ২য় ত্রৈমাসিক'
                        : phoneScreen === 'kick'
                        ? 'বেবি কিক ও প্রসব টাইমার'
                        : 'ইসলামী মাতৃসেবা ও দুআ'}
                    </div>
                  </div>

                  <div className="pcl-screen-body">
                    {phoneScreen === 'week' && (
                      <>
                        <div className="pcl-mini-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#ECFDF8', borderColor: '#B8ECE0' }}>
                          <div>
                            <div style={{ fontSize: 11, fontWeight: 700, color: '#0D7C73' }}>শিশুর বর্তমান আকার</div>
                            <div style={{ fontSize: 16, fontWeight: 800, color: '#0F2942' }}>🌽 ভুট্টার সমান</div>
                            <div style={{ fontSize: 11.5, color: '#475569' }}>ওজন ~৬০০ গ্রাম · দৈর্ঘ্য ৩০ সেমি</div>
                          </div>
                          <div style={{ width: 52, height: 52, borderRadius: '50%', border: '4px solid #0D7C73', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 13, color: '#0D7C73', background: '#FFFFFF' }}>
                            ৬০%
                          </div>
                        </div>

                        <div className="pcl-mini-card">
                          <div style={{ fontSize: 12, fontWeight: 800, color: '#0F2942', marginBottom: 3 }}>
                            🔬 এই সপ্তাহের জরুরি চেকআপ
                          </div>
                          <div style={{ fontSize: 12, color: '#475569', lineHeight: 1.5 }}>
                            ২৪–২৮ সপ্তাহে OGTT (ডায়াবেটিস পরীক্ষা) ও রক্তের হিমোগ্লোবিন চেক করান।
                          </div>
                        </div>

                        <div className="pcl-mini-card" style={{ background: '#FFF5F8', borderColor: '#F5C2D7' }}>
                          <div style={{ fontSize: 12, fontWeight: 800, color: '#9D174D' }}>
                            💐 মায়ের পরামর্শ
                          </div>
                          <div style={{ fontSize: 11.5, color: '#475569', marginTop: 2 }}>
                            বাম কাত হয়ে ঘুমান ও প্রতিদিন পর্যাপ্ত পানি এবং আয়রন-ক্যালসিয়াম গ্রহণ করুন।
                          </div>
                        </div>
                      </>
                    )}

                    {phoneScreen === 'kick' && (
                      <>
                        <div className="pcl-mini-card" style={{ textAlign: 'center', padding: '18px 12px' }}>
                          <div style={{ width: 84, height: 84, borderRadius: '50%', margin: '0 auto 8px', background: 'linear-gradient(135deg, #B8256E, #9D174D)', color: '#FFFFFF', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 20px -8px rgba(184,37,110,0.6)' }}>
                            <Heart size={20} fill="#FFFFFF" />
                            <strong style={{ fontSize: 22, lineHeight: 1.1 }}>১০</strong>
                          </div>
                          <div style={{ fontSize: 12.5, fontWeight: 700, color: '#047857' }}>✅ আজকের ১০টি কিক সম্পন্ন!</div>
                        </div>
                        <div className="pcl-mini-card">
                          <div style={{ fontSize: 12, fontWeight: 800, color: '#0F2942' }}>⏱ প্রসব বেদনা টাইমার</div>
                          <div style={{ fontSize: 11.5, color: '#475569', marginTop: 3 }}>
                            ১ ট্যাপে ব্যথার স্থায়িত্ব ও ব্যবধান মাপুন—নিয়মিত হলেই অ্যালার্ট পাবেন।
                          </div>
                        </div>
                      </>
                    )}

                    {phoneScreen === 'islamic' && (
                      <>
                        <div className="pcl-mini-card" style={{ background: '#F8FFFE', borderColor: '#CCFBF1' }}>
                          <div style={{ fontSize: 11.5, fontWeight: 700, color: '#0D7C73' }}>নেক সন্তানের দুআ</div>
                          <div dir="rtl" style={{ fontSize: 17, fontWeight: 700, color: '#0F2942', margin: '6px 0' }}>
                            رَبِّ هَبْ لِي مِنَ الصَّالِحِينَ
                          </div>
                          <div style={{ fontSize: 11.5, color: '#475569' }}>
                            উচ্চারণ: রাব্বি হাবলি মিনাস-সালিহীন।
                          </div>
                        </div>
                        <div className="pcl-mini-card">
                          <div style={{ fontSize: 12, fontWeight: 800, color: '#9D174D', marginBottom: 4 }}>✨ অর্থসহ ইসলামিক নাম</div>
                          <div style={{ fontSize: 11.5, color: '#334155' }}>
                            <strong>আবদুল্লাহ</strong> · <strong>আফিয়া</strong> · <strong>মারিয়াম</strong> · <strong>রাইয়ান</strong>
                          </div>
                        </div>
                      </>
                    )}

                    <div style={{ marginTop: 'auto', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4, paddingTop: 8, borderTop: '1px solid #E2E8F0', fontSize: 10, fontWeight: 700, color: '#64748B', textAlign: 'center' }}>
                      <span style={{ color: '#0D7C73' }}>হোম</span>
                      <span>ট্র্যাকার</span>
                      <span>চেকআপ</span>
                      <span>ইসলামী</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tap to preview different app screens */}
              <div className="pcl-phone-switcher" role="tablist" aria-label="অ্যাপ স্ক্রিন প্রিভিউ">
                <button type="button" className={`pcl-sw-btn ${phoneScreen === 'week' ? 'active' : ''}`} onClick={() => setPhoneScreen('week')}>
                  সপ্তাহ গাইড
                </button>
                <button type="button" className={`pcl-sw-btn ${phoneScreen === 'kick' ? 'active' : ''}`} onClick={() => setPhoneScreen('kick')}>
                  কিক ও টাইমার
                </button>
                <button type="button" className={`pcl-sw-btn ${phoneScreen === 'islamic' ? 'active' : ''}`} onClick={() => setPhoneScreen('islamic')}>
                  ইসলামী দুআ
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. STEP-BY-STEP HOW IT WORKS */}
      <section className="pcl-section">
        <div className="pcl-wrap">
          <div className="pcl-sec-head">
            <span className="pcl-sec-tag">ধাপে ধাপে ব্যবহারের নিয়ম</span>
            <h2 className="pcl-sec-title">মাত্র ৩টি সহজ ধাপে শুরু করুন</h2>
            <p className="pcl-sec-sub">কোনো ঝামেলা ছাড়াই ৩০ সেকেন্ডে আপনার ব্যক্তিগত মাতৃসেবা ড্যাশবোর্ড চালু করুন।</p>
          </div>

          <div className="pcl-steps-grid">
            <div className="pcl-step-card">
              <div className="pcl-step-num">১</div>
              <h3 style={{ fontSize: 18, color: '#0F2942', margin: '0 0 6px' }}>ফোনে অ্যাপ ইনস্টল বা ওপেন করুন</h3>
              <p style={{ fontSize: 14, color: '#475569', margin: 0 }}>
                উপরের <strong>“ফোনে অ্যাপ ইনস্টল করুন”</strong> বাটনে ক্লিক করে ১ ট্যাপেই হোম স্ক্রিনে আইকন সেভ করুন অথবা সরাসরি ব্রাউজারে ব্যবহার করুন।
              </p>
            </div>
            <div className="pcl-step-card">
              <div className="pcl-step-num">২</div>
              <h3 style={{ fontSize: 18, color: '#0F2942', margin: '0 0 6px' }}>আপনার তথ্য ও শেষ মাসিকের তারিখ দিন</h3>
              <p style={{ fontSize: 14, color: '#475569', margin: 0 }}>
                মায়ের নাম, মোবাইল নম্বর ও শেষ মাসিকের প্রথম তারিখ দিলেই অ্যাপ অটোমেটিক আপনার বর্তমান সপ্তাহ ও সম্ভাব্য ডেলিভারির তারিখ হিসাব করবে।
              </p>
            </div>
            <div className="pcl-step-card">
              <div className="pcl-step-num">৩</div>
              <h3 style={{ fontSize: 18, color: '#0F2942', margin: '0 0 6px' }}>সাপ্তাহিক গাইড ও ফ্রি রিমাইন্ডার পান</h3>
              <p style={{ fontSize: 14, color: '#475569', margin: 0 }}>
                প্রতি সপ্তাহে শিশুর বৃদ্ধি, চেকআপ রিমাইন্ডার, বেবি কিক কাউন্টার ও প্রয়োজনে ১ ক্লিকেই আল-আফিয়াহ-র মহিলা গাইনী ডাক্তারের সিরিয়াল নিন।
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. 6 CORE FEATURES */}
      <section className="pcl-section" style={{ background: '#FFFFFF', borderTop: '1px solid #E2E8F0', borderBottom: '1px solid #E2E8F0' }}>
        <div className="pcl-wrap">
          <div className="pcl-sec-head">
            <span className="pcl-sec-tag">অ্যাপের সেরা ফিচারসমূহ</span>
            <h2 className="pcl-sec-title">এক অ্যাপেই মা ও শিশুর পূর্ণাঙ্গ যত্ন</h2>
          </div>

          <div className="pcl-feat-grid">
            {[
              { Icon: Baby, color: '#0D7C73', bg: '#ECFDF8', title: '১–৪০ সপ্তাহের বাংলা গাইড', desc: 'প্রতি সপ্তাহে শিশুর আকার, ওজন, দৈর্ঘ্য এবং মায়ের করণীয় সহজ বাংলায়।' },
              { Icon: Timer, color: '#B8256E', bg: '#FFF5F8', title: 'বেবি কিক ও প্রসব বেদনা টাইমার', desc: 'বাচ্চার নড়াচড়া গণনা ও প্রসব ব্যথার ব্যবধান মাপার স্মার্ট ট্র্যাকার।' },
              { Icon: Utensils, color: '#12366A', bg: '#EFF6FF', title: 'চেকআপ শিডিউল ও ডায়েট চার্ট', desc: 'কোন সপ্তাহে কোন আল্ট্রাসনো/টেস্ট লাগবে এবং বাংলাদেশি পুষ্টিকর খাদ্যতালিকা।' },
              { Icon: BookOpen, color: '#0D7C73', bg: '#ECFDF8', title: 'ইসলামী মাতৃসেবা ও শিশুর নাম', desc: 'গর্ভকালীন ও নিরাপদ প্রসবের মাসনুন দুআ এবং অর্থসহ ছেলে-মেয়ের ইসলামিক নাম।' },
              { Icon: AlertTriangle, color: '#DC2626', bg: '#FEF2F2', title: 'ওজন, প্রেশার ও বিপদসংকেত অ্যালার্ট', desc: 'উচ্চ রক্তচাপ বা বিপদসংকেত দেখা দিলে সাথে সাথে ২৪/৭ জরুরি সহায়তা।' },
              { Icon: BriefcaseMedical, color: '#12366A', bg: '#EFF6FF', title: 'ডেলিভারি ব্যাগ ও ১-ক্লিক সিরিয়াল', desc: 'ডেলিভারির প্রস্তুতি চেকলিস্ট, হোম স্যাম্পল ও মহিলা গাইনী ডাক্তার বুকিং।' },
            ].map(({ Icon, color, bg, title, desc }) => (
              <div key={title} className="pcl-feat-card">
                <div className="pcl-feat-ico" style={{ background: bg, color }}>
                  <Icon size={22} />
                </div>
                <h3 style={{ fontSize: 17, color: '#0F2942', margin: '0 0 6px' }}>{title}</h3>
                <p style={{ fontSize: 13.5, color: '#475569', margin: 0, lineHeight: 1.6 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. AL-AFIYAH PARDA DELIVERY & INSTALL CTA BAND */}
      <section className="pcl-section">
        <div className="pcl-wrap">
          <div className="pcl-cta-band">
            <div style={{ maxWidth: 620 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 700, color: '#5EEAD4', marginBottom: 8 }}>
                <ShieldCheck size={15} /> আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার, বাকলিয়া, চট্টগ্রাম
              </div>
              <h2 style={{ fontSize: 'clamp(22px, 2.8vw, 30px)', fontWeight: 700, color: '#FFFFFF', margin: '0 0 8px' }}>
                সম্পূর্ণ পর্দার সাথে নরমাল ও সিজারিয়ান ডেলিভারি এবং ২৪/৭ আধুনিক NICU
              </h2>
              <p style={{ fontSize: 14.5, color: 'rgba(255,255,255,0.86)', margin: 0 }}>
                চেম্বার সিরিয়াল: <strong>০১৮৮৬-৭৭৬৫১২</strong> · ২৪/৭ জরুরি: <strong>০১৮৮৬-৭৭৬৫১৩</strong> · ল্যাব ও হোম স্যাম্পল: <strong>০১৮৯৮-৭৯২৩০৫</strong>
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 230 }}>
              <button type="button" className="pcl-btn-primary" style={{ background: '#FFFFFF', color: '#0F2942' }} onClick={onStartRegistration}>
                🌸 ফ্রি রেজিস্ট্রেশন ও শুরু করুন →
              </button>
              <div style={{ display: 'flex', gap: 8 }}>
                <Link to="/booking" style={{ flex: 1, textAlign: 'center', padding: '9px 12px', borderRadius: 11, background: 'rgba(255,255,255,0.14)', color: '#FFFFFF', fontSize: 13, fontWeight: 700, textDecoration: 'none' }}>
                  <CalendarCheck size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} /> সিরিয়াল
                </Link>
                <a href="tel:01898792305" style={{ flex: 1, textAlign: 'center', padding: '9px 12px', borderRadius: 11, background: 'rgba(255,255,255,0.14)', color: '#FFFFFF', fontSize: 13, fontWeight: 700, textDecoration: 'none' }}>
                  <FlaskConical size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} /> হোম স্যাম্পল
                </a>
                <a href="tel:01886776513" style={{ flex: 1, textAlign: 'center', padding: '9px 12px', borderRadius: 11, background: '#DC2626', color: '#FFFFFF', fontSize: 13, fontWeight: 700, textDecoration: 'none' }}>
                  <PhoneCall size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} /> জরুরি
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Install Instructions Modal (When browser native prompt isn't available e.g. iOS Safari) */}
      {showInstallHelp && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setShowInstallHelp(false)}
          style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
        >
          <div onClick={(e) => e.stopPropagation()} style={{ background: '#FFFFFF', borderRadius: 22, maxWidth: 440, width: '100%', padding: 24, boxShadow: '0 26px 60px rgba(0,0,0,0.35)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <strong style={{ fontSize: 17, color: '#0F2942', display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                <Smartphone size={18} color="#0D7C73" /> ফোনে অ্যাপ ইনস্টল করার নিয়ম
              </strong>
              <button type="button" onClick={() => setShowInstallHelp(false)} style={{ border: 'none', background: '#F1F5F9', width: 32, height: 32, borderRadius: 10, cursor: 'pointer', display: 'grid', placeItems: 'center' }}>
                <X size={16} />
              </button>
            </div>
            <div style={{ fontSize: 14, color: '#334155', lineHeight: 1.7, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ padding: 12, borderRadius: 13, background: '#F0FDFA', border: '1px solid #CCFBF1' }}>
                <strong>Android (Chrome):</strong> ব্রাউজারের উপরে ডান কোণায় <strong>⋮ (৩ ডট)</strong> মেনুতে ট্যাপ করে <strong>“Add to Home screen / Install app”</strong> সিলেক্ট করুন।
              </div>
              <div style={{ padding: 12, borderRadius: 13, background: '#EFF6FF', border: '1px solid #DBEAFE' }}>
                <strong>iPhone (Safari):</strong> নিচের <strong>Share (↑)</strong> আইকনে ট্যাপ করে <strong>“Add to Home Screen”</strong> সিলেক্ট করুন।
              </div>
            </div>
            <button type="button" className="pcl-btn-primary" style={{ width: '100%', marginTop: 16 }} onClick={() => { setShowInstallHelp(false); onStartRegistration(); }}>
              এখনই ফ্রি রেজিস্ট্রেশন শুরু করুন →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
