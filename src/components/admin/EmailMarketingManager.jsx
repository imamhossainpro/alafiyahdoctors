// src/components/admin/EmailMarketingManager.jsx
// ==================================================
// ✉️ Al-Afiyah Email Marketing & Subscriber CRM
// ==================================================
// ✅ Auto-collects all Email/Gmail logged-in users from Firestore
// ✅ Branded Bengali HTML email templates + live preview
// ✅ Supports Brevo (300 free/day) & Resend (100 free/day)
// ✅ 1-click CSV export + Test Email + Unsubscribe protection
// ==================================================
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Mail,
  Send,
  Users,
  Settings,
  Download,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Search,
  Sparkles,
  History,
  Save,
  ExternalLink,
} from 'lucide-react';
import { getAuthHeaders } from '../../utils/authHeader';

const TEMPLATE_CATEGORIES = [
  { id: 'all', label: 'সব টেমপ্লেট' },
  { id: 'camp', label: '🏥 মেডিকেল ক্যাম্প' },
  { id: 'offer', label: '🎁 অফার ও ডিসকাউন্ট' },
  { id: 'festival', label: '🌙 ঈদ ও রমজান' },
  { id: 'promo', label: '🩺 প্রোমোশনাল ও সেবা' },
];

const EMAIL_THEME_STYLES = {
  emerald: {
    label: '🏥 হসপিটাল এমিরাল্ড',
    topBar: '#14B8A6',
    headerBg: 'linear-gradient(135deg,#081C2D 0%,#0D6E66 60%,#0F2942 100%)',
    subText: '#99f6e4',
    badgeBg: 'rgba(255,255,255,0.14)',
    badgeBorder: 'rgba(153,246,228,0.48)',
    badgeColor: '#ecfeff',
    accentBg: '#f0fdfa',
    accentBorder: '#99f6e4',
    accentLabel: 'গুরুত্বপূর্ণ তথ্য ও সুবিধাসমূহ',
    accentText: '#0f5132',
    ctaBg: '#0D7C73',
    greetingColor: '#0F2942',
  },
  camp: {
    label: '⛺ ফ্রি ক্যাম্প গ্রিন',
    topBar: '#34D399',
    headerBg: 'linear-gradient(135deg,#052E16 0%,#047857 58%,#065F46 100%)',
    subText: '#a7f3d0',
    badgeBg: 'rgba(255,255,255,0.16)',
    badgeBorder: 'rgba(167,243,208,0.58)',
    badgeColor: '#ecfdf5',
    accentBg: '#ecfdf5',
    accentBorder: '#6ee7b7',
    accentLabel: 'ক্যাম্পের সময়সূচি ও বিশেষ সুবিধা',
    accentText: '#065f46',
    ctaBg: '#059669',
    greetingColor: '#064e3b',
  },
  offer: {
    label: '🎁 স্পেশাল অফার গোল্ড',
    topBar: '#FBBF24',
    headerBg: 'linear-gradient(135deg,#451A03 0%,#B45309 55%,#D97706 100%)',
    subText: '#fde68a',
    badgeBg: 'rgba(255,255,255,0.16)',
    badgeBorder: 'rgba(253,230,138,0.65)',
    badgeColor: '#fffbeb',
    accentBg: '#fffbeb',
    accentBorder: '#fcd34d',
    accentLabel: 'সীমিত সময়ের বিশেষ অফার বিবরণ',
    accentText: '#92400e',
    ctaBg: '#D97706',
    greetingColor: '#78350f',
  },
  ramadan: {
    label: '🌙 পবিত্র রমজান',
    topBar: '#F59E0B',
    headerBg: 'linear-gradient(135deg,#042F2E 0%,#0F2942 52%,#0D6E66 100%)',
    subText: '#fde68a',
    badgeBg: 'rgba(251,191,36,0.2)',
    badgeBorder: 'rgba(251,191,36,0.68)',
    badgeColor: '#fef3c7',
    accentBg: '#fffbeb',
    accentBorder: '#f59e0b',
    accentLabel: 'রমজানে স্বাস্থ্য পরামর্শ ও ২৪/৭ সেবা',
    accentText: '#92400e',
    ctaBg: '#0F766E',
    greetingColor: '#064E3B',
  },
  eid: {
    label: '✨ ঈদ মোবারক',
    topBar: '#FACC15',
    headerBg: 'linear-gradient(135deg,#1E1B4B 0%,#0F4C5C 52%,#0D7C73 100%)',
    subText: '#fde68a',
    badgeBg: 'rgba(251,191,36,0.22)',
    badgeBorder: 'rgba(253,224,71,0.72)',
    badgeColor: '#fef9c3',
    accentBg: '#fefce8',
    accentBorder: '#facc15',
    accentLabel: 'ঈদের ছুটিতেও ২৪/৭ জরুরি চিকিৎসাসেবা',
    accentText: '#854d0e',
    ctaBg: '#B45309',
    greetingColor: '#1E1B4B',
  },
  maternal: {
    label: '🎀 মা ও শিশু রোজ',
    topBar: '#F472B6',
    headerBg: 'linear-gradient(135deg,#500724 0%,#9D174D 58%,#BE185D 100%)',
    subText: '#fbcfe8',
    badgeBg: 'rgba(255,255,255,0.16)',
    badgeBorder: 'rgba(251,207,232,0.58)',
    badgeColor: '#fdf2f8',
    accentBg: '#fdf2f8',
    accentBorder: '#f9a8d4',
    accentLabel: 'মা ও শিশুর বিশেষ যত্ন ও সুবিধা',
    accentText: '#9d174d',
    ctaBg: '#BE185D',
    greetingColor: '#831843',
  },
};

