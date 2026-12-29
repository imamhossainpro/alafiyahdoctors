// api/send-promo.js
// ==================================================
// 📢 Unified Promotions, SMS Marketing & Blood Grouping Camp API (Vercel Serverless)
// ==================================================
// ✅ Keeps Vercel Hobby function count within 12/12 limit
// ✅ Backward compatible: POST /api/send-promo { title, body } -> FCM + In-App Promo
// ✅ General Campaign CRM & Bulk SMS Marketing (Automas ASCII + Bengali Unicode)
// ✅ Dedicated Blood Grouping Camp, Donor Bank, Instant Result SMS & Emergency Alerts
// ✅ Public QR Campaign Info & Registration (Zero PII exposed)
// ==================================================
import nodemailer from 'nodemailer';
import {
  ADMIN_ROLES,
  STAFF_ROLES,
  DEFAULT_HOSPITAL_ID,
  ensureFirebaseAdmin,
  getAutomasBalance,
  normalizeBDMobileServer,
  saveInAppNotification,
  sendSMS,
  sendToDevice,
  verifyStaffRequest,
  FieldValue,
} from './_lib/adminHelper.js';

const KNOWN_BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
const ALL_BLOOD_VALUES = [...KNOWN_BLOOD_GROUPS, 'Pending'];
const CAMPAIGN_STATUSES = ['ongoing', 'upcoming', 'pending', 'completed'];
const DIAGNOSTIC_HOTLINE = '01898-792305';
const CHAMBER_HOTLINE = '01886-776512';

function normalizeCampaignStatus(status, activeFallback = true) {
  const s = String(status || '').trim().toLowerCase();
  if (CAMPAIGN_STATUSES.includes(s)) return s;
  return activeFallback === false ? 'completed' : 'ongoing';
}

function cleanStr(val, maxLen = 200) {
  return String(val ?? '').trim().slice(0, maxLen);
}

function parseAge(val) {
  if (val === '' || val === null || val === undefined) return '';
  const bnMap = { '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9' };
  const normalized = String(val).replace(/[০-৯]/g, (d) => bnMap[d] || d).replace(/[^0-9]/g, '');
  if (!normalized) return '';
  const n = parseInt(normalized, 10);
  if (Number.isNaN(n) || n < 0 || n > 120) return '';
  return n;
}

function normalizeBloodGroup(val) {
  const raw = String(val || '').trim().toUpperCase().replace(/\s+/g, '');
  if (!raw || raw === 'PENDING' || raw === 'UNKNOWN' || raw === 'অজানা') return 'Pending';
  const map = {
    'A+': 'A+', 'A+VE': 'A+', 'APOS': 'A+', 'APOSITIVE': 'A+', 'এ+': 'A+',
    'A-': 'A-', 'A-VE': 'A-', 'ANEG': 'A-', 'ANEGATIVE': 'A-', 'এ-': 'A-',
    'B+': 'B+', 'B+VE': 'B+', 'BPOS': 'B+', 'BPOSITIVE': 'B+', 'বি+': 'B+',
    'B-': 'B-', 'B-VE': 'B-', 'BNEG': 'B-', 'BNEGATIVE': 'B-', 'বি-': 'B-',
    'O+': 'O+', 'O+VE': 'O+', 'OPOS': 'O+', 'OPOSITIVE': 'O+', 'ও+': 'O+',
    'O-': 'O-', 'O-VE': 'O-', 'ONEG': 'O-', 'ONEGATIVE': 'O-', 'ও-': 'O-',
    'AB+': 'AB+', 'AB+VE': 'AB+', 'ABPOS': 'AB+', 'ABPOSITIVE': 'AB+', 'এবি+': 'AB+',
    'AB-': 'AB-', 'AB-VE': 'AB-', 'ABNEG': 'AB-', 'ABNEGATIVE': 'AB-', 'এবি-': 'AB-',
  };
  return map[raw] || (ALL_BLOOD_VALUES.includes(raw) ? raw : 'Pending');
}

function slugifyId(prefix, title) {
  const base = String(title || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 32);
  const rand = Date.now().toString(36).slice(-5);
  return base && base.length >= 3 ? `${prefix}-${base}-${rand}` : `${prefix}-${rand}`;
}

