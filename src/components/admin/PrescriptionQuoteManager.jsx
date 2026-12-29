// src/components/admin/PrescriptionQuoteManager.jsx
// ==================================================
// 🧾 1-Click AI Prescription Reader, Lab Quotation & Private Test Price Manager
// ==================================================
// ✅ Upload / Camera / Ctrl+V Paste prescription photo -> AI extracts tests in seconds
// ✅ Default 15% discount + per-test editable discount (%) on every row
// ✅ Private Test Price Manager covering ALL 156+ hospital tests (72 pre-filled + full catalog)
// ✅ Saved privately in Firestore (hospitals/{hospitalId}/settings/labRateChart) — NEVER public
// ✅ 1-Click WhatsApp Quotation + Copy + Branded Print/PDF Estimate Slip
// ==================================================
import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  FileScan,
  Upload,
  Camera,
  Sparkles,
  Search,
  Plus,
  Trash2,
  Copy,
  Check,
  MessageCircle,
  Printer,
  Tags,
  Save,
  RotateCcw,
  AlertCircle,
  CheckCircle2,
  ClipboardPaste,
} from 'lucide-react';
import { db, doc, getDoc, setDoc } from '../../firebase';
import { getAuthHeaders } from '../../utils/authHeader';
import { DIAGNOSTIC_TESTS } from '../../data/diagnosticsData';

const DEFAULT_DISCOUNT_PERCENT = 15;
const QUICK_DISCOUNTS = [0, 5, 10, 15, 20, 25, 30];

const SLUG_TO_CATEGORY = {
  hematology: 'Hematology',
  biochemistry: 'Biochemistry',
  pathology: 'Pathology',
  microbiology: 'Microbiology',
  'immunology-serology': 'Immunology',
  'hormone-thyroid': 'Hormone',
  histopathology: 'Histopathology',
  'digital-xray': 'X-Ray',
  ultrasonography: 'USG',
  'color-doppler': 'Color Doppler',
  'ecg-echo': 'Cardiac',
  endoscopy: 'Endoscopy',
  'home-sample': 'Home Care',
};

const ALL_CATEGORIES = [
  'Hematology',
  'Biochemistry',
  'Pathology',
  'Microbiology',
  'Immunology',
  'Hormone',
  'Histopathology',
  'X-Ray',
  'USG',
  'Color Doppler',
  'Cardiac',
  'Endoscopy',
  'Other',
];

// ==================================================
// 🔒 Official Al-Afiyah Hospital Rate Chart (72 Pre-Filled Staff Rates)
// ==================================================
const DEFAULT_RATE_CHART = [
  { id: 'RC-01', name: 'CBC (Govt. Fixed Rate)', rate: 400, category: 'Hematology', fasting: false, govtFixed: true },
  { id: 'RC-02', name: 'Hb% (Haemoglobin)', rate: 150, category: 'Hematology', fasting: false, govtFixed: false },
  { id: 'RC-03', name: 'Calcium (Serum)', rate: 500, category: 'Biochemistry', fasting: false, govtFixed: false },
  { id: 'RC-04', name: 'Uric Acid (Serum)', rate: 500, category: 'Biochemistry', fasting: false, govtFixed: false },
  { id: 'RC-05', name: 'RBS (Random Blood Glucose)', rate: 150, category: 'Biochemistry', fasting: false, govtFixed: false },
  { id: 'RC-06', name: 'FBS (Fasting Blood Sugar)', rate: 260, category: 'Biochemistry', fasting: true, govtFixed: false },
  { id: 'RC-07', name: '2HABF (2 Hours After Breakfast)', rate: 250, category: 'Biochemistry', fasting: false, govtFixed: false },
  { id: 'RC-08', name: 'FBS & 2HABF', rate: 360, category: 'Biochemistry', fasting: true, govtFixed: false },
  { id: 'RC-09', name: 'HbA1c', rate: 1200, category: 'Biochemistry', fasting: false, govtFixed: false },
  { id: 'RC-10', name: 'Electrolytes (Serum)', rate: 1000, category: 'Biochemistry', fasting: false, govtFixed: false },
  { id: 'RC-11', name: 'Amylase (Serum)', rate: 1200, category: 'Biochemistry', fasting: false, govtFixed: false },
  { id: 'RC-12', name: 'LIPASE (Serum)', rate: 1200, category: 'Biochemistry', fasting: false, govtFixed: false },
  { id: 'RC-13', name: 'Lipid Profile Serum (Fasting)', rate: 1200, category: 'Biochemistry', fasting: true, govtFixed: false },
  { id: 'RC-14', name: 'OGTT (Oral Glucose Tolerance Test)', rate: 600, category: 'Biochemistry', fasting: true, govtFixed: false },
  { id: 'RC-15', name: 'Bilirubin Total/Direct/Indirect', rate: 400, category: 'Biochemistry', fasting: false, govtFixed: false },
  { id: 'RC-16', name: 'Bilirubin (Serum)', rate: 400, category: 'Biochemistry', fasting: false, govtFixed: false },
  { id: 'RC-17', name: 'Albumin Serum', rate: 500, category: 'Biochemistry', fasting: false, govtFixed: false },
  { id: 'RC-18', name: 'Alkaline Phosphatase Serum (ALP)', rate: 1000, category: 'Biochemistry', fasting: false, govtFixed: false },
  { id: 'RC-19', name: 'SGOT (AST)', rate: 450, category: 'Biochemistry', fasting: false, govtFixed: false },
  { id: 'RC-20', name: 'SGPT (ALT)', rate: 500, category: 'Biochemistry', fasting: false, govtFixed: false },
  { id: 'RC-21', name: 'Serum Creatinine', rate: 400, category: 'Biochemistry', fasting: false, govtFixed: false },
  { id: 'RC-22', name: 'URINE R/E', rate: 400, category: 'Pathology', fasting: false, govtFixed: false },
  { id: 'RC-23', name: 'Urine For Pregnancy Test', rate: 250, category: 'Pathology', fasting: false, govtFixed: false },
  { id: 'RC-24', name: 'S.LDH', rate: 1000, category: 'Biochemistry', fasting: false, govtFixed: false },
  { id: 'RC-25', name: 'TSH (Thyroid-stimulating hormone)', rate: 700, category: 'Hormone', fasting: false, govtFixed: false },
  { id: 'RC-26', name: 'FT3', rate: 1200, category: 'Hormone', fasting: false, govtFixed: false },
  { id: 'RC-27', name: 'FT4', rate: 1200, category: 'Hormone', fasting: false, govtFixed: false },
  { id: 'RC-28', name: 'FSH (Follicle-Stimulating Hormone)', rate: 1200, category: 'Hormone', fasting: false, govtFixed: false },
  { id: 'RC-29', name: 'T3, T4, TSH (Thyroid Profile)', rate: 2100, category: 'Hormone', fasting: false, govtFixed: false },
  { id: 'RC-30', name: 'RA Test', rate: 700, category: 'Immunology', fasting: false, govtFixed: false },
  { id: 'RC-31', name: 'Blood for C/S', rate: 1800, category: 'Microbiology', fasting: false, govtFixed: false },
  { id: 'RC-32', name: 'Sputum for C/S', rate: 600, category: 'Microbiology', fasting: false, govtFixed: false },
  { id: 'RC-33', name: 'Urine For C/S', rate: 1500, category: 'Microbiology', fasting: false, govtFixed: false },
  { id: 'RC-34', name: 'VDRL', rate: 1200, category: 'Immunology', fasting: false, govtFixed: false },
  { id: 'RC-35', name: 'TPHA', rate: 800, category: 'Immunology', fasting: false, govtFixed: false },
  { id: 'RC-36', name: 'ASO Titre', rate: 800, category: 'Immunology', fasting: false, govtFixed: false },
  { id: 'RC-37', name: 'Serum Urea', rate: 400, category: 'Biochemistry', fasting: false, govtFixed: false },
  { id: 'RC-38', name: 'C-Reactive Protein (CRP)', rate: 700, category: 'Immunology', fasting: false, govtFixed: false },
  { id: 'RC-39', name: 'HBsAg (Screening)', rate: 450, category: 'Immunology', fasting: false, govtFixed: false },
  { id: 'RC-40', name: 'HCV (Screening)', rate: 800, category: 'Immunology', fasting: false, govtFixed: false },
  { id: 'RC-41', name: 'ICT FOR MALARIA', rate: 1200, category: 'Immunology', fasting: false, govtFixed: false },
  { id: 'RC-42', name: 'ICT FOR CHIKUNGUNYA', rate: 1200, category: 'Immunology', fasting: false, govtFixed: false },
  { id: 'RC-43', name: 'ICT FOR SALMONELLA', rate: 1000, category: 'Immunology', fasting: false, govtFixed: false },
  { id: 'RC-44', name: 'ICT FOR DENGUE NS1', rate: 300, category: 'Immunology', fasting: false, govtFixed: true },
  { id: 'RC-45', name: 'ICT For Dengue IgG IgM', rate: 300, category: 'Immunology', fasting: false, govtFixed: true },
  { id: 'RC-46', name: 'Widal Test', rate: 400, category: 'Immunology', fasting: false, govtFixed: false },
  { id: 'RC-47', name: 'Prothrombin Time (PT) with INR', rate: 850, category: 'Hematology', fasting: false, govtFixed: false },
  { id: 'RC-48', name: 'ECHO 2D', rate: 1700, category: 'Cardiac', fasting: false, govtFixed: false },
  { id: 'RC-49', name: 'ECG', rate: 400, category: 'Cardiac', fasting: false, govtFixed: false },
  { id: 'RC-50', name: 'X-RAY CHEST P/A VIEW', rate: 450, category: 'X-Ray', fasting: false, govtFixed: false },
  { id: 'RC-51', name: 'X-RAY CHEST RT/LT LATERAL VIEW', rate: 500, category: 'X-Ray', fasting: false, govtFixed: false },
  { id: 'RC-52', name: 'X-Ray PNS OM B/V', rate: 1000, category: 'X-Ray', fasting: false, govtFixed: false },
  { id: 'RC-53', name: 'X-Ray Pelvis AP View', rate: 600, category: 'X-Ray', fasting: false, govtFixed: false },
  { id: 'RC-54', name: 'X-Ray Pelvis B/V', rate: 1000, category: 'X-Ray', fasting: false, govtFixed: false },
  { id: 'RC-55', name: 'X-Ray RT/LT Knee Joint B/V', rate: 500, category: 'X-Ray', fasting: false, govtFixed: false },
  { id: 'RC-56', name: 'X-Ray RT/LT Elbow Joints B/V', rate: 500, category: 'X-Ray', fasting: false, govtFixed: false },
  { id: 'RC-57', name: 'X-Ray KUB REGION', rate: 1000, category: 'X-Ray', fasting: false, govtFixed: false },
  { id: 'RC-58', name: 'X-Ray D/L A/P Lat View', rate: 1500, category: 'X-Ray', fasting: false, govtFixed: false },
  { id: 'RC-59', name: 'X-RAY RT/LT LEG B/V', rate: 600, category: 'X-Ray', fasting: false, govtFixed: false },
  { id: 'RC-60', name: 'X-RAY RT/LT HAND B/V', rate: 500, category: 'X-Ray', fasting: false, govtFixed: false },
  { id: 'RC-61', name: 'X-RAY CERVICAL SPINE LEFT LAT VIEW', rate: 500, category: 'X-Ray', fasting: false, govtFixed: false },
  { id: 'RC-62', name: 'X-RAY CERVICAL SPINE A/P VIEW', rate: 500, category: 'X-Ray', fasting: false, govtFixed: false },
  { id: 'RC-63', name: 'X-RAY ABDOMEN A/P VIEW', rate: 500, category: 'X-Ray', fasting: false, govtFixed: false },
  { id: 'RC-64', name: 'USG OF WHOLE ABDOMEN', rate: 2000, category: 'USG', fasting: true, govtFixed: false },
  { id: 'RC-65', name: 'USG LOWER ABDOMEN', rate: 1600, category: 'USG', fasting: false, govtFixed: false },
  { id: 'RC-66', name: 'USG OF KUB PROSTATE', rate: 1750, category: 'USG', fasting: false, govtFixed: false },
  { id: 'RC-67', name: 'USG OF LOWER ABDOMEN (Special)', rate: 1650, category: 'USG', fasting: false, govtFixed: false },
  { id: 'RC-68', name: 'USG OF UPPER ABDOMEN', rate: 1600, category: 'USG', fasting: true, govtFixed: false },
  { id: 'RC-69', name: 'USG OF BOTH BREAST', rate: 1800, category: 'USG', fasting: false, govtFixed: false },
  { id: 'RC-70', name: 'USG OF THYROID', rate: 1700, category: 'USG', fasting: false, govtFixed: false },
  { id: 'RC-71', name: 'USG OF HBS', rate: 1650, category: 'USG', fasting: true, govtFixed: false },
  { id: 'RC-72', name: 'USG OF PREGNANCY PROFILE', rate: 1400, category: 'USG', fasting: false, govtFixed: false },
];

