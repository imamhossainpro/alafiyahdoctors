// src/components/diagnostics/HealthCalculatorsPage.jsx
// ==================================================
// 🩺 Modern Medical SaaS — Interactive Bengali Health Calculator Hub (/health-tools)
// ==================================================
// Design System:
//  - Primary Brand: Medical Teal (#0D7C73)
//  - Maternity/Secondary Accent: Vibrant Berry/Magenta (#B8256E)
//  - Hero Gradient: #F0FAF9 -> #FFFFFF with faint medical cross (+) watermarks
//  - Page Surface: #F8FAFC | Cards: #FFFFFF (16–20px radius, soft diffused shadow)
//  - Typography: Hind Siliguri + Noto Sans Bengali (headings 1.3, body 1.6)
// ==================================================

import { useState, useMemo, useEffect, useRef } from 'react';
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
  HeartPulse,
  Calculator,
  Activity,
} from 'lucide-react';
import DiagnosticLayout from './DiagnosticLayout';
import LinkedPhoneText from '../ui/LinkedPhoneText';
import { applyPageSEO } from '../../utils/seoMeta';
import { toBengaliDigits } from '../../utils/timeSlots';
import { DIAGNOSTIC_TESTS } from '../../data/diagnosticsData';
import { LAB_CHECKER_ITEMS, getTestSlug, LAB_PHONE_DISPLAY, LAB_PHONE_TEL } from '../../data/seoGrowthData';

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
  d.setDate(d.getDate() - 98); // ~14 weeks ago
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const HEALTH_TOOLS_FAQS = [
  {
    q: 'প্রেগন্যান্সি ডিউ ডেট (EDD) কীভাবে হিসাব করা হয়?',
    a: 'শেষ মাসিকের প্রথম দিন (LMP) থেকে সাধারণত ২৮০ দিন (৪০ সপ্তাহ) যোগ করে সম্ভাব্য প্রসবের তারিখ (EDD) নির্ণয় করা হয়। মাসিক চক্র ২৮ দিনের কম বা বেশি হলে সেই অনুযায়ী দিন সমন্বয় করা হয়। তবে সঠিক তারিখ নিশ্চিত করতে প্রথম ট্রাইমেস্টারে আল্ট্রাসনোগ্রাফি (Dating Scan) সবচেয়ে নির্ভরযোগ্য।',
    tone: 'pink',
    icon: Baby,
  },
  {
    q: 'স্বাভাবিক BMI (বিএমআই) কত হওয়া উচিত?',
    a: 'প্রাপ্তবয়স্কদের জন্য ১৮.৫ থেকে ২৪.৯ এর মধ্যে BMI হলে তা স্বাভাবিক ওজন হিসেবে ধরা হয়। ২৫ থেকে ২৯.৯ হলে অতিরিক্ত ওজন এবং ৩০ বা তার বেশি হলে স্থূলতা (Obesity) হিসেবে বিবেচিত হয়।',
    tone: 'teal',
    icon: Scale,
  },
  {
    q: 'খালি পেটে ব্লাড সুগার ও HbA1c কত হলে ডায়াবেটিস ধরা হয়?',
    a: 'খালি পেটে রক্তের সুগার (FBS) ৫.৬ mmol/L এর নিচে থাকলে স্বাভাবিক, ৫.৬ থেকে ৬.৯ mmol/L হলে প্রি-ডায়াবেটিস এবং ৭.০ mmol/L বা বেশি হলে ডায়াবেটিস হতে পারে। HbA1c ৫.৭% এর নিচে স্বাভাবিক এবং ৬.৫% বা বেশি হলে ডায়াবেটিস নির্দেশ করে।',
    tone: 'blue',
    icon: Droplets,
  },
  {
    q: 'আল-আফিয়াহ হসপিটালে কি সম্পূর্ণ পর্দার সাথে গাইনী ও আল্ট্রাসনোগ্রাফি করা হয়?',
    a: 'হ্যাঁ, চট্টগ্রাম বাকলিয়ায় আল-আফিয়াহ হসপিটালে অভিজ্ঞ মহিলা গাইনী ও প্রসূতি বিশেষজ্ঞ এবং মহিলা সনোলজিস্টের মাধ্যমে সম্পূর্ণ পর্দার সাথে গর্ভকালীন চেকআপ, আল্ট্রাসনোগ্রাফি ও ডেলিভারি সেবা প্রদান করা হয়।',
    tone: 'pink',
    icon: ShieldCheck,
  },
];

