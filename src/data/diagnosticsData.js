// src/data/diagnosticsData.js
// ==================================================
// 🧪 Al-Afiyah Hospital & Diagnostic Centre — Master Diagnostic Catalog
// ==================================================
// ✅ Shared by React UI (/diagnostics, /diagnostics/:slug, /tests, /packages),
//    Vercel SEO SSR (/api/seo-page), Dynamic Sitemap (/api/sitemap), and AI Chatbot
// ✅ Bilingual (English + Easy Bengali) optimized for Chattogram / Bakalia Google SEO
// ==================================================

export const DIAGNOSTIC_GROUPS = [
  {
    id: 'laboratory',
    titleBn: 'ল্যাবরেটরি ও প্যাথলজি সেবা',
    subtitleBn: 'মান-নিয়ন্ত্রিত অটোমেটেড অ্যানালাইজার ও দক্ষ টেকনোলজিস্টের মাধ্যমে নির্ভুল পরীক্ষা',
    badge: 'ল্যাব',
  },
  {
    id: 'imaging',
    titleBn: 'ইমেজিং ও স্ক্যান',
    subtitleBn: 'উচ্চ রেজোলিউশনের আধুনিক ডিজিটাল এক্স-রে, আল্ট্রাসনোগ্রাফি ও কালার ডপলার',
    badge: 'ইমেজিং',
  },
  {
    id: 'cardiac',
    titleBn: 'হৃদরোগ পরীক্ষা',
    subtitleBn: 'দ্রুত ও নির্ভুল কার্ডিয়াক ডায়াগনস্টিক সেবা',
    badge: 'কার্ডিয়াক',
  },
  {
    id: 'endoscopy',
    titleBn: 'এন্ডোস্কপি ও গ্যাস্ট্রো পরীক্ষা',
    subtitleBn: 'বিশেষজ্ঞ চিকিৎসকের তত্ত্বাবধানে নিরাপদ এন্ডোস্কপি ও কোলনোস্কপি',
    badge: 'এন্ডোস্কপি',
  },
  {
    id: 'home',
    titleBn: 'আপনার বাসায় ডায়াগনস্টিক সেবা',
    subtitleBn: 'হাসপাতালে না এসেই অভিজ্ঞ টেকনোলজিস্টের মাধ্যমে বাসা থেকে নমুনা সংগ্রহ',
    badge: 'হোম কেয়ার',
  },
];

