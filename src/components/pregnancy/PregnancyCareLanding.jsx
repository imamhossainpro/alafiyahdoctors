// src/components/pregnancy/PregnancyCareLanding.jsx
// ==================================================
// 📱 Al-Afiyah Pregnancy Care — Brand-Matched App Promotion & Install Landing Page
// ==================================================
// ✅ 70% Medical Teal (#0D7C73) + Deep Navy (#0F2942) + White | 10% Maternal Berry (#B8256E)
// ✅ Interactive Real Studio Phone Mockups (4 Bengali Screens: Week Guide, Kick Timer, Islamic Care, Checkup & Diet)
// ✅ 1-Click PWA Install (Android/Chrome) + 2-Step iOS/Browser Install Guide
// ✅ Step-by-Step Guide + 6 Core Features + Al-Afiyah Parda Delivery & 24/7 NICU Band
// ==================================================
import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { DialButton } from '../ui/LinkedPhoneText';
import {
  Download,
  Baby,
  BookOpen,
  AlertTriangle,
  Timer,
  Utensils,
  CheckCircle2,
  ArrowRight,
  Smartphone,
  X,
  BriefcaseMedical,
  ChevronLeft,
  ChevronRight,
  BellRing,
  Syringe,
  FileImage,
} from 'lucide-react';

const MOCKUP_SCREENS = [
  {
    id: 'week',
    label: 'হোম',
    title: 'সাপ্তাহিক শিশুর বৃদ্ধি ও মেডিসিন রিমাইন্ডার',
    caption: '১–৪০ সপ্তাহের আদর্শ দৈর্ঘ্য-ওজন, ফলের আকার ও অ্যাপ বন্ধ থাকলেও ওষুধের রিং',
    src: '/pregnancy-mockups/promo-1-home.webp',
    alt: 'প্রেগন্যান্সি কেয়ার অ্যাপ — হোম ও সপ্তাহ গাইড প্রোমো স্ক্রিন',
  },
  {
    id: 'kick',
    label: 'ট্র্যাকার',
    title: 'বেবি কিক কাউন্টার, প্রসব টাইমার ও ওজন লগ',
    caption: 'দৈনিক বাচ্চার নড়াচড়া, ৫-১-১ প্রসব ব্যথার টাইমার, ওজন, প্রেশার ও মুড ডায়েরি',
    src: '/pregnancy-mockups/promo-2-tracker.webp',
    alt: 'প্রেগন্যান্সি কেয়ার অ্যাপ — ট্র্যাকার ও বেবি কিক কাউন্টার প্রোমো স্ক্রিন',
  },
  {
    id: 'checkup',
    label: 'খাবার ও টিকা',
    title: '৩৪৪+ দেশি খাবার ও নবজাতকের EPI টিকা',
    caption: 'অফলাইন খাবার সার্চ গাইড, জরুরি আল্ট্রাসনোগ্রাফি শিডিউল ও ডেলিভারি হসপিটাল ব্যাগ',
    src: '/pregnancy-mockups/promo-3-checkup.webp',
    alt: 'প্রেগন্যান্সি কেয়ার অ্যাপ — খাবার গাইড ও EPI টিকা প্রোমো স্ক্রিন',
  },
  {
    id: 'islamic',
    label: 'ইসলামী',
    title: 'গর্ভকালীন মাসনুন দুআ ও ১,৫৬০+ ইসলামিক নাম',
    caption: 'প্রতিদিনের মাসনুন দুআ এবং অর্থসহ ছেলে ও মেয়ে শিশুর ১,৫৬০+ সুন্দর ইসলামিক নাম',
    src: '/pregnancy-mockups/promo-4-islamic.webp',
    alt: 'প্রেগন্যান্সি কেয়ার অ্যাপ — ইসলামী দুআ ও ১,৫৬০+ শিশুর নাম প্রোমো স্ক্রিন',
  },
  {
    id: 'emergency',
    label: 'জরুরি',
    title: 'গর্ভাবস্থার বিপদসংকেত চেকার ও ২৪/৭ জরুরি কল',
    caption: 'বিপদসংকেত শনাক্ত হলে ১ ক্লিকেই আল-আফিয়াহ-র ২৪/৭ জরুরি ডেলিভারি ও NICU-তে যোগাযোগ',
    src: '/pregnancy-mockups/promo-5-emergency.webp',
    alt: 'প্রেগন্যান্সি কেয়ার অ্যাপ — ২৪/৭ জরুরি সতর্কতা প্রোমো স্ক্রিন',
  },
];

const APK_DOWNLOAD_URL = '/downloads/al-afiyah-pregnancy-care.apk';

