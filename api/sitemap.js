// api/sitemap.js
// ==================================================
// 🗺️ Dynamic Google XML Sitemap (/sitemap.xml & /api/sitemap.xml)
// ==================================================
// ✅ Auto-includes Home, All Doctors, Booking, Diagnostics, Tests, Packages,
//    EVERY /diagnostics/:slug, EVERY /department/:slug & EVERY /dr/:id
// ✅ Uses Firebase Admin if configured; seamlessly falls back to Firestore REST API
// ✅ Edge-cached via Cache-Control (s-maxage=3600) — fast & zero quota waste
// ==================================================
import {
  SITE_ORIGIN,
  getSlugForDepartment,
} from '../src/utils/seoDepartments.js';
import { DIAGNOSTIC_SERVICES, DIAGNOSTIC_TESTS } from '../src/data/diagnosticsData.js';
import { DEFAULT_HEALTH_POSTS } from '../src/data/healthBlogData.js';
import {
  CHATTOGRAM_LOCAL_AREAS,
  SYMPTOM_GUIDES,
  getTestSlug,
} from '../src/data/seoGrowthData.js';

const DEFAULT_HOSPITAL_ID = process.env.HOSPITAL_ID || 'alafiyah_main';
const FIREBASE_PROJECT_ID = process.env.FIREBASE_PROJECT_ID || 'alafiyahdoctors';

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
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
      console.warn('⚠️ sitemap Admin load failed, falling back to REST:', err.message);
    }
  }
  return fetchDepartmentsViaRest(hospitalId);
}

async function loadHealthPostSlugs(hospitalId) {
  const slugs = new Set(DEFAULT_HEALTH_POSTS.map((p) => p.slug));
  try {
    const url = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents/hospitals/${hospitalId}/healthPosts?pageSize=100`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (res.ok) {
      const json = await res.json();
      (json.documents || []).forEach((docObj) => {
        const fields = docObj.fields || {};
        const published = fields.published ? decodeFirestoreValue(fields.published) : true;
        const slug = fields.slug ? decodeFirestoreValue(fields.slug) : '';
        if (slug && published !== false) slugs.add(String(slug));
      });
    }
  } catch {
    // keep seed slugs
  }
  return Array.from(slugs);
}

export default async function handler(req, res) {
  const hospitalId = String(req.query?.hospitalId || DEFAULT_HOSPITAL_ID).trim();
  const today = new Date().toISOString().slice(0, 10);

  let departments = [];
  let blogSlugs = DEFAULT_HEALTH_POSTS.map((p) => p.slug);
  try {
    [departments, blogSlugs] = await Promise.all([
      loadDepartments(hospitalId),
      loadHealthPostSlugs(hospitalId),
    ]);
  } catch (err) {
    console.error('❌ sitemap load error:', err.message);
  }

  const urls = [
    { loc: `${SITE_ORIGIN}/`, changefreq: 'daily', priority: '1.0' },
    { loc: `${SITE_ORIGIN}/all-doctors`, changefreq: 'daily', priority: '0.9' },
    { loc: `${SITE_ORIGIN}/diagnostics`, changefreq: 'weekly', priority: '0.95' },
    { loc: `${SITE_ORIGIN}/services`, changefreq: 'weekly', priority: '0.95' },
    { loc: `${SITE_ORIGIN}/surgery`, changefreq: 'weekly', priority: '0.95' },
    { loc: `${SITE_ORIGIN}/physiotherapy-hijama`, changefreq: 'weekly', priority: '0.94' },
    { loc: `${SITE_ORIGIN}/pharmacy`, changefreq: 'weekly', priority: '0.94' },
    { loc: `${SITE_ORIGIN}/reviews`, changefreq: 'weekly', priority: '0.9' },
    { loc: `${SITE_ORIGIN}/pregnancy-calculator`, changefreq: 'weekly', priority: '0.96' },
    { loc: `${SITE_ORIGIN}/pregnancy-care`, changefreq: 'weekly', priority: '0.95' },
    { loc: `${SITE_ORIGIN}/health-tools`, changefreq: 'weekly', priority: '0.95' },
    { loc: `${SITE_ORIGIN}/home-sample-collection`, changefreq: 'weekly', priority: '0.95' },
    { loc: `${SITE_ORIGIN}/symptoms`, changefreq: 'weekly', priority: '0.92' },
    { loc: `${SITE_ORIGIN}/tests`, changefreq: 'weekly', priority: '0.9' },
    { loc: `${SITE_ORIGIN}/reports`, changefreq: 'weekly', priority: '0.9' },
    { loc: `${SITE_ORIGIN}/blog`, changefreq: 'daily', priority: '0.9' },
    { loc: `${SITE_ORIGIN}/packages`, changefreq: 'weekly', priority: '0.9' },
    { loc: `${SITE_ORIGIN}/booking`, changefreq: 'daily', priority: '0.9' },
    ...DIAGNOSTIC_SERVICES.map((svc) => ({
      loc: `${SITE_ORIGIN}/diagnostics/${encodeURIComponent(svc.slug)}`,
      changefreq: 'weekly',
      priority: '0.85',
    })),
    ...DIAGNOSTIC_TESTS.map((t) => ({
      loc: `${SITE_ORIGIN}/test/${encodeURIComponent(getTestSlug(t))}`,
      changefreq: 'monthly',
      priority: '0.82',
    })),
    ...CHATTOGRAM_LOCAL_AREAS.map((area) => ({
      loc: `${SITE_ORIGIN}/chattogram/${encodeURIComponent(area.slug)}`,
      changefreq: 'weekly',
      priority: '0.88',
    })),
    ...SYMPTOM_GUIDES.map((g) => ({
      loc: `${SITE_ORIGIN}/symptoms/${encodeURIComponent(g.slug)}`,
      changefreq: 'weekly',
      priority: '0.86',
    })),
    ...blogSlugs.map((slug) => ({
      loc: `${SITE_ORIGIN}/blog/${encodeURIComponent(slug)}`,
      changefreq: 'weekly',
      priority: '0.85',
    })),
  ];

  const seenDeptSlugs = new Set();
  const seenDoctorIds = new Set();

  departments.forEach((dept) => {
    const docs = Array.isArray(dept.doctors) ? dept.doctors : [];
    const slug = getSlugForDepartment(dept.name, dept.id);
    if (slug && !seenDeptSlugs.has(slug)) {
      seenDeptSlugs.add(slug);
      urls.push({
        loc: `${SITE_ORIGIN}/department/${encodeURIComponent(slug)}`,
        changefreq: 'weekly',
        priority: '0.85',
      });
    }

    docs.forEach((d) => {
      if (!d?.id || seenDoctorIds.has(String(d.id))) return;
      seenDoctorIds.add(String(d.id));
      urls.push({
        loc: `${SITE_ORIGIN}/dr/${encodeURIComponent(String(d.id))}`,
        changefreq: 'weekly',
        priority: '0.8',
      });
    });
  });

  const xmlItems = urls
    .map(
      (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${xmlItems}
</urlset>`;

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  return res.status(200).send(xml);
}
