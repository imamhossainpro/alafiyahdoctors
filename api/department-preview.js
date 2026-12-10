// api/department-preview.js
// ==================================================
// 🌐 Dynamic SEO & Social Share Preview for /department/:slug
// ==================================================
// ✅ Serves localized Chattogram/Bakalia Bengali SEO metadata + JSON-LD ItemList & FAQPage
// ✅ Uses Firebase Admin if configured; falls back cleanly to Firestore REST API
// ✅ Edge-cached via Cache-Control (s-maxage=600)
// ==================================================
import {
  SITE_ORIGIN,
  HOSPITAL_NAME_BN,
  HOSPITAL_LOCATION_BN,
  getSlugForDepartment,
  getSeoMetaForDepartment,
  matchDepartmentBySlug,
} from '../src/utils/seoDepartments.js';

const DEFAULT_HOSPITAL_ID = process.env.HOSPITAL_ID || 'alafiyah_main';
const FIREBASE_PROJECT_ID = process.env.FIREBASE_PROJECT_ID || 'alafiyahdoctors';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

function decodeFirestoreValue(val) {
  if (!val || typeof val !== 'object') return null;
  if ('stringValue' in val) return val.stringValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('nullValue' in val) return null;
  if ('arrayValue' in val) return (val.arrayValue?.values || []).map(decodeFirestoreValue);
  if ('mapValue' in val) {
    const out = {};
    for (const [k, v] of Object.entries(val.mapValue?.fields || {})) {
      out[k] = decodeFirestoreValue(v);
    }
    return out;
  }
  return null;
}

async function fetchDepartmentsViaRest(hospitalId) {
  const url = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents/hospitals/${hospitalId}/departments?pageSize=100`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return [];
    const json = await res.json();
    return (json.documents || []).map((docObj) => {
      const id = String(docObj.name || '').split('/').pop() || '';
      const data = { id };
      for (const [k, v] of Object.entries(docObj.fields || {})) {
        data[k] = decodeFirestoreValue(v);
      }
      return data;
    });
  } catch {
    clearTimeout(timer);
    return [];
  }
}

async function loadDepartments(hospitalId) {
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    try {
      const { ensureFirebaseAdmin } = await import('./_lib/adminHelper.js');
      const { db } = ensureFirebaseAdmin();
      const snap = await db
        .collection('hospitals')
        .doc(hospitalId)
        .collection('departments')
        .get();
      if (!snap.empty) {
        return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      }
    } catch (err) {
      console.warn('⚠️ department-preview Admin load failed:', err.message);
    }
  }
  return fetchDepartmentsViaRest(hospitalId);
}

export default async function handler(req, res) {
  const slug = String(req.query?.slug || '').trim().toLowerCase();
  const hospitalId = String(req.query?.hospitalId || DEFAULT_HOSPITAL_ID).trim();

  let departments = [];
  try {
    departments = await loadDepartments(hospitalId);
  } catch (err) {
    console.error('❌ department-preview error:', err.message);
  }

  const matchedDept = matchDepartmentBySlug(departments, slug);
  const seo = getSeoMetaForDepartment(matchedDept?.name || '', slug);
  const doctors = Array.isArray(matchedDept?.doctors) ? matchedDept.doctors : [];
  const canonicalUrl = `${SITE_ORIGIN}/department/${encodeURIComponent(
    matchedDept ? getSlugForDepartment(matchedDept.name, matchedDept.id) : seo.slug
  )}`;
  const ogImage = `${SITE_ORIGIN}/pwa-512x512.png`;

  const description =
    doctors.length > 0
      ? `${seo.seoDescription} মোট ${doctors.length} জন অভিজ্ঞ বিশেষজ্ঞ চিকিৎসক। হটলাইন: ০১৮৮৬-৭৭৬৫১২।`
      : seo.seoDescription;

  const medicalClinicLd = {
    '@context': 'https://schema.org',
    '@type': 'MedicalClinic',
    name: `${seo.nameBn} — ${HOSPITAL_NAME_BN}`,
    url: canonicalUrl,
    image: ogImage,
    telephone: '+8801886776512',
    medicalSpecialty: seo.nameEn,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Bakalia Access Road, Bakalia',
      addressLocality: 'Chattogram',
      addressCountry: 'BD',
    },
    ...(doctors.length > 0
      ? {
          employee: doctors.slice(0, 20).map((d) => ({
            '@type': 'Physician',
            name: d.nameEn || d.name,
            alternateName: d.name,
            medicalSpecialty: d.specialty || d.spec || seo.nameBn,
            url: `${SITE_ORIGIN}/dr/${encodeURIComponent(String(d.id || ''))}`,
          })),
        }
      : {}),
  };

  const faqLd =
    seo.faqs && seo.faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: seo.faqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        }
      : null;

  const doctorListHtml = doctors
    .map(
      (d) => `<article style="margin-bottom:14px;padding:12px;border:1px solid #e2e8f0;border-radius:10px;">
        <h2 style="margin:0 0 4px;font-size:18px;"><a href="${escapeHtml(
          `${SITE_ORIGIN}/dr/${encodeURIComponent(String(d.id || ''))}`
        )}">${escapeHtml(d.name)}</a></h2>
        ${d.quals ? `<p style="margin:2px 0;font-size:14px;">${escapeHtml(d.quals)}</p>` : ''}
        ${d.specialty || d.spec ? `<p style="margin:2px 0;font-weight:600;">${escapeHtml(d.specialty || d.spec)}</p>` : ''}
        ${d.workplace || d.inst ? `<p style="margin:2px 0;font-size:13px;color:#475569;">${escapeHtml(d.workplace || d.inst)}</p>` : ''}
      </article>`
    )
    .join('\n');

  const html = `<!doctype html>
<html lang="bn">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(seo.seoTitle)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <meta name="keywords" content="${escapeHtml(seo.keywords)}" />
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />

  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="${escapeHtml(HOSPITAL_NAME_BN)}" />
  <meta property="og:locale" content="bn_BD" />
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
  <meta property="og:title" content="${escapeHtml(seo.seoTitle)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:image" content="${escapeHtml(ogImage)}" />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(seo.seoTitle)}" />
  <meta name="twitter:description" content="${escapeHtml(description)}" />
  <meta name="twitter:image" content="${escapeHtml(ogImage)}" />

  <script type="application/ld+json">${safeJsonLd(medicalClinicLd)}</script>
  ${faqLd ? `<script type="application/ld+json">${safeJsonLd(faqLd)}</script>` : ''}
</head>
<body style="font-family:system-ui,sans-serif;max-width:760px;margin:0 auto;padding:24px;color:#0f172a;">
  <main>
    <h1>${escapeHtml(seo.headline)}</h1>
    <p>${escapeHtml(seo.intro)}</p>
    <p><strong>ঠিকানা:</strong> ${escapeHtml(HOSPITAL_LOCATION_BN)} • <strong>হটলাইন:</strong> ০১৮৮৬-৭৭৬৫১২</p>
    <section>${doctorListHtml}</section>
    <p><a href="${escapeHtml(canonicalUrl)}">অনলাইনে সিরিয়াল ও সম্পূর্ণ তালিকা দেখুন</a></p>
  </main>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=3600');
  return res.status(200).send(html);
}