// Codes in DIAGNOSTIC_TESTS that are already represented by the 72 official DEFAULT_RATE_CHART items
const RATE_CHART_COVERED_CODES = new Set([
  'HEM-001', 'HEM-002', 'HEM-005',
  'BIO-001', 'BIO-002', 'BIO-003', 'BIO-004', 'BIO-005', 'BIO-006', 'BIO-007', 'BIO-008',
  'BIO-010', 'BIO-011', 'BIO-012', 'BIO-013', 'BIO-014', 'BIO-015', 'BIO-016', 'BIO-017',
  'BIO-018', 'BIO-019', 'BIO-020', 'BIO-021', 'BIO-022', 'BIO-023', 'BIO-024', 'BIO-025',
  'BIO-026', 'BIO-027',
  'MIC-001', 'MIC-002', 'MIC-004', 'MIC-006',
  'PAT-002',
  'IMM-001', 'IMM-002', 'IMM-003', 'IMM-004', 'IMM-005', 'IMM-006', 'IMM-010', 'IMM-011',
  'IMM-012', 'IMM-013', 'IMM-014', 'IMM-015', 'IMM-016',
  'HOR-001', 'HOR-002', 'HOR-009', 'HOR-010', 'HOR-011',
  'XRY-001', 'XRY-002', 'XRY-005', 'XRY-006', 'XRY-007', 'XRY-008', 'XRY-009', 'XRY-010',
  'XRY-011', 'XRY-012', 'XRY-013', 'XRY-014', 'XRY-015', 'XRY-016',
  'USG-001', 'USG-002', 'USG-003', 'USG-004', 'USG-006', 'USG-007', 'USG-008', 'USG-009',
  'CRD-001', 'CRD-002',
]);

function normalizeNameKey(str = '') {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');
}

// Merge saved/base rate chart with every remaining test in DIAGNOSTIC_TESTS
function mergeWithMasterCatalog(baseItems = DEFAULT_RATE_CHART) {
  const result = [...baseItems];
  const existingIds = new Set(result.map((r) => r.id));
  const existingCodes = new Set(result.map((r) => r.catalogCode).filter(Boolean));
  const existingNames = new Set(result.map((r) => normalizeNameKey(r.name)));

  DIAGNOSTIC_TESTS.forEach((t) => {
    if (RATE_CHART_COVERED_CODES.has(t.code)) return;
    const catId = `CAT-${t.code}`;
    const norm = normalizeNameKey(t.name);
    if (existingIds.has(catId) || existingCodes.has(t.code) || existingNames.has(norm)) return;
    result.push({
      id: catId,
      catalogCode: t.code,
      name: t.name,
      nameBn: t.nameBn || '',
      rate: 0,
      category: SLUG_TO_CATEGORY[t.serviceSlug] || 'Other',
      fasting: Boolean(t.fasting),
      govtFixed: false,
    });
    existingIds.add(catId);
    existingCodes.add(t.code);
    existingNames.add(norm);
  });

  return result;
}

const INITIAL_MERGED_CHART = mergeWithMasterCatalog(DEFAULT_RATE_CHART);

function compressImageToBase64(file, maxDim = 1400, quality = 0.84) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('ছবি পড়া যায়নি'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('সঠিক ইমেজ ফাইল নয়'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        const base64 = dataUrl.split(',')[1] || '';
        resolve({ dataUrl, base64, mimeType: 'image/jpeg' });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function normalizeWhatsAppBD(phone = '') {
  const bnMap = { '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9' };
  const digits = String(phone || '')
    .replace(/[০-৯]/g, (d) => bnMap[d] || d)
    .replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('01')) return `88${digits}`;
  if (digits.length === 13 && digits.startsWith('8801')) return digits;
  return '';
}

function formatTaka(n) {
  return `৳${Math.round(Number(n) || 0).toLocaleString('en-IN')}`;
}

function formatMoneyDecimal(n) {
  const num = Number(n) || 0;
  return num.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function escapeHtml(str = '') {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Clean vector barcode SVG for Quotation Reference ID (razor-sharp on print & PDF)
function buildBarcodeSvg(code = 'Q2612290001') {
  const text = String(code || 'AL-AFIYAH').toUpperCase();
  const bars = [];
  let x = 4;
  // Start guard
  bars.push({ x, w: 2 }); x += 4;
  bars.push({ x, w: 1 }); x += 2.5;
  bars.push({ x, w: 2 }); x += 4;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text.charCodeAt(i);
    for (let b = 0; b < 5; b += 1) {
      const bit = (ch >> b) & 1;
      const w = bit ? 2.2 : 1.1;
      const gap = ((ch + b) % 2 === 0) ? 1.4 : 2.1;
      bars.push({ x, w });
      x += w + gap;
    }
  }
  // End guard
  bars.push({ x, w: 2 }); x += 3.5;
  bars.push({ x, w: 1 }); x += 2.5;
  bars.push({ x, w: 2.2 }); x += 6;

  const rects = bars
    .map((b) => `<rect x="${b.x.toFixed(1)}" y="0" width="${b.w.toFixed(1)}" height="30" fill="#0f172a"/>`)
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Math.ceil(x)} 30" width="175" height="30" preserveAspectRatio="none" style="display:block;margin-left:auto;">${rects}</svg>`;
}

function clampPct(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(100, n));
}

