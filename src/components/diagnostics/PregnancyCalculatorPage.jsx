// src/components/diagnostics/PregnancyCalculatorPage.jsx
// ==================================================
// 🤰 প্রেগন্যান্সি EDD ক্যালকুলেটর ও মা-শিশু গাইড টুল (/pregnancy-calculator)
// ==================================================
// ✅ LMP + Cycle Length OR "বর্তমান সপ্তাহ জানি" dual input mode
// ✅ Bangla EDD, Delivery Window (37-40w), Trimester, Progress Bar & Baby Size Milestone
// ✅ Personalized Month/Week-wise USG & Antenatal Test Timeline with exact target dates
// ✅ Live Al-Afiyah Gynecology & Obstetrics Doctors from Firestore + 1-Click Serial Booking
// ✅ WhatsApp Share Delivery Plan + Print + Chattogram Normal/C-Section & NICU FAQ JSON-LD
// ✅ Strictly NO public test prices or discounts displayed
// ==================================================
import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Baby,
  Calendar,
  CheckCircle2,
  Clock,
  Sparkles,
  Stethoscope,
  ShieldCheck,
  PhoneCall,
  ArrowRight,
  MessageCircle,
  Printer,
  HeartPulse,
  FlaskConical,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import DiagnosticLayout from './DiagnosticLayout';
import LinkedPhoneText, { MapAddressLink } from '../ui/LinkedPhoneText';
import { db, collection, getDocs } from '../../firebase';
import { applyPageSEO } from '../../utils/seoMeta';
import { toBengaliDigits } from '../../utils/timeSlots';

const SITE_ORIGIN = 'https://doctors.alafiyahhospital.com';
const HOSPITAL_ID = 'alafiyah_main';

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

function formatDateBn(dateObj, withWeekday = true) {
  if (!(dateObj instanceof Date) || Number.isNaN(dateObj.getTime())) return '—';
  const d = toBengaliDigits(dateObj.getDate());
  const m = BN_MONTHS[dateObj.getMonth()] || '';
  const y = toBengaliDigits(dateObj.getFullYear());
  if (!withWeekday) return `${d} ${m} ${y}`;
  return `${d} ${m} ${y} (${BN_WEEKDAYS[dateObj.getDay()] || ''})`;
}

function addDays(baseDate, days) {
  const d = new Date(baseDate.getTime());
  d.setDate(d.getDate() + days);
  return d;
}

