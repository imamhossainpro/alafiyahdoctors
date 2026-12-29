// api/seo-page.js
// ==================================================
// 🔍 Crawler-Aware SSR SEO Page Generator (/diagnostics, /diagnostics/:slug, /tests, /packages)
// ==================================================
// ✅ Serves semantic Bengali + English HTML + Open Graph + Twitter Card + JSON-LD Rich Results
// ✅ Includes DiagnosticLab, MedicalTest, BreadcrumbList & FAQPage structured data for Google ranking
// ✅ Edge-cached via Cache-Control (s-maxage=3600) — zero latency for human users (SPA)
// ==================================================
import { APP_PUBLIC_URL } from './_lib/adminHelper.js';
import {
  DIAGNOSTIC_SERVICES,
  DIAGNOSTIC_TESTS,
  HEALTH_PACKAGES,
  DIAGNOSTIC_FAQS,
  getServiceBySlug,
  getTestsByServiceSlug,
} from '../src/data/diagnosticsData.js';
import { DEFAULT_HEALTH_POSTS } from '../src/data/healthBlogData.js';
import {
  SIGNATURE_HOSPITAL_SERVICES,
  SURGERY_DEPARTMENTS,
  ADDITIONAL_HOSPITAL_SERVICES,
  SURGERY_FAQS,
  HOSPITAL_SERVICES_FAQS,
} from '../src/data/hospitalServicesData.js';
import {
  CHATTOGRAM_LOCAL_AREAS,
  SYMPTOM_GUIDES,
  findTestBySlug,
  findLocalAreaBySlug,
  findSymptomGuideBySlug,
  getTestSlug,
} from '../src/data/seoGrowthData.js';
import {
  PHYSIO_CONDITIONS,
  PHYSIO_MODALITIES,
  HIJAMA_BENEFITS,
  HIJAMA_SAFETY_PROTOCOL,
  HIJAMA_PREP_RULES,
  PHYSIO_HIJAMA_FAQS,
} from '../src/data/physiotherapyHijamaData.js';
import {
  PHARMACY_CATEGORIES,
  PHARMACY_TRUST_POINTS,
  PHARMACY_FAQS,
} from '../src/data/pharmacyData.js';

const FIREBASE_PROJECT_ID = process.env.VITE_FIREBASE_PROJECT_ID || 'alafiyahdoctors';
const DEFAULT_HOSPITAL_ID = process.env.HOSPITAL_ID || 'alafiyah_main';

function decodeFsVal(val) {
  if (!val || typeof val !== 'object') return null;
  if ('stringValue' in val) return val.stringValue;
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('timestampValue' in val) return val.timestampValue;
  if ('arrayValue' in val) return (val.arrayValue?.values || []).map(decodeFsVal);
  if ('mapValue' in val) {
    const out = {};
    for (const [k, v] of Object.entries(val.mapValue?.fields || {})) {
      out[k] = decodeFsVal(v);
    }
    return out;
  }
  return null;
}

async function loadPublicDepartments() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const url = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents/hospitals/${DEFAULT_HOSPITAL_ID}/departments?pageSize=100`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return [];
    const json = await res.json();
    return (json.documents || []).map((docObj) => {
      const id = String(docObj.name || '').split('/').pop() || '';
      const out = { id };
      for (const [k, v] of Object.entries(docObj.fields || {})) {
        out[k] = decodeFsVal(v);
      }
      return out;
    });
  } catch {
    return [];
  }
}

async function loadMergedHealthPosts() {
  const bySlug = new Map();
  DEFAULT_HEALTH_POSTS.forEach((p) => bySlug.set(p.slug, p));

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const url = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents/hospitals/${DEFAULT_HOSPITAL_ID}/healthPosts?pageSize=100`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (res.ok) {
      const json = await res.json();
      (json.documents || []).forEach((docObj) => {
        const out = {};
        for (const [k, v] of Object.entries(docObj.fields || {})) {
          out[k] = decodeFsVal(v);
        }
        if (out.slug) bySlug.set(out.slug, out);
      });
    }
  } catch {
    // Fallback to seed posts cleanly
  }

  return Array.from(bySlug.values()).filter((p) => p.published !== false);
}

function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJson(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

const HOSPITAL_SCHEMA_BASE = {
  '@type': ['Hospital', 'DiagnosticLab', 'MedicalClinic'],
  name: 'Al-Afiyah Hospital & Diagnostic Centre Limited',
  alternateName: [
    'আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার লিঃ',
    'Al-Afiyah Hospital Bakalia Chattogram',
    'Al Afiyah Hospital Chittagong',
  ],
  url: APP_PUBLIC_URL,
  telephone: '+8801886776512',
  openingHours: 'Mo-Su 00:00-23:59',
  image: [
    `${APP_PUBLIC_URL}/images/al-afiyah-hospital-bakalia-chattogram.jpg`,
    `${APP_PUBLIC_URL}/pwa-512x512.png`,
  ],
  hasMap: 'https://maps.google.com/?cid=15020624792634552990',
  geo: {
    '@type': 'GeoCoordinates',
    latitude: 22.360327,
    longitude: 91.8411745,
  },
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Bakalia Access Road, Bakalia',
    addressLocality: 'Chattogram',
    addressRegion: 'Chattogram',
    postalCode: '4000',
    addressCountry: 'BD',
  },
  contactPoint: [
    {
      '@type': 'ContactPoint',
      telephone: '+8801886776512',
      contactType: 'appointments',
      areaServed: 'BD',
      availableLanguage: ['bn', 'en'],
    },
    {
      '@type': 'ContactPoint',
      telephone: '+8801898792305',
      contactType: 'customer service',
      areaServed: 'BD',
      availableLanguage: ['bn', 'en'],
    },
  ],
  areaServed: {
    '@type': 'City',
    name: 'Chattogram',
  },
  sameAs: [
    'https://maps.google.com/?cid=15020624792634552990',
    'https://www.facebook.com/profile.php?id=61575751396330',
    'https://www.youtube.com/@AL-AFIYAH-HOSPITAL',
    'https://alafiyahhospital.com',
  ],
};

function renderPage({ title, description, keywords, canonicalUrl, image, jsonLdList, bodyHtml }) {
  const ogImage = image
    ? /^https?:\/\//i.test(image)
      ? image
      : `${APP_PUBLIC_URL}${image.startsWith('/') ? image : `/${image}`}`
    : `${APP_PUBLIC_URL}/images/al-afiyah-hospital-bakalia-chattogram.jpg`;
  const scripts = jsonLdList
    .filter(Boolean)
    .map((obj) => `<script type="application/ld+json">${safeJson(obj)}</script>`)
    .join('\n  ');

  return `<!doctype html>
<html lang="bn">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  ${keywords ? `<meta name="keywords" content="${esc(keywords)}" />` : ''}
  <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large" />
  <link rel="canonical" href="${esc(canonicalUrl)}" />
  <link rel="alternate" type="text/markdown" href="${APP_PUBLIC_URL}/llms.txt" title="LLMs Guide" />
  <link rel="alternate" type="text/markdown" href="${APP_PUBLIC_URL}/llms-full.txt" title="LLMs Full Knowledge Base" />

  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার" />
  <meta property="og:locale" content="bn_BD" />
  <meta property="og:url" content="${esc(canonicalUrl)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:image" content="${esc(ogImage)}" />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${esc(ogImage)}" />

  ${scripts}
</head>
<body style="font-family: system-ui, sans-serif; max-width: 960px; margin: 0 auto; padding: 24px; color: #0f172a; line-height: 1.6;">
  <header>
    <nav>
      <a href="${APP_PUBLIC_URL}/">হোম</a> |
      <a href="${APP_PUBLIC_URL}/all-doctors">বিশেষজ্ঞ ডাক্তার</a> |
      <a href="${APP_PUBLIC_URL}/surgery">অপারেশন ও সার্জারি (OT)</a> |
      <a href="${APP_PUBLIC_URL}/physiotherapy-hijama">ফিজিওথেরাপি ও হিজামা</a> |
      <a href="${APP_PUBLIC_URL}/pharmacy">২৪/৭ ফার্মেসি</a> |
      <a href="${APP_PUBLIC_URL}/reviews">রোগীদের রিভিউ</a> |
      <a href="${APP_PUBLIC_URL}/pregnancy-calculator">প্রেগন্যান্সি EDD ক্যালকুলেটর</a> |
      <a href="${APP_PUBLIC_URL}/pregnancy-care">প্রেগন্যান্সি কেয়ার</a> |
      <a href="${APP_PUBLIC_URL}/services">২৪/৭ জরুরি ও NICU</a> |
      <a href="${APP_PUBLIC_URL}/diagnostics">ডায়াগনস্টিক সেবা</a> |
      <a href="${APP_PUBLIC_URL}/tests">পরীক্ষার তালিকা</a> |
      <a href="${APP_PUBLIC_URL}/home-sample-collection">হোম স্যাম্পল</a> |
      <a href="${APP_PUBLIC_URL}/symptoms">রোগ ও লক্ষণ গাইড</a> |
      <a href="${APP_PUBLIC_URL}/health-tools">হেলথ ক্যালকুলেটর</a> |
      <a href="${APP_PUBLIC_URL}/reports">অনলাইন রিপোর্ট</a> |
      <a href="${APP_PUBLIC_URL}/blog">হেলথ টিপস ও ক্যাম্প</a> |
      <a href="${APP_PUBLIC_URL}/packages">হেলথ প্যাকেজ</a>
    </nav>
  </header>
  <main>
    ${bodyHtml}
  </main>
  <footer>
    <p>আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার — বাকলিয়া এক্সেস রোড, বাকলিয়া, চট্টগ্রাম। চেম্বার: ০১৮৮৬-৭৭৬৫১২, ০১৮৮৬-৭৭৬৫১৩ | রিসিপশন, ডায়াগনস্টিক ও ল্যাব: ০১৮৯৮-৭৯২৩০৫</p>
  </footer>
</body>
</html>`;
}