const EMAIL_TEMPLATES = [
  {
    id: 'free_medical_camp',
    category: 'camp',
    theme: 'camp',
    badgeText: '🏥 ফ্রি মেডিকেল ক্যাম্প',
    heroTitle: 'ফ্রি মেডিকেল ও স্বাস্থ্য পরীক্ষা ক্যাম্প',
    label: '🏥 ফ্রি মেডিকেল ক্যাম্প',
    subject: 'আমন্ত্রণ: আল-আফিয়াহ হসপিটালের ফ্রি মেডিকেল ও স্বাস্থ্য পরীক্ষা ক্যাম্প',
    body: `আপনার ও আপনার পরিবারের সুস্বাস্থ্য নিশ্চিত করতে আল-আফিয়াহ হসপিটাল এন্ড ডায়াগনস্টিক সেন্টারের উদ্যোগে অনুষ্ঠিত হতে যাচ্ছে বিশেষ “ফ্রি মেডিকেল ও স্বাস্থ্য সচেতনতা ক্যাম্প”।\n\nক্যাম্পে অভিজ্ঞ বিশেষজ্ঞ ডাক্তারদের ফ্রি প্রাথমিক পরামর্শের পাশাপাশি থাকছে ফ্রি ব্লাড প্রেসার চেকআপ, ফ্রি ডায়াবেটিস (ব্লাড সুগার) পরীক্ষা এবং সকল ডায়াগনস্টিক ও প্যাথলজি টেস্টে বিশেষ ছাড়!`,
    highlightText: `📅 তারিখ: [দিন/মাস/২০২৬] (শুক্রবার)\n⏰ সময়: সকাল ৯:০০টা – দুপুর ২:০০টা\n📍 স্থান: আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রাম\n🎁 ক্যাম্পে অংশগ্রহণকারীদের জন্য সকল টেস্টে ২৫% বিশেষ ছাড়!`,
    ctaText: 'আগেই সিরিয়াল বুক করুন',
    ctaUrl: 'https://doctors.alafiyahhospital.com/booking',
  },
  {
    id: 'blood_grouping_camp',
    category: 'camp',
    theme: 'camp',
    badgeText: '🩸 ফ্রি ব্লাড গ্রুপিং ক্যাম্প',
    heroTitle: 'ফ্রি ব্লাড গ্রুপিং ও ডোনার ক্যাম্প',
    label: '🩸 ফ্রি ব্লাড গ্রুপিং ক্যাম্প',
    subject: 'সম্পূর্ণ ফ্রিতে জানুন আপনার রক্তের গ্রুপ — আল-আফিয়াহ ব্লাড গ্রুপিং ক্যাম্প',
    body: `জরুরি মুহূর্তে নিজের ও পরিবারের রক্তের গ্রুপ জানা অত্যন্ত গুরুত্বপূর্ণ। আল-আফিয়াহ হসপিটাল আয়োজন করছে সম্পূর্ণ ফ্রি ব্লাড গ্রুপিং ও স্বেচ্ছায় রক্তদাতা নিবন্ধন ক্যাম্প।\n\nএকটি মাত্র ফোঁটা রক্তে মাত্র ২ মিনিটে নির্ভুলভাবে আপনার রক্তের গ্রুপ জেনে নিন এবং সাথে সাথেই মোবাইলে SMS রিপোর্ট পান। আপনার বন্ধু-বান্ধব ও পরিবারের সবাইকে নিয়ে আসুন।`,
    highlightText: `🩸 সেবা: ১০০% ফ্রি ব্লাড গ্রুপিং + ইনস্ট্যান্ট SMS রেজাল্ট\n📅 তারিখ ও সময়: [তারিখ ও সময় লিখুন]\n📍 স্থান: আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রাম`,
    ctaText: 'বিস্তারিত ও ডাক্তার দেখুন',
    ctaUrl: 'https://doctors.alafiyahhospital.com/all-doctors',
  },
  {
    id: 'special_discount_offer',
    category: 'offer',
    theme: 'offer',
    badgeText: '🎁 সীমিত সময়ের বিশেষ অফার',
    heroTitle: 'ডায়াগনস্টিক ও প্যাথলজিতে বিশেষ ছাড়',
    label: '🎁 ডিসকাউন্ট ও টেস্ট অফার',
    subject: 'বিশেষ অফার: প্যাথলজি ও ডায়াগনস্টিক টেস্টে আকর্ষণীয় ছাড় — আল-আফিয়াহ',
    body: `নিয়মিত স্বাস্থ্য পরীক্ষা জটিল রোগ প্রতিরোধের সবচেয়ে কার্যকর উপায়। আপনার ও আপনার প্রিয়জনদের জন্য আল-আফিয়াহ হসপিটাল এন্ড ডায়াগনস্টিক সেন্টারে চলছে সীমিত সময়ের বিশেষ ডিসকাউন্ট অফার!\n\nআমাদের আধুনিক অটো-অ্যানালাইজার ল্যাবে নির্ভুল রক্ত পরীক্ষা, ৪ডি আল্ট্রাসনোগ্রাফি, ডিজিটাল এক্স-রে, ইকোকার্ডিওগ্রাফি ও ইসিজি (ECG) এখন আরও সাশ্রয়ী খরচে।`,
    highlightText: `🔥 অফার বিবরণ:\n• সকল প্যাথলজি ও রক্ত পরীক্ষায় বিশেষ ডিসকাউন্ট\n• ফুল বডি হেলথ চেকআপ প্যাকেজে আকর্ষণীয় ছাড়\n• বাসা থেকে হোম স্যাম্পল কালেকশন সুবিধা (01898-792305)`,
    ctaText: 'হেলথ প্যাকেজ ও অফার দেখুন',
    ctaUrl: 'https://doctors.alafiyahhospital.com/packages',
  },
  {
    id: 'family_checkup_offer',
    category: 'offer',
    theme: 'offer',
    badgeText: '🛡️ ফ্যামিলি হেলথ প্যাকেজ',
    heroTitle: 'ফ্যামিলি ও সিনিয়র হেলথ চেকআপ',
    label: '🛡️ ফ্যামিলি চেকআপ প্যাকেজ',
    subject: 'বাবা-মা ও পরিবারের সবার জন্য সাশ্রয়ী হেলথ চেকআপ প্যাকেজ',
    body: `অনেক সময় কোনো লক্ষণ ছাড়াই ডায়াবেটিস, উচ্চ রক্তচাপ, কোলেস্টেরল বা কিডনি ও লিভারের সমস্যা নীরবে বেড়ে ওঠে। তাই বছরে অন্তত একবার পুরো পরিবারের রুটিন চেকআপ করানো জরুরি।\n\nআল-আফিয়াহ হসপিটালের বিশেষ ফ্যামিলি ও সিনিয়র সিটিজেন হেলথ প্যাকেজে একসাথে প্রয়োজনীয় সব টেস্ট পাচ্ছেন সাশ্রয়ী মূল্যে, এবং অনলাইনেই রিপোর্ট দেখার সুবিধা।`,
    highlightText: `✅ অন্তর্ভুক্ত টেস্ট: CBC, র‍্যান্ডম/ফাস্টিং সুগার, লিপিড প্রোফাইল, ক্রিয়েটিনিন, SGPT, ইউরিন R/E ও ECG।\n📞 বুকিং ও তথ্যের জন্য: 01898-792305`,
    ctaText: 'প্যাকেজ তালিকা দেখুন',
    ctaUrl: 'https://doctors.alafiyahhospital.com/packages',
  },
  {
    id: 'ramadan_greetings',
    category: 'festival',
    theme: 'ramadan',
    badgeText: '🌙 পবিত্র মাহে রমজান',
    heroTitle: 'রমজানুল মোবারক!',
    label: '🌙 রমজানুল মোবারক বার্তা',
    subject: 'রমজানুল মোবারক — পবিত্র মাহে রমজানে সুস্থ থাকার শুভেচ্ছা ও স্বাস্থ্য পরামর্শ',
    body: `পবিত্র মাহে রমজানের রহমত, মাগফিরাত ও নাজাতের অফুরন্ত বরকত আপনার এবং আপনার পরিবারের প্রতিটি সদস্যের জীবনে বর্ষিত হোক — আল-আফিয়াহ হসপিটাল পরিবারের পক্ষ থেকে জানাই আন্তরিক “রমজানুল মোবারক”।\n\nরোজায় সুস্থ থাকতে ইফতার থেকে সেহরি পর্যন্ত পর্যাপ্ত পানি পান করুন, অতিরিক্ত ভাজাপোড়া এড়িয়ে চলুন। বিশেষ করে যাঁদের ডায়াবেটিস, উচ্চ রক্তচাপ বা গ্যাস্ট্রিকের সমস্যা আছে এবং যাঁরা গর্ভবতী মা — রোজায় ওষুধের সময়সূচি ঠিক করে নিতে বিশেষজ্ঞ ডাক্তারের পরামর্শ নিন।`,
    highlightText: `🕌 পবিত্র রমজান মাসেও আল-আফিয়াহ হসপিটালের ২৪/৭ জরুরি বিভাগ, পূর্ণ পর্দায় ডেলিভারি, NICU ও ডায়াগনস্টিক ল্যাব প্রতিদিন খোলা রয়েছে।\n🩺 ইফতার-পরবর্তী বিশেষজ্ঞ ডাক্তারের চেম্বার সিরিয়াল নিতে অনলাইনে বুক করুন।`,
    ctaText: 'ডাক্তারের চেম্বার সময় দেখুন',
    ctaUrl: 'https://doctors.alafiyahhospital.com/all-doctors',
  },
  {
    id: 'eid_mubarak',
    category: 'festival',
    theme: 'eid',
    badgeText: '✨ ঈদ মোবারক',
    heroTitle: 'ঈদ মোবারক ও সুস্থতার শুভেচ্ছা',
    label: '✨ ঈদ মোবারক শুভেচ্ছা',
    subject: 'ঈদ মোবারক! আপনার ও আপনার পরিবারের সুস্বাস্থ্য ও আনন্দময় ঈদের শুভেচ্ছা',
    body: `তাকাব্বালাল্লাহু মিন্না ওয়া মিনকুম! পবিত্র ঈদের আনন্দ আপনার ও আপনার প্রিয়জনদের জীবনে বয়ে আনুক অফুরন্ত শান্তি, সমৃদ্ধি ও সুস্বাস্থ্য — আল-আফিয়াহ হসপিটাল এন্ড ডায়াগনস্টিক সেন্টারের পক্ষ থেকে জানাই হৃদয় নিংড়ানো “ঈদ মোবারক”!\n\nঈদের আনন্দের মাঝেও নিজের ও পরিবারের বয়স্ক সদস্যদের খাবারের পরিমিতিবোধ ও নিয়মিত ওষুধ সেবনের দিকে খেয়াল রাখুন।`,
    highlightText: `🚑 ঈদের ছুটিতেও আমরা আছি আপনার পাশে!\n• ২৪/৭ জরুরি বিভাগ (নারী ও পুরুষ পৃথক)\n• পূর্ণ পর্দায় অভিজ্ঞ মহিলা ডাক্তার দ্বারা ডেলিভারি ও OT\n• আধুনিক NICU ও জরুরি ল্যাব সেবা — হটলাইন: 01898-792305`,
    ctaText: 'হসপিটাল সেবা ও ডাক্তার দেখুন',
    ctaUrl: 'https://doctors.alafiyahhospital.com',
  },
  {
    id: 'online_serial',
    category: 'promo',
    theme: 'emerald',
    badgeText: '🩺 অনলাইন সিরিয়াল সেবা',
    heroTitle: '৩০ সেকেন্ডে ফ্রি অনলাইন সিরিয়াল',
    label: '🩺 ফ্রি অনলাইন সিরিয়াল',
    subject: 'লাইন ছাড়াই ৩০ সেকেন্ডে বিশেষজ্ঞ ডাক্তারের সিরিয়াল নিন — আল-আফিয়াহ',
    body: `ডাক্তার দেখানোর জন্য আর লাইনে দাঁড়িয়ে ঘণ্টার পর ঘণ্টা অপেক্ষা করতে হবে না!\n\nএখন ঘরে বসেই আমাদের ওয়েবসাইট থেকে গাইনী, মেডিসিন, শিশু, হৃদরোগ, সার্জারী, অর্থোপেডিক্স ও চর্মরোগসহ সকল বিশেষজ্ঞ ডাক্তারের ফ্রি অনলাইন সিরিয়াল নিতে পারবেন।`,
    highlightText: `✅ কোনো অগ্রিম টাকা লাগবে না\n✅ বুকিং কনফার্ম হলেই কল ও SMS কনফার্মেশন\n✅ তারিখ অনুযায়ী উপস্থিত ডাক্তারদের লাইভ তালিকা`,
    ctaText: 'এখনই সিরিয়াল নিন',
    ctaUrl: 'https://doctors.alafiyahhospital.com/booking',
  },
  {
    id: 'new_doctor_promo',
    category: 'promo',
    theme: 'emerald',
    badgeText: '📢 নতুন বিশেষজ্ঞ ও সেবা আপডেট',
    heroTitle: 'নতুন বিশেষজ্ঞ চেম্বার ঘোষণা',
    label: '📢 প্রোমোশনাল / নতুন ডাক্তার',
    subject: 'সুখবর: আল-আফিয়াহ হসপিটালে এখন নিয়মিত চেম্বার করছেন নতুন বিশেষজ্ঞ ডাক্তার',
    body: `বাকলিয়া ও চট্টগ্রামবাসীর হাতের নাগালে আরও উন্নত ও বিশ্বস্ত চিকিৎসাসেবা পৌঁছে দিতে আল-আফিয়াহ হসপিটাল এন্ড ডায়াগনস্টিক সেন্টারে যুক্ত হয়েছে নতুন বিশেষজ্ঞ চেম্বার ও আধুনিক ডায়াগনস্টিক সুবিধা।\n\nএখন আর দূরে যাওয়ার ঝামেলা নেই — অভিজ্ঞ বিশেষজ্ঞ চিকিৎসকের পরামর্শ, নির্ভুল ল্যাব টেস্ট এবং ২৪/৭ জরুরি সেবা সবই পাচ্ছেন একই ছাদের নিচে।`,
    highlightText: `🩺 বিশেষজ্ঞ: [ডাক্তারের নাম ও পদবী লিখুন]\n🏥 বিভাগ: [বিভাগের নাম লিখুন]\n🕒 চেম্বার সময়: [দিন ও সময় লিখুন]`,
    ctaText: 'ডাক্তার তালিকা ও সিরিয়াল',
    ctaUrl: 'https://doctors.alafiyahhospital.com/booking',
  },
  {
    id: 'pregnancy_app',
    category: 'promo',
    theme: 'maternal',
    badgeText: '🎀 ১০০% ফ্রি বাংলা অ্যাপ',
    heroTitle: 'ফ্রি বাংলা প্রেগন্যান্সি কেয়ার অ্যাপ',
    label: '🎀 প্রেগন্যান্সি কেয়ার অ্যাপ',
    subject: 'মা ও শিশুর নিরাপদ যত্নে আমাদের ১০০% ফ্রি বাংলা প্রেগন্যান্সি কেয়ার অ্যাপ',
    body: `গর্ভধারণের ১ম থেকে ৪০তম সপ্তাহ পর্যন্ত প্রতিটি ধাপের নির্ভুল বাংলা গাইড, সময়মতো ওষুধের রিমাইন্ডার, কী খাবেন / কী খাবেন না তালিকা, কিক কাউন্টার এবং বাংলাদেশ EPI নবজাতকের টিকা ক্যালেন্ডার এখন সম্পূর্ণ ফ্রিতে!\n\nআপনার পরিবারে বা পরিচিত কোনো হবু মা থাকলে আমাদের এই ফ্রি অ্যাপটি শেয়ার করুন।`,
    highlightText: `🎀 সম্পূর্ণ পর্দায় অভিজ্ঞ মহিলা ডাক্তার দ্বারা পরিচালিত গাইনী বিভাগ, নরমাল ডেলিভারি, সিজারিয়ান OT ও ২৪/৭ আধুনিক NICU সুবিধা।`,
    ctaText: 'ফ্রি অ্যাপ ব্যবহার করুন',
    ctaUrl: 'https://doctors.alafiyahhospital.com/pregnancy-care',
  },
  {
    id: 'diagnostic_home',
    category: 'promo',
    theme: 'emerald',
    badgeText: '🧪 হোম স্যাম্পল কালেকশন',
    heroTitle: 'ঘরে বসেই রক্ত ও ল্যাব টেস্ট',
    label: '🧪 হোম স্যাম্পল কালেকশন',
    subject: 'ঘরে বসেই রক্ত ও প্যাথলজি টেস্ট করান — হোম স্যাম্পল কালেকশন সেবা',
    body: `বয়স্ক বাবা-মা, গর্ভবতী মা বা ব্যস্ত কর্মজীবীদের জন্য আল-আফিয়াহ হসপিটাল দিচ্ছে নির্ভরযোগ্য হোম স্যাম্পল কালেকশন সেবা।\n\nএকটি কল বা অনলাইন রিকোয়েস্ট করলেই আমাদের দক্ষ টেকনোলজিস্ট আপনার বাসায় গিয়ে নিরাপদে স্যাম্পল সংগ্রহ করবেন এবং নির্ভুল রিপোর্ট অনলাইনেই পেয়ে যাবেন।`,
    highlightText: `🏠 সকাল থেকে রাত — চট্টগ্রামের বাকলিয়া ও আশপাশের এলাকায় দ্রুত হোম কালেকশন।\n📞 সরাসরি কল করুন: 01898-792305`,
    ctaText: 'হোম স্যাম্পল বুক করুন',
    ctaUrl: 'https://doctors.alafiyahhospital.com/home-sample-collection',
  },
];