function renderTemplate(template, r = {}) {
  return String(template || '')
    .replace(/\{\{\s*name\s*\}\}/gi, r.name || 'সুধী')
    .replace(/\{\{\s*age\s*\}\}/gi, r.age !== '' && r.age !== undefined ? String(r.age) : '')
    .replace(/\{\{\s*address\s*\}\}/gi, r.address || r.area || '')
    .replace(/\{\{\s*area\s*\}\}/gi, r.area || r.address || '')
    .replace(/\{\{\s*department\s*\}\}/gi, r.department || 'বিশেষজ্ঞ চেম্বার')
    .replace(/\{\{\s*bloodGroup\s*\}\}/gi, r.bloodGroup || '')
    .replace(/\{\{\s*campaign\s*\}\}/gi, r.campaignName || 'আল-আফিয়াহ হসপিটাল')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function buildDefaultBloodResultSms(name, bloodGroup) {
  const safeName = cleanStr(name || 'Participant', 40);
  return `Al-Afiyah Hospital: প্রিয় ${safeName}, আপনার রক্তের গ্রুপ ${bloodGroup}। সুস্থ থাকুন। ডায়াগনস্টিক ও ল্যাব: ${DIAGNOSTIC_HOTLINE}, চেম্বার: ${CHAMBER_HOTLINE}`;
}

function extractAreaFromAddress(address) {
  const clean = cleanStr(address, 200);
  if (!clean) return '';
  const firstPart = clean.split(/[,،|/-]/)[0]?.trim() || clean;
  return firstPart.slice(0, 60);
}

function extractPatientLocationFields(doc = {}) {
  const bl = doc.bookingLocation && typeof doc.bookingLocation === 'object' ? doc.bookingLocation : {};
  const areaRaw = cleanStr(doc.patientArea || bl.area || doc.area || '', 80);
  const thana = cleanStr(doc.patientThana || bl.thana || doc.thana || '', 80);
  const district = cleanStr(doc.patientDistrict || bl.district || doc.district || '', 80);
  const rawSummary =
    doc.bookingLocationSummary && doc.bookingLocationSummary !== 'Location not captured'
      ? cleanStr(doc.bookingLocationSummary, 220)
      : '';

  const structuredParts = [];
  [areaRaw, thana, district].forEach((p) => {
    if (p && !structuredParts.some((x) => x.toLowerCase() === p.toLowerCase())) {
      structuredParts.push(p);
    }
  });
  const structuredAddr = structuredParts.join(', ');
  const rawAddr = cleanStr(
    doc.address || bl.fullAddress || rawSummary || doc.location || structuredAddr || '',
    220
  );
  const address = rawAddr || structuredAddr;
  const area = areaRaw || extractAreaFromAddress(address);

  return { area, thana, district, address };
}

function toIsoDateOrder(val) {
  if (!val) return '';
  if (typeof val === 'string') return val;
  if (typeof val?.toDate === 'function') {
    try {
      return val.toDate().toISOString();
    } catch {
      return '';
    }
  }
  return '';
}

async function runWithConcurrency(items, concurrency, fn) {
  const results = new Array(items.length);
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < items.length) {
      const idx = nextIndex++;
      results[idx] = await fn(items[idx], idx);
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, items.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

function getCollectionName(moduleType) {
  return moduleType === 'blood' || moduleType === 'blood_grouping'
    ? 'bloodCampMembers'
    : 'campaignLeads';
}

function getCampaignType(moduleType) {
  return moduleType === 'blood' || moduleType === 'blood_grouping'
    ? 'blood_grouping'
    : 'general';
}

// ==================================================
// 📧 Email Marketing Helpers (Brevo / Resend HTTP REST)
// ==================================================
function escapeHtml(str = '') {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isValidEmail(email = '') {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim().toLowerCase());
}

const EMAIL_THEMES = {
  emerald: {
    topBar: '#14B8A6',
    headerBg: 'linear-gradient(135deg,#081C2D 0%,#0D6E66 60%,#0F2942 100%)',
    headerBgSolid: '#0D6E66',
    subText: '#99f6e4',
    badgeBg: 'rgba(255,255,255,0.14)',
    badgeBorder: 'rgba(153,246,228,0.48)',
    badgeColor: '#ecfeff',
    accentBg: '#f0fdfa',
    accentBorder: '#99f6e4',
    accentLabel: 'গুরুত্বপূর্ণ তথ্য ও সুবিধাসমূহ',
    accentText: '#0f5132',
    ctaBg: '#0D7C73',
    greetingColor: '#0F2942',
  },
  camp: {
    topBar: '#34D399',
    headerBg: 'linear-gradient(135deg,#052E16 0%,#047857 58%,#065F46 100%)',
    headerBgSolid: '#047857',
    subText: '#a7f3d0',
    badgeBg: 'rgba(255,255,255,0.16)',
    badgeBorder: 'rgba(167,243,208,0.58)',
    badgeColor: '#ecfdf5',
    accentBg: '#ecfdf5',
    accentBorder: '#6ee7b7',
    accentLabel: 'ক্যাম্পের সময়সূচি ও বিশেষ সুবিধা',
    accentText: '#065f46',
    ctaBg: '#059669',
    greetingColor: '#064e3b',
  },
  offer: {
    topBar: '#FBBF24',
    headerBg: 'linear-gradient(135deg,#451A03 0%,#B45309 55%,#D97706 100%)',
    headerBgSolid: '#B45309',
    subText: '#fde68a',
    badgeBg: 'rgba(255,255,255,0.16)',
    badgeBorder: 'rgba(253,230,138,0.65)',
    badgeColor: '#fffbeb',
    accentBg: '#fffbeb',
    accentBorder: '#fcd34d',
    accentLabel: 'সীমিত সময়ের বিশেষ অফার বিবরণ',
    accentText: '#92400e',
    ctaBg: '#D97706',
    greetingColor: '#78350f',
  },
  ramadan: {
    topBar: '#F59E0B',
    headerBg: 'linear-gradient(135deg,#042F2E 0%,#0F2942 52%,#0D6E66 100%)',
    headerBgSolid: '#064E3B',
    subText: '#fde68a',
    badgeBg: 'rgba(251,191,36,0.2)',
    badgeBorder: 'rgba(251,191,36,0.68)',
    badgeColor: '#fef3c7',
    accentBg: '#fffbeb',
    accentBorder: '#f59e0b',
    accentLabel: 'রমজানে স্বাস্থ্য পরামর্শ ও ২৪/৭ সেবা',
    accentText: '#92400e',
    ctaBg: '#0F766E',
    greetingColor: '#064E3B',
  },
  eid: {
    topBar: '#FACC15',
    headerBg: 'linear-gradient(135deg,#1E1B4B 0%,#0F4C5C 52%,#0D7C73 100%)',
    headerBgSolid: '#1E1B4B',
    subText: '#fde68a',
    badgeBg: 'rgba(251,191,36,0.22)',
    badgeBorder: 'rgba(253,224,71,0.72)',
    badgeColor: '#fef9c3',
    accentBg: '#fefce8',
    accentBorder: '#facc15',
    accentLabel: 'ঈদের ছুটিতেও ২৪/৭ জরুরি চিকিৎসাসেবা',
    accentText: '#854d0e',
    ctaBg: '#B45309',
    greetingColor: '#1E1B4B',
  },
  maternal: {
    topBar: '#F472B6',
    headerBg: 'linear-gradient(135deg,#500724 0%,#9D174D 58%,#BE185D 100%)',
    headerBgSolid: '#9D174D',
    subText: '#fbcfe8',
    badgeBg: 'rgba(255,255,255,0.16)',
    badgeBorder: 'rgba(251,207,232,0.58)',
    badgeColor: '#fdf2f8',
    accentBg: '#fdf2f8',
    accentBorder: '#f9a8d4',
    accentLabel: 'মা ও শিশুর বিশেষ যত্ন ও সুবিধা',
    accentText: '#9d174d',
    ctaBg: '#BE185D',
    greetingColor: '#831843',
  },
};

function buildBrandedMarketingEmailHtml({
  recipientName = 'সুধী',
  subject = '',
  heroTitle = '',
  bodyText = '',
  ctaText = '',
  ctaUrl = '',
  unsubscribeUrl = '',
  theme = 'emerald',
  badgeText = '',
  highlightText = '',
}) {
  const palette = EMAIL_THEMES[theme] || EMAIL_THEMES.emerald;
  const safeName = escapeHtml(recipientName || 'সুধী');
  const safeSubject = escapeHtml(subject || 'আল-আফিয়াহ হসপিটাল');
  const safeHeroTitle = escapeHtml(cleanStr(heroTitle || '', 120));
  const personalizedBody = String(bodyText || '')
    .replace(/\{\{\s*name\s*\}\}/gi, recipientName || 'সুধী')
    .trim();
  const paragraphsHtml = personalizedBody
    .split(/\n{2,}/)
    .map(
      (p) =>
        `<p style="margin:0 0 15px 0;font-size:15.5px;line-height:1.78;color:#334155;">${escapeHtml(p).replace(
          /\n/g,
          '<br/>'
        )}</p>`
    )
    .join('');

  const safeBadge = cleanStr(badgeText, 80);
  const badgeHtml = safeBadge
    ? `<div style="margin:0 0 12px 0;">
         <span style="display:inline-block;background:${palette.badgeBg};border:1px solid ${palette.badgeBorder};color:${palette.badgeColor};font-size:12px;font-weight:700;padding:5px 15px;border-radius:999px;letter-spacing:0.2px;">
           ${escapeHtml(safeBadge)}
         </span>
       </div>`
    : '';

  const heroTitleHtml = safeHeroTitle
    ? `<div style="font-size:24px;font-weight:800;line-height:1.3;color:#ffffff;margin:0 0 6px 0;letter-spacing:0.1px;">${safeHeroTitle}</div>`
    : '';

  const safeHighlight = String(highlightText || '')
    .replace(/\{\{\s*name\s*\}\}/gi, recipientName || 'সুধী')
    .trim()
    .slice(0, 700);
  const highlightBlock = safeHighlight
    ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:20px 0 22px;background:${palette.accentBg};border:1px solid ${palette.accentBorder};border-left:4px solid ${palette.ctaBg};border-radius:12px;">
         <tr>
           <td style="padding:16px 18px;">
             <div style="font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:0.3px;color:${palette.ctaBg};margin-bottom:6px;">
               ${escapeHtml(palette.accentLabel)}
             </div>
             <div style="font-size:14.2px;line-height:1.72;color:${palette.accentText};font-weight:600;">
               ${escapeHtml(safeHighlight).replace(/\n/g, '<br/>')}
             </div>
           </td>
         </tr>
       </table>`
    : '';

  const safeCtaUrl =
    ctaUrl && /^https?:\/\//i.test(ctaUrl.trim())
      ? ctaUrl.trim()
      : 'https://doctors.alafiyahhospital.com/booking';
  const ctaBlock = ctaText
    ? `<div style="margin:24px 0 18px;text-align:center;">
         <a href="${escapeHtml(safeCtaUrl)}" target="_blank" style="display:inline-block;background:${palette.ctaBg};color:#ffffff;text-decoration:none;font-weight:800;font-size:15.5px;padding:14px 34px;border-radius:999px;box-shadow:0 8px 20px rgba(15,41,66,0.18);">
           ${escapeHtml(ctaText)} →
         </a>
       </div>`
    : '';

  const unsubBlock = unsubscribeUrl
    ? `<p style="margin:14px 0 0;font-size:11.5px;color:#64748b;line-height:1.5;">
         প্রমোশনাল ইমেইল আর না পেতে চাইলে <a href="${escapeHtml(unsubscribeUrl)}" style="color:#5eead4;text-decoration:underline;">এখানে ক্লিক করে আনসাবস্ক্রাইব করুন</a>।
       </p>`
    : '';

  return `<!DOCTYPE html>
<html lang="bn">
<head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width,initial-scale=1.0" /><title>${safeSubject}</title></head>
<body style="margin:0;padding:0;background:#eef3f7;font-family:'Segoe UI','Noto Sans Bengali',Arial,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#eef3f7;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border-radius:20px;overflow:hidden;border:1px solid #dbe4ee;box-shadow:0 16px 40px rgba(15,41,66,0.09);">
          <!-- Top Theme Accent Bar -->
          <tr>
            <td style="height:5px;background:${palette.topBar};font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <!-- Hero Brand Header -->
          <tr>
            <td style="background:${palette.headerBgSolid};background-image:${palette.headerBg};padding:28px 28px 26px;text-align:center;color:#ffffff;">
              <div style="margin:0 auto 14px;width:96px;height:96px;border-radius:22px;background:#ffffff;padding:8px;box-shadow:0 10px 26px rgba(0,0,0,0.26);display:inline-block;">
                <img src="https://doctors.alafiyahhospital.com/pwa-192x192.png" alt="আল-আফিয়াহ হসপিটাল" width="80" height="80" style="display:block;width:80px;height:80px;border-radius:14px;" />
              </div>
              ${badgeHtml}
              ${heroTitleHtml}
              <div style="font-size:${safeHeroTitle ? '14px' : '21px'};font-weight:${safeHeroTitle ? '700' : '800'};color:${safeHeroTitle ? '#e2f8f5' : '#ffffff'};letter-spacing:0.15px;">আল-আফিয়াহ হসপিটাল</div>
              <div style="font-size:12px;color:${palette.subText};margin-top:3px;">এন্ড ডায়াগনস্টিক সেন্টার লিমিটেড • বাকলিয়া এক্সেস রোড, চট্টগ্রাম</div>
            </td>
          </tr>
          <!-- Main Editorial Body -->
          <tr>
            <td style="padding:30px 28px 20px;">
              <p style="margin:0 0 16px;font-size:16.5px;font-weight:800;color:${palette.greetingColor};">আসসালামু আলাইকুম, প্রিয় ${safeName},</p>
              ${paragraphsHtml}
              ${highlightBlock}
              ${ctaBlock}
              <!-- Quick 1-Tap Call & WhatsApp Bar -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:18px 0 6px;border-top:1px dashed #e2e8f0;padding-top:16px;">
                <tr>
                  <td align="center" style="padding:4px;">
                    <a href="tel:01886776512" style="display:inline-block;margin:4px 5px;padding:9px 16px;border-radius:10px;background:#f0fdfa;border:1px solid #99f6e4;color:#0f5132;font-size:13px;font-weight:700;text-decoration:none;">
                      📞 সিরিয়াল: 01886-776512
                    </a>
                    <a href="https://wa.me/8801886776512" target="_blank" style="display:inline-block;margin:4px 5px;padding:9px 16px;border-radius:10px;background:#ecfdf5;border:1px solid #86efac;color:#166534;font-size:13px;font-weight:700;text-decoration:none;">
                      💬 WhatsApp সহায়তা
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- 3-Column Hospital Trust Strip -->
          <tr>
            <td style="padding:0 24px 22px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;">
                <tr>
                  <td width="33.3%" align="center" style="padding:11px 6px;border-right:1px solid #e2e8f0;">
                    <div style="font-size:12px;font-weight:800;color:#0F2942;">২৪/৭ জরুরি</div>
                    <div style="font-size:10.5px;color:#64748b;margin-top:2px;">নারী-পুরুষ পৃথক</div>
                  </td>
                  <td width="33.3%" align="center" style="padding:11px 6px;border-right:1px solid #e2e8f0;">
                    <div style="font-size:12px;font-weight:800;color:#0F2942;">পূর্ণ পর্দায় OT</div>
                    <div style="font-size:10.5px;color:#64748b;margin-top:2px;">অভিজ্ঞ মহিলা ডাক্তার</div>
                  </td>
                  <td width="33.3%" align="center" style="padding:11px 6px;">
                    <div style="font-size:12px;font-weight:800;color:#0F2942;">NICU ও ল্যাব</div>
                    <div style="font-size:10.5px;color:#64748b;margin-top:2px;">হোম স্যাম্পল সেবা</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- Dark Navy Branded Footer -->
          <tr>
            <td style="background:#0F172A;padding:22px 24px;text-align:center;color:#cbd5e1;">
              <div style="font-size:13.5px;font-weight:700;color:#ffffff;">আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার</div>
              <div style="font-size:12px;color:#94a3b8;margin-top:5px;">📍 বাকলিয়া এক্সেস রোড, বাকলিয়া, চট্টগ্রাম</div>
              <div style="font-size:12.5px;color:#e2e8f0;margin-top:8px;font-weight:600;">
                📞 সিরিয়াল: <a href="tel:01886776512" style="color:#5eead4;text-decoration:none;">01886-776512</a>, <a href="tel:01886776513" style="color:#5eead4;text-decoration:none;">01886-776513</a> &nbsp;•&nbsp; ল্যাব: <a href="tel:01898792305" style="color:#5eead4;text-decoration:none;">01898-792305</a>
              </div>
              <div style="margin-top:10px;font-size:12px;">
                <a href="https://doctors.alafiyahhospital.com" style="color:#38bdf8;text-decoration:none;font-weight:700;">ওয়েবসাইট</a>
                &nbsp;·&nbsp;
                <a href="https://www.facebook.com/profile.php?id=61575751396330" style="color:#94a3b8;text-decoration:none;">Facebook</a>
                &nbsp;·&nbsp;
                <a href="https://www.youtube.com/@AL-AFIYAH-HOSPITAL" style="color:#94a3b8;text-decoration:none;">YouTube</a>
              </div>
              ${unsubBlock}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function loadEmailMarketingConfig(db, hospitalId) {
  const snap = await db
    .collection('hospitals')
    .doc(hospitalId)
    .collection('settings')
    .doc('emailMarketing')
    .get()
    .catch(() => null);
  const saved = snap?.exists ? snap.data() || {} : {};
  const validProviders = ['gmail', 'smtp', 'resend', 'brevo'];
  const provider = validProviders.includes(saved.provider)
    ? saved.provider
    : process.env.RESEND_API_KEY
    ? 'resend'
    : process.env.BREVO_API_KEY
    ? 'brevo'
    : 'gmail';
  const apiKey =
    String(saved.apiKey || '').trim() ||
    (provider === 'brevo'
      ? String(process.env.BREVO_API_KEY || '').trim()
      : provider === 'resend'
      ? String(process.env.RESEND_API_KEY || '').trim()
      : String(process.env.GMAIL_APP_PASSWORD || '').trim());
  const fromName = String(saved.fromName || 'আল-আফিয়াহ হসপিটাল').trim();
  const fromEmail =
    String(saved.fromEmail || '').trim() ||
    String(process.env.MARKETING_FROM_EMAIL || '').trim();
  const smtpHost = String(saved.smtpHost || '').trim();
  const smtpPort = Number(saved.smtpPort) || 465;
  const smtpUser = String(saved.smtpUser || '').trim();

  const isConfigured =
    provider === 'smtp'
      ? Boolean(smtpHost && (smtpUser || fromEmail) && apiKey && isValidEmail(fromEmail))
      : Boolean(apiKey && isValidEmail(fromEmail));

  return {
    provider,
    apiKey,
    fromName,
    fromEmail,
    smtpHost,
    smtpPort,
    smtpUser,
    configured: isConfigured,
  };
}

async function sendMarketingEmailViaProvider(config, { toEmail, toName, subject, html, text }) {
  const { provider, apiKey, fromName, fromEmail, smtpHost, smtpPort, smtpUser } = config;
  if (!apiKey || !fromEmail) {
    return { sent: false, reason: 'ইমেইল পাসওয়ার্ড/API Key বা Sender Email সেট করা নেই' };
  }

  try {
    if (provider === 'gmail') {
      const cleanPass = String(apiKey).replace(/\s+/g, '');
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: fromEmail, pass: cleanPass },
      });
      const info = await transporter.sendMail({
        from: `"${fromName}" <${fromEmail}>`,
        to: toName ? `"${toName}" <${toEmail}>` : toEmail,
        subject,
        html,
        text,
      });
      return { sent: true, id: info?.messageId || '' };
    }

    if (provider === 'smtp') {
      const port = Number(smtpPort) || 465;
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port,
        secure: port === 465,
        auth: { user: smtpUser || fromEmail, pass: apiKey },
      });
      const info = await transporter.sendMail({
        from: `"${fromName}" <${fromEmail}>`,
        to: toName ? `"${toName}" <${toEmail}>` : toEmail,
        subject,
        html,
        text,
      });
      return { sent: true, id: info?.messageId || '' };
    }

    if (provider === 'resend') {
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: `${fromName} <${fromEmail}>`,
          to: [toEmail],
          subject,
          html,
          text,
        }),
      });
      const json = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        return { sent: false, reason: json?.message || json?.name || `Resend HTTP ${resp.status}` };
      }
      return { sent: true, id: json?.id || '' };
    }

    // Brevo (Sendinblue) HTTP REST API
    const resp = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        sender: { name: fromName, email: fromEmail },
        to: [{ email: toEmail, name: toName || 'সুধী' }],
        subject,
        htmlContent: html,
        textContent: text,
      }),
    });
    const json = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      return { sent: false, reason: json?.message || `Brevo HTTP ${resp.status}` };
    }
    return { sent: true, id: json?.messageId || '' };
  } catch (err) {
    return { sent: false, reason: err?.message || 'নেটওয়ার্ক ত্রুটি' };
  }
}