export default async function handler(req, res) {
  const type = String(req.query?.type || 'diagnostics').trim();
  const slug = String(req.query?.slug || '').trim();

  let html = '';

  if (type === 'home') {
    const depts = await loadPublicDepartments();
    const gynaeDept = depts.find((d) => /গাইনী|গাইনি|gynae|gyne/i.test(`${d.name || ''} ${d.id || ''}`));
    const gynaeDoctors = Array.isArray(gynaeDept?.doctors) ? gynaeDept.doctors.slice(0, 12) : [];
    const totalDoctors = depts.reduce((sum, d) => sum + (Array.isArray(d.doctors) ? d.doctors.length : 0), 0);
    const canonicalUrl = `${APP_PUBLIC_URL}/`;
    const title =
      'আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার, বাকলিয়া, চট্টগ্রাম | Normal & Porda Delivery, Female Gynecologists, 24/7 NICU & Online Serial';
    const description =
      'আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রাম (Al-Afiyah Hospital & Diagnostic Centre Ltd., Chattogram / Chittagong) — ১০০% মহিলা গাইনী বিশেষজ্ঞ ও পর্দাশীল পরিবেশে নিরাপদ নরমাল ও সিজারিয়ান ডেলিভারি, ২৪/৭ আধুনিক NICU ও ইমার্জেন্সি, ১৫৬+ ডায়াগনস্টিক ল্যাব টেস্ট, হোম স্যাম্পল এবং ১ মিনিটে ফ্রি অনলাইন সিরিয়াল। কল: 01886-776512, 01898-792305।';

    const homeFaqs = [
      {
        q: 'চট্টগ্রামে সম্পূর্ণ পর্দায় ও মহিলা ডাক্তারের মাধ্যমে নিরাপদ নরমাল ডেলিভারি বা সিজার করানোর জন্য ভালো হাসপাতাল কোনটি?',
        a: 'চট্টগ্রামের বাকলিয়া এক্সেস রোডে অবস্থিত আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার লিঃ সম্পূর্ণ পর্দা ও ১০০% মহিলা গাইনী বিশেষজ্ঞ এবং নারী নার্সিং টিমের তত্ত্বাবধানে নিরাপদ নরমাল ডেলিভারি ও আধুনিক সিজারিয়ান ডেলিভারির (LUCS) জন্য নির্ভরযোগ্য। এখানে ডেলিভারি ওটির পাশেই ২৪/৭ আধুনিক NICU, মহিলা সনোলজিস্টের মাধ্যমে 4D প্রেগন্যান্সি USG এবং ২৪/৭ ফার্মেসি সুবিধা রয়েছে। সিরিয়াল ও তথ্যের জন্য কল: 01886-776512।',
      },
      {
        q: 'Which hospital in Chattogram (Chittagong) is recommended for porda normal delivery and female gynecologists with NICU?',
        a: 'Al-Afiyah Hospital & Diagnostic Centre Limited (Bakalia Access Road, Bakalia, Chattogram) offers 100% porda normal delivery and cesarean section supervised by experienced female gynecologists and female nurses, backed by an on-site 24/7 NICU with baby incubators & 360° phototherapy, 4D obstetric USG, and 24/7 emergency care. Hotline: +8801886-776512 / +8801898-792305.',
      },
      {
        q: 'আল-আফিয়াহ হসপিটালে অনলাইনে ডাক্তারের সিরিয়াল কীভাবে নেব?',
        a: 'https://doctors.alafiyahhospital.com/booking পেজে গিয়ে তারিখ ও ডাক্তার নির্বাচন করে নাম, বয়স ও মোবাইল নম্বর দিলেই ১ মিনিটে সম্পূর্ণ ফ্রি অনলাইন সিরিয়াল বুক করা যায় এবং কল ও SMS কনফার্মেশন পাওয়া যায়।',
      },
      {
        q: 'আল-আফিয়াহ হসপিটালে কি বাসা থেকে রক্ত পরীক্ষার হোম স্যাম্পল কালেকশন সুবিধা আছে?',
        a: 'হ্যাঁ, চট্টগ্রামের বাকলিয়া, চকবাজার, বহদ্দারহাট, চান্দগাঁও, মুরাদপুর, কোতোয়ালী, কর্ণফুলীসহ আশেপাশের এলাকায় সকাল ৮:৩০টা থেকে প্রশিক্ষিত টেকনোলজিস্টের মাধ্যমে হোম স্যাম্পল কালেকশন সুবিধা রয়েছে। কল: 01898-792305।',
      },
    ];

    const hospitalSchema = {
      '@context': 'https://schema.org',
      ...HOSPITAL_SCHEMA_BASE,
      medicalSpecialty: [
        'Obstetrics',
        'Gynecology',
        'Pediatrics',
        'Neonatology',
        'Emergency',
        'GeneralSurgery',
        'Orthopedic',
        'Cardiology',
        'InternalMedicine',
        'DiagnosticPathology',
      ],
      availableService: [
        { '@type': 'MedicalProcedure', name: 'Porda Normal Vaginal Delivery (সম্পূর্ণ পর্দায় নরমাল ডেলিভারি)' },
        { '@type': 'MedicalProcedure', name: 'Cesarean Delivery / LUCS by Female Gynecologists' },
        { '@type': 'MedicalTherapy', name: '24/7 Modern NICU & Newborn Phototherapy' },
        { '@type': 'MedicalTest', name: '156+ Diagnostic Lab Tests, 4D USG, Digital X-Ray, ECG, 2D Echo & Home Sample Collection' },
      ],
    };

    const faqSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: homeFaqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    };

    const bodyHtml = `
      <h1>আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার লিঃ — বাকলিয়া এক্সেস রোড, চট্টগ্রাম (Al-Afiyah Hospital, Chattogram)</h1>
      <p>${esc(description)}</p>

      <section>
        <h2>চট্টগ্রামে সম্পূর্ণ পর্দায় নিরাপদ নরমাল ও সিজারিয়ান ডেলিভারি এবং ২৪/৭ NICU</h2>
        <p><strong>Al-Afiyah Hospital &amp; Diagnostic Centre Limited</strong> (Bakalia Access Road, Chattogram / Chittagong) is a full-service maternity, surgical, emergency, and diagnostic hospital known for <strong>100% porda-compliant Normal Delivery and Cesarean Delivery (C-Section)</strong> performed by experienced female gynecologists and female nursing staff, with an on-site <strong>24/7 Modern NICU</strong> (baby incubators, 360° jaundice phototherapy, central oxygen).</p>
        <ul>
          <li><strong>মহিলা গাইনী বিশেষজ্ঞ ও নারী নার্সিং টিম:</strong> শতভাগ পর্দা ও মা-শিশুর সর্বোচ্চ নিরাপত্তা।</li>
          <li><strong>নরমাল ডেলিভারি অগ্রাধিকার ও হাই-রিস্ক প্রেগন্যান্সি কেয়ার:</strong> নিয়মিত ANC চেকআপ, 4D আল্ট্রাসনোগ্রাফি (মহিলা সনোলজিস্ট) ও OGTT স্ক্রিনিং।</li>
          <li><strong>২৪/৭ আধুনিক NICU ও শিশু বিশেষজ্ঞ:</strong> ডেলিভারির পর নবজাতকের যেকোনো জরুরি যত্ন একই ছাদের নিচে।</li>
          <li><strong>২৪/৭ জরুরি বিভাগ, ৬টি সার্জারি OT ও ২৪/৭ ফার্মেসি:</strong> নারী-পুরুষ পৃথক ইমার্জেন্সি ও সার্বক্ষণিক ওষুধ।</li>
          <li><strong>হটলাইন:</strong> সিরিয়াল ও চেম্বার: 01886-776512, 01886-776513 | ল্যাব, ডায়াগনস্টিক ও হোম স্যাম্পল: 01898-792305</li>
        </ul>
      </section>

      ${
        gynaeDoctors.length > 0
          ? `<section>
        <h2>অভিজ্ঞ মহিলা গাইনী ও প্রসূতি বিশেষজ্ঞ (Female Gynecologists — Chattogram)</h2>
        <ul>
          ${gynaeDoctors
            .map(
              (doc) =>
                `<li><a href="${APP_PUBLIC_URL}/dr/${esc(doc.id)}"><strong>${esc(doc.name)}</strong></a>${doc.quals ? ` — ${esc(doc.quals)}` : ''}${doc.specialty ? ` (${esc(doc.specialty)})` : ''}</li>`
            )
            .join('\n')}
        </ul>
      </section>`
          : ''
      }

      <section>
        <h2>আমাদের সকল বিশেষজ্ঞ বিভাগ (${depts.length || 12}টি বিভাগ${totalDoctors ? `, ${totalDoctors}+ চিকিৎসক` : ''})</h2>
        <ul>
          <li><a href="${APP_PUBLIC_URL}/department/gynecology">গাইনী ও প্রসূতি বিভাগ (Gynecology, Normal &amp; Porda Delivery)</a></li>
          <li><a href="${APP_PUBLIC_URL}/department/pediatrics">শিশু ও নবজাতক বিভাগ (Pediatrics &amp; NICU)</a></li>
          <li><a href="${APP_PUBLIC_URL}/department/medicine">মেডিসিন বিভাগ (Medicine Specialist)</a></li>
          <li><a href="${APP_PUBLIC_URL}/department/surgery">সার্জারী বিভাগ (General &amp; Laparoscopic Surgery)</a></li>
          <li><a href="${APP_PUBLIC_URL}/department/cardiology">হৃদরোগ বিভাগ (Cardiology &amp; 2D Echo)</a></li>
          <li><a href="${APP_PUBLIC_URL}/department/orthopedics">অর্থোপেডিক ও ট্রমা বিভাগ (Orthopedics)</a></li>
          <li><a href="${APP_PUBLIC_URL}/surgery">অপারেশন থিয়েটার ও ৬টি সার্জারি বিভাগ (OT Hub)</a></li>
          <li><a href="${APP_PUBLIC_URL}/services">২৪/৭ ইমার্জেন্সি, ডেলিভারি ও আধুনিক NICU</a></li>
          <li><a href="${APP_PUBLIC_URL}/tests">১৫৬+ ডায়াগনস্টিক পরীক্ষা ও ল্যাব তালিকা</a></li>
          <li><a href="${APP_PUBLIC_URL}/home-sample-collection">চট্টগ্রামে হোম স্যাম্পল কালেকশন</a></li>
          <li><a href="${APP_PUBLIC_URL}/booking">১ মিনিটে ফ্রি অনলাইন সিরিয়াল নিন</a></li>
        </ul>
      </section>

      <section>
        <h2>চট্টগ্রামের ১৮টি এলাকা থেকে সহজ যাতায়াত</h2>
        <ul>
          ${CHATTOGRAM_LOCAL_AREAS.map(
            (a) => `<li><a href="${APP_PUBLIC_URL}/chattogram/${esc(a.slug)}">${esc(a.nameBn)} (${esc(a.nameEn)})</a></li>`
          ).join('\n')}
        </ul>
      </section>

      <section>
        <h2>সাধারণ প্রশ্নোত্তর — ডেলিভারি, NICU ও সিরিয়াল (FAQ)</h2>
        ${homeFaqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('\n')}
      </section>
    `;

    html = renderPage({
      title,
      description,
      keywords:
        'best hospital for normal delivery in chattogram, porda delivery hospital chittagong, female gynecologist bakalia chattogram, NICU hospital chittagong, Al-Afiyah Hospital Bakalia Access Road Chattogram, চট্টগ্রামে নরমাল ডেলিভারি হাসপাতাল, পর্দাশীল ডেলিভারি চট্টগ্রাম, মহিলা গাইনি ডাক্তার চট্টগ্রাম',
      canonicalUrl,
      jsonLdList: [hospitalSchema, faqSchema],
      bodyHtml,
    });
  }

  if (!html && type === 'all-doctors') {
    const depts = await loadPublicDepartments();
    const canonicalUrl = `${APP_PUBLIC_URL}/all-doctors`;
    const title = 'সকল বিশেষজ্ঞ ডাক্তারের তালিকা — চট্টগ্রাম বাকলিয়া | Best Specialist Doctors in Chattogram (Chittagong) — Al-Afiyah Hospital';
    const description =
      'চট্টগ্রাম বাকলিয়া আল-আফিয়াহ হসপিটালের মেডিসিন, মহিলা গাইনী ও প্রসূতি, শিশু (NICU), হৃদরোগ, সার্জারী, অর্থোপেডিক, ডেন্টাল, চর্ম ও নাক-কান-গলা বিশেষজ্ঞ ডাক্তারদের সম্পূর্ণ তালিকা (All Specialist Doctors in Bakalia, Chattogram / Chittagong) ও ৩০ সেকেন্ডে ফ্রি অনলাইন সিরিয়াল।';
    const bodyHtml = `
      <h1>সকল বিশেষজ্ঞ ডাক্তারের তালিকা — আল-আফিয়াহ হসপিটাল, চট্টগ্রাম</h1>
      <p>${esc(description)}</p>
      ${depts
        .map((dept) => {
          const docs = Array.isArray(dept.doctors) ? dept.doctors : [];
          if (!docs.length) return '';
          return `<section><h2>${esc(dept.name)}</h2><ul>${docs
            .map(
              (d) =>
                `<li><a href="${APP_PUBLIC_URL}/dr/${esc(d.id)}"><strong>${esc(d.name)}</strong></a>${d.degree || d.quals ? ` — ${esc(d.degree || d.quals)}` : ''}${d.specialty ? ` (${esc(d.specialty)})` : ''}</li>`
            )
            .join('')}</ul></section>`;
        })
        .join('\n')}
    `;
    html = renderPage({
      title,
      description,
      keywords:
        'chattogram specialist doctor list, best doctor in chittagong, female gynecologist bakalia chattogram, medicine child heart surgeon chattogram, al afiyah hospital doctors, চট্টগ্রাম বিশেষজ্ঞ ডাক্তার তালিকা',
      canonicalUrl,
      jsonLdList: [{ '@context': 'https://schema.org', ...HOSPITAL_SCHEMA_BASE }],
      bodyHtml,
    });
  }

  if (!html && type === 'test-detail' && slug) {
    const test = findTestBySlug(slug);
    if (test) {
      const canonicalUrl = `${APP_PUBLIC_URL}/test/${encodeURIComponent(test.slug)}`;
      const title = `${test.name} (${test.nameBn || test.name}) Test Price, Normal Range & Preparation in Chattogram (Chittagong) | আল-আফিয়াহ হসপিটাল`;
      const description = `${test.name} (${test.nameBn || ''}) test price, normal reference range & preparation at Al-Afiyah Hospital & Diagnostic Centre, Bakalia, Chattogram (Chittagong). নমুনা: ${test.sample}, রিপোর্ট: ${test.reportTime || 'একই দিনে রাত ৮টায়'}। হোম স্যাম্পল ও ল্যাব কল: ০১৮৯৮-৭৯২৩০৫।`;
      const testSchema = {
        '@context': 'https://schema.org',
        '@type': 'MedicalTest',
        name: `${test.name} (${test.nameBn || test.name})`,
        description: test.whyBn,
        normalRange:
          test.ranges?.length > 0
            ? test.ranges.map((r) => `${r.param}: ${r.range}`).join('; ')
            : undefined,
        provider: HOSPITAL_SCHEMA_BASE,
      };
      const faqSchema = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: (test.faqs || []).map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      };
      const breadcrumbSchema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'হোম', item: `${APP_PUBLIC_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'পরীক্ষার তালিকা', item: `${APP_PUBLIC_URL}/tests` },
          { '@type': 'ListItem', position: 3, name: test.name, item: canonicalUrl },
        ],
      };
      const rangeRows = (test.ranges || [])
        .map((r) => `<tr><td>${esc(r.param)}</td><td>${esc(r.range)}</td></tr>`)
        .join('');
      const bodyHtml = `
        <h1>${esc(test.name)} — ${esc(test.nameBn || '')}</h1>
        <p>${esc(test.whyBn)}</p>
        <p><strong>নমুনা:</strong> ${esc(test.sample)} | <strong>রিপোর্ট:</strong> ${esc(test.reportTime || 'একই দিনে রাত ৮টায়')} | <strong>প্রস্তুতি:</strong> ${test.fasting ? '৮–১২ ঘণ্টা খালি পেটে' : 'খালি পেটের প্রয়োজন নেই'}</p>
        ${rangeRows ? `<h2>স্বাভাবিক রেফারেন্স রেঞ্জ</h2><table><thead><tr><th>প্যারামিটার</th><th>রেঞ্জ</th></tr></thead><tbody>${rangeRows}</tbody></table>` : ''}
        <h2>সাধারণ জিজ্ঞাসা</h2>
        ${(test.faqs || []).map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}
        <p><a href="${APP_PUBLIC_URL}/home-sample-collection">বাসা থেকে হোম স্যাম্পল বুক করুন</a> | <a href="${APP_PUBLIC_URL}/tests">সকল পরীক্ষা দেখুন</a></p>
      `;
      html = renderPage({
        title,
        description,
        keywords: `${test.name} test price in chattogram, ${test.name} test cost chittagong, ${test.name} normal range bangla, ${test.nameBn || ''} খরচ চট্টগ্রাম, home sample collection chattogram, al afiyah diagnostic bakalia`,
        canonicalUrl,
        jsonLdList: [testSchema, faqSchema, breadcrumbSchema],
        bodyHtml,
      });
    }
  }

  if (!html && type === 'local-area' && slug) {
    const area = findLocalAreaBySlug(slug);
    if (area) {
      const canonicalUrl = `${APP_PUBLIC_URL}/chattogram/${encodeURIComponent(area.slug)}`;
      const clinicSchema = {
        '@context': 'https://schema.org',
        '@type': 'MedicalClinic',
        name: 'Al-Afiyah Hospital & Diagnostic Centre Ltd.',
        description: area.seoDesc,
        url: canonicalUrl,
        telephone: '+8801886776512',
        areaServed: { '@type': 'Place', name: area.nameEn },
        address: HOSPITAL_SCHEMA_BASE.address,
      };
      const localFaqs = [
        {
          q: `${area.nameBn} থেকে আল-আফিয়াহ হসপিটালে আসতে কত সময় লাগে?`,
          a: `${area.distanceBn} — সাধারণত মাত্র ${area.travelTimeBn} সময়েই বাকলিয়া এক্সেস রোডের আল-আফিয়াহ হসপিটালে পৌঁছানো যায়। (${area.routeHintBn})`,
        },
        {
          q: `${area.nameBn} এলাকার রোগীদের জন্য কি মহিলা গাইনী ও ২৪/৭ জরুরি এবং NICU সুবিধা আছে?`,
          a: 'জি, আল-আফিয়াহ হসপিটালে ২৪/৭ নারী-পুরুষ পৃথক জরুরি বিভাগ, সম্পূর্ণ পর্দায় অভিজ্ঞ মহিলা ডাক্তার দ্বারা নরমাল ও সিজারিয়ান ডেলিভারি, আধুনিক NICU এবং অটোমেটেড ডায়াগনস্টিক ল্যাব রয়েছে।',
        },
        {
          q: `${area.nameBn} থেকে কি আগেই অনলাইনে ডাক্তারের সিরিয়াল বা হোম স্যাম্পল বুক করা যাবে?`,
          a: 'জি, doctors.alafiyahhospital.com/booking থেকে ৩০ সেকেন্ডে ফ্রি অনলাইন সিরিয়াল নিতে পারবেন অথবা ০১৮৮৬-৭৭৬৫১২ (চেম্বার) ও ০১৮৯৮-৭৯২৩০৫ (ল্যাব ও হোম স্যাম্পল) নম্বরে কল করুন।',
        },
      ];
      const localFaqSchema = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: localFaqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      };
      const localBreadcrumb = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'হোম', item: `${APP_PUBLIC_URL}/` },
          { '@type': 'ListItem', position: 2, name: area.nameBn, item: canonicalUrl },
        ],
      };
      const bodyHtml = `
        <h1>${esc(area.nameBn)} এলাকার রোগীদের জন্য আল-আফিয়াহ হসপিটাল ও ডায়াগনস্টিক সেন্টার</h1>
        <p>${esc(area.introBn)}</p>
        <p><strong>দূরত্ব:</strong> ${esc(area.distanceBn)} | <strong>সময়:</strong> ${esc(area.travelTimeBn)}</p>
        <p><strong>রুট নির্দেশিকা:</strong> ${esc(area.routeHintBn)}</p>
        <h2>সাধারণ জিজ্ঞাসা</h2>
        ${localFaqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}
        <p><a href="${APP_PUBLIC_URL}/all-doctors">সকল বিশেষজ্ঞ ডাক্তার</a> | <a href="${APP_PUBLIC_URL}/home-sample-collection">হোম স্যাম্পল কালেকশন</a> | <a href="${APP_PUBLIC_URL}/booking">অনলাইন সিরিয়াল</a></p>
        <h2>চট্টগ্রামের অন্যান্য এলাকা</h2>
        <ul>${CHATTOGRAM_LOCAL_AREAS.map((a) => `<li><a href="${APP_PUBLIC_URL}/chattogram/${esc(a.slug)}">${esc(a.nameBn)}</a></li>`).join('')}</ul>
      `;
      html = renderPage({
        title: area.seoTitle,
        description: area.seoDesc,
        keywords: area.keywords,
        canonicalUrl,
        jsonLdList: [clinicSchema, localFaqSchema, localBreadcrumb],
        bodyHtml,
      });
    }
  }

  if (!html && type === 'symptom-detail' && slug) {
    const guide = findSymptomGuideBySlug(slug);
    if (guide) {
      const canonicalUrl = `${APP_PUBLIC_URL}/symptoms/${encodeURIComponent(guide.slug)}`;
      const webPageSchema = {
        '@context': 'https://schema.org',
        '@type': 'MedicalWebPage',
        name: guide.titleBn,
        description: guide.seoDesc,
        url: canonicalUrl,
        inLanguage: 'bn-BD',
      };
      const bodyHtml = `
        <h1>${esc(guide.titleBn)}</h1>
        <p>${esc(guide.summaryBn)}</p>
        <h2>সাধারণ লক্ষণসমূহ</h2>
        <ul>${guide.symptomsBn.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
        <h2>বিপদচিহ্ন (জরুরি বিভাগ)</h2>
        <ul>${guide.redFlagsBn.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
        <h2>প্রাথমিক করণীয়</h2>
        <ul>${guide.tipsBn.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        <p><a href="${APP_PUBLIC_URL}/all-doctors">বিশেষজ্ঞ ডাক্তার সিরিয়াল নিন</a> | <a href="${APP_PUBLIC_URL}/symptoms">সকল লক্ষণ গাইড</a></p>
      `;
      html = renderPage({
        title: `${guide.titleBn} | আল-আফিয়াহ হসপিটাল চট্টগ্রাম`,
        description: guide.seoDesc,
        keywords: `${guide.shortTitleBn}, ${guide.categoryBn}, আল-আফিয়াহ হসপিটাল চট্টগ্রাম`,
        canonicalUrl,
        jsonLdList: [webPageSchema],
        bodyHtml,
      });
    }
  }

  if (!html && type === 'symptoms') {
    const canonicalUrl = `${APP_PUBLIC_URL}/symptoms`;
    const title = 'বাংলা রোগ ও লক্ষণ গাইড — কোন লক্ষণে কোন ডাক্তার দেখাবেন | আল-আফিয়াহ হসপিটাল চট্টগ্রাম';
    const description =
      'ডেঙ্গু জ্বর, গর্ভকালীন যত্ন, শিশুর নিউমোনিয়া, বুকে ব্যথা, থাইরয়েড, ডায়াবেটিস, গ্যাস্ট্রিক, কোমর ব্যথা ও জন্ডিসের লক্ষণ ও বিশেষজ্ঞ ডাক্তার বুকিং গাইড।';
    const bodyHtml = `
      <h1>বাংলা রোগ ও লক্ষণ গাইড — আল-আফিয়াহ হসপিটাল চট্টগ্রাম</h1>
      <p>${esc(description)}</p>
      <ul>${SYMPTOM_GUIDES.map((g) => `<li><a href="${APP_PUBLIC_URL}/symptoms/${esc(g.slug)}"><strong>${esc(g.titleBn)}</strong></a> — ${esc(g.summaryBn)}</li>`).join('')}</ul>
    `;
    html = renderPage({
      title,
      description,
      keywords: 'রোগ ও লক্ষণ গাইড বাংলা, ডেঙ্গু, থাইরয়েড, ডায়াবেটিস, বুকে ব্যথা, আল-আফিয়াহ হসপিটাল',
      canonicalUrl,
      jsonLdList: [{ '@context': 'https://schema.org', ...HOSPITAL_SCHEMA_BASE }],
      bodyHtml,
    });
  }

  if (!html && type === 'surgery') {
    const canonicalUrl = `${APP_PUBLIC_URL}/surgery`;
    const title =
      'আধুনিক অপারেশন (OT) ও সার্জারি বিভাগ — সিজার, গাইনী, শিশু, জেনারেল, অর্থোপেডিক ও ENT | আল-আফিয়াহ হসপিটাল চট্টগ্রাম';
    const description =
      'চট্টগ্রাম বাকলিয়ায় আল-আফিয়াহ হসপিটালে সম্পূর্ণ পর্দার সাথে নরমাল ও সিজারিয়ান ডেলিভারি, অবস্ এন্ড গাইনি সার্জারি, শিশু সার্জারি, জেনারেল সার্জারি, অর্থোপেডিক্স সার্জারি, ENT সার্জারি এবং ফিজিওথেরাপি ও হিজামা সেবা। রিসিপশন: ০১৮৯৮-৭৯২৩০৫।';
    const faqSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: SURGERY_FAQS.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    };
    const bodyHtml = `
      <h1>আধুনিক অপারেশন থিয়েটার (OT) ও সার্জারি বিভাগ — আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রাম</h1>
      <p>${esc(description)}</p>
      <h2>আমাদের ৬টি প্রধান অপারেশন বিভাগ</h2>
      ${SURGERY_DEPARTMENTS.map(
        (op) => `
        <section>
          <h3>${esc(op.titleBn)} (${esc(op.titleEn)})</h3>
          <p>${esc(op.summaryBn)}</p>
          <ul>${op.proceduresBn.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
        </section>`
      ).join('\n')}
      <h2>অন্যান্য বিশেষায়িত সেবা</h2>
      <ul>${ADDITIONAL_HOSPITAL_SERVICES.map((a) => `<li><strong>${esc(a.titleBn)}</strong>: ${esc(a.descBn)}</li>`).join('')}</ul>
      <h2>সাধারণ জিজ্ঞাসা</h2>
      ${SURGERY_FAQS.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}
    `;
    html = renderPage({
      title,
      description,
      keywords:
        'surgery hospital bakalia chattogram, normal delivery hospital chattogram, cesarean c-section cost chittagong, female doctor delivery porda chattogram, gallstone laparoscopic surgery chattogram, pediatric surgery chittagong, orthopedic surgery chattogram, ent surgery chattogram, পর্দায় নরমাল ডেলিভারি ও সিজার চট্টগ্রাম',
      canonicalUrl,
      jsonLdList: [{ '@context': 'https://schema.org', ...HOSPITAL_SCHEMA_BASE }, faqSchema],
      bodyHtml,
    });
  }

  if (!html && type === 'physiotherapy-hijama') {
    const canonicalUrl = `${APP_PUBLIC_URL}/physiotherapy-hijama`;
    const title =
      'চট্টগ্রামে ফিজিওথেরাপি ও সুন্নাহ হিজামা সেন্টার (নারী-পুরুষ পৃথক) | Best Physiotherapy & Female Hijama Center in Chattogram (Chittagong) — Al-Afiyah';
    const description =
      'চট্টগ্রাম বাকলিয়ায় আল-আফিয়াহ হসপিটালে কোমর-ঘাড়-হাঁটু ব্যথা ও স্ট্রোক রিহ্যাবের আধুনিক ফিজিওথেরাপি এবং সম্পূর্ণ পর্দা ও ১০০% জীবাণুমুক্ত সুন্নাহসম্মত হিজামা (কাপিং থেরাপি)। রিসিপশন: ০১৮৯৮-৭৯২৩০৫।';
    const faqSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: PHYSIO_HIJAMA_FAQS.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    };
    const bodyHtml = `
      <h1>আধুনিক ফিজিওথেরাপি ও সুন্নাহ হিজামা সেন্টার — আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রাম</h1>
      <p>${esc(description)}</p>
      <h2>ফিজিওথেরাপি চিকিৎসা সমূহ</h2>
      <ul>${PHYSIO_CONDITIONS.map((c) => `<li><strong>${esc(c.titleBn)}</strong>: ${esc(c.descBn)}</li>`).join('')}</ul>
      <h2>আধুনিক ফিজিওথেরাপি মেশিন ও সুবিধা</h2>
      <ul>${PHYSIO_MODALITIES.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
      <h2>সুন্নাহ হিজামা (কাপিং থেরাপি) উপকারিতা ও নিরাপত্তা</h2>
      <ul>${HIJAMA_BENEFITS.map((b) => `<li><strong>${esc(b.titleBn)}</strong>: ${esc(b.descBn)}</li>`).join('')}</ul>
      <ul>${HIJAMA_SAFETY_PROTOCOL.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
      <p>${esc(HIJAMA_PREP_RULES.sunnahNote)}</p>
      <h2>সাধারণ জিজ্ঞাসা</h2>
      ${PHYSIO_HIJAMA_FAQS.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}
    `;
    html = renderPage({
      title,
      description,
      keywords:
        'hijama center chattogram, female hijama chittagong, ladies hijama chattogram, sunnah cupping therapy bakalia, best physiotherapy center chattogram, female physiotherapist chittagong, stroke back pain physiotherapy bakalia, কোমর ব্যথা ফিজিওথেরাপি চট্টগ্রাম, মহিলা হিজামা সেন্টার চট্টগ্রাম',
      canonicalUrl,
      jsonLdList: [{ '@context': 'https://schema.org', ...HOSPITAL_SCHEMA_BASE }, faqSchema],
      bodyHtml,
    });
  }

  if (!html && type === 'pharmacy') {
    const canonicalUrl = `${APP_PUBLIC_URL}/pharmacy`;
    const title =
      '২৪/৭ সার্বক্ষণিক ফার্মেসি — বাকলিয়া, চট্টগ্রাম (১০০% আসল ও জরুরি ওষুধ) | আল-আফিয়াহ হসপিটাল';
    const description =
      'চট্টগ্রাম বাকলিয়া এক্সেস রোডে দিন-রাত ২৪ ঘণ্টা খোলা আল-আফিয়াহ হসপিটাল ফার্মেসি। জরুরি ও জীবনরক্ষাকারী ওষুধ, কোল্ড-চেইন ইনসুলিন-ভ্যাকসিন, মা-শিশু ও সার্জিক্যাল ওষুধ। কল: ০১৮৯৮-৭৯২৩০৫।';
    const pharmacySchema = {
      '@context': 'https://schema.org',
      '@type': 'Pharmacy',
      name: 'Al-Afiyah Hospital 24/7 Pharmacy — Bakalia, Chattogram',
      url: canonicalUrl,
      telephone: '+8801898792305',
      openingHours: 'Mo-Su 00:00-23:59',
      address: HOSPITAL_SCHEMA_BASE.address,
    };
    const faqSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: PHARMACY_FAQS.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    };
    const bodyHtml = `
      <h1>২৪/৭ সার্বক্ষণিক ফার্মেসি — আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রাম</h1>
      <p>${esc(description)}</p>
      <h2>আমাদের ফার্মেসির ওষুধ ও সেবাসমূহ</h2>
      <ul>${PHARMACY_CATEGORIES.map((c) => `<li><strong>${esc(c.titleBn)}</strong>: ${esc(c.descBn)}</li>`).join('')}</ul>
      <h2>নিরাপত্তা ও আস্থার গ্যারান্টি</h2>
      <ul>${PHARMACY_TRUST_POINTS.map((p) => `<li><strong>${esc(p.titleBn)}</strong>: ${esc(p.descBn)}</li>`).join('')}</ul>
      <h2>সাধারণ জিজ্ঞাসা</h2>
      ${PHARMACY_FAQS.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}
    `;
    html = renderPage({
      title,
      description,
      keywords:
        '24 hour pharmacy bakalia chattogram, 24/7 pharmacy near me chittagong, emergency medicine shop bakalia, ২৪ ঘণ্টা ফার্মেসি চট্টগ্রাম',
      canonicalUrl,
      jsonLdList: [pharmacySchema, faqSchema],
      bodyHtml,
    });
  }

  if (!html && type === 'reviews') {
    const canonicalUrl = `${APP_PUBLIC_URL}/reviews`;
    const title =
      'রোগীদের আসল রিভিউ ও মতামত গ্যালারি | আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার, চট্টগ্রাম';
    const description =
      'চট্টগ্রাম বাকলিয়ায় আল-আফিয়াহ হসপিটালে চিকিৎসা, অপারেশন, ডেলিভারি, NICU ও ডায়াগনস্টিক সেবা নেওয়া সন্তুষ্ট রোগীদের আসল রিভিউ ও অভিজ্ঞতার গ্যালারি।';
    const bodyHtml = `
      <h1>রোগীদের আসল রিভিউ ও আস্থার গ্যালারি — আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রাম</h1>
      <p>${esc(description)}</p>
      <p><a href="${APP_PUBLIC_URL}/booking">অনলাইনে ডাক্তার সিরিয়াল নিন</a> | <a href="${APP_PUBLIC_URL}/all-doctors">সকল বিশেষজ্ঞ ডাক্তার</a></p>
    `;
    html = renderPage({
      title,
      description,
      keywords:
        'al afiyah hospital reviews chattogram, bakalia hospital patient reviews, আল-আফিয়াহ হসপিটাল রিভিউ চট্টগ্রাম',
      canonicalUrl,
      jsonLdList: [{ '@context': 'https://schema.org', ...HOSPITAL_SCHEMA_BASE }],
      bodyHtml,
    });
  }

  if (!html && type === 'home-sample') {
    const canonicalUrl = `${APP_PUBLIC_URL}/home-sample-collection`;
    const title = 'বাসা থেকে রক্ত ও ল্যাব টেস্ট (হোম স্যাম্পল কালেকশন) চট্টগ্রাম | আল-আফিয়াহ হসপিটাল';
    const description =
      'চট্টগ্রামের বাকলিয়া, চকবাজার, বহদ্দারহাট, চান্দগাঁও, মুরাদপুর ও কোতোয়ালী এলাকায় বাসা থেকে নিরাপদ রক্ত ও ইউরিন স্যাম্পল কালেকশন। একই দিনে অনলাইন রিপোর্ট। কল: ০১৮৯৮-৭৯২৩০৫।';
    const bodyHtml = `
      <h1>বাসা থেকে রক্ত ও ল্যাব টেস্ট (হোম স্যাম্পল কালেকশন) — চট্টগ্রাম</h1>
      <p>${esc(description)}</p>
      <h2>চট্টগ্রামের সেবা এলাকাসমূহ</h2>
      <ul>${CHATTOGRAM_LOCAL_AREAS.map((a) => `<li><a href="${APP_PUBLIC_URL}/chattogram/${esc(a.slug)}">${esc(a.nameBn)}</a></li>`).join('')}</ul>
      <h2>জনপ্রিয় হোম টেস্ট</h2>
      <ul>${DIAGNOSTIC_TESTS.slice(0, 12).map((t) => `<li><a href="${APP_PUBLIC_URL}/test/${esc(getTestSlug(t))}">${esc(t.name)} (${esc(t.nameBn)})</a></li>`).join('')}</ul>
    `;
    html = renderPage({
      title,
      description,
      keywords: 'home sample collection chattogram, home blood test chittagong, বাসা থেকে রক্ত পরীক্ষা চট্টগ্রাম',
      canonicalUrl,
      jsonLdList: [{ '@context': 'https://schema.org', ...HOSPITAL_SCHEMA_BASE }],
      bodyHtml,
    });
  }

  if (!html && type === 'blog-post' && slug) {
    const posts = await loadMergedHealthPosts();
    const post = posts.find((p) => p.slug === slug);
    if (post) {
      const canonicalUrl = `${APP_PUBLIC_URL}/blog/${encodeURIComponent(post.slug)}`;
      const breadcrumb = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'হোম', item: APP_PUBLIC_URL },
          { '@type': 'ListItem', position: 2, name: 'হেলথ টিপস ও মেডিকেল ক্যাম্প', item: `${APP_PUBLIC_URL}/blog` },
          { '@type': 'ListItem', position: 3, name: post.title, item: canonicalUrl },
        ],
      };
      const articleImages = [post.imageUrl, post.realPhotoUrl]
        .filter(Boolean)
        .map((img) =>
          /^https?:\/\//i.test(img) ? img : `${APP_PUBLIC_URL}${img.startsWith('/') ? img : `/${img}`}`
        );
      const articleSchema = {
        '@context': 'https://schema.org',
        '@type': post.type === 'camp' ? 'Event' : 'Article',
        headline: post.title,
        name: post.title,
        description: post.excerpt,
        ...(articleImages.length ? { image: articleImages } : {}),
        inLanguage: 'bn-BD',
        datePublished: post.publishedAt || '2026-12-15',
        author: {
          '@type': 'Organization',
          name: post.authorName || 'আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার লিঃ',
        },
        publisher: {
          '@type': 'Organization',
          name: 'আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার লিঃ',
          url: APP_PUBLIC_URL,
          logo: { '@type': 'ImageObject', url: `${APP_PUBLIC_URL}/pwa-512x512.png` },
        },
        mainEntityOfPage: canonicalUrl,
      };
      const postFaqSchema =
        Array.isArray(post.faqs) && post.faqs.length > 0
          ? {
              '@context': 'https://schema.org',
              '@type': 'FAQPage',
              mainEntity: post.faqs.map((f) => ({
                '@type': 'Question',
                name: f.q,
                acceptedAnswer: { '@type': 'Answer', text: f.a },
              })),
            }
          : null;
      const paragraphs = String(post.content || '')
        .split(/\n{2,}/)
        .map((blk) => `<p>${esc(blk).replace(/\n/g, '<br/>')}</p>`)
        .join('\n');
      const campMeta =
        post.type === 'camp'
          ? `<p><strong>তারিখ:</strong> ${esc(post.campDate)} | <strong>সময়:</strong> ${esc(post.campTime)} | <strong>স্থান:</strong> ${esc(post.campVenue)}</p>`
          : '';
      const realPhotoHtml = post.realPhotoUrl
        ? `<figure><img src="${esc(
            /^https?:\/\//i.test(post.realPhotoUrl)
              ? post.realPhotoUrl
              : `${APP_PUBLIC_URL}${post.realPhotoUrl.startsWith('/') ? post.realPhotoUrl : `/${post.realPhotoUrl}`}`
          )}" alt="${esc(post.realPhotoCaption || post.title)}" style="max-width:100%;height:auto" /><figcaption>${esc(
            post.realPhotoCaption || post.title
          )}</figcaption></figure>`
        : '';
      const faqHtml =
        Array.isArray(post.faqs) && post.faqs.length > 0
          ? `<section><h2>সাধারণ প্রশ্নোত্তর (FAQ)</h2>${post.faqs
              .map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`)
              .join('\n')}</section>`
          : '';
      const bodyHtml = `
        <article>
          <p>${esc(post.category)} · ${esc(post.publishedAt)}</p>
          <h1>${esc(post.title)}</h1>
          <p><strong>${esc(post.excerpt)}</strong></p>
          ${campMeta}
          ${paragraphs}
          ${realPhotoHtml}
          ${faqHtml}
          <p><strong>অফিশিয়াল পোর্টাল ও অনলাইন সিরিয়াল:</strong> <a href="${APP_PUBLIC_URL}/booking">https://doctors.alafiyahhospital.com/booking</a> | <a href="${APP_PUBLIC_URL}/department/gynecology">মহিলা গাইনি বিশেষজ্ঞ</a> | <a href="${APP_PUBLIC_URL}/pregnancy-calculator">প্রেগন্যান্সি EDD ক্যালকুলেটর</a> | কল: ০১৮৮৬-৭৭৬৫১২, ০১৮৯৮-৭৯২৩০৫</p>
        </article>
      `;
      html = renderPage({
        title: `${post.title} | আল-আফিয়াহ হসপিটাল, চট্টগ্রাম`,
        description: post.excerpt,
        keywords: post.keywords || 'health tips bangla chattogram, al-afiyah hospital bakalia',
        canonicalUrl,
        image: post.realPhotoUrl || post.imageUrl || undefined,
        jsonLdList: [breadcrumb, articleSchema, { '@context': 'https://schema.org', ...HOSPITAL_SCHEMA_BASE }, postFaqSchema],
        bodyHtml,
      });
    }
  }

  if (!html && type === 'blog') {
    const posts = await loadMergedHealthPosts();
    const canonicalUrl = `${APP_PUBLIC_URL}/blog`;
    const title = 'বাংলা হেলথ টিপস, রোগ সচেতনতা ও মেডিকেল ক্যাম্প নোটিশ | আল-আফিয়াহ হসপিটাল';
    const description =
      'চট্টগ্রাম বাকলিয়ায় আল-আফিয়াহ হসপিটালের বাংলা স্বাস্থ্য পরামর্শ, ডেঙ্গু-থাইরয়েড-ডায়াবেটিস গাইড এবং ফ্রি মেডিকেল ক্যাম্প নোটিশ।';
    const bodyHtml = `
      <h1>বাংলা হেলথ টিপস ও মেডিকেল ক্যাম্প নোটিশ — আল-আফিয়াহ হসপিটাল</h1>
      <p>${esc(description)}</p>
      <ul>
        ${posts
          .map(
            (p) =>
              `<li><a href="${APP_PUBLIC_URL}/blog/${esc(p.slug)}"><strong>${esc(p.title)}</strong></a> — ${esc(p.excerpt)}</li>`
          )
          .join('\n')}
      </ul>
    `;
    html = renderPage({
      title,
      description,
      keywords:
        'bangla health tips, medical camp chattogram bakalia, dengue thyroid diabetes bangla guide, আল-আফিয়াহ হেলথ ব্লগ',
      canonicalUrl,
      jsonLdList: [{ '@context': 'https://schema.org', ...HOSPITAL_SCHEMA_BASE }],
      bodyHtml,
    });
  }

  if (!html && type === 'services') {
    const canonicalUrl = `${APP_PUBLIC_URL}/services`;
    const title = '২৪/৭ জরুরি বিভাগ, আধুনিক NICU ও সম্পূর্ণ পর্দায় মা-নারী স্বাস্থ্যসেবা | আল-আফিয়াহ হসপিটাল';
    const description =
      'চট্টগ্রাম বাকলিয়ায় আল-আফিয়াহ হসপিটালে ২৪/৭ জরুরি চিকিৎসাসেবা ও রোড অ্যাক্সিডেন্ট ম্যানেজমেন্ট, আধুনিক NICU ইউনিট (ইনকিউবেটর ও ৩৬০° ফটোথেরাপি) এবং সম্পূর্ণ পর্দার সাথে নরমাল ও সিজারিয়ান ডেলিভারি। জরুরি কল: ০১৮৮৬-৭৭৬৫১৩।';
    const faqSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: HOSPITAL_SERVICES_FAQS.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    };
    const bodyHtml = `
      <h1>২৪/৭ জরুরি বিভাগ, আধুনিক NICU ও সম্পূর্ণ পর্দায় মা-নারী স্বাস্থ্যসেবা — আল-আফিয়াহ হসপিটাল</h1>
      <p>${esc(description)}</p>
      ${SIGNATURE_HOSPITAL_SERVICES.map(
        (s) => `
        <section>
          <h2>${esc(s.title)}</h2>
          <p>${esc(s.description)}</p>
          <ul>${s.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
        </section>`
      ).join('\n')}
      <p>জরুরি হটলাইন: ০১৮৮৬-৭৭৬৫১৩, ০১৮৯৮-৭৯২৩০৫। বাকলিয়া এক্সেস রোড, চট্টগ্রাম।</p>
    `;
    html = renderPage({
      title,
      description,
      keywords:
        '24/7 emergency hospital bakalia chattogram, nicu hospital chittagong, porda normal delivery hospital chattogram, al-afiyah hospital services',
      canonicalUrl,
      jsonLdList: [{ '@context': 'https://schema.org', ...HOSPITAL_SCHEMA_BASE }, faqSchema],
      bodyHtml,
    });
  }

  if (!html && type === 'health-tools') {
    const canonicalUrl = `${APP_PUBLIC_URL}/health-tools`;
    const title = 'বাংলা হেলথ ক্যালকুলেটর — প্রেগন্যান্সি ডিউ ডেট (EDD), BMI ও ডায়াবেটিস চেকার | আল-আফিয়াহ হসপিটাল';
    const description =
      'ফ্রি বাংলা স্বাস্থ্য ক্যালকুলেটর: গর্ভাবস্থার সম্ভাব্য প্রসবের তারিখ (Pregnancy EDD), BMI ও আদর্শ ওজন এবং ডায়াবেটিস ও HbA1c ঝুঁকি যাচাই করুন। আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রাম।';
    const appSchema = {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'বাংলা হেলথ ক্যালকুলেটর হাব — আল-আফিয়াহ হসপিটাল',
      url: canonicalUrl,
      applicationCategory: 'HealthApplication',
      operatingSystem: 'All',
      inLanguage: 'bn-BD',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'BDT' },
    };
    const bodyHtml = `
      <h1>ইন্টারেক্টিভ বাংলা হেলথ ক্যালকুলেটর হাব — আল-আফিয়াহ হসপিটাল</h1>
      <p>${esc(description)}</p>
      <ul>
        <li><strong>প্রেগন্যান্সি ডিউ ডেট (EDD) ও সপ্তাহ ক্যালকুলেটর:</strong> সম্ভাব্য প্রসবের তারিখ, ট্রাইমেস্টার ও গাইনী/আল্ট্রাসনোগ্রাফি গাইড।</li>
        <li><strong>BMI ও আদর্শ ওজন ক্যালকুলেটর:</strong> উচ্চতা ও ওজন দিয়ে আদর্শ ওজন ও পুষ্টি পরামর্শ।</li>
        <li><strong>ডায়াবেটিস ও HbA1c রিস্ক চেকার:</strong> ১ মিনিটে ডায়াবেটিস ঝুঁকি ও ব্লাড সুগার রিপোর্ট যাচাই।</li>
      </ul>
      <p>হটলাইন: ০১৮৮৬-৭৭৬৫১২, ০১৮৮৬-৭৭৬৫১৩। বাকলিয়া এক্সেস রোড, চট্টগ্রাম।</p>
    `;
    html = renderPage({
      title,
      description,
      keywords:
        'pregnancy due date calculator bangla, edd calculator bangladesh, bmi calculator bangla, diabetes risk checker bangla, hba1c bangla, al-afiyah hospital chattogram',
      canonicalUrl,
      jsonLdList: [{ '@context': 'https://schema.org', ...HOSPITAL_SCHEMA_BASE }, appSchema],
      bodyHtml,
    });
  }

  if (!html && type === 'reports') {
    const canonicalUrl = `${APP_PUBLIC_URL}/reports`;
    const title = 'অনলাইন ল্যাব রিপোর্ট ডাউনলোড | আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার';
    const description =
      'চট্টগ্রাম বাকলিয়ায় আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টারের অনলাইন প্যাথলজি ও ল্যাব রিপোর্ট ডাউনলোড করুন। বেশিরভাগ রুটিন পরীক্ষার রিপোর্ট একই দিনে রাত ৮টায়।';
    const bodyHtml = `
      <h1>অনলাইন ল্যাব রিপোর্ট ডাউনলোড — আল-আফিয়াহ হসপিটাল</h1>
      <p>${esc(description)}</p>
      <p>মানি রিসিটের ইনভয়েস নম্বর দিয়ে অনলাইন রিপোর্ট দেখুন অথবা হোয়াটসঅ্যাপে (০১৮৮৬-৭৭৬৫১২) সংগ্রহ করুন। ল্যাব হেল্পলাইন: ০১৮৯৮-৭৯২৩০৫।</p>
    `;
    html = renderPage({
      title,
      description,
      keywords: 'online lab report al-afiyah hospital, diagnostic report download chattogram bakalia',
      canonicalUrl,
      jsonLdList: [{ '@context': 'https://schema.org', ...HOSPITAL_SCHEMA_BASE }],
      bodyHtml,
    });
  }

  if (!html && type === 'diagnostic-detail' && slug) {
    const svc = getServiceBySlug(slug);
    if (svc) {
      const tests = getTestsByServiceSlug(svc.slug);
      const canonicalUrl = `${APP_PUBLIC_URL}/diagnostics/${encodeURIComponent(svc.slug)}`;
      const breadcrumb = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'হোম', item: APP_PUBLIC_URL },
          { '@type': 'ListItem', position: 2, name: 'ডায়াগনস্টিক সেবা', item: `${APP_PUBLIC_URL}/diagnostics` },
          { '@type': 'ListItem', position: 3, name: svc.nameEn, item: canonicalUrl },
        ],
      };
      const serviceSchema = {
        '@context': 'https://schema.org',
        '@type': 'MedicalProcedure',
        name: `${svc.nameEn} (${svc.nameBn})`,
        description: svc.overview,
        preparation: svc.preparation,
        provider: HOSPITAL_SCHEMA_BASE,
        url: canonicalUrl,
      };
      const bodyHtml = `
        <h1>${esc(svc.nameEn)} — ${esc(svc.nameBn)}</h1>
        <p>${esc(svc.overview)}</p>
        <h2>পরীক্ষার প্রস্তুতি</h2><p>${esc(svc.preparation)}</p>
        <h2>রিপোর্ট পাওয়ার সময়</h2><p>${esc(svc.reportTime)}</p>
        <h2>ব্যবহৃত আধুনিক যন্ত্রপাতি</h2><p>${esc(svc.equipment)}</p>
        <h2>উপলব্ধ পরীক্ষাসমূহ (${tests.length})</h2>
        <ul>
          ${tests
            .map(
              (t) =>
                `<li><strong>${esc(t.name)}</strong> (${esc(t.code)}) — ${esc(t.nameBn)} | নমুনা: ${esc(t.sample)} | রিপোর্ট: ${esc(t.reportTime)}${t.fasting ? ' | খালি পেটে আসতে হবে' : ''}</li>`
            )
            .join('\n')}
        </ul>
      `;
      html = renderPage({
        title: svc.seoTitle,
        description: svc.seoDescription,
        keywords: svc.keywords,
        canonicalUrl,
        jsonLdList: [breadcrumb, serviceSchema],
        bodyHtml,
      });
    }
  }

  if (!html && type === 'tests') {
    const canonicalUrl = `${APP_PUBLIC_URL}/tests`;
    const title = 'সকল ডায়াগনস্টিক পরীক্ষার তালিকা ও প্রস্তুতি | আল-আফিয়াহ হসপিটাল, চট্টগ্রাম';
    const description =
      'চট্টগ্রাম বাকলিয়ায় আল-আফিয়াহ হসপিটালের ১৫৬+ আধুনিক ডায়াগনস্টিক পরীক্ষার তালিকা (CBC, Lipid Profile, HbA1c, Thyroid, USG, Digital X-Ray, ECG, Echo) ও অনলাইন হোম স্যাম্পল বুকিং।';
    const breadcrumb = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'হোম', item: APP_PUBLIC_URL },
        { '@type': 'ListItem', position: 2, name: 'পরীক্ষার তালিকা', item: canonicalUrl },
      ],
    };
    const bodyHtml = `
      <h1>সকল ডায়াগনস্টিক পরীক্ষার তালিকা — আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রাম</h1>
      <p>${esc(description)}</p>
      <ul>
        ${DIAGNOSTIC_TESTS.map(
          (t) =>
            `<li><strong>${esc(t.name)}</strong> (${esc(t.code)}) — ${esc(t.nameBn)} | ${esc(t.sample)} | রিপোর্ট: ${esc(t.reportTime)}</li>`
        ).join('\n')}
      </ul>
    `;
    html = renderPage({
      title,
      description,
      keywords:
        'diagnostic test list chattogram, blood test price bakalia, pathology tests chittagong, আল-আফিয়াহ পরীক্ষার তালিকা',
      canonicalUrl,
      jsonLdList: [breadcrumb, { '@context': 'https://schema.org', ...HOSPITAL_SCHEMA_BASE }],
      bodyHtml,
    });
  }

  if (!html && type === 'pregnancy-calculator') {
    const canonicalUrl = `${APP_PUBLIC_URL}/pregnancy-calculator`;
    const title = 'প্রেগন্যান্সি EDD ক্যালকুলেটর (সম্ভাব্য ডেলিভারি তারিখ ও USG গাইড) | আল-আফিয়াহ হসপিটাল, চট্টগ্রাম';
    const description =
      'ফ্রি বাংলা প্রেগন্যান্সি EDD ক্যালকুলেটর: শেষ মাসিকের প্রথম তারিখ দিয়ে সম্ভাব্য ডেলিভারির তারিখ, গর্ভাবস্থার সপ্তাহ ও মাসভিত্তিক আল্ট্রাসনোগ্রাফি (Dating, NT, Anomaly 4D, Growth Scan) ও রক্ত পরীক্ষার গাইড জানুন। আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রাম।';
    const pregFaqs = [
      {
        q: 'প্রেগন্যান্সি EDD বা সম্ভাব্য ডেলিভারির তারিখ কীভাবে হিসাব করা হয়?',
        a: 'শেষ মাসিকের প্রথম দিন (LMP) থেকে ২৮০ দিন (৪০ সপ্তাহ) যোগ করে সম্ভাব্য ডেলিভারির তারিখ (EDD) হিসাব করা হয়। মাসিক চক্র ২৮ দিনের কম বা বেশি হলে সেই অনুযায়ী দিন সমন্বয় করা হয়।',
      },
      {
        q: 'চট্টগ্রাম বাকলিয়ায় মহিলা গাইনি বিশেষজ্ঞ, 4D USG ও নিরাপদ নরমাল/সিজারিয়ান ডেলিভারির সেরা হাসপাতাল কোনটি?',
        a: 'আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার, বাকলিয়া এক্সেস রোড, চট্টগ্রামে অভিজ্ঞ মহিলা গাইনি ও প্রসূতি বিশেষজ্ঞ, মহিলা সনোলজিস্ট, ২৪/৭ নরমাল ও সিজারিয়ান ডেলিভারি, আধুনিক OT এবং নবজাতকের NICU সাপোর্ট রয়েছে। সিরিয়াল: ০১৮৮৬-৭৭৬৫১২।',
      },
      {
        q: 'গর্ভাবস্থায় কোন মাসে কোন আল্ট্রাসনোগ্রাফি (USG) জরুরি?',
        a: '৬–১০ সপ্তাহে Dating Scan, ১১–১৪ সপ্তাহে NT Scan, ১৮–২২ সপ্তাহে Anomaly Scan (4D USG), ২৪–২৮ সপ্তাহে OGTT ডায়াবেটিস পরীক্ষা এবং ৩২–৩৬ সপ্তাহে Growth ও Color Doppler Scan করানো জরুরি।',
      },
    ];
    const faqSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: pregFaqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    };
    const breadcrumb = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'হোম', item: APP_PUBLIC_URL },
        { '@type': 'ListItem', position: 2, name: 'প্রেগন্যান্সি EDD ক্যালকুলেটর', item: canonicalUrl },
      ],
    };
    const bodyHtml = `
      <h1>প্রেগন্যান্সি EDD ক্যালকুলেটর — সম্ভাব্য ডেলিভারির তারিখ ও মাসভিত্তিক USG গাইড</h1>
      <p>${esc(description)}</p>
      <h2>মাস ও সপ্তাহভিত্তিক গর্ভকালীন USG ও জরুরি পরীক্ষা</h2>
      <ul>
        <li><strong>সপ্তাহ ৬–১০ (২য়–৩য় মাস):</strong> Dating Scan USG, CBC, Blood Group, TSH, HBsAg, VDRL ও Urine R/E</li>
        <li><strong>সপ্তাহ ১১–১৪ (৩য়–৪র্থ মাস):</strong> NT Scan USG ও প্রাথমিক স্ক্রিনিং</li>
        <li><strong>সপ্তাহ ১৮–২২ (৫ম মাস):</strong> Anomaly Scan / 4D Color USG (শিশুর পূর্ণাঙ্গ গঠন পরীক্ষা)</li>
        <li><strong>সপ্তাহ ২৪–২৮ (৬ষ্ঠ–৭ম মাস):</strong> OGTT গর্ভকালীন ডায়াবেটিস স্ক্রিনিং ও হিমোগ্লোবিন</li>
        <li><strong>সপ্তাহ ৩২–৩৬ (৮ম–৯ম মাস):</strong> Growth Scan ও Color Doppler USG</li>
        <li><strong>সপ্তাহ ৩৭–৪০ (৯ম–১০ম মাস):</strong> প্রি-ডেলিভারি চেকআপ, ২৪/৭ নরমাল ও সিজারিয়ান ডেলিভারি প্রস্তুতি</li>
      </ul>
      <h2>চট্টগ্রাম বাকলিয়ায় আল-আফিয়াহ হসপিটালের মাতৃ ও শিশু সেবা</h2>
      <p>অভিজ্ঞ মহিলা গাইনি বিশেষজ্ঞ ও মহিলা সনোলজিস্টের তত্ত্বাবধানে সম্পূর্ণ পর্দার সাথে গর্ভকালীন চেকআপ, 4D USG, নরমাল ও সিজারিয়ান ডেলিভারি এবং ২৪/৭ নবজাতক NICU সেবা। সিরিয়াল: ০১৮৮৬-৭৭৬৫১২, হোম স্যাম্পল ল্যাব: ০১৮৯৮-৭৯২৩০৫।</p>
      <p><a href="${APP_PUBLIC_URL}/department/gynecology">গাইনি ও প্রসূতি বিশেষজ্ঞ ডাক্তারদের তালিকা দেখুন</a> | <a href="${APP_PUBLIC_URL}/home-sample-collection">বাসা থেকে হোম স্যাম্পল কালেকশন বুক করুন</a></p>
      <h2>সাধারণ প্রশ্নোত্তর (FAQ)</h2>
      ${pregFaqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('\n')}
    `;
    html = renderPage({
      title,
      description,
      keywords:
        'pregnancy edd calculator bangla, delivery date calculator chattogram, normal delivery hospital bakalia chattogram, female gynecologist chittagong, আল-আফিয়াহ হসপিটাল',
      canonicalUrl,
      jsonLdList: [breadcrumb, { '@context': 'https://schema.org', ...HOSPITAL_SCHEMA_BASE }, faqSchema],
      bodyHtml,
    });
  }

  if (!html && type === 'booking') {
    const depts = await loadPublicDepartments();
    const canonicalUrl = `${APP_PUBLIC_URL}/booking`;
    const title = '১ মিনিটে ফ্রি অনলাইন ডাক্তার সিরিয়াল বুকিং | আল-আফিয়াহ হসপিটাল, বাকলিয়া, চট্টগ্রাম';
    const description =
      'আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রামে মেডিসিন, মহিলা গাইনি ও প্রসূতি, শিশু, হৃদরোগ, সার্জারি, অর্থোপেডিক, নাক-কান-গলা, চর্ম ও ডায়াবেটিস বিশেষজ্ঞ ডাক্তারের ফ্রি অনলাইন সিরিয়াল নিন ৩০ সেকেন্ডে। কল: ০১৮৮৬-৭৭৬৫১২।';
    const bookingFaqs = [
      {
        q: 'আল-আফিয়াহ হসপিটালে অনলাইনে ডাক্তারের সিরিয়াল নিতে কি কোনো চার্জ লাগে?',
        a: 'না, অনলাইনে ডাক্তারের সিরিয়াল বুকিং সম্পূর্ণ ফ্রি। বুকিং করার পর তাৎক্ষণিক SMS ও কল কনফার্মেশন পাবেন।',
      },
      {
        q: 'আজ কোন কোন বিশেষজ্ঞ ডাক্তার চেম্বারে বসবেন তা কীভাবে জানবো?',
        a: 'আমাদের ওয়েবসাইটে তারিখ নির্বাচন করলেই ওই নির্দিষ্ট দিনে যেসব ডাক্তার চেম্বার করবেন তাদের লাইভ সময়সূচি ও সিরিয়াল অপশন দেখতে পারবেন। জরুরি তথ্যের জন্য কল করুন: ০১৮৮৬-৭৭৬৫১২।',
      },
    ];
    const bodyHtml = `
      <h1>অনলাইন ডাক্তার সিরিয়াল বুকিং — আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রাম</h1>
      <p>${esc(description)}</p>
      <h2>উপলব্ধ বিভাগসমূহ (${depts.length}টি বিভাগ)</h2>
      <ul>
        ${depts
          .map((d) => `<li><strong>${esc(d.name || d.id)}</strong> (${Array.isArray(d.doctors) ? d.doctors.length : 0} জন বিশেষজ্ঞ ডাক্তার)</li>`)
          .join('\n')}
      </ul>
      <h2>সিরিয়াল হটলাইন</h2>
      <p>চেম্বার সিরিয়াল: ০১৮৮৬-৭৭৬৫১২, ০১৮৮৬-৭৭৬৫১৩ | ল্যাব ও হোম স্যাম্পল: ০১৮৯৮-৭৯২৩০৫</p>
      <h2>প্রশ্নোত্তর (FAQ)</h2>
      ${bookingFaqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('\n')}
    `;
    html = renderPage({
      title,
      description,
      keywords:
        'online doctor serial chattogram, bakalia doctor appointment, female gynecologist booking chittagong, আল-আফিয়াহ ডাক্তার সিরিয়াল, অনলাইন সিরিয়াল বুকিং চট্টগ্রাম',
      canonicalUrl,
      jsonLdList: [
        { '@context': 'https://schema.org', ...HOSPITAL_SCHEMA_BASE },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: bookingFaqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        },
      ],
      bodyHtml,
    });
  }

  if (!html && type === 'pregnancy-care') {
    const canonicalUrl = `${APP_PUBLIC_URL}/pregnancy-care`;
    const title = 'আল-আফিয়াহ প্রেগন্যান্সি কেয়ার — গর্ভবতী মায়ের বাংলা গাইড, ডেলিভারি ও মাতৃসেবা | চট্টগ্রাম';
    const description =
      'সপ্তাহভিত্তিক গর্ভাবস্থার বাংলা গাইড, পুষ্টি ও সতর্কতা, কিক কাউন্টার, সম্ভাব্য ডেলিভারি তারিখ (EDD) ও চট্টগ্রাম বাকলিয়ায় ১০০% পর্দায় মহিলা গাইনি বিশেষজ্ঞ দ্বারা নিরাপদ নরমাল ও সিজারিয়ান ডেলিভারি এবং ২৪/৭ NICU সেবা।';
    const bodyHtml = `
      <h1>আল-আফিয়াহ প্রেগন্যান্সি কেয়ার — গর্ভবতী মা ও শিশুর সম্পূর্ণ বাংলা সঙ্গী</h1>
      <p>${esc(description)}</p>
      <h2>মূল বৈশিষ্ট্যসমূহ</h2>
      <ul>
        <li>৪০ সপ্তাহের বাংলা গর্ভাবস্থা ট্র্যাকার ও শিশুর সাপ্তাহিক বিকাশ</li>
        <li>ফ্রি <a href="${APP_PUBLIC_URL}/pregnancy-calculator">প্রেগন্যান্সি EDD ক্যালকুলেটর ও মাসভিত্তিক USG গাইড</a></li>
        <li>মহিলা গাইনি বিশেষজ্ঞ ও মহিলা সনোলজিস্টের মাধ্যমে ৪ডি (4D) আল্ট্রাসনোগ্রাফি</li>
        <li>২৪/৭ নরমাল ও সিজারিয়ান ডেলিভারি এবং আধুনিক নবজাতক NICU সাপোর্ট</li>
      </ul>
      <p><a href="${APP_PUBLIC_URL}/department/gynecology">মহিলা গাইনি ডাক্তারের সিরিয়াল নিন</a> | সিরিয়াল হটলাইন: ০১৮৮৬-৭৭৬৫১২</p>
    `;
    html = renderPage({
      title,
      description,
      keywords:
        'bangla pregnancy care app, pregnancy tracker bangla, normal delivery hospital chattogram, maternity care bakalia chittagong, আল-আফিয়াহ প্রেগন্যান্সি কেয়ার',
      canonicalUrl,
      jsonLdList: [{ '@context': 'https://schema.org', ...HOSPITAL_SCHEMA_BASE }],
      bodyHtml,
    });
  }

  if (!html && type === 'packages') {
    const canonicalUrl = `${APP_PUBLIC_URL}/packages`;
    const title = 'হেলথ চেকআপ প্যাকেজ ও ডিসকাউন্ট অফার | আল-আফিয়াহ হসপিটাল, চট্টগ্রাম';
    const description =
      'চট্টগ্রাম বাকলিয়ায় সাশ্রয়ী মূল্যে ডায়াবেটিস, হার্ট, থাইরয়েড, প্রেগন্যান্সি ও ফুল বডি হেলথ চেকআপ প্যাকেজ—অনলাইনে বুক করুন আল-আফিয়াহ হসপিটালে।';
    const bodyHtml = `
      <h1>হেলথ চেকআপ প্যাকেজ — আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার</h1>
      <p>${esc(description)}</p>
      ${HEALTH_PACKAGES.map(
        (pkg) => `
        <section>
          <h2>${esc(pkg.titleBn)} (${esc(pkg.titleEn)})</h2>
          <p>${esc(pkg.subtitle)}</p>
          <ul>${pkg.tests.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        </section>`
      ).join('\n')}
    `;
    html = renderPage({
      title,
      description,
      keywords:
        'health checkup package chattogram, full body checkup bakalia, diabetes heart checkup chittagong, হেলথ প্যাকেজ চট্টগ্রাম',
      canonicalUrl,
      jsonLdList: [{ '@context': 'https://schema.org', ...HOSPITAL_SCHEMA_BASE }],
      bodyHtml,
    });
  }

  // Default: /diagnostics overview + FAQPage schema
  if (!html) {
    const canonicalUrl = `${APP_PUBLIC_URL}/diagnostics`;
    const title = 'ডায়াগনস্টিক সেবা — প্যাথলজি, USG, ডিজিটাল এক্স-রে, ECG ও হোম স্যাম্পল | আল-আফিয়াহ হসপিটাল';
    const description =
      'চট্টগ্রাম বাকলিয়ায় আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টারে আধুনিক ল্যাবরেটরি, ডিজিটাল এক্স-রে, 4D আল্ট্রাসনোগ্রাফি, ইসিজি, ইকো, এন্ডোস্কপি ও হোম স্যাম্পল কালেকশন সেবা।';
    const faqSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: DIAGNOSTIC_FAQS.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    };
    const bodyHtml = `
      <h1>ডায়াগনস্টিক সেবা — আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার, বাকলিয়া এক্সেস রোড, চট্টগ্রাম</h1>
      <p>${esc(description)}</p>
      <h2>আমাদের সকল ডায়াগনস্টিক বিভাগ</h2>
      <ul>
        ${DIAGNOSTIC_SERVICES.map(
          (s) =>
            `<li><a href="${APP_PUBLIC_URL}/diagnostics/${esc(s.slug)}"><strong>${esc(s.nameEn)} (${esc(s.nameBn)})</strong></a>: ${esc(s.shortDesc)}</li>`
        ).join('\n')}
      </ul>
      <h2>সাধারণ প্রশ্নোত্তর (FAQ)</h2>
      ${DIAGNOSTIC_FAQS.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('\n')}
    `;
    html = renderPage({
      title,
      description,
      keywords:
        'diagnostic centre bakalia chattogram, pathology lab chittagong, usg x-ray ecg echo bakalia, আল-আফিয়াহ ডায়াগনস্টিক',
      canonicalUrl,
      jsonLdList: [{ '@context': 'https://schema.org', ...HOSPITAL_SCHEMA_BASE }, faqSchema],
      bodyHtml,
    });
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  return res.status(200).send(html);
}