function getDefaultLmpDateStr() {
  const d = new Date();
  d.setDate(d.getDate() - 112); // default 16 weeks for instant helpful preview
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getBabySizeMilestone(weeks) {
  const w = Math.max(4, Math.min(40, Number(weeks) || 4));
  if (w <= 5) return { emoji: '🌱', fruit: 'পোস্তদানা / তিলের দানা', size: 'প্রায় ২ মিমি', note: 'ভ্রূণ তৈরি ও হৃদস্পন্দন শুরু হওয়ার প্রস্তুতি চলছে।' };
  if (w <= 7) return { emoji: '🫐', fruit: 'ব্লুবেরি / ছোট মটরদানা', size: 'প্রায় ১ সেমি', note: 'শিশুর হৃদস্পন্দন (Heartbeat) Dating USG-তে শোনা যেতে পারে।' };
  if (w <= 9) return { emoji: '🍇', fruit: 'আঙুর / জলপাই', size: 'প্রায় ২.৫ সেমি', note: 'হাত, পা ও মুখের গঠন ধীরে ধীরে স্পষ্ট হচ্ছে।' };
  if (w <= 12) return { emoji: '🍋', fruit: 'কাগজি লেবু', size: 'প্রায় ৫.৫ সেমি', note: '১ম ট্রাইমেস্টার প্রায় শেষ — শিশুর সব প্রধান অঙ্গ তৈরি হয়ে গেছে।' };
  if (w <= 15) return { emoji: '🍎', fruit: 'ছোট আপেল', size: 'প্রায় ১০ সেমি', note: 'শিশু হাত-পা নাড়াচাড়া শুরু করেছে এবং হাড় শক্ত হচ্ছে।' };
  if (w <= 18) return { emoji: '🍐', fruit: 'নাশপাতি / বড় আলু', size: 'প্রায় ১৪ সেমি', note: 'শিশুর শ্রবণশক্তি তৈরি হচ্ছে; মায়ের কণ্ঠস্বর শুনতে শুরু করবে।' };
  if (w <= 22) return { emoji: '🍌', fruit: 'কলা / মিষ্টি আম', size: 'প্রায় ২৫–২৭ সেমি', note: 'অ্যানোমালি স্ক্যান (4D USG)-এর সেরা সময়! মা শিশুর নড়াচড়া টের পাবেন।' };
  if (w <= 26) return { emoji: '🌽', fruit: 'ভুট্টার মোচা', size: 'প্রায় ৩৫ সেমি', note: 'শিশুর চোখ খোলা-বন্ধ করা ও ফুসফুসের বিকাশ দ্রুত এগোচ্ছে।' };
  if (w <= 30) return { emoji: '🍆', fruit: 'বড় বেগুন / বাঁধাকপি', size: 'প্রায় ৩৯ সেমি', note: 'শিশুর ওজন দ্রুত বাড়ছে; নিয়মিত শিশুর নড়াচড়া (Kick Count) খেয়াল রাখুন।' };
  if (w <= 34) return { emoji: '🥥', fruit: 'কচি ডাব / আনারস', size: 'প্রায় ৪৫ সেমি', note: 'শিশু ধীরে ধীরে মাথা নিচের দিকে ঘোরানোর প্রস্তুতি নিচ্ছে।' };
  if (w <= 37) return { emoji: '🍈', fruit: 'বড় পেঁপে / বাঙ্গি', size: 'প্রায় ৪৮ সেমি', note: '৩৭ সপ্তাহ পূর্ণ হলে শিশু ফুল-টার্ম — যেকোনো সময় প্রসব ব্যথা শুরু হতে পারে।' };
  return { emoji: '🍉', fruit: 'ছোট তরমুজ', size: 'প্রায় ৫০–৫২ সেমি', note: 'ডেলিভারির জন্য সম্পূর্ণ প্রস্তুত! প্রসব ব্যথা বা পানি ভাঙলে দ্রুত হাসপাতালে আসুন।' };
}

const ANTENATAL_MILESTONES = [
  {
    id: 'm1',
    minWeek: 6,
    maxWeek: 10,
    monthLabel: '২য়–৩য় মাস (সপ্তাহ ৬–১০)',
    title: 'প্রাথমিক চেকআপ ও Dating Scan (USG)',
    usg: 'Early Pregnancy / Dating USG (শিশুর হৃদস্পন্দন ও সঠিক তারিখ নির্ণয়)',
    tests: ['CBC (হিমোগ্লোবিন ও রক্তকণিকা)', 'Blood Group & Rh Typing', 'TSH (থাইরয়েড)', 'HBsAg, VDRL, RBS', 'Urine R/E'],
    tip: 'ফলিক এসিড নিয়মিত খাবেন এবং অভিজ্ঞ মহিলা গাইনি ডাক্তারের তত্ত্বাবধানে প্রথম চেকআপ করান।',
  },
  {
    id: 'm2',
    minWeek: 11,
    maxWeek: 14,
    monthLabel: '৩য়–৪র্থ মাস (সপ্তাহ ১১–১৪)',
    title: 'NT Scan ও ১ম ট্রাইমেস্টার স্ক্রিনিং',
    usg: 'NT Scan USG (শিশুর প্রাথমিক গঠন ও ঝুঁকি যাচাই)',
    tests: ['রক্তচাপ (BP) ও ওজন পর্যবেক্ষণ', 'ডাক্তারের পরামর্শে প্রাথমিক রক্ত পরীক্ষা (যদি বাকি থাকে)'],
    tip: 'বমি ভাব কমতে শুরু করবে; সুষম খাবার ও পর্যাপ্ত পানি পান করুন।',
  },
  {
    id: 'm3',
    minWeek: 18,
    maxWeek: 22,
    monthLabel: '৫ম মাস (সপ্তাহ ১৮–২২)',
    title: 'অ্যানোমালি স্ক্যান (Anomaly Scan / 4D USG)',
    usg: 'Anomaly Scan / 4D Color USG (শিশুর মাথা থেকে পা পর্যন্ত পূর্ণাঙ্গ গঠন পরীক্ষা)',
    tests: ['Urine R/E', 'ডাক্তারের পরামর্শে আয়রন ও ক্যালসিয়াম সাপ্লিমেন্ট'],
    tip: 'পুরো গর্ভাবস্থার সবচেয়ে গুরুত্বপূর্ণ আল্ট্রাসনোগ্রাফি — ১৮ থেকে ২২ সপ্তাহের মধ্যেই করানো জরুরি।',
  },
  {
    id: 'm4',
    minWeek: 24,
    maxWeek: 28,
    monthLabel: '৬ষ্ঠ–৭ম মাস (সপ্তাহ ২৪–২৮)',
    title: 'গর্ভকালীন ডায়াবেটিস (OGTT) ও রক্তস্বল্পতা পরীক্ষা',
    usg: 'প্রয়োজনে ফলো-আপ Pregnancy Profile USG',
    tests: ['OGTT (গর্ভকালীন ডায়াবেটিস স্ক্রিনিং — খালি পেটে)', 'Hb% / CBC (রক্তস্বল্পতা যাচাই)', 'Urine R/E', 'TT টিকা (ডাক্তারের পরামর্শে)'],
    tip: 'অনেক মায়ের গর্ভাবস্থায় সুগার বেড়ে যায় (GDM); OGTT পরীক্ষার আগে ৮–১০ ঘণ্টা খালি পেটে আসতে হবে।',
  },
  {
    id: 'm5',
    minWeek: 32,
    maxWeek: 36,
    monthLabel: '৮ম–৯ম মাস (সপ্তাহ ৩২–৩৬)',
    title: 'গ্রোথ স্ক্যান ও কালার ডপলার (Growth & Doppler USG)',
    usg: 'Pregnancy Profile / Growth Scan ও প্রয়োজনে Color Doppler (শিশুর ওজন, পানির পরিমাণ ও গর্ভফুলের অবস্থান)',
    tests: ['CBC / Hb%', 'Urine R/E', 'রক্তচাপ ও পা ফোলা পর্যবেক্ষণ'],
    tip: 'প্রতিদিন শিশুর নড়াচড়া খেয়াল রাখুন। কম নড়াচড়া মনে হলে দেরি না করে ডাক্তার দেখান।',
  },
  {
    id: 'm6',
    minWeek: 37,
    maxWeek: 40,
    monthLabel: '৯ম–১০ম মাস (সপ্তাহ ৩৭–৪০)',
    title: 'প্রি-ডেলিভারি চেকআপ ও নিরাপদ ডেলিভারি প্রস্তুতি',
    usg: 'Term Pregnancy Profile / Biophysical Profile (BPP)',
    tests: ['সর্বশেষ CBC, Blood Grouping & Cross-matching প্রস্তুতি', 'প্রসবকালীন রক্তচাপ ও ফিটাল হার্ট মনিটরিং'],
    tip: 'নরমাল বা সিজারিয়ান ডেলিভারির জন্য ২৪/৭ লেবার রুম, আধুনিক OT ও NICU সাপোর্টযুক্ত হাসপাতাল বেছে নিন।',
  },
];

export const PREGNANCY_CALC_FAQS = [
  {
    q: 'প্রেগন্যান্সি EDD বা সম্ভাব্য ডেলিভারির তারিখ কীভাবে হিসাব করা হয়?',
    a: 'শেষ মাসিকের প্রথম দিন (LMP) থেকে ২৮০ দিন বা ৪০ সপ্তাহ যোগ করে সম্ভাব্য ডেলিভারির তারিখ (Expected Date of Delivery - EDD) হিসাব করা হয়। আপনার মাসিক চক্র ২৮ দিনের কম বা বেশি হলে সেই অনুযায়ী দিন সমন্বয় করা হয়। তবে ৩৭ থেকে ৪০ সপ্তাহের মধ্যে যেকোনো দিন নিরাপদ ডেলিভারি হতে পারে।',
  },
  {
    q: 'গর্ভাবস্থায় কোন মাসে কোন আল্ট্রাসনোগ্রাফি (USG) করানো সবচেয়ে জরুরি?',
    a: 'সাধারণত পুরো গর্ভাবস্থায় ৪টি আল্ট্রাসনোগ্রাফি সবচেয়ে গুরুত্বপূর্ণ: (১) ৬–৯ সপ্তাহে Dating Scan, (২) ১১–১৩ সপ্তাহে NT Scan, (৩) ১৮–২২ সপ্তাহে Anomaly Scan (4D USG) এবং (৪) ৩২–৩৬ সপ্তাহে Growth/Pregnancy Profile Scan।',
  },
  {
    q: 'চট্টগ্রাম বাকলিয়ায় সম্পূর্ণ পর্দার সাথে মহিলা গাইনি ডাক্তার ও আল্ট্রাসনোগ্রাফি কোথায় করানো যায়?',
    a: 'আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার, বাকলিয়া এক্সেস রোড, চট্টগ্রামে অভিজ্ঞ মহিলা গাইনি ও প্রসূতি বিশেষজ্ঞ এবং মহিলা সনোলজিস্টের মাধ্যমে সম্পূর্ণ পর্দা ও গোপনীয়তার সাথে গর্ভকালীন চেকআপ, 4D USG এবং নরমাল ও সিজারিয়ান ডেলিভারি সেবা প্রদান করা হয়।',
  },
  {
    q: 'আল-আফিয়াহ হসপিটালে কি ২৪/৭ নরমাল ডেলিভারি, সিজারিয়ান ও নবজাতকের NICU সাপোর্ট আছে?',
    a: 'হ্যাঁ, আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রামে ২৪ ঘণ্টা জরুরি প্রসূতি সেবা, অভিজ্ঞ গাইনি সার্জনদের তত্ত্বাবধানে নিরাপদ নরমাল ও সিজারিয়ান ডেলিভারি, আধুনিক অপারেশন থিয়েটার (OT) এবং নবজাতকের জরুরি পরিচর্যার জন্য আধুনিক NICU ব্যবস্থা রয়েছে।',
  },
  {
    q: 'গর্ভবতী মায়েদের রক্ত পরীক্ষার জন্য কি বাসা থেকে হোম স্যাম্পল কালেকশন সুবিধা আছে?',
    a: 'হ্যাঁ, গর্ভবতী মায়েদের কষ্ট কমাতে চট্টগ্রাম শহরে আমাদের দক্ষ টেকনিশিয়ানরা বাসায় গিয়ে নিরাপদে CBC, OGTT, TSH, Urine R/E সহ প্রয়োজনীয় ল্যাব পরীক্ষার স্যাম্পল সংগ্রহ করেন। কল করুন: ০১৮৯৮-৭৯২৩০৫।',
  },
];

function isGynaeDepartment(dept) {
  const txt = `${dept?.name || ''} ${dept?.nameEn || ''} ${dept?.slug || ''}`.toLowerCase();
  return /গাইনি|গাইনী|প্রসূতি|gynae|gyne|obstetric|obs|maternity/.test(txt);
}

export default function PregnancyCalculatorPage() {
  const [inputMode, setInputMode] = useState('lmp'); // 'lmp' | 'weeks'
  const [lmpDate, setLmpDate] = useState(getDefaultLmpDateStr);
  const [cycleLength, setCycleLength] = useState(28);
  const [knownWeeks, setKnownWeeks] = useState(16);
  const [knownDays, setKnownDays] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);

  const [gynaeDoctors, setGynaeDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);

  useEffect(() => {
    applyPageSEO({
      title: 'প্রেগন্যান্সি EDD ক্যালকুলেটর (ডেলিভারি ডেট ও USG গাইড) | আল-আফিয়াহ হসপিটাল, চট্টগ্রাম',
      description:
        'ফ্রি বাংলা প্রেগন্যান্সি EDD ক্যালকুলেটর: শেষ মাসিকের তারিখ দিয়ে সম্ভাব্য ডেলিভারির তারিখ, বর্তমান সপ্তাহ, শিশুর আকার এবং মাসভিত্তিক আল্ট্রাসনোগ্রাফি (USG) ও পরীক্ষার গাইড জানুন। চট্টগ্রাম বাকলিয়ায় মহিলা গাইনি ডাক্তারের সিরিয়াল বুক করুন।',
      path: '/pregnancy-calculator',
      keywords:
        'pregnancy edd calculator bangla, delivery date calculator chattogram, গর্ভাবস্থার তারিখ হিসাব, সম্ভাব্য ডেলিভারি তারিখ, প্রেগন্যান্সি ক্যালকুলেটর বাংলা, চট্টগ্রামে নরমাল ডেলিভারি হাসপাতাল, মহিলা গাইনি ডাক্তার বাকলিয়া চট্টগ্রাম, আল-আফিয়াহ হসপিটাল',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'MedicalWebPage',
            name: 'প্রেগন্যান্সি EDD ক্যালকুলেটর — সম্ভাব্য ডেলিভারি তারিখ ও USG গাইড',
            url: `${SITE_ORIGIN}/pregnancy-calculator`,
            inLanguage: 'bn-BD',
            about: {
              '@type': 'MedicalCondition',
              name: 'Pregnancy & Antenatal Care',
            },
            publisher: {
              '@type': 'Hospital',
              name: 'আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার লিঃ',
              url: SITE_ORIGIN,
              telephone: '+8801886776512',
              address: {
                '@type': 'PostalAddress',
                streetAddress: 'বাকলিয়া এক্সেস রোড, বাকলিয়া',
                addressLocality: 'চট্টগ্রাম',
                addressCountry: 'BD',
              },
            },
          },
          {
            '@type': 'FAQPage',
            mainEntity: PREGNANCY_CALC_FAQS.map((item) => ({
              '@type': 'Question',
              name: item.q,
              acceptedAnswer: { '@type': 'Answer', text: item.a },
            })),
          },
        ],
      },
    });
  }, []);

  // Load live Gynae & Obstetrics doctors from Firestore
  useEffect(() => {
    let active = true;
    getDocs(collection(db, 'hospitals', HOSPITAL_ID, 'departments'))
      .then((snap) => {
        if (!active) return;
        const docs = [];
        snap.docs.forEach((d) => {
          const dept = { id: d.id, ...d.data() };
          if (isGynaeDepartment(dept) && Array.isArray(dept.doctors)) {
            dept.doctors.forEach((docItem) => {
              if (docItem && docItem.name && docItem.isActive !== false) {
                docs.push({ ...docItem, deptName: dept.name || 'গাইনি ও প্রসূতি বিভাগ' });
              }
            });
          }
        });
        setGynaeDoctors(docs);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingDoctors(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Core Pregnancy Calculation
  const calc = useMemo(() => {
    const today = new Date();
    const todayMid = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    let effectiveLmp = null;
    let cycleOffset = 0;

    if (inputMode === 'lmp') {
      if (!lmpDate) return null;
      const parts = lmpDate.split('-').map(Number);
      if (parts.length !== 3) return null;
      const parsed = new Date(parts[0], parts[1] - 1, parts[2]);
      if (Number.isNaN(parsed.getTime())) return null;
      cycleOffset = (Number(cycleLength) || 28) - 28;
      effectiveLmp = addDays(parsed, cycleOffset);
    } else {
      const w = Math.max(1, Math.min(41, Number(knownWeeks) || 1));
      const d = Math.max(0, Math.min(6, Number(knownDays) || 0));
      const totalDaysPassed = w * 7 + d;
      effectiveLmp = addDays(todayMid, -totalDaysPassed);
    }

    const edd = addDays(effectiveLmp, 280);
    const conceptionDate = addDays(effectiveLmp, 14);
    const windowStart = addDays(effectiveLmp, 37 * 7); // 37w full-term
    const windowEnd = addDays(effectiveLmp, 40 * 7); // 40w EDD

    const diffDays = Math.floor((todayMid - effectiveLmp) / (1000 * 60 * 60 * 24));
    const clampedDays = Math.max(0, Math.min(294, diffDays));
    const weeks = Math.floor(clampedDays / 7);
    const days = clampedDays % 7;
    const daysLeft = Math.max(0, Math.ceil((edd - todayMid) / (1000 * 60 * 60 * 24)));
    const progressPct = Math.max(0, Math.min(100, Math.round((clampedDays / 280) * 100)));
    const monthNumber = Math.max(1, Math.min(10, Math.floor(weeks / 4) + 1));

    let trimesterStep = 1;
    let trimesterLabel = '১ম ট্রাইমেস্টার (সপ্তাহ ১–১২)';
    if (weeks >= 13 && weeks <= 27) {
      trimesterStep = 2;
      trimesterLabel = '২য় ট্রাইমেস্টার (সপ্তাহ ১৩–২৭)';
    } else if (weeks >= 28) {
      trimesterStep = 3;
      trimesterLabel = '৩য় ট্রাইমেস্টার (সপ্তাহ ২৮–৪০)';
    }

    const baby = getBabySizeMilestone(weeks);

    const timeline = ANTENATAL_MILESTONES.map((m) => {
      const startTarget = addDays(effectiveLmp, m.minWeek * 7);
      const endTarget = addDays(effectiveLmp, m.maxWeek * 7);
      let state = 'upcoming';
      if (weeks > m.maxWeek) state = 'passed';
      else if (weeks >= m.minWeek && weeks <= m.maxWeek) state = 'active';
      return {
        ...m,
        state,
        targetDateRange: `${formatDateBn(startTarget, false)} – ${formatDateBn(endTarget, false)}`,
      };
    });

    return {
      effectiveLmp,
      edd,
      eddFormatted: formatDateBn(edd, true),
      conceptionFormatted: formatDateBn(conceptionDate, false),
      deliveryWindow: `${formatDateBn(windowStart, false)} থেকে ${formatDateBn(windowEnd, false)}`,
      weeks,
      days,
      daysLeft,
      progressPct,
      monthNumber,
      trimesterStep,
      trimesterLabel,
      baby,
      timeline,
      isFutureLmp: diffDays < 0,
    };
  }, [inputMode, lmpDate, cycleLength, knownWeeks, knownDays]);

  const handleShareWhatsApp = () => {
    if (!calc) return;
    const activeMilestone =
      calc.timeline.find((t) => t.state === 'active') ||
      calc.timeline.find((t) => t.state === 'upcoming');

    const msg = [
      '🤰 *আমার প্রেগন্যান্সি ও ডেলিভারি প্ল্যান*',
      '🏥 আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার, বাকলিয়া এক্সেস রোড, চট্টগ্রাম',
      '━━━━━━━━━━━━━━━━━━',
      `📅 সম্ভাব্য ডেলিভারির তারিখ (EDD): *${calc.eddFormatted}*`,
      `🕒 বর্তমান গর্ভাবস্থা: *${toBengaliDigits(calc.weeks)} সপ্তাহ ${toBengaliDigits(calc.days)} দিন* (${calc.trimesterLabel})`,
      `⏳ ডেলিভারির বাকি: প্রায় *${toBengaliDigits(calc.daysLeft)} দিন*`,
      `${calc.baby.emoji} শিশুর আনুমানিক আকার: ${calc.baby.fruit} (${calc.baby.size})`,
      activeMilestone ? `🩺 পরবর্তী/জরুরি পরীক্ষা: ${activeMilestone.title} (${activeMilestone.usg})` : '',
      '',
      '👩‍⚕️ মহিলা গাইনি ডাক্তারের সিরিয়াল: 01886-776512',
      '🏠 হোম স্যাম্পল ও 4D USG: 01898-792305',
      `🌐 ${SITE_ORIGIN}/pregnancy-calculator`,
    ]
      .filter(Boolean)
      .join('\n');

    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <DiagnosticLayout activeNav="pregnancy">
      <div
        style={{
          background: 'linear-gradient(180deg, #fdf2f8 0%, #f0fdfa 45%, #f8fafc 100%)',
          padding: '28px 16px 56px',
          fontFamily: "'Tiro Bangla', 'Hind Siliguri', 'Noto Sans Bengali', system-ui, sans-serif",
        }}
      >
        <div style={{ maxWidth: 1120, margin: '0 auto' }}>
          {/* Hero Header */}
          <div style={{ textAlign: 'center', maxWidth: 780, margin: '0 auto 28px' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                padding: '6px 14px',
                borderRadius: 999,
                background: '#fce7f3',
                border: '1px solid #fbcfe8',
                color: '#9d174d',
                fontSize: 13,
                fontWeight: 800,
                marginBottom: 12,
              }}
            >
              <Baby size={16} /> ফ্রি বাংলা প্রেগন্যান্সি ক্যালকুলেটর ও মা-শিশু গাইড
            </div>
            <h1
              style={{
                margin: 0,
                fontSize: 'clamp(25px, 4vw, 38px)',
                fontWeight: 800,
                color: '#0F2942',
                lineHeight: 1.3,
              }}
            >
              সম্ভাব্য ডেলিভারির তারিখ (EDD) ও মাসভিত্তিক{' '}
              <span style={{ color: '#B8256E' }}>USG ও পরীক্ষার গাইড</span>
            </h1>
            <p style={{ margin: '10px 0 0', fontSize: 15.5, color: '#475569', lineHeight: 1.7 }}>
              শেষ মাসিকের প্রথম তারিখ দিন — সাথে সাথে জানুন আপনার সম্ভাব্য ডেলিভারির তারিখ, বর্তমান সপ্তাহ, শিশুর বিকাশ এবং কোন মাসে কোন আল্ট্রাসনোগ্রাফি (USG) ও পরীক্ষা জরুরি।
            </p>
          </div>

          {/* Main 2-Column Interactive Calculator */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(340px, 100%), 1fr))',
              gap: 20,
              alignItems: 'start',
              marginBottom: 30,
            }}
          >
            {/* Left Card: Inputs */}
            <div style={surfaceCard}>
              <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
                <button
                  type="button"
                  onClick={() => setInputMode('lmp')}
                  style={{
                    flex: 1,
                    padding: '10px 12px',
                    borderRadius: 12,
                    border: `1.5px solid ${inputMode === 'lmp' ? '#B8256E' : '#cbd5e1'}`,
                    background: inputMode === 'lmp' ? '#fdf2f8' : '#ffffff',
                    color: inputMode === 'lmp' ? '#9d174d' : '#475569',
                    fontWeight: 800,
                    fontSize: 13.5,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  📅 শেষ মাসিকের তারিখ (LMP)
                </button>
                <button
                  type="button"
                  onClick={() => setInputMode('weeks')}
                  style={{
                    flex: 1,
                    padding: '10px 12px',
                    borderRadius: 12,
                    border: `1.5px solid ${inputMode === 'weeks' ? '#0D7C73' : '#cbd5e1'}`,
                    background: inputMode === 'weeks' ? '#f0fdfa' : '#ffffff',
                    color: inputMode === 'weeks' ? '#0D7C73' : '#475569',
                    fontWeight: 800,
                    fontSize: 13.5,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  🕒 বর্তমান সপ্তাহ জানি
                </button>
              </div>

              {inputMode === 'lmp' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div>
                    <label style={labelStyle}>
                      <Calendar size={15} color="#B8256E" /> শেষ মাসিক শুরু হওয়ার প্রথম দিন (LMP)
                    </label>
                    <input
                      type="date"
                      value={lmpDate}
                      onChange={(e) => setLmpDate(e.target.value)}
                      style={inputStyle}
                    />
                    <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
                      আপনার সর্বশেষ পিরিয়ড যে তারিখে শুরু হয়েছিল সেটি নির্বাচন করুন।
                    </div>
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <label style={{ ...labelStyle, marginBottom: 0 }}>মাসিক চক্রের গড় দৈর্ঘ্য</label>
                      <span
                        style={{
                          padding: '3px 10px',
                          borderRadius: 999,
                          background: '#f0fdfa',
                          color: '#0D7C73',
                          fontWeight: 800,
                          fontSize: 13,
                        }}
                      >
                        {toBengaliDigits(cycleLength)} দিন
                      </span>
                    </div>
                    <input
                      type="range"
                      min={21}
                      max={35}
                      value={cycleLength}
                      onChange={(e) => setCycleLength(Number(e.target.value))}
                      style={{ width: '100%', accentColor: '#B8256E' }}
                    />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: '#64748b' }}>
                      <span>২১ দিন</span>
                      <span>২৮ দিন (স্বাভাবিক)</span>
                      <span>৩৫ দিন</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={labelStyle}>বর্তমান সপ্তাহ (১–৪০)</label>
                    <input
                      type="number"
                      min={1}
                      max={40}
                      value={knownWeeks}
                      onChange={(e) => setKnownWeeks(Math.max(1, Math.min(40, Number(e.target.value) || 1)))}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>অতিরিক্ত দিন (০–৬)</label>
                    <input
                      type="number"
                      min={0}
                      max={6}
                      value={knownDays}
                      onChange={(e) => setKnownDays(Math.max(0, Math.min(6, Number(e.target.value) || 0)))}
                      style={inputStyle}
                    />
                  </div>
                  <div style={{ gridColumn: '1 / -1', fontSize: 12, color: '#64748b' }}>
                    আগের আল্ট্রাসনোগ্রাফি (USG) রিপোর্টে যত সপ্তাহ ও দিন লেখা আছে সেটি বসালে সহজেই সম্ভাব্য ডেলিভারির তারিখ বের হবে।
                  </div>
                </div>
              )}

              {/* Quick Maternity Trust Badges */}
              <div
                style={{
                  marginTop: 18,
                  padding: 14,
                  borderRadius: 14,
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div style={{ fontSize: 13.5, fontWeight: 800, color: '#0F2942' }}>
                  <MapAddressLink variant="light" compact>
                    আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রাম
                  </MapAddressLink>
                </div>
                <div style={{ fontSize: 12.5, color: '#334155', display: 'flex', alignItems: 'center', gap: 7 }}>
                  <ShieldCheck size={15} color="#0D7C73" /> সম্পূর্ণ পর্দার সাথে মহিলা গাইনি বিশেষজ্ঞ ও মহিলা সনোলজিস্ট
                </div>
                <div style={{ fontSize: 12.5, color: '#334155', display: 'flex', alignItems: 'center', gap: 7 }}>
                  <HeartPulse size={15} color="#B8256E" /> ২৪/৭ নরমাল ও সিজারিয়ান ডেলিভারি + নবজাতকের NICU সাপোর্ট
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
                  <Link
                    to="/department/gynecology"
                    style={{
                      flex: '1 1 150px',
                      padding: '9px 12px',
                      borderRadius: 10,
                      background: '#B8256E',
                      color: '#fff',
                      fontWeight: 800,
                      fontSize: 13,
                      textDecoration: 'none',
                      textAlign: 'center',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 5,
                    }}
                  >
                    <Stethoscope size={15} /> গাইনি সিরিয়াল নিন
                  </Link>
                  <Link
                    to="/home-sample-collection"
                    style={{
                      flex: '1 1 150px',
                      padding: '9px 12px',
                      borderRadius: 10,
                      background: '#0D7C73',
                      color: '#fff',
                      fontWeight: 800,
                      fontSize: 13,
                      textDecoration: 'none',
                      textAlign: 'center',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 5,
                    }}
                  >
                    <FlaskConical size={15} /> বাসা থেকে টেস্ট
                  </Link>
                </div>
              </div>
            </div>

            {/* Right Card: Live Result Dashboard */}
            {calc && (
              <div
                style={{
                  ...surfaceCard,
                  background: 'linear-gradient(155deg, #ffffff 0%, #fff5f9 100%)',
                  border: '1.5px solid #fbcfe8',
                }}
              >
                {calc.isFutureLmp && (
                  <div
                    style={{
                      padding: '10px 12px',
                      borderRadius: 10,
                      background: '#fef2f2',
                      border: '1px solid #fecaca',
                      color: '#b91c1c',
                      fontSize: 13,
                      fontWeight: 700,
                      marginBottom: 12,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <AlertCircle size={15} /> অনুগ্রহ করে আজকের আগের একটি শেষ মাসিকের তারিখ দিন।
                  </div>
                )}

                {/* Highlight EDD Banner */}
                <div
                  style={{
                    background: 'linear-gradient(135deg, #9d174d 0%, #B8256E 55%, #0D7C73 100%)',
                    borderRadius: 16,
                    padding: '18px 20px',
                    color: '#ffffff',
                    marginBottom: 16,
                  }}
                >
                  <div style={{ fontSize: 12.5, fontWeight: 700, opacity: 0.92 }}>
                    ✨ সম্ভাব্য ডেলিভারির তারিখ (Expected Due Date - EDD)
                  </div>
                  <div style={{ fontSize: 'clamp(21px, 3vw, 28px)', fontWeight: 800, marginTop: 4 }}>
                    {calc.eddFormatted}
                  </div>
                  <div style={{ fontSize: 12.5, marginTop: 6, color: '#fce7f3' }}>
                    নিরাপদ নরমাল ডেলিভারির সম্ভাব্য সময়সীমা (৩৭–৪০ সপ্তাহ): <strong>{calc.deliveryWindow}</strong>
                  </div>
                </div>

                {/* Progress & Gestation Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 14 }}>
                  <div style={miniStat}>
                    <div style={miniLabel}>বর্তমান গর্ভাবস্থা</div>
                    <div style={{ fontSize: 17, fontWeight: 800, color: '#B8256E' }}>
                      {toBengaliDigits(calc.weeks)} সপ্তাহ {toBengaliDigits(calc.days)} দিন
                    </div>
                  </div>
                  <div style={miniStat}>
                    <div style={miniLabel}>চলমান মাস</div>
                    <div style={{ fontSize: 17, fontWeight: 800, color: '#0F2942' }}>
                      {toBengaliDigits(calc.monthNumber)}ম মাস
                    </div>
                  </div>
                  <div style={miniStat}>
                    <div style={miniLabel}>ডেলিভারির বাকি</div>
                    <div style={{ fontSize: 17, fontWeight: 800, color: '#0D7C73' }}>
                      {toBengaliDigits(calc.daysLeft)} দিন
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 700, color: '#334155', marginBottom: 5 }}>
                    <span>{calc.trimesterLabel}</span>
                    <span>{toBengaliDigits(calc.progressPct)}% সম্পন্ন</span>
                  </div>
                  <div style={{ height: 10, borderRadius: 999, background: '#e2e8f0', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${calc.progressPct}%`,
                        height: '100%',
                        borderRadius: 999,
                        background: 'linear-gradient(90deg, #B8256E 0%, #0D7C73 100%)',
                        transition: 'width 0.35s ease',
                      }}
                    />
                  </div>
                </div>

                {/* Baby Growth Milestone Card */}
                <div
                  style={{
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: 14,
                    padding: '13px 15px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    marginBottom: 16,
                  }}
                >
                  <div
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: 14,
                      background: '#fdf2f8',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 32,
                      flexShrink: 0,
                    }}
                  >
                    {calc.baby.emoji}
                  </div>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#9d174d' }}>
                      এই সপ্তাহে শিশুর আনুমানিক আকার ({calc.baby.size})
                    </div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: '#0F2942' }}>
                      প্রায় একটি {calc.baby.fruit}-এর মতো
                    </div>
                    <div style={{ fontSize: 12.5, color: '#475569', marginTop: 2 }}>{calc.baby.note}</div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={handleShareWhatsApp}
                    style={{
                      flex: '1 1 180px',
                      padding: '11px 14px',
                      borderRadius: 12,
                      border: 'none',
                      background: '#16a34a',
                      color: '#fff',
                      fontWeight: 800,
                      fontSize: 13.5,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 7,
                      fontFamily: 'inherit',
                    }}
                  >
                    <MessageCircle size={16} /> WhatsApp-এ প্ল্যান সেভ/শেয়ার
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    style={{
                      padding: '11px 14px',
                      borderRadius: 12,
                      border: '1.5px solid #cbd5e1',
                      background: '#ffffff',
                      color: '#0F2942',
                      fontWeight: 800,
                      fontSize: 13.5,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      fontFamily: 'inherit',
                    }}
                  >
                    <Printer size={15} /> প্রিন্ট / PDF
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Personalized Week-by-Week USG & Antenatal Test Timeline */}
          {calc && (
            <section style={{ ...surfaceCard, marginBottom: 30 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 18 }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#0F2942', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Sparkles size={21} color="#B8256E" /> আপনার মাসভিত্তিক আল্ট্রাসনোগ্রাফি (USG) ও পরীক্ষার রোডম্যাপ
                  </h2>
                  <p style={{ margin: '4px 0 0', fontSize: 13.5, color: '#64748b' }}>
                    আপনার দেওয়া তারিখ অনুযায়ী প্রতিটি পরীক্ষার সম্ভাব্য সময়সীমা স্বয়ংক্রিয়ভাবে হিসাব করা হয়েছে।
                  </p>
                </div>
                <Link
                  to="/tests"
                  style={{
                    padding: '8px 14px',
                    borderRadius: 10,
                    border: '1.5px solid #0D7C73',
                    color: '#0D7C73',
                    fontWeight: 800,
                    fontSize: 13,
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                  }}
                >
                  সকল পরীক্ষার তালিকা <ArrowRight size={14} />
                </Link>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(310px, 100%), 1fr))', gap: 14 }}>
                {calc.timeline.map((step) => {
                  const isActive = step.state === 'active';
                  const isPassed = step.state === 'passed';
                  return (
                    <div
                      key={step.id}
                      style={{
                        borderRadius: 15,
                        padding: 16,
                        border: `1.5px solid ${isActive ? '#B8256E' : isPassed ? '#bbf7d0' : '#e2e8f0'}`,
                        background: isActive ? '#fdf2f8' : isPassed ? '#f0fdf4' : '#ffffff',
                        position: 'relative',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 12, fontWeight: 800, color: '#0F2942' }}>{step.monthLabel}</span>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 800,
                            padding: '3px 9px',
                            borderRadius: 999,
                            background: isActive ? '#B8256E' : isPassed ? '#16a34a' : '#e2e8f0',
                            color: isActive || isPassed ? '#ffffff' : '#475569',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                          }}
                        >
                          {isActive ? (
                            <>
                              <Clock size={11} /> এখনই জরুরি!
                            </>
                          ) : isPassed ? (
                            <>
                              <CheckCircle2 size={11} /> সময় পার হয়েছে
                            </>
                          ) : (
                            'আসন্ন ধাপ'
                          )}
                        </span>
                      </div>

                      <h3 style={{ margin: '0 0 6px', fontSize: 16, fontWeight: 800, color: '#0F2942' }}>
                        {step.title}
                      </h3>
                      <div style={{ fontSize: 12, fontWeight: 700, color: '#0D7C73', marginBottom: 8 }}>
                        📅 আপনার সম্ভাব্য তারিখ: {step.targetDateRange}
                      </div>
                      <div style={{ fontSize: 13, color: '#1e293b', marginBottom: 8, lineHeight: 1.5 }}>
                        <strong>আল্ট্রাসনোগ্রাফি:</strong> {step.usg}
                      </div>
                      <ul style={{ margin: '0 0 8px', paddingLeft: 18, fontSize: 12.5, color: '#334155', lineHeight: 1.6 }}>
                        {step.tests.map((t) => (
                          <li key={t}>{t}</li>
                        ))}
                      </ul>
                      <div style={{ fontSize: 12, color: '#64748b', background: 'rgba(255,255,255,0.75)', padding: '7px 9px', borderRadius: 8 }}>
                        💡 {step.tip}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Live Al-Afiyah Gynae & Obstetrics Specialists */}
          <section style={{ ...surfaceCard, marginBottom: 30 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#0F2942', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Stethoscope size={21} color="#0D7C73" /> আল-আফিয়াহর গাইনি ও প্রসূতি বিশেষজ্ঞ ডাক্তারবৃন্দ
                </h2>
                <p style={{ margin: '4px 0 0', fontSize: 13.5, color: '#64748b' }}>
                  চট্টগ্রাম বাকলিয়ায় অভিজ্ঞ মহিলা গাইনি বিশেষজ্ঞের চেম্বারে ১-ক্লিকে অনলাইন সিরিয়াল বুক করুন।
                </p>
              </div>
              <Link
                to="/department/gynecology"
                style={{
                  padding: '8px 14px',
                  borderRadius: 10,
                  background: '#0F2942',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: 13,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                সব গাইনি ডাক্তার দেখুন <ArrowRight size={14} />
              </Link>
            </div>

            {loadingDoctors ? (
              <div style={{ textAlign: 'center', padding: 24, color: '#64748b' }}>গাইনি ডাক্তারদের তালিকা লোড হচ্ছে...</div>
            ) : gynaeDoctors.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 24, background: '#f8fafc', borderRadius: 12 }}>
                <Link to="/booking" style={{ color: '#0D7C73', fontWeight: 800, textDecoration: 'none' }}>
                  অনলাইন গাইনি ডাক্তারের সিরিয়াল বুক করতে এখানে ক্লিক করুন →
                </Link>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(270px, 100%), 1fr))', gap: 14 }}>
                {gynaeDoctors.slice(0, 6).map((docItem) => (
                  <div
                    key={docItem.id || docItem.name}
                    style={{
                      border: '1px solid #e2e8f0',
                      borderRadius: 14,
                      padding: 15,
                      background: '#ffffff',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: 10,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 16, fontWeight: 800, color: '#0F2942' }}>{docItem.name}</div>
                      {docItem.quals && (
                        <div style={{ fontSize: 12.5, color: '#475569', marginTop: 3, lineHeight: 1.5 }}>{docItem.quals}</div>
                      )}
                      {docItem.specialty && (
                        <div style={{ fontSize: 12.5, color: '#B8256E', fontWeight: 700, marginTop: 4 }}>{docItem.specialty}</div>
                      )}
                      {docItem.workplace && (
                        <div style={{ fontSize: 12, color: '#64748b', marginTop: 3 }}>{docItem.workplace}</div>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: 8 }}>
                      <Link
                        to={docItem.id ? `/booking/${docItem.id}` : '/booking'}
                        style={{
                          flex: 1,
                          padding: '9px 12px',
                          borderRadius: 10,
                          background: '#0D7C73',
                          color: '#ffffff',
                          fontWeight: 800,
                          fontSize: 13,
                          textDecoration: 'none',
                          textAlign: 'center',
                        }}
                      >
                        সিরিয়াল নিন →
                      </Link>
                      {docItem.id && (
                        <Link
                          to={`/dr/${docItem.id}`}
                          style={{
                            padding: '9px 12px',
                            borderRadius: 10,
                            border: '1px solid #cbd5e1',
                            background: '#f8fafc',
                            color: '#0F2942',
                            fontWeight: 700,
                            fontSize: 13,
                            textDecoration: 'none',
                          }}
                        >
                          প্রোফাইল
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 24/7 Emergency Maternity & Helpline CTA */}
          <div
            style={{
              background: 'linear-gradient(135deg, #0F2942 0%, #0D7C73 100%)',
              borderRadius: 18,
              padding: '22px 24px',
              color: '#ffffff',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 14,
              marginBottom: 30,
            }}
          >
            <div>
              <div style={{ fontSize: 19, fontWeight: 800 }}>
                চট্টগ্রামে নিরাপদ নরমাল ও সিজারিয়ান ডেলিভারি এবং ২৪/৭ NICU সাপোর্ট
              </div>
              <div style={{ fontSize: 14, color: '#ccfbf1', marginTop: 6, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                <MapAddressLink variant="dark" compact>
                  আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রাম
                </MapAddressLink>
                <span>• জরুরি প্রসূতি সেবা ও হোম স্যাম্পল কালেকশন</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <a
                href="tel:01886776512"
                style={{
                  padding: '10px 16px',
                  borderRadius: 12,
                  background: '#ffffff',
                  color: '#0F2942',
                  fontWeight: 800,
                  fontSize: 14,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <PhoneCall size={16} color="#0D7C73" /> সিরিয়াল: ০১৮৮৬-৭৭৬৫১২
              </a>
              <Link
                to="/pregnancy-care"
                style={{
                  padding: '10px 16px',
                  borderRadius: 12,
                  border: '1.5px solid rgba(255,255,255,0.45)',
                  background: 'rgba(255,255,255,0.14)',
                  color: '#ffffff',
                  fontWeight: 800,
                  fontSize: 14,
                  textDecoration: 'none',
                }}
              >
                প্রেগন্যান্সি কেয়ার অ্যাপ →
              </Link>
            </div>
          </div>

          {/* SEO & ChatGPT FAQ Accordion */}
          <section style={surfaceCard}>
            <h2 style={{ margin: '0 0 14px', fontSize: 21, fontWeight: 800, color: '#0F2942' }}>
              ❓ প্রেগন্যান্সি ক্যালকুলেটর ও ডেলিভারি সম্পর্কিত সাধারণ প্রশ্নোত্তর
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {PREGNANCY_CALC_FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    style={{
                      border: '1px solid #e2e8f0',
                      borderRadius: 12,
                      overflow: 'hidden',
                      background: isOpen ? '#f8fafc' : '#ffffff',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      style={{
                        width: '100%',
                        padding: '13px 15px',
                        border: 'none',
                        background: 'transparent',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 10,
                        textAlign: 'left',
                        fontSize: 15,
                        fontWeight: 800,
                        color: '#0F2942',
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                      }}
                    >
                      <span>{item.q}</span>
                      {isOpen ? <ChevronUp size={18} color="#0D7C73" /> : <ChevronDown size={18} color="#64748b" />}
                    </button>
                    {isOpen && (
                      <div style={{ padding: '0 15px 14px', fontSize: 14, color: '#334155', lineHeight: 1.7 }}>
                        <LinkedPhoneText text={item.a} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </DiagnosticLayout>
  );
}

const surfaceCard = {
  background: '#ffffff',
  border: '1px solid #e2e8f0',
  borderRadius: 20,
  padding: 20,
  boxShadow: '0 10px 28px rgba(15,41,66,0.05)',
};

const labelStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 6,
  fontSize: 13.5,
  fontWeight: 800,
  color: '#0F2942',
  marginBottom: 6,
};

const inputStyle = {
  width: '100%',
  padding: '11px 12px',
  borderRadius: 11,
  border: '1.5px solid #cbd5e1',
  fontSize: 15,
  fontWeight: 700,
  color: '#0F2942',
  background: '#ffffff',
  boxSizing: 'border-box',
  fontFamily: 'inherit',
};

const miniStat = {
  background: '#ffffff',
  border: '1px solid #e2e8f0',
  borderRadius: 12,
  padding: '10px 11px',
  textAlign: 'center',
};

const miniLabel = {
  fontSize: 11.5,
  fontWeight: 700,
  color: '#64748b',
  marginBottom: 3,
};