export const DIAGNOSTIC_SERVICES = [
  {
    slug: 'pathology',
    group: 'laboratory',
    nameEn: 'Pathology & Laboratory Services',
    nameBn: 'প্যাথলজি ও ল্যাবরেটরি সেবা',
    shortDesc: 'রক্ত, প্রস্রাব ও পায়খানার সব ধরনের রুটিন ও বিশেষায়িত পরীক্ষা।',
    overview:
      'আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টারের কেন্দ্রীয় ল্যাবরেটরিতে আন্তর্জাতিক মান-নিয়ন্ত্রিত অটোমেটেড অ্যানালাইজার ও অভিজ্ঞ প্যাথলজিস্টদের তত্ত্বাবধানে সব ধরনের রুটিন ও বিশেষ পরীক্ষা অত্যন্ত নির্ভুলভাবে সম্পন্ন করা হয়।',
    preparation: 'কিছু পরীক্ষার জন্য ৮–১২ ঘণ্টা খালি পেটে (Fasting) থাকা প্রয়োজন। নিয়মিত কোনো ওষুধ খেলে স্যাম্পল দেওয়ার আগে ল্যাবে জানান।',
    reportTime: 'বেশিরভাগ রুটিন পরীক্ষার রিপোর্ট একই দিনে রাত ৮টায় প্রদান করা হয়।',
    equipment: 'ফুল্লি অটোমেটেড অ্যানালাইজার, সেন্ট্রিফিউজ ও আধুনিক ডিজিটাল মাইক্রোস্কোপি সিস্টেম।',
    icon: 'FlaskConical',
    color: '#0d9488',
    seoTitle: 'Pathology & Laboratory Services in Bakalia, Chattogram | আল-আফিয়াহ হসপিটাল',
    seoDescription:
      'চট্টগ্রাম বাকলিয়ায় আল-আফিয়াহ হসপিটালে সাশ্রয়ী মূল্যে ও আকর্ষণীয় ডিসকাউন্টে আধুনিক প্যাথলজি ও ল্যাবরেটরি পরীক্ষা (রক্ত, প্রস্রাব, বায়োকেমিস্ট্রি, হরমোন)। একই দিনে নির্ভুল রিপোর্ট।',
    keywords: 'pathology lab bakalia chattogram, blood test chittagong, আল-আফিয়াহ প্যাথলজি, রক্ত পরীক্ষা চট্টগ্রাম',
  },
  {
    slug: 'hematology',
    group: 'laboratory',
    nameEn: 'Hematology',
    nameBn: 'হেমাটোলজি (রক্তের পরীক্ষা)',
    shortDesc: 'সিবিসি, হিমোগ্লোবিন, প্লেটলেট, রক্তের গ্রুপ ও ব্লিডিং ডিসঅর্ডার পরীক্ষা।',
    overview:
      'রক্তশূন্যতা, জ্বর, ডেঙ্গু, ইনফেকশন কিংবা রক্ত জমাট বাঁধার সমস্যা নির্ণয়ে আমাদের হেমাটোলজি বিভাগে ৫-পার্ট অটোমেটেড হেমাটোলজি অ্যানালাইজারের মাধ্যমে দ্রুত ও নিখুঁত রিপোর্ট প্রদান করা হয়।',
    preparation: 'বেশিরভাগ হেমাটোলজি পরীক্ষার জন্য খালি পেটে আসার প্রয়োজন নেই—দিনের যেকোনো সময় নমুনা দেওয়া যায়।',
    reportTime: 'বেশিরভাগ রুটিন পরীক্ষার রিপোর্ট একই দিনে রাত ৮টায় প্রদান করা হয়।',
    equipment: '৫-পার্ট অটোমেটেড হেমাটোলজি অ্যানালাইজার ও কোয়াগুলেশন অ্যানালাইজার।',
    icon: 'Droplets',
    color: '#dc2626',
    seoTitle: 'Hematology & CBC Blood Test in Chattogram | আল-আফিয়াহ হসপিটাল',
    seoDescription:
      'আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রামে নির্ভুল CBC, ESR, হিমোগ্লোবিন, প্লেটলেট, ব্লাড গ্রুপিং ও PT/INR পরীক্ষা। দ্রুত রিপোর্ট ও সাশ্রয়ী মূল্য।',
    keywords: 'CBC test chattogram, hematology bakalia, blood group test, প্লেটলেট ও ডেঙ্গু রক্ত পরীক্ষা',
  },
  {
    slug: 'biochemistry',
    group: 'laboratory',
    nameEn: 'Biochemistry',
    nameBn: 'বায়োকেমিস্ট্রি (ডায়াবেটিস, লিভার ও কিডনি)',
    shortDesc: 'ডায়াবেটিস, কোলেস্টেরল, লিভার ফাংশন (LFT), কিডনি ও ইলেকট্রোলাইট পরীক্ষা।',
    overview:
      'ডায়াবেটিস নিয়ন্ত্রণ, হার্টের ঝুঁকি (লিপিড প্রোফাইল), লিভার ও কিডনির কার্যকারিতা যাচাইয়ে আমাদের বায়োকেমিস্ট্রি ল্যাবে উচ্চ নির্ভুলতার অটোমেটেড রিএজেন্ট ব্যবহার করে পরীক্ষা করা হয়।',
    preparation: 'ফাস্টিং ব্লাড সুগার (FBS) ও লিপিড প্রোফাইলের জন্য ৮–১২ ঘণ্টা খালি পেটে (শুধু পানি পান করা যাবে) আসতে হবে।',
    reportTime: 'বেশিরভাগ রুটিন পরীক্ষার রিপোর্ট একই দিনে রাত ৮টায় প্রদান করা হয়।',
    equipment: 'ফুল্লি অটোমেটেড ক্লিনিক্যাল বায়োকেমিস্ট্রি ও ইলেকট্রোলাইট অ্যানালাইজার।',
    icon: 'TestTube2',
    color: '#1c5fa8',
    seoTitle: 'Biochemistry, Diabetes, Liver & Kidney Test Chattogram | আল-আফিয়াহ হসপিটাল',
    seoDescription:
      'বাকলিয়া চট্টগ্রামে HbA1c, Lipid Profile, SGPT (LFT), Serum Creatinine, Uric Acid ও Electrolytes পরীক্ষা সাশ্রয়ী মূল্যে ও দ্রুত রিপোর্টে।',
    keywords: 'biochemistry test chattogram, lipid profile bakalia, creatinine test, HbA1c chittagong, ডায়াবেটিস পরীক্ষা',
  },
  {
    slug: 'microbiology',
    group: 'laboratory',
    nameEn: 'Microbiology',
    nameBn: 'মাইক্রোবায়োলজি ও কালচার',
    shortDesc: 'প্রস্রাব, রক্ত ও কফের ইনফেকশন এবং কালচার অ্যান্ড সেনসিটিভিটি (C/S) পরীক্ষা।',
    overview:
      'ব্যাকটেরিয়া ও ফাঙ্গাল ইনফেকশন শনাক্তকরণ এবং কোন অ্যান্টিবায়োটিক সবচেয়ে কার্যকর তা নির্ণয়ে আমাদের মাইক্রোবায়োলজি বিভাগে জীবাণুমুক্ত পরিবেশে কালচার ও সেনসিটিভিটি পরীক্ষা করা হয়।',
    preparation: 'কালচার (C/S) পরীক্ষার আগে অ্যান্টিবায়োটিক শুরু না করে নমুনা দিলে সবচেয়ে নির্ভুল ফলাফল পাওয়া যায়।',
    reportTime: 'রুটিন R/E রিপোর্ট একই দিনে রাত ৮টায় এবং কালচার (C/S) রিপোর্ট ৪৮–৭২ ঘণ্টার মধ্যে প্রদান করা হয়।',
    equipment: 'বায়োসেফটি ক্যাবিনেট, ইনকিউবেটর ও আধুনিক কালচার মিডিয়া সিস্টেম।',
    icon: 'Microscope',
    color: '#059669',
    seoTitle: 'Microbiology & Culture Sensitivity (C/S) Test Chattogram | আল-আফিয়াহ',
    seoDescription:
      'চট্টগ্রামে Urine R/E, Urine C/S, Blood Culture, Stool R/E ও Sputum AFB পরীক্ষা বিশ্বস্ত ল্যাবে—আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রাম।',
    keywords: 'urine culture chattogram, microbiology lab bakalia, blood c/s test chittagong',
  },
  {
    slug: 'immunology-serology',
    group: 'laboratory',
    nameEn: 'Immunology & Serology',
    nameBn: 'ইমিউনোলজি ও সেরোলজি',
    shortDesc: 'ডেঙ্গু, হেপাটাইটিস (HBsAg, HCV), টাইফয়েড, বাত ও অটোইমিউন পরীক্ষা।',
    overview:
      'ভাইরাল জ্বর (ডেঙ্গু NS1/IgM), হেপাটাইটিস স্ক্রিনিং, CRP, বাতরোগ (RA Factor, ASO Titre) এবং বিভিন্ন অ্যান্টিবডি পরীক্ষা নির্ভুলভাবে সম্পন্ন করা হয়।',
    preparation: 'কোনো বিশেষ প্রস্তুতির প্রয়োজন নেই। প্রয়োজনে আগের রিপোর্ট সাথে আনতে পারেন।',
    reportTime: 'বেশিরভাগ রুটিন ও সেরোলজি পরীক্ষার রিপোর্ট একই দিনে রাত ৮টায় প্রদান করা হয়।',
    equipment: 'ইমিউনোঅ্যাসে অ্যানালাইজার ও উচ্চ-সংবেদনশীল সেরোলজি কিট।',
    icon: 'ShieldPlus',
    color: '#7c3aed',
    seoTitle: 'Dengue, Hepatitis & Immunology Serology Test Chattogram | আল-আফিয়াহ',
    seoDescription:
      'বাকলিয়া চট্টগ্রামে Dengue NS1, HBsAg, Anti-HCV, CRP, Widal ও RA Factor পরীক্ষা দ্রুত ও নির্ভুল রিপোর্টে—আল-আফিয়াহ হসপিটাল।',
    keywords: 'dengue ns1 test chattogram, hbsag test bakalia, crp widal test chittagong',
  },
  {
    slug: 'hormone-thyroid',
    group: 'laboratory',
    nameEn: 'Hormone & Thyroid Test',
    nameBn: 'হরমোন, থাইরয়েড ও ভিটামিন',
    shortDesc: 'থাইরয়েড (TSH, FT3, FT4), ভিটামিন-ডি, ভিটামিন বি-১২ ও প্রজনন হরমোন পরীক্ষা।',
    overview:
      'থাইরয়েড সমস্যা, বন্ধ্যাত্ব, অনিয়মিত ঋতুস্রাব, চুল পড়া কিংবা দুর্বলতার কারণ নির্ণয়ে সব ধরনের হরমোন ও ভিটামিন পরীক্ষা উন্নত অটোমেটেড ইমিউনোঅ্যাসে মেশিনে করা হয়।',
    preparation: 'থাইরয়েডের ওষুধ খেলে সকালের ডোজ খাওয়ার আগে অথবা ডাক্তারের নির্দেশমতো নমুনা দেওয়া ভালো।',
    reportTime: 'বেশিরভাগ রুটিন হরমোন ও থাইরয়েড পরীক্ষার রিপোর্ট একই দিনে রাত ৮টায় প্রদান করা হয়।',
    equipment: 'উচ্চ নির্ভুলতার অটোমেটেড কেমিলুমিনেসেন্স (CLIA) হরমোন অ্যানালাইজার।',
    icon: 'Dna',
    color: '#db2777',
    seoTitle: 'Thyroid (TSH, FT3, FT4), Vitamin D & Hormone Test Chattogram | আল-আফিয়াহ',
    seoDescription:
      'চট্টগ্রামে থাইরয়েড (TSH, FT3, FT4), Vitamin D, Vitamin B12, Prolactin, Beta-hCG ও হরমোন পরীক্ষা আকর্ষণীয় ডিসকাউন্টে—আল-আফিয়াহ হসপিটাল।',
    keywords: 'thyroid test chattogram, vitamin d test bakalia, hormone test chittagong, tsh test',
  },
  {
    slug: 'histopathology',
    group: 'laboratory',
    nameEn: 'Histopathology',
    nameBn: 'হিস্টোপ্যাথলজি ও বায়োপসি',
    shortDesc: 'টিস্যু বায়োপসি, এফএনএসি (FNAC) ও প্যাপ স্মিয়ার (PAP Smear) পরীক্ষা।',
    overview:
      'অণুবীক্ষণ যন্ত্রে টিস্যু ও কোষ পরীক্ষা করে টিউমার, ক্যান্সার বা জটিল রোগ নির্ভুলভাবে শনাক্ত করতে অভিজ্ঞ হিস্টোপ্যাথলজিস্টদের তত্ত্বাবধানে বায়োপসি, FNAC ও সাইটোলজি পরীক্ষা করা হয়।',
    preparation: 'পূর্ববর্তী কোনো আল্ট্রাসনোগ্রাফি, এক্স-রে বা ডাক্তারের ক্লিনিক্যাল নোট থাকলে অবশ্যই সাথে আনুন।',
    reportTime: 'FNAC/PAP Smear সাধারণত ৩–৫ কর্মদিবস এবং বায়োপসি ৫–৭ কর্মদিবস।',
    equipment: 'উন্নত টিস্যু প্রসেসর, মাইক্রোটোম ও হাই-রেজোলিউশন বাইনোকুলার মাইক্রোস্কোপ।',
    icon: 'SearchCheck',
    color: '#9333ea',
    seoTitle: 'Histopathology, Biopsy, FNAC & PAP Smear in Chattogram | আল-আফিয়াহ',
    seoDescription:
      'চট্টগ্রাম বাকলিয়ায় নির্ভরযোগ্য বায়োপসি, FNAC ও PAP Smear হিস্টোপ্যাথলজি পরীক্ষা—আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার।',
    keywords: 'histopathology chattogram, biopsy fnac bakalia, pap smear chittagong',
  },
  {
    slug: 'digital-xray',
    group: 'imaging',
    nameEn: 'Digital X-Ray',
    nameBn: 'ডিজিটাল এক্স-রে',
    shortDesc: 'বুক, মেরুদণ্ড, হাড়-জোড়া, পেট ও সাইনাসের স্বচ্ছ ডিজিটাল এক্স-রে।',
    overview:
      'স্বল্প রেডিয়েশনে ক্রিস্টাল-ক্লিয়ার ছবির জন্য আমাদের রেডিওলজি বিভাগে আধুনিক ডিজিটাল এক্স-রে (DR/CR) মেশিন রয়েছে এবং অভিজ্ঞ রেডিওলজিস্টদের মাধ্যমে রিপোর্ট প্রদান করা হয়।',
    preparation: 'পরীক্ষার স্থানে কোনো ধাতব বস্তু, চেইন বা ঘড়ি থাকলে খুলে রাখতে হবে। গর্ভবতী হলে অবশ্যই আগে জানান।',
    reportTime: 'এক্স-রে ফিল্ম ও রিপোর্ট সাধারণত ৩০–৬০ মিনিটের মধ্যে পাওয়া যায়।',
    equipment: 'হাই-ফ্রিকোয়েন্সি ডিজিটাল এক্স-রে ও ড্রাই লেজার ফিল্ম প্রিন্টার।',
    icon: 'ScanLine',
    color: '#0284c7',
    seoTitle: 'Digital X-Ray in Bakalia, Chattogram | আল-আফিয়াহ হসপিটাল',
    seoDescription:
      'চট্টগ্রাম বাকলিয়ায় আধুনিক ডিজিটাল এক্স-রে (Chest X-Ray, Spine, Knee, KUB, PNS) দ্রুত রিপোর্ট ও সাশ্রয়ী মূল্যে—আল-আফিয়াহ হসপিটাল।',
    keywords: 'digital x-ray bakalia chattogram, chest x-ray chittagong, ডিজিটাল এক্স-রে চট্টগ্রাম',
  },
  {
    slug: 'ultrasonography',
    group: 'imaging',
    nameEn: 'Ultrasonography (USG)',
    nameBn: 'আল্ট্রাসনোগ্রাফি (USG)',
    shortDesc: 'সম্পূর্ণ পেট, প্রেগন্যান্সি প্রোফাইল, কিডনি, থাইরয়েড ও স্তনের আল্ট্রাসনোগ্রাম।',
    overview:
      'অভিজ্ঞ পুরুষ ও মহিলা সনোলজিস্টদের তত্ত্বাবধানে হাই-রেজোলিউশন 4D কালার আল্ট্রাসনোগ্রাফি মেশিনে সম্পূর্ণ নিরাপদ ও ব্যথামুক্ত আল্ট্রাসনোগ্রাম করা হয়। মহিলা রোগীদের জন্য মহিলা চিকিৎসকের বিশেষ ব্যবস্থা রয়েছে।',
    preparation: 'পেটের USG (Whole Abdomen)-এর জন্য ৬ ঘণ্টা খালি পেটে এবং প্রেগন্যান্সি/তলপেটের USG-এর জন্য পর্যাপ্ত পানি পান করে প্রস্রাব ধরে রাখতে হয়।',
    reportTime: 'পরীক্ষা শেষ হওয়ার ১৫–৩০ মিনিটের মধ্যেই রিপোর্ট হাতে পাওয়া যায়।',
    equipment: 'উচ্চ রেজোলিউশনের আধুনিক 4D কালার আল্ট্রাসনোগ্রাফি সিস্টেম।',
    icon: 'Radio',
    color: '#0891b2',
    seoTitle: 'Ultrasonography (USG) & Pregnancy Scan in Bakalia, Chattogram | আল-আফিয়াহ',
    seoDescription:
      'বাকলিয়া চট্টগ্রামে অভিজ্ঞ মহিলা ও পুরুষ ডাক্তার দ্বারা USG Whole Abdomen, Pregnancy Profile ও 4D আল্ট্রাসনোগ্রাফি—আল-আফিয়াহ হসপিটাল।',
    keywords: 'ultrasonography bakalia chattogram, pregnancy usg chittagong, female doctor usg chattogram, আল্ট্রাসনোগ্রাফি',
  },
  {
    slug: 'color-doppler',
    group: 'imaging',
    nameEn: 'Color Doppler',
    nameBn: 'কালার ডপলার স্টাডি',
    shortDesc: 'গর্ভাবস্থার ডপলার, হাত-পায়ের রক্তনালী ও ক্যারোটিড আর্টারি ডপলার পরীক্ষা।',
    overview:
      'রক্তনালীতে ব্লক, ভ্যারিকোজ ভেইন কিংবা গর্ভের শিশুর রক্ত সঞ্চালন পর্যবেক্ষণে আমাদের কালার ডপলার আল্ট্রাসাউন্ড অত্যন্ত কার্যকর ও নির্ভুল ফলাফল দেয়।',
    preparation: 'পূর্ববর্তী আল্ট্রাসনোগ্রাফি রিপোর্ট ও ডাক্তারের প্রেসক্রিপশন সাথে আনুন।',
    reportTime: 'পরীক্ষার ৩০–৪৫ মিনিটের মধ্যেই বিস্তারিত কালার রিপোর্ট পাওয়া যায়।',
    equipment: 'অ্যাডভান্সড পালসড-ওয়েভ ও কালার ডপলার আল্ট্রাসাউন্ড সিস্টেম।',
    icon: 'Activity',
    color: '#4f46e5',
    seoTitle: 'Color Doppler Ultrasound in Chattogram | আল-আফিয়াহ হসপিটাল',
    seoDescription:
      'চট্টগ্রাম বাকলিয়ায় Pregnancy Color Doppler, Carotid Doppler ও Lower Limb Venous/Arterial Doppler পরীক্ষা—আল-আফিয়াহ হসপিটাল।',
    keywords: 'color doppler chattogram, pregnancy doppler bakalia, venous doppler chittagong',
  },
  {
    slug: 'ecg',
    group: 'cardiac',
    nameEn: 'ECG (12-Lead Digital)',
    nameBn: 'ডিজিটাল ইসিজি (ECG)',
    shortDesc: 'হৃদস্পন্দন, বুকে ব্যথা ও হার্টের ছন্দ নির্ণয়ে ১২-লিড ডিজিটাল ইসিজি।',
    overview:
      'বুকে ব্যথা, বুক ধড়ফড় করা বা উচ্চ রক্তচাপের রোগীদের জন্য তাৎক্ষণিক ১২-লিড ডিজিটাল ইসিজি সুবিধা রয়েছে—মহিলা রোগীদের জন্য আলাদা প্রাইভেসি ও মহিলা টেকনোলজিস্টের ব্যবস্থা আছে।',
    preparation: 'কোনো প্রস্তুতির প্রয়োজন নেই। ঢিলেঢালা পোশাক পরলে সুবিধা হয়।',
    reportTime: 'মাত্র ৫–১৫ মিনিটের মধ্যেই ইসিজি গ্রাফ ও রিপোর্ট প্রদান করা হয়।',
    equipment: '১২-চ্যানেল হাই-প্রিসিশন ডিজিটাল ইসিজি মেশিন।',
    icon: 'HeartPulse',
    color: '#e11d48',
    seoTitle: '12-Lead Digital ECG Test in Bakalia, Chattogram | আল-আফিয়াহ হসপিটাল',
    seoDescription:
      'বাকলিয়া চট্টগ্রামে ১০ মিনিটে নির্ভুল ১২-লিড ডিজিটাল ইসিজি (ECG) পরীক্ষা ও কার্ডিওলজিস্ট পরামর্শ—আল-আফিয়াহ হসপিটাল।',
    keywords: 'ecg test bakalia chattogram, heart ecg chittagong, ডিজিটাল ইসিজি চট্টগ্রাম',
  },
  {
    slug: 'echocardiography',
    group: 'cardiac',
    nameEn: 'Echocardiography (Echo)',
    nameBn: 'ইকোকার্ডিওগ্রাফি (হার্টের আল্ট্রাসাউন্ড)',
    shortDesc: 'হৃদযন্ত্রের ভালভ, পাম্পিং ক্ষমতা (EF%) ও জন্মগত হৃদরোগ নির্ণয়।',
    overview:
      'অভিজ্ঞ হৃদরোগ বিশেষজ্ঞ (কার্ডিওলজিস্ট) সরাসরি 2D ও কালার ডপলার ইকোকার্ডিওগ্রাফির মাধ্যমে আপনার হার্টের ভালভ, চেম্বার ও কার্যকারিতা নিখুঁতভাবে পরীক্ষা করেন।',
    preparation: 'বিশেষ কোনো প্রস্তুতি লাগে না; আগের ইসিজি বা প্রেসক্রিপশন সাথে আনলে ভালো।',
    reportTime: 'পরীক্ষা শেষে ১৫–৩০ মিনিটের মধ্যে কার্ডিওলজিস্ট স্বাক্ষরিত রিপোর্ট।',
    equipment: 'কার্ডিয়াক কালার ডপলার 2D ইকোকার্ডিওগ্রাফি মেশিন।',
    icon: 'Heart',
    color: '#be123c',
    seoTitle: 'Color Doppler Echocardiography (Echo) in Chattogram | আল-আফিয়াহ হসপিটাল',
    seoDescription:
      'চট্টগ্রামে বিশেষজ্ঞ কার্ডিওলজিস্ট দ্বারা 2D ও Color Doppler Echocardiography (Echo) পরীক্ষা—আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রাম।',
    keywords: 'echocardiography chattogram, color doppler echo bakalia, হার্টের ইকো পরীক্ষা',
  },
  {
    slug: 'endoscopy',
    group: 'endoscopy',
    nameEn: 'Endoscopy & Colonoscopy',
    nameBn: 'এন্ডোস্কপি ও কোলনোস্কপি',
    shortDesc: 'পাকস্থলী, খাদ্যনালী, আলসার ও অন্ত্রের রোগ নির্ণয়ে আধুনিক ভিডিও এন্ডোস্কপি।',
    overview:
      'দীর্ঘদিনের গ্যাস্ট্রিক, আলসার, পেটে ব্যথা বা অন্ত্রের সমস্যা নির্ণয়ে অভিজ্ঞ গ্যাস্ট্রোএন্টারোলজিস্ট ও সার্জনদের তত্ত্বাবধানে আধুনিক ভিডিও এন্ডোস্কপি ও কোলনোস্কপি করা হয়।',
    preparation: 'এন্ডোস্কপির আগে অন্তত ৮ ঘণ্টা খালি পেটে থাকতে হবে। কোলনোস্কপির আগে নির্দিষ্ট বাওয়েল প্রিপারেশন গাইড মেনে চলতে হয়।',
    reportTime: 'পরীক্ষা শেষে ৩০–৬০ মিনিটের মধ্যে কালার ছবিসহ বিস্তারিত রিপোর্ট।',
    equipment: 'হাই-ডেফিনিশন ভিডিও এন্ডোস্কপি ও কোলনোস্কপি সিস্টেম।',
    icon: 'Stethoscope',
    color: '#0f766e',
    seoTitle: 'Video Endoscopy & Colonoscopy in Chattogram | আল-আফিয়াহ হসপিটাল',
    seoDescription:
      'চট্টগ্রাম বাকলিয়ায় অভিজ্ঞ বিশেষজ্ঞ দ্বারা নিরাপদ ভিডিও এন্ডোস্কপি ও কোলনোস্কপি পরীক্ষা—আল-আফিয়াহ হসপিটাল।',
    keywords: 'endoscopy chattogram, colonoscopy bakalia, গ্যাস্ট্রিক এন্ডোস্কপি চট্টগ্রাম',
  },
  {
    slug: 'home-sample-collection',
    group: 'home',
    nameEn: 'Home Sample Collection',
    nameBn: 'বাসা থেকে নমুনা সংগ্রহ',
    shortDesc: 'বয়স্ক, গর্ভবতী ও ব্যস্ত রোগীদের জন্য বাসায় গিয়ে নিরাপদ রক্ত ও প্রস্রাবের নমুনা সংগ্রহ।',
    overview:
      'হাসপাতালে আসার ঝামেলা ছাড়াই এখন আপনার বাসা বা অফিস থেকে আমাদের প্রশিক্ষিত ও বিশ্বস্ত ল্যাব টেকনোলজিস্ট সম্পূর্ণ জীবাণুমুক্ত উপায়ে রক্ত, প্রস্রাব ও অন্যান্য নমুনা সংগ্রহ করবেন।',
    preparation: 'বুকিংয়ের সময় পছন্দের তারিখ, সকাল/বিকাল স্লট ও পূর্ণ ঠিকানা দিন। খালি পেটের পরীক্ষা হলে সকালের স্লট বেছে নিন।',
    reportTime: 'বেশিরভাগ রুটিন পরীক্ষার রিপোর্ট একই দিনে রাত ৮টায় প্রদান করা হয় (ল্যাব বা হোয়াটসঅ্যাপে সংগ্রহ করা যায়)।',
    equipment: 'ভ্যাকুটেইনার জীবাণুমুক্ত কালেকশন কিট ও টেম্পারেচার-কন্ট্রোলড স্যাম্পল ক্যারিয়ার।',
    icon: 'Home',
    color: '#ea580c',
    seoTitle: 'Home Sample Collection in Bakalia, Chattogram | আল-আফিয়াহ ডায়াগনস্টিক',
    seoDescription:
      'চট্টগ্রাম বাকলিয়া ও আশেপাশের এলাকায় বাসা থেকে রক্ত ও প্যাথলজি নমুনা সংগ্রহ (Home Sample Collection)—অনলাইনে বুক করুন আল-আফিয়াহ হসপিটালে।',
    keywords: 'home sample collection chattogram, home blood test bakalia, বাসা থেকে রক্ত পরীক্ষা চট্টগ্রাম',
  },
];

