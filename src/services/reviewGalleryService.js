// src/services/reviewGalleryService.js
// ==================================================
// 🖼️ Patient Review Image Gallery Service (1-Read Firestore Doc + Vercel Blob)
// ==================================================
// ✅ Stored at hospitals/{hospitalId}/diagnosticSettings/reviewGallery
//    (Public read + Staff-only write already enforced in firestore.rules)
// ✅ Supports any aspect ratio (tall screenshots, wide Google reviews, square photos)
// ==================================================
import { db, doc, getDoc, setDoc } from '../firebase';

const DEFAULT_HOSPITAL_ID = 'alafiyah_main';
const GALLERY_DOC_ID = 'reviewGallery';

export const REVIEW_CATEGORIES = [
  { id: 'all', label: 'সব রিভিউ' },
  { id: 'doctor', label: 'ডাক্তার ও চেম্বার' },
  { id: 'maternity', label: 'ডেলিভারি ও গাইনী' },
  { id: 'nicu', label: 'NICU ও শিশু' },
  { id: 'surgery', label: 'অপারেশন ও OT' },
  { id: 'diagnostic', label: 'ডায়াগনস্টিক ও ল্যাব' },
  { id: 'physio_hijama', label: 'ফিজিওথেরাপি ও হিজামা' },
  { id: 'general', label: 'সার্বিক হাসপাতাল সেবা' },
];

export const REVIEW_SOURCES = [
  { id: 'facebook', label: 'Facebook রিভিউ', color: '#1877F2', bg: '#EFF6FF' },
  { id: 'google', label: 'Google Maps রিভিউ', color: '#0F766E', bg: '#ECFDF5' },
  { id: 'whatsapp', label: 'WhatsApp ফিডব্যাক', color: '#15803D', bg: '#F0FDF4' },
  { id: 'patient_photo', label: 'সন্তুষ্ট রোগী / নোট', color: '#B8256E', bg: '#FDF2F7' },
];

export function getReviewCategoryLabel(id) {
  return REVIEW_CATEGORIES.find((c) => c.id === id)?.label || 'সার্বিক হাসপাতাল সেবা';
}

export function getReviewSourceMeta(id) {
  return REVIEW_SOURCES.find((s) => s.id === id) || REVIEW_SOURCES[0];
}

export async function getReviewGallery(hospitalId = DEFAULT_HOSPITAL_ID) {
  try {
    const snap = await getDoc(
      doc(db, 'hospitals', hospitalId, 'diagnosticSettings', GALLERY_DOC_ID)
    );
    if (!snap.exists()) return [];
    const data = snap.data();
    const items = Array.isArray(data?.items) ? data.items : [];
    return items
      .filter((item) => item && item.imageUrl)
      .sort((a, b) => {
        if (Boolean(b.featured) !== Boolean(a.featured)) {
          return b.featured ? 1 : -1;
        }
        return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
      });
  } catch (err) {
    console.error('❌ getReviewGallery error:', err);
    return [];
  }
}

export async function saveReviewGallery(
  hospitalId = DEFAULT_HOSPITAL_ID,
  items = [],
  staffUser = null
) {
  const cleanItems = (Array.isArray(items) ? items : [])
    .filter((item) => item && item.imageUrl)
    .map((item) => ({
      id: String(item.id || `rev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`),
      imageUrl: String(item.imageUrl).trim(),
      width: Number(item.width) || 0,
      height: Number(item.height) || 0,
      caption: String(item.caption || '').trim().slice(0, 200),
      patientName: String(item.patientName || '').trim().slice(0, 80),
      category: String(item.category || 'general'),
      source: String(item.source || 'facebook'),
      rating: Math.min(5, Math.max(1, Number(item.rating) || 5)),
      featured: Boolean(item.featured),
      visible: item.visible !== false,
      createdAt: item.createdAt || new Date().toISOString(),
    }));

  await setDoc(
    doc(db, 'hospitals', hospitalId, 'diagnosticSettings', GALLERY_DOC_ID),
    {
      items: cleanItems,
      updatedAt: new Date().toISOString(),
      updatedBy: staffUser?.uid || 'admin',
      updatedByName: staffUser?.name || staffUser?.email || 'Admin',
    },
    { merge: true }
  );

  return cleanItems;
}
