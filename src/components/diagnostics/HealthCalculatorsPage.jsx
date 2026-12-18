// src/components/diagnostics/HealthCalculatorsPage.jsx
// ==================================================
// 🩺 Interactive Bengali Health Calculator Hub (/health-tools)
// ==================================================
// 1. Pregnancy Due Date (EDD) & Week Tracker -> Gynae + Ultrasound CTA
// 2. BMI & Ideal Weight Calculator (ft/in & cm) -> Nutrition/Medicine + Packages CTA
// 3. Diabetes Risk Checker + Blood Sugar / HbA1c Reader -> Diabetes Dept + Lab CTA
// Full Google SEO with WebApplication + FAQPage JSON-LD schema.
// ==================================================

import { useState, useMemo, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Baby,
  Scale,
  Droplets,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  PhoneCall,
  ArrowRight,
  Stethoscope,
  FlaskConical,
  Sparkles,
  Info,
} from 'lucide-react';
import DiagnosticLayout from './DiagnosticLayout';
import { applyPageSEO } from '../../utils/seoMeta';
import { toBengaliDigits } from '../../utils/timeSlots';

const SITE_ORIGIN = 'https://doctors.alafiyahhospital.com';

const BN_MONTHS = [
  'জানুয়ারি',
  'ফেব্রুয়ারি',
  'মার্চ',
  'এপ্রিল',
  'মে',
  'জুন',
  'জুলাই',
  'আগস্ট',
  'সেপ্টেম্বর',
  'অক্টোবর',
  'নভেম্বর',
  'ডিসেম্বর',
];

const BN_WEEKDAYS = [
  'রবিবার',
  'সোমবার',
  'মঙ্গলবার',
  'বুধবার',
  'বৃহস্পতিবার',
  'শুক্রবার',
  'শনিবার',
];

function formatDateBn(dateObj) {
  if (!(dateObj instanceof Date) || Number.isNaN(dateObj.getTime())) return '';
  const day = toBengaliDigits(dateObj.getDate());
  const month = BN_MONTHS[dateObj.getMonth()] || '';
  const year = toBengaliDigits(dateObj.getFullYear());
  const weekday = BN_WEEKDAYS[dateObj.getDay()] || '';
  return `${day} ${month} ${year} (${weekday})`;
}