// ==================================================
// 📨 GET Handler (Public Campaign Info & Staff Data List)
// ==================================================
async function handleGet(req, res) {
  const action = String(req.query?.action || '').trim();
  const hospitalId = cleanStr(req.query?.hospitalId || DEFAULT_HOSPITAL_ID, 60) || DEFAULT_HOSPITAL_ID;

  // 1) Public campaign metadata for QR / field form (ZERO PII)
  if (action === 'public_campaign') {
    const campaignId = cleanStr(req.query?.id, 100);
    if (!campaignId) {
      return res.status(400).json({ success: false, error: 'ক্যাম্পেইন আইডি প্রয়োজন' });
    }
    const { db } = ensureFirebaseAdmin();
    const snap = await db
      .collection('hospitals')
      .doc(hospitalId)
      .collection('campaigns')
      .doc(campaignId)
      .get();

    if (!snap.exists) {
      return res.status(404).json({ success: false, error: 'ক্যাম্পেইনটি খুঁজে পাওয়া যায়নি' });
    }
    const c = snap.data();
    const status = normalizeCampaignStatus(c.status, c.active !== false);
    return res.status(200).json({
      success: true,
      campaign: {
        id: snap.id,
        title: c.title || '',
        type: c.type || 'general',
        date: c.date || '',
        venue: c.venue || '',
        description: c.description || '',
        status,
        active: status === 'ongoing' || status === 'upcoming',
        autoResultSms: Boolean(c.autoResultSms),
      },
    });
  }

  // 1b) Live Automas SMS Balance Check (Staff Protected)
  if (action === 'sms_balance') {
    const authCheck = await verifyStaffRequest(req, { roles: STAFF_ROLES, hospitalId });
    if (!authCheck.ok) {
      return res.status(authCheck.status).json({ success: false, error: authCheck.error });
    }
    const balanceInfo = await getAutomasBalance();
    return res.status(200).json({ success: true, ...balanceInfo });
  }

  // 1c) Public 1-Click Email Unsubscribe (Anti-spam compliance)
  if (action === 'email_unsubscribe') {
    const uid = cleanStr(req.query?.uid, 120);
    const email = cleanStr(req.query?.email, 160).toLowerCase();
    try {
      const { db } = ensureFirebaseAdmin();
      const usersCol = db.collection('hospitals').doc(hospitalId).collection('users');
      const nowIso = new Date().toISOString();
      if (uid) {
        await usersCol.doc(uid).set(
          { emailMarketingOptOut: true, emailUnsubscribedAt: nowIso },
          { merge: true }
        );
      } else if (email && isValidEmail(email)) {
        const snap = await usersCol.where('email', '==', email).limit(5).get();
        const batch = db.batch();
        snap.docs.forEach((d) =>
          batch.update(d.ref, { emailMarketingOptOut: true, emailUnsubscribedAt: nowIso })
        );
        if (!snap.empty) await batch.commit();
      }
    } catch (err) {
      console.warn('⚠️ Unsubscribe error:', err.message);
    }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(`<!DOCTYPE html>
<html lang="bn"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/><title>আনসাবস্ক্রাইব সম্পন্ন</title></head>
<body style="margin:0;padding:40px 16px;background:#f1f5f9;font-family:system-ui,sans-serif;text-align:center;color:#0f172a;">
  <div style="max-width:440px;margin:0 auto;background:#fff;border-radius:18px;padding:32px 24px;border:1px solid #e2e8f0;box-shadow:0 12px 30px rgba(15,41,66,0.08);">
    <div style="font-size:40px;margin-bottom:10px;">✅</div>
    <h2 style="margin:0 0 8px;color:#0F2942;">আনসাবস্ক্রাইব সম্পন্ন হয়েছে</h2>
    <p style="margin:0 0 18px;font-size:14px;color:#475569;line-height:1.6;">আপনার ইমেইলটি আল-আফিয়াহ হসপিটালের প্রমোশনাল মেইলিং তালিকা থেকে সরিয়ে নেওয়া হয়েছে।</p>
    <a href="https://doctors.alafiyahhospital.com" style="display:inline-block;background:#0D7C73;color:#fff;text-decoration:none;font-weight:700;padding:10px 20px;border-radius:999px;font-size:14px;">ওয়েবসাইটে ফিরে যান</a>
  </div>
</body></html>`);
  }

  // 1d) Email Marketing Audience + Config + Campaign Logs (Staff Protected)
  if (action === 'email_audience') {
    const authCheck = await verifyStaffRequest(req, { roles: STAFF_ROLES, hospitalId });
    if (!authCheck.ok) {
      return res.status(authCheck.status).json({ success: false, error: authCheck.error });
    }
    const { db } = ensureFirebaseAdmin();
    const hRef = db.collection('hospitals').doc(hospitalId);
    const [usersSnap, config, logsSnap] = await Promise.all([
      hRef.collection('users').get(),
      loadEmailMarketingConfig(db, hospitalId),
      hRef.collection('emailCampaignLogs').orderBy('createdAt', 'desc').limit(25).get().catch(() => null),
    ]);

    const viewerIsSuper =
      authCheck.user?.role === 'super-admin' || authCheck.user?.role === 'super_admin';
    const seenEmails = new Set();
    const subscribers = [];
    usersSnap.docs.forEach((docSnap) => {
      const u = docSnap.data() || {};
      const roleLower = cleanStr(u.role || 'patient', 30).toLowerCase();
      // 🕵️ Hide Super Admin accounts from regular Admin email audience lists
      if (!viewerIsSuper && (roleLower === 'super-admin' || roleLower === 'super_admin')) return;
      const email = String(u.email || '').trim().toLowerCase();
      if (!email || !isValidEmail(email)) return;
      // Skip synthetic internal phone-only placeholders
      if (email.endsWith('@phone.alafiyah.local') || email.endsWith('@alafiyah.local')) return;
      if (seenEmails.has(email)) return;
      seenEmails.add(email);
      subscribers.push({
        id: docSnap.id,
        name: cleanStr(u.name || u.displayName || '', 80) || 'সম্মানিত গ্রাহক',
        email,
        phone: cleanStr(u.mobile || u.phone || '', 24),
        role: roleLower,
        optedOut: Boolean(u.emailMarketingOptOut),
        createdAt: toIsoDateOrder(u.createdAt),
      });
    });

    subscribers.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

    const logs = logsSnap ? logsSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : [];

    return res.status(200).json({
      success: true,
      subscribers,
      config: {
        configured: config.configured,
        provider: config.provider,
        fromName: config.fromName,
        fromEmail: config.fromEmail,
        smtpHost: config.smtpHost || '',
        smtpPort: config.smtpPort || 465,
        smtpUser: config.smtpUser || '',
        hasApiKey: Boolean(config.apiKey),
      },
      logs,
    });
  }

  // 2) Staff dashboard list_data (campaigns + leads/blood members + SMS logs + custom templates)
  if (action === 'list_data') {
    const authCheck = await verifyStaffRequest(req, { roles: STAFF_ROLES, hospitalId });
    if (!authCheck.ok) {
      return res.status(authCheck.status).json({ success: false, error: authCheck.error });
    }

    const moduleType = String(req.query?.module || 'general').trim();
    const campType = getCampaignType(moduleType);
    const colName = getCollectionName(moduleType);
    const isBlood = campType === 'blood_grouping';
    const tplModule = isBlood ? 'blood' : 'general';

    const { db } = ensureFirebaseAdmin();
    const hRef = db.collection('hospitals').doc(hospitalId);

    const [campSnap, leadsSnap, logsSnap, tplSnap] = await Promise.all([
      hRef.collection('campaigns').where('type', '==', campType).get(),
      hRef.collection(colName).limit(5000).get(),
      hRef.collection('smsCampaignLogs').limit(120).get(),
      hRef.collection('smsTemplates').where('module', '==', tplModule).get(),
    ]);

    const campaigns = campSnap.docs
      .map((d) => {
        const raw = d.data();
        const status = normalizeCampaignStatus(raw.status, raw.active !== false);
        return { id: d.id, ...raw, status, active: status === 'ongoing' || status === 'upcoming' };
      })
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

    const leads = leadsSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

    const bloodChannels = ['blood_marketing', 'blood_result', 'blood_emergency'];
    const logs = logsSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .filter((log) => (isBlood ? bloodChannels.includes(log.channelType) : !bloodChannels.includes(log.channelType)))
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
      .slice(0, 50);

    const customTemplates = tplSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

    return res.status(200).json({
      success: true,
      smsGatewayReady: Boolean(process.env.AUTOMAS_API_KEY),
      senderId: process.env.AUTOMAS_SENDER_ID || 'AL AFIYAH',
      campaigns,
      leads,
      logs,
      customTemplates,
    });
  }

  return res.status(400).json({ success: false, error: 'Unsupported GET action' });
}

