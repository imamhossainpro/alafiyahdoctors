// api/doctor-preview.js
// ==================================================
// 🔗 Dynamic SEO & Social Share (Facebook / WhatsApp / Google) Preview for /dr/:doctorId
// ==================================================
// ✅ Serves Open Graph (og:title, og:description, og:image) + Twitter Card + JSON-LD Physician schema
// ✅ Uses Firebase Admin when configured; seamlessly falls back to public Firestore REST API
// ✅ Edge-cached via Cache-Control (s-maxage=600) — near-zero quota & instant crawler responses
// ==================================================
import { APP_PUBLIC_URL, DEFAULT_HOSPITAL_ID, ensureFirebaseAdmin } from './_lib/adminHelper.js';

const FIREBASE_PROJECT_ID = process.env.FIREBASE_PROJECT_ID || 'alafiyahdoctors';
const CACHE_TTL_MS = 10 * 60 * 1000;
let catalogCache = { data: null, expiresAt: 0 };

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const DAY_SHORT_BN = {
  শনিবার: 'শনি',
  রবিবার: 'রবি',
  সোমবার: 'সোম',
  মঙ্গলবার: 'মঙ্গল',
  বুধবার: 'বুধ',
  বৃহস্পতিবার: 'বৃহঃ',
  শুক্রবার: 'শুক্র',
};

function formatTimeRangeBnPreview(start, end) {
  const toBn = (s) => String(s ?? '').replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)] ?? d);
  const parse = (raw) => {
    const m = String(raw || '').trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!m) return null;
    const hour12 = Number(m[1]);
    const minute = Number(m[2]);
    let hour24 = hour12 % 12;
    if (m[3].toUpperCase() === 'PM') hour24 += 12;
    return { hour12, minute, hour24 };
  };
  const periodBn = (h24) => {
    if (h24 >= 4 && h24 < 6) return 'ভোর';
    if (h24 >= 6 && h24 < 12) return 'সকাল';
    if (h24 >= 12 && h24 < 16) return 'দুপুর';
    if (h24 >= 16 && h24 < 18) return 'বিকাল';
    if (h24 >= 18 && h24 < 20) return 'সন্ধ্যা';
    return 'রাত';
  };
  const numBn = (h12, min) =>
    min ? `${toBn(h12)}:${toBn(String(min).padStart(2, '0'))}` : toBn(h12);
  const s = parse(start);
  const e = parse(end);
  if (!s || !e) return `${start || ''} - ${end || ''}`.trim();
  const sp = periodBn(s.hour24);
  const ep = periodBn(e.hour24);
  const sn = numBn(s.hour12, s.minute);
  const en = numBn(e.hour12, e.minute);
  if (sp === ep) return `${sp} ${sn} - ${en}টা`;
  return `${sp} ${sn}${s.minute === 0 ? 'টা' : ''} - ${ep} ${en}টা`;
}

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

// ==================================================
// 🔄 Parse Firestore REST Document Values
// ==================================================
function decodeFirestoreValue(val) {
  if (!val || typeof val !== 'object') return null;
  if ('stringValue' in val) return val.stringValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('nullValue' in val) return null;
  if ('arrayValue' in val) {
    const items = val.arrayValue?.values || [];
    return items.map(decodeFirestoreValue);
  }
  if ('mapValue' in val) {
    const fields = val.mapValue?.fields || {};
    const out = {};
    for (const [k, v] of Object.entries(fields)) {
      out[k] = decodeFirestoreValue(v);
    }
    return out;
  }
  return null;
}

function decodeFirestoreDoc(docObj) {
  const namePath = String(docObj?.name || '');
  const id = namePath.split('/').pop() || '';
  const fields = docObj?.fields || {};
  const data = { id };
  for (const [k, v] of Object.entries(fields)) {
    data[k] = decodeFirestoreValue(v);
  }
  return data;
}

