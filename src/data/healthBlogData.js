// src/data/healthBlogData.js
// ==================================================
// 📢 Al-Afiyah Bengali Health Tips Blog & Medical Camp Notices (SEO Seed)
// ==================================================
// ✅ Shared by React UI (/blog, /blog/:slug), Vercel SSR (/api/seo-page),
//    and Dynamic Sitemap (/api/sitemap)
// ✅ High-intent Chattogram / Bakalia Bengali medical search topics
// ==================================================

export const BLOG_CATEGORIES = [
  { id: 'all', label: 'সব পোস্ট' },
  { id: 'camp', label: 'মেডিকেল ক্যাম্প ও নোটিশ' },
  { id: 'স্বাস্থ্য পরামর্শ', label: 'স্বাস্থ্য পরামর্শ' },
  { id: 'ডায়াগনস্টিক গাইড', label: 'ডায়াগনস্টিক গাইড' },
  { id: 'মাতৃ ও শিশু স্বাস্থ্য', label: 'মাতৃ ও শিশু স্বাস্থ্য' },
  { id: 'ডায়াবেটিস ও হার্ট', label: 'ডায়াবেটিস ও হার্ট' },
];

export const DEFAULT_HEALTH_POSTS = [
  {
    id: 'seed-dengue-blood-test',
    slug: 'dengue-fever-blood-test-guide-bangla',
    type: 'article',
    category: 'ডায়াগনস্টিক গাইড',
    title: 'ডেঙ্গু জ্বর হলে কখন কোন রক্ত পরীক্ষা (NS1, CBC, প্লেটলেট) করাবেন?',
    excerpt:
      'জ্বরের প্রথম দিনেই কোন পরীক্ষা করালে ডেঙ্গু সঠিকভাবে ধরা পড়ে এবং কখন প্লেটলেট কাউন্ট ও ডাক্তারের পরামর্শ জরুরি—সহজ বাংলা গাইড।',
    content: `হঠাৎ তীব্র জ্বর, চোখের পেছনে ব্যথা, শরীর ও গাঁটে ব্যথা কিংবা বমি ভাব হলে অনেকেই বুঝতে পারেন না ঠিক কোন দিনে কোন রক্ত পরীক্ষা করানো উচিত। সঠিক সময়ে সঠিক পরীক্ষা না করলে অনেক সময় রোগ শনাক্ত হতে দেরি হয়ে যায়।

১. জ্বরের ১ম থেকে ৩য় দিন — Dengue NS1 Antigen:
জ্বর শুরু হওয়ার প্রথম ১–৩ দিনের মধ্যে Dengue NS1 Antigen পরীক্ষা করালে ডেঙ্গু ভাইরাস সবচেয়ে নির্ভুলভাবে শনাক্ত হয়। এ সময় IgM/IgG অ্যান্টিবডি নেগেটিভ আসতে পারে।

২. জ্বরের ৪র্থ থেকে ৫ম দিন — CBC ও Platelet Count:
জ্বর ৩–৪ দিন পার হলে প্রতিদিন বা ডাক্তারের পরামর্শমতো CBC (Complete Blood Count) করে প্লেটলেট এবং হেমাটোক্রিট (HCT) পর্যবেক্ষণ করা অত্যন্ত জরুরি। ৫ দিন পর ডেঙ্গু নিশ্চিত হতে Dengue IgM/IgG অ্যান্টিবডি পরীক্ষা করা হয়।

৩. যে লক্ষণগুলো দেখলে সাথে সাথে হাসপাতালে আসবেন:
- পেটে তীব্র ব্যথা বা বারবার বমি হওয়া
- মাড়ি বা নাক থেকে রক্ত পড়া
- অতিরিক্ত দুর্বলতা, মাথা ঘোরা বা শ্বাসকষ্ট
- প্রস্রাবের পরিমাণ হঠাৎ কমে যাওয়া

আল-আফিয়াহ হসপিটাল, বাকলিয়ায় ৫-পার্ট অটোমেটেড অ্যানালাইজারে নির্ভুল CBC, প্লেটলেট ও Dengue NS1 পরীক্ষা করা হয়। বেশিরভাগ রুটিন রিপোর্ট একই দিনে রাত ৮টায় (এবং জরুরি ডেঙ্গু রিপোর্ট দ্রুত) প্রদান করা হয়।`,
    readTime: '৩ মিনিট',
    publishedAt: '2026-12-14',
    authorName: 'মেডিসিন ও প্যাথলজি ডেস্ক',
    relatedServiceSlug: 'hematology',
    relatedPackageId: 'basic-health',
    keywords: 'dengue ns1 test chattogram, cbc platelet count bakalia, ডেঙ্গু জ্বর রক্ত পরীক্ষা কখন করবেন',
    featured: true,
    published: true,
  },
  {
    id: 'seed-thyroid-symptoms',
    slug: 'thyroid-symptoms-tsh-test-guide-bangla',
    type: 'article',
    category: 'স্বাস্থ্য পরামর্শ',
    title: 'থাইরয়েড সমস্যার ৭টি নীরব লক্ষণ এবং কখন TSH পরীক্ষা করানো জরুরি',
    excerpt:
      'অকারণে ক্লান্তি, চুল পড়া, হঠাৎ ওজন বাড়া বা কমা—এগুলো থাইরয়েডের লক্ষণ হতে পারে। জানুন কখন এবং কীভাবে থাইরয়েড পরীক্ষা করবেন।',
    content: `আমাদের গলার সামনের দিকে প্রজাপতি আকৃতির ছোট গ্রন্থিটির নাম থাইরয়েড। এটি শরীরের বিপাকক্রিয়া, শক্তি, হৃদস্পন্দন এবং হরমোনের ভারসাম্য নিয়ন্ত্রণ করে। বাংলাদেশে বিশেষ করে নারীদের মধ্যে থাইরয়েডের সমস্যা খুবই সাধারণ।

থাইরয়েডের ৭টি প্রধান লক্ষণ:
- পর্যাপ্ত ঘুমের পরও সারাদিন অতিরিক্ত ক্লান্তি ও অবসাদ
- খাওয়া স্বাভাবিক থাকার পরও হঠাৎ ওজন বেড়ে যাওয়া বা কমে যাওয়া
- অতিরিক্ত চুল পড়া ও ত্বক শুষ্ক হয়ে যাওয়া
- নারীদের অনিয়মিত পিরিয়ড বা গর্ভধারণে জটিলতা
- হাত-পা ঠান্ডা হয়ে থাকা অথবা অতিরিক্ত গরম লাগা ও বুক ধড়ফড় করা
- মেজাজ খিটখিটে হওয়া, দুশ্চিন্তা বা বিষণ্ণতা
- গলার সামনের অংশ ফুলে যাওয়া বা গিলতে অস্বস্তি

কোন পরীক্ষা করবেন?
প্রাথমিকভাবে Serum TSH এবং পূর্ণাঙ্গ মূল্যায়নের জন্য Thyroid Profile (TSH, FT3, FT4) রক্ত পরীক্ষা করা হয়। থাইরয়েডের ওষুধ চলমান থাকলে সাধারণত সকালের ডোজ খাওয়ার আগে অথবা ডাক্তারের নির্দেশমতো রক্তের নমুনা দেওয়া ভালো।

আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টারে আধুনিক CLIA হরমোন অ্যানালাইজারে নির্ভুল থাইরয়েড পরীক্ষা করা হয় এবং বেশিরভাগ রুটিন রিপোর্ট একই দিনে রাত ৮টায় প্রদান করা হয়।`,
    readTime: '৩ মিনিট',
    publishedAt: '2026-12-12',
    authorName: 'হরমোন ও মেডিসিন ডেস্ক',
    relatedServiceSlug: 'hormone-thyroid',
    relatedPackageId: 'thyroid-vitamin',
    keywords: 'thyroid symptoms bangla, tsh test chattogram bakalia, থাইরয়েডের লক্ষণ ও পরীক্ষা',
    featured: false,
    published: true,
  },
  {
    id: 'seed-fatty-liver-usg',
    slug: 'fatty-liver-diet-usg-lft-guide-bangla',
    type: 'article',
    category: 'স্বাস্থ্য পরামর্শ',
    title: 'ফ্যাটি লিভার দূর করার কার্যকর উপায় ও কখন আল্ট্রাসনোগ্রাফি (USG) করাবেন?',
    excerpt:
      'অনিয়ন্ত্রিত খাদ্যাভ্যাস ও কায়িক শ্রমের অভাবে ফ্যাটি লিভার বাড়ছে। জানুন ঘরোয়া প্রতিরোধের উপায় এবং কোন পরীক্ষায় ফ্যাটি লিভার ধরা পড়ে।',
    content: `লিভারে অতিরিক্ত চর্বি জমে গেলে তাকে ফ্যাটি লিভার (Fatty Liver) বলা হয়। প্রাথমিক অবস্থায় এর তেমন কোনো উপসর্গ থাকে না, তবে অবহেলা করলে এটি লিভারের প্রদাহ ও সিরোসিসের ঝুঁকি বাড়াতে পারে।

ফ্যাটি লিভার কীভাবে শনাক্ত হয়?
- USG of Whole Abdomen (সম্পূর্ণ পেটের আল্ট্রাসনোগ্রাম): সবচেয়ে সহজ ও ব্যথামুক্ত পরীক্ষা, যার মাধ্যমে গ্রেড-১, ২ বা ৩ ফ্যাটি লিভার বোঝা যায়।
- Liver Function Test (SGPT, SGOT, Bilirubin): লিভারের এনজাইম ও কার্যকারিতা যাচাই করতে এই রক্ত পরীক্ষা করা হয়।
- Lipid Profile ও Fasting Blood Sugar: রক্তে চর্বি ও ডায়াবেটিস আছে কি না তা পরীক্ষা করা জরুরি।

ফ্যাটি লিভার কমানোর ৫টি পরীক্ষিত নিয়ম:
- প্রতিদিন অন্তত ৩০–৪০ মিনিট দ্রুত হাঁটা বা ব্যায়াম করা
- ভাজাপোড়া, অতিরিক্ত তেল, চিনি, কোমল পানীয় ও ফাস্ট ফুড বর্জন করা
- ভাত ও শর্করার পরিমাণ কমিয়ে শাকসবজি, মাছ ও আঁশযুক্ত খাবার বাড়ানো
- শরীরের অতিরিক্ত ওজন ধীরে ধীরে ৫–১০% কমানো
- ডায়াবেটিস ও কোলেস্টেরল নিয়ন্ত্রণে রাখা এবং ডাক্তারের পরামর্শ ছাড়া ব্যথার ওষুধ না খাওয়া

মনে রাখবেন, পেটের আল্ট্রাসনোগ্রাফি (USG Whole Abdomen)-এর আগে অন্তত ৬ ঘণ্টা খালি পেটে আসতে হয়।`,
    readTime: '৩ মিনিট',
    publishedAt: '2026-12-10',
    authorName: 'লিভার ও গ্যাস্ট্রো ডেস্ক',
    relatedServiceSlug: 'ultrasonography',
    relatedPackageId: 'executive-full-body',
    keywords: 'fatty liver bangla, usg whole abdomen bakalia chattogram, ফ্যাটি লিভার দূর করার উপায়',
    featured: false,
    published: true,
  },
  {
    id: 'seed-diabetes-hba1c-guide',
    slug: 'diabetes-fbs-2habf-hba1c-test-rules',
    type: 'article',
    category: 'ডায়াবেটিস ও হার্ট',
    title: 'ডায়াবেটিস পরীক্ষায় FBS, 2HABF ও HbA1c-এর সঠিক নিয়ম কী?',
    excerpt:
      'খালি পেটে কত ঘণ্টা থাকতে হবে, পানি খাওয়া যাবে কি না এবং HbA1c কেন ৩ মাসের গড় দেখায়—ডায়াবেটিস রোগীদের জন্য জরুরি গাইড।',
    content: `ডায়াবেটিস নিয়ন্ত্রণে রাখতে নিয়মিত রক্তের সুগার পরীক্ষা করা জরুরি। কিন্তু প্রস্তুতির ছোট ভুলের কারণে অনেক সময় রিপোর্টে সঠিক মান আসে না।

১. Fasting Blood Sugar (FBS — খালি পেটে):
রক্ত দেওয়ার আগে ৮ থেকে ১২ ঘণ্টা সম্পূর্ণ খালি পেটে থাকতে হবে। এই সময়ে চা, কফি, দুধ বা কোনো খাবার খাওয়া যাবে না—তবে সাধারণ বিশুদ্ধ পানি পান করা যাবে।

২. 2 Hours After Breakfast (2HABF — খাওয়ার ২ ঘণ্টা পর):
সকালের নাস্তা শুরু করার ঠিক ২ ঘণ্টা পর (খাওয়া শেষ করার পর নয়) রক্তের নমুনা দিতে হবে। ডায়াবেটিসের নিয়মিত ওষুধ থাকলে ডাক্তারের নির্দেশমতো নাস্তার সাথে খেতে হবে।

৩. HbA1c (৩ মাসের গড় সুগার):
গত ২–৩ মাসে আপনার রক্তে সুগার গড়ে কেমন নিয়ন্ত্রণে ছিল তা বোঝার সবচেয়ে নির্ভরযোগ্য পরীক্ষা হলো HbA1c। এই পরীক্ষার জন্য খালি পেটে থাকার প্রয়োজন নেই—দিনের যেকোনো সময় করা যায়।

বয়স্ক বা ব্যস্ত রোগীদের জন্য আল-আফিয়াহ হসপিটাল বাকলিয়া ও আশেপাশের এলাকায় সকালের স্লটে হোম স্যাম্পল কালেকশন সুবিধা প্রদান করছে।`,
    readTime: '২ মিনিট',
    publishedAt: '2026-12-08',
    authorName: 'ডায়াবেটিস কেয়ার ডেস্ক',
    relatedServiceSlug: 'biochemistry',
    relatedPackageId: 'diabetes-care',
    keywords: 'hba1c test bakalia chattogram, fasting blood sugar rules bangla, ডায়াবেটিস পরীক্ষার নিয়ম',
    featured: false,
    published: true,
  },
  {
    id: 'seed-pregnancy-usg-checklist',
    slug: 'pregnancy-usg-blood-test-checklist-bangla',
    type: 'article',
    category: 'মাতৃ ও শিশু স্বাস্থ্য',
    title: 'গর্ভবতী মায়েদের কোন মাসে কোন আল্ট্রাসনোগ্রাফি (USG) ও পরীক্ষা জরুরি?',
    excerpt:
      'মা ও অনাগত শিশুর সুস্থতা নিশ্চিত করতে প্রথম, দ্বিতীয় ও তৃতীয় ত্রৈমাসিকে প্রয়োজনীয় আল্ট্রাসনোগ্রাম ও রক্ত পরীক্ষার সম্পূর্ণ তালিকা।',
    content: `গর্ভাবস্থায় নিয়মিত গাইনী বিশেষজ্ঞের পরামর্শ ও সময়মতো পরীক্ষা-নিরীক্ষা মা এবং শিশুর নিরাপদ প্রসব নিশ্চিত করে।

প্রথম ৩ মাস (১ম ত্রৈমাসিক):
- ডেটিং স্ক্যান (Early Pregnancy USG) — গর্ভধারণের সঠিক সপ্তাহ ও শিশুর হৃদস্পন্দন নিশ্চিত করতে
- প্রাথমিক রক্ত পরীক্ষা: CBC (হিমোগ্লোবিন), Blood Group & Rh, HBsAg, VDRL, TSH (থাইরয়েড) ও Urine R/E

৪ থেকে ৬ মাস (২য় ত্রৈমাসিক):
- অ্যানোমালি স্ক্যান (১৮–২২ সপ্তাহে 4D USG) — শিশুর শারীরিক গঠন নিখুঁতভাবে দেখার জন্য
- OGTT (২৪–২৮ সপ্তাহে) — গর্ভকালীন ডায়াবেটিস শনাক্ত করতে

৭ থেকে ৯ মাস (৩য় ত্রৈমাসিক):
- গ্রোথ স্ক্যান ও Pregnancy Color Doppler — শিশুর ওজন, পানির পরিমাণ (AFI) ও রক্ত সঞ্চালন পর্যবেক্ষণে
- ফলো-আপ হিমোগ্লোবিন ও ইউরিন পরীক্ষা

আল-আফিয়াহ হসপিটালে মহিলা রোগীদের সর্বোচ্চ গোপনীয়তা ও স্বাচ্ছন্দ্যের জন্য অভিজ্ঞ মহিলা সনোলজিস্ট দ্বারা 4D আল্ট্রাসনোগ্রাফি এবং নিয়মিত গাইনী বিশেষজ্ঞের চেম্বার সুবিধা রয়েছে।`,
    readTime: '৩ মিনিট',
    publishedAt: '2026-12-05',
    authorName: 'গাইনী ও মাতৃ-স্বাস্থ্য ডেস্ক',
    relatedServiceSlug: 'ultrasonography',
    relatedPackageId: 'pregnancy-care',
    keywords: 'pregnancy usg bakalia chattogram, female doctor usg chittagong, গর্ভাবস্থায় কোন মাসে কোন পরীক্ষা',
    featured: false,
    published: true,
  },
];