// ==================================================
// 🚀 POST Handler
// ==================================================
export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      return await handleGet(req, res);
    }

    if (req.method !== 'POST') {
      return res.status(405).json({ success: false, error: 'Method not allowed' });
    }

    const body = req.body || {};
    const action = String(body.action || 'push_promo').trim();
    const hospitalId = cleanStr(body.hospitalId || DEFAULT_HOSPITAL_ID, 60) || DEFAULT_HOSPITAL_ID;

    // --------------------------------------------------
    // 1. Legacy Push + In-App Promotional Notification (PromoManager.jsx)
    // --------------------------------------------------
    if (action === 'push_promo') {
      const { title, body: msgBody } = body;
      if (!title || !msgBody) {
        return res.status(400).json({ success: false, error: 'Title ও Body আবশ্যক' });
      }

      const authCheck = await verifyStaffRequest(req, { roles: ADMIN_ROLES, hospitalId });
      if (!authCheck.ok) {
        return res.status(authCheck.status).json({ success: false, error: authCheck.error });
      }

      const { db } = ensureFirebaseAdmin();
      const usersSnap = await db
        .collection('hospitals')
        .doc(hospitalId)
        .collection('users')
        .where('approved', '==', true)
        .get();

      let inAppCount = 0;
      let pushCount = 0;

      const tasks = usersSnap.docs.map(async (userDoc) => {
        const u = userDoc.data();
        if (u.isActive === false || STAFF_ROLES.includes(u.role)) return;

        await saveInAppNotification(
          userDoc.id,
          { title: title.trim(), body: msgBody.trim(), type: 'promo' },
          { isPromo: true },
          hospitalId
        );
        inAppCount++;

        const tokens = Array.isArray(u.fcmTokens)
          ? u.fcmTokens.map((t) => (typeof t === 'string' ? t : t?.token)).filter(Boolean)
          : u.fcmToken
          ? [u.fcmToken]
          : [];

        if (tokens.length > 0) {
          const pushResults = await Promise.allSettled(
            tokens.map((token) =>
              sendToDevice(
                token,
                { title: title.trim(), body: msgBody.trim() },
                { type: 'PROMO', url: '/' }
              ).then(async (r) => {
                if (r.invalidToken) {
                  await userDoc.ref.update({ fcmTokens: FieldValue.arrayRemove(token) }).catch(() => {});
                }
                return r;
              })
            )
          );
          pushCount += pushResults.filter((r) => r.status === 'fulfilled' && r.value?.success).length;
        }
      });

      await Promise.allSettled(tasks);

      return res.status(200).json({
        success: true,
        sent: inAppCount,
        pushSent: pushCount,
      });
    }

    // --------------------------------------------------
    // 2. Public QR / Field Staff Campaign Registration (Zero Login Required)
    // --------------------------------------------------
    if (action === 'public_register') {
      const campaignId = cleanStr(body.campaignId, 100);
      const leadType = body.leadType === 'blood_grouping' ? 'blood_grouping' : 'general';
      const data = body.data || {};

      if (!campaignId) {
        return res.status(400).json({ success: false, error: 'ক্যাম্পেইন আইডি সঠিক নয়' });
      }

      const name = cleanStr(data.name, 100);
      const mobile = normalizeBDMobileServer(data.mobile);
      const address = cleanStr(data.address, 220);
      const age = parseAge(data.age);

      if (name.length < 2) {
        return res.status(400).json({ success: false, error: 'সঠিক নাম লিখুন (কমপক্ষে ২ অক্ষর)' });
      }
      if (!mobile) {
        return res.status(400).json({ success: false, error: 'সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 018XXXXXXXX)' });
      }
      if (address.length < 2) {
        return res.status(400).json({ success: false, error: 'ঠিকানা বা এলাকার নাম লিখুন' });
      }

      const { db } = ensureFirebaseAdmin();
      const hRef = db.collection('hospitals').doc(hospitalId);
      const campRef = hRef.collection('campaigns').doc(campaignId);
      const campSnap = await campRef.get();

      if (!campSnap.exists) {
        return res.status(404).json({ success: false, error: 'ক্যাম্পেইনটি পাওয়া যায়নি' });
      }
      const camp = campSnap.data();
      const campStatus = normalizeCampaignStatus(camp.status, camp.active !== false);
      if (campStatus === 'completed') {
        return res.status(400).json({ success: false, error: 'এই ক্যাম্পেইনটি ইতিমধ্যেই সম্পন্ন হয়েছে' });
      }
      if (campStatus === 'pending') {
        return res.status(400).json({ success: false, error: 'এই ক্যাম্পেইনটি এখনো শুরু হয়নি (পেন্ডিং অবস্থায় আছে)' });
      }
      if ((camp.type || 'general') !== leadType) {
        return res.status(400).json({ success: false, error: 'ক্যাম্পেইনের ধরন মেলেনি' });
      }

      const colName = getCollectionName(leadType);
      const docId = `${campaignId}__${mobile}`;
      const leadRef = hRef.collection(colName).doc(docId);
      const existingSnap = await leadRef.get();
      const now = new Date().toISOString();
      const area = cleanStr(data.area, 80) || extractAreaFromAddress(address);

      const baseRecord = {
        name,
        age,
        mobile,
        address,
        area,
        campaignId,
        campaignName: camp.title || '',
        source: 'qr_form',
        smsOptOut: existingSnap.exists ? Boolean(existingSnap.data()?.smsOptOut) : false,
        updatedAt: now,
        createdAt: existingSnap.exists ? existingSnap.data()?.createdAt || now : now,
      };

      let resultSmsSent = false;
      let resultSmsError = null;

      if (leadType === 'blood_grouping') {
        const bloodGroup = normalizeBloodGroup(data.bloodGroup);
        const gender = ['male', 'female', 'other'].includes(data.gender) ? data.gender : '';
        const willingDonor = Boolean(data.willingDonor);
        const lastDonatedDate = /^\d{4}-\d{2}-\d{2}$/.test(String(data.lastDonatedDate || ''))
          ? String(data.lastDonatedDate)
          : '';
        const prevData = existingSnap.exists ? existingSnap.data() : {};

        Object.assign(baseRecord, {
          bloodGroup,
          gender,
          willingDonor,
          lastDonatedDate,
          resultSmsSent: Boolean(prevData?.resultSmsSent),
          resultSmsSentAt: prevData?.resultSmsSentAt || '',
        });

        await leadRef.set(baseRecord, { merge: true });

        // Auto-send blood group result SMS if enabled on campaign & blood group known & not sent yet
        if (
          camp.autoResultSms === true &&
          KNOWN_BLOOD_GROUPS.includes(bloodGroup) &&
          !prevData?.resultSmsSent
        ) {
          const smsMsg = camp.autoResultSmsTemplate
            ? renderTemplate(camp.autoResultSmsTemplate, baseRecord)
            : buildDefaultBloodResultSms(name, bloodGroup);
          const smsRes = await sendSMS(mobile, smsMsg);
          if (smsRes.sent) {
            resultSmsSent = true;
            baseRecord.resultSmsSent = true;
            baseRecord.resultSmsSentAt = now;
            await leadRef.update({ resultSmsSent: true, resultSmsSentAt: now }).catch(() => {});
          } else {
            resultSmsError = smsRes.reason || 'SMS failed';
          }
        }
      } else {
        await leadRef.set(baseRecord, { merge: true });
      }

      if (!existingSnap.exists) {
        await campRef.update({
          participantCount: FieldValue.increment(1),
          updatedAt: now,
        }).catch(() => {});
      }

      return res.status(200).json({
        success: true,
        id: docId,
        isUpdate: existingSnap.exists,
        record: {
          name: baseRecord.name,
          age: baseRecord.age,
          mobile: baseRecord.mobile,
          address: baseRecord.address,
          bloodGroup: baseRecord.bloodGroup || null,
          campaignName: baseRecord.campaignName,
        },
        resultSmsSent,
        resultSmsError,
      });
    }

    // ==================================================
    // 🔐 All actions below require authenticated Staff / Admin
    // ==================================================
    const requiresAdmin = action === 'delete_campaign' || (action === 'send_sms_batch' && (body.recipients?.length || 0) > 1);
    const authCheck = await verifyStaffRequest(req, {
      roles: requiresAdmin ? ADMIN_ROLES : STAFF_ROLES,
      hospitalId,
    });
    if (!authCheck.ok) {
      return res.status(authCheck.status).json({ success: false, error: authCheck.error });
    }

    const { db } = ensureFirebaseAdmin();
    const hRef = db.collection('hospitals').doc(hospitalId);
    const staffName = authCheck.user.name || authCheck.user.email || 'Staff';
    const now = new Date().toISOString();

    // --------------------------------------------------
    // 3. Save (Create / Update) Campaign
    // --------------------------------------------------
    if (action === 'save_campaign') {
      const c = body.campaign || {};
      const title = cleanStr(c.title, 140);
      if (title.length < 3) {
        return res.status(400).json({ success: false, error: 'ক্যাম্পেইনের নাম লিখুন (কমপক্ষে ৩ অক্ষর)' });
      }
      const type = c.type === 'blood_grouping' ? 'blood_grouping' : 'general';
      const prefix = type === 'blood_grouping' ? 'blood' : 'camp';
      const docId = cleanStr(c.id, 100) || slugifyId(prefix, title);
      const ref = hRef.collection('campaigns').doc(docId);
      const existing = await ref.get();

      const status = normalizeCampaignStatus(c.status, c.active !== false);
      const payload = {
        title,
        type,
        date: cleanStr(c.date, 30),
        venue: cleanStr(c.venue, 160),
        description: cleanStr(c.description, 400),
        status,
        active: status === 'ongoing' || status === 'upcoming',
        autoResultSms: type === 'blood_grouping' ? Boolean(c.autoResultSms) : false,
        autoResultSmsTemplate: type === 'blood_grouping' ? cleanStr(c.autoResultSmsTemplate, 400) : '',
        updatedAt: now,
        updatedBy: authCheck.user.uid,
        updatedByName: staffName,
      };
      if (!existing.exists) {
        payload.createdAt = now;
        payload.createdBy = authCheck.user.uid;
        payload.participantCount = 0;
      }

      await ref.set(payload, { merge: true });
      const finalDoc = await ref.get();
      return res.status(200).json({
        success: true,
        campaign: { id: finalDoc.id, ...finalDoc.data() },
      });
    }

    // --------------------------------------------------
    // 3b. Quick Update Campaign Status (ongoing / upcoming / pending / completed)
    // --------------------------------------------------
    if (action === 'update_campaign_status') {
      const campaignId = cleanStr(body.campaignId, 100);
      const status = normalizeCampaignStatus(body.status, true);
      if (!campaignId) {
        return res.status(400).json({ success: false, error: 'campaignId প্রয়োজন' });
      }
      const active = status === 'ongoing' || status === 'upcoming';
      await hRef.collection('campaigns').doc(campaignId).update({
        status,
        active,
        updatedAt: now,
        updatedBy: authCheck.user.uid,
        updatedByName: staffName,
      });
      return res.status(200).json({ success: true, campaignId, status, active });
    }

    // --------------------------------------------------
    // 4. Delete Campaign
    // --------------------------------------------------
    if (action === 'delete_campaign') {
      const campaignId = cleanStr(body.campaignId, 100);
      if (!campaignId) {
        return res.status(400).json({ success: false, error: 'campaignId প্রয়োজন' });
      }
      await hRef.collection('campaigns').doc(campaignId).delete();
      return res.status(200).json({ success: true });
    }

    // --------------------------------------------------
    // 5. Save Single Lead / Blood Camp Member (+ optional instant Result SMS)
    // --------------------------------------------------
    if (action === 'save_lead') {
      const moduleType = body.module === 'blood' ? 'blood' : 'general';
      const colName = getCollectionName(moduleType);
      const d = body.lead || {};
      const name = cleanStr(d.name, 100);
      const mobile = normalizeBDMobileServer(d.mobile);
      const address = cleanStr(d.address, 220);
      const age = parseAge(d.age);

      if (name.length < 2) {
        return res.status(400).json({ success: false, error: 'নাম লিখুন (কমপক্ষে ২ অক্ষর)' });
      }
      if (!mobile) {
        return res.status(400).json({ success: false, error: 'সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন (01XXXXXXXXX)' });
      }

      const campaignId = cleanStr(d.campaignId || 'manual', 100) || 'manual';
      const campaignName = cleanStr(d.campaignName || (moduleType === 'blood' ? 'সরাসরি ব্লাড এন্ট্রি' : 'সরাসরি এন্ট্রি'), 140);
      const docId = cleanStr(d.id, 140) || `${campaignId}__${mobile}`;
      const ref = hRef.collection(colName).doc(docId);
      const existing = await ref.get();
      const prev = existing.exists ? existing.data() : {};

      const payload = {
        name,
        age,
        mobile,
        address,
        area: cleanStr(d.area, 80) || extractAreaFromAddress(address),
        campaignId,
        campaignName,
        notes: cleanStr(d.notes, 250),
        source: existing.exists ? prev.source || 'admin' : 'admin',
        smsOptOut: d.smsOptOut !== undefined ? Boolean(d.smsOptOut) : Boolean(prev.smsOptOut),
        updatedAt: now,
        updatedBy: authCheck.user.uid,
        createdAt: existing.exists ? prev.createdAt || now : now,
      };

      let resultSmsSent = false;
      let resultSmsError = null;

      if (moduleType === 'blood') {
        const bloodGroup = normalizeBloodGroup(d.bloodGroup);
        payload.bloodGroup = bloodGroup;
        payload.gender = ['male', 'female', 'other'].includes(d.gender) ? d.gender : '';
        payload.willingDonor = d.willingDonor !== undefined ? Boolean(d.willingDonor) : Boolean(prev.willingDonor);
        payload.lastDonatedDate = /^\d{4}-\d{2}-\d{2}$/.test(String(d.lastDonatedDate || ''))
          ? String(d.lastDonatedDate)
          : '';
        payload.resultSmsSent = Boolean(prev.resultSmsSent);
        payload.resultSmsSentAt = prev.resultSmsSentAt || '';

        await ref.set(payload, { merge: true });

        if (body.sendResultSmsNow === true && KNOWN_BLOOD_GROUPS.includes(bloodGroup)) {
          const smsMsg = body.customSmsMessage
            ? renderTemplate(body.customSmsMessage, payload)
            : buildDefaultBloodResultSms(name, bloodGroup);
          const smsRes = await sendSMS(mobile, smsMsg);
          if (smsRes.sent) {
            resultSmsSent = true;
            payload.resultSmsSent = true;
            payload.resultSmsSentAt = now;
            await ref.update({ resultSmsSent: true, resultSmsSentAt: now }).catch(() => {});
            await hRef.collection('smsCampaignLogs').add({
              channelType: 'blood_result',
              campaignId,
              campaignName,
              message: smsMsg,
              encoding: /[^\x20-\x7E\r\n\t]/.test(smsMsg) ? 'unicode' : 'text',
              totalRecipients: 1,
              sentCount: 1,
              failedCount: 0,
              sentBy: authCheck.user.uid,
              sentByName: staffName,
              createdAt: now,
            }).catch(() => {});
          } else {
            resultSmsError = smsRes.reason || 'SMS পাঠানো যায়নি';
          }
        }
      } else {
        await ref.set(payload, { merge: true });
      }

      if (!existing.exists && campaignId !== 'manual') {
        await hRef.collection('campaigns').doc(campaignId).update({
          participantCount: FieldValue.increment(1),
          updatedAt: now,
        }).catch(() => {});
      }

      return res.status(200).json({
        success: true,
        lead: { id: docId, ...payload },
        isUpdate: existing.exists,
        resultSmsSent,
        resultSmsError,
      });
    }

    // --------------------------------------------------
    // 6. Delete Leads / Blood Members
    // --------------------------------------------------
    if (action === 'delete_leads') {
      const moduleType = body.module === 'blood' ? 'blood' : 'general';
      const colName = getCollectionName(moduleType);
      const ids = Array.isArray(body.ids) ? body.ids.map((x) => cleanStr(x, 140)).filter(Boolean).slice(0, 200) : [];
      if (ids.length === 0) {
        return res.status(400).json({ success: false, error: 'ডিলিট করার জন্য আইডি প্রয়োজন' });
      }

      const batch = db.batch();
      ids.forEach((id) => {
        batch.delete(hRef.collection(colName).doc(id));
      });
      await batch.commit();
      return res.status(200).json({ success: true, deleted: ids.length });
    }

    // --------------------------------------------------
    // 7. Toggle SMS Opt-Out
    // --------------------------------------------------
    if (action === 'toggle_optout') {
      const moduleType = body.module === 'blood' ? 'blood' : 'general';
      const colName = getCollectionName(moduleType);
      const id = cleanStr(body.id, 140);
      if (!id) {
        return res.status(400).json({ success: false, error: 'আইডি প্রয়োজন' });
      }
      const smsOptOut = Boolean(body.smsOptOut);
      await hRef.collection(colName).doc(id).update({ smsOptOut, updatedAt: now });
      return res.status(200).json({ success: true, id, smsOptOut });
    }

    // --------------------------------------------------
    // 7b. Toggle Blood Donor Status (1-Click Donor Selection)
    // --------------------------------------------------
    if (action === 'toggle_donor') {
      const id = cleanStr(body.id, 140);
      if (!id) {
        return res.status(400).json({ success: false, error: 'আইডি প্রয়োজন' });
      }
      const willingDonor = Boolean(body.willingDonor);
      await hRef.collection('bloodCampMembers').doc(id).update({
        willingDonor,
        updatedAt: now,
        updatedBy: authCheck.user.uid,
      });
      return res.status(200).json({ success: true, id, willingDonor });
    }

    // --------------------------------------------------
    // 7c. Mark Blood Donation Completed (1-Click 90-Day Cooldown + History)
    // --------------------------------------------------
    if (action === 'mark_donated') {
      const id = cleanStr(body.id, 140);
      if (!id) {
        return res.status(400).json({ success: false, error: 'সদস্যের আইডি প্রয়োজন' });
      }
      const bdNow = new Date(Date.now() + 6 * 60 * 60 * 1000);
      const todayBD = `${bdNow.getUTCFullYear()}-${String(bdNow.getUTCMonth() + 1).padStart(2, '0')}-${String(bdNow.getUTCDate()).padStart(2, '0')}`;
      const donatedDate = /^\d{4}-\d{2}-\d{2}$/.test(String(body.donatedDate || ''))
        ? String(body.donatedDate)
        : todayBD;

      const ref = hRef.collection('bloodCampMembers').doc(id);
      const snap = await ref.get();
      if (!snap.exists) {
        return res.status(404).json({ success: false, error: 'সদস্য পাওয়া যায়নি' });
      }
      const prev = snap.data();
      const nextCount = (parseInt(prev.donationCount, 10) || 0) + 1;
      const prevHistory = Array.isArray(prev.donationHistory) ? prev.donationHistory : [];
      const nextHistory = [donatedDate, ...prevHistory.filter((d) => d !== donatedDate)].slice(0, 20);

      await ref.update({
        willingDonor: true,
        lastDonatedDate: donatedDate,
        donationCount: nextCount,
        donationHistory: nextHistory,
        updatedAt: now,
        updatedBy: authCheck.user.uid,
      });

      return res.status(200).json({
        success: true,
        id,
        lastDonatedDate: donatedDate,
        donationCount: nextCount,
        donationHistory: nextHistory,
        willingDonor: true,
      });
    }

    // --------------------------------------------------
    // 7d. Lab Mode Quick Blood Group Update (+ Optional Instant Result SMS)
    // --------------------------------------------------
    if (action === 'quick_update_blood_group') {
      const id = cleanStr(body.id, 140);
      const bloodGroup = normalizeBloodGroup(body.bloodGroup);
      const sendResultSmsNow = Boolean(body.sendResultSmsNow);

      if (!id) {
        return res.status(400).json({ success: false, error: 'সদস্যের আইডি প্রয়োজন' });
      }
      if (!KNOWN_BLOOD_GROUPS.includes(bloodGroup)) {
        return res.status(400).json({ success: false, error: 'সঠিক ব্লাড গ্রুপ নির্বাচন করুন' });
      }

      const ref = hRef.collection('bloodCampMembers').doc(id);
      const snap = await ref.get();
      if (!snap.exists) {
        return res.status(404).json({ success: false, error: 'সদস্য খুঁজে পাওয়া যায়নি' });
      }

      const member = { id: snap.id, ...snap.data(), bloodGroup };
      const updates = {
        bloodGroup,
        updatedAt: now,
        updatedBy: authCheck.user.uid,
      };

      let resultSmsSent = false;
      let resultSmsError = null;

      if (sendResultSmsNow && member.mobile && !member.smsOptOut) {
        const smsMsg = body.customSmsMessage
          ? renderTemplate(body.customSmsMessage, member)
          : buildDefaultBloodResultSms(member.name, bloodGroup);
        const smsRes = await sendSMS(member.mobile, smsMsg);
        if (smsRes.sent) {
          resultSmsSent = true;
          updates.resultSmsSent = true;
          updates.resultSmsSentAt = now;
          await hRef.collection('smsCampaignLogs').add({
            channelType: 'blood_result',
            campaignId: member.campaignId || '',
            campaignName: member.campaignName || 'ল্যাব কুইক-আপডেট',
            bloodGroupFilter: bloodGroup,
            filterSummary: `ল্যাব মোড (${member.name})`,
            message: smsMsg,
            encoding: /[^\x20-\x7E\r\n\t]/.test(smsMsg) ? 'unicode' : 'text',
            smsParts: 1,
            totalRecipients: 1,
            sentCount: 1,
            failedCount: 0,
            estimatedCredits: 1,
            sentBy: authCheck.user.uid,
            sentByName: staffName,
            createdAt: now,
          }).catch(() => {});
        } else {
          resultSmsError = smsRes.reason || 'SMS ব্যর্থ';
        }
      }

      await ref.update(updates);

      return res.status(200).json({
        success: true,
        member: { ...member, ...updates },
        resultSmsSent,
        resultSmsError,
      });
    }

    // --------------------------------------------------
    // 7e. Save & Delete Reusable Custom SMS Templates
    // --------------------------------------------------
    if (action === 'save_sms_template') {
      const moduleType = body.module === 'blood' ? 'blood' : 'general';
      const label = cleanStr(body.label, 80);
      const text = cleanStr(body.text, 800);
      if (label.length < 2) {
        return res.status(400).json({ success: false, error: 'টেমপ্লেটের নাম লিখুন (কমপক্ষে ২ অক্ষর)' });
      }
      if (text.length < 4) {
        return res.status(400).json({ success: false, error: 'টেমপ্লেটের মেসেজ লিখুন' });
      }
      const tplId = cleanStr(body.id, 100) || `tpl_${Date.now().toString(36)}`;
      const payload = {
        module: moduleType,
        label,
        text,
        updatedAt: now,
        createdAt: now,
        createdBy: authCheck.user.uid,
        createdByName: staffName,
      };
      await hRef.collection('smsTemplates').doc(tplId).set(payload, { merge: true });
      return res.status(200).json({ success: true, template: { id: tplId, ...payload } });
    }

    if (action === 'delete_sms_template') {
      const id = cleanStr(body.id, 100);
      if (!id) {
        return res.status(400).json({ success: false, error: 'টেমপ্লেট আইডি প্রয়োজন' });
      }
      await hRef.collection('smsTemplates').doc(id).delete();
      return res.status(200).json({ success: true, id });
    }

    // --------------------------------------------------
    // 7f. Sync Unique Serial (Appointments) & Diagnostic Patients into SMS CRM
    // --------------------------------------------------
    if (action === 'sync_serial_patients') {
      const includeDiagnostic = body.includeDiagnostic !== false;
      const includeCancelled = Boolean(body.includeCancelled);

      const [apptSnap, diagSnap] = await Promise.all([
        hRef.collection('appointments').limit(5000).get(),
        includeDiagnostic
          ? hRef.collection('diagnosticBookings').limit(2500).get()
          : Promise.resolve({ docs: [] }),
      ]);

      // Sort chronologically oldest -> newest so latest non-empty details win
      const appts = apptSnap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) =>
          (a.bookingDate || toIsoDateOrder(a.timestamp) || toIsoDateOrder(a.createdAt)).localeCompare(
            b.bookingDate || toIsoDateOrder(b.timestamp) || toIsoDateOrder(b.createdAt)
          )
        );

      const diags = diagSnap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) =>
          (toIsoDateOrder(a.createdAt) || '').localeCompare(toIsoDateOrder(b.createdAt) || '')
        );

      const uniqueMap = new Map();
      let skippedCancelled = 0;
      let skippedInvalid = 0;

      for (const a of appts) {
        if (!includeCancelled && a.status === 'cancelled') {
          skippedCancelled++;
          continue;
        }
        const mobile = normalizeBDMobileServer(a.mobile);
        const name = cleanStr(a.name || a.nameEn || '', 100);
        if (!mobile || name.length < 2) {
          skippedInvalid++;
          continue;
        }
        const loc = extractPatientLocationFields(a);
        const age = parseAge(a.age);
        const dept = cleanStr(a.doctorDept || a.department || '', 90);
        const docName = cleanStr(a.doctorName || a.doctorNameEn || '', 100);
        const visitDate = cleanStr(a.bookingDate || toIsoDateOrder(a.timestamp).slice(0, 10), 20);

        const prev = uniqueMap.get(mobile);
        if (!prev) {
          uniqueMap.set(mobile, {
            mobile,
            name,
            age,
            address: loc.address,
            area: loc.area,
            thana: loc.thana,
            district: loc.district,
            department: dept,
            departments: dept ? [dept] : [],
            lastDoctorName: docName,
            lastVisitDate: visitDate,
            visitCount: 1,
            hasAppointment: true,
            hasDiagnostic: false,
            firstSeenAt: toIsoDateOrder(a.timestamp) || toIsoDateOrder(a.createdAt) || now,
          });
        } else {
          prev.name = name || prev.name;
          if (age !== '') prev.age = age;
          if (loc.address) prev.address = loc.address;
          if (loc.area) prev.area = loc.area;
          if (loc.thana) prev.thana = loc.thana;
          if (loc.district) prev.district = loc.district;
          if (dept) {
            prev.department = dept;
            if (!prev.departments.includes(dept)) prev.departments.push(dept);
          }
          if (docName) prev.lastDoctorName = docName;
          if (visitDate && visitDate >= (prev.lastVisitDate || '')) prev.lastVisitDate = visitDate;
          prev.visitCount += 1;
          prev.hasAppointment = true;
        }
      }

      for (const dg of diags) {
        if (!includeCancelled && dg.status === 'cancelled') continue;
        const mobile = normalizeBDMobileServer(dg.mobile);
        const name = cleanStr(dg.patientName || dg.name || '', 100);
        if (!mobile || name.length < 2) continue;

        const loc = extractPatientLocationFields(dg);
        const age = parseAge(dg.age);
        const diagLabel = cleanStr(dg.serviceName || dg.packageName || 'ডায়াগনস্টিক ও ল্যাব', 90);
        const visitDate = cleanStr(dg.preferredDate || toIsoDateOrder(dg.createdAt).slice(0, 10), 20);

        const prev = uniqueMap.get(mobile);
        if (!prev) {
          uniqueMap.set(mobile, {
            mobile,
            name,
            age,
            address: loc.address,
            area: loc.area,
            thana: loc.thana,
            district: loc.district,
            department: 'ডায়াগনস্টিক ও ল্যাব',
            departments: ['ডায়াগনস্টিক ও ল্যাব'],
            lastDoctorName: diagLabel,
            lastVisitDate: visitDate,
            visitCount: 1,
            hasAppointment: false,
            hasDiagnostic: true,
            firstSeenAt: toIsoDateOrder(dg.createdAt) || now,
          });
        } else {
          if (!prev.address && loc.address) prev.address = loc.address;
          if (!prev.area && loc.area) prev.area = loc.area;
          if (!prev.thana && loc.thana) prev.thana = loc.thana;
          if (!prev.district && loc.district) prev.district = loc.district;
          if (prev.age === '' && age !== '') prev.age = age;
          if (!prev.departments.includes('ডায়াগনস্টিক ও ল্যাব')) {
            prev.departments.push('ডায়াগনস্টিক ও ল্যাব');
          }
          prev.visitCount += 1;
          prev.hasDiagnostic = true;
        }
      }

      const entries = Array.from(uniqueMap.values());
      let imported = 0;
      let updated = 0;
      let serialUniqueCount = 0;
      let diagnosticOnlyCount = 0;

      // Process in safe chunks of 200 (getAll + writeBatch)
      const CHUNK = 200;
      for (let i = 0; i < entries.length; i += CHUNK) {
        const slice = entries.slice(i, i + CHUNK);
        const refs = slice.map((item) => {
          const prefix = item.hasAppointment ? 'serial_sync' : 'diagnostic_sync';
          return hRef.collection('campaignLeads').doc(`${prefix}__${item.mobile}`);
        });

        const existingSnaps = await db.getAll(...refs);
        const batch = db.batch();

        slice.forEach((item, idx) => {
          const snap = existingSnaps[idx];
          const prevDoc = snap.exists ? snap.data() : {};
          const isSerial = item.hasAppointment;
          if (isSerial) serialUniqueCount++;
          else diagnosticOnlyCount++;

          const payload = {
            name: item.name,
            age: item.age,
            mobile: item.mobile,
            address: item.address,
            area: item.area,
            thana: item.thana,
            district: item.district,
            department: item.department,
            departments: item.departments.slice(0, 10),
            lastDoctorName: item.lastDoctorName,
            lastVisitDate: item.lastVisitDate,
            visitCount: item.visitCount,
            campaignId: isSerial ? 'serial_sync' : 'diagnostic_sync',
            campaignName: isSerial ? 'অনলাইন সিরিয়াল রোগী' : 'ডায়াগনস্টিক বুকিং রোগী',
            source: isSerial ? 'serial_sync' : 'diagnostic_sync',
            smsOptOut: snap.exists ? Boolean(prevDoc.smsOptOut) : false,
            updatedAt: now,
            updatedBy: authCheck.user.uid,
            createdAt: snap.exists ? prevDoc.createdAt || item.firstSeenAt || now : item.firstSeenAt || now,
          };

          batch.set(refs[idx], payload, { merge: true });
          if (snap.exists) updated++;
          else imported++;
        });

        await batch.commit();
      }

      return res.status(200).json({
        success: true,
        scannedAppointments: appts.length,
        scannedDiagnostics: diags.length,
        uniqueTotal: entries.length,
        serialUniqueCount,
        diagnosticOnlyCount,
        imported,
        updated,
        skippedCancelled,
        skippedInvalid,
      });
    }

    // --------------------------------------------------
    // 8. Bulk CSV / Excel Import (Up to 250 rows per chunk via writeBatch)
    // --------------------------------------------------
    if (action === 'bulk_import') {
      const moduleType = body.module === 'blood' ? 'blood' : 'general';
      const colName = getCollectionName(moduleType);
      const rows = Array.isArray(body.rows) ? body.rows.slice(0, 250) : [];
      const campaignId = cleanStr(body.campaignId || 'csv_import', 100) || 'csv_import';
      const campaignName = cleanStr(body.campaignName || 'CSV ইমপোর্ট', 140);
      const overwriteDuplicates = Boolean(body.overwriteDuplicates);

      if (rows.length === 0) {
        return res.status(400).json({ success: false, error: 'ইমপোর্ট করার মতো কোনো ডাটা নেই' });
      }

      // Deduplicate inside incoming chunk by mobile
      const uniqueMap = new Map();
      let invalidCount = 0;

      for (const r of rows) {
        const mobile = normalizeBDMobileServer(r.mobile);
        const name = cleanStr(r.name, 100);
        if (!mobile || name.length < 2) {
          invalidCount++;
          continue;
        }
        const docId = `${campaignId}__${mobile}`;
        if (!uniqueMap.has(docId)) {
          const address = cleanStr(r.address, 220);
          const item = {
            docId,
            name,
            age: parseAge(r.age),
            mobile,
            address,
            area: cleanStr(r.area, 80) || extractAreaFromAddress(address),
            campaignId,
            campaignName,
            source: 'csv_import',
            smsOptOut: false,
            notes: cleanStr(r.notes, 200),
          };
          if (moduleType === 'blood') {
            item.bloodGroup = normalizeBloodGroup(r.bloodGroup);
            item.gender = ['male', 'female', 'other'].includes(r.gender) ? r.gender : '';
            item.willingDonor = Boolean(r.willingDonor);
            item.lastDonatedDate = /^\d{4}-\d{2}-\d{2}$/.test(String(r.lastDonatedDate || ''))
              ? String(r.lastDonatedDate)
              : '';
          }
          uniqueMap.set(docId, item);
        }
      }

      const entries = Array.from(uniqueMap.values());
      if (entries.length === 0) {
        return res.status(200).json({ success: true, imported: 0, updated: 0, skipped: 0, invalid: invalidCount });
      }

      const refs = entries.map((e) => hRef.collection(colName).doc(e.docId));
      const existingDocs = await db.getAll(...refs);
      const existingMap = new Map();
      existingDocs.forEach((snap) => {
        if (snap.exists) existingMap.set(snap.id, snap.data());
      });

      const batch = db.batch();
      let imported = 0;
      let updated = 0;
      let skipped = 0;

      entries.forEach((item, idx) => {
        const exists = existingMap.has(item.docId);
        if (exists && !overwriteDuplicates) {
          skipped++;
          return;
        }
        const prev = existingMap.get(item.docId) || {};
        const docPayload = {
          name: item.name,
          age: item.age,
          mobile: item.mobile,
          address: item.address,
          area: item.area,
          campaignId: item.campaignId,
          campaignName: item.campaignName,
          source: exists ? prev.source || 'csv_import' : 'csv_import',
          smsOptOut: exists ? Boolean(prev.smsOptOut) : false,
          notes: item.notes,
          updatedAt: now,
          updatedBy: authCheck.user.uid,
          createdAt: exists ? prev.createdAt || now : now,
        };
        if (moduleType === 'blood') {
          docPayload.bloodGroup = item.bloodGroup;
          docPayload.gender = item.gender;
          docPayload.willingDonor = item.willingDonor;
          docPayload.lastDonatedDate = item.lastDonatedDate;
          docPayload.resultSmsSent = Boolean(prev.resultSmsSent);
          docPayload.resultSmsSentAt = prev.resultSmsSentAt || '';
        }

        batch.set(refs[idx], docPayload, { merge: true });
        if (exists) updated++;
        else imported++;
      });

      if (imported > 0 || updated > 0) {
        await batch.commit();
        if (imported > 0 && campaignId !== 'csv_import' && campaignId !== 'manual') {
          await hRef.collection('campaigns').doc(campaignId).update({
            participantCount: FieldValue.increment(imported),
            updatedAt: now,
          }).catch(() => {});
        }
      }

      return res.status(200).json({
        success: true,
        imported,
        updated,
        skipped,
        invalid: invalidCount,
      });
    }

    // --------------------------------------------------
    // 9. Send Bulk / Single SMS Batch (Instant or Scheduled · Max 30 per request)
    // --------------------------------------------------
    if (action === 'send_sms_batch') {
      const recipients = Array.isArray(body.recipients) ? body.recipients.slice(0, 30) : [];
      const messageTemplate = cleanStr(body.messageTemplate, 800);
      const moduleType = body.module === 'blood' ? 'blood' : 'general';
      const markBloodResultSent = Boolean(body.markBloodResultSent) && moduleType === 'blood';
      const rawSchedule = cleanStr(body.scheduledDateTime, 30);
      const scheduledDateTime = /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}(:\d{2})?$/.test(rawSchedule)
        ? rawSchedule.length === 16
          ? `${rawSchedule}:00`
          : rawSchedule
        : '';

      if (recipients.length === 0) {
        return res.status(400).json({ success: false, error: 'কোনো প্রাপক নির্বাচন করা হয়নি' });
      }
      if (!messageTemplate) {
        return res.status(400).json({ success: false, error: 'SMS মেসেজ লিখুন' });
      }

      const sendResults = await runWithConcurrency(recipients, 5, async (recipient) => {
        const mobile = normalizeBDMobileServer(recipient.mobile);
        if (!mobile) {
          return { id: recipient.id || '', mobile: recipient.mobile || '', sent: false, reason: 'অবৈধ মোবাইল নম্বর' };
        }
        const personalized = renderTemplate(messageTemplate, recipient);
        const r = await sendSMS(mobile, personalized, { scheduledDateTime });
        return {
          id: recipient.id || '',
          mobile,
          sent: Boolean(r.sent),
          reason: r.sent ? null : r.reason || 'ব্যর্থ',
        };
      });

      const sentItems = sendResults.filter((r) => r.sent);
      const failedItems = sendResults.filter((r) => !r.sent);

      if (markBloodResultSent && sentItems.length > 0) {
        const batch = db.batch();
        let hasUpdates = false;
        sentItems.forEach((item) => {
          if (item.id) {
            batch.update(hRef.collection('bloodCampMembers').doc(item.id), {
              resultSmsSent: true,
              resultSmsSentAt: now,
            });
            hasUpdates = true;
          }
        });
        if (hasUpdates) {
          await batch.commit().catch(() => {});
        }
      }

      return res.status(200).json({
        success: true,
        sentCount: sentItems.length,
        failedCount: failedItems.length,
        results: sendResults,
      });
    }

    // --------------------------------------------------
    // 10. Save Consolidated SMS Campaign Log
    // --------------------------------------------------
    if (action === 'save_sms_log') {
      const log = body.log || {};
      const payload = {
        channelType: ['general_marketing', 'blood_marketing', 'blood_result', 'blood_emergency'].includes(log.channelType)
          ? log.channelType
          : 'general_marketing',
        campaignId: cleanStr(log.campaignId, 100),
        campaignName: cleanStr(log.campaignName, 140),
        bloodGroupFilter: cleanStr(log.bloodGroupFilter, 20),
        filterSummary: cleanStr(log.filterSummary, 200),
        message: cleanStr(log.message, 800),
        encoding: log.encoding === 'unicode' ? 'unicode' : 'text',
        smsParts: Math.max(1, parseInt(log.smsParts, 10) || 1),
        totalRecipients: Math.max(0, parseInt(log.totalRecipients, 10) || 0),
        sentCount: Math.max(0, parseInt(log.sentCount, 10) || 0),
        failedCount: Math.max(0, parseInt(log.failedCount, 10) || 0),
        estimatedCredits: Math.max(0, parseInt(log.estimatedCredits, 10) || 0),
        scheduledDateTime: cleanStr(log.scheduledDateTime, 30),
        sentBy: authCheck.user.uid,
        sentByName: staffName,
        createdAt: now,
      };
      const docRef = await hRef.collection('smsCampaignLogs').add(payload);
      return res.status(200).json({ success: true, log: { id: docRef.id, ...payload } });
    }

    // --------------------------------------------------
    // 11. Save Email Marketing Provider Config (Admin Only)
    // --------------------------------------------------
    if (action === 'email_save_config') {
      if (!ADMIN_ROLES.includes(authCheck.user.role)) {
        return res.status(403).json({ success: false, error: 'শুধুমাত্র অ্যাডমিন ইমেইল সেটআপ পরিবর্তন করতে পারবেন।' });
      }
      const allowedProviders = ['gmail', 'smtp', 'resend', 'brevo'];
      const provider = allowedProviders.includes(body.provider) ? body.provider : 'gmail';
      const fromName = cleanStr(body.fromName || 'আল-আফিয়াহ হসপিটাল', 80);
      const fromEmail = cleanStr(body.fromEmail || '', 140).toLowerCase();
      const apiKeyInput = cleanStr(body.apiKey || '', 240);
      const smtpHost = cleanStr(body.smtpHost || '', 140);
      const smtpPort = Number(body.smtpPort) || 465;
      const smtpUser = cleanStr(body.smtpUser || '', 140);

      if (!isValidEmail(fromEmail)) {
        return res.status(400).json({ success: false, error: 'সঠিক Sender Email দিন (যেমন: alafiyahhospital@gmail.com বা info@alafiyahhospital.com)।' });
      }
      if (provider === 'smtp' && !smtpHost) {
        return res.status(400).json({ success: false, error: 'SMTP Host লিখুন (যেমন: mail.alafiyahhospital.com)।' });
      }

      const existing = await loadEmailMarketingConfig(db, hospitalId);
      const finalApiKey = apiKeyInput || existing.apiKey;
      if (!finalApiKey) {
        return res.status(400).json({
          success: false,
          error: provider === 'gmail' ? 'Google App Password (১৬ অক্ষরের) দিন।' : 'অনুগ্রহ করে পাসওয়ার্ড / API Key দিন।',
        });
      }

      await hRef.collection('settings').doc('emailMarketing').set(
        {
          provider,
          apiKey: finalApiKey,
          fromName,
          fromEmail,
          smtpHost,
          smtpPort,
          smtpUser,
          updatedAt: now,
          updatedBy: authCheck.user.uid,
        },
        { merge: true }
      );

      return res.status(200).json({
        success: true,
        config: {
          configured: true,
          provider,
          fromName,
          fromEmail,
          smtpHost,
          smtpPort,
          smtpUser,
          hasApiKey: true,
        },
      });
    }

    // --------------------------------------------------
    // 12. Send Branded Marketing Email (Test or Bulk Campaign)
    // --------------------------------------------------
    if (action === 'email_send_campaign') {
      const config = await loadEmailMarketingConfig(db, hospitalId);
      if (!config.configured) {
        return res.status(400).json({
          success: false,
          error: 'ইমেইল মার্কেটিং এখনো কনফিগার করা হয়নি। "সেটআপ ও হিস্ট্রি" ট্যাব থেকে Brevo/Resend API Key ও Sender Email সেভ করুন।',
        });
      }

      const subject = cleanStr(body.subject, 160);
      const heroTitle = cleanStr(body.heroTitle || '', 120);
      const emailBody = String(body.body || '').trim().slice(0, 4000);
      const ctaText = cleanStr(body.ctaText || '', 60);
      const ctaUrl = cleanStr(body.ctaUrl || 'https://doctors.alafiyahhospital.com/booking', 300);
      const theme = EMAIL_THEMES[body.theme] ? body.theme : 'emerald';
      const badgeText = cleanStr(body.badgeText || '', 80);
      const highlightText = String(body.highlightText || '').trim().slice(0, 700);
      const testEmail = cleanStr(body.testEmail || '', 160).toLowerCase();

      if (!subject || !emailBody) {
        return res.status(400).json({ success: false, error: 'ইমেইলের সাবজেক্ট এবং মূল বার্তা লিখুন।' });
      }

      // Mode A: Single Test Email
      if (testEmail) {
        if (!isValidEmail(testEmail)) {
          return res.status(400).json({ success: false, error: 'সঠিক টেস্ট ইমেইল লিখুন।' });
        }
        const html = buildBrandedMarketingEmailHtml({
          recipientName: staffName || 'অ্যাডমিন',
          subject: `[TEST] ${subject}`,
          heroTitle,
          bodyText: emailBody,
          ctaText,
          ctaUrl,
          theme,
          badgeText,
          highlightText,
          unsubscribeUrl: `https://doctors.alafiyahhospital.com/api/send-promo?action=email_unsubscribe&email=${encodeURIComponent(testEmail)}`,
        });
        const plainText = [heroTitle, emailBody, highlightText].filter(Boolean).join('\n\n');
        const r = await sendMarketingEmailViaProvider(config, {
          toEmail: testEmail,
          toName: staffName || 'Admin',
          subject: `[TEST] ${subject}`,
          html,
          text: plainText,
        });
        if (!r.sent) {
          return res.status(400).json({ success: false, error: `টেস্ট ইমেইল পাঠানো যায়নি: ${r.reason}` });
        }
        return res.status(200).json({ success: true, testSent: true, message: `✅ টেস্ট ইমেইল ${testEmail}-এ পাঠানো হয়েছে!` });
      }

      // Mode B: Bulk Campaign (max 150 per request for serverless timeout safety)
      const rawRecipients = Array.isArray(body.recipients) ? body.recipients : [];
      const validRecipients = [];
      const dedupe = new Set();
      rawRecipients.slice(0, 150).forEach((rec) => {
        const email = cleanStr(rec?.email, 160).toLowerCase();
        if (!email || !isValidEmail(email) || dedupe.has(email) || rec?.optedOut) return;
        dedupe.add(email);
        validRecipients.push({
          id: cleanStr(rec?.id, 120),
          name: cleanStr(rec?.name || 'সুধী', 80),
          email,
        });
      });

      if (validRecipients.length === 0) {
        return res.status(400).json({ success: false, error: 'পাঠানোর মতো কোনো বৈধ ইমেইল পাওয়া যায়নি।' });
      }

      const sendResults = await runWithConcurrency(validRecipients, 5, async (rec) => {
        const unsubUrl = rec.id
          ? `https://doctors.alafiyahhospital.com/api/send-promo?action=email_unsubscribe&uid=${encodeURIComponent(
              rec.id
            )}&email=${encodeURIComponent(rec.email)}`
          : `https://doctors.alafiyahhospital.com/api/send-promo?action=email_unsubscribe&email=${encodeURIComponent(
              rec.email
            )}`;
        const personalizedSubject = subject.replace(/\{\{\s*name\s*\}\}/gi, rec.name || 'সুধী');
        const html = buildBrandedMarketingEmailHtml({
          recipientName: rec.name,
          subject: personalizedSubject,
          heroTitle,
          bodyText: emailBody,
          ctaText,
          ctaUrl,
          theme,
          badgeText,
          highlightText,
          unsubscribeUrl: unsubUrl,
        });
        const plainText = [heroTitle, emailBody, highlightText]
          .filter(Boolean)
          .join('\n\n')
          .replace(/\{\{\s*name\s*\}\}/gi, rec.name || 'সুধী');
        const r = await sendMarketingEmailViaProvider(config, {
          toEmail: rec.email,
          toName: rec.name,
          subject: personalizedSubject,
          html,
          text: plainText,
        });
        return { email: rec.email, sent: r.sent, reason: r.reason || null };
      });

      const sentCount = sendResults.filter((x) => x.sent).length;
      const failedCount = sendResults.length - sentCount;

      const logPayload = {
        subject,
        ctaText,
        ctaUrl,
        provider: config.provider,
        totalRecipients: validRecipients.length,
        sentCount,
        failedCount,
        audienceLabel: cleanStr(body.audienceLabel || 'ইমেইল সাবস্ক্রাইবার', 80),
        sentBy: authCheck.user.uid,
        sentByName: staffName,
        createdAt: now,
      };
      const logRef = await hRef.collection('emailCampaignLogs').add(logPayload);

      return res.status(200).json({
        success: true,
        sentCount,
        failedCount,
        firstError: sendResults.find((x) => !x.sent)?.reason || null,
        log: { id: logRef.id, ...logPayload },
      });
    }

    return res.status(400).json({ success: false, error: `Unknown action: ${action}` });
  } catch (error) {
    console.error('❌ send-promo API error:', error);
    return res.status(500).json({ success: false, error: error.message || 'Internal server error' });
  }
}