export default function EmailMarketingManager({ hospitalId = 'alafiyah_main' }) {
  const [subTab, setSubTab] = useState('compose'); // 'compose' | 'audience' | 'setup'
  const [loading, setLoading] = useState(true);
  const [subscribers, setSubscribers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [config, setConfig] = useState({
    configured: false,
    provider: 'gmail',
    fromName: 'আল-আফিয়াহ হসপিটাল',
    fromEmail: '',
    smtpHost: '',
    smtpPort: 465,
    smtpUser: '',
    hasApiKey: false,
  });

  // Compose state
  const [templateCat, setTemplateCat] = useState('all');
  const [activeTemplateId, setActiveTemplateId] = useState(EMAIL_TEMPLATES[0].id);
  const [audienceFilter, setAudienceFilter] = useState('patients'); // 'patients' | 'all' | 'selected' | 'custom'
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [userPickerSearch, setUserPickerSearch] = useState('');
  const [customEmailsInput, setCustomEmailsInput] = useState('');
  const [customRecipientName, setCustomRecipientName] = useState('');
  const [theme, setTheme] = useState(EMAIL_TEMPLATES[0].theme || 'emerald');
  const [badgeText, setBadgeText] = useState(EMAIL_TEMPLATES[0].badgeText || '');
  const [heroTitle, setHeroTitle] = useState(EMAIL_TEMPLATES[0].heroTitle || '');
  const [subject, setSubject] = useState(EMAIL_TEMPLATES[0].subject);
  const [body, setBody] = useState(EMAIL_TEMPLATES[0].body);
  const [highlightText, setHighlightText] = useState(EMAIL_TEMPLATES[0].highlightText || '');
  const [ctaText, setCtaText] = useState(EMAIL_TEMPLATES[0].ctaText);
  const [ctaUrl, setCtaUrl] = useState(EMAIL_TEMPLATES[0].ctaUrl);
  const [sending, setSending] = useState(false);
  const [statusBanner, setStatusBanner] = useState(null);

  // Audience search
  const [searchQ, setSearchQ] = useState('');

  // Setup form state
  const [cfgProvider, setCfgProvider] = useState('gmail');
  const [cfgApiKey, setCfgApiKey] = useState('');
  const [cfgFromName, setCfgFromName] = useState('আল-আফিয়াহ হসপিটাল');
  const [cfgFromEmail, setCfgFromEmail] = useState('');
  const [cfgSmtpHost, setCfgSmtpHost] = useState('');
  const [cfgSmtpPort, setCfgSmtpPort] = useState('465');
  const [cfgSmtpUser, setCfgSmtpUser] = useState('');
  const [savingCfg, setSavingCfg] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const headers = await getAuthHeaders();
      const resp = await fetch(
        `/api/send-promo?action=email_audience&hospitalId=${encodeURIComponent(hospitalId)}`,
        { headers }
      );
      const json = await resp.json().catch(() => ({}));
      if (resp.ok && json?.success) {
        setSubscribers(json.subscribers || []);
        setLogs(json.logs || []);
        if (json.config) {
          setConfig(json.config);
          setCfgProvider(json.config.provider || 'gmail');
          setCfgFromName(json.config.fromName || 'আল-আফিয়াহ হসপিটাল');
          setCfgFromEmail(json.config.fromEmail || '');
          setCfgSmtpHost(json.config.smtpHost || '');
          setCfgSmtpPort(String(json.config.smtpPort || 465));
          setCfgSmtpUser(json.config.smtpUser || '');
        }
      }
    } catch (err) {
      console.warn('Email marketing load failed:', err);
    } finally {
      setLoading(false);
    }
  }, [hospitalId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const activeSubscribers = useMemo(
    () => subscribers.filter((s) => !s.optedOut),
    [subscribers]
  );

  const selectedIdSet = useMemo(() => new Set(selectedUserIds), [selectedUserIds]);

  const filteredPickerUsers = useMemo(() => {
    const q = userPickerSearch.trim().toLowerCase();
    if (!q) return activeSubscribers;
    return activeSubscribers.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        (s.phone || '').includes(q)
    );
  }, [activeSubscribers, userPickerSearch]);

  const parsedCustomEmails = useMemo(() => {
    const tokens = customEmailsInput
      .split(/[\s,;]+/)
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);
    const valid = [];
    const invalid = [];
    const seen = new Set();
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    tokens.forEach((tok) => {
      if (emailRe.test(tok)) {
        if (!seen.has(tok)) {
          seen.add(tok);
          valid.push(tok);
        }
      } else {
        invalid.push(tok);
      }
    });
    return { valid, invalid };
  }, [customEmailsInput]);

  const targetRecipients = useMemo(() => {
    if (audienceFilter === 'patients') {
      return activeSubscribers.filter((s) => !['admin', 'sub-admin', 'editor', 'staff'].includes(s.role));
    }
    if (audienceFilter === 'selected') {
      return activeSubscribers.filter((s) => selectedIdSet.has(s.id));
    }
    if (audienceFilter === 'custom') {
      const recName = customRecipientName.trim() || 'সুধী';
      return parsedCustomEmails.valid.map((email) => ({
        id: '',
        name: recName,
        email,
      }));
    }
    return activeSubscribers;
  }, [activeSubscribers, audienceFilter, selectedIdSet, parsedCustomEmails.valid, customRecipientName]);

  const previewRecipientName = useMemo(() => {
    if (audienceFilter === 'custom' && customRecipientName.trim()) {
      return customRecipientName.trim();
    }
    if (audienceFilter === 'selected' && targetRecipients.length === 1 && targetRecipients[0]?.name) {
      return targetRecipients[0].name;
    }
    return 'আব্দুল্লাহ মামুন';
  }, [audienceFilter, customRecipientName, targetRecipients]);

  const toggleUserSelection = (id) => {
    setSelectedUserIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleComposeForSingleUser = (subscriber) => {
    if (!subscriber || subscriber.optedOut) return;
    setAudienceFilter('selected');
    setSelectedUserIds([subscriber.id]);
    setSubTab('compose');
    setStatusBanner({
      type: 'success',
      text: `✉️ "${subscriber.name}" (${subscriber.email})-কে নির্বাচন করা হয়েছে। এখন মেসেজ লিখে পাঠিয়ে দিন।`,
    });
  };

  const filteredAudienceTable = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    if (!q) return subscribers;
    return subscribers.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        (s.phone || '').includes(q)
    );
  }, [subscribers, searchQ]);

  const visibleTemplates = useMemo(
    () => (templateCat === 'all' ? EMAIL_TEMPLATES : EMAIL_TEMPLATES.filter((t) => t.category === templateCat)),
    [templateCat]
  );

  const previewTheme = EMAIL_THEME_STYLES[theme] || EMAIL_THEME_STYLES.emerald;

  const handleApplyTemplate = (tpl) => {
    setActiveTemplateId(tpl.id);
    setTheme(tpl.theme || 'emerald');
    setBadgeText(tpl.badgeText || '');
    setHeroTitle(tpl.heroTitle || '');
    setSubject(tpl.subject);
    setBody(tpl.body);
    setHighlightText(tpl.highlightText || '');
    setCtaText(tpl.ctaText);
    setCtaUrl(tpl.ctaUrl);
    setStatusBanner(null);
  };

  const handleSendCampaign = async () => {
    if (targetRecipients.length === 0) {
      setStatusBanner({
        type: 'error',
        text:
          audienceFilter === 'custom'
            ? 'সঠিক কাস্টম ইমেইল ঠিকানা লিখুন (যেমন: patient@gmail.com)।'
            : audienceFilter === 'selected'
            ? 'তালিকা থেকে অন্তত ১ জন ইউজার সিলেক্ট করুন।'
            : 'পাঠানোর মতো কোনো ইমেইল সাবস্ক্রাইবার নেই।',
      });
      return;
    }
    const audienceText =
      audienceFilter === 'custom'
        ? `${targetRecipients.length}টি কাস্টম ইমেইলে`
        : audienceFilter === 'selected'
        ? `বাছাইকৃত ${targetRecipients.length} জন ইউজারের কাছে`
        : `${targetRecipients.length} জন ইমেইল সাবস্ক্রাইবারের কাছে`;
    const ok = window.confirm(`আপনি কি নিশ্চিতভাবে ${audienceText} এই ইমেইলটি পাঠাতে চান?`);
    if (!ok) return;

    setSending(true);
    setStatusBanner(null);
    try {
      const headers = await getAuthHeaders({ 'Content-Type': 'application/json' });
      const audienceLabelMap = {
        patients: 'শুধু রোগী (ইমেইল)',
        all: 'সকল ইমেইল ইউজার',
        selected: `নির্দিষ্ট ইউজার (${targetRecipients.length} জন)`,
        custom: `কাস্টম ইমেইল (${targetRecipients.length}টি)`,
      };
      const resp = await fetch('/api/send-promo', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          action: 'email_send_campaign',
          hospitalId,
          subject,
          heroTitle,
          body,
          theme,
          badgeText,
          highlightText,
          ctaText,
          ctaUrl,
          audienceLabel: audienceLabelMap[audienceFilter] || 'ইমেইল ক্যাম্পেইন',
          recipients: targetRecipients,
        }),
      });
      const json = await resp.json().catch(() => ({}));
      if (!resp.ok || !json?.success) {
        setStatusBanner({ type: 'error', text: json?.error || 'ইমেইল পাঠানো যায়নি।' });
      } else {
        setStatusBanner({
          type: json.sentCount > 0 ? 'success' : 'error',
          text: `✅ সম্পন্ন! সফলভাবে পাঠানো হয়েছে: ${json.sentCount} জন, ব্যর্থ: ${json.failedCount} জন${
            json.firstError ? ` (${json.firstError})` : ''
          }`,
        });
        loadData();
      }
    } catch {
      setStatusBanner({ type: 'error', text: 'নেটওয়ার্ক ত্রুটি হয়েছে।' });
    } finally {
      setSending(false);
    }
  };

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    setSavingCfg(true);
    setStatusBanner(null);
    try {
      const headers = await getAuthHeaders({ 'Content-Type': 'application/json' });
      const resp = await fetch('/api/send-promo', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          action: 'email_save_config',
          hospitalId,
          provider: cfgProvider,
          apiKey: cfgApiKey.trim(),
          fromName: cfgFromName.trim(),
          fromEmail: cfgFromEmail.trim(),
          smtpHost: cfgSmtpHost.trim(),
          smtpPort: Number(cfgSmtpPort) || 465,
          smtpUser: cfgSmtpUser.trim(),
        }),
      });
      const json = await resp.json().catch(() => ({}));
      if (!resp.ok || !json?.success) {
        setStatusBanner({ type: 'error', text: json?.error || 'সেটিংস সেভ করা যায়নি।' });
      } else {
        setConfig(json.config);
        setCfgApiKey('');
        setStatusBanner({ type: 'success', text: '✅ ইমেইল মার্কেটিং কনফিগারেশন সেভ হয়েছে! এখন ক্যাম্পেইন বা কাস্টম ইমেইল পাঠাতে পারবেন।' });
      }
    } catch {
      setStatusBanner({ type: 'error', text: 'নেটওয়ার্ক সমস্যা হয়েছে।' });
    } finally {
      setSavingCfg(false);
    }
  };

  const handleExportCSV = () => {
    const rows = [
      ['Name', 'Email', 'Phone', 'Role', 'Status'],
      ...activeSubscribers.map((s) => [
        `"${(s.name || '').replace(/"/g, '""')}"`,
        `"${s.email}"`,
        `"${s.phone || ''}"`,
        `"${s.role || 'patient'}"`,
        '"Active"',
      ]),
    ];
    const csv = '\uFEFF' + rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `alafiyah-email-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header Card */}
      <div
        style={{
          background: 'linear-gradient(135deg, #0F2942 0%, #0D7C73 100%)',
          borderRadius: 16,
          padding: '20px 22px',
          color: '#fff',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 19, fontWeight: 800 }}>
            <Mail size={22} /> ইমেইল মার্কেটিং ও সাবস্ক্রাইবার CRM
          </div>
          <div style={{ fontSize: 13, color: '#ccfbf1', marginTop: 4 }}>
            যারা ইমেইল/জিমেইল দিয়ে ওয়েবসাইটে লগইন করেছেন তাদের কাছে ব্র্যান্ডেড অফার ও স্বাস্থ্য বার্তা পাঠান
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span
            style={{
              fontSize: 12,
              fontWeight: 700,
              padding: '5px 12px',
              borderRadius: 999,
              background: config.configured ? 'rgba(34,197,94,0.22)' : 'rgba(251,191,36,0.22)',
              border: `1px solid ${config.configured ? '#86efac' : '#fde68a'}`,
              color: config.configured ? '#dcfce7' : '#fef3c7',
            }}
          >
            {config.configured
              ? `✅ কানেক্টেড (${config.provider.toUpperCase()})`
              : '⚠️ API সেটআপ বাকি'}
          </span>
          <button
            type="button"
            onClick={loadData}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '6px 12px',
              borderRadius: 9,
              border: '1px solid rgba(255,255,255,0.28)',
              background: 'rgba(255,255,255,0.12)',
              color: '#fff',
              fontSize: 12.5,
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <RefreshCw size={14} /> রিফ্রেশ
          </button>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12 }}>
        <div style={statBoxStyle}>
          <div style={statLabelStyle}>মোট ইমেইল ইউজার</div>
          <div style={{ ...statValStyle, color: '#0F2942' }}>{subscribers.length} জন</div>
        </div>
        <div style={statBoxStyle}>
          <div style={statLabelStyle}>অ্যাক্টিভ সাবস্ক্রাইবার</div>
          <div style={{ ...statValStyle, color: '#0D7C73' }}>{activeSubscribers.length} জন</div>
        </div>
        <div style={statBoxStyle}>
          <div style={statLabelStyle}>আনসাবস্ক্রাইবড</div>
          <div style={{ ...statValStyle, color: '#64748b' }}>
            {subscribers.length - activeSubscribers.length} জন
          </div>
        </div>
        <div style={statBoxStyle}>
          <div style={statLabelStyle}>মোট পাঠানো ক্যাম্পেইন</div>
          <div style={{ ...statValStyle, color: '#1c5fa8' }}>{logs.length} টি</div>
        </div>
      </div>

      {/* Sub Tabs */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {[
          { id: 'compose', label: '✉️ ক্যাম্পেইন পাঠান', icon: Send },
          { id: 'audience', label: `👥 সাবস্ক্রাইবার (${subscribers.length})`, icon: Users },
          { id: 'setup', label: '⚙️ সেটআপ ও হিস্ট্রি', icon: Settings },
        ].map((t) => {
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setSubTab(t.id);
                setStatusBanner(null);
              }}
              style={{
                padding: '9px 15px',
                borderRadius: 10,
                border: `1.5px solid ${active ? '#0D7C73' : '#e2e8f0'}`,
                background: active ? '#0D7C73' : '#fff',
                color: active ? '#fff' : '#334155',
                fontWeight: 700,
                fontSize: 13,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {statusBanner && (
        <div
          style={{
            padding: '12px 15px',
            borderRadius: 10,
            background: statusBanner.type === 'success' ? '#ecfdf5' : '#fef2f2',
            border: `1px solid ${statusBanner.type === 'success' ? '#a7f3d0' : '#fecaca'}`,
            color: statusBanner.type === 'success' ? '#065f46' : '#991b1b',
            fontSize: 13,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          {statusBanner.type === 'success' ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
          <span>{statusBanner.text}</span>
        </div>
      )}

      {/* TAB 1: COMPOSE & LIVE PREVIEW */}
      {subTab === 'compose' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(340px, 100%), 1fr))', gap: 16 }}>
          {/* Editor */}
          <div style={panelStyle}>
            <div style={{ fontSize: 14.5, fontWeight: 800, color: '#0F2942', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Sparkles size={16} color="#0D7C73" /> রেডি বাংলা টেমপ্লেট বাছাই করুন ({EMAIL_TEMPLATES.length}টি)
            </div>
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 8 }}>
              {TEMPLATE_CATEGORIES.map((cat) => {
                const isSelected = templateCat === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setTemplateCat(cat.id)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 8,
                      border: `1px solid ${isSelected ? '#0D7C73' : '#e2e8f0'}`,
                      background: isSelected ? '#0D7C73' : '#ffffff',
                      color: isSelected ? '#ffffff' : '#475569',
                      fontSize: 11.5,
                      fontWeight: 700,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
              {visibleTemplates.map((tpl) => {
                const isCurrent = activeTemplateId === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleApplyTemplate(tpl)}
                    style={{
                      padding: '6px 11px',
                      borderRadius: 999,
                      border: `1.5px solid ${isCurrent ? '#0D7C73' : '#cbd5e1'}`,
                      background: isCurrent ? '#f0fdfa' : '#f8fafc',
                      color: isCurrent ? '#0f766e' : '#0F2942',
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    {tpl.label}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
              <div>
                <label style={labelStyle}>ইমেইল থিম / কালার</label>
                <select value={theme} onChange={(e) => setTheme(e.target.value)} style={inputStyle}>
                  {Object.entries(EMAIL_THEME_STYLES).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={labelStyle}>উপরের ব্যাজ (ঐচ্ছিক)</label>
                <input
                  type="text"
                  value={badgeText}
                  onChange={(e) => setBadgeText(e.target.value)}
                  style={inputStyle}
                  placeholder="যেমন: 🌙 পবিত্র মাহে রমজান"
                />
              </div>
            </div>

            <div style={{ marginBottom: 12 }}>
              <label style={labelStyle}>কারা এই ইমেইল পাবেন?</label>
              <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setAudienceFilter('patients')}
                  style={pillStyle(audienceFilter === 'patients')}
                >
                  শুধু রোগী ({activeSubscribers.filter((s) => !['admin', 'sub-admin', 'editor', 'staff'].includes(s.role)).length} জন)
                </button>
                <button
                  type="button"
                  onClick={() => setAudienceFilter('all')}
                  style={pillStyle(audienceFilter === 'all')}
                >
                  সকল ইউজার ({activeSubscribers.length} জন)
                </button>
                <button
                  type="button"
                  onClick={() => setAudienceFilter('selected')}
                  style={pillStyle(audienceFilter === 'selected')}
                >
                  ✅ ধরে ধরে বাছাই ({selectedUserIds.length} জন)
                </button>
                <button
                  type="button"
                  onClick={() => setAudienceFilter('custom')}
                  style={pillStyle(audienceFilter === 'custom')}
                >
                  ✍️ কাস্টম ইমেইল {parsedCustomEmails.valid.length > 0 ? `(${parsedCustomEmails.valid.length})` : ''}
                </button>
              </div>

              {/* Per-User Picker Box */}
              {audienceFilter === 'selected' && (
                <div
                  style={{
                    marginTop: 10,
                    background: '#f8fafc',
                    border: '1.5px solid #cbd5e1',
                    borderRadius: 11,
                    padding: 10,
                  }}
                >
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 8 }}>
                    <div style={{ position: 'relative', flex: '1 1 180px' }}>
                      <Search size={14} style={{ position: 'absolute', left: 9, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                      <input
                        type="text"
                        value={userPickerSearch}
                        onChange={(e) => setUserPickerSearch(e.target.value)}
                        placeholder="নাম, ইমেইল বা ফোন খুঁজুন..."
                        style={{ ...inputStyle, padding: '6px 10px 6px 28px', fontSize: 12.5 }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedUserIds(filteredPickerUsers.map((u) => u.id))}
                      style={{
                        padding: '5px 9px',
                        borderRadius: 7,
                        border: '1px solid #0D7C73',
                        background: '#f0fdfa',
                        color: '#0f766e',
                        fontSize: 11.5,
                        fontWeight: 700,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                      }}
                    >
                      সব সিলেক্ট
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedUserIds([])}
                      style={{
                        padding: '5px 9px',
                        borderRadius: 7,
                        border: '1px solid #cbd5e1',
                        background: '#fff',
                        color: '#475569',
                        fontSize: 11.5,
                        fontWeight: 700,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                      }}
                    >
                      সব মুছুন
                    </button>
                  </div>

                  <div style={{ maxHeight: 210, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 5 }}>
                    {filteredPickerUsers.length === 0 ? (
                      <div style={{ fontSize: 12, color: '#64748b', textAlign: 'center', padding: 14 }}>
                        কোনো অ্যাক্টিভ ইউজার পাওয়া যায়নি।
                      </div>
                    ) : (
                      filteredPickerUsers.map((u) => {
                        const checked = selectedIdSet.has(u.id);
                        return (
                          <label
                            key={u.id}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 9,
                              padding: '7px 9px',
                              borderRadius: 8,
                              background: checked ? '#f0fdfa' : '#ffffff',
                              border: `1px solid ${checked ? '#5eead4' : '#e2e8f0'}`,
                              cursor: 'pointer',
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleUserSelection(u.id)}
                              style={{ width: 15, height: 15, accentColor: '#0D7C73', cursor: 'pointer', flexShrink: 0 }}
                            />
                            <div style={{ minWidth: 0, flex: 1 }}>
                              <div style={{ fontSize: 12.5, fontWeight: 700, color: '#0F2942', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {u.name}
                              </div>
                              <div style={{ fontSize: 11.5, color: '#1c5fa8', fontFamily: 'monospace', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {u.email}
                              </div>
                            </div>
                            <span style={{ fontSize: 10.5, fontWeight: 700, padding: '2px 7px', borderRadius: 999, background: '#f1f5f9', color: '#475569', textTransform: 'capitalize' }}>
                              {u.role}
                            </span>
                          </label>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              {/* Custom Email Input Box */}
              {audienceFilter === 'custom' && (
                <div
                  style={{
                    marginTop: 10,
                    background: '#f8fafc',
                    border: '1.5px solid #99f6e4',
                    borderRadius: 11,
                    padding: 11,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <div>
                    <label style={{ ...labelStyle, fontSize: 11.5 }}>প্রাপকের নাম (ঐচ্ছিক — ইমেইলের সম্ভাষণে বসবে)</label>
                    <input
                      type="text"
                      value={customRecipientName}
                      onChange={(e) => setCustomRecipientName(e.target.value)}
                      style={inputStyle}
                      placeholder="যেমন: আব্দুল্লাহ মামুন (খালি রাখলে 'সুধী' বসবে)"
                    />
                  </div>
                  <div>
                    <label style={{ ...labelStyle, fontSize: 11.5 }}>
                      কাস্টম ইমেইল ঠিকানা * <span style={{ color: '#64748b', fontWeight: 500 }}>(একাধিক ইমেইল কমা বা নতুন লাইনে লিখুন)</span>
                    </label>
                    <textarea
                      rows={2}
                      value={customEmailsInput}
                      onChange={(e) => setCustomEmailsInput(e.target.value)}
                      style={{ ...inputStyle, fontFamily: 'monospace', fontSize: 12.5, resize: 'vertical' }}
                      placeholder="example@gmail.com, doctor@alafiyahhospital.com"
                    />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11.5, flexWrap: 'wrap', gap: 6 }}>
                    <span style={{ color: parsedCustomEmails.valid.length > 0 ? '#0f766e' : '#64748b', fontWeight: 700 }}>
                      ✅ বৈধ ইমেইল: {parsedCustomEmails.valid.length}টি
                    </span>
                    {parsedCustomEmails.invalid.length > 0 && (
                      <span style={{ color: '#b91c1c', fontWeight: 700 }}>
                        ⚠️ ভুল ফরম্যাট ({parsedCustomEmails.invalid.length}): {parsedCustomEmails.invalid.slice(0, 2).join(', ')}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div style={{ marginBottom: 12 }}>
              <label style={labelStyle}>ইমেইলের সাবজেক্ট *</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                style={inputStyle}
                placeholder="আকর্ষণীয় সাবজেক্ট লিখুন..."
              />
            </div>

            <div style={{ marginBottom: 12 }}>
              <label style={labelStyle}>ব্যানার হেডলাইন (ইমেইলের ভেতরের বড় শিরোনাম)</label>
              <input
                type="text"
                value={heroTitle}
                onChange={(e) => setHeroTitle(e.target.value)}
                style={inputStyle}
                placeholder="যেমন: ফ্রি মেডিকেল ও স্বাস্থ্য পরীক্ষা ক্যাম্প"
              />
            </div>

            <div style={{ marginBottom: 12 }}>
              <label style={labelStyle}>
                মূল বার্তা * <span style={{ color: '#64748b', fontWeight: 500 }}>({`{{name}}`} লিখলে রোগীর নাম বসবে)</span>
              </label>
              <textarea
                rows={5}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.6 }}
              />
            </div>

            <div style={{ marginBottom: 12 }}>
              <label style={labelStyle}>
                হাইলাইট বক্স (ঐচ্ছিক — ক্যাম্পের তারিখ/সময়, অফার বা বিশেষ নোট)
              </label>
              <textarea
                rows={3}
                value={highlightText}
                onChange={(e) => setHighlightText(e.target.value)}
                style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.55 }}
                placeholder="যেমন: 📅 তারিখ, ⏰ সময়, 📍 স্থান অথবা বিশেষ ছাড়ের তথ্য..."
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 10, marginBottom: 14 }}>
              <div>
                <label style={labelStyle}>বাটনের লেখা (ঐচ্ছিক)</label>
                <input
                  type="text"
                  value={ctaText}
                  onChange={(e) => setCtaText(e.target.value)}
                  style={inputStyle}
                  placeholder="যেমন: সিরিয়াল নিন"
                />
              </div>
              <div>
                <label style={labelStyle}>বাটনের লিংক</label>
                <input
                  type="text"
                  value={ctaUrl}
                  onChange={(e) => setCtaUrl(e.target.value)}
                  style={inputStyle}
                  placeholder="https://doctors.alafiyahhospital.com/booking"
                />
              </div>
            </div>

            {!config.configured && (
              <div style={{ marginBottom: 10, fontSize: 12, color: '#b45309', background: '#fffbeb', padding: '8px 10px', borderRadius: 8, border: '1px solid #fde68a' }}>
                ⚠️ ইমেইল পাঠাতে প্রথমে <strong>⚙️ সেটআপ ও হিস্ট্রি</strong> ট্যাবে গিয়ে Resend বা SMTP API Key সেভ করুন।
              </div>
            )}

            <button
              type="button"
              disabled={sending || !config.configured || targetRecipients.length === 0}
              onClick={handleSendCampaign}
              style={{
                width: '100%',
                padding: '12px 16px',
                borderRadius: 11,
                border: 'none',
                background:
                  config.configured && targetRecipients.length > 0
                    ? 'linear-gradient(135deg,#0D7C73,#0F2942)'
                    : '#94a3b8',
                color: '#fff',
                fontWeight: 800,
                fontSize: 14.5,
                cursor: config.configured && targetRecipients.length > 0 ? 'pointer' : 'not-allowed',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                fontFamily: 'inherit',
              }}
            >
              <Send size={16} />
              {sending
                ? 'ইমেইল পাঠানো হচ্ছে...'
                : audienceFilter === 'custom'
                ? `${targetRecipients.length}টি কাস্টম ইমেইলে পাঠান`
                : audienceFilter === 'selected'
                ? `বাছাইকৃত ${targetRecipients.length} জনকে মেইল পাঠান`
                : `${targetRecipients.length} জন সাবস্ক্রাইবারের কাছে পাঠান`}
            </button>
          </div>

          {/* Live Branded Email Preview */}
          <div style={panelStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, gap: 8, flexWrap: 'wrap' }}>
              <div style={{ fontSize: 14, fontWeight: 800, color: '#0F2942' }}>
                👁️ লাইভ ইমেইল প্রিভিউ (রোগীর ইনবক্সে যেমন দেখাবে)
              </div>
              <span style={{ fontSize: 11, fontWeight: 700, color: '#0f766e', background: '#f0fdfa', border: '1px solid #99f6e4', padding: '2px 8px', borderRadius: 999 }}>
                Pro HTML ডিজাইন
              </span>
            </div>

            {/* Simulated Inbox Subject Bar */}
            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px 12px 0 0', padding: '9px 14px', fontSize: 12, color: '#475569' }}>
              <div>
                <strong style={{ color: '#0F2942' }}>From:</strong> {config.fromName || 'আল-আফিয়াহ হসপিটাল'}{' '}
                <span style={{ color: '#64748b' }}>&lt;{config.fromEmail || 'care@mail.alafiyahhospital.com'}&gt;</span>
              </div>
              <div style={{ marginTop: 2 }}>
                <strong style={{ color: '#0F2942' }}>Subject:</strong> {subject || '(সাবজেক্ট)'}
              </div>
            </div>

            {/* Email Canvas Wrapper */}
            <div style={{ background: '#eef3f7', padding: '16px 12px', border: '1px solid #e2e8f0', borderTop: 'none', borderRadius: '0 0 12px 12px' }}>
              <div style={{ maxWidth: 540, margin: '0 auto', border: '1px solid #dbe4ee', borderRadius: 18, overflow: 'hidden', background: '#fff', boxShadow: '0 14px 34px rgba(15,41,66,0.09)' }}>
                {/* Top Accent Bar */}
                <div style={{ height: 5, background: previewTheme.topBar }} />

                {/* Hero Brand Header */}
                <div style={{ background: previewTheme.headerBg, padding: '26px 20px 24px', textAlign: 'center', color: '#fff' }}>
                  <div style={{ margin: '0 auto 12px', width: 92, height: 92, borderRadius: 20, background: '#ffffff', padding: 7, boxShadow: '0 10px 24px rgba(0,0,0,0.26)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                    <img src="/pwa-192x192.png" alt="আল-আফিয়াহ হসপিটাল" style={{ width: 78, height: 78, borderRadius: 13, objectFit: 'cover', display: 'block' }} />
                  </div>
                  {badgeText.trim() && (
                    <div style={{ marginBottom: 9 }}>
                      <span
                        style={{
                          display: 'inline-block',
                          background: previewTheme.badgeBg,
                          border: `1px solid ${previewTheme.badgeBorder}`,
                          color: previewTheme.badgeColor,
                          fontSize: 11.5,
                          fontWeight: 700,
                          padding: '4px 13px',
                          borderRadius: 999,
                        }}
                      >
                        {badgeText}
                      </span>
                    </div>
                  )}
                  {heroTitle.trim() && (
                    <div style={{ fontSize: 20, fontWeight: 800, lineHeight: 1.3, color: '#ffffff', marginBottom: 5 }}>
                      {heroTitle}
                    </div>
                  )}
                  <div style={{ fontSize: heroTitle.trim() ? 13 : 18, fontWeight: heroTitle.trim() ? 700 : 800, color: heroTitle.trim() ? '#e2f8f5' : '#ffffff' }}>
                    আল-আফিয়াহ হসপিটাল
                  </div>
                  <div style={{ fontSize: 11.5, color: previewTheme.subText, marginTop: 2 }}>
                    এন্ড ডায়াগনস্টিক সেন্টার লিমিটেড • বাকলিয়া এক্সেস রোড, চট্টগ্রাম
                  </div>
                </div>

                {/* Editorial Body */}
                <div style={{ padding: '22px 22px 16px', fontSize: 13.8, color: '#334155', lineHeight: 1.72 }}>
                  <p style={{ fontSize: 15, fontWeight: 800, color: previewTheme.greetingColor, margin: '0 0 12px' }}>
                    আসসালামু আলাইকুম, প্রিয় {previewRecipientName},
                  </p>
                  {body.split(/\n{2,}/).map((para, i) => (
                    <p key={i} style={{ margin: '0 0 12px', whiteSpace: 'pre-line' }}>
                      {para.replace(/\{\{\s*name\s*\}\}/gi, previewRecipientName)}
                    </p>
                  ))}

                  {highlightText.trim() && (
                    <div
                      style={{
                        margin: '16px 0 18px',
                        padding: '13px 15px',
                        background: previewTheme.accentBg,
                        border: `1px solid ${previewTheme.accentBorder}`,
                        borderLeft: `4px solid ${previewTheme.ctaBg}`,
                        borderRadius: 11,
                      }}
                    >
                      <div style={{ fontSize: 11, fontWeight: 800, color: previewTheme.ctaBg, marginBottom: 5 }}>
                        {previewTheme.accentLabel}
                      </div>
                      <div style={{ fontSize: 12.8, lineHeight: 1.65, color: previewTheme.accentText, fontWeight: 600, whiteSpace: 'pre-line' }}>
                        {highlightText.replace(/\{\{\s*name\s*\}\}/gi, previewRecipientName)}
                      </div>
                    </div>
                  )}

                  {ctaText && (
                    <div style={{ textAlign: 'center', margin: '18px 0 14px' }}>
                      <span
                        style={{
                          display: 'inline-block',
                          background: previewTheme.ctaBg,
                          color: '#fff',
                          padding: '11px 28px',
                          borderRadius: 999,
                          fontWeight: 800,
                          fontSize: 13.8,
                          boxShadow: '0 8px 18px rgba(15,41,66,0.18)',
                        }}
                      >
                        {ctaText} →
                      </span>
                    </div>
                  )}

                  {/* Quick 1-Tap Call & WhatsApp Bar */}
                  <div style={{ marginTop: 14, paddingTop: 13, borderTop: '1px dashed #e2e8f0', display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ display: 'inline-block', padding: '7px 13px', borderRadius: 9, background: '#f0fdfa', border: '1px solid #99f6e4', color: '#0f5132', fontSize: 12, fontWeight: 700 }}>
                      📞 সিরিয়াল: 01886-776512
                    </span>
                    <span style={{ display: 'inline-block', padding: '7px 13px', borderRadius: 9, background: '#ecfdf5', border: '1px solid #86efac', color: '#166534', fontSize: 12, fontWeight: 700 }}>
                      💬 WhatsApp সহায়তা
                    </span>
                  </div>
                </div>

                {/* 3-Column Hospital Trust Strip */}
                <div style={{ padding: '0 18px 18px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 11, overflow: 'hidden', textAlign: 'center' }}>
                    <div style={{ padding: '9px 6px', borderRight: '1px solid #e2e8f0' }}>
                      <div style={{ fontSize: 11.5, fontWeight: 800, color: '#0F2942' }}>২৪/৭ জরুরি</div>
                      <div style={{ fontSize: 10, color: '#64748b', marginTop: 2 }}>নারী-পুরুষ পৃথক</div>
                    </div>
                    <div style={{ padding: '9px 6px', borderRight: '1px solid #e2e8f0' }}>
                      <div style={{ fontSize: 11.5, fontWeight: 800, color: '#0F2942' }}>পূর্ণ পর্দায় OT</div>
                      <div style={{ fontSize: 10, color: '#64748b', marginTop: 2 }}>অভিজ্ঞ মহিলা ডাক্তার</div>
                    </div>
                    <div style={{ padding: '9px 6px' }}>
                      <div style={{ fontSize: 11.5, fontWeight: 800, color: '#0F2942' }}>NICU ও ল্যাব</div>
                      <div style={{ fontSize: 10, color: '#64748b', marginTop: 2 }}>হোম স্যাম্পল সেবা</div>
                    </div>
                  </div>
                </div>

                {/* Dark Navy Branded Footer */}
                <div style={{ background: '#0F172A', padding: '18px 18px', textAlign: 'center', color: '#cbd5e1' }}>
                  <div style={{ fontSize: 12.8, fontWeight: 700, color: '#ffffff' }}>
                    আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার
                  </div>
                  <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>
                    📍 বাকলিয়া এক্সেস রোড, বাকলিয়া, চট্টগ্রাম
                  </div>
                  <div style={{ fontSize: 11.5, color: '#e2e8f0', marginTop: 6, fontWeight: 600 }}>
                    📞 সিরিয়াল: <span style={{ color: '#5eead4' }}>01886-776512, 01886-776513</span> • ল্যাব: <span style={{ color: '#5eead4' }}>01898-792305</span>
                  </div>
                  <div style={{ marginTop: 8, fontSize: 11, color: '#94a3b8' }}>
                    <span style={{ color: '#38bdf8', fontWeight: 700 }}>ওয়েবসাইট</span> · Facebook · YouTube
                  </div>
                  <div style={{ marginTop: 9, fontSize: 10.5, color: '#64748b' }}>
                    আনসাবস্ক্রাইব লিংক অটোমেটিক যুক্ত থাকবে
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SUBSCRIBER LIST & CSV EXPORT */}
      {subTab === 'audience' && (
        <div style={panelStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
            <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 360 }}>
              <Search size={15} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
              <input
                type="text"
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="নাম, ইমেইল বা ফোন খুঁজুন..."
                style={{ ...inputStyle, paddingLeft: 32 }}
              />
            </div>
            <button
              type="button"
              onClick={handleExportCSV}
              disabled={activeSubscribers.length === 0}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '9px 14px',
                borderRadius: 9,
                border: 'none',
                background: '#0F2942',
                color: '#fff',
                fontWeight: 700,
                fontSize: 12.5,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              <Download size={14} /> CSV ডাউনলোড ({activeSubscribers.length} জন)
            </button>
          </div>

          {loading ? (
            <div style={{ padding: 20, textAlign: 'center', color: '#64748b', fontSize: 13 }}>লোড হচ্ছে...</div>
          ) : filteredAudienceTable.length === 0 ? (
            <div style={{ padding: 24, textAlign: 'center', color: '#64748b', fontSize: 13 }}>
              কোনো ইমেইল সাবস্ক্রাইবার পাওয়া যায়নি।
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#475569' }}>
                    <th style={{ padding: '9px 10px' }}>নাম</th>
                    <th style={{ padding: '9px 10px' }}>ইমেইল</th>
                    <th style={{ padding: '9px 10px' }}>ফোন</th>
                    <th style={{ padding: '9px 10px' }}>রোল</th>
                    <th style={{ padding: '9px 10px' }}>স্ট্যাটাস</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right' }}>অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAudienceTable.map((s) => (
                    <tr key={s.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '9px 10px', fontWeight: 700, color: '#0F2942' }}>{s.name}</td>
                      <td style={{ padding: '9px 10px', color: '#1c5fa8', fontFamily: 'monospace', fontSize: 12 }}>{s.email}</td>
                      <td style={{ padding: '9px 10px', color: '#334155' }}>{s.phone || '—'}</td>
                      <td style={{ padding: '9px 10px', textTransform: 'capitalize', color: '#475569' }}>{s.role}</td>
                      <td style={{ padding: '9px 10px' }}>
                        <span
                          style={{
                            padding: '2px 9px',
                            borderRadius: 999,
                            fontSize: 11,
                            fontWeight: 700,
                            background: s.optedOut ? '#fef2f2' : '#dcfce7',
                            color: s.optedOut ? '#b91c1c' : '#15803d',
                          }}
                        >
                          {s.optedOut ? 'আনসাবস্ক্রাইবড' : 'অ্যাক্টিভ'}
                        </span>
                      </td>
                      <td style={{ padding: '9px 10px', textAlign: 'right' }}>
                        {!s.optedOut && (
                          <button
                            type="button"
                            onClick={() => handleComposeForSingleUser(s)}
                            style={{
                              padding: '5px 10px',
                              borderRadius: 8,
                              border: '1px solid #0D7C73',
                              background: '#f0fdfa',
                              color: '#0f766e',
                              fontSize: 11.5,
                              fontWeight: 700,
                              cursor: 'pointer',
                              fontFamily: 'inherit',
                            }}
                          >
                            ✉️ মেইল পাঠান
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: PROVIDER SETUP & HISTORY */}
      {subTab === 'setup' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(340px, 100%), 1fr))', gap: 16 }}>
          <form onSubmit={handleSaveConfig} style={panelStyle}>
            <div style={{ fontSize: 15, fontWeight: 800, color: '#0F2942', marginBottom: 6 }}>
              ⚙️ ফ্রি ইমেইল সার্ভার সেটআপ (Gmail / Custom SMTP / Resend)
            </div>

            {cfgProvider === 'gmail' && (
              <div style={{ fontSize: 12.5, color: '#0f2942', background: '#f0fdfa', border: '1px solid #99f6e4', borderRadius: 10, padding: '10px 12px', marginBottom: 14, lineHeight: 1.6 }}>
                <strong>⭐ সবচেয়ে সহজ (কোনো OTP বা নতুন অ্যাকাউন্ট লাগবে না • দিনে ৫০০ ফ্রি ইমেইল):</strong>
                <br />
                ১) আপনার Gmail-এ{' '}
                <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noopener noreferrer" style={{ color: '#0D7C73', fontWeight: 700 }}>
                  Google App Passwords <ExternalLink size={11} style={{ display: 'inline' }} />
                </a>{' '}
                ওপেন করুন (2-Step Verification অন থাকতে হবে)।
                <br />
                ২) App Name-এ <code>Al-Afiyah</code> লিখে Create চাপুন → ১৬ অক্ষরের পাসওয়ার্ডটি কপি করে নিচে বসিয়ে সেভ করুন!
              </div>
            )}

            {cfgProvider === 'resend' && (
              <div style={{ fontSize: 12.5, color: '#0f2942', background: '#f0fdfa', border: '1px solid #99f6e4', borderRadius: 10, padding: '10px 12px', marginBottom: 14, lineHeight: 1.6 }}>
                <strong>Resend (কোনো ফোন OTP নেই • ১ ক্লিকে Google/GitHub সাইন-ইন):</strong>{' '}
                <a href="https://resend.com" target="_blank" rel="noopener noreferrer" style={{ color: '#0D7C73', fontWeight: 700 }}>
                  Resend.com <ExternalLink size={11} style={{ display: 'inline' }} />
                </a>{' '}
                থেকে API Key কপি করে নিচে বসান (প্রতিদিন ১০০ ফ্রি ইমেইল)।
              </div>
            )}

            {cfgProvider === 'smtp' && (
              <div style={{ fontSize: 12.5, color: '#0f2942', background: '#f0fdfa', border: '1px solid #99f6e4', borderRadius: 10, padding: '10px 12px', marginBottom: 14, lineHeight: 1.6 }}>
                <strong>কাস্টম হসপিটাল ইমেইল (যেমন info@alafiyahhospital.com):</strong> আপনার cPanel / Zoho / Hostinger SMTP Host, Port (465 বা 587) ও ইমেইল পাসওয়ার্ড দিন।
              </div>
            )}

            {cfgProvider === 'brevo' && (
              <div style={{ fontSize: 12.5, color: '#475569', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: '10px 12px', marginBottom: 14, lineHeight: 1.55 }}>
                Brevo ড্যাশবোর্ডের <em>SMTP & API → API Keys</em> থেকে API Key কপি করে নিচে বসান।
              </div>
            )}

            <div style={{ marginBottom: 12 }}>
              <label style={labelStyle}>ইমেইল সার্ভিস প্রোভাইডার</label>
              <select value={cfgProvider} onChange={(e) => setCfgProvider(e.target.value)} style={inputStyle}>
                <option value="gmail">Gmail App Password (দিনে ৫০০ ফ্রি • কোনো OTP নেই ⭐)</option>
                <option value="smtp">কাস্টম হসপিটাল SMTP (info@alafiyahhospital.com)</option>
                <option value="resend">Resend.com (দিনে ১০০ ফ্রি • Google লগইন, OTP নেই)</option>
                <option value="brevo">Brevo (দিনে ৩০০ ফ্রি)</option>
              </select>
            </div>

            <div style={{ marginBottom: 12 }}>
              <label style={labelStyle}>প্রেরকের নাম (Sender Name)</label>
              <input
                type="text"
                value={cfgFromName}
                onChange={(e) => setCfgFromName(e.target.value)}
                style={inputStyle}
                placeholder="আল-আফিয়াহ হসপিটাল"
              />
            </div>

            <div style={{ marginBottom: 12 }}>
              <label style={labelStyle}>
                {cfgProvider === 'gmail' ? 'আপনার Gmail ঠিকানা *' : 'প্রেরকের ইমেইল (Sender Email) *'}
              </label>
              <input
                type="email"
                value={cfgFromEmail}
                onChange={(e) => setCfgFromEmail(e.target.value)}
                style={inputStyle}
                placeholder={cfgProvider === 'gmail' ? 'যেমন: alafiyahhospital@gmail.com' : 'যেমন: info@alafiyahhospital.com'}
                required
              />
            </div>

            {cfgProvider === 'smtp' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 0.7fr', gap: 10, marginBottom: 12 }}>
                <div>
                  <label style={labelStyle}>SMTP Host *</label>
                  <input
                    type="text"
                    value={cfgSmtpHost}
                    onChange={(e) => setCfgSmtpHost(e.target.value)}
                    style={inputStyle}
                    placeholder="mail.alafiyahhospital.com"
                    required
                  />
                </div>
                <div>
                  <label style={labelStyle}>Port</label>
                  <input
                    type="number"
                    value={cfgSmtpPort}
                    onChange={(e) => setCfgSmtpPort(e.target.value)}
                    style={inputStyle}
                    placeholder="465"
                  />
                </div>
              </div>
            )}

            <div style={{ marginBottom: 14 }}>
              <label style={labelStyle}>
                {cfgProvider === 'gmail'
                  ? 'Google App Password (১৬ অক্ষরের)'
                  : cfgProvider === 'smtp'
                  ? 'ইমেইল পাসওয়ার্ড (SMTP Password)'
                  : 'API Key'}{' '}
                {config.hasApiKey ? '(আগে সেভ করা আছে — পরিবর্তন করতে চাইলে নতুন দিন)' : '*'}
              </label>
              <input
                type="password"
                value={cfgApiKey}
                onChange={(e) => setCfgApiKey(e.target.value)}
                style={inputStyle}
                placeholder={
                  config.hasApiKey
                    ? '••••••••••••••••••••'
                    : cfgProvider === 'gmail'
                    ? 'abcd efgh ijkl mnop'
                    : cfgProvider === 'smtp'
                    ? 'ইমেইল পাসওয়ার্ড লিখুন'
                    : 're_... বা xkeysib-...'
                }
              />
            </div>

            <button
              type="submit"
              disabled={savingCfg}
              style={{
                width: '100%',
                padding: '11px 16px',
                borderRadius: 10,
                border: 'none',
                background: '#0F2942',
                color: '#fff',
                fontWeight: 700,
                fontSize: 13.5,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                fontFamily: 'inherit',
              }}
            >
              <Save size={15} /> {savingCfg ? 'সেভ হচ্ছে...' : 'ইমেইল সেটআপ সেভ করুন'}
            </button>
          </form>

          {/* Campaign History */}
          <div style={panelStyle}>
            <div style={{ fontSize: 15, fontWeight: 800, color: '#0F2942', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
              <History size={16} color="#0D7C73" /> পাঠানো ইমেইল ক্যাম্পেইন হিস্ট্রি
            </div>
            {logs.length === 0 ? (
              <div style={{ padding: 20, textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>
                এখনো কোনো ইমেইল ক্যাম্পেইন পাঠানো হয়নি।
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {logs.map((lg) => (
                  <div key={lg.id} style={{ padding: '10px 12px', borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#0F2942' }}>{lg.subject}</div>
                    <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 4, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
                      <span>
                        ✅ সফল: <strong style={{ color: '#15803d' }}>{lg.sentCount}</strong> • ব্যর্থ: {lg.failedCount} ({lg.audienceLabel})
                      </span>
                      <span>{lg.createdAt ? new Date(lg.createdAt).toLocaleDateString('bn-BD') : ''}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const panelStyle = {
  background: '#ffffff',
  border: '1px solid #e2e8f0',
  borderRadius: 14,
  padding: '16px 18px',
};

const statBoxStyle = {
  background: '#ffffff',
  border: '1px solid #e2e8f0',
  borderRadius: 12,
  padding: '13px 15px',
};

const statLabelStyle = {
  fontSize: 12,
  fontWeight: 600,
  color: '#64748b',
};

const statValStyle = {
  fontSize: 22,
  fontWeight: 800,
  marginTop: 2,
};

const labelStyle = {
  display: 'block',
  fontSize: 12.5,
  fontWeight: 700,
  color: '#334155',
  marginBottom: 5,
};

const inputStyle = {
  width: '100%',
  padding: '9px 12px',
  borderRadius: 9,
  border: '1.5px solid #cbd5e1',
  fontSize: 13.5,
  fontFamily: 'inherit',
  outline: 'none',
  boxSizing: 'border-box',
  background: '#fff',
};

const pillStyle = (active) => ({
  padding: '6px 12px',
  borderRadius: 999,
  border: `1.5px solid ${active ? '#0D7C73' : '#cbd5e1'}`,
  background: active ? '#f0fdfa' : '#fff',
  color: active ? '#0D7C73' : '#475569',
  fontSize: 12,
  fontWeight: 700,
  cursor: 'pointer',
  fontFamily: 'inherit',
});