export function getSeedPostBySlug(slug) {
  return DEFAULT_HEALTH_POSTS.find((p) => p.slug === slug) || null;
}

// Crisp topic-matched SVG medical banner fallback (instant load, zero broken images)
// Replaced automatically whenever admin uploads a custom TinyPNG-optimized cover photo!
function makeSvgCover({ bg1, bg2, accent, tag, label, icon }) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="450" fill="url(#g)"/>
    <circle cx="690" cy="80" r="150" fill="${accent}" fill-opacity="0.16"/>
    <circle cx="110" cy="390" r="120" fill="#ffffff" fill-opacity="0.08"/>
    <rect x="44" y="42" rx="18" ry="18" width="210" height="36" fill="#ffffff" fill-opacity="0.18"/>
    <text x="64" y="66" fill="#ffffff" font-family="system-ui, sans-serif" font-size="16" font-weight="700">${tag}</text>
    <g transform="translate(555,145)">
      <rect x="0" y="0" width="160" height="160" rx="36" fill="#ffffff" fill-opacity="0.16" stroke="#ffffff" stroke-opacity="0.28" stroke-width="2"/>
      ${icon}
    </g>
    <text x="46" y="218" fill="#ffffff" font-family="system-ui, sans-serif" font-size="38" font-weight="800">${label}</text>
    <text x="46" y="264" fill="#e2f1ff" font-family="system-ui, sans-serif" font-size="20" font-weight="600">Al-Afiyah Hospital &amp; Diagnostic Centre</text>
    <rect x="46" y="346" width="250" height="42" rx="12" fill="#ffffff" fill-opacity="0.16"/>
    <text x="66" y="373" fill="#ffffff" font-family="system-ui, sans-serif" font-size="17" font-weight="700">Bakalia, Chattogram</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