export default function PregnancyCareLanding() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [sliderPaused, setSliderPaused] = useState(false);
  const touchStartX = useRef(null);
  const [showInstallHelp, setShowInstallHelp] = useState(false);
  const [downloadStarted, setDownloadStarted] = useState(false);
  const isIOSDevice =
    typeof navigator !== 'undefined' && /iPhone|iPad|iPod/i.test(navigator.userAgent);
  const [installOsTab, setInstallOsTab] = useState(() => (isIOSDevice ? 'ios' : 'android'));

  const isInAppBrowser =
    typeof navigator !== 'undefined' &&
    /FBAN|FBAV|Instagram|Messenger|Line/i.test(navigator.userAgent);

  const handlePrevScreen = () =>
    setActiveIndex((prev) => (prev === 0 ? MOCKUP_SCREENS.length - 1 : prev - 1));
  const handleNextScreen = () =>
    setActiveIndex((prev) => (prev === MOCKUP_SCREENS.length - 1 ? 0 : prev + 1));

  // Auto-play smooth slider every 4.2s (pauses on hover/touch)
  useEffect(() => {
    if (sliderPaused) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev === MOCKUP_SCREENS.length - 1 ? 0 : prev + 1));
    }, 4200);
    return () => window.clearInterval(timer);
  }, [sliderPaused]);

  const handleTouchStart = (e) => {
    setSliderPaused(true);
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  };
  const handleTouchEnd = (e) => {
    const startX = touchStartX.current;
    const endX = e.changedTouches?.[0]?.clientX ?? null;
    if (startX !== null && endX !== null) {
      const delta = startX - endX;
      if (delta > 38) handleNextScreen();
      else if (delta < -38) handlePrevScreen();
    }
    touchStartX.current = null;
    setSliderPaused(false);
  };

  const handleInstallClick = () => {
    if (isIOSDevice) {
      setInstallOsTab('ios');
      setShowInstallHelp(true);
      return;
    }
    // 1-Click Direct Android APK Download!
    const link = document.createElement('a');
    link.href = APK_DOWNLOAD_URL;
    link.setAttribute('download', 'al-afiyah-pregnancy-care.apk');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setDownloadStarted(true);
  };

  return (
    <div className="pcl-page">
      <style>{`
        .pcl-page {
          background: #F3F7F9;
          color: #0F172A;
          font-family: "Tiro Bangla", 'Hind Siliguri', 'Noto Sans Bengali', sans-serif;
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
          font-size: 16.5px;
          color: #475569;
          line-height: 1.72;
          margin: 0 0 24px;
          max-width: 580px;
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

        /* 5-CARD 3D STACKED COVERFLOW SLIDER */
        .pcl-phone-stage {
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 100%;
          overflow: visible;
        }
        .pcl-coverflow-stage {
          position: relative;
          width: 100%;
          max-width: 540px;
          height: 496px;
          display: flex;
          align-items: center;
          justify-content: center;
          touch-action: pan-y;
          user-select: none;
        }
        .pcl-cf-card {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 264px;
          aspect-ratio: 9 / 16;
          border-radius: 24px;
          overflow: hidden;
          background: #FFFFFF;
          cursor: pointer;
          border: 2px solid rgba(20, 184, 166, 0.25);
          transition:
            transform 0.58s cubic-bezier(0.22, 1, 0.36, 1),
            opacity 0.48s ease,
            box-shadow 0.48s ease,
            filter 0.48s ease,
            border-color 0.35s ease;
          will-change: transform, opacity;
        }
        .pcl-cf-card.pos-0 {
          transform: translate(-50%, -50%) translateX(0px) scale(1);
          z-index: 5;
          opacity: 1;
          border-color: rgba(13, 148, 136, 0.72);
          box-shadow:
            0 0 0 2px rgba(255, 255, 255, 0.92),
            0 0 34px rgba(20, 184, 166, 0.42),
            0 28px 54px -20px rgba(15, 41, 66, 0.38);
          filter: brightness(1);
        }
        .pcl-cf-card.pos-1 {
          transform: translate(-50%, -50%) translateX(106px) scale(0.84);
          z-index: 3;
          opacity: 0.5;
          box-shadow:
            0 0 18px rgba(20, 184, 166, 0.14),
            0 16px 32px -18px rgba(15, 41, 66, 0.22);
          filter: blur(2px) brightness(0.96) saturate(0.75);
        }
        .pcl-cf-card.pos--1 {
          transform: translate(-50%, -50%) translateX(-106px) scale(0.84);
          z-index: 3;
          opacity: 0.5;
          box-shadow:
            0 0 18px rgba(20, 184, 166, 0.14),
            0 16px 32px -18px rgba(15, 41, 66, 0.22);
          filter: blur(2px) brightness(0.96) saturate(0.75);
        }
        .pcl-cf-card.pos-2 {
          transform: translate(-50%, -50%) translateX(182px) scale(0.68);
          z-index: 1;
          opacity: 0.24;
          box-shadow:
            0 10px 22px -16px rgba(15, 41, 66, 0.18);
          filter: blur(4px) brightness(0.94) saturate(0.6);
        }
        .pcl-cf-card.pos--2 {
          transform: translate(-50%, -50%) translateX(-182px) scale(0.68);
          z-index: 1;
          opacity: 0.24;
          box-shadow:
            0 10px 22px -16px rgba(15, 41, 66, 0.18);
          filter: blur(4px) brightness(0.94) saturate(0.6);
        }
        .pcl-cf-card:not(.pos-0):hover {
          opacity: 0.78;
          filter: blur(0.6px) brightness(0.98);
          border-color: rgba(13, 148, 136, 0.5);
        }
        .pcl-mockup-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          user-select: none;
          -webkit-user-drag: none;
        }
        .pcl-slider-dots {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 7px;
          margin-top: 12px;
        }
        .pcl-dot {
          position: relative;
          width: 9px;
          height: 8px;
          border-radius: 999px;
          border: none;
          background: #CBD5E1;
          padding: 0;
          cursor: pointer;
          overflow: hidden;
          transition: width 0.32s cubic-bezier(0.22, 1, 0.36, 1), background 0.25s ease;
        }
        .pcl-dot.active {
          width: 32px;
          background: #CCFBF1;
        }
        .pcl-dot-progress {
          position: absolute;
          inset: 0;
          background: linear-gradient(90deg, #0D7C73, #14B8A6);
          border-radius: 999px;
          transform-origin: left center;
          animation: pclProgressFill 4.2s linear forwards;
        }
        .pcl-dot-progress.paused {
          animation-play-state: paused;
        }
        @keyframes pclProgressFill {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
        @media (max-width: 560px) {
          .pcl-coverflow-stage { height: 416px; }
          .pcl-cf-card { width: 222px; border-radius: 20px; }
          .pcl-cf-card.pos-1 { transform: translate(-50%, -50%) translateX(74px) scale(0.84); }
          .pcl-cf-card.pos--1 { transform: translate(-50%, -50%) translateX(-74px) scale(0.84); }
          .pcl-cf-card.pos-2 { transform: translate(-50%, -50%) translateX(124px) scale(0.68); }
          .pcl-cf-card.pos--2 { transform: translate(-50%, -50%) translateX(-124px) scale(0.68); }
        }
        @media (prefers-reduced-motion: reduce) {
          .pcl-dot-progress { animation: none; }
        }
        .pcl-nav-arrow {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          width: 36px;
          height: 36px;
          border-radius: 50%;
          border: 1px solid rgba(15, 41, 66, 0.12);
          background: rgba(255, 255, 255, 0.92);
          backdrop-filter: blur(8px);
          color: #0F2942;
          display: grid;
          place-items: center;
          cursor: pointer;
          box-shadow: 0 8px 18px -8px rgba(15, 41, 66, 0.3);
          transition: background 0.18s ease, transform 0.18s ease;
          z-index: 3;
        }
        .pcl-nav-arrow:hover {
          background: #0D7C73;
          color: #FFFFFF;
          border-color: #0D7C73;
        }
        .pcl-nav-arrow.prev { left: 10px; }
        .pcl-nav-arrow.next { right: 10px; }
        .pcl-mockup-caption {
          padding: 12px 16px 14px;
          background: #FFFFFF;
          border-top: 1px solid #E2E8F0;
          text-align: center;
        }
        .pcl-mockup-caption-title {
          font-size: 14px;
          font-weight: 700;
          color: #0F2942;
          margin: 0 0 2px;
        }
        .pcl-mockup-caption-sub {
          font-size: 12px;
          color: #64748B;
          margin: 0;
          line-height: 1.45;
        }
        .pcl-phone-switcher {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 6px;
          padding: 6px;
          border-radius: 18px;
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          margin-top: 14px;
          max-width: 100%;
          box-shadow: 0 8px 20px -12px rgba(15, 41, 66, 0.16);
        }
        .pcl-sw-btn {
          border: none;
          background: transparent;
          color: #475569;
          padding: 7px 12px;
          border-radius: 12px;
          font-family: inherit;
          font-size: 12.5px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.18s ease;
        }
        .pcl-sw-btn:hover {
          background: #F0FDFA;
          color: #0D7C73;
        }
        .pcl-sw-btn.active {
          background: #0D7C73;
          color: #FFFFFF;
          box-shadow: 0 6px 14px -6px rgba(13, 124, 115, 0.55);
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
          font-size: 16px;
          color: #475569;
          margin: 0;
          line-height: 1.65;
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

        /* Ultra-Minimal Animated QR Download Banner */
        .pcl-cta-band {
          position: relative;
          overflow: hidden;
          background:
            radial-gradient(420px 260px at 84% 50%, rgba(20, 184, 166, 0.22), transparent 70%),
            linear-gradient(140deg, #071422 0%, #0D263E 58%, #0C4B4C 100%);
          color: #FFFFFF;
          border-radius: 28px;
          padding: 36px 40px;
          display: grid;
          grid-template-columns: minmax(0, 1.4fr) 236px;
          align-items: center;
          gap: 32px;
          border: 1px solid rgba(94, 234, 212, 0.16);
          box-shadow: 0 26px 60px -26px rgba(7, 20, 34, 0.55);
        }
        .pcl-live-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #5EEAD4;
          display: inline-block;
          animation: pclDotPulse 2s ease-in-out infinite;
        }
        @keyframes pclDotPulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(1.45); }
        }
        .pcl-qr-pedestal {
          position: relative;
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.16);
          border-radius: 22px;
          padding: 16px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
        }
        .pcl-qr-scanner-box {
          background: #FFFFFF;
          padding: 10px;
          border-radius: 16px;
          box-shadow: 0 12px 24px -10px rgba(0, 0, 0, 0.32);
        }
        .pcl-min-link {
          color: rgba(255, 255, 255, 0.78);
          font-size: 13px;
          font-weight: 700;
          text-decoration: none;
          transition: color 0.18s ease;
        }
        .pcl-min-link:hover {
          color: #5EEAD4;
        }

        @media (max-width: 900px) {
          .pcl-hero-grid, .pcl-steps-grid, .pcl-feat-grid {
            grid-template-columns: 1fr;
          }
          .pcl-hero { padding: 28px 0 38px; }
          .pcl-section { padding: 36px 0; }
          .pcl-cta-band {
            grid-template-columns: 1fr;
            padding: 28px 20px;
            text-align: center;
          }
          .pcl-cta-actions {
            justify-content: center;
          }
          .pcl-qr-pedestal {
            max-width: 236px;
            margin: 0 auto;
          }
        }
      `}</style>

      {/* 1. HERO WITH INTERACTIVE PHONE MOCKUP */}
      <section className="pcl-hero">
        <div className="pcl-wrap">
          <div className="pcl-hero-grid">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                <img
                  src="/pregnancy-care-logo.png"
                  alt="প্রেগন্যান্সি কেয়ার লোগো"
                  style={{ width: 52, height: 52, borderRadius: 15, boxShadow: '0 10px 24px -10px rgba(15, 41, 66, 0.35)' }}
                />
                <div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: '#0F2942', lineHeight: 1.15 }}>
                    প্রেগন্যান্সি কেয়ার
                  </div>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: '#0D7C73' }}>
                    ১০০% ফ্রি বাংলা মাতৃ ও শিশু যত্ন অ্যাপ
                  </div>
                </div>
              </div>

              <h1 className="pcl-h1">
                গর্ভবতী মায়ের ৯ মাসের বিশ্বস্ত সঙ্গী — <span>প্রেগন্যান্সি কেয়ার</span>
              </h1>

              <p className="pcl-sub">
                ১–৪০ সপ্তাহের আদর্শ ওজন-দৈর্ঘ্য গাইড, অ্যাপ বন্ধ থাকলেও ওষুধ রিমাইন্ডার রিং, ৩৪৪+ দেশি খাবার গাইড, বাংলাদেশ EPI নবজাতকের টিকা ক্যালেন্ডার, ১,৫৬০+ ইসলামিক নাম, বেবি কিক ও ২৪/৭ জরুরি মাতৃসেবা—সব এক ফ্রি অ্যাপে।
              </p>

              <div className="pcl-cta-row">
                <button type="button" className="pcl-btn-primary" onClick={handleInstallClick}>
                  <Download size={18} /> ফোনে অ্যাপ ইনস্টল করুন (ফ্রি)
                </button>
                <button type="button" className="pcl-btn-secondary" onClick={() => setShowInstallHelp(true)}>
                  <Smartphone size={17} /> ইনস্টল করার নিয়ম <ArrowRight size={16} />
                </button>
              </div>

              {downloadStarted ? (
                <div style={{ padding: '12px 15px', borderRadius: 14, background: '#ECFDF5', border: '1px solid #6EE7B7', color: '#065F46', fontSize: 13.5, fontWeight: 700, marginBottom: 18, lineHeight: 1.55 }}>
                  ✅ <strong>al-afiyah-pregnancy-care.apk</strong> ডাউনলোড শুরু হয়েছে! ডাউনলোড শেষে ফাইলটিতে ট্যাপ করে <strong>Install</strong> করুন।{' '}
                  <button
                    type="button"
                    onClick={() => setShowInstallHelp(true)}
                    style={{ border: 'none', background: 'transparent', color: '#0D7C73', textDecoration: 'underline', fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', padding: 0 }}
                  >
                    ইনস্টল করার নিয়ম দেখুন
                  </button>
                </div>
              ) : (
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 13px', borderRadius: 12, background: '#FFF7ED', border: '1px solid #FED7AA', color: '#9A3412', fontSize: 12.5, fontWeight: 700, marginBottom: 18 }}>
                  <Smartphone size={15} style={{ flexShrink: 0 }} />
                  <span>এই সেবাটি শুধুমাত্র ফোনে অ্যাপ ইনস্টল করেই ব্যবহার করা যাবে (ব্রাউজারে নয়)।</span>
                </div>
              )}

              <div className="pcl-trust-list">
                <span><CheckCircle2 size={15} color="#0D7C73" /> ১০০% ফ্রি, অফলাইন ও বিজ্ঞাপনমুক্ত</span>
                <span><CheckCircle2 size={15} color="#0D7C73" /> পর্দাশীল মাতৃসেবা ও ২৪/৭ NICU</span>
                <span><CheckCircle2 size={15} color="#0D7C73" /> সম্পূর্ণ গোপন ও নিরাপদ ডেটা</span>
              </div>
            </div>

            {/* Interactive 5-Card 3D Stacked Coverflow Slider */}
            <div
              className="pcl-phone-stage"
              onMouseEnter={() => setSliderPaused(true)}
              onMouseLeave={() => setSliderPaused(false)}
            >
              <div
                className="pcl-coverflow-stage"
                aria-label="অ্যাপ প্রিভিউ ৩ডি কভারফ্লো স্লাইডার"
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              >
                {MOCKUP_SCREENS.map((screen, idx) => {
                  const total = MOCKUP_SCREENS.length;
                  let offset = (idx - activeIndex + total) % total;
                  if (offset > Math.floor(total / 2)) offset -= total; // -2, -1, 0, 1, 2
                  return (
                    <div
                      key={screen.id}
                      className={`pcl-cf-card pos-${offset}`}
                      onClick={() => setActiveIndex(idx)}
                      role="button"
                      tabIndex={0}
                      aria-label={screen.title}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setActiveIndex(idx);
                        }
                      }}
                    >
                      <img
                        src={screen.src}
                        alt={screen.alt}
                        className="pcl-mockup-img"
                        width={720}
                        height={1280}
                        decoding="async"
                        loading={idx === 0 ? 'eager' : 'lazy'}
                      />
                    </div>
                  );
                })}

                <button
                  type="button"
                  className="pcl-nav-arrow prev"
                  style={{ zIndex: 8, left: 4 }}
                  onClick={handlePrevScreen}
                  aria-label="আগের স্ক্রিন দেখুন"
                >
                  <ChevronLeft size={19} />
                </button>
                <button
                  type="button"
                  className="pcl-nav-arrow next"
                  style={{ zIndex: 8, right: 4 }}
                  onClick={handleNextScreen}
                  aria-label="পরবর্তী স্ক্রিন দেখুন"
                >
                  <ChevronRight size={19} />
                </button>
              </div>

              {/* Animated Progress Pagination Dots */}
              <div className="pcl-slider-dots" aria-label="স্লাইড নির্দেশক">
                {MOCKUP_SCREENS.map((screen, idx) => (
                  <button
                    key={screen.id}
                    type="button"
                    className={`pcl-dot ${activeIndex === idx ? 'active' : ''}`}
                    onClick={() => setActiveIndex(idx)}
                    aria-label={screen.label}
                  >
                    {activeIndex === idx && (
                      <span
                        key={`prog-${activeIndex}`}
                        className={`pcl-dot-progress ${sliderPaused ? 'paused' : ''}`}
                      />
                    )}
                  </button>
                ))}
              </div>

              {/* 5-Screen Compact Tab Switcher */}
              <div className="pcl-phone-switcher" role="tablist" aria-label="অ্যাপ স্ক্রিন প্রিভিউ">
                {MOCKUP_SCREENS.map((screen, idx) => (
                  <button
                    key={screen.id}
                    type="button"
                    role="tab"
                    aria-selected={activeIndex === idx}
                    className={`pcl-sw-btn ${activeIndex === idx ? 'active' : ''}`}
                    onClick={() => setActiveIndex(idx)}
                  >
                    {screen.label}
                  </button>
                ))}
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
              <h3 style={{ fontSize: 19, color: '#0F2942', margin: '0 0 6px' }}>ফোনে অ্যাপ ইনস্টল করুন</h3>
              <p style={{ fontSize: 15, color: '#475569', margin: 0, lineHeight: 1.65 }}>
                উপরের <strong>“ফোনে অ্যাপ ইনস্টল করুন”</strong> বাটনে ক্লিক করে আপনার ফোনের হোম স্ক্রিনে অ্যাপটি ইনস্টল করুন।
              </p>
            </div>
            <div className="pcl-step-card">
              <div className="pcl-step-num">২</div>
              <h3 style={{ fontSize: 19, color: '#0F2942', margin: '0 0 6px' }}>অ্যাপ ওপেন করে ৩০ সেকেন্ডে প্রোফাইল সেট করুন</h3>
              <p style={{ fontSize: 15, color: '#475569', margin: 0, lineHeight: 1.65 }}>
                মায়ের নাম, মোবাইল নম্বর, ১-ট্যাপ অটো-ফিল ঠিকানা এবং শেষ মাসিক (LMP) বা ডেলিভারির তারিখ (EDD) দিন — পাসওয়ার্ড ছাড়াই পরে মোবাইল নম্বরে সব ডেটা ফিরে পাবেন।
              </p>
            </div>
            <div className="pcl-step-card">
              <div className="pcl-step-num">৩</div>
              <h3 style={{ fontSize: 19, color: '#0F2942', margin: '0 0 6px' }}>অফলাইন গাইড, ওষুধ রিং ও টিকা রিমাইন্ডার পান</h3>
              <p style={{ fontSize: 15, color: '#475569', margin: 0, lineHeight: 1.65 }}>
                প্রতিদিন ওষুধের অ্যালার্ট, সপ্তাহভিত্তিক আবেগপূর্ণ বার্তা, ৩৪৪+ খাবার সার্চ, EPI টিকা সূচি ও প্রয়োজনে ১ ক্লিকেই আল-আফিয়াহ-র মহিলা গাইনী ডাক্তারের সিরিয়াল নিন।
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. 6 CORE FEATURES */}
      <section className="pcl-section" style={{ background: '#FFFFFF', borderTop: '1px solid #E2E8F0', borderBottom: '1px solid #E2E8F0' }}>
        <div className="pcl-wrap">
          <div className="pcl-sec-head">
            <span className="pcl-sec-tag">অ্যাপের সেরা ৯টি ফিচার</span>
            <h2 className="pcl-sec-title">এক অ্যাপেই গর্ভধারণ থেকে নবজাতকের পূর্ণাঙ্গ যত্ন</h2>
            <p className="pcl-sec-sub">বাংলাদেশের মায়েদের জন্য বিশেষভাবে তৈরি — ইন্টারনেট ছাড়াও (অফলাইনে) চলে</p>
          </div>

          <div className="pcl-feat-grid">
            {[
              { Icon: Baby, color: '#0D7C73', bg: '#ECFDF8', title: '১–৪০ সপ্তাহের বাংলা গাইড', desc: 'প্রতি সপ্তাহে শিশুর আদর্শ ওজন, আদর্শ দৈর্ঘ্য, ফলের আকার এবং মায়ের জন্য আবেগপূর্ণ সাপ্তাহিক বার্তা ও যত্ন।' },
              { Icon: BellRing, color: '#B8256E', bg: '#FFF5F8', title: 'ওষুধ রিমাইন্ডার রিং (অফলাইন)', desc: 'ডাক্তারের দেওয়া ওষুধের ডোজ, সময় ও মেয়াদ সেট করুন — অ্যাপ বন্ধ থাকলেও ঠিক সময়ে অ্যালার্ট ও রিং বাজবে।' },
              { Icon: Utensils, color: '#047857', bg: '#ECFDF5', title: '৩৪৪+ দেশি খাবার গাইড', desc: 'চট্টগ্রাম ও বাংলাদেশের ৩৪৪+ খাবার অফলাইনে সার্চ করে জানুন কোনটি নিরাপদ, কোনটিতে সতর্কতা ও কোনটি নিষেধ।' },
              { Icon: Syringe, color: '#1D4ED8', bg: '#EFF6FF', title: 'বাংলাদেশ EPI টিকা ক্যালেন্ডার', desc: 'শিশুর জন্মতারিখ দিলে জন্ম থেকে ১৫ মাস পর্যন্ত সরকারি সব EPI টিকার নির্ভুল তারিখ ও ডোজ ট্র্যাকার।' },
              { Icon: Timer, color: '#B8256E', bg: '#FFF5F8', title: 'বেবি কিক, প্রসব টাইমার ও মুড ডায়েরি', desc: 'দৈনিক বাচ্চার নড়াচড়া গণনা, ৫-১-১ প্রসব ব্যথার টাইমার, BP/ওজন লগ এবং প্রতিদিনের মুড ও উপসর্গ ডায়েরি।' },
              { Icon: BookOpen, color: '#B45309', bg: '#FFFBEB', title: '১,৫৬০+ ইসলামী নাম ও মাসনুন দুআ', desc: 'গর্ভকালীন ও নিরাপদ প্রসবের মাসনুন দুআ এবং অক্ষরভিত্তিক সার্চসহ ছেলে-মেয়ে শিশুর ১,৫৬০+ অর্থবহ নাম।' },
              { Icon: FileImage, color: '#0F2942', bg: '#F1F5F9', title: 'প্রেসক্রিপশন ও রিপোর্ট ভল্ট', desc: 'ডাক্তারের প্রেসক্রিপশন ও আল্ট্রাসোনো রিপোর্ট ছবি আকারে শুধু আপনার ফোনেই ১০০% গোপন ও নিরাপদে গুছিয়ে রাখুন।' },
              { Icon: AlertTriangle, color: '#DC2626', bg: '#FEF2F2', title: '২৪/৭ বিপদসংকেত ও জরুরি কল', desc: 'উচ্চ রক্তচাপ বা জরুরি বিপদসংকেত দেখা দিলে ১ ক্লিকেই আল-আফিয়াহ-র ২৪/৭ পর্দাশীল ডেলিভারি ও NICU সহায়তা।' },
              { Icon: BriefcaseMedical, color: '#0D7C73', bg: '#ECFDF8', title: 'চেকআপ, ডেলিভারি ব্যাগ ও প্রাইভেসি', desc: 'ত্রৈমাসিক চেকআপ রিমাইন্ডার, হসপিটাল ব্যাগ চেকলিস্ট, পাসওয়ার্ডহীন মোবাইল রিকভারি ও শতভাগ ডেটা নিরাপত্তা।' },
            ].map(({ Icon, color, bg, title, desc }) => (
              <div key={title} className="pcl-feat-card">
                <div className="pcl-feat-ico" style={{ background: bg, color }}>
                  <Icon size={22} />
                </div>
                <h3 style={{ fontSize: 18, color: '#0F2942', margin: '0 0 6px' }}>{title}</h3>
                <p style={{ fontSize: 14.5, color: '#475569', margin: 0, lineHeight: 1.65 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. ULTRA-MINIMAL ANIMATED QR DOWNLOAD BANNER */}
      <section className="pcl-section">
        <div className="pcl-wrap">
          <div className="pcl-cta-band">
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 12.5, fontWeight: 700, color: '#5EEAD4', marginBottom: 12 }}>
                <span className="pcl-live-dot" />
                <span>প্রেগন্যান্সি কেয়ার · ফ্রি মোবাইল অ্যাপ</span>
              </div>

              <h2 style={{ fontSize: 'clamp(22px, 2.8vw, 31px)', fontWeight: 700, color: '#FFFFFF', lineHeight: 1.28, margin: '0 0 12px', maxWidth: 520 }}>
                QR স্ক্যান করে বা ১ ক্লিকেই অ্যাপ ডাউনলোড করুন
              </h2>

              <div style={{ fontSize: 13.5, color: 'rgba(255, 255, 255, 0.82)', margin: '0 0 22px', lineHeight: 1.7, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px 8px' }}>
                <span>সিরিয়াল:</span>
                <DialButton phone="০১৮৮৬-৭৭৬৫১২" variant="dark" compact />
                <span>· হোম স্যাম্পল:</span>
                <DialButton phone="০১৮৯৮-৭৯২৩০৫" variant="dark" compact />
                <span>· জরুরি:</span>
                <DialButton phone="০১৮৮৬-৭৭৬৫১৩" variant="danger-dark" compact />
              </div>

              <div className="pcl-cta-actions" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 18 }}>
                <button
                  type="button"
                  className="pcl-btn-primary"
                  style={{ background: '#FFFFFF', color: '#0F2942', boxShadow: '0 12px 26px -10px rgba(0, 0, 0, 0.4)' }}
                  onClick={handleInstallClick}
                >
                  <Download size={17} /> ফোনে অ্যাপ ইনস্টল করুন (ফ্রি)
                </button>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 14 }}>
                  <Link to="/booking" className="pcl-min-link">
                    ডাক্তার সিরিয়াল →
                  </Link>
                  <a href="tel:01886776513" className="pcl-min-link" style={{ color: '#FCA5A5' }}>
                    ২৪/৭ জরুরি কল
                  </a>
                </div>
              </div>
            </div>

            <div className="pcl-qr-pedestal">
              <div className="pcl-qr-scanner-box">
                <img
                  src="/pregnancy-care-qr.png"
                  alt="প্রেগন্যান্সি কেয়ার অ্যাপ QR কোড"
                  width={148}
                  height={148}
                  style={{ width: 148, height: 148, display: 'block', borderRadius: 10 }}
                />
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#FFFFFF' }}>
                ক্যামেরা দিয়ে স্ক্যান করুন
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Step-by-Step App Download, Install & Login Guide Modal */}
      {showInstallHelp && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="অ্যাপ ডাউনলোড, ইনস্টল ও লগইন করার ধাপে ধাপে নিয়ম"
          onClick={() => setShowInstallHelp(false)}
          style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14, overflowY: 'auto' }}
        >
          <div onClick={(e) => e.stopPropagation()} style={{ background: '#FFFFFF', borderRadius: 24, maxWidth: 490, width: '100%', overflow: 'hidden', boxShadow: '0 28px 64px rgba(0,0,0,0.38)', fontFamily: "'Tiro Bangla', 'Hind Siliguri', 'Noto Sans Bengali', sans-serif" }}>
            {/* Modal Header */}
            <div style={{ background: 'linear-gradient(135deg, #0F2942 0%, #0D7C73 100%)', color: '#FFFFFF', padding: '18px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <div>
                <div style={{ fontSize: 17, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                  <Smartphone size={18} color="#5EEAD4" /> অ্যাপ ডাউনলোড, ইনস্টল ও লগইন নিয়ম
                </div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.85)', marginTop: 2 }}>
                  ধাপে ধাপে অনুসরণ করে মাত্র ১ মিনিটে চালু করুন
                </div>
              </div>
              <button type="button" onClick={() => setShowInstallHelp(false)} aria-label="বন্ধ করুন" style={{ border: 'none', background: 'rgba(255,255,255,0.18)', color: '#FFFFFF', width: 32, height: 32, borderRadius: 10, cursor: 'pointer', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                <X size={16} />
              </button>
            </div>

            <div style={{ padding: '16px 20px 20px', maxHeight: '76vh', overflowY: 'auto' }}>
              {/* Facebook/Messenger In-App Browser Notice */}
              {isInAppBrowser && (
                <div style={{ padding: '10px 12px', borderRadius: 12, background: '#FEF3C7', border: '1px solid #FCD34D', color: '#92400E', fontSize: 12.5, fontWeight: 700, marginBottom: 12, lineHeight: 1.5 }}>
                  ⚠️ আপনি Facebook/Messenger ব্রাউজার থেকে ওপেন করেছেন। অ্যাপ ইনস্টল করতে উপরে ডান কোণায় <strong>⋮ (৩ ডট)</strong> মেনুতে ক্লিক করে <strong>“Open in Chrome / Browser”</strong> দিন।
                </div>
              )}

              {/* Android / iPhone Switcher */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, background: '#F1F5F9', padding: 4, borderRadius: 13, marginBottom: 14 }}>
                <button
                  type="button"
                  onClick={() => setInstallOsTab('android')}
                  style={{
                    border: 'none',
                    borderRadius: 10,
                    padding: '8px 10px',
                    fontFamily: 'inherit',
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: installOsTab === 'android' ? '#0D7C73' : 'transparent',
                    color: installOsTab === 'android' ? '#FFFFFF' : '#475569',
                  }}
                >
                  🤖 Android (Chrome)
                </button>
                <button
                  type="button"
                  onClick={() => setInstallOsTab('ios')}
                  style={{
                    border: 'none',
                    borderRadius: 10,
                    padding: '8px 10px',
                    fontFamily: 'inherit',
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: installOsTab === 'ios' ? '#0F2942' : 'transparent',
                    color: installOsTab === 'ios' ? '#FFFFFF' : '#475569',
                  }}
                >
                  🍎 iPhone (Safari)
                </button>
              </div>

              {/* 4 Numbered Steps: Download -> Install -> Open -> Login/Register */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {(installOsTab === 'android'
                  ? [
                      {
                        step: '১',
                        title: '১ ক্লিকে অ্যাপ ফাইল (.apk) ডাউনলোড করুন',
                        desc: 'নিচের বা পেইজের “ফোনে অ্যাপ ইনস্টল করুন (ফ্রি)” বাটনে ট্যাপ করলেই আপনার ফোনে al-afiyah-pregnancy-care.apk ফাইলটি সরাসরি ডাউনলোড হয়ে যাবে।',
                        bg: '#F0FDFA',
                        border: '#CCFBF1',
                      },
                      {
                        step: '২',
                        title: 'ডাউনলোড করা ফাইলটি ইনস্টল করুন',
                        desc: 'ডাউনলোড শেষে ফোনের উপরের নোটিফিকেশন বা Downloads ফোল্ডার থেকে ফাইলটিতে ট্যাপ করে “Install” চাপুন। প্রথমবার চাইলে Settings → “Allow from this source” অন করে দিন।',
                        bg: '#F8FAFC',
                        border: '#E2E8F0',
                      },
                      {
                        step: '৩',
                        title: 'অ্যাপ ওপেন করে সহজ লগইন / রেজিস্ট্রেশন করুন',
                        desc: 'হোম স্ক্রিনে আসা “আল-আফিয়াহ প্রেগন্যান্সি” অ্যাপ আইকনে ক্লিক করুন। ওপেন হলেই মায়ের নাম, মোবাইল নম্বর এবং শেষ মাসিকের প্রথম তারিখ (LMP) দিয়ে “চালু করুন” ট্যাপ করুন—কোনো পাসওয়ার্ড বা ওটিপি লাগবে না!',
                        bg: '#EFF6FF',
                        border: '#DBEAFE',
                      },
                      {
                        step: '৪',
                        title: 'প্রতিদিন সাপ্তাহিক গাইড ও সেবা ব্যবহার করুন',
                        desc: '১ বার লগইন করলেই আপনার তথ্য ফোনে সেভ থাকবে। এরপর থেকে প্রতি সপ্তাহে শিশুর বৃদ্ধি, বেবি কিক কাউন্টার, মাসনুন দুআ এবং ১ ক্লিকেই মহিলা গাইনী ডাক্তারের সিরিয়াল নিতে পারবেন।',
                        bg: '#FFF5F8',
                        border: '#FBCFE8',
                      },
                    ]
                  : [
                      {
                        step: '১',
                        title: 'Safari থেকে হোম স্ক্রিনে ইনস্টল করুন',
                        desc: 'iPhone-এর Safari ব্রাউজারে নিচের মাঝখানে থাকা Share (↑) আইকনে ট্যাপ করুন এবং নিচে স্ক্রল করে “Add to Home Screen” সিলেক্ট করে উপরে ডানে “Add” চাপুন।',
                        bg: '#F0FDFA',
                        border: '#CCFBF1',
                      },
                      {
                        step: '২',
                        title: 'হোম স্ক্রিন থেকে অ্যাপ ওপেন করুন',
                        desc: 'এখন Safari বন্ধ করে আপনার iPhone-এর হোম স্ক্রিনে আসা “আল-আফিয়াহ” অ্যাপ আইকনে ট্যাপ করে ওপেন করুন।',
                        bg: '#F8FAFC',
                        border: '#E2E8F0',
                      },
                      {
                        step: '৩',
                        title: 'সহজ লগইন ও ফ্রি রেজিস্ট্রেশন করুন',
                        desc: 'অ্যাপের “প্রেগন্যান্সি কেয়ার” পেইজে মায়ের নাম, মোবাইল নম্বর ও শেষ মাসিকের প্রথম তারিখ (LMP) দিয়ে “চালু করুন” বাটনে ট্যাপ করুন। কোনো পাসওয়ার্ড লাগবে না!',
                        bg: '#EFF6FF',
                        border: '#DBEAFE',
                      },
                      {
                        step: '৪',
                        title: 'প্রতিদিন সাপ্তাহিক গাইড ও সেবা ব্যবহার করুন',
                        desc: '১ বার লগইন করলেই আপনার সব তথ্য সুরক্ষিত থাকবে এবং সপ্তাহভিত্তিক গাইড, কিক কাউন্টার ও ডাক্তার সিরিয়াল সরাসরি অ্যাপেই পাবেন।',
                        bg: '#FFF5F8',
                        border: '#FBCFE8',
                      },
                    ]
                ).map((item) => (
                  <div
                    key={item.step}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 11,
                      padding: '11px 13px',
                      borderRadius: 14,
                      background: item.bg,
                      border: `1px solid ${item.border}`,
                    }}
                  >
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 9,
                        background: 'linear-gradient(135deg, #0F2942, #0D7C73)',
                        color: '#FFFFFF',
                        fontSize: 13.5,
                        fontWeight: 800,
                        display: 'grid',
                        placeItems: 'center',
                        flexShrink: 0,
                        marginTop: 1,
                      }}
                    >
                      {item.step}
                    </div>
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0F2942', marginBottom: 2 }}>
                        ধাপ {item.step}: {item.title}
                      </div>
                      <div style={{ fontSize: 12.5, color: '#334155', lineHeight: 1.55 }}>
                        {item.desc}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Action Buttons Inside Modal */}
              <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                {installOsTab === 'android' ? (
                  <button
                    type="button"
                    className="pcl-btn-primary"
                    style={{ flex: 1 }}
                    onClick={handleInstallClick}
                  >
                    <Download size={17} /> এখনই অ্যাপ ডাউনলোড করুন (.apk)
                  </button>
                ) : (
                  <button
                    type="button"
                    className="pcl-btn-primary"
                    style={{ flex: 1 }}
                    onClick={() => setShowInstallHelp(false)}
                  >
                    বুঝেছি, ধন্যবাদ
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
