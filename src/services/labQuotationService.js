// src/services/labQuotationService.js
// ==================================================
// 🧾 Lab Quotation History & Conversion Tracker Service
// ==================================================
// ✅ Auto-saves every quotation from PrescriptionQuoteManager
// ✅ Tracks Created By, Regular/Discount/Net Amount, Delivery Channel & Status (pending -> done | followup | cancelled)
// ✅ Stored under hospitals/{hospitalId}/reports/{quoteId} (recordType: 'lab_quotation')
//    so every authorized staff member has immediate read/write under published Firestore rules
// ==================================================
import {
  db,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
} from '../firebase';
import { getBDTodayString } from '../utils/bdDate';

export const DEFAULT_HOSPITAL_ID = 'alafiyah_main';

export const QUOTATION_STATUS_META = {
  pending: {
    label: 'Pending',
    labelBn: 'পেন্ডিং',
    bg: '#fef3c7',
    color: '#92400e',
    border: '#fde68a',
  },
  followup: {
    label: 'Follow-up',
    labelBn: 'ফলো-আপ',
    bg: '#dbeafe',
    color: '#1e40af',
    border: '#bfdbfe',
  },
  done: {
    label: 'Test Done',
    labelBn: 'টেস্ট সম্পন্ন',
    bg: '#dcfce7',
    color: '#166534',
    border: '#86efac',
  },
  cancelled: {
    label: 'Cancelled',
    labelBn: 'বাতিল',
    bg: '#fee2e2',
    color: '#991b1b',
    border: '#fecaca',
  },
};

export function generateQuoteNo() {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  const sec = String(now.getSeconds()).padStart(2, '0');
  const rnd = Math.floor(10 + Math.random() * 89);
  return `QT${yy}${mm}${dd}${hh}${min}${sec}${rnd}`;
}

export async function saveLabQuotation(
  hospitalId = DEFAULT_HOSPITAL_ID,
  {
    quoteNo,
    patientName = '',
    patientPhone = '',
    doctorName = '',
    computedRows = [],
    totals = {},
    prepNote = '',
    deliveryChannel = 'manual',
    user = null,
  }
) {
  if (!Array.isArray(computedRows) || computedRows.length === 0) return null;

  const finalQuoteNo = String(quoteNo || '').trim() || generateQuoteNo();
  const dateKey = getBDTodayString();
  const monthKey = dateKey.slice(0, 7);
  const nowIso = new Date().toISOString();

  const ref = doc(db, 'hospitals', hospitalId, 'reports', finalQuoteNo);
  let existingData = null;
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) existingData = snap.data();
  } catch {
    // ignore read error
  }

  const sanitizedItems = computedRows.map((r) => ({
    code: String(r.code || '').trim(),
    name: String(r.name || '').trim(),
    rate: Number(r.rate) || 0,
    rowPct: Number(r.rowPct) || 0,
    rowNet: Number(r.rowNet) || 0,
    govtFixed: Boolean(r.govtFixed),
    fasting: Boolean(r.fasting),
  }));

  const createdByName =
    existingData?.createdByName ||
    user?.name ||
    user?.displayName ||
    user?.email?.split('@')[0] ||
    'Al-Afiyah Staff';

  const channels = new Set(Array.isArray(existingData?.channels) ? existingData.channels : []);
  if (deliveryChannel) channels.add(deliveryChannel);

  const payload = {
    recordType: 'lab_quotation',
    quoteNo: finalQuoteNo,
    dateKey: existingData?.dateKey || dateKey,
    monthKey: existingData?.monthKey || monthKey,
    createdAt: existingData?.createdAt || nowIso,
    updatedAt: nowIso,
    patientName: String(patientName || '').trim() || 'অজানা রোগী',
    patientPhone: String(patientPhone || '').trim(),
    doctorName: String(doctorName || '').trim(),
    items: sanitizedItems,
    testCount: sanitizedItems.length,
    subtotal: Number(totals.subtotal) || 0,
    totalDiscount: Number(totals.totalDiscount) || 0,
    netPayable: Number(totals.netPayable) || 0,
    effectiveDiscountLabel: String(totals.effectiveDiscountLabel || ''),
    prepNote: String(prepNote || '').trim(),
    createdByUid: existingData?.createdByUid || user?.uid || user?.id || null,
    createdByName,
    createdByRole: existingData?.createdByRole || user?.role || 'staff',
    deliveryChannel,
    channels: Array.from(channels),
    status: existingData?.status || 'pending',
    collectedAmount:
      existingData?.status === 'done'
        ? Number(existingData.collectedAmount ?? totals.netPayable ?? 0)
        : 0,
    statusNote: existingData?.statusNote || '',
  };

  await setDoc(ref, payload, { merge: true });
  return { id: finalQuoteNo, ...payload };
}

export async function listLabQuotations(hospitalId = DEFAULT_HOSPITAL_ID) {
  const snap = await getDocs(collection(db, 'hospitals', hospitalId, 'reports'));
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .filter((d) => d.recordType === 'lab_quotation')
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
}

export async function updateLabQuotationStatus(
  hospitalId = DEFAULT_HOSPITAL_ID,
  quoteId,
  { status, collectedAmount, statusNote },
  user = null
) {
  const updates = {
    status,
    updatedAt: new Date().toISOString(),
    updatedByName: user?.name || user?.displayName || user?.email?.split('@')[0] || 'Staff',
  };
  if (typeof statusNote === 'string') {
    updates.statusNote = statusNote.trim().slice(0, 300);
  }
  if (status === 'done') {
    updates.convertedAt = new Date().toISOString();
    updates.convertedBy = updates.updatedByName;
    if (collectedAmount !== undefined) {
      updates.collectedAmount = Math.max(0, Number(collectedAmount) || 0);
    }
  } else if (status === 'pending' || status === 'cancelled') {
    updates.collectedAmount = 0;
  }

  await updateDoc(doc(db, 'hospitals', hospitalId, 'reports', quoteId), updates);
  return updates;
}

export async function deleteLabQuotation(hospitalId = DEFAULT_HOSPITAL_ID, quoteId) {
  await deleteDoc(doc(db, 'hospitals', hospitalId, 'reports', quoteId));
}