async function fetchCollectionViaRest(collectionPath) {
  const url = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents/${collectionPath}?pageSize=100`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return [];
    const json = await res.json();
    const docs = Array.isArray(json.documents) ? json.documents : [];
    return docs.map(decodeFirestoreDoc);
  } catch {
    clearTimeout(timer);
    return [];
  }
}

async function loadCatalog(hospitalId = DEFAULT_HOSPITAL_ID) {
  if (catalogCache.data && Date.now() < catalogCache.expiresAt) {
    return catalogCache.data;
  }

  let departments = [];
  let panels = [];

  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    try {
      const { db } = ensureFirebaseAdmin();
      const hospRef = db.collection('hospitals').doc(hospitalId);
      const [deptsSnap, panelsSnap] = await Promise.all([
        hospRef.collection('departments').get(),
        hospRef.collection('panels').get(),
      ]);
      departments = deptsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
      panels = panelsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    } catch (err) {
      console.warn('⚠️ doctor-preview Admin load failed, falling back to REST:', err.message);
    }
  }

  if (departments.length === 0) {
    const [restDepts, restPanels] = await Promise.all([
      fetchCollectionViaRest(`hospitals/${hospitalId}/departments`),
      fetchCollectionViaRest(`hospitals/${hospitalId}/panels`),
    ]);
    departments = restDepts;
    panels = restPanels;
  }

  const daysByDoctorId = new Map();
  panels.forEach((p) => {
    const dayName = String(p.name || p.id || '').trim();
    const ids = Array.isArray(p.activeDoctorIds) ? p.activeDoctorIds : [];
    ids.forEach((id) => {
      if (!daysByDoctorId.has(id)) daysByDoctorId.set(id, []);
      if (dayName && !daysByDoctorId.get(id).includes(dayName)) {
        daysByDoctorId.get(id).push(dayName);
      }
    });
  });

  const doctorMap = new Map();
  departments.forEach((dept) => {
    const deptDoctors = Array.isArray(dept.doctors) ? dept.doctors : [];
    deptDoctors.forEach((d) => {
      if (!d || !d.id) return;
      const slots = Array.isArray(d.timeSlots) ? d.timeSlots : [];
      doctorMap.set(String(d.id), {
        id: String(d.id),
        name: d.name || '',
        nameEn: d.nameEn || '',
        deptId: dept.id || '',
        deptName: dept.name || '',
        quals: d.quals || '',
        specialty: d.specialty || d.spec || '',
        workplace: d.workplace || d.inst || '',
        timeSlots: slots,
        timeText: (() => {
          if (!slots.length) return '';
          const byRange = new Map();
          slots.forEach((t) => {
            const key = `${String(t.start || '').trim().toUpperCase()}|${String(t.end || '').trim().toUpperCase()}`;
            const days = Array.isArray(t.days) ? t.days.filter(Boolean) : [];
            if (!byRange.has(key)) {
              byRange.set(key, { start: t.start, end: t.end, days: [...days], isAll: days.length === 0 });
            } else {
              const ex = byRange.get(key);
              if (days.length === 0) {
                ex.isAll = true;
                ex.days = [];
              } else if (!ex.isAll) {
                days.forEach((d) => {
                  if (!ex.days.includes(d)) ex.days.push(d);
                });
              }
            }
          });
          return Array.from(byRange.values())
            .map((t) => {
              const range = formatTimeRangeBnPreview(t.start, t.end);
              return !t.isAll && t.days.length > 0
                ? `${t.days.map((d) => DAY_SHORT_BN[d] || d).join(', ')}: ${range}`
                : range;
            })
            .join(' | ');
        })(),
        imageUrl:
          typeof d.imageUrl === 'string' && /^https?:\/\//i.test(d.imageUrl.trim())
            ? d.imageUrl.trim()
            : '',
        days: daysByDoctorId.get(d.id) || [],
      });
    });
  });

  const compiled = { doctorMap };
  if (doctorMap.size > 0) {
    catalogCache = { data: compiled, expiresAt: Date.now() + CACHE_TTL_MS };
  }
  return compiled;
}

async function loadReviewSummary(hospitalId, doctorId) {
  if (!doctorId) return { averageRating: 0, totalCount: 0 };

  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    try {
      const { db } = ensureFirebaseAdmin();
      const snap = await db
        .collection('hospitals')
        .doc(hospitalId)
        .collection('doctorReviews')
        .where('doctorId', '==', doctorId)
        .where('status', '==', 'approved')
        .get();
      const ratings = snap.docs
        .map((d) => Number(d.data()?.rating || 0))
        .filter((r) => r >= 1 && r <= 5);
      if (ratings.length > 0) {
        const avg = Number((ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1));
        return { averageRating: avg, totalCount: ratings.length };
      }
    } catch {
      // fall through to REST fallback
    }
  }

  // Fallback to Firestore REST API for public approved reviews (enables 5-star Rich Results without Admin SDK)
  try {
    const allReviews = await fetchCollectionViaRest(`hospitals/${hospitalId}/doctorReviews`);
    const ratings = allReviews
      .filter((r) => String(r.doctorId || '') === String(doctorId) && r.status === 'approved')
      .map((r) => Number(r.rating || 0))
      .filter((n) => n >= 1 && n <= 5);
    if (ratings.length === 0) return { averageRating: 0, totalCount: 0 };
    const avg = Number((ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1));
    return { averageRating: avg, totalCount: ratings.length };
  } catch {
    return { averageRating: 0, totalCount: 0 };
  }
}

export default async function handler(req, res) {
  const doctorId = String(req.query?.id || '').trim();
  const hospitalId = String(req.query?.hospitalId || DEFAULT_HOSPITAL_ID).trim();

  const fallbackImage = `${APP_PUBLIC_URL}/pwa-512x512.png`;
  const canonicalUrl = doctorId
    ? `${APP_PUBLIC_URL}/dr/${encodeURIComponent(doctorId)}`
    : APP_PUBLIC_URL;

  let doctor = null;
  let reviewSummary = { averageRating: 0, totalCount: 0 };

  try {
    const [catalog, reviews] = await Promise.all([
      loadCatalog(hospitalId),
      loadReviewSummary(hospitalId, doctorId),
    ]);
    doctor = catalog.doctorMap.get(doctorId) || null;
    reviewSummary = reviews;
  } catch (err) {
    console.error('❌ doctor-preview load error:', err.message);
  }

  const englishNamePart =
    doctor?.nameEn && doctor.nameEn.toLowerCase() !== String(doctor.name || '').toLowerCase()
      ? ` (${doctor.nameEn})`
      : '';
  const title = doctor
    ? `${doctor.name}${englishNamePart}${doctor.specialty ? ` — ${doctor.specialty}` : ''} | Chamber in Bakalia, Chattogram — আল-আফিয়াহ হসপিটাল`
    : 'বিশেষজ্ঞ ডাক্তার প্রোফাইল | Specialist Doctor Chamber in Bakalia, Chattogram — আল-আফিয়াহ হসপিটাল';

  const keywords = doctor
    ? [
        doctor.name,
        doctor.nameEn,
        `${doctor.name} chamber Chattogram`,
        doctor.nameEn ? `${doctor.nameEn} chamber Chittagong` : '',
        doctor.nameEn ? `${doctor.nameEn} serial Al-Afiyah Hospital` : '',
        doctor.deptName ? `${doctor.deptName} Bakalia Chattogram` : '',
        'Al-Afiyah Hospital Bakalia Chattogram doctor serial',
      ]
        .filter(Boolean)
        .join(', ')
    : 'Al-Afiyah Hospital specialist doctors, Bakalia Chattogram doctor chamber, online serial Chittagong';

  const descParts = [];
  if (doctor?.quals) descParts.push(doctor.quals);
  if (doctor?.deptName) descParts.push(doctor.deptName);
  if (doctor?.days?.length) descParts.push(`চেম্বার: ${doctor.days.join(', ')}`);
  if (doctor?.timeText) descParts.push(`সময়: ${doctor.timeText}`);
  if (reviewSummary.totalCount > 0) {
    descParts.push(`⭐ ${reviewSummary.averageRating}/5 (${reviewSummary.totalCount} ভেরিফায়েড রিভিউ)`);
  }
  descParts.push('অনলাইনে সিরিয়াল নিন — আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রাম। কল: ০১৮৮৬-৭৭৬৫১২');

  const description = descParts.join(' • ').slice(0, 290);
  const ogImage = doctor?.imageUrl || fallbackImage;

  const jsonLd = doctor
    ? {
        '@context': 'https://schema.org',
        '@type': 'Physician',
        name: doctor.nameEn || doctor.name,
        alternateName: doctor.name,
        description,
        image: ogImage,
        url: canonicalUrl,
        medicalSpecialty: doctor.specialty || doctor.deptName || 'Healthcare',
        telephone: '+8801886776512',
        worksFor: {
          '@type': 'Hospital',
          name: 'Al-Afiyah Hospital & Diagnostic Centre',
          url: APP_PUBLIC_URL,
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'Bakalia Access Road, Bakalia',
            addressLocality: 'Chattogram',
            addressCountry: 'BD',
          },
        },
        ...(reviewSummary.totalCount > 0
          ? {
              aggregateRating: {
                '@type': 'AggregateRating',
                ratingValue: reviewSummary.averageRating,
                reviewCount: reviewSummary.totalCount,
                bestRating: 5,
                worstRating: 1,
              },
            }
          : {}),
      }
    : null;

  const breadcrumbLd = doctor
    ? {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'হোম', item: `${APP_PUBLIC_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'সকল বিশেষজ্ঞ ডাক্তার', item: `${APP_PUBLIC_URL}/all-doctors` },
          { '@type': 'ListItem', position: 3, name: doctor.nameEn ? `${doctor.name} (${doctor.nameEn})` : doctor.name, item: canonicalUrl },
        ],
      }
    : null;

  const html = `<!doctype html>
<html lang="bn">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <meta name="keywords" content="${escapeHtml(keywords)}" />
  <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large" />
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />

  <meta property="og:type" content="profile" />
  <meta property="og:site_name" content="আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার" />
  <meta property="og:locale" content="bn_BD" />
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:image" content="${escapeHtml(ogImage)}" />
  <meta property="og:image:alt" content="${escapeHtml(doctor?.name || 'আল-আফিয়াহ হসপিটাল')}" />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(title)}" />
  <meta name="twitter:description" content="${escapeHtml(description)}" />
  <meta name="twitter:image" content="${escapeHtml(ogImage)}" />

  ${jsonLd ? `<script type="application/ld+json">${safeJsonLd(jsonLd)}</script>` : ''}
  ${breadcrumbLd ? `<script type="application/ld+json">${safeJsonLd(breadcrumbLd)}</script>` : ''}
</head>
<body style="font-family: system-ui, sans-serif; padding: 24px; max-width: 680px; margin: 0 auto; color: #0f172a;">
  <main>
    <h1>${escapeHtml(doctor?.name || 'আল-আফিয়াহ হসপিটাল বিশেষজ্ঞ ডাক্তার')}</h1>
    ${doctor?.quals ? `<p>${escapeHtml(doctor.quals)}</p>` : ''}
    ${doctor?.specialty ? `<p><strong>${escapeHtml(doctor.specialty)}</strong></p>` : ''}
    ${doctor?.workplace ? `<p>${escapeHtml(doctor.workplace)}</p>` : ''}
    ${doctor?.days?.length ? `<p>চেম্বার: ${escapeHtml(doctor.days.join(', '))}</p>` : ''}
    ${doctor?.timeText ? `<p>সাক্ষাতের সময়: ${escapeHtml(doctor.timeText)}</p>` : ''}
    <p><a href="${escapeHtml(canonicalUrl)}">অনলাইনে সিরিয়াল ও প্রোফাইল দেখুন</a></p>
  </main>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=3600');
  return res.status(200).send(html);
}