export default function PrescriptionQuoteManager({
  hospitalId = 'alafiyah_main',
  user,
  initialView = 'quote',
  canEditPrices = true,
}) {
  const [subTab, setSubTab] = useState(
    initialView === 'rates' && canEditPrices ? 'rates' : 'quote'
  );
  const [rateChart, setRateChart] = useState(INITIAL_MERGED_CHART);
  const [defaultDiscount, setDefaultDiscount] = useState(DEFAULT_DISCOUNT_PERCENT);
  const [savingRates, setSavingRates] = useState(false);

  // Sync subTab when user switches between /dashboard/prescription-quote and /dashboard/test-prices
  useEffect(() => {
    setSubTab(initialView === 'rates' && canEditPrices ? 'rates' : 'quote');
    setStatusBanner(null);
  }, [initialView, canEditPrices]);

  // Prescription upload & OCR state
  const [previewUrl, setPreviewUrl] = useState('');
  const [imagePayload, setImagePayload] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [ocrMeta, setOcrMeta] = useState(null);
  const [statusBanner, setStatusBanner] = useState(null);

  // Quotation state
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [quoteItems, setQuoteItems] = useState([]);
  const [discountPercent, setDiscountPercent] = useState(DEFAULT_DISCOUNT_PERCENT);
  const [extraFlatDiscount, setExtraFlatDiscount] = useState('');
  const [prepNote, setPrepNote] = useState('');
  const [copied, setCopied] = useState(false);

  // Manual search / add test
  const [testSearch, setTestSearch] = useState('');
  const [customTestName, setCustomTestName] = useState('');
  const [customTestRate, setCustomTestRate] = useState('');

  // Rate chart / Test Price Manager state
  const [rateSearch, setRateSearch] = useState('');
  const [rateFilter, setRateFilter] = useState('all'); // 'all' | 'priced' | 'unpriced'
  const [rateCategoryFilter, setRateCategoryFilter] = useState('all');
  const [newRateName, setNewRateName] = useState('');
  const [newRateAmount, setNewRateAmount] = useState('');
  const [newRateCat, setNewRateCat] = useState('Biochemistry');
  const [newRateFasting, setNewRateFasting] = useState(false);
  const [newRateFixed, setNewRateFixed] = useState(false);

  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  // Load saved custom rate chart from Firestore & merge any new catalog tests
  useEffect(() => {
    if (!hospitalId) return;
    let mounted = true;
    getDoc(doc(db, 'hospitals', hospitalId, 'settings', 'labRateChart'))
      .then((snap) => {
        if (!mounted || !snap.exists()) return;
        const data = snap.data() || {};
        if (Array.isArray(data.items) && data.items.length > 0) {
          setRateChart(mergeWithMasterCatalog(data.items));
        }
        if (typeof data.defaultDiscount === 'number') {
          const clamped = clampPct(data.defaultDiscount);
          setDefaultDiscount(clamped);
          setDiscountPercent(clamped);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [hospitalId]);

  const handleImageFile = async (file) => {
    if (!file) return;
    try {
      setStatusBanner(null);
      const compressed = await compressImageToBase64(file);
      setPreviewUrl(compressed.dataUrl);
      setImagePayload({ base64: compressed.base64, mimeType: compressed.mimeType });
    } catch (err) {
      setStatusBanner({ type: 'error', text: err.message || 'ছবি পড়া যায়নি।' });
    }
  };

  // Support Ctrl+V image paste straight from WhatsApp Web!
  useEffect(() => {
    const onPaste = (e) => {
      if (subTab !== 'quote') return;
      const items = e.clipboardData?.items || [];
      for (const item of items) {
        if (item.type && item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            handleImageFile(file);
            setStatusBanner({
              type: 'success',
              text: '📋 ক্লিপবোর্ড থেকে প্রেসক্রিপশনের ছবি পেস্ট হয়েছে! এখন "AI দিয়ে পড়ুন" বাটনে ক্লিক করুন।',
            });
            break;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [subTab]);

  // Apply a global discount % to all non-fixed rows
  const applyGlobalDiscount = (pctRaw) => {
    const pct = clampPct(pctRaw);
    setDiscountPercent(pct);
    setQuoteItems((prev) =>
      prev.map((it) => (it.govtFixed ? { ...it, discountPercent: 0 } : { ...it, discountPercent: pct }))
    );
  };

  const handleScanPrescription = async () => {
    if (!imagePayload?.base64) {
      setStatusBanner({ type: 'error', text: 'আগে প্রেসক্রিপশনের ছবি আপলোড বা পেস্ট (Ctrl+V) করুন।' });
      return;
    }
    setScanning(true);
    setStatusBanner(null);
    try {
      const headers = await getAuthHeaders({ 'Content-Type': 'application/json' });
      const requestBody = JSON.stringify({
        action: 'prescription_ocr',
        hospitalId,
        imageBase64: imagePayload.base64,
        mimeType: imagePayload.mimeType,
        rateChart: rateChart.map((r) => ({ id: r.id, name: r.name, category: r.category })),
      });

      let resp = await fetch('/api/chatbot', { method: 'POST', headers, body: requestBody });
      let json = await resp.json().catch(() => ({}));

      // Auto-retry once after 2.5s if Google Gemini returned temporary 503 high-demand
      if ((!resp.ok || !json?.success) && (resp.status === 503 || json?.retryable)) {
        setStatusBanner({
          type: 'success',
          text: '⏳ AI সার্ভার সাময়িকভাবে ব্যস্ত — ৩ সেকেন্ড পর স্বয়ংক্রিয়ভাবে আবার চেষ্টা করা হচ্ছে...',
        });
        await new Promise((r) => setTimeout(r, 2500));
        resp = await fetch('/api/chatbot', { method: 'POST', headers, body: requestBody });
        json = await resp.json().catch(() => ({}));
      }

      if (!resp.ok || !json?.success) {
        setStatusBanner({ type: 'error', text: json?.error || 'প্রেসক্রিপশন পড়া যায়নি।' });
        return;
      }

      if (json.patientName && !patientName.trim()) setPatientName(json.patientName);
      if (json.doctorName && !doctorName.trim()) setDoctorName(json.doctorName);
      if (json.prepNoteBn) setPrepNote(json.prepNoteBn);
      setOcrMeta({ model: json.model, count: (json.tests || []).length });

      const rateById = new Map(rateChart.map((r) => [r.id, r]));
      const activeGlobalPct = clampPct(discountPercent);
      const extracted = (json.tests || []).map((t, idx) => {
        const matched = t.matchedId ? rateById.get(t.matchedId) : null;
        const isFixed = Boolean(matched?.govtFixed);
        const matchedRate = matched ? Number(matched.rate) || 0 : 0;
        return {
          uid: `ocr_${Date.now()}_${idx}`,
          rateId: matched?.id || '',
          name: matched?.name || t.suggestedName || t.writtenText || 'Unknown Test',
          writtenText: t.writtenText || '',
          rate: matchedRate,
          discountPercent: isFixed ? 0 : activeGlobalPct,
          govtFixed: isFixed,
          fasting: Boolean(matched?.fasting || t.fasting),
          confidence: t.confidence || (matched ? 'high' : 'low'),
          unmatched: !matched || matchedRate <= 0,
        };
      });

      if (extracted.length === 0) {
        setStatusBanner({
          type: 'error',
          text: 'এই ছবিতে কোনো ডায়াগনস্টিক টেস্ট শনাক্ত হয়নি। নিচে থেকে ম্যানুয়ালি টেস্ট সার্চ করে যোগ করুন।',
        });
      } else {
        setQuoteItems(extracted);
        const unmatchedCount = extracted.filter((x) => x.unmatched).length;
        setStatusBanner({
          type: 'success',
          text: `✅ AI সফলভাবে ${extracted.length}টি টেস্ট পড়েছে!${
            unmatchedCount > 0 ? ` (${unmatchedCount}টি টেস্টের রেট পাশে বসিয়ে দিন)` : ''
          }`,
        });
      }
    } catch {
      setStatusBanner({ type: 'error', text: 'নেটওয়ার্ক সমস্যা হয়েছে। আবার চেষ্টা করুন।' });
    } finally {
      setScanning(false);
    }
  };

  const addTestFromChart = (item) => {
    const isFixed = Boolean(item.govtFixed);
    const rateVal = Number(item.rate) || 0;
    setQuoteItems((prev) => [
      ...prev,
      {
        uid: `man_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        rateId: item.id,
        name: item.name,
        writtenText: '',
        rate: rateVal,
        discountPercent: isFixed ? 0 : clampPct(discountPercent),
        govtFixed: isFixed,
        fasting: Boolean(item.fasting),
        confidence: 'high',
        unmatched: rateVal <= 0,
      },
    ]);
    setTestSearch('');
  };

  const addCustomAdHocTest = () => {
    if (!customTestName.trim()) return;
    setQuoteItems((prev) => [
      ...prev,
      {
        uid: `adhoc_${Date.now()}`,
        rateId: '',
        name: customTestName.trim(),
        writtenText: '',
        rate: Math.max(0, Number(customTestRate) || 0),
        discountPercent: clampPct(discountPercent),
        govtFixed: false,
        fasting: false,
        confidence: 'high',
        unmatched: false,
      },
    ]);
    setCustomTestName('');
    setCustomTestRate('');
  };

  const updateQuoteItem = (uid, patch) => {
    setQuoteItems((prev) => prev.map((it) => (it.uid === uid ? { ...it, ...patch } : it)));
  };

  const handleRowDiscountChange = (uid, rawVal) => {
    const pct = clampPct(rawVal);
    setQuoteItems((prev) =>
      prev.map((it) =>
        it.uid === uid
          ? {
              ...it,
              discountPercent: pct,
              govtFixed: pct > 0 ? false : it.govtFixed,
            }
          : it
      )
    );
  };

  const handleRowFixedToggle = (uid, checked) => {
    setQuoteItems((prev) =>
      prev.map((it) =>
        it.uid === uid
          ? {
              ...it,
              govtFixed: checked,
              discountPercent: checked ? 0 : clampPct(discountPercent),
            }
          : it
      )
    );
  };

  const removeQuoteItem = (uid) => {
    setQuoteItems((prev) => prev.filter((it) => it.uid !== uid));
  };

  const clearQuote = () => {
    setQuoteItems([]);
    setPreviewUrl('');
    setImagePayload(null);
    setOcrMeta(null);
    setPatientName('');
    setPatientPhone('');
    setDoctorName('');
    setPrepNote('');
    setExtraFlatDiscount('');
    setDiscountPercent(clampPct(defaultDiscount));
    setStatusBanner(null);
  };

  // Row-by-row Calculations (supports custom per-test discount %)
  const computedRows = useMemo(() => {
    return quoteItems.map((it) => {
      const rate = Math.max(0, Number(it.rate) || 0);
      const rowPct = it.govtFixed ? 0 : clampPct(it.discountPercent);
      const rowDiscount = Math.round((rate * rowPct) / 100);
      const rowNet = Math.max(0, rate - rowDiscount);
      return { ...it, rate, rowPct, rowDiscount, rowNet };
    });
  }, [quoteItems]);

  const totals = useMemo(() => {
    const subtotal = computedRows.reduce((sum, r) => sum + r.rate, 0);
    const percentDiscountAmt = computedRows.reduce((sum, r) => sum + r.rowDiscount, 0);
    const flatAmt = Math.max(0, Number(extraFlatDiscount) || 0);
    const totalDiscount = Math.min(subtotal, percentDiscountAmt + flatAmt);
    const netPayable = Math.max(0, subtotal - totalDiscount);
    const nonFixedPcts = new Set(computedRows.filter((r) => !r.govtFixed).map((r) => r.rowPct));
    const hasMixedDiscounts = nonFixedPcts.size > 1;
    const effectiveDiscountLabel = hasMixedDiscounts
      ? 'টেস্ট অনুযায়ী কাস্টম %'
      : `${nonFixedPcts.size === 1 ? Array.from(nonFixedPcts)[0] : discountPercent}%`;
    const hasFasting = computedRows.some((it) => it.fasting);
    const hasLowerUsg = computedRows.some((it) => /lower abdomen|kub|pregnancy/i.test(it.name));
    return {
      subtotal,
      percentDiscountAmt,
      flatAmt,
      totalDiscount,
      netPayable,
      hasMixedDiscounts,
      effectiveDiscountLabel,
      hasFasting,
      hasLowerUsg,
    };
  }, [computedRows, extraFlatDiscount, discountPercent]);

  const autoPrepText = useMemo(() => {
    if (prepNote.trim()) return prepNote.trim();
    const tips = [];
    if (totals.hasFasting) {
      tips.push(
        'খালি পেটের পরীক্ষা (FBS / Lipid / USG Whole Abdomen) থাকায় রক্ত/স্ক্যানের আগে ৮–১২ ঘণ্টা খালি পেটে আসবেন (শুধু সাধারণ পানি পান করা যাবে)।'
      );
    }
    if (totals.hasLowerUsg) {
      tips.push(
        'USG (Lower Abdomen / KUB / Pregnancy)-এর আগে পর্যাপ্ত পানি পান করে প্রস্রাবের চাপ রেখে আসুন।'
      );
    }
    if (tips.length === 0 && quoteItems.length > 0) {
      tips.push('এই পরীক্ষাগুলোর জন্য খালি পেটে আসার প্রয়োজন নেই। দিনের যেকোনো সময় নমুনা দেওয়া যাবে।');
    }
    return tips.join(' ');
  }, [prepNote, totals.hasFasting, totals.hasLowerUsg, quoteItems.length]);

  const whatsappMessage = useMemo(() => {
    const lines = [
      '*আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার*',
      '📍 বাকলিয়া এক্সেস রোড, চট্টগ্রাম',
      '━━━━━━━━━━━━━━━━━━',
      patientName.trim() ? `👤 রোগী: *${patientName.trim()}*` : 'আসসালামু আলাইকুম,',
      doctorName.trim() ? `🩺 চিকিৎসক: ${doctorName.trim()}` : '',
      '',
      '🧪 *পরীক্ষার তালিকা ও সম্ভাব্য বিল:*',
      ...computedRows.map((it, i) => {
        if (it.govtFixed) {
          return `${i + 1}. ${it.name} _(Govt. Fixed)_ — ${formatTaka(it.rate)}`;
        }
        if (totals.hasMixedDiscounts && it.rowPct > 0) {
          return `${i + 1}. ${it.name} — ${formatTaka(it.rate)} (-${it.rowPct}% = *${formatTaka(it.rowNet)}*)`;
        }
        return `${i + 1}. ${it.name} — ${formatTaka(it.rate)}`;
      }),
      '',
      `মোট নিয়মিত মূল্য: ${formatTaka(totals.subtotal)}`,
      totals.totalDiscount > 0
        ? `বিশেষ ডিসকাউন্ট (${totals.effectiveDiscountLabel}${
            totals.flatAmt > 0 ? ` + ${formatTaka(totals.flatAmt)}` : ''
          }): -${formatTaka(totals.totalDiscount)}`
        : '',
      `✅ *সর্বমোট প্রদেয়: ${formatTaka(totals.netPayable)}*`,
      '',
      autoPrepText ? `📋 *প্রস্তুতি:* ${autoPrepText}` : '',
      '',
      '🏠 বাসা থেকে হোম স্যাম্পল কালেকশন ও তথ্যের জন্য:',
      '📞 ল্যাব ও ডায়াগনস্টিক: 01898-792305',
      '📞 চেম্বার সিরিয়াল: 01886-776512',
      '🌐 doctors.alafiyahhospital.com',
    ];
    return lines.filter((l, idx, arr) => l !== '' || (idx > 0 && arr[idx - 1] !== '')).join('\n');
  }, [computedRows, patientName, doctorName, totals, autoPrepText]);

  const handleCopyQuote = async () => {
    if (!computedRows.length) return;
    try {
      await navigator.clipboard.writeText(whatsappMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setStatusBanner({ type: 'error', text: 'কপি করা যায়নি।' });
    }
  };

  const handleSendWhatsApp = () => {
    if (!computedRows.length) return;
    const waNum = normalizeWhatsAppBD(patientPhone);
    const url = waNum
      ? `https://wa.me/${waNum}?text=${encodeURIComponent(whatsappMessage)}`
      : `https://wa.me/?text=${encodeURIComponent(whatsappMessage)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handlePrintSlip = () => {
    if (!computedRows.length) return;
    const win = window.open('', '_blank', 'width=860,height=980');
    if (!win) return;

    const now = new Date();
    const dd = String(now.getDate()).padStart(2, '0');
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const yyyy = now.getFullYear();
    const yy = String(yyyy).slice(-2);
    const monthsShort = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const dateDdMmYyyy = `${dd}/${mm}/${yyyy}`;
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    const stampDateTime = `${dd}-${monthsShort[now.getMonth()]}-${yy} ${timeStr}`;
    const quoteNo = `QT${yy}${mm}${dd}${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`;
    const barcodeSvg = buildBarcodeSvg(quoteNo);

    const origin = window.location.origin || 'https://doctors.alafiyahhospital.com';
    const logoUrl = `${origin}/logo.png`;
    const preparedBy = escapeHtml(user?.name || user?.displayName || user?.email?.split('@')[0] || 'Al-Afiyah Desk');
    const safePatient = escapeHtml(patientName.trim() || '—');
    const safePhone = escapeHtml(patientPhone.trim() || '—');
    const safeDoctor = escapeHtml(doctorName.trim());
    const safePrep = escapeHtml(autoPrepText);

    const rowsHtml = computedRows
      .map((it, i) => {
        const testCode = escapeHtml(it.rateId || `T-${String(i + 1).padStart(2, '0')}`);
        const testLabel = escapeHtml(it.name);
        return `<tr>
          <td class="col-code">${testCode}</td>
          <td class="col-name">
            <span class="test-title">${testLabel}</span>
            ${it.govtFixed ? '<span class="fixed-pill">Govt. Fixed</span>' : ''}
            ${it.fasting ? '<span class="fast-pill">Fasting</span>' : ''}
          </td>
          <td class="col-qty">1</td>
          <td class="col-num">${formatMoneyDecimal(it.rate)}</td>
          <td class="col-disc">${it.govtFixed ? '<span class="muted">Fixed</span>' : `${it.rowPct}%`}</td>
          <td class="col-net">${formatMoneyDecimal(it.rowNet)}</td>
        </tr>`;
      })
      .join('');

    win.document.write(`<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="UTF-8" />
  <title>Lab Quotation ${quoteNo} — Al-Afiyah Hospital & Diagnostic Centre Ltd.</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 8mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      margin: 0;
      padding: 18px 14px 30px;
      background: #e2e8f0;
      font-family: 'Segoe UI', 'Noto Sans Bengali', 'Hind Siliguri', Arial, sans-serif;
      color: #0f172a;
    }
    .toolbar {
      max-width: 790px;
      margin: 0 auto 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 12px;
      padding: 10px 14px;
      box-shadow: 0 4px 14px rgba(15, 41, 66, 0.08);
    }
    .toolbar-info {
      font-size: 13px;
      font-weight: 700;
      color: #1e3a6d;
    }
    .toolbar-actions {
      display: flex;
      gap: 8px;
    }
    .btn-print {
      padding: 9px 20px;
      border: none;
      border-radius: 999px;
      background: linear-gradient(135deg, #1d3566 0%, #0284c7 100%);
      color: #fff;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      font-family: inherit;
    }
    .btn-close {
      padding: 9px 15px;
      border: 1px solid #cbd5e1;
      border-radius: 999px;
      background: #f8fafc;
      color: #334155;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      font-family: inherit;
    }
    .sheet {
      position: relative;
      max-width: 790px;
      min-height: 980px;
      margin: 0 auto;
      background: #ffffff;
      box-shadow: 0 12px 34px rgba(15, 23, 42, 0.14);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      border: 1px solid #cbd5e1;
    }

    /* Official Dual-Tone Top Ribbon (Matches Al-Afiyah Printed Pad) */
    .top-ribbon {
      position: relative;
      height: 15px;
      background: #0099d8;
      width: 100%;
    }
    .top-ribbon::before {
      content: '';
      position: absolute;
      inset: 0 auto 0 0;
      width: 63%;
      background: #22356b;
      clip-path: polygon(0 0, 100% 0, calc(100% - 18px) 100%, 0 100%);
    }

    /* Official Letterhead */
    .letterhead {
      background: linear-gradient(180deg, #edf5fa 0%, #f5f9fc 100%);
      border-bottom: 1.5px solid #cbd5e1;
      padding: 16px 26px 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
    }
    .brand-left {
      display: flex;
      align-items: center;
      gap: 14px;
      min-width: 0;
    }
    .brand-logo {
      width: 66px;
      height: 66px;
      object-fit: contain;
      flex-shrink: 0;
    }
    .brand-name {
      font-family: Georgia, 'Times New Roman', serif;
      font-size: 31px;
      font-weight: 800;
      letter-spacing: 1.2px;
      line-height: 1.05;
      color: #22356b;
      margin: 0;
    }
    .brand-sub {
      font-size: 11.5px;
      font-weight: 800;
      letter-spacing: 0.75px;
      color: #0284c7;
      margin-top: 3px;
      text-transform: uppercase;
    }
    .brand-right {
      display: flex;
      flex-direction: column;
      gap: 5px;
      font-size: 11.5px;
      color: #1e293b;
      font-weight: 600;
      flex-shrink: 0;
    }
    .contact-line {
      display: flex;
      align-items: flex-start;
      gap: 7px;
      line-height: 1.35;
    }
    .c-icon {
      width: 16px;
      height: 16px;
      border-radius: 3px;
      background: #22356b;
      color: #ffffff;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 9.5px;
      flex-shrink: 0;
      margin-top: 1px;
    }

    /* Main Content Area with Center Watermark */
    .sheet-body {
      position: relative;
      flex: 1;
      padding: 14px 26px 18px;
      display: flex;
      flex-direction: column;
    }
    .watermark {
      position: absolute;
      top: 52%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 340px;
      height: 340px;
      object-fit: contain;
      opacity: 0.055;
      filter: grayscale(100%);
      pointer-events: none;
      z-index: 0;
    }
    .content-layer {
      position: relative;
      z-index: 1;
      display: flex;
      flex-direction: column;
      flex: 1;
    }

    /* Document Title Bar */
    .doc-title-row {
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: center;
      margin-bottom: 10px;
    }
    .doc-title {
      grid-column: 2;
      font-size: 15px;
      font-weight: 800;
      letter-spacing: 1px;
      color: #0f172a;
      text-transform: uppercase;
      border-bottom: 2px solid #22356b;
      padding-bottom: 2px;
    }
    .copy-tag {
      grid-column: 3;
      justify-self: end;
      font-size: 11px;
      font-weight: 700;
      color: #475569;
      background: #f1f5f9;
      border: 1px solid #cbd5e1;
      padding: 2px 9px;
      border-radius: 999px;
    }

    /* Patient & Quote Metadata Block */
    .meta-grid {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      padding-bottom: 10px;
      border-bottom: 1.5px solid #94a3b8;
      margin-bottom: 10px;
    }
    .meta-left {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 5px;
      font-size: 12.5px;
    }
    .meta-row {
      display: flex;
      flex-wrap: wrap;
      gap: 18px;
      align-items: baseline;
    }
    .meta-field {
      display: inline-flex;
      gap: 6px;
      align-items: baseline;
    }
    .meta-label {
      font-weight: 700;
      color: #334155;
      min-width: 72px;
    }
    .meta-val {
      font-weight: 700;
      color: #0f172a;
    }
    .meta-val-accent {
      font-weight: 800;
      color: #22356b;
      letter-spacing: 0.3px;
    }
    .meta-right {
      text-align: right;
      flex-shrink: 0;
    }
    .barcode-time {
      font-size: 10.5px;
      font-weight: 700;
      color: #334155;
      margin-top: 3px;
      letter-spacing: 0.3px;
    }

    /* Tests Table */
    table.items-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12.5px;
      margin-bottom: 14px;
    }
    table.items-table thead th {
      text-align: left;
      padding: 7px 6px;
      font-size: 12px;
      font-weight: 800;
      color: #1e293b;
      border-bottom: 1.5px solid #22356b;
      background: rgba(237, 245, 250, 0.72);
    }
    table.items-table tbody td {
      padding: 6.5px 6px;
      border-bottom: 1px solid #e2e8f0;
      vertical-align: middle;
    }
    .col-code {
      width: 74px;
      font-family: Consolas, 'Courier New', monospace;
      font-size: 11.5px;
      color: #475569;
      font-weight: 600;
    }
    .col-name {
      font-weight: 700;
      color: #0f172a;
    }
    .col-qty {
      width: 38px;
      text-align: center;
      color: #334155;
      font-weight: 600;
    }
    .col-num {
      width: 92px;
      text-align: right;
      font-variant-numeric: tabular-nums;
      color: #334155;
      font-weight: 600;
    }
    .col-disc {
      width: 64px;
      text-align: center;
      font-weight: 700;
      color: #b45309;
    }
    .col-net {
      width: 96px;
      text-align: right;
      font-variant-numeric: tabular-nums;
      font-weight: 800;
      color: #0f172a;
    }
    .fixed-pill {
      display: inline-block;
      margin-left: 6px;
      padding: 1px 6px;
      font-size: 10px;
      font-weight: 700;
      color: #475569;
      background: #f1f5f9;
      border: 1px solid #cbd5e1;
      border-radius: 4px;
    }
    .fast-pill {
      display: inline-block;
      margin-left: 5px;
      padding: 1px 6px;
      font-size: 10px;
      font-weight: 700;
      color: #92400e;
      background: #fef3c7;
      border: 1px solid #fde68a;
      border-radius: 4px;
    }
    .muted {
      color: #64748b;
      font-weight: 600;
      font-size: 11px;
    }

    /* Split Summary Section (Matches Official Pad Layout) */
    .summary-split {
      display: grid;
      grid-template-columns: 1.2fr 0.95fr;
      gap: 22px;
      align-items: start;
      border-top: 1.5px solid #94a3b8;
      padding-top: 12px;
    }
    .left-notes {
      display: flex;
      flex-direction: column;
      gap: 9px;
      font-size: 12px;
    }
    .info-line {
      display: flex;
      gap: 6px;
      line-height: 1.45;
    }
    .info-k {
      font-weight: 700;
      color: #334155;
      min-width: 108px;
      flex-shrink: 0;
    }
    .info-v {
      color: #0f172a;
      font-weight: 600;
    }
    .stamp-wrap {
      margin: 4px 0 2px;
    }
    .status-stamp {
      display: inline-block;
      padding: 5px 16px;
      border: 2px solid #22356b;
      background: #eef5fa;
      color: #22356b;
      font-size: 13px;
      font-weight: 800;
      letter-spacing: 1.2px;
      text-transform: uppercase;
      border-radius: 4px;
    }
    .prep-box {
      padding: 9px 11px;
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-left: 3.5px solid #0284c7;
      border-radius: 6px;
      font-size: 11.5px;
      line-height: 1.55;
      color: #1e293b;
    }
    .prep-box strong {
      color: #22356b;
    }

    /* Right Financial Ledger */
    .ledger {
      width: 100%;
      border-collapse: collapse;
      font-size: 12.5px;
    }
    .ledger td {
      padding: 6px 4px;
      border-bottom: 1px solid #cbd5e1;
    }
    .ledger td.l-key {
      font-weight: 700;
      color: #334155;
    }
    .ledger td.l-val {
      text-align: right;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
      color: #0f172a;
    }
    .ledger tr.disc-row td.l-val {
      color: #b45309;
    }
    .ledger tr.net-row td {
      padding: 9px 6px;
      font-size: 15px;
      font-weight: 800;
      color: #22356b;
      background: #edf5fa;
      border-top: 2px solid #22356b;
      border-bottom: 2px solid #22356b;
    }
    .ledger tr.net-row td.l-val {
      color: #0d7c73;
      font-size: 16.5px;
    }
    .estimate-hint {
      margin-top: 6px;
      font-size: 11px;
      color: #64748b;
      text-align: right;
      font-weight: 600;
    }

    /* Signature & Print Meta Row */
    .sign-footer {
      margin-top: auto;
      padding-top: 22px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 12px;
      font-size: 11px;
      color: #475569;
    }
    .sign-box {
      border: 1px solid #cbd5e1;
      border-radius: 5px;
      padding: 5px 10px;
      background: #f8fafc;
      font-size: 11.5px;
    }
    .sign-box strong {
      color: #0f172a;
    }

    /* Official Hospital Bengali Notice & Bottom Ribbon */
    .official-notice {
      background: #f8fafc;
      border-top: 1px solid #cbd5e1;
      padding: 10px 26px 11px;
      font-size: 10.8px;
      line-height: 1.55;
      color: #334155;
    }
    .official-notice strong {
      color: #22356b;
    }
    .bottom-ribbon {
      position: relative;
      height: 11px;
      background: #22356b;
      width: 100%;
    }
    .bottom-ribbon::before {
      content: '';
      position: absolute;
      inset: 0 auto 0 0;
      width: 34%;
      background: #0099d8;
      clip-path: polygon(0 0, 100% 0, calc(100% - 14px) 100%, 0 100%);
    }

    @media print {
      body {
        margin: 0;
        padding: 0;
        background: #ffffff;
      }
      .no-print {
        display: none !important;
      }
      .sheet {
        box-shadow: none;
        border: none;
        max-width: 100%;
        min-height: 277mm;
      }
    }
  </style>
</head>
<body>
  <div class="toolbar no-print">
    <div class="toolbar-info">🧾 Al-Afiyah Official Lab Quotation • Ref: ${quoteNo}</div>
    <div class="toolbar-actions">
      <button class="btn-print" onclick="window.print()">🖨️ প্রিন্ট / PDF সেভ করুন</button>
      <button class="btn-close" onclick="window.close()">✕ বন্ধ করুন</button>
    </div>
  </div>

  <div class="sheet">
    <div class="top-ribbon"></div>

    <header class="letterhead">
      <div class="brand-left">
        <img class="brand-logo" src="${logoUrl}" alt="Al-Afiyah Logo" onerror="this.style.display='none'" />
        <div>
          <h1 class="brand-name">AL-AFIYAH</h1>
          <div class="brand-sub">HOSPITAL &amp; DIAGNOSTIC CENTRE LIMITED</div>
        </div>
      </div>
      <div class="brand-right">
        <div class="contact-line">
          <span class="c-icon">☎</span>
          <span>01898 792 305, 01886 776 512</span>
        </div>
        <div class="contact-line">
          <span class="c-icon">✉</span>
          <span>alafiyahhospital@gmail.com</span>
        </div>
        <div class="contact-line">
          <span class="c-icon">⌖</span>
          <span>Bakolia Access Road,<br/>Bakolia, Chattogram.</span>
        </div>
      </div>
    </header>

    <div class="sheet-body">
      <img class="watermark" src="${logoUrl}" alt="" onerror="this.style.display='none'" />

      <div class="content-layer">
        <div class="doc-title-row">
          <div class="doc-title">LAB QUOTATION / ESTIMATE</div>
          <div class="copy-tag">PATIENT COPY</div>
        </div>

        <div class="meta-grid">
          <div class="meta-left">
            <div class="meta-row">
              <div class="meta-field"><span class="meta-label">Quote No. :</span><span class="meta-val-accent">${quoteNo}</span></div>
              <div class="meta-field"><span class="meta-label" style="min-width:44px;">Date :</span><span class="meta-val">${dateDdMmYyyy}</span></div>
            </div>
            <div class="meta-row">
              <div class="meta-field"><span class="meta-label">Name :</span><span class="meta-val">${safePatient}</span></div>
              <div class="meta-field"><span class="meta-label" style="min-width:78px;">Contact No. :</span><span class="meta-val">${safePhone}</span></div>
            </div>
            ${
              safeDoctor
                ? `<div class="meta-row"><div class="meta-field"><span class="meta-label">Refd. By :</span><span class="meta-val">${safeDoctor}</span></div></div>`
                : ''
            }
          </div>
          <div class="meta-right">
            ${barcodeSvg}
            <div class="barcode-time">${stampDateTime}</div>
          </div>
        </div>

        <table class="items-table">
          <thead>
            <tr>
              <th style="width:74px;">Test ID</th>
              <th>Test Name</th>
              <th style="width:38px;text-align:center;">Qty</th>
              <th style="width:92px;text-align:right;">Rate (TK.)</th>
              <th style="width:64px;text-align:center;">Disc.</th>
              <th style="width:96px;text-align:right;">Net (TK.)</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>

        <div class="summary-split">
          <div class="left-notes">
            <div class="info-line">
              <span class="info-k">Total Tests :</span>
              <span class="info-v">${computedRows.length}টি পরীক্ষা</span>
            </div>
            <div class="info-line">
              <span class="info-k">Discount Policy :</span>
              <span class="info-v">${escapeHtml(totals.effectiveDiscountLabel)}${
                totals.flatAmt > 0 ? ` + ৳${Math.round(totals.flatAmt)} অতিরিক্ত ছাড়` : ''
              }</span>
            </div>
            <div class="info-line">
              <span class="info-k">Home Sample :</span>
              <span class="info-v">01898-792305 (বাসা থেকে নমুনা সংগ্রহ)</span>
            </div>

            <div class="stamp-wrap">
              <span class="status-stamp">LAB ESTIMATE</span>
            </div>

            ${
              safePrep
                ? `<div class="prep-box"><strong>📋 পরীক্ষার প্রস্তুতি:</strong> ${safePrep}</div>`
                : ''
            }
          </div>

          <div>
            <table class="ledger">
              <tbody>
                <tr>
                  <td class="l-key">Sub Total Tk.</td>
                  <td class="l-val">${formatMoneyDecimal(totals.subtotal)}</td>
                </tr>
                <tr class="disc-row">
                  <td class="l-key">(-) Discount Tk.</td>
                  <td class="l-val">${formatMoneyDecimal(totals.totalDiscount)}</td>
                </tr>
                <tr class="net-row">
                  <td class="l-key">Net Payable Tk.</td>
                  <td class="l-val">${formatMoneyDecimal(totals.netPayable)}</td>
                </tr>
              </tbody>
            </table>
            <div class="estimate-hint">* এটি একটি সম্ভাব্য বিল কোটেশন (Final bill may vary if extra sample/tube is required)</div>
          </div>
        </div>

        <div class="sign-footer">
          <div>
            <div class="sign-box">Prepared By: <strong>${preparedBy}</strong></div>
            <div style="margin-top:6px;font-weight:700;color:#1e293b;">Thank you for choosing Al-Afiyah Hospital</div>
            <div style="margin-top:2px;">Printed On: ${stampDateTime}</div>
          </div>
          <div style="text-align:right;">
            <div style="font-weight:700;color:#22356b;">Al-Afiyah Digital Lab Desk</div>
            <div>doctors.alafiyahhospital.com</div>
          </div>
        </div>
      </div>
    </div>

    <footer class="official-notice">
      রিপোর্ট ডেলিভারির সময় রাত ৮টা (দুপুর ১টার মধ্যে পরীক্ষার স্যাম্পল প্রদান করলে একই দিন রাত ৮টায় রিপোর্ট পাওয়া যাবে)। বিশেষ কিছু পরীক্ষার ক্ষেত্রে সময় আরো বেশি লাগতে পারে। যান্ত্রিক গোলযোগ এবং অনাকাঙ্ক্ষিত সমস্যার জন্য রিপোর্ট ডেলিভারির সময় পরিবর্তন হতে পারে।<br/>
      অনলাইন সিরিয়াল ও তথ্যের জন্য ভিজিট করুন: <strong>doctors.alafiyahhospital.com</strong> • ওয়েবসাইট: <strong>www.alafiyahhospital.com</strong>
    </footer>
    <div class="bottom-ribbon"></div>
  </div>
</body>
</html>`);
    win.document.close();
  };

  // Manual search matches from full rate chart (supports English & Bengali search)
  const searchMatches = useMemo(() => {
    const q = testSearch.trim().toLowerCase();
    if (!q) return [];
    return rateChart
      .filter(
        (r) =>
          (r.name || '').toLowerCase().includes(q) ||
          (r.nameBn || '').toLowerCase().includes(q) ||
          (r.category || '').toLowerCase().includes(q) ||
          (r.catalogCode || '').toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [testSearch, rateChart]);

  // Rate chart / Test Price Manager stats & filtering
  const priceStats = useMemo(() => {
    const total = rateChart.length;
    const priced = rateChart.filter((r) => Number(r.rate) > 0).length;
    return { total, priced, unpriced: total - priced };
  }, [rateChart]);

  const filteredRates = useMemo(() => {
    const q = rateSearch.trim().toLowerCase();
    return rateChart.filter((r) => {
      if (rateFilter === 'priced' && !(Number(r.rate) > 0)) return false;
      if (rateFilter === 'unpriced' && Number(r.rate) > 0) return false;
      if (rateCategoryFilter !== 'all' && (r.category || 'Other') !== rateCategoryFilter) return false;
      if (!q) return true;
      return (
        (r.name || '').toLowerCase().includes(q) ||
        (r.nameBn || '').toLowerCase().includes(q) ||
        (r.category || '').toLowerCase().includes(q) ||
        (r.id || '').toLowerCase().includes(q) ||
        (r.catalogCode || '').toLowerCase().includes(q)
      );
    });
  }, [rateChart, rateSearch, rateFilter, rateCategoryFilter]);

  const handleAddRateItem = (e) => {
    e.preventDefault();
    if (!newRateName.trim()) return;
    const nextItem = {
      id: `RC-${Date.now().toString().slice(-5)}`,
      name: newRateName.trim(),
      rate: Math.max(0, Number(newRateAmount) || 0),
      category: newRateCat,
      fasting: newRateFasting,
      govtFixed: newRateFixed,
    };
    setRateChart((prev) => [nextItem, ...prev]);
    setNewRateName('');
    setNewRateAmount('');
    setNewRateFasting(false);
    setNewRateFixed(false);
  };

  const handleSaveRateChart = async () => {
    setSavingRates(true);
    setStatusBanner(null);
    try {
      const clampedDefault = clampPct(defaultDiscount);
      await setDoc(
        doc(db, 'hospitals', hospitalId, 'settings', 'labRateChart'),
        {
          items: rateChart,
          defaultDiscount: clampedDefault,
          updatedAt: new Date().toISOString(),
          updatedBy: user?.uid || user?.id || null,
        },
        { merge: true }
      );
      setDefaultDiscount(clampedDefault);
      setDiscountPercent(clampedDefault);
      setStatusBanner({
        type: 'success',
        text: `✅ টেস্ট প্রাইস তালিকা (${priceStats.priced}/${rateChart.length}টি টেস্টে প্রাইস সেট, ডিফল্ট ডিসকাউন্ট ${clampedDefault}%) সফলভাবে সেভ হয়েছে!`,
      });
    } catch (err) {
      setStatusBanner({ type: 'error', text: err.message || 'টেস্ট প্রাইস সেভ করা যায়নি।' });
    } finally {
      setSavingRates(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Top Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #0F2942 0%, #0D7C73 100%)',
          borderRadius: 16,
          padding: '18px 22px',
          color: '#fff',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 19, fontWeight: 800 }}>
            {subTab === 'rates' ? <Tags size={22} /> : <FileScan size={22} />}
            {subTab === 'rates'
              ? 'টেস্ট প্রাইস তালিকা ও প্রাইভেট রেট চার্ট'
              : '১-ক্লিক প্রেসক্রিপশন রিডার ও ল্যাব কোটেশন'}
          </div>
          <div style={{ fontSize: 13, color: '#ccfbf1', marginTop: 4 }}>
            {subTab === 'rates'
              ? 'হাসপাতালের সব ডায়াগনস্টিক টেস্টের প্রাইস এখান থেকে সেট ও আপডেট করুন — কোটেশনে স্বয়ংক্রিয়ভাবে হিসাব হবে (পাবলিক ওয়েবসাইটে দেখাবে না)'
              : 'প্রেসক্রিপশনের ছবি আপলোড বা Ctrl+V পেস্ট করুন → AI টেস্ট পড়ে ডিফল্ট ১৫% বা প্রতিটি টেস্টের আলাদা ছাড়সহ বিল ও WhatsApp মেসেজ রেডি করে দেবে'}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => {
              setSubTab('quote');
              setStatusBanner(null);
            }}
            style={tabBtnStyle(subTab === 'quote')}
          >
            <Sparkles size={14} /> প্রেসক্রিপশন ও কোটেশন
          </button>
          {canEditPrices && (
            <button
              type="button"
              onClick={() => {
                setSubTab('rates');
                setStatusBanner(null);
              }}
              style={tabBtnStyle(subTab === 'rates')}
            >
              <Tags size={14} /> টেস্ট প্রাইস তালিকা ({priceStats.priced}/{priceStats.total})
            </button>
          )}
        </div>
      </div>

      {statusBanner && (
        <div
          style={{
            padding: '11px 14px',
            borderRadius: 10,
            background: statusBanner.type === 'success' ? '#ecfdf5' : '#fef2f2',
            border: `1px solid ${statusBanner.type === 'success' ? '#a7f3d0' : '#fecaca'}`,
            color: statusBanner.type === 'success' ? '#065f46' : '#991b1b',
            fontSize: 13,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          {statusBanner.type === 'success' ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
          <span>{statusBanner.text}</span>
        </div>
      )}

      {/* TAB 1: PRESCRIPTION READER & LIVE QUOTATION */}
      {subTab === 'quote' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(370px, 100%), 1fr))', gap: 16 }}>
          {/* Left Column: Upload Prescription + Manual Quick Add */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={cardStyle}>
              <div style={{ fontSize: 14.5, fontWeight: 800, color: '#0F2942', marginBottom: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>📸 ধাপ ১: প্রেসক্রিপশনের ছবি দিন</span>
                <span style={{ fontSize: 11, color: '#0f766e', background: '#f0fdfa', border: '1px solid #99f6e4', padding: '2px 8px', borderRadius: 999, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <ClipboardPaste size={11} /> Ctrl+V পেস্ট সাপোর্ট
                </span>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => handleImageFile(e.target.files?.[0])}
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                style={{ display: 'none' }}
                onChange={(e) => handleImageFile(e.target.files?.[0])}
              />

              {!previewUrl ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleImageFile(e.dataTransfer.files?.[0]);
                  }}
                  style={{
                    border: '2px dashed #94a3b8',
                    borderRadius: 14,
                    padding: '28px 18px',
                    textAlign: 'center',
                    background: '#f8fafc',
                    cursor: 'pointer',
                  }}
                >
                  <Upload size={32} color="#0D7C73" style={{ marginBottom: 8 }} />
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#0F2942' }}>
                    প্রেসক্রিপশনের ছবি আপলোড করুন বা এখানে ছেড়ে দিন
                  </div>
                  <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
                    WhatsApp Web থেকে ছবি কপি করে সরাসরি <strong>Ctrl+V</strong> করলেও চলবে!
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      style={secBtnStyle}
                    >
                      <Upload size={14} /> গ্যালারি / ফাইল
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        cameraInputRef.current?.click();
                      }}
                      style={secBtnStyle}
                    >
                      <Camera size={14} /> ক্যামেরা দিয়ে তুলুন
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div style={{ position: 'relative', borderRadius: 12, overflow: 'hidden', border: '1px solid #e2e8f0', background: '#0f172a', maxHeight: 310, display: 'flex', justifyContent: 'center' }}>
                    <img
                      src={previewUrl}
                      alt="Uploaded prescription"
                      style={{ maxWidth: '100%', maxHeight: 310, objectFit: 'contain', display: 'block' }}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      disabled={scanning}
                      onClick={handleScanPrescription}
                      style={{
                        flex: '1 1 200px',
                        padding: '11px 16px',
                        borderRadius: 10,
                        border: 'none',
                        background: scanning ? '#94a3b8' : 'linear-gradient(135deg,#0D7C73,#0F2942)',
                        color: '#fff',
                        fontWeight: 800,
                        fontSize: 14,
                        cursor: scanning ? 'wait' : 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 7,
                        fontFamily: 'inherit',
                      }}
                    >
                      <Sparkles size={16} />
                      {scanning ? 'AI প্রেসক্রিপশন পড়ছে...' : '✨ AI দিয়ে প্রেসক্রিপশন পড়ুন'}
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      style={secBtnStyle}
                    >
                      ছবি বদলান
                    </button>
                  </div>
                  {ocrMeta && (
                    <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 6 }}>
                      AI ইঞ্জিন: {ocrMeta.model} • শনাক্তকৃত টেস্ট: {ocrMeta.count}টি
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Manual Quick Search & Add from Full Rate Chart */}
            <div style={cardStyle}>
              <div style={{ fontSize: 14, fontWeight: 800, color: '#0F2942', marginBottom: 8 }}>
                🔎 ম্যানুয়ালি টেস্ট সার্চ ও যোগ করুন ({rateChart.length}টি টেস্ট)
              </div>
              <div style={{ position: 'relative', marginBottom: 8 }}>
                <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                <input
                  type="text"
                  value={testSearch}
                  onChange={(e) => setTestSearch(e.target.value)}
                  placeholder="টেস্টের নাম লিখুন (যেমন: CBC, USG, TSH, Vitamin D, X-Ray)..."
                  style={{ ...inputStyle, paddingLeft: 32 }}
                />
              </div>
              {searchMatches.length > 0 && (
                <div style={{ maxHeight: 220, overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: 10, marginBottom: 10 }}>
                  {searchMatches.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => addTestFromChart(item)}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        border: 'none',
                        borderBottom: '1px solid #f1f5f9',
                        background: '#fff',
                        cursor: 'pointer',
                        textAlign: 'left',
                        fontFamily: 'inherit',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#0F2942' }}>{item.name}</div>
                        <div style={{ fontSize: 11, color: '#64748b' }}>
                          {item.category}
                          {item.nameBn ? ` • ${item.nameBn}` : ''}
                          {item.govtFixed ? ' • Govt. Fixed' : ''}
                          {item.fasting ? ' • খালি পেটে' : ''}
                        </div>
                      </div>
                      <span
                        style={{
                          fontSize: 13,
                          fontWeight: 800,
                          color: Number(item.rate) > 0 ? '#0D7C73' : '#d97706',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {Number(item.rate) > 0 ? formatTaka(item.rate) : 'রেট বসান'} <Plus size={14} />
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {/* Ad-hoc test add */}
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <input
                  type="text"
                  value={customTestName}
                  onChange={(e) => setCustomTestName(e.target.value)}
                  placeholder="অন্য কোনো টেস্টের নাম..."
                  style={{ ...inputStyle, flex: '1 1 160px', fontSize: 12.5 }}
                />
                <input
                  type="number"
                  value={customTestRate}
                  onChange={(e) => setCustomTestRate(e.target.value)}
                  placeholder="রেট (৳)"
                  style={{ ...inputStyle, width: 92, fontSize: 12.5 }}
                />
                <button type="button" onClick={addCustomAdHocTest} style={secBtnStyle}>
                  <Plus size={14} /> যোগ
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Live Quotation Builder + Per-Test Discount + WhatsApp / Print */}
          <div style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
              <div style={{ fontSize: 15, fontWeight: 800, color: '#0F2942' }}>
                🧾 ধাপ ২: লাইভ কোটেশন ({quoteItems.length}টি টেস্ট)
              </div>
              {quoteItems.length > 0 && (
                <button
                  type="button"
                  onClick={clearQuote}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 7,
                    border: '1px solid #fecaca',
                    background: '#fef2f2',
                    color: '#b91c1c',
                    fontSize: 11.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontFamily: 'inherit',
                  }}
                >
                  <RotateCcw size={12} /> নতুন কোটেশন
                </button>
              )}
            </div>

            {/* Patient & Doctor Optional Info */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8, marginBottom: 10 }}>
              <input
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="রোগীর নাম (ঐচ্ছিক)"
                style={{ ...inputStyle, fontSize: 12.5 }}
              />
              <input
                type="tel"
                value={patientPhone}
                onChange={(e) => setPatientPhone(e.target.value)}
                placeholder="WhatsApp মোবাইল (01XXXXXXXXX)"
                style={{ ...inputStyle, fontSize: 12.5 }}
              />
              <input
                type="text"
                value={doctorName}
                onChange={(e) => setDoctorName(e.target.value)}
                placeholder="রেফার্ড ডাক্তার (ঐচ্ছিক)"
                style={{ ...inputStyle, fontSize: 12.5 }}
              />
            </div>

            {/* Selected Tests Table with Per-Test Discount % */}
            {computedRows.length === 0 ? (
              <div style={{ padding: '26px 14px', textAlign: 'center', background: '#f8fafc', borderRadius: 12, border: '1px dashed #cbd5e1', color: '#64748b', fontSize: 13, marginBottom: 12 }}>
                বাম পাশ থেকে প্রেসক্রিপশনের ছবি স্ক্যান করুন অথবা ম্যানুয়ালি টেস্ট সার্চ করে যোগ করুন।
              </div>
            ) : (
              <div style={{ overflowX: 'auto', marginBottom: 12 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5, minWidth: 480 }}>
                  <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#475569' }}>
                      <th style={{ padding: '7px 5px' }}>টেস্ট</th>
                      <th style={{ padding: '7px 5px', width: 78, textAlign: 'right' }}>রেট (৳)</th>
                      <th style={{ padding: '7px 5px', width: 74, textAlign: 'center' }}>ছাড় (%)</th>
                      <th style={{ padding: '7px 5px', width: 74, textAlign: 'right' }}>নেট (৳)</th>
                      <th style={{ padding: '7px 4px', width: 46, textAlign: 'center' }} title="Govt. Fixed Rate">Fixed</th>
                      <th style={{ padding: '7px 3px', width: 28 }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {computedRows.map((it) => (
                      <tr key={it.uid} style={{ borderBottom: '1px solid #f1f5f9', background: it.unmatched ? '#fffbeb' : 'transparent' }}>
                        <td style={{ padding: '6px 5px' }}>
                          <input
                            type="text"
                            value={it.name}
                            onChange={(e) => updateQuoteItem(it.uid, { name: e.target.value })}
                            style={{ ...inputStyle, padding: '4px 6px', fontSize: 12, fontWeight: 700 }}
                          />
                          {it.writtenText && it.writtenText.toLowerCase() !== it.name.toLowerCase() && (
                            <div style={{ fontSize: 10.5, color: '#64748b', marginTop: 2 }}>
                              প্রেসক্রিপশন: “{it.writtenText}” {it.unmatched ? '⚠️ রেট বসান' : ''}
                            </div>
                          )}
                        </td>
                        <td style={{ padding: '6px 5px' }}>
                          <input
                            type="number"
                            min={0}
                            value={it.rate}
                            onChange={(e) =>
                              updateQuoteItem(it.uid, {
                                rate: Math.max(0, Number(e.target.value) || 0),
                                unmatched: false,
                              })
                            }
                            style={{ ...inputStyle, padding: '4px 6px', fontSize: 12, fontWeight: 700, textAlign: 'right' }}
                          />
                        </td>
                        <td style={{ padding: '6px 5px' }}>
                          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={it.rowPct}
                              onChange={(e) => handleRowDiscountChange(it.uid, e.target.value)}
                              title="এই টেস্টের আলাদা ডিসকাউন্ট (%) বাড়ান বা কমান"
                              style={{
                                ...inputStyle,
                                padding: '4px 18px 4px 5px',
                                fontSize: 12,
                                fontWeight: 800,
                                textAlign: 'center',
                                color: it.govtFixed ? '#94a3b8' : '#b45309',
                                borderColor:
                                  !it.govtFixed && it.rowPct !== clampPct(discountPercent)
                                    ? '#f59e0b'
                                    : '#cbd5e1',
                                background: it.govtFixed ? '#f8fafc' : '#fff',
                              }}
                            />
                            <span
                              style={{
                                position: 'absolute',
                                right: 6,
                                fontSize: 11,
                                fontWeight: 700,
                                color: '#64748b',
                                pointerEvents: 'none',
                              }}
                            >
                              %
                            </span>
                          </div>
                        </td>
                        <td style={{ padding: '6px 5px', textAlign: 'right', fontWeight: 800, color: '#0D7C73', fontSize: 12.5, whiteSpace: 'nowrap' }}>
                          {formatTaka(it.rowNet)}
                        </td>
                        <td style={{ padding: '6px 4px', textAlign: 'center' }}>
                          <input
                            type="checkbox"
                            checked={it.govtFixed}
                            onChange={(e) => handleRowFixedToggle(it.uid, e.target.checked)}
                            title="Fixed Rate হলে এতে ডিসকাউন্ট ০% হবে"
                            style={{ width: 15, height: 15, accentColor: '#0D7C73', cursor: 'pointer' }}
                          />
                        </td>
                        <td style={{ padding: '6px 3px', textAlign: 'center' }}>
                          <button
                            type="button"
                            onClick={() => removeQuoteItem(it.uid)}
                            style={{ border: 'none', background: 'transparent', color: '#dc2626', cursor: 'pointer', padding: 3 }}
                            title="মুছে ফেলুন"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Global Discount Controls (Default 15% + Quick Pills + Custom) */}
            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 11, padding: '10px 12px', marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>
                  ডিসকাউন্ট (%) নির্বাচন করুন:
                </span>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: '#0f766e',
                    background: '#f0fdfa',
                    border: '1px solid #99f6e4',
                    padding: '2px 8px',
                    borderRadius: 999,
                  }}
                >
                  ডিফল্ট {defaultDiscount}% • প্রতিটি টেস্টের পাশে % আলাদা বদলানো যাবে
                </span>
              </div>
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'center' }}>
                {QUICK_DISCOUNTS.map((pct) => {
                  const isActive = !totals.hasMixedDiscounts && Number(discountPercent) === pct;
                  return (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => applyGlobalDiscount(pct)}
                      style={{
                        padding: '4px 10px',
                        borderRadius: 999,
                        border: `1.5px solid ${isActive ? '#0D7C73' : '#cbd5e1'}`,
                        background: isActive ? '#0D7C73' : '#fff',
                        color: isActive ? '#fff' : '#334155',
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                      }}
                    >
                      {pct}%
                    </button>
                  );
                })}
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={discountPercent}
                  onChange={(e) => applyGlobalDiscount(e.target.value)}
                  style={{ ...inputStyle, width: 62, padding: '4px 7px', fontSize: 12, textAlign: 'center', fontWeight: 700 }}
                  title="সব টেস্টে একসাথে কাস্টম %"
                />
                <input
                  type="number"
                  min={0}
                  value={extraFlatDiscount}
                  onChange={(e) => setExtraFlatDiscount(e.target.value)}
                  placeholder="অতিরিক্ত ছাড় (৳)"
                  style={{ ...inputStyle, width: 118, padding: '4px 8px', fontSize: 12 }}
                />
              </div>
            </div>

            {/* Grand Total Box */}
            <div style={{ background: '#f0fdfa', border: '1.5px solid #99f6e4', borderRadius: 12, padding: '12px 15px', marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, color: '#334155', marginBottom: 4 }}>
                <span>মোট নিয়মিত মূল্য:</span>
                <strong>{formatTaka(totals.subtotal)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, color: '#b45309', marginBottom: 6 }}>
                <span>
                  মোট ডিসকাউন্ট ({totals.effectiveDiscountLabel}
                  {totals.flatAmt > 0 ? ` + ${formatTaka(totals.flatAmt)}` : ''}):
                </span>
                <strong>-{formatTaka(totals.totalDiscount)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 19, fontWeight: 800, color: '#0D7C73', borderTop: '1px dashed #5eead4', paddingTop: 7 }}>
                <span>সর্বমোট প্রদেয়:</span>
                <span>{formatTaka(totals.netPayable)}</span>
              </div>
            </div>

            {/* Preparation Note */}
            <div style={{ marginBottom: 12 }}>
              <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#475569', marginBottom: 4 }}>
                📋 রোগীর প্রস্তুতি নোট (স্বয়ংক্রিয় — চাইলে এডিট করুন)
              </label>
              <textarea
                rows={2}
                value={prepNote || autoPrepText}
                onChange={(e) => setPrepNote(e.target.value)}
                style={{ ...inputStyle, fontSize: 12.5, lineHeight: 1.5, resize: 'vertical' }}
              />
            </div>

            {/* 1-Click Actions */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr', gap: 8 }}>
              <button
                type="button"
                disabled={computedRows.length === 0}
                onClick={handleSendWhatsApp}
                style={{
                  padding: '11px 12px',
                  borderRadius: 10,
                  border: 'none',
                  background: computedRows.length ? '#16a34a' : '#94a3b8',
                  color: '#fff',
                  fontWeight: 800,
                  fontSize: 13.5,
                  cursor: computedRows.length ? 'pointer' : 'not-allowed',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  fontFamily: 'inherit',
                }}
              >
                <MessageCircle size={16} /> WhatsApp পাঠান
              </button>
              <button
                type="button"
                disabled={computedRows.length === 0}
                onClick={handleCopyQuote}
                style={{
                  ...secBtnStyle,
                  justifyContent: 'center',
                  opacity: computedRows.length ? 1 : 0.5,
                }}
              >
                {copied ? <Check size={15} /> : <Copy size={15} />}
                {copied ? 'কপি হয়েছে' : 'কপি'}
              </button>
              <button
                type="button"
                disabled={computedRows.length === 0}
                onClick={handlePrintSlip}
                style={{
                  ...secBtnStyle,
                  justifyContent: 'center',
                  background: '#0F2942',
                  color: '#fff',
                  borderColor: '#0F2942',
                  opacity: computedRows.length ? 1 : 0.5,
                }}
              >
                <Printer size={15} /> প্রিন্ট
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: DEDICATED PRIVATE TEST PRICE MANAGER */}
      {subTab === 'rates' && canEditPrices && (
        <div style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
            <div>
              <div style={{ fontSize: 15.5, fontWeight: 800, color: '#0F2942' }}>
                🔒 প্রতিটি টেস্টের প্রাইস সেট ও আপডেট করুন (শুধুমাত্র স্টাফদের জন্য — পাবলিক পেজে দেখাবে না)
              </div>
              <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                মোট {priceStats.total}টি টেস্টের মধ্যে <strong>{priceStats.priced}টি</strong> প্রাইস সেট করা আছে এবং{' '}
                <strong style={{ color: '#d97706' }}>{priceStats.unpriced}টি</strong> প্রাইস বাকি আছে। প্রাইস লিখে “সব প্রাইস সেভ করুন” চাপুন।
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <label style={{ fontSize: 12.5, fontWeight: 700, color: '#334155', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                ডিফল্ট ডিসকাউন্ট (%):
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={defaultDiscount}
                  onChange={(e) => setDefaultDiscount(clampPct(e.target.value))}
                  style={{ ...inputStyle, width: 64, padding: '5px 8px', textAlign: 'center', fontWeight: 700 }}
                />
              </label>
              <button
                type="button"
                disabled={savingRates}
                onClick={handleSaveRateChart}
                style={{
                  padding: '9px 16px',
                  borderRadius: 9,
                  border: 'none',
                  background: '#0D7C73',
                  color: '#fff',
                  fontWeight: 800,
                  fontSize: 13,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontFamily: 'inherit',
                }}
              >
                <Save size={15} /> {savingRates ? 'সেভ হচ্ছে...' : 'সব প্রাইস সেভ করুন'}
              </button>
            </div>
          </div>

          {/* Add new custom test form */}
          <form onSubmit={handleAddRateItem} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', padding: 12, background: '#f8fafc', borderRadius: 11, border: '1px solid #e2e8f0', marginBottom: 12 }}>
            <input
              type="text"
              value={newRateName}
              onChange={(e) => setNewRateName(e.target.value)}
              placeholder="নতুন কোনো টেস্ট যোগ করুন (যেমন: Anti-TPO Antibody)"
              style={{ ...inputStyle, flex: '2 1 200px', fontSize: 12.5 }}
              required
            />
            <input
              type="number"
              min={0}
              value={newRateAmount}
              onChange={(e) => setNewRateAmount(e.target.value)}
              placeholder="প্রাইস (৳)"
              style={{ ...inputStyle, width: 105, fontSize: 12.5 }}
              required
            />
            <select value={newRateCat} onChange={(e) => setNewRateCat(e.target.value)} style={{ ...inputStyle, width: 140, fontSize: 12.5 }}>
              {ALL_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 600 }}>
              <input type="checkbox" checked={newRateFasting} onChange={(e) => setNewRateFasting(e.target.checked)} /> খালি পেট
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 600 }}>
              <input type="checkbox" checked={newRateFixed} onChange={(e) => setNewRateFixed(e.target.checked)} /> Fixed Rate
            </label>
            <button type="submit" style={secBtnStyle}>
              <Plus size={14} /> নতুন টেস্ট যোগ
            </button>
          </form>

          {/* Filter pills + Category + Search */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {[
                { id: 'all', label: `সব টেস্ট (${priceStats.total})` },
                { id: 'priced', label: `প্রাইস আছে (${priceStats.priced})` },
                { id: 'unpriced', label: `প্রাইস বাকি (${priceStats.unpriced})` },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setRateFilter(f.id)}
                  style={{
                    padding: '5px 11px',
                    borderRadius: 999,
                    border: `1.5px solid ${rateFilter === f.id ? '#0D7C73' : '#cbd5e1'}`,
                    background: rateFilter === f.id ? '#0D7C73' : '#fff',
                    color: rateFilter === f.id ? '#fff' : '#334155',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <select
                value={rateCategoryFilter}
                onChange={(e) => setRateCategoryFilter(e.target.value)}
                style={{ ...inputStyle, width: 150, padding: '6px 9px', fontSize: 12.5 }}
              >
                <option value="all">সব বিভাগ</option>
                {ALL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

              <div style={{ position: 'relative', width: 250 }}>
                <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                <input
                  type="text"
                  value={rateSearch}
                  onChange={(e) => setRateSearch(e.target.value)}
                  placeholder="টেস্ট খুঁজুন (বাংলা / ইংরেজি)..."
                  style={{ ...inputStyle, paddingLeft: 30, paddingTop: 6, paddingBottom: 6, fontSize: 12.5 }}
                />
              </div>
            </div>
          </div>

          <div style={{ maxHeight: 520, overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: 10 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5 }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#475569', position: 'sticky', top: 0, zIndex: 2 }}>
                  <th style={{ padding: '8px 10px' }}>টেস্টের নাম ({filteredRates.length})</th>
                  <th style={{ padding: '8px 10px', width: 120 }}>বিভাগ</th>
                  <th style={{ padding: '8px 10px', width: 118 }}>প্রাইস (৳)</th>
                  <th style={{ padding: '8px 8px', width: 70, textAlign: 'center' }}>খালি পেট</th>
                  <th style={{ padding: '8px 8px', width: 75, textAlign: 'center' }}>Fixed</th>
                  <th style={{ padding: '8px 8px', width: 42 }}></th>
                </tr>
              </thead>
              <tbody>
                {filteredRates.map((r) => {
                  const hasRate = Number(r.rate) > 0;
                  return (
                    <tr
                      key={r.id}
                      style={{
                        borderBottom: '1px solid #f1f5f9',
                        background: hasRate ? '#fff' : '#fffbeb',
                      }}
                    >
                      <td style={{ padding: '7px 10px' }}>
                        <div style={{ fontWeight: 700, color: '#0F2942' }}>{r.name}</div>
                        {r.nameBn && (
                          <div style={{ fontSize: 11, color: '#64748b', marginTop: 1 }}>{r.nameBn}</div>
                        )}
                      </td>
                      <td style={{ padding: '7px 10px', color: '#64748b', fontSize: 12 }}>{r.category}</td>
                      <td style={{ padding: '7px 10px' }}>
                        <input
                          type="number"
                          min={0}
                          value={r.rate || ''}
                          placeholder="0"
                          onChange={(e) =>
                            setRateChart((prev) =>
                              prev.map((x) =>
                                x.id === r.id ? { ...x, rate: Math.max(0, Number(e.target.value) || 0) } : x
                              )
                            )
                          }
                          style={{
                            ...inputStyle,
                            padding: '5px 8px',
                            fontSize: 13,
                            fontWeight: 800,
                            textAlign: 'right',
                            borderColor: hasRate ? '#cbd5e1' : '#f59e0b',
                            color: hasRate ? '#0F2942' : '#b45309',
                          }}
                        />
                      </td>
                      <td style={{ padding: '7px 8px', textAlign: 'center' }}>
                        <input
                          type="checkbox"
                          checked={Boolean(r.fasting)}
                          onChange={(e) =>
                            setRateChart((prev) =>
                              prev.map((x) => (x.id === r.id ? { ...x, fasting: e.target.checked } : x))
                            )
                          }
                        />
                      </td>
                      <td style={{ padding: '7px 8px', textAlign: 'center' }}>
                        <input
                          type="checkbox"
                          checked={Boolean(r.govtFixed)}
                          onChange={(e) =>
                            setRateChart((prev) =>
                              prev.map((x) => (x.id === r.id ? { ...x, govtFixed: e.target.checked } : x))
                            )
                          }
                        />
                      </td>
                      <td style={{ padding: '7px 8px', textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={() => setRateChart((prev) => prev.filter((x) => x.id !== r.id))}
                          style={{ border: 'none', background: 'transparent', color: '#dc2626', cursor: 'pointer' }}
                          title="তালিকা থেকে সরান"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

const cardStyle = {
  background: '#ffffff',
  border: '1px solid #e2e8f0',
  borderRadius: 14,
  padding: 16,
  boxShadow: '0 2px 8px rgba(15,41,66,0.04)',
};

const inputStyle = {
  width: '100%',
  padding: '8px 10px',
  borderRadius: 9,
  border: '1.5px solid #cbd5e1',
  fontSize: 13,
  fontFamily: 'inherit',
  color: '#0f172a',
  background: '#fff',
  boxSizing: 'border-box',
  outline: 'none',
};

const secBtnStyle = {
  padding: '8px 12px',
  borderRadius: 9,
  border: '1.5px solid #cbd5e1',
  background: '#fff',
  color: '#0F2942',
  fontSize: 12.5,
  fontWeight: 700,
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: 5,
  fontFamily: 'inherit',
};

const tabBtnStyle = (active) => ({
  padding: '7px 13px',
  borderRadius: 9,
  border: `1px solid ${active ? '#5eead4' : 'rgba(255,255,255,0.28)'}`,
  background: active ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.08)',
  color: '#fff',
  fontSize: 12.5,
  fontWeight: 700,
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  fontFamily: 'inherit',
});