function getDefaultLmpDateStr() {
  const d = new Date();
  d.setDate(d.getDate() - 98); // ~14 weeks ago as helpful live preview
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const HEALTH_TOOLS_FAQS = [
  {
    q: 'প্রেগন্যান্সি ডিউ ডেট (EDD) কীভাবে হিসাব করা হয়?',
    a: 'শেষ মাসিকের প্রথম দিন (LMP) থেকে সাধারণত ২৮০ দিন (৪০ সপ্তাহ) যোগ করে সম্ভাব্য প্রসবের তারিখ (EDD) নির্ণয় করা হয়। মাসিক চক্র ২৮ দিনের কম বা বেশি হলে সেই অনুযায়ী দিন সমন্বয় করা হয়। তবে সঠিক তারিখ নিশ্চিত করতে প্রথম ট্রাইমেস্টারে আল্ট্রাসনোগ্রাফি (Dating Scan) সবচেয়ে নির্ভরযোগ্য।',
  },
  {
    q: 'স্বাভাবিক BMI (বিএমআই) কত হওয়া উচিত?',
    a: 'প্রাপ্তবয়স্কদের জন্য ১৮.৫ থেকে ২৪.৯ এর মধ্যে BMI হলে তা স্বাভাবিক ওজন হিসেবে ধরা হয়। ২৫ থেকে ২৯.৯ হলে অতিরিক্ত ওজন এবং ৩০ বা তার বেশি হলে স্থূলতা (Obesity) হিসেবে বিবেচিত হয়।',
  },
  {
    q: 'খালি পেটে ব্লাড সুগার ও HbA1c কত হলে ডায়াবেটিস ধরা হয়?',
    a: 'খালি পেটে রক্তের সুগার (FBS) ৫.৬ mmol/L এর নিচে থাকলে স্বাভাবিক, ৫.৬ থেকে ৬.৯ mmol/L হলে প্রি-ডায়াবেটিস এবং ৭.০ mmol/L বা বেশি হলে ডায়াবেটিস হতে পারে। HbA1c ৫.৭% এর নিচে স্বাভাবিক এবং ৬.৫% বা বেশি হলে ডায়াবেটিস নির্দেশ করে।',
  },
  {
    q: 'আল-আফিয়াহ হসপিটালে কি সম্পূর্ণ পর্দার সাথে গাইনী ও আল্ট্রাসনোগ্রাফি করা হয়?',
    a: 'হ্যাঁ, চট্টগ্রাম বাকলিয়ায় আল-আফিয়াহ হসপিটালে অভিজ্ঞ মহিলা গাইনী ও প্রসূতি বিশেষজ্ঞ এবং মহিলা সনোলজিস্টের মাধ্যমে সম্পূর্ণ পর্দার সাথে গর্ভকালীন চেকআপ, আল্ট্রাসনোগ্রাফি ও ডেলিভারি সেবা প্রদান করা হয়।',
  },
];

export default function HealthCalculatorsPage() {
  const location = useLocation();
  const [activeTool, setActiveTool] = useState(() => {
    const hash = (location.hash || '').replace('#', '').toLowerCase();
    return ['pregnancy', 'bmi', 'diabetes'].includes(hash) ? hash : 'pregnancy';
  });

  // 1. Pregnancy EDD State
  const [lmpDate, setLmpDate] = useState(getDefaultLmpDateStr);
  const [cycleLength, setCycleLength] = useState(28);

  // 2. BMI State
  const [heightUnit, setHeightUnit] = useState('ft'); // 'ft' | 'cm'
  const [feet, setFeet] = useState(5);
  const [inches, setInches] = useState(5);
  const [heightCm, setHeightCm] = useState(165);
  const [weightKg, setWeightKg] = useState(66);

  // 3. Diabetes Risk + Sugar Reader State
  const [ageGroup, setAgeGroup] = useState('35_44');
  const [bellyRisk, setBellyRisk] = useState('moderate');
  const [familyHistory, setFamilyHistory] = useState('none');
  const [dailyWalk, setDailyWalk] = useState('yes');
  const [hasHighBp, setHasHighBp] = useState('no');
  const [hasSymptoms, setHasSymptoms] = useState('no');
  const [fbsMmol, setFbsMmol] = useState('');
  const [hba1cVal, setHba1cVal] = useState('');

  // SEO Meta + Structured Data
  useEffect(() => {
    applyPageSEO({
      title:
        'বাংলা হেলথ ক্যালকুলেটর — প্রেগন্যান্সি ডিউ ডেট (EDD), BMI ও ডায়াবেটিস চেকার | আল-আফিয়াহ হসপিটাল',
      description:
        'ফ্রি বাংলা স্বাস্থ্য ক্যালকুলেটর: গর্ভাবস্থার সম্ভাব্য তারিখ (Pregnancy EDD), BMI ও আদর্শ ওজন এবং ডায়াবেটিস/HbA1c ঝুঁকি যাচাই করুন। আল-আফিয়াহ হসপিটাল, বাকলিয়া, চট্টগ্রাম।',
      path: '/health-tools',
      keywords:
        'pregnancy due date calculator bangla, edd calculator bangladesh, bmi calculator bangla, diabetes risk checker bangla, hba1c chart bangla, আল-আফিয়াহ হসপিটাল চট্টগ্রাম',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebApplication',
            name: 'বাংলা হেলথ ক্যালকুলেটর হাব — প্রেগন্যান্সি EDD, BMI ও ডায়াবেটিস চেকার',
            url: `${SITE_ORIGIN}/health-tools`,
            applicationCategory: 'HealthApplication',
            operatingSystem: 'All',
            inLanguage: 'bn-BD',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'BDT' },
            provider: {
              '@type': 'Hospital',
              name: 'আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার লিঃ',
              url: SITE_ORIGIN,
            },
          },
          {
            '@type': 'FAQPage',
            mainEntity: HEALTH_TOOLS_FAQS.map((item) => ({
              '@type': 'Question',
              name: item.q,
              acceptedAnswer: { '@type': 'Answer', text: item.a },
            })),
          },
        ],
      },
    });
  }, []);

  // ==================================================
  // Calculations
  // ==================================================
  const pregnancyResult = useMemo(() => {
    if (!lmpDate) return null;
    const parts = lmpDate.split('-').map(Number);
    if (parts.length !== 3) return null;
    const lmp = new Date(parts[0], parts[1] - 1, parts[2]);
    if (Number.isNaN(lmp.getTime())) return null;

    const cycleOffset = (Number(cycleLength) || 28) - 28;
    const edd = new Date(lmp);
    edd.setDate(edd.getDate() + 280 + cycleOffset);

    const today = new Date();
    const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const diffDays = Math.floor((todayMidnight - lmp) / (1000 * 60 * 60 * 24));
    const totalGestDays = Math.max(0, diffDays - cycleOffset);
    const weeks = Math.floor(totalGestDays / 7);
    const days = totalGestDays % 7;
    const daysLeft = Math.max(0, Math.ceil((edd - todayMidnight) / (1000 * 60 * 60 * 24)));
    const progressPct = Math.max(0, Math.min(100, Math.round((totalGestDays / 280) * 100)));

    let trimester = '১ম ট্রাইমেস্টার (সপ্তাহ ১–১২)';
    let advice =
      'এই সময়ে অভিজ্ঞ মহিলা গাইনী চিকিৎসকের পরামর্শে ফলিক এসিড গ্রহণ, প্রাথমিক রক্তের পরীক্ষা এবং প্রথম আল্ট্রাসনোগ্রাফি (Dating Scan) করানো অত্যন্ত গুরুত্বপূর্ণ।';
    let recommendedTest = 'Dating Ultrasound (USG), CBC, Blood Group, TSH ও Urine R/E';

    if (weeks >= 13 && weeks <= 27) {
      trimester = '২য় ট্রাইমেস্টার (সপ্তাহ ১৩–২৭)';
      advice =
        '১৮ থেকে ২২ সপ্তাহের মধ্যে অ্যানোমালি স্ক্যান (Anomaly Scan) এবং ২৪–২৮ সপ্তাহে গর্ভকালীন ডায়াবেটিস (OGTT) ও হিমোগ্লোবিন পরীক্ষা করানো জরুরি।';
      recommendedTest = 'Anomaly Scan USG, OGTT (ডায়াবেটিস স্ক্রিনিং) ও Hemoglobin';
    } else if (weeks >= 28) {
      trimester = '৩য় ট্রাইমেস্টার (সপ্তাহ ২৮–৪০)';
      advice =
        'শিশুর বৃদ্ধি ও অবস্থান জানতে গ্রোথ স্ক্যান (Growth Scan), নিয়মিত রক্তচাপ পরীক্ষা এবং নিরাপদ নরমাল বা সিজারিয়ান ডেলিভারির পরিকল্পনা করে রাখুন।';
      recommendedTest = 'Pregnancy Profile / Growth Scan USG ও নিয়মিত ANC চেকআপ';
    }

    return {
      eddFormatted: formatDateBn(edd),
      weeks,
      days,
      daysLeft,
      progressPct,
      trimester,
      advice,
      recommendedTest,
      isPastDue: diffDays > 294,
    };
  }, [lmpDate, cycleLength]);

  const bmiResult = useMemo(() => {
    const meters =
      heightUnit === 'ft'
        ? ((Number(feet) || 0) * 12 + (Number(inches) || 0)) * 0.0254
        : (Number(heightCm) || 0) / 100;
    const weight = Number(weightKg) || 0;
    if (meters < 0.8 || meters > 2.5 || weight < 15 || weight > 250) return null;

    const bmi = weight / (meters * meters);
    const minIdeal = Math.round(18.5 * meters * meters);
    const maxIdeal = Math.round(24.9 * meters * meters);

    let category = 'স্বাভাবিক ওজন';
    let color = '#15803d';
    let bg = '#ecfdf5';
    let border = '#86efac';
    let note =
      'অভিনন্দন! আপনার ওজন উচ্চতা অনুযায়ী স্বাভাবিক সীমার মধ্যে আছে। সুষম খাবার ও নিয়মিত হাঁটাচলা বজায় রাখুন।';
    let markerPct;

    if (bmi < 18.5) {
      category = 'কম ওজন (Underweight)';
      color = '#1d4ed8';
      bg = '#eff6ff';
      border = '#93c5fd';
      const gainNeeded = (minIdeal - weight).toFixed(1);
      note = `আপনার ওজন আদর্শ সীমার চেয়ে কিছুটা কম। প্রায় ${toBengaliDigits(gainNeeded)} কেজি স্বাস্থ্যকর ওজন বাড়াতে পুষ্টিবিদের পরামর্শ নিতে পারেন।`;
      markerPct = Math.max(6, Math.min(23, ((bmi - 12) / 6.5) * 24));
    } else if (bmi < 25) {
      markerPct = 25 + ((bmi - 18.5) / 6.5) * 25;
    } else if (bmi < 30) {
      category = 'অতিরিক্ত ওজন (Overweight)';
      color = '#b45309';
      bg = '#fffbeb';
      border = '#fcd34d';
      const loseNeeded = (weight - maxIdeal).toFixed(1);
      note = `আপনার ওজন স্বাভাবিকের চেয়ে কিছুটা বেশি। প্রায় ${toBengaliDigits(loseNeeded)} কেজি ওজন কমালে ডায়াবেটিস ও হৃদরোগের ঝুঁকি অনেক কমে যাবে।`;
      markerPct = 50 + ((bmi - 25) / 5) * 25;
    } else {
      category = 'স্থূলতা (Obesity)';
      color = '#b91c1c';
      bg = '#fef2f2';
      border = '#fca5a5';
      const loseNeeded = (weight - maxIdeal).toFixed(1);
      note = `স্থূলতা উচ্চ রক্তচাপ, ডায়াবেটিস ও ফ্যাটি লিভারের ঝুঁকি বাড়ায়। প্রায় ${toBengaliDigits(loseNeeded)} কেজি কমাতে মেডিসিন ও পুষ্টি বিশেষজ্ঞের পরামর্শ এবং লিপিড প্রোফাইল পরীক্ষা করান।`;
      markerPct = Math.min(96, 75 + ((bmi - 30) / 10) * 22);
    }

    return {
      bmiText: toBengaliDigits(bmi.toFixed(1)),
      category,
      color,
      bg,
      border,
      note,
      minIdeal: toBengaliDigits(minIdeal),
      maxIdeal: toBengaliDigits(maxIdeal),
      markerPct,
    };
  }, [heightUnit, feet, inches, heightCm, weightKg]);

  const diabetesResult = useMemo(() => {
    let score = 0;
    if (ageGroup === '35_44') score += 2;
    else if (ageGroup === '45_54') score += 3;
    else if (ageGroup === '55_plus') score += 4;

    if (bellyRisk === 'moderate') score += 2;
    else if (bellyRisk === 'high') score += 4;

    if (familyHistory === 'extended') score += 2;
    else if (familyHistory === 'parents') score += 5;

    if (dailyWalk === 'no') score += 2;
    if (hasHighBp === 'yes') score += 2;
    if (hasSymptoms === 'yes') score += 4;

    let level = 'কম ঝুঁকি';
    let color = '#15803d';
    let bg = '#ecfdf5';
    let border = '#86efac';
    let summary =
      'বর্তমানে আপনার ডায়াবেটিসের ঝুঁকি কম। সুস্থ থাকতে প্রতিদিন ৩০ মিনিট হাঁটুন এবং বছরে একবার রুটিন সুগার চেকআপ করুন।';

    if (score >= 7 && score <= 11) {
      level = 'মাঝারি ঝুঁকি (সতর্কতা প্রয়োজন)';
      color = '#b45309';
      bg = '#fffbeb';
      border = '#fcd34d';
      summary =
        'আপনার মাঝারি মাত্রার ডায়াবেটিস ঝুঁকি রয়েছে। শিগগিরই খালি পেটে ব্লাড সুগার (FBS) ও HbA1c পরীক্ষা করে নিশ্চিত হওয়া ভালো।';
    } else if (score >= 12) {
      level = 'উচ্চ ঝুঁকি (দ্রুত পরীক্ষা জরুরি)';
      color = '#b91c1c';
      bg = '#fef2f2';
      border = '#fca5a5';
      summary =
        'আপনার ডায়াবেটিসের ঝুঁকি তুলনামূলক বেশি। দেরি না করে FBS, খাওয়ার ২ ঘণ্টা পর সুগার ও HbA1c পরীক্ষা করিয়ে ডায়াবেটিস বিশেষজ্ঞ দেখান।';
    }

    // Sugar / HbA1c report interpreter
    let fbsStatus = null;
    const fbsNum = parseFloat(fbsMmol);
    if (!Number.isNaN(fbsNum) && fbsNum > 0) {
      const mgdl = Math.round(fbsNum * 18);
      if (fbsNum < 3.9) {
        fbsStatus = {
          label: `লো সুগার / হাইপোগ্লাইসেমিয়া (${toBengaliDigits(mgdl)} mg/dL)`,
          color: '#1d4ed8',
          bg: '#eff6ff',
        };
      } else if (fbsNum < 5.6) {
        fbsStatus = {
          label: `স্বাভাবিক (${toBengaliDigits(mgdl)} mg/dL)`,
          color: '#15803d',
          bg: '#ecfdf5',
        };
      } else if (fbsNum <= 6.9) {
        fbsStatus = {
          label: `প্রি-ডায়াবেটিস / বর্ডারলাইন (${toBengaliDigits(mgdl)} mg/dL)`,
          color: '#b45309',
          bg: '#fffbeb',
        };
      } else {
        fbsStatus = {
          label: `উচ্চ সুগার / ডায়াবেটিস রেঞ্জ (${toBengaliDigits(mgdl)} mg/dL)`,
          color: '#b91c1c',
          bg: '#fef2f2',
        };
      }
    }

    let hba1cStatus = null;
    const hbaNum = parseFloat(hba1cVal);
    if (!Number.isNaN(hbaNum) && hbaNum > 0) {
      if (hbaNum < 5.7) {
        hba1cStatus = {
          label: 'স্বাভাবিক (গত ৩ মাসের গড় সুগার নিয়ন্ত্রণে)',
          color: '#15803d',
          bg: '#ecfdf5',
        };
      } else if (hbaNum < 6.5) {
        hba1cStatus = {
          label: 'প্রি-ডায়াবেটিস (খাদ্যাভ্যাস ও ব্যায়াম জরুরি)',
          color: '#b45309',
          bg: '#fffbeb',
        };
      } else {
        hba1cStatus = {
          label: 'ডায়াবেটিস রেঞ্জ (ডায়াবেটিস বিশেষজ্ঞের পরামর্শ নিন)',
          color: '#b91c1c',
          bg: '#fef2f2',
        };
      }
    }

    return {
      score,
      maxScore: 21,
      level,
      color,
      bg,
      border,
      summary,
      fbsStatus,
      hba1cStatus,
    };
  }, [ageGroup, bellyRisk, familyHistory, dailyWalk, hasHighBp, hasSymptoms, fbsMmol, hba1cVal]);

  const tabs = [
    {
      id: 'pregnancy',
      label: 'প্রেগন্যান্সি EDD ক্যালকুলেটর',
      shortLabel: 'প্রেগন্যান্সি EDD',
      icon: Baby,
      accent: '#a21c66',
    },
    {
      id: 'bmi',
      label: 'BMI ও আদর্শ ওজন',
      shortLabel: 'BMI ও ওজন',
      icon: Scale,
      accent: '#12366A',
    },
    {
      id: 'diabetes',
      label: 'ডায়াবেটিস ও HbA1c চেকার',
      shortLabel: 'ডায়াবেটিস চেকার',
      icon: Droplets,
      accent: '#0e8585',
    },
  ];

  const inputStyle = {
    width: '100%',
    padding: '11px 14px',
    borderRadius: 11,
    border: '1.5px solid #cbd5e1',
    background: '#ffffff',
    fontSize: 15,
    fontWeight: 600,
    color: '#0f172a',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
    outline: 'none',
  };

  const labelStyle = {
    display: 'block',
    fontSize: 13.5,
    fontWeight: 700,
    color: '#12366A',
    marginBottom: 6,
  };

  return (
    <DiagnosticLayout>
      {/* Hero Banner */}
      <section className="af-hero">
        <div className="af-wrap">
          <nav className="af-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">হোম</Link>
            <span>›</span>
            <span>হেলথ ক্যালকুলেটর হাব</span>
          </nav>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '4px 12px',
              borderRadius: 999,
              background: 'rgba(255,255,255,0.16)',
              border: '1px solid rgba(255,255,255,0.28)',
              fontSize: 12.5,
              fontWeight: 700,
              color: '#fef08a',
              marginBottom: 10,
            }}
          >
            <Sparkles size={14} /> ফ্রি বাংলা স্মার্ট স্বাস্থ্য টুলস
          </div>

          <h1 style={{ margin: '0 0 10px', fontSize: 'clamp(24px, 4.4vw, 36px)', lineHeight: 1.24 }}>
            ইন্টারেক্টিভ বাংলা হেলথ ক্যালকুলেটর হাব
          </h1>
          <p style={{ margin: 0, maxWidth: 680, opacity: 0.94, fontSize: 15.5, lineHeight: 1.55 }}>
            ঘরে বসেই ১ মিনিটে হিসাব করুন <strong>প্রেগন্যান্সি সম্ভাব্য তারিখ (EDD)</strong>,{' '}
            <strong>BMI ও আদর্শ ওজন</strong> এবং <strong>ডায়াবেটিস ও HbA1c ঝুঁকি</strong> — সাথে
            সরাসরি আল-আফিয়াহ হসপিটালের বিশেষজ্ঞ পরামর্শ ও ল্যাব গাইড।
          </p>
        </div>
      </section>

      {/* Main Tool Container */}
      <div className="af-wrap af-section-stack">
        {/* Tool Switcher Tabs */}
        <div
          role="tablist"
          aria-label="স্বাস্থ্য ক্যালকুলেটর নির্বাচন"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 10,
            marginBottom: 22,
          }}
        >
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = activeTool === t.id;
            return (
              <button
                key={t.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTool(t.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 9,
                  padding: '13px 16px',
                  borderRadius: 14,
                  border: active ? `2px solid ${t.accent}` : '1.5px solid #d6e6ee',
                  background: active ? t.accent : '#ffffff',
                  color: active ? '#ffffff' : '#12366A',
                  fontSize: 14.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  boxShadow: active
                    ? '0 10px 24px -10px rgba(18, 54, 106, 0.35)'
                    : '0 2px 8px rgba(15, 23, 42, 0.04)',
                  transition: 'all 0.16s ease',
                }}
              >
                <Icon size={18} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* ==================================================
            TOOL 1: PREGNANCY DUE DATE (EDD) & WEEK TRACKER
            ================================================== */}
        {activeTool === 'pregnancy' && (
          <div className="hc-grid">
            {/* Input Card */}
            <div className="hc-card">
              <div className="hc-card-head" style={{ borderLeftColor: '#a21c66' }}>
                <Baby size={20} color="#a21c66" />
                <div>
                  <h2 className="hc-card-title">প্রেগন্যান্সি ডিউ ডেট (EDD) ক্যালকুলেটর</h2>
                  <p className="hc-card-sub">
                    শেষ মাসিকের প্রথম দিন (LMP) নির্বাচন করলে সম্ভাব্য ডেলিভারির তারিখ ও সপ্তাহ জানতে পারবেন
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 18 }}>
                <div>
                  <label htmlFor="hc-lmp-date" style={labelStyle}>
                    শেষ মাসিকের প্রথম দিন (LMP):
                  </label>
                  <input
                    id="hc-lmp-date"
                    type="date"
                    value={lmpDate}
                    onChange={(e) => setLmpDate(e.target.value)}
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label htmlFor="hc-cycle-len" style={labelStyle}>
                    সাধারণ মাসিক চক্রের দৈর্ঘ্য: <strong>{toBengaliDigits(cycleLength)} দিন</strong>
                  </label>
                  <input
                    id="hc-cycle-len"
                    type="range"
                    min="21"
                    max="35"
                    value={cycleLength}
                    onChange={(e) => setCycleLength(Number(e.target.value))}
                    style={{ width: '100%', accentColor: '#a21c66', cursor: 'pointer' }}
                  />
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: 12,
                      color: '#64748b',
                      marginTop: 2,
                    }}
                  >
                    <span>২১ দিন</span>
                    <span>২৮ দিন (সাধারণ)</span>
                    <span>৩৫ দিন</span>
                  </div>
                </div>

                {/* Porda Assurance Note */}
                <div
                  style={{
                    background: '#fdf2f8',
                    border: '1px solid #fbcfe8',
                    borderRadius: 12,
                    padding: '12px 14px',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 10,
                    fontSize: 13,
                    color: '#831843',
                    lineHeight: 1.5,
                  }}
                >
                  <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <strong>সম্পূর্ণ পর্দার সাথে মা ও নারী স্বাস্থ্যসেবা:</strong> আল-আফিয়াহ হসপিটালে
                    অভিজ্ঞ মহিলা গাইনী বিশেষজ্ঞ ও মহিলা সনোলজিস্টের তত্ত্বাবধানে গর্ভকালীন চেকআপ,
                    আল্ট্রাসনোগ্রাফি এবং নিরাপদ নরমাল ও সিজারিয়ান ডেলিভারি করা হয়।
                  </div>
                </div>
              </div>
            </div>

            {/* Result Card */}
            <div className="hc-card">
              {pregnancyResult ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
                  <div
                    style={{
                      background: 'linear-gradient(135deg, #831843 0%, #a21c66 100%)',
                      color: '#ffffff',
                      borderRadius: 14,
                      padding: '18px 20px',
                    }}
                  >
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: 12.5,
                        fontWeight: 700,
                        color: '#fbcfe8',
                      }}
                    >
                      <Calendar size={14} /> সম্ভাব্য প্রসবের তারিখ (Estimated Due Date)
                    </div>
                    <div style={{ fontSize: 'clamp(21px, 3.6vw, 27px)', fontWeight: 800, marginTop: 6 }}>
                      {pregnancyResult.eddFormatted}
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 10,
                        marginTop: 12,
                        fontSize: 13.5,
                        fontWeight: 700,
                      }}
                    >
                      <span
                        style={{
                          background: 'rgba(255,255,255,0.18)',
                          padding: '4px 12px',
                          borderRadius: 999,
                        }}
                      >
                        বর্তমান সময়: {toBengaliDigits(pregnancyResult.weeks)} সপ্তাহ{' '}
                        {toBengaliDigits(pregnancyResult.days)} দিন
                      </span>
                      <span
                        style={{
                          background: 'rgba(255,255,255,0.18)',
                          padding: '4px 12px',
                          borderRadius: 999,
                        }}
                      >
                        {pregnancyResult.daysLeft > 0
                          ? `আরও ${toBengaliDigits(pregnancyResult.daysLeft)} দিন বাকি`
                          : 'সম্ভাব্য তারিখ পূর্ণ হয়েছে'}
                      </span>
                    </div>
                  </div>

                  {/* 40-Week Visual Progress */}
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: 13,
                        fontWeight: 700,
                        color: '#12366A',
                        marginBottom: 6,
                      }}
                    >
                      <span>{pregnancyResult.trimester}</span>
                      <span>{toBengaliDigits(pregnancyResult.progressPct)}% সম্পন্ন</span>
                    </div>
                    <div
                      style={{
                        height: 11,
                        borderRadius: 999,
                        background: '#fce7f3',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: `${pregnancyResult.progressPct}%`,
                          height: '100%',
                          background: 'linear-gradient(90deg, #db2777, #a21c66)',
                          borderRadius: 999,
                          transition: 'width 0.3s ease',
                        }}
                      />
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: 11.5,
                        color: '#64748b',
                        marginTop: 4,
                      }}
                    >
                      <span>১ম ট্রাইমেস্টার</span>
                      <span>২য় ট্রাইমেস্টার</span>
                      <span>৩য় ট্রাইমেস্টার (৪০ সপ্তাহ)</span>
                    </div>
                  </div>

                  {/* Trimester Guidance */}
                  <div
                    style={{
                      background: '#f5fafa',
                      border: '1px solid #d6e6ee',
                      borderLeft: '4px solid #16A6A6',
                      borderRadius: 10,
                      padding: '12px 14px',
                      fontSize: 13.5,
                      lineHeight: 1.55,
                      color: '#1e293b',
                    }}
                  >
                    <div style={{ fontWeight: 800, color: '#12366A', marginBottom: 4 }}>
                      এই সময়ের প্রয়োজনীয় পরামর্শ:
                    </div>
                    <div>{pregnancyResult.advice}</div>
                    <div style={{ marginTop: 7, fontSize: 12.5, color: '#0f766e', fontWeight: 700 }}>
                      প্রস্তাবিত পরীক্ষা: {pregnancyResult.recommendedTest}
                    </div>
                  </div>

                  {/* Direct Hospital CTAs */}
                  <div className="hc-cta-row">
                    <Link to="/department/gynecology" className="hc-btn-primary" style={{ background: '#a21c66' }}>
                      <Stethoscope size={16} /> মহিলা গাইনী ডাক্তার দেখুন <ArrowRight size={15} />
                    </Link>
                    <Link to="/diagnostics/ultrasonography" className="hc-btn-outline">
                      <FlaskConical size={15} /> আল্ট্রাসনোগ্রাফি সেবা
                    </Link>
                    <a href="tel:01886776512" className="hc-btn-teal">
                      <PhoneCall size={15} /> ০১৮৮৬-৭৭৬৫১২
                    </a>
                  </div>
                </div>
              ) : (
                <div style={{ padding: 30, textAlign: 'center', color: '#64748b' }}>
                  সঠিক তারিখ নির্বাচন করুন।
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================================================
            TOOL 2: BMI & IDEAL WEIGHT CALCULATOR
            ================================================== */}
        {activeTool === 'bmi' && (
          <div className="hc-grid">
            <div className="hc-card">
              <div className="hc-card-head" style={{ borderLeftColor: '#12366A' }}>
                <Scale size={20} color="#12366A" />
                <div>
                  <h2 className="hc-card-title">BMI ও আদর্শ ওজন ক্যালকুলেটর</h2>
                  <p className="hc-card-sub">
                    আপনার উচ্চতা ও ওজন দিয়ে আদর্শ শারীরিক ওজন ও স্বাস্থ্য ঝুঁকি যাচাই করুন
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 15, marginTop: 18 }}>
                {/* Unit Switch */}
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    onClick={() => setHeightUnit('ft')}
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      borderRadius: 10,
                      border: heightUnit === 'ft' ? '1.5px solid #12366A' : '1px solid #cbd5e1',
                      background: heightUnit === 'ft' ? '#12366A' : '#f8fafc',
                      color: heightUnit === 'ft' ? '#ffffff' : '#334155',
                      fontSize: 13.5,
                      fontWeight: 700,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    ফুট ও ইঞ্চি (ft / in)
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeightUnit('cm')}
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      borderRadius: 10,
                      border: heightUnit === 'cm' ? '1.5px solid #12366A' : '1px solid #cbd5e1',
                      background: heightUnit === 'cm' ? '#12366A' : '#f8fafc',
                      color: heightUnit === 'cm' ? '#ffffff' : '#334155',
                      fontSize: 13.5,
                      fontWeight: 700,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    সেন্টিমিটার (cm)
                  </button>
                </div>

                {heightUnit === 'ft' ? (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div>
                      <label htmlFor="hc-feet" style={labelStyle}>
                        উচ্চতা (ফুট):
                      </label>
                      <select
                        id="hc-feet"
                        value={feet}
                        onChange={(e) => setFeet(Number(e.target.value))}
                        style={inputStyle}
                      >
                        {[3, 4, 5, 6, 7].map((f) => (
                          <option key={f} value={f}>
                            {toBengaliDigits(f)} ফুট
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="hc-inches" style={labelStyle}>
                        ইঞ্চি:
                      </label>
                      <select
                        id="hc-inches"
                        value={inches}
                        onChange={(e) => setInches(Number(e.target.value))}
                        style={inputStyle}
                      >
                        {Array.from({ length: 12 }, (_, i) => (
                          <option key={i} value={i}>
                            {toBengaliDigits(i)} ইঞ্চি
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ) : (
                  <div>
                    <label htmlFor="hc-cm" style={labelStyle}>
                      উচ্চতা (সেন্টিমিটার):
                    </label>
                    <input
                      id="hc-cm"
                      type="number"
                      min="100"
                      max="230"
                      value={heightCm}
                      onChange={(e) => setHeightCm(e.target.value)}
                      style={inputStyle}
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="hc-weight" style={labelStyle}>
                    আপনার বর্তমান ওজন (কেজি):
                  </label>
                  <input
                    id="hc-weight"
                    type="number"
                    min="20"
                    max="220"
                    step="0.5"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    style={inputStyle}
                  />
                </div>
              </div>
            </div>

            <div className="hc-card">
              {bmiResult ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div
                    style={{
                      background: bmiResult.bg,
                      border: `1.5px solid ${bmiResult.border}`,
                      borderRadius: 14,
                      padding: '18px 20px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: 12,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#475569' }}>
                        আপনার BMI স্কোর
                      </div>
                      <div style={{ fontSize: 36, fontWeight: 900, color: bmiResult.color, lineHeight: 1.15 }}>
                        {bmiResult.bmiText}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '5px 14px',
                          borderRadius: 999,
                          background: bmiResult.color,
                          color: '#ffffff',
                          fontSize: 13.5,
                          fontWeight: 700,
                        }}
                      >
                        {bmiResult.category}
                      </span>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#12366A', marginTop: 8 }}>
                        আদর্শ ওজন: {bmiResult.minIdeal} – {bmiResult.maxIdeal} কেজি
                      </div>
                    </div>
                  </div>

                  {/* Visual BMI Scale Meter */}
                  <div>
                    <div style={{ position: 'relative', paddingTop: 14 }}>
                      <div
                        style={{
                          position: 'absolute',
                          left: `${bmiResult.markerPct}%`,
                          top: 0,
                          transform: 'translateX(-50%)',
                          width: 0,
                          height: 0,
                          borderLeft: '7px solid transparent',
                          borderRight: '7px solid transparent',
                          borderTop: `10px solid ${bmiResult.color}`,
                        }}
                      />
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr 1fr 1fr',
                          height: 12,
                          borderRadius: 999,
                          overflow: 'hidden',
                        }}
                      >
                        <div style={{ background: '#3b82f6' }} />
                        <div style={{ background: '#22c55e' }} />
                        <div style={{ background: '#f59e0b' }} />
                        <div style={{ background: '#ef4444' }} />
                      </div>
                    </div>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr 1fr 1fr',
                        fontSize: 11.5,
                        color: '#475569',
                        textAlign: 'center',
                        marginTop: 5,
                        fontWeight: 600,
                      }}
                    >
                      <span>&lt;১৮.৫ কম</span>
                      <span>১৮.৫–২৪.৯ স্বাভাবিক</span>
                      <span>২৫–২৯.৯ বেশি</span>
                      <span>৩০+ স্থূলতা</span>
                    </div>
                  </div>

                  <div
                    style={{
                      background: '#f5fafa',
                      border: '1px solid #d6e6ee',
                      borderLeft: '4px solid #12366A',
                      borderRadius: 10,
                      padding: '12px 14px',
                      fontSize: 13.5,
                      lineHeight: 1.55,
                      color: '#1e293b',
                    }}
                  >
                    {bmiResult.note}
                  </div>

                  <div className="hc-cta-row">
                    <Link to="/all-doctors" className="hc-btn-primary">
                      <Stethoscope size={16} /> পুষ্টি ও মেডিসিন বিশেষজ্ঞ <ArrowRight size={15} />
                    </Link>
                    <Link to="/packages" className="hc-btn-outline">
                      <FlaskConical size={15} /> হেলথ চেকআপ প্যাকেজ
                    </Link>
                    <a href="tel:01886776512" className="hc-btn-teal">
                      <PhoneCall size={15} /> ০১৮৮৬-৭৭৬৫১২
                    </a>
                  </div>
                </div>
              ) : (
                <div style={{ padding: 30, textAlign: 'center', color: '#64748b' }}>
                  সঠিক উচ্চতা ও ওজন দিন।
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================================================
            TOOL 3: DIABETES RISK & HbA1c / SUGAR CHECKER
            ================================================== */}
        {activeTool === 'diabetes' && (
          <div className="hc-grid">
            {/* Risk Quiz */}
            <div className="hc-card">
              <div className="hc-card-head" style={{ borderLeftColor: '#0e8585' }}>
                <Droplets size={20} color="#0e8585" />
                <div>
                  <h2 className="hc-card-title">ডায়াবেটিস ঝুঁকি ও সুগার চেকার</h2>
                  <p className="hc-card-sub">
                    নিচের প্রশ্নগুলোর উত্তর দিন অথবা আপনার সুগার/HbA1c রিপোর্টের মান যাচাই করুন
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 13, marginTop: 16 }}>
                <div>
                  <label htmlFor="hc-age" style={labelStyle}>১. আপনার বয়স:</label>
                  <select
                    id="hc-age"
                    value={ageGroup}
                    onChange={(e) => setAgeGroup(e.target.value)}
                    style={inputStyle}
                  >
                    <option value="under_35">৩৫ বছরের কম</option>
                    <option value="35_44">৩৫ – ৪৪ বছর</option>
                    <option value="45_54">৪৫ – ৫৪ বছর</option>
                    <option value="55_plus">৫৫ বছর বা তার বেশি</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="hc-belly" style={labelStyle}>২. শরীরের ওজন ও পেটের মেদ:</label>
                  <select
                    id="hc-belly"
                    value={bellyRisk}
                    onChange={(e) => setBellyRisk(e.target.value)}
                    style={inputStyle}
                  >
                    <option value="normal">স্বাভাবিক ওজন</option>
                    <option value="moderate">ওজন কিছুটা বেশি / সামান্য পেটের মেদ</option>
                    <option value="high">অতিরিক্ত ওজন / বেশি পেটের মেদ</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="hc-fam" style={labelStyle}>৩. পরিবারে কারও ডায়াবেটিস আছে কি?</label>
                  <select
                    id="hc-fam"
                    value={familyHistory}
                    onChange={(e) => setFamilyHistory(e.target.value)}
                    style={inputStyle}
                  >
                    <option value="none">না, কারও নেই</option>
                    <option value="extended">দাদা-দাদি / নানা-নানি বা চাচা-মামার আছে</option>
                    <option value="parents">হ্যাঁ, বাবা-মা বা ভাই-বোনের আছে</option>
                  </select>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
                  <div>
                    <label htmlFor="hc-walk" style={labelStyle}>৪. দিনে ৩০ মি. হাঁটা?</label>
                    <select
                      id="hc-walk"
                      value={dailyWalk}
                      onChange={(e) => setDailyWalk(e.target.value)}
                      style={inputStyle}
                    >
                      <option value="yes">হ্যাঁ, নিয়মিত</option>
                      <option value="no">না, কম হয়</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="hc-bp" style={labelStyle}>৫. উচ্চ রক্তচাপ আছে?</label>
                    <select
                      id="hc-bp"
                      value={hasHighBp}
                      onChange={(e) => setHasHighBp(e.target.value)}
                      style={inputStyle}
                    >
                      <option value="no">না</option>
                      <option value="yes">হ্যাঁ</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="hc-sym" style={labelStyle}>
                    ৬. ঘন ঘন পিপাসা, প্রস্রাব বা অকারণে দুর্বলতা লাগে কি?
                  </label>
                  <select
                    id="hc-sym"
                    value={hasSymptoms}
                    onChange={(e) => setHasSymptoms(e.target.value)}
                    style={inputStyle}
                  >
                    <option value="no">না, এমন লক্ষণ নেই</option>
                    <option value="yes">হ্যাঁ, মাঝে মাঝে বা নিয়মিত হয়</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Diabetes Result + Report Reader */}
            <div className="hc-card" style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
              <div
                style={{
                  background: diabetesResult.bg,
                  border: `1.5px solid ${diabetesResult.border}`,
                  borderRadius: 14,
                  padding: '16px 18px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontWeight: 800, fontSize: 16.5, color: diabetesResult.color }}>
                    {diabetesResult.score >= 7 ? (
                      <AlertTriangle size={19} />
                    ) : (
                      <CheckCircle2 size={19} />
                    )}
                    <span>{diabetesResult.level}</span>
                  </div>
                  <span
                    style={{
                      fontSize: 12.5,
                      fontWeight: 700,
                      padding: '3px 10px',
                      borderRadius: 999,
                      background: '#ffffff',
                      color: diabetesResult.color,
                      border: `1px solid ${diabetesResult.border}`,
                    }}
                  >
                    স্কোর: {toBengaliDigits(diabetesResult.score)} / {toBengaliDigits(diabetesResult.maxScore)}
                  </span>
                </div>
                <p style={{ margin: '8px 0 0', fontSize: 13.5, lineHeight: 1.55, color: '#1e293b' }}>
                  {diabetesResult.summary}
                </p>
              </div>

              {/* Instant Blood Sugar / HbA1c Report Reader */}
              <div
                style={{
                  background: '#f5fafa',
                  border: '1px solid #d6e6ee',
                  borderRadius: 12,
                  padding: '14px 16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 11,
                }}
              >
                <div style={{ fontSize: 14.5, fontWeight: 800, color: '#12366A' }}>
                  ব্লাড সুগার বা HbA1c রিপোর্ট বুঝুন (ঐচ্ছিক)
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div>
                    <label htmlFor="hc-fbs" style={{ ...labelStyle, fontSize: 12.5 }}>
                      খালি পেটে সুগার (mmol/L):
                    </label>
                    <input
                      id="hc-fbs"
                      type="number"
                      step="0.1"
                      placeholder="যেমন: 6.2"
                      value={fbsMmol}
                      onChange={(e) => setFbsMmol(e.target.value)}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label htmlFor="hc-hba1c" style={{ ...labelStyle, fontSize: 12.5 }}>
                      HbA1c (%):
                    </label>
                    <input
                      id="hc-hba1c"
                      type="number"
                      step="0.1"
                      placeholder="যেমন: 6.4"
                      value={hba1cVal}
                      onChange={(e) => setHba1cVal(e.target.value)}
                      style={inputStyle}
                    />
                  </div>
                </div>

                {diabetesResult.fbsStatus && (
                  <div
                    style={{
                      padding: '8px 12px',
                      borderRadius: 8,
                      background: diabetesResult.fbsStatus.bg,
                      color: diabetesResult.fbsStatus.color,
                      fontSize: 13,
                      fontWeight: 700,
                    }}
                  >
                    খালি পেটে সুগার (FBS): {diabetesResult.fbsStatus.label}
                  </div>
                )}

                {diabetesResult.hba1cStatus && (
                  <div
                    style={{
                      padding: '8px 12px',
                      borderRadius: 8,
                      background: diabetesResult.hba1cStatus.bg,
                      color: diabetesResult.hba1cStatus.color,
                      fontSize: 13,
                      fontWeight: 700,
                    }}
                  >
                    HbA1c স্ট্যাটাস: {diabetesResult.hba1cStatus.label}
                  </div>
                )}
              </div>

              <div className="hc-cta-row">
                <Link to="/all-doctors" className="hc-btn-primary" style={{ background: '#0e8585' }}>
                  <Stethoscope size={16} /> ডায়াবেটিস ও হরমোন বিশেষজ্ঞ <ArrowRight size={15} />
                </Link>
                <Link to="/diagnostics/biochemistry" className="hc-btn-outline">
                  <FlaskConical size={15} /> FBS ও HbA1c ল্যাব টেস্ট
                </Link>
                <a href="tel:01886776512" className="hc-btn-teal">
                  <PhoneCall size={15} /> ০১৮৮৬-৭৭৬৫১২
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Medical Disclaimer */}
        <div
          style={{
            marginTop: 22,
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: 12,
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: 10,
            fontSize: 13,
            color: '#475569',
            lineHeight: 1.55,
          }}
        >
          <Info size={17} color="#12366A" style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            <strong>চিকিৎসা সতর্কতা:</strong> এই হেলথ ক্যালকুলেটরগুলো শুধুমাত্র প্রাথমিক স্বাস্থ্য
            ধারণার জন্য। সঠিক রোগ নির্ণয়, রিপোর্ট বিশ্লেষণ ও চিকিৎসার জন্য আল-আফিয়াহ হসপিটালের
            অভিজ্ঞ বিশেষজ্ঞ চিকিৎসকের পরামর্শ নিন।
          </span>
        </div>

        {/* SEO FAQ Section */}
        <section style={{ marginTop: 28 }}>
          <h2 style={{ fontSize: 21, fontWeight: 800, color: '#12366A', marginBottom: 14 }}>
            সাধারণ জিজ্ঞাসা (FAQ)
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
            {HEALTH_TOOLS_FAQS.map((item, idx) => (
              <div
                key={idx}
                style={{
                  background: '#ffffff',
                  border: '1px solid #d6e6ee',
                  borderRadius: 14,
                  padding: '16px 18px',
                }}
              >
                <h3 style={{ margin: '0 0 6px', fontSize: 15.5, fontWeight: 700, color: '#12366A' }}>
                  {item.q}
                </h3>
                <p style={{ margin: 0, fontSize: 13.5, color: '#334155', lineHeight: 1.6 }}>
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <style>{`
        .hc-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 18px;
          align-items: start;
        }
        .hc-card {
          background: #ffffff;
          border: 1px solid #d6e6ee;
          border-radius: 18px;
          padding: 20px 22px;
          box-shadow: 0 8px 24px -12px rgba(18, 54, 106, 0.12);
        }
        .hc-card-head {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding-left: 12px;
          border-left: 4px solid #12366A;
        }
        .hc-card-title {
          margin: 0;
          font-size: 18px;
          font-weight: 800;
          color: #12366A;
          line-height: 1.25;
        }
        .hc-card-sub {
          margin: 4px 0 0;
          font-size: 13px;
          color: #4a5d73;
          line-height: 1.45;
        }
        .hc-cta-row {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
          padding-top: 6px;
        }
        .hc-btn-primary {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 10px 16px;
          border-radius: 10px;
          background: #12366A;
          color: #ffffff;
          font-size: 13.5px;
          font-weight: 700;
          text-decoration: none;
        }
        .hc-btn-outline {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 10px 14px;
          border-radius: 10px;
          background: #f5fafa;
          border: 1.5px solid #cbd5e1;
          color: #12366A;
          font-size: 13.5px;
          font-weight: 700;
          text-decoration: none;
        }
        .hc-btn-teal {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 10px 14px;
          border-radius: 10px;
          background: #16A6A6;
          color: #ffffff;
          font-size: 13.5px;
          font-weight: 700;
          text-decoration: none;
        }
        @media (max-width: 820px) {
          .hc-grid {
            grid-template-columns: 1fr;
          }
          .hc-card {
            padding: 16px;
          }
        }
      `}</style>
    </DiagnosticLayout>
  );
}
