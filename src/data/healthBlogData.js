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

আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রামে ৫-পার্ট অটোমেটেড অ্যানালাইজারে নির্ভুল CBC, প্লেটলেট ও Dengue NS1 পরীক্ষা করা হয়। বেশিরভাগ রুটিন রিপোর্ট একই দিনে রাত ৮টায় (এবং জরুরি ডেঙ্গু রিপোর্ট দ্রুত) প্রদান করা হয়।`,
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

বয়স্ক বা ব্যস্ত রোগীদের জন্য আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রাম থেকে বাকলিয়া ও আশেপাশের এলাকায় সকালের স্লটে হোম স্যাম্পল কালেকশন সুবিধা প্রদান করছে।`,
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
  {
    id: 'seed-normal-delivery-chattogram',
    slug: 'normal-delivery-signs-preparation-chattogram-guide',
    imageUrl: '/blog-covers/normal-delivery-signs-preparation-chattogram-guide.webp',
    type: 'article',
    category: 'মাতৃ ও শিশু স্বাস্থ্য',
    title: 'নরমাল ডেলিভারির লক্ষণ, প্রস্তুতি ও চট্টগ্রামে সম্পূর্ণ পর্দায় নিরাপদ প্রসব গাইড',
    excerpt:
      'প্রসব বেদনার আসল লক্ষণ কী, নরমাল ডেলিভারির জন্য শেষ মাসে কী প্রস্তুতি নেবেন এবং চট্টগ্রামে মহিলা ডাক্তার দ্বারা সম্পূর্ণ পর্দায় নিরাপদ ডেলিভারি সুবিধা।',
    content: `প্রতিটি হবু মা ও পরিবারের সবচেয়ে বড় চাওয়া হলো নিরাপদ ও সুস্থ নরমাল ডেলিভারি। সঠিক অ্যান্টিনেটাল চেকআপ, নিয়মিত হাঁটাচলা এবং অভিজ্ঞ মহিলা গাইনী চিকিৎসকের তত্ত্বাবধানে বেশিরভাগ সুস্থ গর্ভবতী মায়ের নিরাপদ নরমাল ডেলিভারি সম্ভব।

নরমাল ডেলিভারির আসল লক্ষণ (True Labor Signs):
- নিয়মিত বিরতিতে তলপেট ও কোমর থেকে শক্ত হয়ে ব্যথা আসা, যা সময়ের সাথে তীব্র ও ঘন হয়
- যোনিপথ দিয়ে হালকা রক্তমিশ্রিত শ্লেষ্মা (Show) বের হওয়া
- হঠাৎ পানি ভেঙে যাওয়া (Water Break) — ব্যথা না থাকলেও সাথে সাথে হাসপাতালে আসতে হবে
- গর্ভের শিশুর নড়াচড়া কমে গেলে দ্রুত পরীক্ষা করানো জরুরি

শেষ ত্রৈমাসিকে নরমাল ডেলিভারির প্রস্তুতি:
- ৭ম থেকে ৯ম মাসে ডাক্তারের পরামর্শমতো প্রতিদিন ২০–৩০ মিনিট হালকা হাঁটাচলা করা
- আয়রন, ক্যালসিয়াম ও পুষ্টিকর খাবার নিয়মিত খাওয়া এবং রক্তশূন্যতা (হিমোগ্লোবিন) নিয়ন্ত্রণে রাখা
- ৩৬ সপ্তাহের পর গ্রোথ স্ক্যান আল্ট্রাসনোগ্রাফি করে শিশুর অবস্থান ও পানির পরিমাণ (AFI) দেখে নেওয়া
- আগে থেকেই হাসপাতালের ব্যাগ, রিপোর্ট ফাইল ও জরুরি নম্বর প্রস্তুত রাখা

আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার, বাকলিয়া এক্সেস রোড, চট্টগ্রামে অভিজ্ঞ মহিলা গাইনী বিশেষজ্ঞ, মহিলা নার্স ও মহিলা অ্যানেস্থেসিওলজিস্টের তত্ত্বাবধানে সম্পূর্ণ পর্দাশীল পরিবেশে নিরাপদ নরমাল ডেলিভারি ও জরুরি সিজারিয়ান OT এবং ২৪/৭ আধুনিক NICU সুবিধা রয়েছে। জরুরি যোগাযোগ: ০১৮৯৮-৭৯২৩০৫ বা ০১৮৮৬-৭৭৬৫১২।`,
    readTime: '৪ মিনিট',
    publishedAt: '2026-12-28',
    authorName: 'গাইনী ও প্রসূতি বিভাগ',
    relatedServiceSlug: 'ultrasonography',
    relatedPackageId: 'pregnancy-care',
    keywords: 'normal delivery hospital in chattogram, normal delivery cost chittagong, female doctor delivery bakalia chattogram, পর্দায় নরমাল ডেলিভারি চট্টগ্রাম, নরমাল ডেলিভারির লক্ষণ',
    featured: true,
    published: true,
  },
  {
    id: 'seed-newborn-jaundice-nicu',
    slug: 'newborn-jaundice-phototherapy-nicu-guide-bangla',
    imageUrl: '/blog-covers/newborn-jaundice-phototherapy-nicu-guide-bangla.webp',
    type: 'article',
    category: 'মাতৃ ও শিশু স্বাস্থ্য',
    title: 'নবজাতকের জন্ডিস হলে করণীয় কী? কখন ফটোথেরাপি ও NICU প্রয়োজন?',
    excerpt:
      'জন্মের ২–৩ দিন পর শিশুর চোখ বা শরীর হলুদ হয়ে গেলে কী করবেন, Serum Bilirubin কত হলে ফটোথেরাপি লাগে এবং চট্টগ্রামে ২৪/৭ আধুনিক NICU সেবা।',
    content: `জন্মের পর প্রথম সপ্তাহে অনেক নবজাতকের শরীর ও চোখের সাদা অংশ হালকা হলুদ হয়ে যেতে পারে। একে নিওনেটাল জন্ডিস (Newborn Jaundice) বলা হয়। বেশিরভাগ ক্ষেত্রে এটি স্বাভাবিক হলেও বিলিরুবিন অতিরিক্ত বেড়ে গেলে তা শিশুর মস্তিষ্কের জন্য ঝুঁকিপূর্ণ হতে পারে।

নবজাতকের জন্ডিসে যে লক্ষণগুলো দেখলে দেরি করবেন না:
- জন্মের প্রথম ২৪ ঘণ্টার মধ্যেই শরীর হলুদ হয়ে যাওয়া
- হলুদ ভাব মুখ থেকে বুক, পেট এবং হাত-পায়ের তালু পর্যন্ত ছড়িয়ে পড়া
- শিশু ঠিকমতো মায়ের দুধ টানতে না পারা, অতিরিক্ত ঘুমিয়ে থাকা বা তীক্ষ্ণ স্বরে কান্না করা
- প্রস্রাব গাঢ় হলুদ হওয়া বা পায়খানা ফ্যাকাশে হওয়া

কোন পরীক্ষা ও চিকিৎসা প্রয়োজন?
একটি সহজ রক্ত পরীক্ষা Serum Bilirubin (Total & Direct) করে জন্ডিসের মাত্রা নিশ্চিত করা হয়। মাত্রা ঝুঁকিপূর্ণ হলে আধুনিক LED ফটোথেরাপি (Phototherapy) দিলে কয়েক দিনের মধ্যেই শিশু সম্পূর্ণ সুস্থ হয়ে ওঠে। রোদে না রেখে অবশ্যই নবজাতক বিশেষজ্ঞের পরামর্শ নিন এবং ঘন ঘন বুকের দুধ খাওয়ান।

আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রামে ২৪/৭ আধুনিক NICU, ইনকিউবেটর, LED ফটোথেরাপি এবং অভিজ্ঞ নবজাতক ও শিশু বিশেষজ্ঞদের সার্বক্ষণিক সেবা রয়েছে। জরুরি NICU হটলাইন: ০১৮৯৮-৭৯২৩০৫।`,
    readTime: '৩ মিনিট',
    publishedAt: '2026-12-27',
    authorName: 'নবজাতক ও শিশু (NICU) ডেস্ক',
    relatedServiceSlug: 'biochemistry',
    relatedPackageId: 'basic-health',
    keywords: 'newborn jaundice phototherapy chattogram, nicu hospital in chattogram, nicu cost chittagong, নবজাতকের জন্ডিস করণীয়, চট্টগ্রাম শিশু NICU',
    featured: false,
    published: true,
  },
  {
    id: 'seed-pcos-irregular-period',
    slug: 'pcos-irregular-period-symptoms-treatment-chattogram',
    imageUrl: '/blog-covers/pcos-irregular-period-symptoms-treatment-chattogram.webp',
    type: 'article',
    category: 'মাতৃ ও শিশু স্বাস্থ্য',
    title: 'PCOS ও অনিয়মিত পিরিয়ডের লক্ষণ, পরীক্ষা ও আধুনিক গাইনী চিকিৎসা',
    excerpt:
      'মাসিক অনিয়মিত হওয়া, ওজন বেড়ে যাওয়া, মুখে ব্রণ বা অবাঞ্ছিত লোম—পিসিওএস (PCOS) কীভাবে শনাক্ত করবেন এবং চট্টগ্রামে মহিলা গাইনী চিকিৎসকের পরামর্শ।',
    content: `বর্তমানে তরুণী ও বিবাহিত নারীদের মধ্যে অনিয়মিত পিরিয়ড এবং গর্ভধারণে বিলম্বের অন্যতম প্রধান কারণ হলো পলিসিস্টিক ওভারি সিনড্রোম বা PCOS। এটি একটি হরমোনজনিত সমস্যা, তবে সঠিক সময়ে চিকিৎসা ও জীবনযাত্রার পরিবর্তনে এটি সম্পূর্ণ নিয়ন্ত্রণে রাখা যায়।

PCOS-এর প্রধান লক্ষণসমূহ:
- ২–৩ মাস পরপর অনিয়মিত মাসিক হওয়া অথবা মাসিক বন্ধ থাকা
- হঠাৎ ওজন বেড়ে যাওয়া এবং পেটে মেদ জমা
- মুখে অতিরিক্ত ব্রণ, ত্বক তৈলাক্ত হওয়া বা চুল পড়া
- মুখে বা থুতনিতে অবাঞ্ছিত লোম (Hirsutism)
- বিয়ের পর স্বাভাবিক গর্ভধারণে দেরি হওয়া

কোন কোন পরীক্ষা করা হয়?
- পেলভিক আল্ট্রাসনোগ্রাফি (USG of Lower Abdomen / TVS) — অভিজ্ঞ মহিলা সনোলজিস্ট দ্বারা
- হরমোন প্রোফাইল: Serum TSH, LH, FSH, Prolactin ও Fasting Insulin / Blood Sugar

সঠিক ওষুধের পাশাপাশি প্রতিদিন ৩০–৪০ মিনিট হাঁটা, চিনি ও ফাস্টফুড কমানো এবং ৫–১০% ওজন কমালে PCOS-এ দারুণ উন্নতি হয়। আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রামে অভিজ্ঞ মহিলা গাইনী ও হরমোন বিশেষজ্ঞদের নিয়মিত চেম্বার রয়েছে।`,
    readTime: '৩ মিনিট',
    publishedAt: '2026-12-26',
    authorName: 'গাইনী ও হরমোন ডেস্ক',
    relatedServiceSlug: 'hormone-thyroid',
    relatedPackageId: 'thyroid-vitamin',
    keywords: 'pcos treatment in chattogram, irregular period female gynecologist chittagong, pcos hormone test bakalia, অনিয়মিত মাসিক ও পিসিওএস চিকিৎসা চট্টগ্রাম',
    featured: false,
    published: true,
  },
  {
    id: 'seed-gallstone-laparoscopic',
    slug: 'gallstone-laparoscopic-surgery-guide-chattogram',
    imageUrl: '/blog-covers/gallstone-laparoscopic-surgery-guide-chattogram.webp',
    type: 'article',
    category: 'স্বাস্থ্য পরামর্শ',
    title: 'পিত্তথলির পাথর (Gallstone) হলে কী করবেন? ল্যাপারোস্কোপিক অপারেশন গাইড',
    excerpt:
      'তৈলাক্ত খাবার খাওয়ার পর ডান পেটের উপরে তীব্র ব্যথা? জানুন পিত্তথলির পাথর চেনার উপায়, USG পরীক্ষা ও পেট না কেটে ল্যাপারোস্কোপিক অপারেশন সুবিধা।',
    content: `অনেক রোগী দীর্ঘদিন ধরে ডান পেটের উপরের দিকের ব্যথাকে সাধারণ গ্যাস্ট্রিক ভেবে ভুল করেন, অথচ আল্ট্রাসনোগ্রাফিতে দেখা যায় পিত্তথলিতে পাথর (Gallbladder Stone) হয়েছে।

পিত্তথলির পাথরের প্রধান লক্ষণ:
- ভাজাপোড়া বা তৈলাক্ত খাবার খাওয়ার পর ডান পেটের উপরের অংশে তীব্র ব্যথা
- ব্যথা ডান কাঁধ বা পিঠের দিকে ছড়িয়ে পড়া
- বমি বমি ভাব, বমি হওয়া, পেট ফাঁপা ও বদহজম
- পাথর নালিতে আটকে গেলে জন্ডিস বা জ্বর দেখা দেওয়া

কীভাবে শনাক্ত হয় ও চিকিৎসা কী?
পেটের আল্ট্রাসনোগ্রাফি (USG of Whole Abdomen) করেই মাত্র ৫ মিনিটে পিত্তথলির পাথর নিশ্চিতভাবে ধরা পড়ে। মনে রাখবেন, পিত্তথলির পাথর সাধারণত ওষুধে গলে না। বর্তমানে আধুনিক ল্যাপারোস্কোপিক সার্জারি (Laparoscopic Cholecystectomy)-এর মাধ্যমে পেটে মাত্র ৩–৪টি ক্ষুদ্র ছিদ্র করে নিরাপদে পিত্তথলি অপসারণ করা হয়। এতে রক্তপাত ও ব্যথা খুবই কম হয় এবং রোগী ১–২ দিনেই বাসায় ফিরতে পারেন।

আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রামের আধুনিক অপারেশন থিয়েটারে (OT) অভিজ্ঞ জেনারেল ও ল্যাপারোস্কোপিক সার্জন দ্বারা সাশ্রয়ী খরচে নিরাপদ পিত্তথলির অপারেশন করা হয়।`,
    readTime: '৩ মিনিট',
    publishedAt: '2026-12-25',
    authorName: 'সার্জারি বিভাগ',
    relatedServiceSlug: 'ultrasonography',
    relatedPackageId: 'executive-full-body',
    keywords: 'gallstone laparoscopic surgery chattogram, gallbladder stone operation cost chittagong, পিত্তথলির পাথর অপারেশন চট্টগ্রাম, ল্যাপারোস্কোপিক সার্জন বাকলিয়া',
    featured: false,
    published: true,
  },
  {
    id: 'seed-chest-pain-ecg-echo',
    slug: 'chest-pain-ecg-echocardiography-heart-test-chattogram',
    imageUrl: '/blog-covers/chest-pain-ecg-echocardiography-heart-test-chattogram.webp',
    type: 'article',
    category: 'ডায়াবেটিস ও হার্ট',
    title: 'বুকে ব্যথা গ্যাস্ট্রিক নাকি হার্ট অ্যাটাক? কখন ECG ও ইকোকার্ডিওগ্রাফি (Echo) করাবেন?',
    excerpt:
      'বুকে চাপ ধরা ব্যথা, ঠান্ডা ঘাম বা শ্বাসকষ্টকে কখনোই গ্যাস্ট্রিক ভেবে অবহেলা করবেন না। জানুন জরুরি ECG, Echo ও লিপিড প্রোফাইল টেস্টের গুরুত্ব।',
    content: `প্রতি বছর অসংখ্য মানুষ বুকের ব্যথাকে গ্যাস্ট্রিক ভেবে সময় নষ্ট করার কারণে মারাত্মক হৃদরোগের ঝুঁকিতে পড়েন। অথচ একটি মাত্র ৫ মিনিটের ECG পরীক্ষাই জীবন বাঁচাতে পারে।

হার্টের ব্যথা চেনার সতর্কতামূলক লক্ষণ:
- বুকের মাঝখানে ভারী পাথর চাপা দেওয়ার মতো ব্যথা বা টান অনুভব করা
- ব্যথা বাম হাত, কাঁধ, ঘাড়, চোয়াল বা পিঠে ছড়িয়ে পড়া
- ব্যথার সাথে ঠান্ডা ঘাম, বমি ভাব, মাথা ঘোরা বা শ্বাসকষ্ট হওয়া
- অল্প হাঁটলেই বা সিঁড়ি ভাঙলে বুকে চাপ ধরা এবং বিশ্রাম নিলে কমে যাওয়া

হার্ট সুস্থ আছে কি না বুঝতে জরুরি পরীক্ষাসমূহ:
- ১২-লিড ECG: তাৎক্ষণিক হার্টের ইলেকট্রিক্যাল অ্যাক্টিভিটি ও হার্ট অ্যাটাক শনাক্তে
- কালার ডপলার ইকোকার্ডিওগ্রাফি (Echocardiography): হার্টের পাম্পিং ক্ষমতা (EF%) ও ভালভ যাচাইয়ে
- Fasting Lipid Profile ও HbA1c: রক্তে খারাপ কোলেস্টেরল (LDL) ও ডায়াবেটিস নির্ণয়ে

আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রামে ২৪/৭ জরুরি ECG, আধুনিক ইকোকার্ডিওগ্রাফি এবং অভিজ্ঞ হৃদরোগ বিশেষজ্ঞদের নিয়মিত চেম্বার রয়েছে।`,
    readTime: '৩ মিনিট',
    publishedAt: '2026-12-24',
    authorName: 'হৃদরোগ ও মেডিসিন ডেস্ক',
    relatedServiceSlug: 'cardiology',
    relatedPackageId: 'cardiac-checkup',
    keywords: 'ecg echo test price chattogram, best cardiologist in chittagong, chest pain emergency bakalia chattogram, বুকে ব্যথা গ্যাস্ট্রিক নাকি হার্ট অ্যাটাক',
    featured: false,
    published: true,
  },
  {
    id: 'seed-back-pain-stroke-physio',
    slug: 'back-pain-stroke-physiotherapy-guide-chattogram',
    imageUrl: '/blog-covers/back-pain-stroke-physiotherapy-guide-chattogram.webp',
    type: 'article',
    category: 'স্বাস্থ্য পরামর্শ',
    title: 'কোমর-ঘাড় ব্যথা ও স্ট্রোক পরবর্তী ফিজিওথেরাপি: কখন শুরু করবেন ও উপকারিতা',
    excerpt:
      'দীর্ঘদিনের কোমর ব্যথা (PLID), ফ্রোজেন শোল্ডার, হাঁটু ব্যথা ও স্ট্রোক প্যারালাইসিসে আধুনিক ফিজিওথেরাপি কীভাবে ওষুধ ছাড়াই সুস্থতা ফিরিয়ে আনে।',
    content: `কোমর ব্যথা, ঘাড় ব্যথা বা হাঁটুর ব্যথায় দীর্ঘদিন ব্যথানাশক ওষুধ (Painkiller) খাওয়া কিডনি ও পাকস্থলীর জন্য অত্যন্ত ক্ষতিকর। এর সবচেয়ে নিরাপদ ও বিজ্ঞানসম্মত সমাধান হলো আধুনিক ফিজিওথেরাপি।

কোন কোন সমস্যায় ফিজিওথেরাপি সবচেয়ে কার্যকর?
- কোমর ব্যথা, ডিস্ক প্রলাপ্স (PLID) ও সায়াটিকা (পায়ে ব্যথা নামা)
- ঘাড় ব্যথা (Cervical Spondylosis) ও ফ্রোজেন শোল্ডার
- বয়স্কদের হাঁটুর অস্টিওআর্থ্রাইটিস ও জয়েন্ট শক্ত হয়ে যাওয়া
- স্ট্রোক পরবর্তী প্যারালাইসিস (অবশ হাত-পা সচল করা ও হাঁটা ফিরিয়ে আনা)
- মুখ বেঁকে যাওয়া (Bell's Palsy) ও অপারেশন/প্লাস্টার পরবর্তী রিহ্যাব

স্ট্রোকের পর যত দ্রুত সম্ভব চিকিৎসকের অনুমতি নিয়ে ফিজিওথেরাপি শুরু করলে প্রথম ৩–৬ মাসের মধ্যে স্বাভাবিক চলাফেরা ফিরে পাওয়ার সম্ভাবনা সর্বোচ্চ থাকে।

আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রামে পুরুষ ও মহিলা রোগীদের জন্য সম্পূর্ণ পৃথক ও পর্দাশীল পরিবেশে দক্ষ ফিজিওথেরাপিস্ট (মহিলা রোগীদের জন্য মহিলা থেরাপিস্ট) এবং আধুনিক থেরাপি মেশিনের মাধ্যমে ফিজিওথেরাপি সেবা দেওয়া হয়।`,
    readTime: '৩ মিনিট',
    publishedAt: '2026-12-23',
    authorName: 'ফিজিওথেরাপি ও রিহ্যাব ডেস্ক',
    relatedServiceSlug: 'digital-xray',
    relatedPackageId: 'senior-citizen',
    keywords: 'physiotherapy center in chattogram, female physiotherapist chittagong, stroke physiotherapy bakalia, কোমর ব্যথা ও স্ট্রোক ফিজিওথেরাপি চট্টগ্রাম',
    featured: false,
    published: true,
  },
  {
    id: 'seed-sunnah-hijama-chattogram',
    slug: 'sunnah-hijama-cupping-therapy-benefits-chattogram',
    imageUrl: '/blog-covers/sunnah-hijama-cupping-therapy-benefits-chattogram.webp',
    type: 'article',
    category: 'স্বাস্থ্য পরামর্শ',
    title: 'সুন্নাহ হিজামা (Cupping Therapy) করার উপকারিতা, নিয়ম ও চট্টগ্রামে নারী-পুরুষ পৃথক ব্যবস্থা',
    excerpt:
      'মাইগ্রেন, ঘাড়-কোমর ব্যথা, দীর্ঘদিনের ক্লান্তি ও রক্ত সঞ্চালন বৃদ্ধিতে ১০০% জীবাণুমুক্ত সুন্নাহসম্মত হিজামা (কাপিং থেরাপি) করার নিয়ম ও প্রস্তুতি।',
    content: `হিজামা বা ওয়েট কাপিং থেরাপি একটি প্রমাণিত সুন্নাহসম্মত ও প্রাকৃতিক চিকিৎসাপদ্ধতি। আধুনিক চিকিৎসাবিজ্ঞানেও দীর্ঘস্থায়ী ব্যথা উপশম ও স্থানীয় রক্ত সঞ্চালন বৃদ্ধিতে এর কার্যকারিতা স্বীকৃত।

হিজামার প্রধান উপকারিতা:
- দীর্ঘদিনের মাইগ্রেন, মাথাব্যথা ও ঘাড়-কোমরের পেশির ব্যথা কমাতে সহায়ক
- শরীরের জমে থাকা টক্সিন ও দূষিত রক্ত নিষ্কাশনে রক্ত সঞ্চালন উন্নত করে
- অতিরিক্ত ক্লান্তি, ঘুমের সমস্যা ও মানসিক চাপ কমাতে সাহায্য করে
- জয়েন্টের ব্যথা, সায়াটিকা ও স্নায়বিক জড়তায় আরাম দেয়

হিজামা করার আগে করণীয় ও সুন্নাহ তারিখ:
- হিজামা করার আগে অন্তত ৩–৪ ঘণ্টা খালি পেটে আসা উত্তম (পানি পান করা যাবে)
- হিজরি মাসের ১৭, ১৯ ও ২১ তারিখ সুন্নাহ দিন হিসেবে বিশেষ ফজিলতপূর্ণ; তবে চিকিৎসার প্রয়োজনে যেকোনো দিন করা যায়
- ডায়াবেটিস বা রক্ত পাতলা করার ওষুধ খেলে আগে অবশ্যই থেরাপিস্টকে জানাতে হবে

আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রামে ১০০% একবার ব্যবহারযোগ্য (Single-Use Disposable) জীবাণুমুক্ত কাপ ও ব্লেড ব্যবহার করে পুরুষদের জন্য পুরুষ এবং মহিলাদের জন্য সম্পূর্ণ পর্দায় দক্ষ মহিলা হিজামা থেরাপিস্ট দ্বারা সেবা দেওয়া হয়। অ্যাপয়েন্টমেন্ট: ০১৮৯৮-৭৯২৩০৫।`,
    readTime: '৩ মিনিট',
    publishedAt: '2026-12-22',
    authorName: 'ফিজিওথেরাপি ও হিজামা ইউনিট',
    relatedServiceSlug: 'hematology',
    relatedPackageId: 'basic-health',
    keywords: 'hijama center in chattogram, female hijama chittagong, sunnah cupping therapy bakalia chattogram, চট্টগ্রামে মহিলা হিজামা সেন্টার, হিজামা করার উপকারিতা ও নিয়ম',
    featured: true,
    published: true,
  },
  {
    id: 'seed-kidney-creatinine-symptoms',
    slug: 'kidney-disease-early-symptoms-creatinine-test-bangla',
    imageUrl: '/blog-covers/kidney-disease-early-symptoms-creatinine-test-bangla.webp',
    type: 'article',
    category: 'ডায়াগনস্টিক গাইড',
    title: 'কিডনি রোগের ৭টি প্রাথমিক লক্ষণ ও কখন Serum Creatinine পরীক্ষা করাবেন?',
    excerpt:
      'কিডনি রোগ নীরবে বেড়ে ওঠে। চোখ-মুখ বা পা ফোলা, প্রস্রাবে ফেনা বা ডায়াবেটিস-প্রেশার থাকলে কখন Serum Creatinine ও Urine R/E পরীক্ষা জরুরি—জানুন।',
    content: `কিডনি রোগকে “নীরব ঘাতক” বলা হয়, কারণ কিডনির ৭০–৮০% ক্ষতিগ্রস্ত হওয়ার আগে অনেক সময় তেমন কোনো তীব্র ব্যথা বোঝা যায় না। অথচ মাত্র একটি সাধারণ রক্ত ও ইউরিন টেস্টেই শুরুতে কিডনি সমস্যা ধরা পড়ে।

কিডনি রোগের ৭টি প্রাথমিক সতর্কবার্তা:
- সকালে ঘুম থেকে উঠে চোখের নিচে, মুখ বা পায়ের পাতা ফুলে যাওয়া
- প্রস্রাবে অতিরিক্ত ফেনা হওয়া (প্রোটিন যাওয়ার লক্ষণ) বা রঙ পরিবর্তন হওয়া
- রাতে বারবার প্রস্রাবের চাপ অথবা প্রস্রাবের পরিমাণ হঠাৎ কমে যাওয়া
- অকারণে অতিরিক্ত ক্লান্তি, খাবারে অরুচি ও বমি ভাব
- অনিয়ন্ত্রিত উচ্চ রক্তচাপ ও রক্তশূন্যতা
- ত্বক শুষ্ক হয়ে যাওয়া ও সারাদেহে চুলকানি
- দীর্ঘদিনের ডায়াবেটিস বা নিয়মিত ব্যথার ওষুধ (Painkiller) সেবনের ইতিহাস

কোন পরীক্ষা করবেন?
- Serum Creatinine (eGFR সহ) — কিডনির ফিল্টারিং ক্ষমতা জানতে
- Urine R/E ও Urine ACR — প্রস্রাবে প্রোটিন বা ইনফেকশন যাচাইয়ে
- USG of KUB — কিডনিতে পাথর বা ফোলা আছে কি না দেখতে

ডায়াবেটিস ও উচ্চ রক্তচাপ রোগীদের বছরে অন্তত ১–২ বার Serum Creatinine পরীক্ষা করানো উচিত। আল-আফিয়াহ হসপিটালে হোম স্যাম্পল কালেকশনের মাধ্যমেও এই পরীক্ষা করাতে পারবেন।`,
    readTime: '৩ মিনিট',
    publishedAt: '2026-12-21',
    authorName: 'মেডিসিন ও প্যাথলজি ডেস্ক',
    relatedServiceSlug: 'biochemistry',
    relatedPackageId: 'executive-full-body',
    keywords: 'serum creatinine test price chattogram, kidney disease symptoms bangla, urine test bakalia chittagong, কিডনি রোগের লক্ষণ ও পরীক্ষা',
    featured: false,
    published: true,
  },
  {
    id: 'seed-child-pneumonia-emergency',
    slug: 'child-pneumonia-fever-breathing-emergency-guide',
    imageUrl: '/blog-covers/child-pneumonia-fever-breathing-emergency-guide.webp',
    type: 'article',
    category: 'মাতৃ ও শিশু স্বাস্থ্য',
    title: 'শিশুর নিউমোনিয়া ও শ্বাসকষ্ট চেনার উপায়: মা-বাবার জন্য জরুরি গাইড',
    excerpt:
      'সাধারণ সর্দি-কাশি কখন নিউমোনিয়ায় রূপ নেয়? শিশুর দ্রুত শ্বাস, বুকের খাঁচা দেবে যাওয়া ও জরুরি বিপদচিহ্ন চেনার সহজ বাংলা গাইড।',
    content: `আবহাওয়া পরিবর্তন বা শীত-বর্ষায় শিশুদের সর্দি-কাশি খুব স্বাভাবিক, কিন্তু অবহেলা করলে তা দ্রুত নিউমোনিয়ায় রূপ নিতে পারে। মা-বাবা যদি শুরুতেই নিউমোনিয়ার বিপদচিহ্ন চিনতে পারেন, তবে সময়মতো চিকিৎসায় শিশু সম্পূর্ণ নিরাপদ থাকে।

শিশুর নিউমোনিয়ার জরুরি বিপদচিহ্ন:
- শিশুর শ্বাস স্বাভাবিকের চেয়ে অনেক দ্রুত চলা (মিনিটে ৫০–৬০ বারের বেশি)
- শ্বাস নেওয়ার সময় শিশুর বুকের নিচের পাঁজর ভেতরের দিকে দেবে যাওয়া (Chest Indrawing)
- তীব্র জ্বর, কাশি ও বুকে ঘড়ঘড় বা শোঁ-শোঁ শব্দ হওয়া
- শিশু বুকের দুধ বা কোনো খাবার খেতে না পারা, বমি করা বা অতিরিক্ত নিস্তেজ হয়ে পড়া
- ঠোঁট বা নখের রঙ নীলচে হয়ে যাওয়া

মা-বাবার করণীয়:
- বিপদচিহ্ন দেখা দিলে কোনো অপেক্ষা না করে শিশু বিশেষজ্ঞ অথবা ২৪/৭ জরুরি বিভাগে নিয়ে আসুন
- চিকিৎসকের পরামর্শ ছাড়া ফার্মেসি থেকে নিজের মতো অ্যান্টিবায়োটিক বা কাশির সিরাপ খাওয়াবেন না
- শিশুকে গরম রাখুন, নাক পরিষ্কার রাখুন এবং পর্যাপ্ত মায়ের দুধ/তরল খাওয়ান

আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রামে অভিজ্ঞ শিশু বিশেষজ্ঞের নিয়মিত চেম্বার, নেবুলাইজার, অক্সিজেন ও ২৪/৭ জরুরি এবং আধুনিক NICU সুবিধা রয়েছে।`,
    readTime: '৩ মিনিট',
    publishedAt: '2026-12-20',
    authorName: 'শিশু ও নবজাতক বিভাগ',
    relatedServiceSlug: 'digital-xray',
    relatedPackageId: 'basic-health',
    keywords: 'child pneumonia symptoms bangla, best pediatrician chattogram, child emergency hospital bakalia chittagong, শিশুর নিউমোনিয়া লক্ষণ ও করণীয়',
    featured: false,
    published: true,
  },
  {
    id: 'seed-gestational-diabetes-ogtt',
    slug: 'gestational-diabetes-ogtt-test-pregnancy-bangla',
    imageUrl: '/blog-covers/gestational-diabetes-ogtt-test-pregnancy-bangla.webp',
    type: 'article',
    category: 'মাতৃ ও শিশু স্বাস্থ্য',
    title: 'গর্ভকালীন ডায়াবেটিস (GDM) কেন হয়? OGTT পরীক্ষার নিয়ম ও নিরাপদ ডায়েট',
    excerpt:
      'গর্ভাবস্থার ২৪–২৮ সপ্তাহে OGTT পরীক্ষা কেন বাধ্যতামূলক, গর্ভকালীন ডায়াবেটিস কীভাবে মা ও শিশুর ক্ষতি এড়িয়ে নিয়ন্ত্রণে রাখবেন—সহজ বাংলা গাইড।',
    content: `আগে কখনো ডায়াবেটিস না থাকলেও গর্ভাবস্থায় হরমোনের পরিবর্তনের কারণে অনেক হবু মায়ের রক্তে সুগার বেড়ে যেতে পারে। একে গর্ভকালীন ডায়াবেটিস বা Gestational Diabetes Mellitus (GDM) বলা হয়।

কেন GDM শনাক্ত করা এত জরুরি?
গর্ভকালীন ডায়াবেটিস নিয়ন্ত্রণে না থাকলে শিশুর ওজন অস্বাভাবিক বেড়ে যেতে পারে, ডেলিভারিতে জটিলতা হতে পারে এবং জন্মের পর নবজাতকের সুগার কমে যাওয়ার ঝুঁকি থাকে। অথচ সময়মতো ধরা পড়লে সাধারণ ডায়েট ও চিকিৎসকের তত্ত্বাবধানে মা ও শিশু দুজনেই সম্পূর্ণ সুস্থ থাকে।

OGTT পরীক্ষা কখন ও কীভাবে করতে হয়?
- গর্ভাবস্থার ২৪ থেকে ২৮ সপ্তাহের মধ্যে (ঝুঁকি বেশি থাকলে আরও আগে) OGTT করতে হয়
- প্রথমে ৮–১০ ঘণ্টা খালি পেটে রক্ত দিতে হয় (Fasting)
- এরপর ৭৫ গ্রাম গ্লুকোজ পানি খেয়ে ঠিক ১ ঘণ্টা ও ২ ঘণ্টা পর পুনরায় রক্তের সুগার মাপা হয়

নিরাপদ খাদ্যাভ্যাস:
একবারে বেশি না খেয়ে অল্প অল্প করে দিনে ৫–৬ বার খান, চিনি-মিষ্টি-সফট ড্রিঙ্ক বাদ দিন, সাদা ভাত কমিয়ে শাকসবজি, ডিম, মাছ ও ডাল বাড়ান এবং ডাক্তারের পরামর্শমতো হালকা হাঁটুন। আল-আফিয়াহ হসপিটালের ল্যাবে আরামদায়ক পরিবেশে নির্ভুল OGTT পরীক্ষা এবং মহিলা গাইনী বিশেষজ্ঞের ফলো-আপ সুবিধা রয়েছে।`,
    readTime: '৩ মিনিট',
    publishedAt: '2026-12-19',
    authorName: 'গাইনী ও ডায়াবেটিস ডেস্ক',
    relatedServiceSlug: 'biochemistry',
    relatedPackageId: 'pregnancy-care',
    keywords: 'ogtt test price chattogram, gestational diabetes bangla, pregnancy diabetes test bakalia chittagong, গর্ভকালীন ডায়াবেটিস ও OGTT পরীক্ষার নিয়ম',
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
  delivery: makeSvgCover({
    bg1: '#831843',
    bg2: '#0f766e',
    accent: '#fbcfe8',
    tag: 'PARDA MATERNITY · OT',
    label: 'Safe Normal Delivery',
    icon: '<path d="M80 28l44 18v34c0 28-19 50-44 58-25-8-44-30-44-58V46l44-18z" fill="none" stroke="#ffffff" stroke-width="9"/><path d="M62 80l12 12 24-26" fill="none" stroke="#5eead4" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>',
  }),
  nicu: makeSvgCover({
    bg1: '#0f3a6b',
    bg2: '#0284c7',
    accent: '#bae6fd',
    tag: '24/7 NICU · PEDIATRICS',
    label: 'Newborn &amp; Child Care',
    icon: '<circle cx="80" cy="80" r="44" fill="none" stroke="#ffffff" stroke-width="9"/><path d="M80 54v52M54 80h52" stroke="#7dd3fc" stroke-width="10" stroke-linecap="round"/>',
  }),
  surgery: makeSvgCover({
    bg1: '#0f2942',
    bg2: '#0d7c73',
    accent: '#5eead4',
    tag: 'MODERN OT · SURGERY',
    label: 'Laparoscopic Surgery',
    icon: '<rect x="34" y="46" width="92" height="68" rx="14" fill="none" stroke="#ffffff" stroke-width="8"/><path d="M80 62v36M62 80h36" stroke="#5eead4" stroke-width="9" stroke-linecap="round"/>',
  }),
  heart: makeSvgCover({
    bg1: '#7f1d1d',
    bg2: '#0f2942',
    accent: '#fca5a5',
    tag: 'CARDIOLOGY · ECG / ECHO',
    label: 'Heart Care &amp; ECG',
    icon: '<polyline points="26,84 52,84 64,46 80,114 96,64 108,84 134,84" fill="none" stroke="#ffffff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>',
  }),
  physio: makeSvgCover({
    bg1: '#115e59',
    bg2: '#1e3a8a',
    accent: '#99f6e4',
    tag: 'REHAB · PHYSIOTHERAPY',
    label: 'Pain &amp; Stroke Physio',
    icon: '<circle cx="80" cy="80" r="42" fill="none" stroke="#ffffff" stroke-width="8" stroke-dasharray="18 10"/><path d="M56 80h48M80 56v48" stroke="#5eead4" stroke-width="9" stroke-linecap="round"/>',
  }),
  hijama: makeSvgCover({
    bg1: '#064e3b',
    bg2: '#0f766e',
    accent: '#fde68a',
    tag: 'SUNNAH · CUPPING',
    label: 'Sunnah Hijama Guide',
    icon: '<path d="M52 108h56a6 6 0 006-6V74a34 34 0 00-68 0v28a6 6 0 006 6z" fill="none" stroke="#ffffff" stroke-width="8"/><path d="M68 42h24" stroke="#fde68a" stroke-width="8" stroke-linecap="round"/>',
  }),
  kidney: makeSvgCover({
    bg1: '#1e3a8a',
    bg2: '#0d9488',
    accent: '#93c5fd',
    tag: 'RENAL · CREATININE',
    label: 'Kidney Health Check',
    icon: '<path d="M64 42c-16 0-26 14-26 38s10 38 26 38c10 0 14-8 14-18 0-8-6-12-6-20s6-12 6-20c0-10-4-18-14-18zm32 0c16 0 26 14 26 38s-10 38-26 38c-10 0-14-8-14-18 0-8 6-12 6-20s-6-12-6-20c0-10 4-18 14-18z" fill="none" stroke="#ffffff" stroke-width="7"/>',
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
  if (slug.includes('thyroid') || slug.includes('pcos')) return COVER_THEMES.thyroid;
  if (slug.includes('liver')) return COVER_THEMES.liver;
  if (slug.includes('delivery')) return COVER_THEMES.delivery;
  if (slug.includes('nicu') || slug.includes('jaundice') || slug.includes('pneumonia')) return COVER_THEMES.nicu;
  if (slug.includes('gallstone') || slug.includes('surgery')) return COVER_THEMES.surgery;
  if (slug.includes('chest-pain') || slug.includes('ecg') || slug.includes('heart')) return COVER_THEMES.heart;
  if (slug.includes('physio')) return COVER_THEMES.physio;
  if (slug.includes('hijama')) return COVER_THEMES.hijama;
  if (slug.includes('kidney') || slug.includes('creatinine')) return COVER_THEMES.kidney;
  if (slug.includes('diabetes') || slug.includes('ogtt') || cat.includes('ডায়াবেটিস')) return COVER_THEMES.diabetes;
  if (slug.includes('pregnancy') || cat.includes('মাতৃ')) return COVER_THEMES.pregnancy;
  return COVER_THEMES.default;
}
