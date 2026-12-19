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
  HOSPITAL_SERVICES_FAQS,
} from '../src/data/hospitalServicesData.js';

const FIREBASE_PROJECT_ID = process.env.VITE_FIREBASE_PROJECT_ID || 'alafiyahdoctors';
const DEFAULT_HOSPITAL_ID = process.env.HOSPITAL_ID || 'alafiyah_main';

function decodeFsVal(val) {
  if (!val || typeof val !== 'object') return null;
  if ('stringValue' in val) return val.stringValue;
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('timestampValue' in val) return val.timestampValue;
  return null;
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
  '@type': 'DiagnosticLab',
  name: 'Al-Afiyah Hospital & Diagnostic Centre',
  alternateName: 'আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার',
  url: APP_PUBLIC_URL,
  telephone: '+8801886776512',
  image: `${APP_PUBLIC_URL}/pwa-512x512.png`,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Bakalia Access Road, Bakalia',
    addressLocality: 'Chattogram',
    addressRegion: 'Chattogram',
    postalCode: '4000',
    addressCountry: 'BD',
  },
  areaServed: {
    '@type': 'City',
    name: 'Chattogram',
  },
  sameAs: [
    'https://www.facebook.com/profile.php?id=61575751396330',
    'https://www.youtube.com/@AL-AFIYAH-HOSPITAL',
    'https://alafiyahhospital.com',
  ],
};

function renderPage({ title, description, keywords, canonicalUrl, image, jsonLdList, bodyHtml }) {
  const ogImage = image || `${APP_PUBLIC_URL}/pwa-512x512.png`;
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
      <a href="${APP_PUBLIC_URL}/diagnostics">ডায়াগনস্টিক সেবা</a> |
      <a href="${APP_PUBLIC_URL}/tests">পরীক্ষার তালিকা</a> |
      <a href="${APP_PUBLIC_URL}/reports">অনলাইন রিপোর্ট</a> |
      <a href="${APP_PUBLIC_URL}/blog">হেলথ টিপস ও ক্যাম্প</a> |
      <a href="${APP_PUBLIC_URL}/packages">হেলথ প্যাকেজ</a>
    </nav>
  </header>
  <main>
    ${bodyHtml}
  </main>
  <footer>
    <p>আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার — বাকলিয়া এক্সেস রোড, বাকলিয়া, চট্টগ্রাম। চেম্বার: ০১৮৮৬-৭৭৬৫১২, ০১৮৮৬-৭৭৬৫১৩ | ডায়াগনস্টিক ও ল্যাব: ০১৮৯৮-৭৯২৩০৫</p>
  </footer>
</body>
</html>`;
}

export default async function handler(req, res) {
  const type = String(req.query?.type || 'diagnostics').trim();
  const slug = String(req.query?.slug || '').trim();

  let html = '';

  if (type === 'blog-post' && slug) {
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
      const articleSchema = {
        '@context': 'https://schema.org',
        '@type': post.type === 'camp' ? 'Event' : 'Article',
        headline: post.title,
        name: post.title,
        description: post.excerpt,
        inLanguage: 'bn-BD',
        datePublished: post.publishedAt || '2026-12-15',
        author: {
          '@type': 'Organization',
          name: post.authorName || 'আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার',
        },
        publisher: {
          '@type': 'Organization',
          name: 'আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার',
          logo: { '@type': 'ImageObject', url: `${APP_PUBLIC_URL}/pwa-512x512.png` },
        },
        mainEntityOfPage: canonicalUrl,
      };
      const paragraphs = String(post.content || '')
        .split(/\n{2,}/)
        .map((blk) => `<p>${esc(blk).replace(/\n/g, '<br/>')}</p>`)
        .join('\n');
      const campMeta =
        post.type === 'camp'
          ? `<p><strong>তারিখ:</strong> ${esc(post.campDate)} | <strong>সময়:</strong> ${esc(post.campTime)} | <strong>স্থান:</strong> ${esc(post.campVenue)}</p>`
          : '';
      const bodyHtml = `
        <article>
          <p>${esc(post.category)} · ${esc(post.publishedAt)}</p>
          <h1>${esc(post.title)}</h1>
          <p><strong>${esc(post.excerpt)}</strong></p>
          ${campMeta}
          ${paragraphs}
        </article>
      `;
      html = renderPage({
        title: `${post.title} | আল-আফিয়াহ হসপিটাল, চট্টগ্রাম`,
        description: post.excerpt,
        keywords: post.keywords || 'health tips bangla chattogram, al-afiyah hospital bakalia',
        canonicalUrl,
        image: post.imageUrl || undefined,
        jsonLdList: [breadcrumb, articleSchema],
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
      'ফ্রি বাংলা স্বাস্থ্য ক্যালকুলেটর: গর্ভাবস্থার সম্ভাব্য প্রসবের তারিখ (Pregnancy EDD), BMI ও আদর্শ ওজন এবং ডায়াবেটিস ও HbA1c ঝুঁকি যাচাই করুন। আল-আফিয়াহ হসপিটাল, বাকলিয়া, চট্টগ্রাম।';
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
      'চট্টগ্রাম বাকলিয়ায় আল-আফিয়াহ হসপিটালের ৬৫+ আধুনিক ডায়াগনস্টিক পরীক্ষার তালিকা (CBC, Lipid Profile, HbA1c, Thyroid, USG, Digital X-Ray, ECG, Echo) ও অনলাইন হোম স্যাম্পল বুকিং।';
    const breadcrumb = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'হোম', item: APP_PUBLIC_URL },
        { '@type': 'ListItem', position: 2, name: 'পরীক্ষার তালিকা', item: canonicalUrl },
      ],
    };
    const bodyHtml = `
      <h1>সকল ডায়াগনস্টিক পরীক্ষার তালিকা — আল-আফিয়াহ হসপিটাল, বাকলিয়া, চট্টগ্রাম</h1>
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
      <h1>ডায়াগনস্টিক সেবা — আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার, বাকলিয়া, চট্টগ্রাম</h1>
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
