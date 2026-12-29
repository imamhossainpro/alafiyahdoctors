// src/utils/seoDepartments.js
// ==================================================
// 🌐 Dynamic Local SEO Metadata & Clean Slugs for Hospital Departments
// ==================================================
// Shared between frontend (DepartmentLandingPage, AllDoctorsPage)
// and Vercel serverless APIs (sitemap.js, department-preview.js)
// ==================================================

export const SITE_ORIGIN = 'https://doctors.alafiyahhospital.com';
export const HOSPITAL_NAME_BN = 'আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার';
export const HOSPITAL_LOCATION_BN = 'বাকলিয়া এক্সেস রোড, বাকলিয়া, চট্টগ্রাম';
export const HOSPITAL_HOTLINE = '01886-776512';
export const HOSPITAL_WHATSAPP_NUMBER = '8801886776512';

export const DEPARTMENT_SEO_CATALOG = [
  {
    slug: 'medicine',
    matchKeywords: ['মেডিসিন', 'medicine'],
    nameBn: 'মেডিসিন বিভাগ',
    nameEn: 'Medicine Specialist',
    seoTitle: 'বাকলিয়া চট্টগ্রাম মেডিসিন বিশেষজ্ঞ ডাক্তার | Best Medicine Doctor in Chattogram — Al-Afiyah Hospital',
    seoDescription:
      'চট্টগ্রাম বাকলিয়ায় অভিজ্ঞ মেডিসিন বিশেষজ্ঞ ডাক্তারের তালিকা (Best Medicine Specialist in Bakalia, Chattogram / Chittagong), ডিগ্রি, চেম্বারের সময় ও ফ্রি অনলাইন সিরিয়াল — আল-আফিয়াহ হসপিটাল।',
    keywords:
      'বাকলিয়া চট্টগ্রাম মেডিসিন ডাক্তার, মেডিসিন বিশেষজ্ঞ চট্টগ্রাম, জ্বর গ্যাস্ট্রিক ডায়াবেটিস ডাক্তার চট্টগ্রাম, Best medicine doctor in Chattogram, Medicine specialist Chittagong, Internal medicine Bakalia, Al-Afiyah Hospital medicine',
    headline: 'চট্টগ্রাম বাকলিয়ায় অভিজ্ঞ মেডিসিন বিশেষজ্ঞ চিকিৎসক (Medicine Specialists)',
    intro:
      'দীর্ঘদিনের জ্বর, গ্যাস্ট্রিক, বুক জ্বালাপোড়া, উচ্চ রক্তচাপ, ডায়াবেটিস, বাত-ব্যথা, শ্বাসকষ্ট ও সকল সাধারণ ও জটিল শারীরিক সমস্যার আধুনিক ও নির্ভরযোগ্য চিকিৎসা সেবা।',
    conditions: [
      'দীর্ঘমেয়াদি জ্বর, ডেঙ্গু ও সংক্রমণ',
      'গ্যাস্ট্রিক, আলসার ও লিভার সমস্যা',
      'উচ্চ রক্তচাপ ও ডায়াবেটিস নিয়ন্ত্রণ',
      'বাত-ব্যথা, দুর্বলতা ও রক্তশূন্যতা',
      'শ্বাসকষ্ট, অ্যাজমা ও বুকের সমস্যা',
      'মাথাব্যথা, মাইগ্রেন ও স্নায়ু সমস্যা',
    ],
    faqs: [
      {
        q: 'আল-আফিয়াহ হসপিটালে মেডিসিন বিশেষজ্ঞ ডাক্তারের সিরিয়াল কীভাবে নেব?',
        a: 'এই পেজ থেকেই আপনার পছন্দের মেডিসিন বিশেষজ্ঞ ডাক্তারের নিচে "সিরিয়াল নিন" বাটনে ক্লিক করে ৩০ সেকেন্ডে ফ্রি অনলাইনে সিরিয়াল নিতে পারবেন অথবা কল করুন ০১৮৮৬-৭৭৬৫১২ নম্বরে।',
      },
      {
        q: 'জ্বর, গ্যাস্ট্রিক বা দুর্বলতার জন্য কোন বিভাগের ডাক্তার দেখানো উচিত?',
        a: 'জ্বর, সর্দি-কাশি, গ্যাস্ট্রিক, বাত-ব্যথা, উচ্চ রক্তচাপ বা শারীরিক দুর্বলতার জন্য আমাদের মেডিসিন বিভাগের অভিজ্ঞ বিশেষজ্ঞ চিকিৎসক দেখানো সবচেয়ে উপযুক্ত।',
      },
      {
        q: 'চট্টগ্রাম বাকলিয়ায় কি একই দিনে মেডিসিন চেম্বার ও রক্ত পরীক্ষা করা যায়?',
        a: 'জি, আল-আফিয়াহ হসপিটালে মেডিসিন ডাক্তার দেখানোর পাশাপাশি একই ছাদের নিচে অটোমেটেড ল্যাবে CBC, ডায়াবেটিস, লিভার, কিডনি ও ইসিজি পরীক্ষা করে একই দিনে রিপোর্ট নিতে পারবেন।',
      },
    ],
  },
  {
    slug: 'gynecology',
    matchKeywords: ['গাইনী', 'গাইনি', 'প্রসূতি', 'স্ত্রী', 'gyne', 'obs'],
    nameBn: 'গাইনী ও প্রসূতি বিভাগ',
    nameEn: 'Gynecology & Obstetrics Specialist',
    seoTitle: 'বাকলিয়া চট্টগ্রাম মহিলা গাইনী ও প্রসূতি বিশেষজ্ঞ | Best Female Gynecologist & Normal Delivery in Chattogram',
    seoDescription:
      'চট্টগ্রাম বাকলিয়ায় সম্পূর্ণ পর্দার সাথে অভিজ্ঞ মহিলা গাইনী ও প্রসূতি বিশেষজ্ঞ (Best Female Gynecologist in Chattogram / Chittagong), নরমাল ও সিজারিয়ান ডেলিভারি, 4D USG এবং ফ্রি অনলাইন সিরিয়াল — আল-আফিয়াহ হসপিটাল।',
    keywords:
      'বাকলিয়া চট্টগ্রাম গাইনি ডাক্তার, চট্টগ্রাম মহিলা গাইনী বিশেষজ্ঞ, পর্দায় নরমাল ডেলিভারি চট্টগ্রাম, প্রেগনেন্সি চেকআপ চট্টগ্রাম, Best female gynecologist in Chattogram, Gynecologist Chittagong, Normal delivery hospital Chattogram, Parda friendly maternity hospital Chittagong, PCOS infertility doctor Chattogram',
    headline: 'চট্টগ্রাম বাকলিয়ায় অভিজ্ঞ মহিলা গাইনী ও প্রসূতি বিশেষজ্ঞ (Female Gynecologists)',
    intro:
      'সম্পূর্ণ পর্দা ও নিরাপদ পরিবেশে গর্ভকালীন নিয়মিত চেকআপ, অভিজ্ঞ মহিলা চিকিৎসক দ্বারা নরমাল ও সিজারিয়ান ডেলিভারি, PCOS, অনিয়মিত মাসিক, বন্ধ্যাত্ব চিকিৎসা ও সকল স্ত্রী-রোগের আধুনিক সেবা।',
    conditions: [
      'গর্ভকালীন নিয়মিত চেকআপ ও মহিলা সনোলজিস্ট দ্বারা 4D USG',
      'সম্পূর্ণ পর্দায় নরমাল ও সিজারিয়ান ডেলিভারি',
      'অনিয়মিত মাসিক, PCOS ও হরমোনজনিত সমস্যা',
      'বন্ধ্যাত্ব ও গর্ভধারণ পরামর্শ',
      'জরায়ু টিউমার, সিস্ট ও ল্যাপারোস্কোপিক গাইনী সার্জারি',
    ],
    faqs: [
      {
        q: 'আল-আফিয়াহ হসপিটালে কি সম্পূর্ণ পর্দার সাথে মহিলা গাইনী ডাক্তার দ্বারা ডেলিভারি করানো হয়?',
        a: 'জি, আমাদের গাইনী ও প্রসূতি বিভাগে অভিজ্ঞ মহিলা গাইনী সার্জন, মহিলা অ্যানেস্থেসিওলজিস্ট ও মহিলা নার্সদের তত্ত্বাবধানে সম্পূর্ণ পর্দার সাথে নিরাপদ নরমাল ও সিজারিয়ান ডেলিভারি করানো হয়।',
      },
      {
        q: 'গর্ভকালীন 4D আল্ট্রাসনোগ্রাফি (USG) কি মহিলা ডাক্তার দ্বারা করা হয়?',
        a: 'জি, আল-আফিয়াহ হসপিটালে মহিলা রোগীদের সর্বোচ্চ স্বাচ্ছন্দ্য ও পর্দার জন্য অভিজ্ঞ মহিলা সনোলজিস্ট দ্বারা 4D আল্ট্রাসনোগ্রাফি ও সকল প্রেগন্যান্সি টেস্ট করা হয়।',
      },
      {
        q: 'চট্টগ্রামে নরমাল ডেলিভারি ও সিজারের খরচ বা প্যাকেজ কীভাবে জানব?',
        a: 'সাশ্রয়ী ডেলিভারি ও সিজারিয়ান প্যাকেজ জানতে সরাসরি রিসিপশন ০১৮৯৮-৭৯২৩০৫ অথবা চেম্বার হটলাইন ০১৮৮৬-৭৭৬৫১২ নম্বরে কল করুন।',
      },
    ],
  },
  {
    slug: 'pediatrics',
    matchKeywords: ['শিশু', 'নবজাতক', 'pediatric', 'child'],
    nameBn: 'শিশু ও নবজাতক বিভাগ',
    nameEn: 'Pediatrics & Child Specialist',
    seoTitle: 'বাকলিয়া চট্টগ্রাম শিশু ও নবজাতক বিশেষজ্ঞ (NICU) | Best Child Specialist in Chattogram — Al-Afiyah',
    seoDescription:
      'চট্টগ্রাম বাকলিয়ায় অভিজ্ঞ নবজাতক, শিশু রোগ বিশেষজ্ঞ (Best Pediatrician & Child Specialist in Chattogram / Chittagong) এবং ২৪/৭ আধুনিক NICU ও ফটোথেরাপি সেবা — আল-আফিয়াহ হসপিটাল।',
    keywords:
      'বাকলিয়া চট্টগ্রাম শিশু ডাক্তার, শিশু বিশেষজ্ঞ চট্টগ্রাম, নবজাতক ডাক্তার ও NICU চট্টগ্রাম, Best child specialist in Chattogram, Pediatrician Chittagong, NICU hospital in Chattogram, Newborn jaundice phototherapy Chittagong',
    headline: 'চট্টগ্রাম বাকলিয়ায় অভিজ্ঞ নবজাতক ও শিশু রোগ বিশেষজ্ঞ (Child Specialists & NICU)',
    intro:
      'নবজাতকের জন্ডিস, কম ওজন ও শ্বাসকষ্টে ২৪/৭ আধুনিক NICU এবং শিশুর জ্বর, সর্দি-কাশি, নিউমোনিয়া, ডায়রিয়া ও পুষ্টি সমস্যায় অভিজ্ঞ শিশু বিশেষজ্ঞের বিশ্বস্ত চিকিৎসা।',
    conditions: [
      'নবজাতকের জন্ডিস, ফটোথেরাপি ও ২৪/৭ আধুনিক NICU',
      'শিশুর জ্বর, সর্দি-কাশি ও নিউমোনিয়া',
      'ডায়রিয়া, বমি ও পেটের সমস্যা',
      'শিশুর খাবারে অরুচি ও পুষ্টিহীনতা',
      'শিশুর অ্যালার্জি, অ্যাজমা ও ত্বকের সমস্যা',
    ],
    faqs: [
      {
        q: 'আল-আফিয়াহ হসপিটালে কি নবজাতকের জন্য ২৪/৭ NICU ও ফটোথেরাপি সুবিধা আছে?',
        a: 'জি, আমাদের হাসপাতালে ২৪/৭ আধুনিক NICU, ইনকিউবেটর, LED ফটোথেরাপি এবং অভিজ্ঞ নবজাতক বিশেষজ্ঞদের সার্বক্ষণিক তত্ত্বাবধান রয়েছে। জরুরি যোগাযোগ: ০১৮৯৮-৭৯২৩০৫।',
      },
      {
        q: 'শিশু বিশেষজ্ঞ ডাক্তার দেখাতে কি আগে থেকে অনলাইন সিরিয়াল নেওয়া যাবে?',
        a: 'জি, আপনি ৩০ সেকেন্ডে ফ্রি অনলাইন সিরিয়াল বুক করতে পারবেন অথবা কল করুন ০১৮৮৬-৭৭৬৫১২ নম্বরে।',
      },
    ],
  },
  {
    slug: 'cardiology',
    matchKeywords: ['হৃদরোগ', 'কার্ডিও', 'হার্ট', 'cardio', 'heart'],
    nameBn: 'হৃদরোগ বিভাগ',
    nameEn: 'Cardiology Specialist',
    seoTitle: 'বাকলিয়া চট্টগ্রাম হৃদরোগ ও হার্ট বিশেষজ্ঞ | Best Cardiologist, ECG & Echo in Chattogram — Al-Afiyah',
    seoDescription:
      'চট্টগ্রাম বাকলিয়ায় অভিজ্ঞ হৃদরোগ ও উচ্চ রক্তচাপ বিশেষজ্ঞ (Best Cardiologist in Chattogram / Chittagong), নির্ভুল ইসিজি (ECG), ইকোকার্ডিওগ্রাফি (Echo) ও অনলাইন সিরিয়াল — আল-আফিয়াহ হসপিটাল।',
    keywords:
      'বাকলিয়া চট্টগ্রাম হৃদরোগ বিশেষজ্ঞ, হার্টের ডাক্তার চট্টগ্রাম, ECG Echo price Chattogram, Best cardiologist in Chattogram, Heart specialist Chittagong, High blood pressure doctor Bakalia',
    headline: 'চট্টগ্রাম বাকলিয়ায় অভিজ্ঞ হৃদরোগ ও উচ্চ রক্তচাপ বিশেষজ্ঞ (Cardiology)',
    intro:
      'বুকে ব্যথা, বুক ধড়ফড় করা, উচ্চ রক্তচাপ, শ্বাসকষ্ট ও সকল হৃদরোগের আধুনিক পরীক্ষা (ECG, Echocardiography, Lipid Profile) ও বিশেষজ্ঞ চিকিৎসকের তত্ত্বাবধানে বিশ্বস্ত চিকিৎসা।',
    conditions: [
      'বুকে ব্যথা ও চাপ অনুভব করা',
      'উচ্চ রক্তচাপ (Hypertension)',
      'বুক ধড়ফড় ও অনিয়মিত হৃদস্পন্দন',
      'হার্টের ব্লক ও ফলো-আপ চিকিৎসা',
      'ইসিজি (ECG) ও ইকোকার্ডিওগ্রাফি (Echo)',
    ],
    faqs: [
      {
        q: 'হাসপাতালে কি ECG ও ইকোকার্ডিওগ্রাফি (Echo) পরীক্ষা করা যায়?',
        a: 'জি, আল-আফিয়াহ হসপিটালে আধুনিক মেশিনে নির্ভুল ১২-লিড ECG, কালার ডপলার ইকোকার্ডিওগ্রাফি (Echo) এবং লিপিড প্রোফাইল পরীক্ষা করা হয়।',
      },
      {
        q: 'হঠাৎ বুকে ব্যথা হলে কি ২৪/৭ জরুরি ইসিজি (ECG) করা যাবে?',
        a: 'জি, আমাদের ২৪/৭ জরুরি বিভাগে যেকোনো সময় তাৎক্ষণিক ECG ও জরুরি প্রাথমিক চিকিৎসা পাওয়া যায়। জরুরি নম্বর: ০১৮৯৮-৭৯২৩০৫।',
      },
    ],
  },
  {
    slug: 'surgery',
    matchKeywords: ['সার্জারী', 'সার্জারি', 'শল্য', 'surgery'],
    nameBn: 'সার্জারী বিভাগ',
    nameEn: 'General & Laparoscopic Surgery',
    seoTitle: 'বাকলিয়া চট্টগ্রাম সার্জারী বিশেষজ্ঞ ও ল্যাপারোস্কোপিক সার্জন | Best General Surgeon in Chattogram',
    seoDescription:
      'চট্টগ্রাম বাকলিয়ায় অভিজ্ঞ জেনারেল, ল্যাপারোস্কোপিক, পিত্তথলির পাথর, অ্যাপেনডিক্স, পাইলস, হার্নিয়া ও ব্রেস্ট সার্জারী বিশেষজ্ঞ (Best Surgeon in Chattogram / Chittagong) — আল-আফিয়াহ হসপিটাল।',
    keywords:
      'বাকলিয়া চট্টগ্রাম সার্জারী ডাক্তার, পাইলস হার্নিয়া ডাক্তার চট্টগ্রাম, ল্যাপারোস্কোপিক সার্জন চট্টগ্রাম, পিত্তথলির পাথর অপারেশন চট্টগ্রাম, Best general surgeon in Chattogram, Laparoscopic surgery Chittagong, Piles hernia appendix operation Chattogram',
    headline: 'চট্টগ্রাম বাকলিয়ায় জেনারেল ও ল্যাপারোস্কোপিক সার্জারী বিশেষজ্ঞ',
    intro:
      'আধুনিক অপারেশন থিয়েটারে (OT) পিত্তথলির পাথর (Gallstone), অ্যাপেনডিসাইটিস, হার্নিয়া, পাইলস, ফিস্টুলা, খৎনা ও ব্রেস্ট টিউমার সার্জারীর অভিজ্ঞ সার্জনদের নিয়মিত চেম্বার।',
    conditions: [
      'পিত্তথলির পাথর ও ল্যাপারোস্কোপিক সার্জারী',
      'পাইলস, ফিস্টুলা ও এনাল ফিশার',
      'হার্নিয়া ও অ্যাপেন্ডিসাইটিস অপারেশন',
      'ব্রেস্ট টিউমার ও ল্যাম্প',
      'শিশুদের খৎনা ও যেকোনো টিউমার অপারেশন',
    ],
    faqs: [
      {
        q: 'পাইলস, ফিস্টুলা বা পিত্তথলির পাথরের জন্য কোন ডাক্তার দেখাবো?',
        a: 'পাইলস, ফিস্টুলা, হার্নিয়া বা পিত্তথলির পাথরের সমস্যার জন্য আমাদের সার্জারী বিভাগের অভিজ্ঞ জেনারেল ও ল্যাপারোস্কোপিক সার্জনদের দেখাতে পারেন।',
      },
      {
        q: 'আল-আফিয়াহ হসপিটালে কি ল্যাপারোস্কোপিক (পেট না কেটে) অপারেশন করা হয়?',
        a: 'জি, আমাদের আধুনিক ও জীবাণুমুক্ত অপারেশন থিয়েটারে (OT) অভিজ্ঞ সার্জনদের মাধ্যমে পিত্তথলির পাথর ও অ্যাপেনডিক্সসহ বিভিন্ন ল্যাপারোস্কোপিক ও জেনারেল অপারেশন সাশ্রয়ী খরচে করা হয়।',
      },
    ],
  },
  {
    slug: 'orthopedics',
    matchKeywords: ['অর্থোপেডিক', 'হাড়', 'বাত', 'ortho'],
    nameBn: 'অর্থোপেডিক বিভাগ',
    nameEn: 'Orthopedics & Bone Specialist',
    seoTitle: 'বাকলিয়া চট্টগ্রাম অর্থোপেডিক ও হাড়জোড়া বিশেষজ্ঞ | Best Orthopedic Doctor in Chattogram — Al-Afiyah',
    seoDescription:
      'চট্টগ্রাম বাকলিয়ায় হাড়-জোড়া, কোমর ব্যথা, হাঁটু ব্যথা, বাত-ব্যথা ও ট্রমা বিশেষজ্ঞ (Best Orthopedic Doctor in Chattogram / Chittagong), ডিজিটাল এক্স-রে ও ফিজিওথেরাপি — আল-আফিয়াহ হসপিটাল।',
    keywords:
      'বাকলিয়া চট্টগ্রাম অর্থোপেডিক ডাক্তার, হাড় ও জোড়া বিশেষজ্ঞ চট্টগ্রাম, কোমর ব্যথা হাঁটু ব্যথা ডাক্তার চট্টগ্রাম, Best orthopedic doctor in Chattogram, Bone & joint specialist Chittagong, Fracture plaster Bakalia',
    headline: 'চট্টগ্রাম বাকলিয়ায় হাড়-জোড়া, বাত-ব্যথা ও অর্থোপেডিক বিশেষজ্ঞ',
    intro:
      'কোমর ব্যথা, ঘাড় ব্যথা, হাঁটু ও জয়েন্টের ব্যথা, হাড় ভাঙা (Fracture) ও আঘাতজনিত সমস্যার আধুনিক ডিজিটাল এক্স-রে, অর্থোপেডিক সার্জারি ও ফিজিওথেরাপি চিকিৎসা।',
    conditions: [
      'কোমর, ঘাড় ও মেরুদণ্ডের ব্যথা (PLID / Back Pain)',
      'হাঁটু ও জয়েন্টের বাত-ব্যথা (Arthritis)',
      'হাড় ভাঙা ও দুর্ঘটনাজনিত আঘাত (Trauma)',
      'ডিজিটাল এক্স-রে, প্লাস্টার ও ফিজিওথেরাপি',
    ],
    faqs: [
      {
        q: 'অর্থোপেডিক ডাক্তার দেখানোর সাথে কি হাসপাতালেই ডিজিটাল এক্স-রে ও ফিজিওথেরাপি করা যাবে?',
        a: 'জি, আল-আফিয়াহ হসপিটালে একই ছাদের নিচে আধুনিক ডিজিটাল এক্স-রে, প্লাস্টার এবং নারী-পুরুষ পৃথক ফিজিওথেরাপি সেবা রয়েছে।',
      },
      {
        q: 'কোমর ব্যথা বা হাড় ভাঙার জরুরি চিকিৎসা কি ২৪ ঘণ্টা পাওয়া যায়?',
        a: 'জি, দুর্ঘটনা বা হাড় ভাঙার প্রাথমিক জরুরি চিকিৎসা ও এক্স-রে আমাদের ২৪/৭ জরুরি বিভাগে পাওয়া যায়। হটলাইন: ০১৮৯৮-৭৯২৩০৫।',
      },
    ],
  },
  {
    slug: 'dermatology',
    matchKeywords: ['চর্ম', 'ত্বক', 'যৌন', 'এলার্জি', 'derma', 'skin'],
    nameBn: 'চর্ম ও যৌন রোগ বিভাগ',
    nameEn: 'Dermatology & Skin Specialist',
    seoTitle: 'বাকলিয়া চট্টগ্রাম চর্ম, এলার্জি ও যৌন রোগ বিশেষজ্ঞ | Best Skin Specialist & Dermatologist in Chattogram',
    seoDescription:
      'চট্টগ্রাম বাকলিয়ায় অভিজ্ঞ চর্ম, এলার্জি, চুল পড়া, ব্রণ, দাদ, একজিমা ও যৌন রোগ বিশেষজ্ঞ (Best Dermatologist / Skin Doctor in Chattogram / Chittagong) — আল-আফিয়াহ হসপিটাল।',
    keywords:
      'বাকলিয়া চট্টগ্রাম চর্মরোগ বিশেষজ্ঞ, চর্ম ও যৌন রোগ ডাক্তার চট্টগ্রাম, এলার্জি চুল পড়া ব্রণ ডাক্তার চট্টগ্রাম, Best dermatologist in Chattogram, Skin specialist Chittagong, Allergy hair fall doctor Bakalia',
    headline: 'চট্টগ্রাম বাকলিয়ায় অভিজ্ঞ চর্ম, এলার্জি ও যৌন রোগ বিশেষজ্ঞ (Dermatology)',
    intro:
      'ত্বকের অ্যালার্জি, চুলকানি, দাদ, একজিমা, ব্রণ, মেছতা, চুল পড়া ও সকল চর্ম ও যৌন রোগের আধুনিক ও গোপনীয় বিশেষজ্ঞ চিকিৎসা।',
    conditions: [
      'চুলকানি, দাদ, একজিমা ও ফাঙ্গাল ইনফেকশন',
      'ব্রণ, মেছতা ও ত্বকের দাগ',
      'চুল পড়া ও খুশকির সমস্যা',
      'অ্যালার্জি, আর্টিকারিয়া ও শ্বেতী রোগ',
      'যৌন রোগের আধুনিক ও গোপনীয় চিকিৎসা',
    ],
    faqs: [
      {
        q: 'ত্বকের অ্যালার্জি, দাদ বা চুল পড়ার জন্য চর্মরোগ বিশেষজ্ঞের সিরিয়াল কীভাবে নেব?',
        a: 'এই পেজ থেকেই পছন্দের চর্ম ও যৌন রোগ বিশেষজ্ঞের নিচে "সিরিয়াল নিন" ক্লিক করে ৩০ সেকেন্ডে ফ্রি অনলাইন সিরিয়াল নিতে পারবেন অথবা কল করুন ০১৮৮৬-৭৭৬৫১২।',
      },
    ],
  },
  {
    slug: 'ent',
    matchKeywords: ['নাক', 'কান', 'গলা', 'ent'],
    nameBn: 'নাক-কান-গলা রোগ বিভাগ',
    nameEn: 'ENT Specialist',
    seoTitle: 'বাকলিয়া চট্টগ্রাম নাক-কান-গলা (ENT) বিশেষজ্ঞ | Best ENT Specialist Doctor in Chattogram',
    seoDescription:
      'চট্টগ্রাম বাকলিয়ায় অভিজ্ঞ নাক-কান-গলা ও হেড-নেক (Best ENT Specialist in Chattogram / Chittagong) — টনসিল, সাইনাস, নাকের পলিপ ও কান পাকা চিকিৎসা ও সার্জারি — আল-আফিয়াহ হসপিটাল।',
    keywords:
      'বাকলিয়া চট্টগ্রাম নাক কান গলা ডাক্তার, ENT বিশেষজ্ঞ চট্টগ্রাম, টনসিল সাইনাস কান পাকা ডাক্তার চট্টগ্রাম, Best ENT specialist in Chattogram, Ear nose throat doctor Chittagong, Tonsil sinus surgery Chattogram',
    headline: 'চট্টগ্রাম বাকলিয়ায় নাক, কান ও গলা (ENT) ও হেড-নেক বিশেষজ্ঞ',
    intro:
      'টনসিল, সাইনোসাইটিস, নাকের পলিপ, কান পাকা, কানে কম শোনা, গলা ব্যথা ও হেড-নেক সমস্যার আধুনিক বিশেষজ্ঞ চিকিৎসা ও নিরাপদ ENT সার্জারি।',
    conditions: [
      'টনসিল ও ঘন ঘন গলা ব্যথা',
      'সাইনাস, নাক বন্ধ ও নাকের পলিপ',
      'কান পাকা, কানে ব্যথা ও কম শোনা',
      'গলার স্বর বসে যাওয়া ও থাইরয়েড ফোলা',
    ],
    faqs: [
      {
        q: 'টনসিল, নাকের পলিপ বা কানের পর্দার অপারেশন কি আল-আফিয়াহ হসপিটালে করা হয়?',
        a: 'জি, আমাদের আধুনিক অপারেশন থিয়েটারে অভিজ্ঞ ENT ও হেড-নেক সার্জনদের মাধ্যমে টনসিল, সাইনাস ও কানের বিভিন্ন অপারেশন করা হয়।',
      },
    ],
  },
  {
    slug: 'dental',
    matchKeywords: ['ডেন্টাল', 'দাঁত', 'dental', 'oral'],
    nameBn: 'ডেন্টাল বিভাগ',
    nameEn: 'Dental & Oral Surgery',
    seoTitle: 'বাকলিয়া চট্টগ্রাম ডেন্টাল ও দাঁতের ডাক্তার | Best Dentist & Dental Care in Chattogram — Al-Afiyah',
    seoDescription:
      'চট্টগ্রাম বাকলিয়ায় অভিজ্ঞ ডেন্টাল সার্জন (Best Dentist in Bakalia, Chattogram / Chittagong) — দাঁতের ব্যথা, রুট ক্যানেল, স্কেলিং, ফিলিং ও ক্যাপের আধুনিক ও ব্যথামুক্ত চিকিৎসা।',
    keywords:
      'বাকলিয়া চট্টগ্রাম ডেন্টাল ডাক্তার, দাঁতের ডাক্তার চট্টগ্রাম, রুট ক্যানেল স্কেলিং বাকলিয়া, Best dentist in Chattogram, Dental clinic Bakalia Chittagong, Root canal scaling price Chattogram',
    headline: 'চট্টগ্রাম বাকলিয়ায় ডেন্টাল ও ওরাল সার্জারী বিশেষজ্ঞ (Dental Care)',
    intro:
      'দাঁতের ব্যথা, মাড়ি থেকে রক্ত পড়া, রুট ক্যানেল, স্কেলিং, ফিলিং, দাঁত বাঁধানো ও আক্কেল দাঁতের আধুনিক ও সম্পূর্ণ জীবাণুমুক্ত ডেন্টাল সেবা।',
    conditions: [
      'দাঁতের ব্যথা ও ক্যাভিটি ফিলিং',
      'ব্যথামুক্ত রুট ক্যানেল ও ডেন্টাল ক্যাপ',
      'স্কেলিং, পলিশিং ও মাড়ির চিকিৎসা',
      'আক্কেল দাঁত ও ওরাল সার্জারী',
    ],
    faqs: [
      {
        q: 'আল-আফিয়াহ হসপিটালে কি স্কেলিং, ফিলিং ও রুট ক্যানেল করা হয়?',
        a: 'জি, আমাদের আধুনিক ডেন্টাল ইউনিটে অভিজ্ঞ ডেন্টাল সার্জনের মাধ্যমে নিরাপদ ও ব্যথামুক্ত স্কেলিং, ফিলিং, রুট ক্যানেল এবং ক্যাপ স্থাপন করা হয়।',
      },
    ],
  },
  {
    slug: 'diabetes-hormone',
    matchKeywords: ['ডায়াবেটিস', 'ডায়াবেটিস', 'থাইরয়েড', 'থাইরয়েড', 'হরমোন', 'endo', 'diabet'],
    nameBn: 'ডায়াবেটিস, থাইরয়েড ও হরমোন রোগ বিভাগ',
    nameEn: 'Diabetes, Thyroid & Endocrinology',
    seoTitle: 'বাকলিয়া চট্টগ্রাম ডায়াবেটিস ও থাইরয়েড বিশেষজ্ঞ | Best Diabetes & Thyroid Doctor in Chattogram',
    seoDescription:
      'চট্টগ্রাম বাকলিয়ায় ডায়াবেটিস, থাইরয়েড ও হরমোন রোগ বিশেষজ্ঞ (Best Endocrinologist, Diabetes & Thyroid Doctor in Chattogram / Chittagong), HbA1c ও TSH ল্যাব পরীক্ষা — আল-আফিয়াহ হসপিটাল।',
    keywords:
      'বাকলিয়া চট্টগ্রাম ডায়াবেটিস ডাক্তার, থাইরয়েড বিশেষজ্ঞ চট্টগ্রাম, হরমোন ডাক্তার চট্টগ্রাম, Best diabetes doctor in Chattogram, Thyroid specialist Chittagong, Endocrinologist Bakalia Chattogram, HbA1c TSH test price Chittagong',
    headline: 'চট্টগ্রাম বাকলিয়ায় ডায়াবেটিস, থাইরয়েড ও হরমোন বিশেষজ্ঞ',
    intro:
      'অনিয়ন্ত্রিত ডায়াবেটিস, গর্ভকালীন ডায়াবেটিস (GDM), হাইপো/হাইপার থাইরয়েড ও হরমোনজনিত সকল জটিলতার আধুনিক CLIA ল্যাব পরীক্ষা ও বিশেষজ্ঞ চিকিৎসা।',
    conditions: [
      'ডায়াবেটিস নিয়ন্ত্রণ ও HbA1c ফলো-আপ',
      'হাইপো ও হাইপার থাইরয়েড (TSH, FT4)',
      'গর্ভকালীন ডায়াবেটিস ও থাইরয়েড',
      'হরমোনজনিত ওজন পরিবর্তন, PCOS ও দুর্বলতা',
    ],
    faqs: [
      {
        q: 'ডায়াবেটিস (HbA1c, FBS) ও থাইরয়েড (TSH, FT4) পরীক্ষা কি হাসপাতালেই করা যায়?',
        a: 'জি, আমাদের আধুনিক অটোমেটেড CLIA ল্যাবে নির্ভুল HbA1c, FBS, OGTT, TSH, FT3 ও FT4 পরীক্ষা করা হয় এবং বাসা থেকে হোম স্যাম্পল কালেকশন সুবিধাও রয়েছে।',
      },
    ],
  },
  {
    slug: 'general-physician',
    matchKeywords: ['জেনারেল', 'ফিজিশিয়ান', 'physician', 'general'],
    nameBn: 'জেনারেল ফিজিশিয়ান',
    nameEn: 'General Physician',
    seoTitle: 'বাকলিয়া চট্টগ্রাম জেনারেল ফিজিশিয়ান ডাক্তার | Best General Physician in Bakalia, Chattogram',
    seoDescription:
      'চট্টগ্রাম বাকলিয়ায় অভিজ্ঞ জেনারেল ফিজিশিয়ান ডাক্তারের চেম্বার (General Physician in Bakalia, Chattogram / Chittagong), সাধারণ জ্বর-গ্যাস্ট্রিক ও পারিবারিক স্বাস্থ্যসেবা — আল-আফিয়াহ হসপিটাল।',
    keywords:
      'বাকলিয়া চট্টগ্রাম জেনারেল ফিজিশিয়ান, প্রাথমিক চিকিৎসা ডাক্তার চট্টগ্রাম, General physician Bakalia Chattogram, Family doctor Chittagong, Fever doctor near me Bakalia',
    headline: 'চট্টগ্রাম বাকলিয়ায় অভিজ্ঞ জেনারেল ফিজিশিয়ান চিকিৎসক',
    intro:
      'দৈনন্দিন জ্বর, সর্দি-কাশি, পেট ব্যথা, গ্যাস্ট্রিক, ব্লাড প্রেশার চেকআপ ও পরিবারের সবার প্রাথমিক স্বাস্থ্যসেবার জন্য অভিজ্ঞ চিকিৎসক।',
    conditions: [
      'জ্বর, সর্দি-কাশি ও ভাইরাসজনিত অসুখ',
      'গ্যাস্ট্রিক, অ্যাসিডিটি ও বদহজম',
      'নিয়মিত স্বাস্থ্য ও প্রেশার চেকআপ',
      'প্রাথমিক চিকিৎসা ও বিশেষজ্ঞ রেফারেল',
    ],
    faqs: [
      {
        q: 'কোন বিভাগের ডাক্তার দেখাবো বুঝতে না পারলে কী করব?',
        a: 'আপনি প্রথমে আমাদের জেনারেল ফিজিশিয়ান বা মেডিসিন বিভাগের ডাক্তার দেখাতে পারেন, অথবা ০১৮৮৬-৭৭৬৫১২ নম্বরে কল করলে আমরা সঠিক বিশেষজ্ঞ নির্বাচনে সাহায্য করব।',
      },
    ],
  },
  {
    slug: 'nutrition',
    matchKeywords: ['খাদ্য', 'পুষ্টি', 'ডায়েট', 'nutrition', 'diet'],
    nameBn: 'খাদ্য ও পুষ্টি বিভাগ',
    nameEn: 'Nutrition & Dietetics',
    seoTitle: 'বাকলিয়া চট্টগ্রাম পুষ্টিবিদ ও ডায়েটিশিয়ান | Best Nutritionist & Dietitian in Chattogram — Al-Afiyah',
    seoDescription:
      'চট্টগ্রাম বাকলিয়ায় অভিজ্ঞ ক্লিনিক্যাল পুষ্টিবিদ ও ডায়েটিশিয়ান (Best Nutritionist & Dietitian in Chattogram / Chittagong) — ওজন নিয়ন্ত্রণ, ডায়াবেটিস, PCOS, গর্ভবতী মা ও শিশুর ডায়েট চার্ট।',
    keywords:
      'বাকলিয়া চট্টগ্রাম পুষ্টিবিদ, ডায়েটিশিয়ান চট্টগ্রাম, ওজন কমানোর ডায়েট চট্টগ্রাম, Best nutritionist in Chattogram, Dietitian Chittagong, Weight loss diet chart Bakalia',
    headline: 'চট্টগ্রাম বাকলিয়ায় অভিজ্ঞ ক্লিনিক্যাল পুষ্টিবিদ ও ডায়েটিশিয়ান',
    intro:
      'স্বাস্থ্যসম্মত ওজন নিয়ন্ত্রণ, ডায়াবেটিস, কিডনি, হৃদরোগ, ফ্যাটি লিভার, গর্ভবতী মা ও বাড়ন্ত শিশুর জন্য বিজ্ঞানসম্মত ব্যক্তিগত ডায়েট চার্ট ও পরামর্শ।',
    conditions: [
      'স্বাস্থ্যসম্মত ওজন কমানো ও বাড়ানো',
      'ডায়াবেটিস, ফ্যাটি লিভার ও হৃদরোগীর ডায়েট প্ল্যান',
      'গর্ভবতী মা ও শিশুর পুষ্টি পরামর্শ',
      'থাইরয়েড ও পিসিওএস (PCOS) ডায়েট',
    ],
    faqs: [
      {
        q: 'ডায়াবেটিস, ফ্যাটি লিভার বা ওজন কমানোর জন্য কি আলাদা ডায়েট চার্ট দেওয়া হয়?',
        a: 'জি, আমাদের ক্লিনিক্যাল পুষ্টিবিদ রোগীর বয়স, ওজন, ল্যাব রিপোর্ট ও খাদ্যাভ্যাস অনুযায়ী ব্যক্তিগত বিজ্ঞানসম্মত বাংলা ডায়েট চার্ট তৈরি করে দেন।',
      },
    ],
  },
];

