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

    return res.status(400).json({ success: false, error: `Unknown action: ${action}` });
  } catch (error) {
    console.error('❌ send-promo API error:', error);
    return res.status(500).json({ success: false, error: error.message || 'Internal server error' });
  }
}