// ==================================================
// 📋 Master Searchable Test List (150+ Real Clinical Tests — No Prices/Discounts)
// ==================================================
export const DIAGNOSTIC_TESTS = [
  // Hematology
  { code: 'HEM-001', name: 'CBC (Complete Blood Count) with ESR', nameBn: 'সিবিসি ও ইএসআর (রক্তের পূর্ণাঙ্গ পরীক্ষা)', serviceSlug: 'hematology', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'HEM-002', name: 'Hemoglobin (Hb%)', nameBn: 'হিমোগ্লোবিন পরীক্ষা', serviceSlug: 'hematology', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'HEM-003', name: 'Platelet Count', nameBn: 'প্লেটলেট কাউন্ট (ডেঙ্গু/জ্বর)', serviceSlug: 'hematology', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'HEM-004', name: 'Blood Grouping & Rh Typing', nameBn: 'রক্তের গ্রুপ নির্ণয়', serviceSlug: 'hematology', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'HEM-005', name: 'Peripheral Blood Film (PBF)', nameBn: 'পেরিফেরাল ব্লাড ফিল্ম', serviceSlug: 'hematology', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'HEM-006', name: 'Prothrombin Time (PT) with INR', nameBn: 'রক্ত জমাট বাঁধার পরীক্ষা (PT/INR)', serviceSlug: 'hematology', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'HEM-007', name: 'APTT / BT / CT', nameBn: 'ব্লিডিং ও ক্লটিং টাইম', serviceSlug: 'hematology', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'HEM-008', name: 'MP (Malaria Parasite)', nameBn: 'ম্যালেরিয়া প্যারাসাইট পরীক্ষা', serviceSlug: 'hematology', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'HEM-009', name: 'ESR (Erythrocyte Sedimentation Rate)', nameBn: 'ইএসআর পরীক্ষা', serviceSlug: 'hematology', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'HEM-010', name: 'Reticulocyte Count', nameBn: 'রেটিকুলোসাইট কাউন্ট (রক্তশূন্যতা)', serviceSlug: 'hematology', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'HEM-011', name: 'Circulating Eosinophil Count (CE)', nameBn: 'সার্কুলেটিং ইওসিনোফিল (এলার্জি/অ্যাজমা)', serviceSlug: 'hematology', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'HEM-012', name: 'Hb Electrophoresis (Thalassemia Screening)', nameBn: 'থ্যালাসেমিয়া পরীক্ষা (Hb Electrophoresis)', serviceSlug: 'hematology', sample: 'Blood', fasting: false, reportTime: '২–৩ দিন' },
  { code: 'HEM-013', name: 'Blood Cross Matching & Screening', nameBn: 'রক্তের ক্রস ম্যাচিং পরীক্ষা', serviceSlug: 'hematology', sample: 'Blood', fasting: false, reportTime: '১–২ ঘণ্টা (জরুরি)' },
  { code: 'HEM-014', name: 'Coombs Test (Direct / Indirect)', nameBn: 'কুম্বস টেস্ট (ডাইরেক্ট ও ইনডাইরেক্ট)', serviceSlug: 'hematology', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },

  // Biochemistry
  { code: 'BIO-001', name: 'Fasting Blood Sugar (FBS)', nameBn: 'খালি পেটে ডায়াবেটিস পরীক্ষা', serviceSlug: 'biochemistry', sample: 'Blood', fasting: true, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'BIO-002', name: '2 Hours After Breakfast (2HABF)', nameBn: 'খাওয়ার ২ ঘণ্টা পর সুগার পরীক্ষা', serviceSlug: 'biochemistry', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'BIO-003', name: 'Random Blood Sugar (RBS)', nameBn: 'যেকোনো সময় ব্লাড সুগার', serviceSlug: 'biochemistry', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'BIO-004', name: 'HbA1c (3-Month Diabetes Average)', nameBn: 'এইচবিএওয়ানসি (৩ মাসের ডায়াবেটিস গড়)', serviceSlug: 'biochemistry', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'BIO-005', name: 'OGTT (Oral Glucose Tolerance Test)', nameBn: 'গর্ভাবস্থার ডায়াবেটিস টেস্ট (OGTT)', serviceSlug: 'biochemistry', sample: 'Blood', fasting: true, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'BIO-006', name: 'Lipid Profile (Cholesterol, TG, HDL, LDL)', nameBn: 'লিপিড প্রোফাইল (রক্তের চর্বি পরীক্ষা)', serviceSlug: 'biochemistry', sample: 'Blood', fasting: true, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'BIO-007', name: 'Liver Function Test (LFT / SGPT / SGOT / Bilirubin)', nameBn: 'লিভার ফাংশন টেস্ট (জন্ডিস ও লিভার)', serviceSlug: 'biochemistry', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'BIO-008', name: 'Serum Creatinine with eGFR', nameBn: 'সিরাম ক্রিয়েটিনিন (কিডনি পরীক্ষা)', serviceSlug: 'biochemistry', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'BIO-009', name: 'Blood Urea / BUN', nameBn: 'সিরাম ইউরিয়া / ব্লাড ইউরিয়া (কিডনি)', serviceSlug: 'biochemistry', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'BIO-010', name: 'Serum Electrolytes (Na+, K+, Cl-)', nameBn: 'সিরাম ইলেকট্রোলাইটস (লবণ পরীক্ষা)', serviceSlug: 'biochemistry', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'BIO-011', name: 'Serum Uric Acid', nameBn: 'ইউরিক এসিড (বাত ও গাঁটে ব্যথা)', serviceSlug: 'biochemistry', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'BIO-012', name: 'Serum Calcium & Phosphorus', nameBn: 'ক্যালসিয়াম ও ফসফরাস', serviceSlug: 'biochemistry', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'BIO-013', name: 'Serum Amylase & Lipase', nameBn: 'অ্যামাইলেজ ও লাইপেজ (প্যানক্রিয়াস)', serviceSlug: 'biochemistry', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'BIO-014', name: 'Troponin-I (Cardiac Marker)', nameBn: 'ট্রপোনিন-আই (হার্ট অ্যাটাক পরীক্ষা)', serviceSlug: 'biochemistry', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টা (জরুরি দ্রুত)' },
  { code: 'BIO-015', name: 'FBS & 2HABF (Combined Blood Sugar)', nameBn: 'খালি পেটে ও খাওয়ার ২ ঘণ্টা পর সুগার পরীক্ষা', serviceSlug: 'biochemistry', sample: 'Blood', fasting: true, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'BIO-016', name: 'Serum Amylase', nameBn: 'সিরাম অ্যামাইলেজ (অগ্ন্যাশয় পরীক্ষা)', serviceSlug: 'biochemistry', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'BIO-017', name: 'Serum Lipase', nameBn: 'সিরাম লাইপেজ (অগ্ন্যাশয় পরীক্ষা)', serviceSlug: 'biochemistry', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'BIO-018', name: 'Serum Bilirubin (Total / Direct / Indirect)', nameBn: 'সিরাম বিলিরুবিন — টোটাল, ডাইরেক্ট ও ইনডাইরেক্ট (জন্ডিস)', serviceSlug: 'biochemistry', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'BIO-019', name: 'Serum Bilirubin (Total)', nameBn: 'সিরাম বিলিরুবিন টোটাল (জন্ডিস পরীক্ষা)', serviceSlug: 'biochemistry', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'BIO-020', name: 'Serum Albumin', nameBn: 'সিরাম অ্যালবুমিন (লিভার ও পুষ্টি)', serviceSlug: 'biochemistry', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'BIO-021', name: 'Alkaline Phosphatase (ALP)', nameBn: 'অ্যালকালাইন ফসফাটেজ (লিভার ও হাড়)', serviceSlug: 'biochemistry', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'BIO-022', name: 'SGOT (AST)', nameBn: 'এসজিওটি / এএসটি (লিভার এনজাইম)', serviceSlug: 'biochemistry', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'BIO-023', name: 'SGPT (ALT)', nameBn: 'এসজিপিটি / এএলটি (লিভার এনজাইম)', serviceSlug: 'biochemistry', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'BIO-024', name: 'Serum LDH (Lactate Dehydrogenase)', nameBn: 'সিরাম এলডিএইচ (LDH) পরীক্ষা', serviceSlug: 'biochemistry', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'BIO-025', name: 'Serum Magnesium', nameBn: 'সিরাম ম্যাগনেশিয়াম পরীক্ষা', serviceSlug: 'biochemistry', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'BIO-026', name: 'Serum Total Protein & A/G Ratio', nameBn: 'টোটাল প্রোটিন ও এ/জি রেশিও', serviceSlug: 'biochemistry', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'BIO-027', name: 'Gamma-GT (GGT)', nameBn: 'গামা-জিটি (লিভার ও পিত্তনালী)', serviceSlug: 'biochemistry', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'BIO-028', name: 'CK-MB (Cardiac Enzyme)', nameBn: 'সিকে-এমবি (হার্টের এনজাইম)', serviceSlug: 'biochemistry', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টা (জরুরি দ্রুত)' },
  { code: 'BIO-029', name: 'D-Dimer (Blood Clot Test)', nameBn: 'ডি-ডাইমার (রক্তনালীতে জমাট পরীক্ষা)', serviceSlug: 'biochemistry', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'BIO-030', name: 'Serum Iron & TIBC', nameBn: 'সিরাম আয়রন ও টিআইবিসি', serviceSlug: 'biochemistry', sample: 'Blood', fasting: true, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'BIO-031', name: 'Urine Microalbumin / ACR', nameBn: 'ইউরিন মাইক্রোঅ্যালবুমিন (ডায়াবেটিস কিডনি)', serviceSlug: 'biochemistry', sample: 'Urine', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'BIO-032', name: 'Serum Inorganic Phosphorus', nameBn: 'সিরাম ফসফরাস (হাড় ও কিডনি)', serviceSlug: 'biochemistry', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },

  // Pathology & Microbiology
  { code: 'MIC-001', name: 'Urine R/E (Routine Examination)', nameBn: 'প্রস্রাবের রুটিন পরীক্ষা', serviceSlug: 'microbiology', sample: 'Urine', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'MIC-002', name: 'Urine Culture & Sensitivity (C/S)', nameBn: 'প্রস্রাবের কালচার ও সেনসিটিভিটি', serviceSlug: 'microbiology', sample: 'Urine', fasting: false, reportTime: '৪৮–৭২ ঘণ্টা' },
  { code: 'MIC-003', name: 'Stool R/E & Occult Blood', nameBn: 'পায়খানা রুটিন পরীক্ষা', serviceSlug: 'pathology', sample: 'Stool', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'MIC-004', name: 'Blood Culture & Sensitivity (C/S)', nameBn: 'রক্তের কালচার পরীক্ষা', serviceSlug: 'microbiology', sample: 'Blood', fasting: false, reportTime: '৭২ ঘণ্টা' },
  { code: 'MIC-005', name: 'Sputum for AFB / Gram Stain', nameBn: 'কফ পরীক্ষা (যক্ষ্মা ও ইনফেকশন)', serviceSlug: 'microbiology', sample: 'Sputum', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'MIC-006', name: 'Sputum for C/S (Culture & Sensitivity)', nameBn: 'কফের কালচার ও সেনসিটিভিটি পরীক্ষা', serviceSlug: 'microbiology', sample: 'Sputum', fasting: false, reportTime: '৪৮–৭২ ঘণ্টা' },
  { code: 'MIC-007', name: 'Throat Swab for C/S', nameBn: 'গলার সোয়াব কালচার পরীক্ষা', serviceSlug: 'microbiology', sample: 'Swab', fasting: false, reportTime: '৪৮–৭২ ঘণ্টা' },
  { code: 'MIC-008', name: 'Wound / Pus Swab for C/S', nameBn: 'ক্ষত ও পুঁজের কালচার পরীক্ষা', serviceSlug: 'microbiology', sample: 'Swab', fasting: false, reportTime: '৪৮–৭২ ঘণ্টা' },
  { code: 'MIC-009', name: 'Stool for C/S (Culture & Sensitivity)', nameBn: 'পায়খানার কালচার পরীক্ষা', serviceSlug: 'microbiology', sample: 'Stool', fasting: false, reportTime: '৪৮–৭২ ঘণ্টা' },
  { code: 'MIC-010', name: 'High Vaginal Swab (HVS) for C/S & Gram Stain', nameBn: 'এইচভিএস কালচার ও ইনফেকশন পরীক্ষা', serviceSlug: 'microbiology', sample: 'Swab', fasting: false, reportTime: '৪৮–৭২ ঘণ্টা' },
  { code: 'PAT-001', name: 'Semen Analysis', nameBn: 'সিমেন অ্যানালাইসিস', serviceSlug: 'pathology', sample: 'Semen', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'PAT-002', name: 'Urine Pregnancy Test (UPT)', nameBn: 'প্রেগন্যান্সি পরীক্ষা (প্রস্রাব)', serviceSlug: 'pathology', sample: 'Urine', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'PAT-003', name: 'Urine for Reducing Substance', nameBn: 'প্রস্রাবে সুগার / রিডিউসিং সাবস্ট্যান্স', serviceSlug: 'pathology', sample: 'Urine', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'PAT-004', name: 'Stool for Reducing Substance', nameBn: 'পায়খানায় রিডিউসিং সাবস্ট্যান্স (শিশু ডায়রিয়া)', serviceSlug: 'pathology', sample: 'Stool', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'PAT-005', name: 'Skin Scraping for Fungus (KOH Mount)', nameBn: 'ত্বকের ফাঙ্গাল ইনফেকশন পরীক্ষা', serviceSlug: 'pathology', sample: 'Scraping', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'PAT-006', name: 'Ascitic / Pleural Fluid Study (R/E & Cytology)', nameBn: 'পেট বা বুকের পানির রুটিন ও সাইটোলজি পরীক্ষা', serviceSlug: 'pathology', sample: 'Fluid', fasting: false, reportTime: '২৪–৪৮ ঘণ্টা' },

  // Immunology & Serology
  { code: 'IMM-001', name: 'Dengue NS1 Antigen (ICT)', nameBn: 'ডেঙ্গু এনএস-১ অ্যান্টিজেন (ICT)', serviceSlug: 'immunology-serology', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'IMM-002', name: 'Dengue Antibody (ICT IgG / IgM)', nameBn: 'ডেঙ্গু অ্যান্টিবডি পরীক্ষা (IgG / IgM)', serviceSlug: 'immunology-serology', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'IMM-003', name: 'HBsAg (Hepatitis B Screening)', nameBn: 'হেপাটাইটিস-বি (HBsAg) পরীক্ষা', serviceSlug: 'immunology-serology', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'IMM-004', name: 'Anti-HCV (Hepatitis C Screening)', nameBn: 'হেপাটাইটিস-সি (HCV) পরীক্ষা', serviceSlug: 'immunology-serology', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'IMM-005', name: 'CRP (C-Reactive Protein)', nameBn: 'সিআরপি (শরীরে প্রদাহ/ইনফেকশন)', serviceSlug: 'immunology-serology', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'IMM-006', name: 'Widal Test (Typhoid Fever)', nameBn: 'উইডাল টেস্ট (টাইফয়েড জ্বর)', serviceSlug: 'immunology-serology', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'IMM-007', name: 'RA Factor & ASO Titre Panel', nameBn: 'বাতজ্বর ও আরএ ফ্যাক্টর প্যানেল', serviceSlug: 'immunology-serology', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'IMM-008', name: 'HIV (1 & 2) Screening', nameBn: 'এইচআইভি (HIV) স্ক্রিনিং পরীক্ষা', serviceSlug: 'immunology-serology', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'IMM-009', name: 'Serum IgE (Allergy Test)', nameBn: 'এলার্জি পরীক্ষা (IgE)', serviceSlug: 'immunology-serology', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'IMM-010', name: 'RA Test (Rheumatoid Factor)', nameBn: 'আরএ টেস্ট (বাত ও গাঁটে ব্যথা)', serviceSlug: 'immunology-serology', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'IMM-011', name: 'VDRL Test', nameBn: 'ভিডিআরএল (VDRL) পরীক্ষা', serviceSlug: 'immunology-serology', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'IMM-012', name: 'TPHA Test', nameBn: 'টিপিএইচএ (TPHA) সেরোলজি পরীক্ষা', serviceSlug: 'immunology-serology', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'IMM-013', name: 'ASO Titre (Anti-Streptolysin O)', nameBn: 'এএসও টাইটার (বাতজ্বর ও টনসিল)', serviceSlug: 'immunology-serology', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'IMM-014', name: 'ICT for Malaria', nameBn: 'ম্যালেরিয়া (ICT) র‍্যাপিড পরীক্ষা', serviceSlug: 'immunology-serology', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'IMM-015', name: 'ICT for Chikungunya', nameBn: 'চিকুনগুনিয়া (ICT) জ্বরের পরীক্ষা', serviceSlug: 'immunology-serology', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'IMM-016', name: 'ICT for Salmonella (Typhoid Rapid)', nameBn: 'সালমোনেলা / টাইফয়েড (ICT) পরীক্ষা', serviceSlug: 'immunology-serology', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'IMM-017', name: 'ICT for H. Pylori (Gastric Ulcer)', nameBn: 'এইচ-পাইলোরি (গ্যাস্ট্রিক ও আলসার জীবাণু)', serviceSlug: 'immunology-serology', sample: 'Blood / Stool', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'IMM-018', name: 'Anti-HAV IgM (Hepatitis A)', nameBn: 'হেপাটাইটিস-এ (জন্ডিস ভাইরাস) পরীক্ষা', serviceSlug: 'immunology-serology', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'IMM-019', name: 'Anti-HEV IgM (Hepatitis E)', nameBn: 'হেপাটাইটিস-ই (জন্ডিস ভাইরাস) পরীক্ষা', serviceSlug: 'immunology-serology', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'IMM-020', name: 'Anti-HBs Titre (Hepatitis B Immunity)', nameBn: 'হেপাটাইটিস-বি টিকার সুরক্ষা পরীক্ষা', serviceSlug: 'immunology-serology', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'IMM-021', name: 'ANA (Antinuclear Antibody)', nameBn: 'এএনএ (অটোইমিউন বাত রোগ পরীক্ষা)', serviceSlug: 'immunology-serology', sample: 'Blood', fasting: false, reportTime: '২–৩ দিন' },
  { code: 'IMM-022', name: 'Anti-CCP (Rheumatoid Arthritis)', nameBn: 'অ্যান্টি-সিসিপি (রিউমাটয়েড আর্থ্রাইটিস)', serviceSlug: 'immunology-serology', sample: 'Blood', fasting: false, reportTime: '২–৩ দিন' },
  { code: 'IMM-023', name: 'TORCH Screening Panel', nameBn: 'টর্চ (TORCH) প্রেগন্যান্সি ইনফেকশন প্যানেল', serviceSlug: 'immunology-serology', sample: 'Blood', fasting: false, reportTime: '২–৩ দিন' },
  { code: 'IMM-024', name: 'Mantoux Test (MT / TB Skin Test)', nameBn: 'এমটি (MT) যক্ষ্মা স্কিন পরীক্ষা', serviceSlug: 'immunology-serology', sample: 'Skin Test', fasting: false, reportTime: '৭২ ঘণ্টা পর রিডিং' },
  { code: 'IMM-025', name: 'ICT for Kala-Azar / Filaria', nameBn: 'কালাজ্বর ও ফাইলেরিয়া (ICT) পরীক্ষা', serviceSlug: 'immunology-serology', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },

  // Hormone & Thyroid
  { code: 'HOR-001', name: 'TSH (Thyroid-Stimulating Hormone)', nameBn: 'থাইরয়েড টিএসএইচ (TSH) পরীক্ষা', serviceSlug: 'hormone-thyroid', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'HOR-002', name: 'Thyroid Profile (T3, T4, TSH / FT3, FT4)', nameBn: 'সম্পূর্ণ থাইরয়েড প্রোফাইল (T3, T4, TSH)', serviceSlug: 'hormone-thyroid', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'HOR-003', name: 'Vitamin D (25-OH)', nameBn: 'ভিটামিন-ডি পরীক্ষা', serviceSlug: 'hormone-thyroid', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'HOR-004', name: 'Vitamin B12', nameBn: 'ভিটামিন বি-১২ পরীক্ষা', serviceSlug: 'hormone-thyroid', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'HOR-005', name: 'Serum Ferritin & Iron Profile', nameBn: 'আয়রন ও ফেরিটিন প্রোফাইল', serviceSlug: 'hormone-thyroid', sample: 'Blood', fasting: true, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'HOR-006', name: 'Serum Beta-hCG (Quantitative)', nameBn: 'বিটা-এইচসিজি (প্রেগন্যান্সি হরমোন)', serviceSlug: 'hormone-thyroid', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'HOR-007', name: 'Female Fertility Hormone Panel (LH, FSH, Prolactin)', nameBn: 'মহিলা ও বন্ধ্যাত্ব হরমোন প্যানেল', serviceSlug: 'hormone-thyroid', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'HOR-008', name: 'Serum Testosterone', nameBn: 'সিরাম টেস্টোস্টেরন হরমোন পরীক্ষা', serviceSlug: 'hormone-thyroid', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'HOR-009', name: 'FT3 (Free Triiodothyronine)', nameBn: 'এফটি-৩ (ফ্রি থাইরয়েড হরমোন)', serviceSlug: 'hormone-thyroid', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'HOR-010', name: 'FT4 (Free Thyroxine)', nameBn: 'এফটি-৪ (ফ্রি থাইরয়েড হরমোন)', serviceSlug: 'hormone-thyroid', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'HOR-011', name: 'FSH (Follicle-Stimulating Hormone)', nameBn: 'এফএসএইচ (FSH) হরমোন পরীক্ষা', serviceSlug: 'hormone-thyroid', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'HOR-012', name: 'LH (Luteinizing Hormone)', nameBn: 'এলএইচ (LH) হরমোন ও PCOS পরীক্ষা', serviceSlug: 'hormone-thyroid', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'HOR-013', name: 'Serum Prolactin', nameBn: 'সিরাম প্রোল্যাকটিন হরমোন পরীক্ষা', serviceSlug: 'hormone-thyroid', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'HOR-014', name: 'Serum Estradiol (E2) & Progesterone', nameBn: 'ইস্ট্রোজেন ও প্রোজেস্টেরন হরমোন', serviceSlug: 'hormone-thyroid', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'HOR-015', name: 'AMH (Anti-Mullerian Hormone)', nameBn: 'এএমএইচ (ওভারিয়ান রিজার্ভ / বন্ধ্যাত্ব)', serviceSlug: 'hormone-thyroid', sample: 'Blood', fasting: false, reportTime: '২–৩ দিন' },
  { code: 'HOR-016', name: 'Serum Cortisol (Morning / Evening)', nameBn: 'সিরাম কর্টিসল (স্ট্রেস ও হরমোন)', serviceSlug: 'hormone-thyroid', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'HOR-017', name: 'Fasting Serum Insulin & HOMA-IR', nameBn: 'ফাস্টিং ইনসুলিন (PCOS ও ইনসুলিন রেজিস্ট্যান্স)', serviceSlug: 'hormone-thyroid', sample: 'Blood', fasting: true, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'HOR-018', name: 'Serum PTH (Parathyroid Hormone)', nameBn: 'প্যারাথাইরয়েড হরমোন (PTH)', serviceSlug: 'hormone-thyroid', sample: 'Blood', fasting: false, reportTime: '২৪–৪৮ ঘণ্টা' },
  { code: 'HOR-019', name: 'Serum PSA (Prostate Specific Antigen)', nameBn: 'প্রোস্টেট (PSA) স্ক্রিনিং পরীক্ষা', serviceSlug: 'hormone-thyroid', sample: 'Blood', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
  { code: 'HOR-020', name: 'Tumor Markers (CA-125 / CEA / AFP)', nameBn: 'টিউমার মার্কার (CA-125, CEA, AFP)', serviceSlug: 'hormone-thyroid', sample: 'Blood', fasting: false, reportTime: '২৪–৪৮ ঘণ্টা' },

  // Histopathology
  { code: 'HIS-001', name: 'Biopsy (Small / Medium Specimen)', nameBn: 'টিস্যু বায়োপসি পরীক্ষা (ছোট/মাঝারি)', serviceSlug: 'histopathology', sample: 'Tissue', fasting: false, reportTime: '৫–৭ দিন' },
  { code: 'HIS-002', name: 'FNAC (Fine Needle Aspiration Cytology)', nameBn: 'এফএনএসি (টিউমার/চাকা পরীক্ষা)', serviceSlug: 'histopathology', sample: 'Aspirate', fasting: false, reportTime: '৩–৫ দিন' },
  { code: 'HIS-003', name: 'PAP Smear (Cervical Screening)', nameBn: 'জরায়ুমুখ ক্যান্সার স্ক্রিনিং (PAP Smear)', serviceSlug: 'histopathology', sample: 'Smear', fasting: false, reportTime: '৩–৫ দিন' },
  { code: 'HIS-004', name: 'Biopsy (Large / Surgical Specimen)', nameBn: 'অপারেশন পরবর্তী বড় টিস্যু বায়োপসি', serviceSlug: 'histopathology', sample: 'Tissue', fasting: false, reportTime: '৫–৭ দিন' },
  { code: 'HIS-005', name: 'Fluid Cytology for Malignant Cells', nameBn: 'ফ্লুইড সাইটোলজি পরীক্ষা', serviceSlug: 'histopathology', sample: 'Fluid', fasting: false, reportTime: '৩–৫ দিন' },

  // Digital X-Ray
  { code: 'XRY-001', name: 'Digital X-Ray Chest P/A View', nameBn: 'বুকের ডিজিটাল এক্স-রে (P/A ভিউ)', serviceSlug: 'digital-xray', sample: 'Imaging', fasting: false, reportTime: '৩০–৬০ মিনিট' },
  { code: 'XRY-002', name: 'Digital X-Ray KUB Region', nameBn: 'কিডনি ও মূত্রথলির এক্স-রে (KUB)', serviceSlug: 'digital-xray', sample: 'Imaging', fasting: false, reportTime: '৩০–৬০ মিনিট' },
  { code: 'XRY-003', name: 'Digital X-Ray Lumbosacral (L/S) Spine B/V', nameBn: 'কোমরের মেরুদণ্ডের এক্স-রে (L/S Spine)', serviceSlug: 'digital-xray', sample: 'Imaging', fasting: false, reportTime: '৩০–৬০ মিনিট' },
  { code: 'XRY-004', name: 'Digital X-Ray Shoulder / Ankle / Foot', nameBn: 'কাঁধ, গোড়ালি ও পায়ের এক্স-রে', serviceSlug: 'digital-xray', sample: 'Imaging', fasting: false, reportTime: '৩০–৬০ মিনিট' },
  { code: 'XRY-005', name: 'Digital X-Ray PNS OM View (B/V)', nameBn: 'সাইনাসের এক্স-রে (PNS OM ভিউ)', serviceSlug: 'digital-xray', sample: 'Imaging', fasting: false, reportTime: '৩০–৬০ মিনিট' },
  { code: 'XRY-006', name: 'Digital X-Ray Chest RT/LT Lateral View', nameBn: 'বুকের ডান/বাম পাশের এক্স-রে (Lateral)', serviceSlug: 'digital-xray', sample: 'Imaging', fasting: false, reportTime: '৩০–৬০ মিনিট' },
  { code: 'XRY-007', name: 'Digital X-Ray Pelvis A/P View', nameBn: 'কোমর ও পেলভিস এক্স-রে (A/P ভিউ)', serviceSlug: 'digital-xray', sample: 'Imaging', fasting: false, reportTime: '৩০–৬০ মিনিট' },
  { code: 'XRY-008', name: 'Digital X-Ray Pelvis Both Views (B/V)', nameBn: 'পেলভিস উভয় ভিউ এক্স-রে (B/V)', serviceSlug: 'digital-xray', sample: 'Imaging', fasting: false, reportTime: '৩০–৬০ মিনিট' },
  { code: 'XRY-009', name: 'Digital X-Ray RT/LT Knee Joint Both Views (B/V)', nameBn: 'ডান/বাম হাঁটুর জয়েন্টের এক্স-রে (B/V)', serviceSlug: 'digital-xray', sample: 'Imaging', fasting: false, reportTime: '৩০–৬০ মিনিট' },
  { code: 'XRY-010', name: 'Digital X-Ray RT/LT Elbow Joint Both Views (B/V)', nameBn: 'ডান/বাম কনুইয়ের জয়েন্টের এক্স-রে (B/V)', serviceSlug: 'digital-xray', sample: 'Imaging', fasting: false, reportTime: '৩০–৬০ মিনিট' },
  { code: 'XRY-011', name: 'Digital X-Ray Dorsolumbar (D/L) Spine A/P & Lateral', nameBn: 'পিঠ ও কোমরের মেরুদণ্ডের এক্স-রে (D/L Spine)', serviceSlug: 'digital-xray', sample: 'Imaging', fasting: false, reportTime: '৩০–৬০ মিনিট' },
  { code: 'XRY-012', name: 'Digital X-Ray RT/LT Leg Both Views (B/V)', nameBn: 'ডান/বাম পায়ের হাড়ের এক্স-রে (B/V)', serviceSlug: 'digital-xray', sample: 'Imaging', fasting: false, reportTime: '৩০–৬০ মিনিট' },
  { code: 'XRY-013', name: 'Digital X-Ray RT/LT Hand Both Views (B/V)', nameBn: 'ডান/বাম হাতের এক্স-রে (B/V)', serviceSlug: 'digital-xray', sample: 'Imaging', fasting: false, reportTime: '৩০–৬০ মিনিট' },
  { code: 'XRY-014', name: 'Digital X-Ray Cervical Spine Lateral View', nameBn: 'ঘাড়ের মেরুদণ্ডের সাইড এক্স-রে (Lateral)', serviceSlug: 'digital-xray', sample: 'Imaging', fasting: false, reportTime: '৩০–৬০ মিনিট' },
  { code: 'XRY-015', name: 'Digital X-Ray Cervical Spine A/P View', nameBn: 'ঘাড়ের মেরুদণ্ডের এক্স-রে (A/P ভিউ)', serviceSlug: 'digital-xray', sample: 'Imaging', fasting: false, reportTime: '৩০–৬০ মিনিট' },
  { code: 'XRY-016', name: 'Digital X-Ray Abdomen A/P View (Erect / Supine)', nameBn: 'পেটের ডিজিটাল এক্স-রে (Abdomen A/P)', serviceSlug: 'digital-xray', sample: 'Imaging', fasting: false, reportTime: '৩০–৬০ মিনিট' },
  { code: 'XRY-017', name: 'Digital X-Ray Wrist / Forearm Both Views (B/V)', nameBn: 'কবজি ও হাতের হাড়ের এক্স-রে (B/V)', serviceSlug: 'digital-xray', sample: 'Imaging', fasting: false, reportTime: '৩০–৬০ মিনিট' },
  { code: 'XRY-018', name: 'Digital X-Ray Skull / Nasopharynx Lateral View', nameBn: 'মাথা ও অ্যাডেনয়েড/ন্যাসোফ্যারিংক্স এক্স-রে', serviceSlug: 'digital-xray', sample: 'Imaging', fasting: false, reportTime: '৩০–৬০ মিনিট' },

  // Ultrasonography
  { code: 'USG-001', name: 'USG of Whole Abdomen', nameBn: 'সম্পূর্ণ পেটের আল্ট্রাসনোগ্রাম', serviceSlug: 'ultrasonography', sample: 'Imaging', fasting: true, reportTime: '১৫–৩০ মিনিট' },
  { code: 'USG-002', name: 'USG of Pregnancy Profile (Obstetric)', nameBn: 'গর্ভাবস্থার আল্ট্রাসনোগ্রাফি (প্রেগন্যান্সি প্রোফাইল)', serviceSlug: 'ultrasonography', sample: 'Imaging', fasting: false, reportTime: '১৫–৩০ মিনিট' },
  { code: 'USG-003', name: 'USG of KUB & Prostate (with PVR)', nameBn: 'কিডনি, মূত্রথলি ও প্রোস্টেট আল্ট্রাসনোগ্রাফি', serviceSlug: 'ultrasonography', sample: 'Imaging', fasting: false, reportTime: '১৫–৩০ মিনিট' },
  { code: 'USG-004', name: 'USG of Lower Abdomen (Pelvis)', nameBn: 'তলপেট ও জরায়ুর আল্ট্রাসনোগ্রাফি', serviceSlug: 'ultrasonography', sample: 'Imaging', fasting: false, reportTime: '১৫–৩০ মিনিট' },
  { code: 'USG-005', name: 'USG of Soft Tissue / Swelling / Musculoskeletal', nameBn: 'সফট টিস্যু ও শরীরের চাকা/ফোলার আল্ট্রাসনোগ্রাফি', serviceSlug: 'ultrasonography', sample: 'Imaging', fasting: false, reportTime: '২০–৩০ মিনিট' },
  { code: 'USG-006', name: 'USG of Upper Abdomen', nameBn: 'উপরের পেটের আল্ট্রাসনোগ্রাফি', serviceSlug: 'ultrasonography', sample: 'Imaging', fasting: true, reportTime: '১৫–৩০ মিনিট' },
  { code: 'USG-007', name: 'USG of Both Breasts', nameBn: 'উভয় স্তনের আল্ট্রাসনোগ্রাফি (মহিলা সনোলজিস্ট)', serviceSlug: 'ultrasonography', sample: 'Imaging', fasting: false, reportTime: '২০–৩০ মিনিট' },
  { code: 'USG-008', name: 'USG of Thyroid Gland', nameBn: 'থাইরয়েড গ্রন্থির আল্ট্রাসনোগ্রাফি', serviceSlug: 'ultrasonography', sample: 'Imaging', fasting: false, reportTime: '২০–৩০ মিনিট' },
  { code: 'USG-009', name: 'USG of HBS (Hepatobiliary System)', nameBn: 'লিভার ও পিত্তথলির আল্ট্রাসনোগ্রাফি (HBS)', serviceSlug: 'ultrasonography', sample: 'Imaging', fasting: true, reportTime: '১৫–৩০ মিনিট' },
  { code: 'USG-010', name: '4D Obstetric Anomaly Scan (18–22 Weeks)', nameBn: '৪ডি প্রেগন্যান্সি অ্যানোমালি স্ক্যান', serviceSlug: 'ultrasonography', sample: 'Imaging', fasting: false, reportTime: '২০–৩০ মিনিট' },
  { code: 'USG-011', name: 'TVS (Transvaginal Sonography)', nameBn: 'টিভিএস (TVS) গাইনী আল্ট্রাসনোগ্রাফি', serviceSlug: 'ultrasonography', sample: 'Imaging', fasting: false, reportTime: '২০–৩০ মিনিট' },
  { code: 'USG-012', name: 'USG of Scrotum & Testes', nameBn: 'স্ক্রোটাম ও অণ্ডকোষের আল্ট্রাসনোগ্রাফি', serviceSlug: 'ultrasonography', sample: 'Imaging', fasting: false, reportTime: '২০–৩০ মিনিট' },
  { code: 'USG-013', name: 'USG of Neck & Parotid Gland', nameBn: 'ঘাড় ও প্যারোটিড গ্ল্যান্ডের আল্ট্রাসনোগ্রাফি', serviceSlug: 'ultrasonography', sample: 'Imaging', fasting: false, reportTime: '২০–৩০ মিনিট' },
  { code: 'USG-014', name: 'Follicular Monitoring (Ovulation Study)', nameBn: 'ফলিকুলার মনিটরিং (গর্ভধারণ পর্যবেক্ষণ)', serviceSlug: 'ultrasonography', sample: 'Imaging', fasting: false, reportTime: '১৫–২০ মিনিট' },

  // Color Doppler
  { code: 'DOP-001', name: 'Obstetric (Pregnancy) Color Doppler', nameBn: 'গর্ভাবস্থার কালার ডপলার', serviceSlug: 'color-doppler', sample: 'Imaging', fasting: false, reportTime: '৩০ মিনিট' },
  { code: 'DOP-002', name: 'Lower Limb Venous / Arterial Doppler', nameBn: 'পায়ের রক্তনালীর কালার ডপলার', serviceSlug: 'color-doppler', sample: 'Imaging', fasting: false, reportTime: '৩০–৪৫ মিনিট' },
  { code: 'DOP-003', name: 'Carotid Artery Color Doppler', nameBn: 'ঘাড়ের ক্যারোটিড ডপলার', serviceSlug: 'color-doppler', sample: 'Imaging', fasting: false, reportTime: '৩০–৪৫ মিনিট' },
  { code: 'DOP-004', name: 'Renal Artery Color Doppler', nameBn: 'কিডনির রক্তনালীর কালার ডপলার', serviceSlug: 'color-doppler', sample: 'Imaging', fasting: true, reportTime: '৩০–৪৫ মিনিট' },
  { code: 'DOP-005', name: 'Scrotal Color Doppler', nameBn: 'স্ক্রোটাল কালার ডপলার (ভ্যারিকোসিল)', serviceSlug: 'color-doppler', sample: 'Imaging', fasting: false, reportTime: '৩০ মিনিট' },
  { code: 'DOP-006', name: 'Hepatic & Portal Vein Color Doppler', nameBn: 'লিভার ও পোর্টাল ভেইন কালার ডপলার', serviceSlug: 'color-doppler', sample: 'Imaging', fasting: true, reportTime: '৩০–৪৫ মিনিট' },

  // Cardiac
  { code: 'CAR-001', name: '12-Lead Digital ECG', nameBn: '১২-লিড ডিজিটাল ইসিজি (ECG)', serviceSlug: 'ecg', sample: 'Cardiac', fasting: false, reportTime: '১০–১৫ মিনিট' },
  { code: 'CAR-002', name: '2D & Color Doppler Echocardiography (Echo 2D)', nameBn: '২ডি ও কালার ডপলার ইকোকার্ডিওগ্রাফি (Echo)', serviceSlug: 'echocardiography', sample: 'Cardiac', fasting: false, reportTime: '২০–৩০ মিনিট' },
  { code: 'CAR-003', name: 'Pediatric Echocardiography', nameBn: 'শিশুদের হৃদযন্ত্রের ইকোকার্ডিওগ্রাফি', serviceSlug: 'echocardiography', sample: 'Cardiac', fasting: false, reportTime: '৩০ মিনিট' },

  // Endoscopy
  { code: 'END-001', name: 'Upper GI Video Endoscopy', nameBn: 'পাকস্থলী ও খাদ্যনালীর এন্ডোস্কপি', serviceSlug: 'endoscopy', sample: 'Procedure', fasting: true, reportTime: '৩০–৬০ মিনিট' },
  { code: 'END-002', name: 'Video Colonoscopy', nameBn: 'অন্ত্রের কোলনোস্কপি', serviceSlug: 'endoscopy', sample: 'Procedure', fasting: true, reportTime: '৩০–৬০ মিনিট' },

  // Home Sample
  { code: 'HOM-001', name: 'Home Blood & Urine Sample Collection', nameBn: 'বাসা থেকে রক্ত ও প্রস্রাবের নমুনা সংগ্রহ', serviceSlug: 'home-sample-collection', sample: 'Home Visit', fasting: false, reportTime: 'একই দিনে রাত ৮টায়' },
];

// ==================================================
// 🎁 Health Checkup Packages
// ==================================================
export const HEALTH_PACKAGES = [
  {
    id: 'basic-health',
    badge: 'জনপ্রিয়',
    color: '#0d9488',
    titleBn: 'বেসিক হেলথ চেকআপ প্যাকেজ',
    titleEn: 'Basic Health Checkup',
    subtitle: 'নিয়মিত সুস্থতা যাচাইয়ের জন্য প্রয়োজনীয় প্রাথমিক পরীক্ষাগুলো একসাথে',
    fasting: true,
    tests: ['CBC with ESR', 'Fasting Blood Sugar (FBS)', 'Lipid Profile', 'SGPT (Liver)', 'Serum Creatinine (Kidney)', 'Urine R/E', '12-Lead Digital ECG'],
  },
  {
    id: 'diabetes-care',
    badge: 'ডায়াবেটিস কেয়ার',
    color: '#1c5fa8',
    titleBn: 'কমপ্লিট ডায়াবেটিস চেকআপ',
    titleEn: 'Complete Diabetes Care Package',
    subtitle: 'রক্তের সুগার, ৩ মাসের গড় এবং কিডনি-হার্টের সুরক্ষা এক প্যাকেজে',
    fasting: true,
    tests: ['FBS & 2HABF', 'HbA1c (৩ মাসের গড়)', 'Lipid Profile', 'Serum Creatinine + eGFR', 'SGPT', 'Urine R/E (Microalbumin)', 'Digital ECG'],
  },
  {
    id: 'heart-checkup',
    badge: 'হার্ট সুরক্ষা',
    color: '#e11d48',
    titleBn: 'হার্ট ও কার্ডিয়াক চেকআপ প্যাকেজ',
    titleEn: 'Cardiac Care Package',
    subtitle: 'উচ্চ রক্তচাপ, বুকে ব্যথা ও হৃদরোগ প্রতিরোধে বিশেষায়িত চেকআপ',
    fasting: true,
    tests: ['12-Lead Digital ECG', '2D Color Doppler Echo', 'Lipid Profile', 'FBS / RBS', 'Serum Electrolytes', 'Serum Creatinine', 'Chest X-Ray P/A'],
  },
  {
    id: 'thyroid-vitamin',
    badge: 'হরমোন ও ভিটামিন',
    color: '#9333ea',
    titleBn: 'থাইরয়েড ও ভিটামিন প্যানেল',
    titleEn: 'Thyroid & Wellness Panel',
    subtitle: 'ক্লান্তি, চুল পড়া, ওজন পরিবর্তন ও হাড়ের দুর্বলতার কারণ নির্ণয়ে',
    fasting: false,
    tests: ['Thyroid Profile (TSH, FT3, FT4)', 'Vitamin D (25-OH)', 'Vitamin B12', 'CBC with ESR', 'Serum Calcium', 'Serum Ferritin'],
  },
  {
    id: 'pregnancy-care',
    badge: 'মাতৃ-সুরক্ষা',
    color: '#db2777',
    titleBn: 'প্রেগন্যান্সি অ্যান্টিনেটাল প্যাকেজ',
    titleEn: 'Pregnancy Care Checkup',
    subtitle: 'গর্ভবতী মা ও অনাগত শিশুর নিরাপদ স্বাস্থ্য পর্যবেক্ষণের জন্য',
    fasting: false,
    tests: ['CBC (Hb%)', 'Blood Grouping & Rh', 'OGTT / Blood Sugar', 'HBsAg & VDRL', 'TSH (Thyroid)', 'Urine R/E', 'USG Pregnancy Profile'],
  },
  {
    id: 'executive-full-body',
    badge: 'বেস্ট ভ্যালু',
    color: '#0f766e',
    titleBn: 'এক্সিকিউটিভ ফুল বডি চেকআপ',
    titleEn: 'Executive Full Body Package',
    subtitle: 'বছরে অন্তত একবার পুরো শরীরের পূর্ণাঙ্গ স্বাস্থ্য পরীক্ষা',
    fasting: true,
    tests: ['CBC with ESR', 'FBS + HbA1c', 'Lipid Profile', 'Full Liver Function (LFT)', 'Kidney Profile + Electrolytes', 'TSH + Uric Acid', 'Urine R/E', 'USG Whole Abdomen', 'Chest X-Ray + ECG'],
  },
];

// ==================================================
// 🧍 Symptom / Organ Quick Explorer
// ==================================================
export const ORGAN_EXPLORER = [
  {
    id: 'heart',
    label: 'হৃদযন্ত্র ও বুক',
    symptoms: 'বুকে ব্যথা, বুক ধড়ফড়, উচ্চ রক্তচাপ',
    services: ['ecg', 'echocardiography', 'biochemistry', 'digital-xray'],
    keyTests: ['12-Lead Digital ECG', '2D Echocardiography', 'Lipid Profile', 'Troponin-I'],
    color: '#e11d48',
  },
  {
    id: 'diabetes-liver',
    label: 'ডায়াবেটিস ও লিভার',
    symptoms: 'বারবার পিপাসা, ক্লান্তি, জন্ডিস, ফ্যাটি লিভার',
    services: ['biochemistry', 'ultrasonography', 'immunology-serology'],
    keyTests: ['FBS & HbA1c', 'Liver Function (LFT)', 'HBsAg', 'USG Whole Abdomen'],
    color: '#1c5fa8',
  },
  {
    id: 'kidney',
    label: 'কিডনি ও মূত্রনালী',
    symptoms: 'প্রস্রাবে জ্বালাপোড়া, কোমরে ব্যথা, পা ফোলা',
    services: ['biochemistry', 'microbiology', 'ultrasonography'],
    keyTests: ['Serum Creatinine', 'Urine R/E & C/S', 'USG of KUB', 'Electrolytes'],
    color: '#0891b2',
  },
  {
    id: 'thyroid',
    label: 'থাইরয়েড ও দুর্বলতা',
    symptoms: 'অতিরিক্ত ক্লান্তি, চুল পড়া, ওজন বাড়া/কমা',
    services: ['hormone-thyroid', 'hematology'],
    keyTests: ['Thyroid Profile (TSH, FT3, FT4)', 'Vitamin D', 'Vitamin B12', 'CBC'],
    color: '#9333ea',
  },
  {
    id: 'fever',
    label: 'জ্বর ও ইনফেকশন',
    symptoms: 'টানা জ্বর, ডেঙ্গু, টাইফয়েড, শরীর ব্যথা',
    services: ['hematology', 'immunology-serology', 'microbiology'],
    keyTests: ['CBC & Platelet', 'Dengue NS1 / IgM', 'Widal / Typhoid', 'CRP'],
    color: '#ea580c',
  },
  {
    id: 'pregnancy',
    label: 'নারী ও গর্ভাবস্থা',
    symptoms: 'গর্ভকালীন চেকআপ, অনিয়মিত পিরিয়ড, হরমোন',
    services: ['ultrasonography', 'color-doppler', 'hormone-thyroid', 'hematology'],
    keyTests: ['USG Pregnancy Profile', 'Pregnancy Color Doppler', 'OGTT', 'CBC & TSH'],
    color: '#db2777',
  },
];

// ==================================================
// ❓ SEO FAQs (Rendered on /diagnostics + FAQPage JSON-LD)
// ==================================================
export const DIAGNOSTIC_FAQS = [
  {
    q: 'কোন কোন পরীক্ষার জন্য খালি পেটে (Fasting) আসতে হয়?',
    a: 'ফাস্টিং ব্লাড সুগার (FBS), লিপিড প্রোফাইল (কোলেস্টেরল), OGTT, সম্পূর্ণ পেটের আল্ট্রাসনোগ্রাফি (USG Whole Abdomen) এবং এন্ডোস্কপির জন্য সাধারণত ৮–১২ ঘণ্টা খালি পেটে থাকতে হয়। তবে বিশুদ্ধ পানি পান করা যায়।',
  },
  {
    q: 'আল-আফিয়াহ হসপিটালে রিপোর্ট কতক্ষণ পর পাওয়া যায়?',
    a: 'বেশিরভাগ রুটিন পরীক্ষার রিপোর্ট একই দিনে রাত ৮টায় প্রদান করা হয়। এছাড়া ইসিজি, এক্স-রে ও আল্ট্রাসনোগ্রাফি রিপোর্ট দ্রুত প্রদান করা হয় এবং কালচার (C/S) ও বায়োপসি রিপোর্টে ৩–৭ দিন সময় লাগে।',
  },
  {
    q: 'বাসা থেকে রক্ত বা নমুনা সংগ্রহ (Home Sample Collection) কীভাবে বুক করবো?',
    a: 'আমাদের ওয়েবসাইটের "হোম স্যাম্পল কালেকশন" ফর্মে নাম, মোবাইল নম্বর ও ঠিকানা দিয়ে বুক করতে পারেন অথবা সরাসরি ০১৮৯৮-৭৯২৩০৫ নম্বরে কল করলেই আমাদের টেকনোলজিস্ট নির্ধারিত সময়ে বাসায় পৌঁছে যাবেন।',
  },
  {
    q: 'ডাক্তারের প্রেসক্রিপশনের টেস্টের নাম না বুঝলে কীভাবে দাম জানবো?',
    a: 'খুবই সহজ! আমাদের পেজের "WhatsApp-এ প্রেসক্রিপশন পাঠান" বাটনে ক্লিক করে প্রেসক্রিপশনের একটি পরিষ্কার ছবি পাঠিয়ে দিন—আমাদের প্রতিনিধি সাথে সাথে সব পরীক্ষার ডিসকাউন্টেড মূল্য ও প্রস্তুতি জানিয়ে দেবেন।',
  },
  {
    q: 'মহিলা রোগীদের আল্ট্রাসনোগ্রাফি (USG) ও ইসিজির জন্য কি মহিলা চিকিৎসক/টেকনোলজিস্ট আছেন?',
    a: 'হ্যাঁ, আল-আফিয়াহ হসপিটালে মহিলা রোগীদের সর্বোচ্চ গোপনীয়তা ও স্বাচ্ছন্দ্যের জন্য অভিজ্ঞ মহিলা সনোলজিস্ট ও মহিলা টেকনোলজিস্টের বিশেষ ব্যবস্থা রয়েছে।',
  },
  {
    q: 'ডায়াগনস্টিক পরীক্ষায় কি কোনো ডিসকাউন্ট সুবিধা আছে?',
    a: 'হ্যাঁ! আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টারে সব ধরনের প্যাথলজি, রেডিওলজি ও হেলথ চেকআপ প্যাকেজে সারা বছর আকর্ষণীয় ডিসকাউন্ট সুবিধা রয়েছে।',
  },
];

export function getServiceBySlug(slug) {
  return DIAGNOSTIC_SERVICES.find((s) => s.slug === slug) || null;
}

export function getTestsByServiceSlug(slug) {
  if (slug === 'pathology') {
    return DIAGNOSTIC_TESTS.filter((t) =>
      ['pathology', 'hematology', 'biochemistry', 'microbiology'].includes(t.serviceSlug)
    );
  }
  return DIAGNOSTIC_TESTS.filter((t) => t.serviceSlug === slug);
}
