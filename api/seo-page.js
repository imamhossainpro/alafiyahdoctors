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

function renderPage({ title, description, keywords, canonicalUrl, jsonLdList, bodyHtml }) {
  const ogImage = `${APP_PUBLIC_URL}/pwa-512x512.png`;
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
      <a href="${APP_PUBLIC_URL}/packages">হেলথ প্যাকেজ</a>
    </nav>
  </header>
  <main>
    ${bodyHtml}
  </main>
  <footer>
    <p>আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার — বাকলিয়া এক্সেস রোড, বাকলিয়া, চট্টগ্রাম। হটলাইন: ০১৮৮৬-৭৭৬৫১২, ০১৮৮৬-৭৭৬৫১৩</p>
  </footer>
</body>
</html>`;
}

export default function handler(req, res) {
  const type = String(req.query?.type || 'diagnostics').trim();
  const slug = String(req.query?.slug || '').trim();

  let html = '';

  if (type === 'diagnostic-detail' && slug) {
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