export function getSlugForDepartment(deptName = '', deptId = '') {
  const haystack = `${deptName || ''} ${deptId || ''}`.toLowerCase();
  for (const item of DEPARTMENT_SEO_CATALOG) {
    if (item.matchKeywords.some((kw) => haystack.includes(kw.toLowerCase()))) {
      return item.slug;
    }
  }
  const fallback = String(deptId || deptName || 'department')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u0980-\u09ff]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return fallback || 'department';
}

export function getSeoMetaForDepartment(deptName = '', slug = '') {
  const cleanSlug = String(slug || '').trim().toLowerCase();
  const bySlug = DEPARTMENT_SEO_CATALOG.find((item) => item.slug === cleanSlug);
  if (bySlug) {
    return {
      ...bySlug,
      nameBn: deptName || bySlug.nameBn,
    };
  }

  const haystack = String(deptName || '').toLowerCase();
  const byName = DEPARTMENT_SEO_CATALOG.find((item) =>
    item.matchKeywords.some((kw) => haystack.includes(kw.toLowerCase()))
  );
  if (byName) {
    return {
      ...byName,
      nameBn: deptName || byName.nameBn,
    };
  }

  const displayName = deptName || 'বিশেষজ্ঞ চিকিৎসক বিভাগ';
  return {
    slug: cleanSlug || getSlugForDepartment(displayName),
    matchKeywords: [],
    nameBn: displayName,
    nameEn: 'Medical Department',
    seoTitle: `বাকলিয়া চট্টগ্রাম ${displayName} বিশেষজ্ঞ ডাক্তার | আল-আফিয়াহ হসপিটাল`,
    seoDescription: `চট্টগ্রাম বাকলিয়ায় আল-আফিয়াহ হসপিটালের ${displayName}-এর অভিজ্ঞ বিশেষজ্ঞ চিকিৎসকদের তালিকা, চেম্বার সময় ও ১ মিনিটে অনলাইন সিরিয়াল বুকিং।`,
    keywords: `বাকলিয়া চট্টগ্রাম ${displayName}, আল-আফিয়াহ হসপিটাল ${displayName}, Chattogram specialist doctor`,
    headline: `চট্টগ্রাম বাকলিয়ায় ${displayName}-এর অভিজ্ঞ বিশেষজ্ঞ চিকিৎসক`,
    intro: `আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টারে ${displayName}-এর অভিজ্ঞ বিশেষজ্ঞ চিকিৎসকদের নিয়মিত চেম্বার ও আধুনিক চিকিৎসা সেবা।`,
    conditions: [],
    faqs: [],
  };
}

export function matchDepartmentBySlug(departments = [], slug = '') {
  const target = String(slug || '').trim().toLowerCase();
  if (!target) return null;
  return (
    departments.find((d) => {
      const s = getSlugForDepartment(d.name, d.id);
      return s === target || String(d.id || '').toLowerCase() === target;
    }) || null
  );
}