const COVER_THEMES = {
  camp: makeSvgCover({
    bg1: '#0f3a6b',
    bg2: '#0d9488',
    accent: '#fbbf24',
    tag: 'MEDICAL CAMP',
    label: 'Health Camp &amp; Notice',
    icon: '<path d="M80 34v92M34 80h92" stroke="#ffffff" stroke-width="18" stroke-linecap="round"/>',
  }),
  dengue: makeSvgCover({
    bg1: '#991b1b',
    bg2: '#1c5fa8',
    accent: '#fca5a5',
    tag: 'LAB GUIDE · CBC / NS1',
    label: 'Dengue Blood Test',
    icon: '<path d="M80 30C62 56 44 76 44 96a36 36 0 0072 0c0-20-18-40-36-66z" fill="#ffffff" fill-opacity="0.9"/>',
  }),
  thyroid: makeSvgCover({
    bg1: '#4c1d95',
    bg2: '#0d9488',
    accent: '#c4b5fd',
    tag: 'HORMONE · TSH / FT4',
    label: 'Thyroid Care Guide',
    icon: '<path d="M46 56c12-10 24 4 34 22 10-18 22-32 34-22 14 12 10 48-6 58-12 8-22-4-28-14-6 10-16 22-28 14-16-10-20-46-6-58z" fill="#ffffff" fill-opacity="0.9"/>',
  }),
  liver: makeSvgCover({
    bg1: '#0f766e',
    bg2: '#155e75',
    accent: '#5eead4',
    tag: 'USG &amp; LFT GUIDE',
    label: 'Fatty Liver Care',
    icon: '<path d="M36 92c0-28 24-46 56-46 22 0 36 10 36 24 0 18-18 26-38 28-14 2-24 14-36 14-11 0-18-8-18-20z" fill="#ffffff" fill-opacity="0.9"/>',
  }),
  diabetes: makeSvgCover({
    bg1: '#1e3a8a',
    bg2: '#0f766e',
    accent: '#93c5fd',
    tag: 'DIABETES · HbA1c',
    label: 'Blood Sugar Rules',
    icon: '<circle cx="80" cy="80" r="40" fill="none" stroke="#ffffff" stroke-width="10"/><path d="M58 84l14 14 30-34" fill="none" stroke="#5eead4" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>',
  }),
  pregnancy: makeSvgCover({
    bg1: '#9d174d',
    bg2: '#1c5fa8',
    accent: '#fbcfe8',
    tag: 'MATERNITY · 4D USG',
    label: 'Pregnancy Checklist',
    icon: '<path d="M80 124s-42-24-42-56a24 24 0 0142-16 24 24 0 0142 16c0 32-42 56-42 56z" fill="#ffffff" fill-opacity="0.92"/>',
  }),
  default: makeSvgCover({
    bg1: '#1c5fa8',
    bg2: '#0d9488',
    accent: '#7dd3fc',
    tag: 'HEALTH TIPS',
    label: 'Al-Afiyah Care Desk',
    icon: '<path d="M80 36v88M36 80h88" stroke="#ffffff" stroke-width="16" stroke-linecap="round"/>',
  }),
};

export function getHealthPostCover(post) {
  if (post?.imageUrl && String(post.imageUrl).trim()) {
    return String(post.imageUrl).trim();
  }
  const slug = String(post?.slug || '').toLowerCase();
  const cat = String(post?.category || '');
  if (post?.type === 'camp' || post?.type === 'notice') return COVER_THEMES.camp;
  if (slug.includes('dengue')) return COVER_THEMES.dengue;
  if (slug.includes('thyroid')) return COVER_THEMES.thyroid;
  if (slug.includes('liver')) return COVER_THEMES.liver;
  if (slug.includes('diabetes') || cat.includes('ডায়াবেটিস')) return COVER_THEMES.diabetes;
  if (slug.includes('pregnancy') || cat.includes('মাতৃ')) return COVER_THEMES.pregnancy;
  return COVER_THEMES.default;
}