export default function HealthCalculatorsPage() {
  const location = useLocation();
  const resultCardRef = useRef(null);

  const [pulseResult, setPulseResult] = useState(false);

  const [activeTool, setActiveTool] = useState(() => {
    const hash = (location.hash || '').replace('#', '').toLowerCase();
    if (hash === 'report' || hash === 'labchecker') return 'labchecker';
    return ['pregnancy', 'bmi', 'diabetes', 'labchecker'].includes(hash) ? hash : 'pregnancy';
  });

  // 4. Bangla Lab Report Value Checker State
  const [selectedLabId, setSelectedLabId] = useState('hb');
  const [selectedLabGroup, setSelectedLabGroup] = useState('female');
  const [labInputValue, setLabInputValue] = useState('11.2');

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
        'বাংলা হেলথ ক্যালকুলেটর — প্রেগন্যান্সি EDD, BMI, ডায়াবেটিস ও ল্যাব রিপোর্ট চেকার | আল-আফিয়াহ হসপিটাল',
      description:
        'ফ্রি বাংলা স্বাস্থ্য ক্যালকুলেটর ও ল্যাব রিপোর্ট ভ্যালু চেকার: গর্ভাবস্থার তারিখ (EDD), BMI, ডায়াবেটিস, হিমোগ্লোবিন, TSH, ক্রিয়েটিনিন, প্লেটলেট ও বিলিরুবিন যাচাই করুন। আল-আফিয়াহ হসপিটাল, চট্টগ্রাম।',
      path: '/health-tools',
      keywords:
        'pregnancy due date calculator bangla, lab report value checker bangla, hemoglobin tsh creatinine normal range bangla, bmi calculator bangla, diabetes risk checker bangla, আল-আফিয়াহ হসপিটাল চট্টগ্রাম',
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

  const triggerCalculateFeedback = () => {
    setPulseResult(true);
    setTimeout(() => setPulseResult(false), 650);
    if (window.innerWidth <= 900 && resultCardRef.current) {
      resultCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  // ==================================================
  // Calculations (all existing verified Bengali logic preserved)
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

    let trimesterStep = 1;
    let trimester = '১ম ট্রাইমেস্টার (সপ্তাহ ১–১২)';
    let advice =
      'এই সময়ে অভিজ্ঞ মহিলা গাইনী চিকিৎসকের পরামর্শে ফলিক এসিড গ্রহণ, প্রাথমিক রক্তের পরীক্ষা এবং প্রথম আল্ট্রাসনোগ্রাফি (Dating Scan) করানো অত্যন্ত গুরুত্বপূর্ণ।';
    let recommendedTest = 'Dating Ultrasound (USG), CBC, Blood Group, TSH ও Urine R/E';

    if (weeks >= 13 && weeks <= 27) {
      trimesterStep = 2;
      trimester = '২য় ট্রাইমেস্টার (সপ্তাহ ১৩–২৭)';
      advice =
        '১৮ থেকে ২২ সপ্তাহের মধ্যে অ্যানোমালি স্ক্যান (Anomaly Scan) এবং ২৪–২৮ সপ্তাহে গর্ভকালীন ডায়াবেটিস (OGTT) ও হিমোগ্লোবিন পরীক্ষা করানো জরুরি।';
      recommendedTest = 'Anomaly Scan USG, OGTT (ডায়াবেটিস স্ক্রিনিং) ও Hemoglobin';
    } else if (weeks >= 28) {
      trimesterStep = 3;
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
      trimesterStep,
      trimester,
      advice,
      recommendedTest,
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
    let color = '#0D7C73';
    let bg = '#F0FAF9';
    let border = '#99E0D8';
    let note =
      'অভিনন্দন! আপনার ওজন উচ্চতা অনুযায়ী স্বাভাবিক সীমার মধ্যে আছে। সুষম খাবার ও নিয়মিত হাঁটাচলা বজায় রাখুন।';
    let markerPct;

    if (bmi < 18.5) {
      category = 'কম ওজন (Underweight)';
      color = '#1D4ED8';
      bg = '#EFF6FF';
      border = '#BFDBFE';
      const gainNeeded = (minIdeal - weight).toFixed(1);
      note = `আপনার ওজন আদর্শ সীমার চেয়ে কিছুটা কম। প্রায় ${toBengaliDigits(gainNeeded)} কেজি স্বাস্থ্যকর ওজন বাড়াতে পুষ্টিবিদের পরামর্শ নিতে পারেন।`;
      markerPct = Math.max(6, Math.min(23, ((bmi - 12) / 6.5) * 24));
    } else if (bmi < 25) {
      markerPct = 25 + ((bmi - 18.5) / 6.5) * 25;
    } else if (bmi < 30) {
      category = 'অতিরিক্ত ওজন (Overweight)';
      color = '#B45309';
      bg = '#FFFBEB';
      border = '#FDE68A';
      const loseNeeded = (weight - maxIdeal).toFixed(1);
      note = `আপনার ওজন স্বাভাবিকের চেয়ে কিছুটা বেশি। প্রায় ${toBengaliDigits(loseNeeded)} কেজি ওজন কমালে ডায়াবেটিস ও হৃদরোগের ঝুঁকি অনেক কমে যাবে।`;
      markerPct = 50 + ((bmi - 25) / 5) * 25;
    } else {
      category = 'স্থূলতা (Obesity)';
      color = '#B91C1C';
      bg = '#FEF2F2';
      border = '#FECACA';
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
    let color = '#0D7C73';
    let bg = '#F0FAF9';
    let border = '#99E0D8';
    let summary =
      'বর্তমানে আপনার ডায়াবেটিসের ঝুঁকি কম। সুস্থ থাকতে প্রতিদিন ৩০ মিনিট হাঁটুন এবং বছরে একবার রুটিন সুগার চেকআপ করুন।';

    if (score >= 7 && score <= 11) {
      level = 'মাঝারি ঝুঁকি (সতর্কতা প্রয়োজন)';
      color = '#B45309';
      bg = '#FFFBEB';
      border = '#FDE68A';
      summary =
        'আপনার মাঝারি মাত্রার ডায়াবেটিস ঝুঁকি রয়েছে। শিগগিরই খালি পেটে ব্লাড সুগার (FBS) ও HbA1c পরীক্ষা করে নিশ্চিত হওয়া ভালো।';
    } else if (score >= 12) {
      level = 'উচ্চ ঝুঁকি (দ্রুত পরীক্ষা জরুরি)';
      color = '#B91C1C';
      bg = '#FEF2F2';
      border = '#FECACA';
      summary =
        'আপনার ডায়াবেটিসের ঝুঁকি তুলনামূলক বেশি। দেরি না করে FBS, খাওয়ার ২ ঘণ্টা পর সুগার ও HbA1c পরীক্ষা করিয়ে ডায়াবেটিস বিশেষজ্ঞ দেখান।';
    }

    let fbsStatus = null;
    const fbsNum = parseFloat(fbsMmol);
    if (!Number.isNaN(fbsNum) && fbsNum > 0) {
      const mgdl = Math.round(fbsNum * 18);
      if (fbsNum < 3.9) {
        fbsStatus = {
          label: `লো সুগার / হাইপোগ্লাইসেমিয়া (${toBengaliDigits(mgdl)} mg/dL)`,
          color: '#1D4ED8',
          bg: '#EFF6FF',
        };
      } else if (fbsNum < 5.6) {
        fbsStatus = {
          label: `স্বাভাবিক (${toBengaliDigits(mgdl)} mg/dL)`,
          color: '#0D7C73',
          bg: '#F0FAF9',
        };
      } else if (fbsNum <= 6.9) {
        fbsStatus = {
          label: `প্রি-ডায়াবেটিস / বর্ডারলাইন (${toBengaliDigits(mgdl)} mg/dL)`,
          color: '#B45309',
          bg: '#FFFBEB',
        };
      } else {
        fbsStatus = {
          label: `উচ্চ সুগার / ডায়াবেটিস রেঞ্জ (${toBengaliDigits(mgdl)} mg/dL)`,
          color: '#B91C1C',
          bg: '#FEF2F2',
        };
      }
    }

    let hba1cStatus = null;
    const hbaNum = parseFloat(hba1cVal);
    if (!Number.isNaN(hbaNum) && hbaNum > 0) {
      if (hbaNum < 5.7) {
        hba1cStatus = {
          label: 'স্বাভাবিক (গত ৩ মাসের গড় সুগার নিয়ন্ত্রণে)',
          color: '#0D7C73',
          bg: '#F0FAF9',
        };
      } else if (hbaNum < 6.5) {
        hba1cStatus = {
          label: 'প্রি-ডায়াবেটিস (খাদ্যাভ্যাস ও ব্যায়াম জরুরি)',
          color: '#B45309',
          bg: '#FFFBEB',
        };
      } else {
        hba1cStatus = {
          label: 'ডায়াবেটিস রেঞ্জ (ডায়াবেটিস বিশেষজ্ঞের পরামর্শ নিন)',
          color: '#B91C1C',
          bg: '#FEF2F2',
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

  const cycleProgressPct = Math.round(((cycleLength - 21) / (35 - 21)) * 100);

  // 4. Bangla Lab Report Value Checker Evaluation
  const activeLabItem = useMemo(
    () => LAB_CHECKER_ITEMS.find((item) => item.id === selectedLabId) || LAB_CHECKER_ITEMS[0],
    [selectedLabId]
  );

  const labCheckResult = useMemo(() => {
    const bnDigits = '০১২৩৪৫৬৭৮৯';
    const normalized = String(labInputValue || '')
      .replace(/[০-৯]/g, (d) => String(bnDigits.indexOf(d)))
      .replace(/,/g, '')
      .trim();
    const num = parseFloat(normalized);
    if (Number.isNaN(num) || num <= 0) return null;

    if (activeLabItem.hasGroup && Array.isArray(activeLabItem.groups)) {
      const grp =
        activeLabItem.groups.find((g) => g.id === selectedLabGroup) || activeLabItem.groups[0];
      const rangeText = `${toBengaliDigits(grp.min)} – ${toBengaliDigits(grp.max)} ${activeLabItem.unit} (${grp.label})`;
      if (num < grp.min) {
        return {
          status: 'কম (Low)',
          color: '#B91C1C',
          bg: '#FEF2F2',
          border: '#FECACA',
          advice: activeLabItem.lowAdvice,
          rangeText,
          valDisplay: `${toBengaliDigits(num)} ${activeLabItem.unit}`,
        };
      }
      if (num > grp.max) {
        return {
          status: 'বেশি (High)',
          color: '#B45309',
          bg: '#FFFBEB',
          border: '#FDE68A',
          advice: activeLabItem.highAdvice,
          rangeText,
          valDisplay: `${toBengaliDigits(num)} ${activeLabItem.unit}`,
        };
      }
      return {
        status: 'স্বাভাবিক (Normal)',
        color: '#0D7C73',
        bg: '#F0FAF9',
        border: '#B9E8E2',
        advice: activeLabItem.normalAdvice,
        rangeText,
        valDisplay: `${toBengaliDigits(num)} ${activeLabItem.unit}`,
      };
    }

    const r = activeLabItem.ranges || {};
    const rangeText = `${toBengaliDigits(r.lowMin)} – ${toBengaliDigits(r.normalMax)} ${activeLabItem.unit}`;
    if (num < r.lowMin) {
      return {
        status: activeLabItem.id === 'platelet' ? 'কম — সতর্কতা (Low Platelet)' : 'স্বাভাবিকের কম (Low)',
        color: activeLabItem.id === 'platelet' ? '#B91C1C' : '#1D4ED8',
        bg: activeLabItem.id === 'platelet' ? '#FEF2F2' : '#EFF6FF',
        border: activeLabItem.id === 'platelet' ? '#FECACA' : '#BFDBFE',
        advice: activeLabItem.lowAdvice,
        rangeText,
        valDisplay: `${toBengaliDigits(num)} ${activeLabItem.unit}`,
      };
    }
    if (num <= r.normalMax) {
      return {
        status: 'স্বাভাবিক (Normal)',
        color: '#0D7C73',
        bg: '#F0FAF9',
        border: '#B9E8E2',
        advice: activeLabItem.normalAdvice,
        rangeText,
        valDisplay: `${toBengaliDigits(num)} ${activeLabItem.unit}`,
      };
    }
    if (r.borderMax && num <= r.borderMax) {
      return {
        status: 'বর্ডারলাইন / সতর্কতা (Borderline)',
        color: '#B45309',
        bg: '#FFFBEB',
        border: '#FDE68A',
        advice: activeLabItem.borderAdvice || activeLabItem.highAdvice,
        rangeText,
        valDisplay: `${toBengaliDigits(num)} ${activeLabItem.unit}`,
      };
    }
    return {
      status: 'বেশি (High)',
      color: '#B91C1C',
      bg: '#FEF2F2',
      border: '#FECACA',
      advice: activeLabItem.highAdvice,
      rangeText,
      valDisplay: `${toBengaliDigits(num)} ${activeLabItem.unit}`,
    };
  }, [activeLabItem, selectedLabGroup, labInputValue]);

  const linkedLabTestSlug = useMemo(() => {
    const found = DIAGNOSTIC_TESTS.find((t) => t.code === activeLabItem.testCode);
    return found ? getTestSlug(found) : '';
  }, [activeLabItem]);

  const tabs = [
    {
      id: 'pregnancy',
      label: 'প্রেগন্যান্সি EDD',
      icon: Baby,
    },
    {
      id: 'bmi',
      label: 'BMI ও আদর্শ ওজন',
      icon: Scale,
    },
    {
      id: 'diabetes',
      label: 'ডায়াবেটিস ঝুঁকি',
      icon: Droplets,
    },
    {
      id: 'labchecker',
      label: 'রিপোর্ট ভ্যালু চেকার',
      icon: FlaskConical,
    },
  ];

  const faqBadgeStyles = {
    pink: { bg: '#FDF2F7', color: '#B8256E', border: '#F9D5E5' },
    teal: { bg: '#F0FAF9', color: '#0D7C73', border: '#B9E8E2' },
    blue: { bg: '#F0F9FF', color: '#0369A1', border: '#BAE6FD' },
  };

  return (
    <DiagnosticLayout>
      <div className="hc-shell">
      {/* ==================================================
          1. SOFT MINT-TO-WHITE HERO WITH FAINT MEDICAL CROSS WATERMARKS
          ================================================== */}
      <section className="hc-hero">
        {/* Faint medical cross (+) watermarks */}
        <svg className="hc-hero-watermark hc-wm-left" viewBox="0 0 120 120" aria-hidden="true">
          <path d="M48 16h24v32h32v24H72v32H48V72H16V48h32V16z" fill="#0D7C73" />
        </svg>
        <svg className="hc-hero-watermark hc-wm-right" viewBox="0 0 120 120" aria-hidden="true">
          <path d="M48 16h24v32h32v24H72v32H48V72H16V48h32V16z" fill="#0D7C73" />
        </svg>
        <svg className="hc-hero-watermark hc-wm-mid" viewBox="0 0 80 80" aria-hidden="true">
          <path d="M32 10h16v22h22v16H48v22H32V48H10V32h22V10z" fill="#B8256E" />
        </svg>

        <div className="hc-container hc-hero-inner">
          <div className="hc-hero-badge">
            <Sparkles size={14} />
            <span>ফ্রি ও দ্রুত স্বাস্থ্য ক্যালকুলেটর</span>
          </div>

          <h1 className="hc-hero-title">ইন্টারেক্টিভ বাংলা হেলথ ক্যালকুলেটর হাব</h1>

          <p className="hc-hero-subtitle">
            ঘরে বসেই ১ মিনিটে হিসাব করুন <strong>প্রেগন্যান্সি সম্ভাব্য তারিখ (EDD)</strong>,{' '}
            <strong>BMI ও আদর্শ ওজন</strong> এবং <strong>ডায়াবেটিস ও HbA1c ঝুঁকি</strong> — সাথে
            সরাসরি আল-আফিয়াহ হসপিটালের অভিজ্ঞ বিশেষজ্ঞ পরামর্শ ও ল্যাব গাইড।
          </p>

          <div className="hc-hero-info-pill">
            <ShieldCheck size={15} color="#0D7C73" />
            <span>সম্পূর্ণ ফ্রি • কোনো লগইন প্রয়োজন নেই • তাৎক্ষণিক বাংলা ফলাফল</span>
          </div>
        </div>
      </section>

      {/* ==================================================
          4. MAIN CONTENT WORKSPACE (#F8FAFC)
          ================================================== */}
      <main className="hc-main">
        <div className="hc-container">
          {/* Floating Elevated White Tab Switcher Container */}
          <div className="hc-tab-dock" role="tablist" aria-label="স্বাস্থ্য ক্যালকুলেটর নির্বাচন">
            {tabs.map((t) => {
              const Icon = t.icon;
              const isActive = activeTool === t.id;
              return (
                <button
                  key={t.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveTool(t.id)}
                  className={`hc-tab-btn ${isActive ? 'is-active' : ''}`}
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
            <div className="hc-two-col">
              {/* Left Card: Input Form */}
              <div className="hc-card">
                <div className="hc-card-header">
                  <div className="hc-icon-badge hc-icon-rose">
                    <Baby size={22} />
                  </div>
                  <div>
                    <h2 className="hc-card-title">প্রেগন্যান্সি ডিউ ডেট (EDD) ক্যালকুলেটর</h2>
                    <p className="hc-card-desc">
                      শেষ মাসিকের প্রথম দিন (LMP) নির্বাচন করলে সম্ভাব্য ডেলিভারির তারিখ ও সপ্তাহ জানতে পারবেন
                    </p>
                  </div>
                </div>

                <div className="hc-form-body">
                  <div className="hc-field">
                    <label htmlFor="hc-lmp-date" className="hc-label">
                      শেষ মাসিকের প্রথম দিন (LMP)
                    </label>
                    <div className="hc-input-wrap">
                      <Calendar size={17} className="hc-input-icon" />
                      <input
                        id="hc-lmp-date"
                        type="date"
                        value={lmpDate}
                        onChange={(e) => setLmpDate(e.target.value)}
                        className="hc-input hc-input-with-icon"
                      />
                    </div>
                  </div>

                  {/* Interactive Range Slider with Large Bold Value Above & Medical Teal Active Track */}
                  <div className="hc-field">
                    <div className="hc-slider-head">
                      <label htmlFor="hc-cycle-len" className="hc-label" style={{ marginBottom: 0 }}>
                        সাধারণ মাসিক চক্রের দৈর্ঘ্য
                      </label>
                      <span className="hc-slider-value">
                        {toBengaliDigits(cycleLength)} দিন
                      </span>
                    </div>

                    <input
                      id="hc-cycle-len"
                      type="range"
                      min="21"
                      max="35"
                      value={cycleLength}
                      onChange={(e) => setCycleLength(Number(e.target.value))}
                      className="hc-range"
                      style={{
                        background: `linear-gradient(90deg, #0D7C73 0%, #0D7C73 ${cycleProgressPct}%, #E2E8F0 ${cycleProgressPct}%, #E2E8F0 100%)`,
                      }}
                    />

                    <div className="hc-slider-ticks">
                      <span>২১ দিন</span>
                      <span className="hc-tick-mid">২৮ দিন (সাধারণ)</span>
                      <span>৩৫ দিন</span>
                    </div>
                  </div>

                  {/* Full-width solid Teal Calculate Button */}
                  <button
                    type="button"
                    onClick={triggerCalculateFeedback}
                    className="hc-btn-calc-teal"
                  >
                    <Calculator size={17} />
                    <span>হিসাব করুন (Calculate EDD)</span>
                  </button>

                  {/* Soft Pink-Tinted Info Alert Box at Bottom */}
                  <div className="hc-pink-alert">
                    <ShieldCheck size={20} color="#B8256E" style={{ flexShrink: 0, marginTop: 2 }} />
                    <div>
                      <strong>সম্পূর্ণ পর্দার সাথে মা ও নারী স্বাস্থ্যসেবা:</strong> আল-আফিয়াহ
                      হসপিটালে অভিজ্ঞ মহিলা গাইনী বিশেষজ্ঞ ও মহিলা সনোলজিস্টের তত্ত্বাবধানে গর্ভকালীন
                      চেকআপ, আল্ট্রাসনোগ্রাফি এবং নিরাপদ নরমাল ও সিজারিয়ান ডেলিভারি করা হয়।
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Card: Clean White Result Display */}
              <div
                ref={resultCardRef}
                className={`hc-card ${pulseResult ? 'hc-card-pulse' : ''}`}
              >
                {pregnancyResult ? (
                  <div className="hc-result-stack">
                    {/* Soft Rose-Tinted EDD Highlight Box (#FDF2F7) with Bold Magenta Text */}
                    <div className="hc-edd-box">
                      <div className="hc-edd-kicker">
                        <Calendar size={15} /> সম্ভাব্য প্রসবের তারিখ (Estimated Due Date)
                      </div>
                      <div className="hc-edd-date">{pregnancyResult.eddFormatted}</div>
                    </div>

                    {/* Side-by-Side Duration & Days Remaining */}
                    <div className="hc-stat-pair">
                      <div className="hc-stat-tile">
                        <span className="hc-stat-label">বর্তমান সময়কাল</span>
                        <strong className="hc-stat-val">
                          {toBengaliDigits(pregnancyResult.weeks)} সপ্তাহ{' '}
                          {toBengaliDigits(pregnancyResult.days)} দিন
                        </strong>
                      </div>
                      <div className="hc-stat-tile">
                        <span className="hc-stat-label">বাকি সময়</span>
                        <strong className="hc-stat-val hc-stat-teal">
                          {pregnancyResult.daysLeft > 0
                            ? `আরও ${toBengaliDigits(pregnancyResult.daysLeft)} দিন বাকি`
                            : 'সম্ভাব্য তারিখ পূর্ণ হয়েছে'}
                        </strong>
                      </div>
                    </div>

                    {/* Sleek 3-Step Trimester Progress Bar */}
                    <div className="hc-trimester-wrap">
                      <div className="hc-trimester-top">
                        <span className="hc-trimester-title">{pregnancyResult.trimester}</span>
                        <span className="hc-trimester-pct">
                          {toBengaliDigits(pregnancyResult.progressPct)}% সম্পন্ন
                        </span>
                      </div>

                      <div className="hc-trimester-steps">
                        {[
                          { step: 1, label: '১ম ট্রাইমেস্টার', sub: '১–১২ সপ্তাহ' },
                          { step: 2, label: '২য় ট্রাইমেস্টার', sub: '১৩–২৭ সপ্তাহ' },
                          { step: 3, label: '৩য় ট্রাইমেস্টার', sub: '২৮–৪০ সপ্তাহ' },
                        ].map((item) => {
                          const completed = pregnancyResult.trimesterStep > item.step;
                          const current = pregnancyResult.trimesterStep === item.step;
                          let fillWidth = '0%';
                          if (completed) fillWidth = '100%';
                          else if (current) {
                            const segPct =
                              item.step === 1
                                ? Math.min(100, Math.round((pregnancyResult.weeks / 12) * 100))
                                : item.step === 2
                                  ? Math.min(100, Math.round(((pregnancyResult.weeks - 12) / 15) * 100))
                                  : Math.min(100, Math.round(((pregnancyResult.weeks - 27) / 13) * 100));
                            fillWidth = `${Math.max(12, segPct)}%`;
                          }
                          return (
                            <div key={item.step} className="hc-tri-col">
                              <div className="hc-tri-track">
                                <div
                                  className="hc-tri-fill"
                                  style={{
                                    width: fillWidth,
                                    background: current
                                      ? '#B8256E'
                                      : completed
                                        ? '#0D7C73'
                                        : 'transparent',
                                  }}
                                />
                              </div>
                              <div className={`hc-tri-label ${current ? 'is-current' : ''}`}>
                                {item.label}
                              </div>
                              <div className="hc-tri-sub">{item.sub}</div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Soft Ice-Blue/Teal Medical Advice Box (#F0F9FF) */}
                    <div className="hc-advice-box">
                      <div className="hc-advice-title">
                        <HeartPulse size={16} color="#0D7C73" /> এই সময়ের প্রয়োজনীয় পরামর্শ ও পরীক্ষা
                      </div>
                      <p className="hc-advice-text">{pregnancyResult.advice}</p>
                      <div className="hc-advice-tests">
                        <strong>প্রস্তাবিত পরীক্ষা:</strong> {pregnancyResult.recommendedTest}
                      </div>
                    </div>

                    {/* 3 Clean Full-Width Vertically Stacked Action Buttons */}
                    <div className="hc-actions-stack">
                      <Link to="/department/gynecology" className="hc-btn-magenta-full">
                        <Stethoscope size={17} />
                        <span>গাইনী বিশেষজ্ঞ ডাক্তার বুকিং করুন</span>
                        <ArrowRight size={16} />
                      </Link>
                      <Link to="/diagnostics/ultrasonography" className="hc-btn-teal-outline-full">
                        <FlaskConical size={16} />
                        <span>আল্ট্রাসনোগ্রাফি সেবা বুক করুন</span>
                      </Link>
                      <a href="tel:01886776512" className="hc-btn-soft-gray-full">
                        <PhoneCall size={16} />
                        <span>সরাসরি হটলাইন কল: ০১৮৮৬-৭৭৬৫১২</span>
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="hc-empty-state">সঠিক তারিখ নির্বাচন করুন।</div>
                )}
              </div>
            </div>
          )}

          {/* ==================================================
              TOOL 2: BMI & IDEAL WEIGHT CALCULATOR
              ================================================== */}
          {activeTool === 'bmi' && (
            <div className="hc-two-col">
              {/* Left Card */}
              <div className="hc-card">
                <div className="hc-card-header">
                  <div className="hc-icon-badge hc-icon-teal">
                    <Scale size={22} />
                  </div>
                  <div>
                    <h2 className="hc-card-title">BMI ও আদর্শ ওজন ক্যালকুলেটর</h2>
                    <p className="hc-card-desc">
                      আপনার উচ্চতা ও ওজন দিয়ে আদর্শ শারীরিক ওজন ও স্বাস্থ্য ঝুঁকি যাচাই করুন
                    </p>
                  </div>
                </div>

                <div className="hc-form-body">
                  {/* Unit Toggle */}
                  <div className="hc-unit-toggle">
                    <button
                      type="button"
                      onClick={() => setHeightUnit('ft')}
                      className={`hc-unit-btn ${heightUnit === 'ft' ? 'is-active' : ''}`}
                    >
                      ফুট ও ইঞ্চি (ft / in)
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeightUnit('cm')}
                      className={`hc-unit-btn ${heightUnit === 'cm' ? 'is-active' : ''}`}
                    >
                      সেন্টিমিটার (cm)
                    </button>
                  </div>

                  {heightUnit === 'ft' ? (
                    <div className="hc-inline-2">
                      <div className="hc-field">
                        <label htmlFor="hc-feet" className="hc-label">উচ্চতা (ফুট)</label>
                        <select
                          id="hc-feet"
                          value={feet}
                          onChange={(e) => setFeet(Number(e.target.value))}
                          className="hc-input"
                        >
                          {[3, 4, 5, 6, 7].map((f) => (
                            <option key={f} value={f}>
                              {toBengaliDigits(f)} ফুট
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="hc-field">
                        <label htmlFor="hc-inches" className="hc-label">ইঞ্চি</label>
                        <select
                          id="hc-inches"
                          value={inches}
                          onChange={(e) => setInches(Number(e.target.value))}
                          className="hc-input"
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
                    <div className="hc-field">
                      <label htmlFor="hc-cm" className="hc-label">উচ্চতা (সেন্টিমিটার)</label>
                      <input
                        id="hc-cm"
                        type="number"
                        min="100"
                        max="230"
                        value={heightCm}
                        onChange={(e) => setHeightCm(e.target.value)}
                        className="hc-input"
                      />
                    </div>
                  )}

                  <div className="hc-field">
                    <label htmlFor="hc-weight" className="hc-label">আপনার বর্তমান ওজন (কেজি)</label>
                    <input
                      id="hc-weight"
                      type="number"
                      min="20"
                      max="220"
                      step="0.5"
                      value={weightKg}
                      onChange={(e) => setWeightKg(e.target.value)}
                      className="hc-input"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={triggerCalculateFeedback}
                    className="hc-btn-calc-teal"
                  >
                    <Calculator size={17} />
                    <span>BMI হিসাব করুন</span>
                  </button>

                  <div className="hc-advice-box" style={{ marginTop: 'auto' }}>
                    <div className="hc-advice-title">
                      <Activity size={16} color="#0D7C73" /> কেন নিয়মিত BMI পরীক্ষা জরুরি?
                    </div>
                    <p className="hc-advice-text" style={{ marginBottom: 0 }}>
                      আদর্শ ওজন বজায় রাখলে ডায়াবেটিস, উচ্চ রক্তচাপ, ফ্যাটি লিভার এবং হাঁটু-কোমরের
                      ব্যথার ঝুঁকি উল্লেখযোগ্যভাবে কমে যায়।
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Card */}
              <div
                ref={resultCardRef}
                className={`hc-card ${pulseResult ? 'hc-card-pulse' : ''}`}
              >
                {bmiResult ? (
                  <div className="hc-result-stack">
                    <div
                      style={{
                        background: bmiResult.bg,
                        border: `1px solid ${bmiResult.border}`,
                        borderRadius: 16,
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
                        <div
                          style={{
                            fontSize: 38,
                            fontWeight: 800,
                            color: bmiResult.color,
                            lineHeight: 1.15,
                            marginTop: 2,
                          }}
                        >
                          {bmiResult.bmiText}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span
                          style={{
                            display: 'inline-block',
                            padding: '6px 14px',
                            borderRadius: 999,
                            background: bmiResult.color,
                            color: '#FFFFFF',
                            fontSize: 13.5,
                            fontWeight: 700,
                          }}
                        >
                          {bmiResult.category}
                        </span>
                      </div>
                    </div>

                    {/* Side-by-Side Ideal Weight Range */}
                    <div className="hc-stat-pair">
                      <div className="hc-stat-tile">
                        <span className="hc-stat-label">আদর্শ ওজন সীমা</span>
                        <strong className="hc-stat-val hc-stat-teal">
                          {bmiResult.minIdeal} – {bmiResult.maxIdeal} কেজি
                        </strong>
                      </div>
                      <div className="hc-stat-tile">
                        <span className="hc-stat-label">আপনার বর্তমান ওজন</span>
                        <strong className="hc-stat-val">
                          {toBengaliDigits(weightKg)} কেজি
                        </strong>
                      </div>
                    </div>

                    {/* Visual BMI Scale Meter */}
                    <div className="hc-trimester-wrap">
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
                            gap: 2,
                          }}
                        >
                          <div style={{ background: '#3B82F6' }} />
                          <div style={{ background: '#0D7C73' }} />
                          <div style={{ background: '#F59E0B' }} />
                          <div style={{ background: '#EF4444' }} />
                        </div>
                      </div>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr 1fr 1fr',
                          gap: 4,
                          fontSize: 'clamp(10.5px, 2.7vw, 12.5px)',
                          lineHeight: 1.35,
                          color: '#475569',
                          textAlign: 'center',
                          marginTop: 7,
                          fontWeight: 600,
                        }}
                      >
                        <span>&lt;১৮.৫ কম</span>
                        <span>১৮.৫–২৪.৯ স্বাভাবিক</span>
                        <span>২৫–২৯.৯ বেশি</span>
                        <span>৩০+ স্থূলতা</span>
                      </div>
                    </div>

                    <div className="hc-advice-box">
                      <div className="hc-advice-title">
                        <HeartPulse size={16} color="#0D7C73" /> স্বাস্থ্য পরামর্শ
                      </div>
                      <p className="hc-advice-text" style={{ marginBottom: 0 }}>
                        {bmiResult.note}
                      </p>
                    </div>

                    <div className="hc-actions-stack">
                      <Link to="/all-doctors" className="hc-btn-teal-full">
                        <Stethoscope size={17} />
                        <span>পুষ্টি ও মেডিসিন বিশেষজ্ঞ বুকিং করুন</span>
                        <ArrowRight size={16} />
                      </Link>
                      <Link to="/packages" className="hc-btn-teal-outline-full">
                        <FlaskConical size={16} />
                        <span>হেলথ চেকআপ প্যাকেজ দেখুন</span>
                      </Link>
                      <a href="tel:01886776512" className="hc-btn-soft-gray-full">
                        <PhoneCall size={16} />
                        <span>সরাসরি হটলাইন কল: ০১৮৮৬-৭৭৬৫১২</span>
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="hc-empty-state">সঠিক উচ্চতা ও ওজন দিন।</div>
                )}
              </div>
            </div>
          )}

          {/* ==================================================
              TOOL 3: DIABETES RISK & HbA1c / SUGAR CHECKER
              ================================================== */}
          {activeTool === 'diabetes' && (
            <div className="hc-two-col">
              {/* Left Card */}
              <div className="hc-card">
                <div className="hc-card-header">
                  <div className="hc-icon-badge hc-icon-teal">
                    <Droplets size={22} />
                  </div>
                  <div>
                    <h2 className="hc-card-title">ডায়াবেটিস ঝুঁকি ও সুগার চেকার</h2>
                    <p className="hc-card-desc">
                      নিচের ৬টি প্রশ্নের উত্তর দিন অথবা আপনার সুগার/HbA1c রিপোর্টের মান যাচাই করুন
                    </p>
                  </div>
                </div>

                <div className="hc-form-body">
                  <div className="hc-field">
                    <label htmlFor="hc-age" className="hc-label">১. আপনার বয়স</label>
                    <select
                      id="hc-age"
                      value={ageGroup}
                      onChange={(e) => setAgeGroup(e.target.value)}
                      className="hc-input"
                    >
                      <option value="under_35">৩৫ বছরের কম</option>
                      <option value="35_44">৩৫ – ৪৪ বছর</option>
                      <option value="45_54">৪৫ – ৫৪ বছর</option>
                      <option value="55_plus">৫৫ বছর বা তার বেশি</option>
                    </select>
                  </div>

                  <div className="hc-field">
                    <label htmlFor="hc-belly" className="hc-label">২. শরীরের ওজন ও পেটের মেদ</label>
                    <select
                      id="hc-belly"
                      value={bellyRisk}
                      onChange={(e) => setBellyRisk(e.target.value)}
                      className="hc-input"
                    >
                      <option value="normal">স্বাভাবিক ওজন</option>
                      <option value="moderate">ওজন কিছুটা বেশি / সামান্য পেটের মেদ</option>
                      <option value="high">অতিরিক্ত ওজন / বেশি পেটের মেদ</option>
                    </select>
                  </div>

                  <div className="hc-field">
                    <label htmlFor="hc-fam" className="hc-label">৩. পরিবারে কারও ডায়াবেটিস আছে কি?</label>
                    <select
                      id="hc-fam"
                      value={familyHistory}
                      onChange={(e) => setFamilyHistory(e.target.value)}
                      className="hc-input"
                    >
                      <option value="none">না, কারও নেই</option>
                      <option value="extended">দাদা-দাদি / নানা-নানি বা চাচা-মামার আছে</option>
                      <option value="parents">হ্যাঁ, বাবা-মা বা ভাই-বোনের আছে</option>
                    </select>
                  </div>

                  <div className="hc-inline-2">
                    <div className="hc-field">
                      <label htmlFor="hc-walk" className="hc-label">৪. দিনে ৩০ মি. হাঁটা?</label>
                      <select
                        id="hc-walk"
                        value={dailyWalk}
                        onChange={(e) => setDailyWalk(e.target.value)}
                        className="hc-input"
                      >
                        <option value="yes">হ্যাঁ, নিয়মিত</option>
                        <option value="no">না, কম হয়</option>
                      </select>
                    </div>
                    <div className="hc-field">
                      <label htmlFor="hc-bp" className="hc-label">৫. উচ্চ রক্তচাপ আছে?</label>
                      <select
                        id="hc-bp"
                        value={hasHighBp}
                        onChange={(e) => setHasHighBp(e.target.value)}
                        className="hc-input"
                      >
                        <option value="no">না</option>
                        <option value="yes">হ্যাঁ</option>
                      </select>
                    </div>
                  </div>

                  <div className="hc-field">
                    <label htmlFor="hc-sym" className="hc-label">
                      ৬. ঘন ঘন পিপাসা, প্রস্রাব বা অকারণে দুর্বলতা লাগে কি?
                    </label>
                    <select
                      id="hc-sym"
                      value={hasSymptoms}
                      onChange={(e) => setHasSymptoms(e.target.value)}
                      className="hc-input"
                    >
                      <option value="no">না, এমন লক্ষণ নেই</option>
                      <option value="yes">হ্যাঁ, মাঝে মাঝে বা নিয়মিত হয়</option>
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={triggerCalculateFeedback}
                    className="hc-btn-calc-teal"
                  >
                    <Calculator size={17} />
                    <span>ঝুঁকি যাচাই করুন</span>
                  </button>
                </div>
              </div>

              {/* Right Card */}
              <div
                ref={resultCardRef}
                className={`hc-card ${pulseResult ? 'hc-card-pulse' : ''}`}
              >
                <div className="hc-result-stack">
                  <div
                    style={{
                      background: diabetesResult.bg,
                      border: `1px solid ${diabetesResult.border}`,
                      borderRadius: 16,
                      padding: '18px 20px',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                        flexWrap: 'wrap',
                      }}
                    >
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 8,
                          fontSize: 17.5,
                          fontWeight: 800,
                          color: diabetesResult.color,
                        }}
                      >
                        {diabetesResult.score >= 7 ? (
                          <AlertTriangle size={20} />
                        ) : (
                          <CheckCircle2 size={20} />
                        )}
                        <span>{diabetesResult.level}</span>
                      </div>
                      <span
                        style={{
                          padding: '4px 12px',
                          borderRadius: 999,
                          background: '#FFFFFF',
                          color: diabetesResult.color,
                          border: `1px solid ${diabetesResult.border}`,
                          fontSize: 13,
                          fontWeight: 700,
                        }}
                      >
                        স্কোর: {toBengaliDigits(diabetesResult.score)} /{' '}
                        {toBengaliDigits(diabetesResult.maxScore)}
                      </span>
                    </div>
                    <p style={{ margin: '10px 0 0', fontSize: 14, lineHeight: 1.6, color: '#334155' }}>
                      {diabetesResult.summary}
                    </p>
                  </div>

                  {/* Report Interpreter */}
                  <div className="hc-advice-box">
                    <div className="hc-advice-title">
                      <Activity size={16} color="#0D7C73" /> ব্লাড সুগার বা HbA1c রিপোর্ট বুঝুন (ঐচ্ছিক)
                    </div>
                    <div className="hc-inline-2" style={{ marginTop: 10 }}>
                      <div>
                        <label htmlFor="hc-fbs" className="hc-label" style={{ fontSize: 12.5 }}>
                          খালি পেটে সুগার (mmol/L)
                        </label>
                        <input
                          id="hc-fbs"
                          type="number"
                          step="0.1"
                          placeholder="যেমন: 6.2"
                          value={fbsMmol}
                          onChange={(e) => setFbsMmol(e.target.value)}
                          className="hc-input"
                        />
                      </div>
                      <div>
                        <label htmlFor="hc-hba1c" className="hc-label" style={{ fontSize: 12.5 }}>
                          HbA1c (%)
                        </label>
                        <input
                          id="hc-hba1c"
                          type="number"
                          step="0.1"
                          placeholder="যেমন: 6.4"
                          value={hba1cVal}
                          onChange={(e) => setHba1cVal(e.target.value)}
                          className="hc-input"
                        />
                      </div>
                    </div>

                    {diabetesResult.fbsStatus && (
                      <div
                        style={{
                          marginTop: 10,
                          padding: '9px 12px',
                          borderRadius: 10,
                          background: diabetesResult.fbsStatus.bg,
                          color: diabetesResult.fbsStatus.color,
                          fontSize: 13.5,
                          fontWeight: 700,
                        }}
                      >
                        খালি পেটে সুগার (FBS): {diabetesResult.fbsStatus.label}
                      </div>
                    )}

                    {diabetesResult.hba1cStatus && (
                      <div
                        style={{
                          marginTop: 8,
                          padding: '9px 12px',
                          borderRadius: 10,
                          background: diabetesResult.hba1cStatus.bg,
                          color: diabetesResult.hba1cStatus.color,
                          fontSize: 13.5,
                          fontWeight: 700,
                        }}
                      >
                        HbA1c স্ট্যাটাস: {diabetesResult.hba1cStatus.label}
                      </div>
                    )}
                  </div>

                  <div className="hc-actions-stack">
                    <Link to="/all-doctors" className="hc-btn-teal-full">
                      <Stethoscope size={17} />
                      <span>ডায়াবেটিস ও হরমোন বিশেষজ্ঞ বুকিং করুন</span>
                      <ArrowRight size={16} />
                    </Link>
                    <Link to="/diagnostics/biochemistry" className="hc-btn-teal-outline-full">
                      <FlaskConical size={16} />
                      <span>FBS ও HbA1c ল্যাব টেস্ট বুক করুন</span>
                    </Link>
                    <a href="tel:01886776512" className="hc-btn-soft-gray-full">
                      <PhoneCall size={16} />
                      <span>সরাসরি হটলাইন কল: ০১৮৮৬-৭৭৬৫১২</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================================================
              TOOL 4: BANGLA LAB REPORT VALUE CHECKER (8 TESTS)
              ================================================== */}
          {activeTool === 'labchecker' && (
            <div className="hc-two-col">
              {/* Left Card: Test Picker & Value Input */}
              <div className="hc-card">
                <div className="hc-card-header">
                  <div className="hc-icon-badge hc-icon-teal">
                    <FlaskConical size={22} />
                  </div>
                  <div>
                    <h2 className="hc-card-title">বাংলা ল্যাব রিপোর্ট ভ্যালু চেকার</h2>
                    <p className="hc-card-desc">
                      আপনার রক্ত পরীক্ষার মান লিখুন — সাথে সাথেই বাংলায় জানুন নরমাল, কম নাকি বেশি
                    </p>
                  </div>
                </div>

                <div className="hc-form-body">
                  <div className="hc-field">
                    <label className="hc-label">১. পরীক্ষার নাম নির্বাচন করুন (৮টি প্রধান টেস্ট)</label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {LAB_CHECKER_ITEMS.map((item) => {
                        const isSel = item.id === activeLabItem.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setSelectedLabId(item.id);
                              if (item.hasGroup && item.groups?.length) {
                                setSelectedLabGroup(item.groups[0].id);
                              }
                              const sampleVal = String(item.placeholder || '').replace(/[^0-9.]/g, '');
                              setLabInputValue(sampleVal || '');
                            }}
                            style={{
                              padding: '8px 13px',
                              borderRadius: 999,
                              border: isSel ? '1.5px solid #0D7C73' : '1px solid #CBD5E1',
                              background: isSel ? '#0D7C73' : '#F8FAFC',
                              color: isSel ? '#FFFFFF' : '#1E293B',
                              fontSize: 13.5,
                              fontWeight: 700,
                              cursor: 'pointer',
                              fontFamily: 'inherit',
                              transition: 'all 0.15s ease',
                            }}
                          >
                            {item.shortBn}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {activeLabItem.hasGroup && activeLabItem.groups && (
                    <div className="hc-field">
                      <label className="hc-label">২. রোগীর ধরন নির্বাচন করুন</label>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {activeLabItem.groups.map((grp) => {
                          const isGrp = selectedLabGroup === grp.id;
                          return (
                            <button
                              key={grp.id}
                              type="button"
                              onClick={() => setSelectedLabGroup(grp.id)}
                              style={{
                                padding: '8px 16px',
                                borderRadius: 10,
                                border: isGrp ? '1.5px solid #B8256E' : '1px solid #CBD5E1',
                                background: isGrp ? '#FDF2F7' : '#FFFFFF',
                                color: isGrp ? '#B8256E' : '#334155',
                                fontSize: 14,
                                fontWeight: 700,
                                cursor: 'pointer',
                                fontFamily: 'inherit',
                              }}
                            >
                              {grp.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="hc-field">
                    <label className="hc-label" htmlFor="hc-lab-val">
                      রিপোর্টে প্রাপ্ত মান লিখুন ({activeLabItem.nameBn}) — একক: {activeLabItem.unit}
                    </label>
                    <input
                      id="hc-lab-val"
                      type="text"
                      inputMode="decimal"
                      value={labInputValue}
                      onChange={(e) => setLabInputValue(e.target.value)}
                      placeholder={activeLabItem.placeholder}
                      className="hc-input"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={triggerCalculateFeedback}
                    className="hc-btn-teal-full"
                  >
                    <Calculator size={17} />
                    <span>রিপোর্ট মান যাচাই করুন</span>
                  </button>

                  <div className="hc-soft-pink-alert" style={{ background: '#F0FAF9', borderColor: '#B9E8E2', color: '#0F5132' }}>
                    <Info size={16} color="#0D7C73" style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>
                      বাংলা বা ইংরেজি যেকোনো সংখ্যায় মান লিখতে পারবেন (যেমন: <strong>11.5</strong> বা{' '}
                      <strong>১১.৫</strong>)।
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Card: Interpretation & Doctor CTA */}
              <div
                ref={resultCardRef}
                className={`hc-card ${pulseResult ? 'hc-card-pulse' : ''}`}
              >
                <div className="hc-card-header">
                  <div className="hc-icon-badge hc-icon-rose">
                    <Activity size={22} />
                  </div>
                  <div>
                    <h2 className="hc-card-title">তাৎক্ষণিক বাংলা রিপোর্ট বিশ্লেষণ</h2>
                    <p className="hc-card-desc">{activeLabItem.nameBn}</p>
                  </div>
                </div>

                <div className="hc-form-body">
                  {labCheckResult ? (
                    <>
                      <div
                        style={{
                          padding: '18px 20px',
                          borderRadius: 16,
                          background: labCheckResult.bg,
                          border: `1.5px solid ${labCheckResult.border}`,
                          textAlign: 'center',
                        }}
                      >
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#475569', marginBottom: 4 }}>
                          আপনার প্রবেশকৃত মান: <strong>{labCheckResult.valDisplay}</strong>
                        </div>
                        <div
                          style={{
                            fontSize: 24,
                            fontWeight: 800,
                            color: labCheckResult.color,
                            lineHeight: 1.25,
                          }}
                        >
                          {labCheckResult.status}
                        </div>
                        <div style={{ fontSize: 13.5, color: '#334155', marginTop: 6 }}>
                          স্বাভাবিক রেফারেন্স রেঞ্জ: <strong>{labCheckResult.rangeText}</strong>
                        </div>
                      </div>

                      <div
                        style={{
                          padding: '16px 18px',
                          borderRadius: 14,
                          background: '#F0F9FF',
                          border: '1px solid #BAE6FD',
                          borderLeft: '4px solid #0D7C73',
                          fontSize: 14.5,
                          color: '#1E293B',
                          lineHeight: 1.65,
                        }}
                      >
                        <div style={{ fontWeight: 800, color: '#12366A', marginBottom: 4 }}>
                          প্রাথমিক বাংলা পরামর্শ:
                        </div>
                        {labCheckResult.advice}
                      </div>
                    </>
                  ) : (
                    <div
                      style={{
                        padding: '28px 18px',
                        borderRadius: 14,
                        background: '#F8FAFC',
                        border: '1px dashed #CBD5E1',
                        textAlign: 'center',
                        color: '#64748B',
                        fontSize: 14.5,
                      }}
                    >
                      বাম পাশের ঘরে আপনার রিপোর্টের সংখ্যাটি লিখুন (যেমন: {activeLabItem.placeholder})।
                    </div>
                  )}

                  <div className="hc-actions-stack" style={{ marginTop: 'auto' }}>
                    <Link to="/all-doctors" className="hc-btn-teal-full">
                      <Stethoscope size={17} />
                      <span>{activeLabItem.deptLabel} দেখান</span>
                      <ArrowRight size={16} />
                    </Link>
                    {linkedLabTestSlug && (
                      <Link to={`/test/${linkedLabTestSlug}`} className="hc-btn-teal-outline-full">
                        <FlaskConical size={16} />
                        <span>এই পরীক্ষার বিস্তারিত, প্রস্তুতি ও রেঞ্জ দেখুন</span>
                      </Link>
                    )}
                    <a href={`tel:${LAB_PHONE_TEL}`} className="hc-btn-soft-gray-full">
                      <PhoneCall size={16} />
                      <span>রিসিপশন, ডায়াগনস্টিক ও ল্যাব: {LAB_PHONE_DISPLAY}</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Medical Disclaimer */}
          <div className="hc-disclaimer">
            <Info size={18} color="#0D7C73" style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              <strong>চিকিৎসা সতর্কতা:</strong> এই হেলথ ক্যালকুলেটরগুলো শুধুমাত্র প্রাথমিক স্বাস্থ্য
              ধারণার জন্য। সঠিক রোগ নির্ণয়, রিপোর্ট বিশ্লেষণ ও চিকিৎসার জন্য আল-আফিয়াহ হসপিটালের
              অভিজ্ঞ বিশেষজ্ঞ চিকিৎসকের পরামর্শ নিন।
            </span>
          </div>

          {/* ==================================================
              5. SPACIOUS 2x2 FAQ SECTION WITH TINTED ICON BADGES
              ================================================== */}
          <section className="hc-faq-section">
            <div className="hc-faq-header">
              <span className="hc-faq-kicker">রোগীদের সচরাচর প্রশ্ন</span>
              <h2 className="hc-faq-heading">সাধারণ জিজ্ঞাসা (FAQ)</h2>
            </div>

            <div className="hc-faq-grid">
              {HEALTH_TOOLS_FAQS.map((item, idx) => {
                const Icon = item.icon;
                const tone = faqBadgeStyles[item.tone] || faqBadgeStyles.teal;
                return (
                  <article key={idx} className="hc-faq-card">
                    <div className="hc-faq-q-row">
                      <span
                        className="hc-faq-icon"
                        style={{
                          background: tone.bg,
                          color: tone.color,
                          border: `1px solid ${tone.border}`,
                        }}
                      >
                        <Icon size={18} />
                      </span>
                      <h3 className="hc-faq-q">{item.q}</h3>
                    </div>
                    <p className="hc-faq-a"><LinkedPhoneText text={item.a} /></p>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      <style>{`
        .hc-shell {
          min-height: auto;
          background: #F8FAFC;
          color: #1E293B;
          font-family: "Tiro Bangla", 'Hind Siliguri', 'Noto Sans Bengali', system-ui, -apple-system, sans-serif;
          line-height: 1.6;
        }
        .hc-container {
          max-width: 1160px;
          margin: 0 auto;
          padding: 0 20px;
          box-sizing: border-box;
        }

        /* 1. Center-Aligned Mint-to-White Hero */
        .hc-hero {
          position: relative;
          overflow: hidden;
          background: linear-gradient(180deg, #F0FAF9 0%, #FFFFFF 100%);
          border-bottom: 1px solid #E2E8F0;
          padding: 46px 0 66px;
          text-align: center;
        }
        .hc-hero-watermark {
          position: absolute;
          pointer-events: none;
          opacity: 0.045;
        }
        .hc-wm-left {
          width: 170px;
          height: 170px;
          left: 4%;
          top: 12px;
        }
        .hc-wm-right {
          width: 210px;
          height: 210px;
          right: 4%;
          bottom: -24px;
        }
        .hc-wm-mid {
          width: 96px;
          height: 96px;
          right: 22%;
          top: 22px;
          opacity: 0.04;
        }
        .hc-hero-inner {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .hc-hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 6px 16px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.78);
          backdrop-filter: blur(14px) saturate(180%);
          -webkit-backdrop-filter: blur(14px) saturate(180%);
          border: 1px solid rgba(185, 232, 226, 0.9);
          box-shadow: 0 4px 12px rgba(13, 124, 115, 0.08), inset 0 1px 0 #ffffff;
          color: #0D7C73;
          font-size: 13px;
          font-weight: 700;
          box-shadow: 0 4px 12px rgba(13, 124, 115, 0.08);
          margin-bottom: 16px;
        }
        .hc-hero-title {
          margin: 0;
          font-size: clamp(24px, 4.2vw, 40px);
          font-weight: 800;
          color: #0F172A;
          line-height: 1.32;
          letter-spacing: 0;
        }
        .hc-hero-subtitle {
          margin: 12px auto 0;
          max-width: 680px;
          font-size: 16px;
          color: #475569;
          line-height: 1.65;
        }
        .hc-hero-info-pill {
          margin-top: 20px;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 18px;
          border-radius: 999px;
          background: #F8FAFC;
          border: 1px solid #E2E8F0;
          color: #334155;
          font-size: 13px;
          font-weight: 600;
        }

        /* 4. Floating Tab Switcher + Main Area */
        .hc-main {
          padding-bottom: 64px;
        }
        .hc-tab-dock {
          max-width: 980px;
          margin: -34px auto 28px;
          position: relative;
          z-index: 10;
          background: rgba(255, 255, 255, 0.78);
          backdrop-filter: blur(22px) saturate(185%);
          -webkit-backdrop-filter: blur(22px) saturate(185%);
          border: 1px solid rgba(255, 255, 255, 0.9);
          border-radius: 22px;
          padding: 7px;
          box-shadow: 0 16px 38px -10px rgba(15, 23, 42, 0.12), inset 0 1px 0 #ffffff;
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 6px;
        }
        .hc-tab-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          padding: 13px 16px;
          border-radius: 15px;
          border: 1px solid transparent;
          background: transparent;
          color: #334155;
          font-size: 14.5px;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
          transition: all 0.18s ease;
        }
        .hc-tab-btn:hover:not(.is-active) {
          background: rgba(255, 255, 255, 0.72);
          color: #0F172A;
        }
        .hc-tab-btn.is-active {
          background: linear-gradient(180deg, #CC2E7D 0%, #B8256E 100%);
          border-color: rgba(255, 255, 255, 0.28);
          color: #FFFFFF;
          box-shadow: 0 8px 20px -5px rgba(184, 37, 110, 0.48), inset 0 1px 0 rgba(255, 255, 255, 0.38);
        }

        /* 5. Equal-Height 2-Column Calculator Cards */
        .hc-two-col {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 24px;
          align-items: stretch;
        }
        .hc-card {
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          border-radius: 20px;
          padding: 26px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.04);
          display: flex;
          flex-direction: column;
          transition: box-shadow 0.22s ease, border-color 0.22s ease;
        }
        .hc-card-pulse {
          border-color: #0D7C73;
          box-shadow: 0 0 0 4px rgba(13, 124, 115, 0.14), 0 14px 36px rgba(15, 23, 42, 0.08);
        }
        .hc-card-header {
          display: flex;
          align-items: flex-start;
          gap: 14px;
          padding-bottom: 18px;
          border-bottom: 1px solid #F1F5F9;
        }
        .hc-icon-badge {
          width: 46px;
          height: 46px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .hc-icon-rose {
          background: #FDF2F7;
          color: #B8256E;
          border: 1px solid #F9D5E5;
        }
        .hc-icon-teal {
          background: #F0FAF9;
          color: #0D7C73;
          border: 1px solid #B9E8E2;
        }
        .hc-card-title {
          margin: 0;
          font-size: 19px;
          font-weight: 800;
          color: #0F172A;
          line-height: 1.3;
        }
        .hc-card-desc {
          margin: 4px 0 0;
          font-size: 13.5px;
          color: #64748B;
          line-height: 1.55;
        }

        /* Form Elements */
        .hc-form-body {
          display: flex;
          flex-direction: column;
          gap: 18px;
          margin-top: 20px;
          flex: 1;
        }
        .hc-field {
          display: flex;
          flex-direction: column;
        }
        .hc-label {
          font-size: 14px;
          font-weight: 700;
          color: #1E293B;
          margin-bottom: 7px;
        }
        .hc-input-wrap {
          position: relative;
        }
        .hc-input-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: #0D7C73;
          pointer-events: none;
        }
        .hc-input {
          width: 100%;
          padding: 12px 14px;
          border-radius: 12px;
          border: 1.5px solid #E2E8F0;
          background: #F8FAFC;
          font-size: 15px;
          font-weight: 600;
          color: #0F172A;
          font-family: inherit;
          box-sizing: border-box;
          outline: none;
          transition: border-color 0.16s ease, background 0.16s ease, box-shadow 0.16s ease;
        }
        .hc-input-with-icon {
          padding-left: 42px;
        }
        .hc-input:focus {
          background: #FFFFFF;
          border-color: #0D7C73;
          box-shadow: 0 0 0 3px rgba(13, 124, 115, 0.12);
        }

        /* Range Slider */
        .hc-slider-head {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 10px;
        }
        .hc-slider-value {
          font-size: 24px;
          font-weight: 800;
          color: #0D7C73;
          line-height: 1.1;
          background: #F0FAF9;
          padding: 4px 14px;
          border-radius: 10px;
          border: 1px solid #B9E8E2;
        }
        .hc-range {
          -webkit-appearance: none;
          appearance: none;
          width: 100%;
          height: 8px;
          border-radius: 999px;
          outline: none;
          cursor: pointer;
        }
        .hc-range::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: #0D7C73;
          border: 3px solid #FFFFFF;
          box-shadow: 0 3px 10px rgba(13, 124, 115, 0.42);
          cursor: pointer;
        }
        .hc-range::-moz-range-thumb {
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: #0D7C73;
          border: 3px solid #FFFFFF;
          box-shadow: 0 3px 10px rgba(13, 124, 115, 0.42);
          cursor: pointer;
        }
        .hc-slider-ticks {
          display: flex;
          justify-content: space-between;
          font-size: 12.5px;
          color: #64748B;
          font-weight: 600;
          margin-top: 8px;
        }
        .hc-tick-mid {
          color: #0D7C73;
          font-weight: 700;
        }

        .hc-btn-calc-teal {
          width: 100%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 13px 18px;
          border-radius: 13px;
          border: none;
          background: #0D7C73;
          color: #FFFFFF;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
          box-shadow: 0 8px 20px -6px rgba(13, 124, 115, 0.45);
          transition: background 0.16s ease, transform 0.12s ease;
        }
        .hc-btn-calc-teal:hover {
          background: #0A635C;
        }
        .hc-btn-calc-teal:active {
          transform: scale(0.99);
        }

        .hc-pink-alert {
          margin-top: auto;
          background: #FDF2F7;
          border: 1px solid #F9D5E5;
          border-radius: 14px;
          padding: 14px 16px;
          display: flex;
          align-items: flex-start;
          gap: 11px;
          font-size: 13.5px;
          color: #831843;
          line-height: 1.6;
        }

        /* Unit Toggle & Inline Pairs */
        .hc-unit-toggle {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          background: #F1F5F9;
          padding: 4px;
          border-radius: 12px;
        }
        .hc-unit-btn {
          padding: 9px 12px;
          border-radius: 9px;
          border: none;
          background: transparent;
          color: #475569;
          font-size: 13.5px;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
          transition: all 0.15s ease;
        }
        .hc-unit-btn.is-active {
          background: #FFFFFF;
          color: #0D7C73;
          box-shadow: 0 2px 8px rgba(15, 23, 42, 0.08);
        }
        .hc-inline-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        /* Right Result Display */
        .hc-result-stack {
          display: flex;
          flex-direction: column;
          gap: 16px;
          flex: 1;
        }
        .hc-edd-box {
          background: #FDF2F7;
          border: 1px solid #F9D5E5;
          border-radius: 16px;
          padding: 18px 20px;
          text-align: center;
        }
        .hc-edd-kicker {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          font-weight: 700;
          color: #9D174D;
        }
        .hc-edd-date {
          font-size: clamp(22px, 3vw, 29px);
          font-weight: 800;
          color: #B8256E;
          line-height: 1.3;
          margin-top: 6px;
        }
        .hc-stat-pair {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }
        .hc-stat-tile {
          background: #F8FAFC;
          border: 1px solid #E2E8F0;
          border-radius: 14px;
          padding: 13px 15px;
          display: flex;
          flex-direction: column;
          gap: 3px;
        }
        .hc-stat-label {
          font-size: 12.5px;
          font-weight: 600;
          color: #64748B;
        }
        .hc-stat-val {
          font-size: 17px;
          font-weight: 800;
          color: #0F172A;
          line-height: 1.3;
        }
        .hc-stat-teal {
          color: #0D7C73;
        }

        /* Sleek 3-Step Trimester Bar */
        .hc-trimester-wrap {
          background: #F8FAFC;
          border: 1px solid #E2E8F0;
          border-radius: 14px;
          padding: 14px 16px;
        }
        .hc-trimester-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          margin-bottom: 11px;
        }
        .hc-trimester-title {
          font-size: 13.5px;
          font-weight: 700;
          color: #0F172A;
        }
        .hc-trimester-pct {
          font-size: 12.5px;
          font-weight: 700;
          color: #B8256E;
          background: #FDF2F7;
          padding: 2px 10px;
          border-radius: 999px;
        }
        .hc-trimester-steps {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 8px;
        }
        .hc-tri-col {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .hc-tri-track {
          height: 8px;
          border-radius: 999px;
          background: #E2E8F0;
          overflow: hidden;
        }
        .hc-tri-fill {
          height: 100%;
          border-radius: 999px;
          transition: width 0.3s ease;
        }
        .hc-tri-label {
          font-size: 12px;
          font-weight: 700;
          color: #475569;
        }
        .hc-tri-label.is-current {
          color: #B8256E;
        }
        .hc-tri-sub {
          font-size: 11px;
          color: #64748B;
        }

        /* Medical Advice Box (#F0F9FF) */
        .hc-advice-box {
          background: #F0F9FF;
          border: 1px solid #BAE6FD;
          border-left: 4px solid #0D7C73;
          border-radius: 12px;
          padding: 14px 16px;
        }
        .hc-advice-title {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          font-size: 14px;
          font-weight: 800;
          color: #0F172A;
          margin-bottom: 5px;
        }
        .hc-advice-text {
          margin: 0 0 8px;
          font-size: 13.5px;
          color: #334155;
          line-height: 1.6;
        }
        .hc-advice-tests {
          font-size: 13px;
          color: #0D7C73;
          line-height: 1.5;
        }

        /* Vertically Stacked Full-Width Action Buttons */
        .hc-actions-stack {
          margin-top: auto;
          display: flex;
          flex-direction: column;
          gap: 10px;
          padding-top: 4px;
        }
        .hc-btn-magenta-full,
        .hc-btn-teal-full,
        .hc-btn-teal-outline-full,
        .hc-btn-soft-gray-full {
          width: 100%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 12.5px 18px;
          border-radius: 13px;
          font-size: 14.5px;
          font-weight: 700;
          text-decoration: none;
          box-sizing: border-box;
          transition: all 0.16s ease;
        }
        .hc-btn-magenta-full {
          background: #B8256E;
          color: #FFFFFF;
          box-shadow: 0 8px 20px -6px rgba(184, 37, 110, 0.45);
        }
        .hc-btn-magenta-full:hover {
          background: #9B1D5B;
        }
        .hc-btn-teal-full {
          background: #0D7C73;
          color: #FFFFFF;
          box-shadow: 0 8px 20px -6px rgba(13, 124, 115, 0.45);
        }
        .hc-btn-teal-full:hover {
          background: #0A635C;
        }
        .hc-btn-teal-outline-full {
          background: #FFFFFF;
          border: 1.5px solid #0D7C73;
          color: #0D7C73;
        }
        .hc-btn-teal-outline-full:hover {
          background: #F0FAF9;
        }
        .hc-btn-soft-gray-full {
          background: #F1F5F9;
          border: 1px solid #E2E8F0;
          color: #1E293B;
        }
        .hc-btn-soft-gray-full:hover {
          background: #E2E8F0;
        }

        .hc-empty-state {
          padding: 40px 20px;
          text-align: center;
          color: #64748B;
          font-size: 14.5px;
        }

        /* Disclaimer */
        .hc-disclaimer {
          margin-top: 24px;
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          border-radius: 16px;
          padding: 14px 18px;
          display: flex;
          align-items: flex-start;
          gap: 11px;
          font-size: 13.5px;
          color: #475569;
          line-height: 1.6;
        }

        /* 6. Spacious 2x2 FAQ Grid */
        .hc-faq-section {
          margin-top: 44px;
        }
        .hc-faq-header {
          text-align: center;
          margin-bottom: 24px;
        }
        .hc-faq-kicker {
          display: inline-block;
          font-size: 12.5px;
          font-weight: 700;
          color: #0D7C73;
          background: #F0FAF9;
          border: 1px solid #B9E8E2;
          padding: 4px 13px;
          border-radius: 999px;
          margin-bottom: 8px;
        }
        .hc-faq-heading {
          margin: 0;
          font-size: clamp(22px, 3vw, 28px);
          font-weight: 800;
          color: #0F172A;
          line-height: 1.3;
        }
        .hc-faq-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
        }
        .hc-faq-card {
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          border-radius: 18px;
          padding: 24px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.04);
        }
        .hc-faq-q-row {
          display: flex;
          align-items: flex-start;
          gap: 13px;
          margin-bottom: 10px;
        }
        .hc-faq-icon {
          width: 38px;
          height: 38px;
          border-radius: 11px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .hc-faq-q {
          margin: 0;
          font-size: 16px;
          font-weight: 700;
          color: #0F172A;
          line-height: 1.4;
          padding-top: 2px;
        }
        .hc-faq-a {
          margin: 0;
          font-size: 14px;
          color: #475569;
          line-height: 1.65;
        }

        /* Responsive Breakpoints */
        @media (max-width: 960px) {
          .hc-tab-dock {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @media (max-width: 860px) {
          .hc-two-col,
          .hc-faq-grid {
            grid-template-columns: 1fr;
          }
          .hc-tab-dock {
            margin-top: -28px;
          }
        }
        @media (max-width: 560px) {
          .hc-tab-dock {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 600px) {
          .hc-container {
            padding: 0 14px;
          }
          .hc-hero {
            padding: 32px 0 52px;
          }
          .hc-card {
            padding: 18px;
            border-radius: 16px;
          }
          .hc-faq-card {
            padding: 18px;
          }
          .hc-stat-pair {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
      </div>
    </DiagnosticLayout>
  );
}
