// src/components/admin/PrescriptionQuoteManager.jsx
// ==================================================
// 🧾 1-Click AI Prescription Reader & Lab Quotation Desk (Staff-Only)
// ==================================================
// ✅ Upload / Camera / Ctrl+V Paste prescription photo -> AI extracts tests in seconds
// ✅ Pre-loaded with official 72-test Al-Afiyah Hospital Rate Chart (Private, Staff-Only)
// ✅ Editable Rate Chart saved privately in Firestore (never exposed on public /tests)
// ✅ Smart Govt. Fixed-Rate toggle + Live Discount % + Extra Flat Discount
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
  Settings,
  Save,
  RotateCcw,
  AlertCircle,
  CheckCircle2,
  ClipboardPaste,
} from 'lucide-react';
import { db, doc, getDoc, setDoc } from '../../firebase';
import { getAuthHeaders } from '../../utils/authHeader';

// ==================================================
// 🔒 Official Al-Afiyah Hospital Rate Chart (Private — Staff Desk Only)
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

export default function PrescriptionQuoteManager({ hospitalId = 'alafiyah_main', user }) {
  const [subTab, setSubTab] = useState('quote'); // 'quote' | 'rates'
  const [rateChart, setRateChart] = useState(DEFAULT_RATE_CHART);
  const [defaultDiscount, setDefaultDiscount] = useState(25);
  const [savingRates, setSavingRates] = useState(false);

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
  const [discountPercent, setDiscountPercent] = useState(25);
  const [extraFlatDiscount, setExtraFlatDiscount] = useState('');
  const [prepNote, setPrepNote] = useState('');
  const [copied, setCopied] = useState(false);

  // Manual search / add test
  const [testSearch, setTestSearch] = useState('');
  const [customTestName, setCustomTestName] = useState('');
  const [customTestRate, setCustomTestRate] = useState('');

  // Rate chart manager state
  const [rateSearch, setRateSearch] = useState('');
  const [newRateName, setNewRateName] = useState('');
  const [newRateAmount, setNewRateAmount] = useState('');
  const [newRateCat, setNewRateCat] = useState('Biochemistry');
  const [newRateFasting, setNewRateFasting] = useState(false);
  const [newRateFixed, setNewRateFixed] = useState(false);

  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  // Load saved custom rate chart from Firestore (falls back to official 72-test chart)
  useEffect(() => {
    if (!hospitalId) return;
    let mounted = true;
    getDoc(doc(db, 'hospitals', hospitalId, 'settings', 'labRateChart'))
      .then((snap) => {
        if (!mounted || !snap.exists()) return;
        const data = snap.data() || {};
        if (Array.isArray(data.items) && data.items.length > 0) {
          setRateChart(data.items);
        }
        if (typeof data.defaultDiscount === 'number') {
          setDefaultDiscount(data.defaultDiscount);
          setDiscountPercent(data.defaultDiscount);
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
      setStatusBanner({ type: 'error', text: err.message || 'ছবি লোড করা যায়নি।' });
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

  const handleScanPrescription = async () => {
    if (!imagePayload?.base64) {
      setStatusBanner({ type: 'error', text: 'আগে প্রেসক্রিপশনের ছবি আপলোড বা পেস্ট (Ctrl+V) করুন।' });
      return;
    }
    setScanning(true);
    setStatusBanner(null);
    try {
      const headers = await getAuthHeaders({ 'Content-Type': 'application/json' });
      const resp = await fetch('/api/chatbot', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          action: 'prescription_ocr',
          hospitalId,
          imageBase64: imagePayload.base64,
          mimeType: imagePayload.mimeType,
          rateChart: rateChart.map((r) => ({ id: r.id, name: r.name, category: r.category })),
        }),
      });
      const json = await resp.json().catch(() => ({}));
      if (!resp.ok || !json?.success) {
        setStatusBanner({ type: 'error', text: json?.error || 'প্রেসক্রিপশন পড়া যায়নি।' });
        return;
      }

      if (json.patientName && !patientName.trim()) setPatientName(json.patientName);
      if (json.doctorName && !doctorName.trim()) setDoctorName(json.doctorName);
      if (json.prepNoteBn) setPrepNote(json.prepNoteBn);
      setOcrMeta({ model: json.model, count: (json.tests || []).length });

      const rateById = new Map(rateChart.map((r) => [r.id, r]));
      const extracted = (json.tests || []).map((t, idx) => {
        const matched = t.matchedId ? rateById.get(t.matchedId) : null;
        return {
          uid: `ocr_${Date.now()}_${idx}`,
          rateId: matched?.id || '',
          name: matched?.name || t.suggestedName || t.writtenText || 'Unknown Test',
          writtenText: t.writtenText || '',
          rate: matched ? Number(matched.rate) : 0,
          govtFixed: Boolean(matched?.govtFixed),
          fasting: Boolean(matched?.fasting || t.fasting),
          confidence: t.confidence || (matched ? 'high' : 'low'),
          unmatched: !matched,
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
    setQuoteItems((prev) => [
      ...prev,
      {
        uid: `man_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        rateId: item.id,
        name: item.name,
        writtenText: '',
        rate: Number(item.rate) || 0,
        govtFixed: Boolean(item.govtFixed),
        fasting: Boolean(item.fasting),
        confidence: 'high',
        unmatched: false,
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
    setStatusBanner(null);
  };

  // Calculations
  const totals = useMemo(() => {
    const subtotal = quoteItems.reduce((sum, it) => sum + (Number(it.rate) || 0), 0);
    const discountableSum = quoteItems.reduce(
      (sum, it) => sum + (it.govtFixed ? 0 : Number(it.rate) || 0),
      0
    );
    const pct = Math.max(0, Math.min(100, Number(discountPercent) || 0));
    const percentDiscountAmt = Math.round((discountableSum * pct) / 100);
    const flatAmt = Math.max(0, Number(extraFlatDiscount) || 0);
    const totalDiscount = Math.min(subtotal, percentDiscountAmt + flatAmt);
    const netPayable = Math.max(0, subtotal - totalDiscount);
    const hasFasting = quoteItems.some((it) => it.fasting);
    const hasLowerUsg = quoteItems.some((it) => /lower abdomen|kub|pregnancy/i.test(it.name));
    return {
      subtotal,
      discountableSum,
      percentDiscountAmt,
      flatAmt,
      totalDiscount,
      netPayable,
      hasFasting,
      hasLowerUsg,
    };
  }, [quoteItems, discountPercent, extraFlatDiscount]);

  const autoPrepText = useMemo(() => {
    if (prepNote.trim()) return prepNote.trim();
    const tips = [];
    if (totals.hasFasting) {
      tips.push('খালি পেটের পরীক্ষা (FBS / Lipid / USG Whole Abdomen) থাকায় রক্ত/স্ক্যানের আগে ৮–১২ ঘণ্টা খালি পেটে আসবেন (শুধু সাধারণ পানি পান করা যাবে)।');
    }
    if (totals.hasLowerUsg) {
      tips.push('USG (Lower Abdomen / KUB / Pregnancy)-এর আগে পর্যাপ্ত পানি পান করে প্রস্রাবের চাপ রেখে আসুন।');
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
      ...quoteItems.map((it, i) => {
        const tag = it.govtFixed ? ' _(Govt. Fixed)_' : '';
        return `${i + 1}. ${it.name}${tag} — ${formatTaka(it.rate)}`;
      }),
      '',
      `মোট নিয়মিত মূল্য: ${formatTaka(totals.subtotal)}`,
      totals.totalDiscount > 0
        ? `বিশেষ ডিসকাউন্ট (${discountPercent}%${totals.flatAmt > 0 ? ` + ${formatTaka(totals.flatAmt)}` : ''}): -${formatTaka(totals.totalDiscount)}`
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
  }, [quoteItems, patientName, doctorName, totals, discountPercent, autoPrepText]);

  const handleCopyQuote = async () => {
    if (!quoteItems.length) return;
    try {
      await navigator.clipboard.writeText(whatsappMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setStatusBanner({ type: 'error', text: 'কপি করা যায়নি।' });
    }
  };

  const handleSendWhatsApp = () => {
    if (!quoteItems.length) return;
    const waNum = normalizeWhatsAppBD(patientPhone);
    const url = waNum
      ? `https://wa.me/${waNum}?text=${encodeURIComponent(whatsappMessage)}`
      : `https://wa.me/?text=${encodeURIComponent(whatsappMessage)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handlePrintSlip = () => {
    if (!quoteItems.length) return;
    const win = window.open('', '_blank', 'width=760,height=900');
    if (!win) return;
    const rowsHtml = quoteItems
      .map(
        (it, i) => `<tr>
          <td style="padding:7px 8px;border-bottom:1px solid #e2e8f0;">${i + 1}</td>
          <td style="padding:7px 8px;border-bottom:1px solid #e2e8f0;font-weight:600;">${it.name}${
            it.govtFixed ? ' <span style="font-size:11px;color:#64748b;">(Fixed Rate)</span>' : ''
          }</td>
          <td style="padding:7px 8px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:700;">${formatTaka(
            it.rate
          )}</td>
        </tr>`
      )
      .join('');
    const todayStr = new Date().toLocaleDateString('en-GB');
    win.document.write(`<!DOCTYPE html>
<html lang="bn"><head><meta charset="UTF-8"/><title>Diagnostic Quotation — Al-Afiyah Hospital</title>
<style>
  body { font-family: 'Segoe UI', 'Noto Sans Bengali', Arial, sans-serif; color: #0f172a; margin: 24px; }
  .box { max-width: 680px; margin: 0 auto; border: 1.5px solid #cbd5e1; border-radius: 14px; overflow: hidden; }
  .head { background: #0f2942; color: #fff; padding: 18px 22px; display: flex; justify-content: space-between; align-items: center; }
  .body { padding: 20px 22px; }
  table { width: 100%; border-collapse: collapse; font-size: 13.5px; margin-top: 12px; }
  th { background: #f1f5f9; text-align: left; padding: 8px; border-bottom: 2px solid #cbd5e1; }
  .sum { margin-top: 16px; background: #f0fdfa; border: 1px solid #99f6e4; border-radius: 10px; padding: 12px 16px; }
  .sum-row { display: flex; justify-content: space-between; padding: 3px 0; font-size: 14px; }
  .net { font-size: 18px; font-weight: 800; color: #0d7c73; border-top: 1px dashed #5eead4; margin-top: 6px; padding-top: 6px; }
  @media print { body { margin: 0; } .no-print { display: none; } }
</style></head><body>
  <div class="box">
    <div class="head">
      <div>
        <div style="font-size:19px;font-weight:800;">আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার</div>
        <div style="font-size:12px;color:#99f6e4;margin-top:2px;">বাকলিয়া এক্সেস রোড, চট্টগ্রাম • ল্যাব: 01898-792305 • সিরিয়াল: 01886-776512</div>
      </div>
      <div style="text-align:right;font-size:12px;">
        <div style="font-weight:700;color:#fde68a;">LAB ESTIMATE / QUOTATION</div>
        <div>তারিখ: ${todayStr}</div>
      </div>
    </div>
    <div class="body">
      <div style="display:flex;justify-content:space-between;font-size:13.5px;margin-bottom:8px;flex-wrap:wrap;gap:8px;">
        <div><strong>রোগীর নাম:</strong> ${patientName || '—'}</div>
        <div><strong>মোবাইল:</strong> ${patientPhone || '—'}</div>
        ${doctorName ? `<div><strong>চিকিৎসক:</strong> ${doctorName}</div>` : ''}
      </div>
      <table>
        <thead><tr><th style="width:40px;">#</th><th>পরীক্ষার নাম</th><th style="text-align:right;width:120px;">নিয়মিত মূল্য</th></tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      <div class="sum">
        <div class="sum-row"><span>মোট নিয়মিত মূল্য:</span><strong>${formatTaka(totals.subtotal)}</strong></div>
        ${
          totals.totalDiscount > 0
            ? `<div class="sum-row" style="color:#b45309;"><span>বিশেষ ডিসকাউন্ট (${discountPercent}%${
                totals.flatAmt > 0 ? ` + ${formatTaka(totals.flatAmt)}` : ''
              }):</span><strong>-${formatTaka(totals.totalDiscount)}</strong></div>`
            : ''
        }
        <div class="sum-row net"><span>সর্বমোট প্রদেয়:</span><span>${formatTaka(totals.netPayable)}</span></div>
      </div>
      ${
        autoPrepText
          ? `<div style="margin-top:12px;padding:10px 12px;background:#fffbeb;border:1px solid #fde68a;border-radius:8px;font-size:12.5px;color:#78350f;"><strong>📋 পরীক্ষার প্রস্তুতি:</strong> ${autoPrepText}</div>`
          : ''
      }
      <div style="margin-top:16px;font-size:11.5px;color:#64748b;text-align:center;">
        * এটি একটি সম্ভাব্য বিল কোটেশন। হোম স্যাম্পল কালেকশন ও রিপোর্ট তথ্যের জন্য কল করুন: 01898-792305।
      </div>
    </div>
  </div>
  <div class="no-print" style="text-align:center;margin-top:16px;">
    <button onclick="window.print()" style="padding:10px 24px;border:none;border-radius:999px;background:#0d7c73;color:#fff;font-weight:700;cursor:pointer;">🖨️ প্রিন্ট করুন</button>
  </div>
</body></html>`);
    win.document.close();
  };

  // Manual search matches from rate chart
  const searchMatches = useMemo(() => {
    const q = testSearch.trim().toLowerCase();
    if (!q) return [];
    return rateChart
      .filter((r) => r.name.toLowerCase().includes(q) || (r.category || '').toLowerCase().includes(q))
      .slice(0, 10);
  }, [testSearch, rateChart]);

  // Rate chart editor helpers
  const filteredRates = useMemo(() => {
    const q = rateSearch.trim().toLowerCase();
    if (!q) return rateChart;
    return rateChart.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        (r.category || '').toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q)
    );
  }, [rateChart, rateSearch]);

  const handleAddRateItem = (e) => {
    e.preventDefault();
    if (!newRateName.trim() || !newRateAmount) return;
    const nextItem = {
      id: `RC-${Date.now().toString().slice(-4)}`,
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
      await setDoc(
        doc(db, 'hospitals', hospitalId, 'settings', 'labRateChart'),
        {
          items: rateChart,
          defaultDiscount: Number(defaultDiscount) || 0,
          updatedAt: new Date().toISOString(),
          updatedBy: user?.uid || user?.id || null,
        },
        { merge: true }
      );
      setDiscountPercent(Number(defaultDiscount) || 0);
      setStatusBanner({ type: 'success', text: `✅ রেট চার্ট (${rateChart.length}টি টেস্ট) সফলভাবে সেভ হয়েছে!` });
    } catch (err) {
      setStatusBanner({ type: 'error', text: err.message || 'রেট চার্ট সেভ করা যায়নি।' });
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
            <FileScan size={22} /> ১-ক্লিক প্রেসক্রিপশন রিডার ও ল্যাব কোটেশন
          </div>
          <div style={{ fontSize: 13, color: '#ccfbf1', marginTop: 4 }}>
            প্রেসক্রিপশনের ছবি আপলোড বা Ctrl+V পেস্ট করুন → AI টেস্ট পড়ে ডিসকাউন্টসহ বিল ও WhatsApp মেসেজ রেডি করে দেবে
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
          <button
            type="button"
            onClick={() => {
              setSubTab('rates');
              setStatusBanner(null);
            }}
            style={tabBtnStyle(subTab === 'rates')}
          >
            <Settings size={14} /> রেট চার্ট ({rateChart.length})
          </button>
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
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(360px, 100%), 1fr))', gap: 16 }}>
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

            {/* Manual Quick Search & Add from Official 72-Test Rate Chart */}
            <div style={cardStyle}>
              <div style={{ fontSize: 14, fontWeight: 800, color: '#0F2942', marginBottom: 8 }}>
                🔎 ম্যানুয়ালি টেস্ট সার্চ ও যোগ করুন (ছবি ছাড়াও কোটেশন বানানো যাবে)
              </div>
              <div style={{ position: 'relative', marginBottom: 8 }}>
                <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                <input
                  type="text"
                  value={testSearch}
                  onChange={(e) => setTestSearch(e.target.value)}
                  placeholder="টেস্টের নাম লিখুন (যেমন: CBC, USG, TSH, X-Ray, Echo)..."
                  style={{ ...inputStyle, paddingLeft: 32 }}
                />
              </div>
              {searchMatches.length > 0 && (
                <div style={{ maxHeight: 200, overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: 10, marginBottom: 10 }}>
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
                          {item.category} {item.govtFixed ? '• Govt. Fixed' : ''} {item.fasting ? '• খালি পেটে' : ''}
                        </div>
                      </div>
                      <span style={{ fontSize: 13, fontWeight: 800, color: '#0D7C73', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        {formatTaka(item.rate)} <Plus size={14} />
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

          {/* Right Column: Live Quotation Builder + WhatsApp / Print */}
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
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }}>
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
            </div>

            {/* Selected Tests Table */}
            {quoteItems.length === 0 ? (
              <div style={{ padding: '26px 14px', textAlign: 'center', background: '#f8fafc', borderRadius: 12, border: '1px dashed #cbd5e1', color: '#64748b', fontSize: 13 }}>
                বাম পাশ থেকে প্রেসক্রিপশনের ছবি স্ক্যান করুন অথবা ম্যানুয়ালি টেস্ট সার্চ করে যোগ করুন।
              </div>
            ) : (
              <div style={{ overflowX: 'auto', marginBottom: 12 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5 }}>
                  <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#475569' }}>
                      <th style={{ padding: '7px 6px' }}>টেস্ট</th>
                      <th style={{ padding: '7px 6px', width: 84 }}>রেট (৳)</th>
                      <th style={{ padding: '7px 6px', width: 66, textAlign: 'center' }}>Fixed</th>
                      <th style={{ padding: '7px 4px', width: 32 }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {quoteItems.map((it) => (
                      <tr key={it.uid} style={{ borderBottom: '1px solid #f1f5f9', background: it.unmatched ? '#fffbeb' : 'transparent' }}>
                        <td style={{ padding: '6px 6px' }}>
                          <input
                            type="text"
                            value={it.name}
                            onChange={(e) => updateQuoteItem(it.uid, { name: e.target.value })}
                            style={{ ...inputStyle, padding: '4px 7px', fontSize: 12.5, fontWeight: 700 }}
                          />
                          {it.writtenText && it.writtenText.toLowerCase() !== it.name.toLowerCase() && (
                            <div style={{ fontSize: 10.5, color: '#64748b', marginTop: 2 }}>
                              প্রেসক্রিপশনে লেখা: “{it.writtenText}” {it.unmatched ? '⚠️ রেট বসান' : ''}
                            </div>
                          )}
                        </td>
                        <td style={{ padding: '6px 6px' }}>
                          <input
                            type="number"
                            value={it.rate}
                            onChange={(e) => updateQuoteItem(it.uid, { rate: Math.max(0, Number(e.target.value) || 0), unmatched: false })}
                            style={{ ...inputStyle, padding: '4px 6px', fontSize: 12.5, fontWeight: 700, textAlign: 'right' }}
                          />
                        </td>
                        <td style={{ padding: '6px 6px', textAlign: 'center' }}>
                          <input
                            type="checkbox"
                            checked={it.govtFixed}
                            onChange={(e) => updateQuoteItem(it.uid, { govtFixed: e.target.checked })}
                            title="Fixed Rate হলে এতে ডিসকাউন্ট বাদ যাবে"
                            style={{ width: 15, height: 15, accentColor: '#0D7C73', cursor: 'pointer' }}
                          />
                        </td>
                        <td style={{ padding: '6px 4px', textAlign: 'center' }}>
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

            {/* Discount Controls */}
            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 11, padding: '10px 12px', marginBottom: 12 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 6 }}>
                ডিসকাউন্ট (%) নির্বাচন করুন:
              </div>
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'center' }}>
                {[0, 10, 15, 20, 25, 30].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setDiscountPercent(pct)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 999,
                      border: `1.5px solid ${Number(discountPercent) === pct ? '#0D7C73' : '#cbd5e1'}`,
                      background: Number(discountPercent) === pct ? '#0D7C73' : '#fff',
                      color: Number(discountPercent) === pct ? '#fff' : '#334155',
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    {pct}%
                  </button>
                ))}
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={discountPercent}
                  onChange={(e) => setDiscountPercent(Number(e.target.value) || 0)}
                  style={{ ...inputStyle, width: 64, padding: '4px 7px', fontSize: 12, textAlign: 'center' }}
                  title="কাস্টম %"
                />
                <input
                  type="number"
                  min={0}
                  value={extraFlatDiscount}
                  onChange={(e) => setExtraFlatDiscount(e.target.value)}
                  placeholder="অতিরিক্ত ছাড় (৳)"
                  style={{ ...inputStyle, width: 116, padding: '4px 8px', fontSize: 12 }}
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
                  মোট ডিসকাউন্ট ({discountPercent}%{totals.flatAmt > 0 ? ` + ${formatTaka(totals.flatAmt)}` : ''}):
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
                disabled={quoteItems.length === 0}
                onClick={handleSendWhatsApp}
                style={{
                  padding: '11px 12px',
                  borderRadius: 10,
                  border: 'none',
                  background: quoteItems.length ? '#16a34a' : '#94a3b8',
                  color: '#fff',
                  fontWeight: 800,
                  fontSize: 13.5,
                  cursor: quoteItems.length ? 'pointer' : 'not-allowed',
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
                disabled={quoteItems.length === 0}
                onClick={handleCopyQuote}
                style={{
                  ...secBtnStyle,
                  justifyContent: 'center',
                  opacity: quoteItems.length ? 1 : 0.5,
                }}
              >
                {copied ? <Check size={15} /> : <Copy size={15} />}
                {copied ? 'কপি হয়েছে' : 'কপি'}
              </button>
              <button
                type="button"
                disabled={quoteItems.length === 0}
                onClick={handlePrintSlip}
                style={{
                  ...secBtnStyle,
                  justifyContent: 'center',
                  background: '#0F2942',
                  color: '#fff',
                  borderColor: '#0F2942',
                  opacity: quoteItems.length ? 1 : 0.5,
                }}
              >
                <Printer size={15} /> প্রিন্ট
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PRIVATE RATE CHART MANAGER */}
      {subTab === 'rates' && (
        <div style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
            <div>
              <div style={{ fontSize: 15.5, fontWeight: 800, color: '#0F2942' }}>
                🔒 প্রাইভেট ল্যাব রেট চার্ট (শুধুমাত্র স্টাফদের জন্য — পাবলিক ওয়েবসাইটে দেখাবে না)
              </div>
              <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                যেকোনো টেস্টের দাম পরিবর্তন বা নতুন টেস্ট যুক্ত করে উপরে “সেভ করুন” চাপুন।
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
                  onChange={(e) => setDefaultDiscount(Number(e.target.value) || 0)}
                  style={{ ...inputStyle, width: 64, padding: '5px 8px', textAlign: 'center' }}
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
                <Save size={15} /> {savingRates ? 'সেভ হচ্ছে...' : 'রেট চার্ট সেভ করুন'}
              </button>
            </div>
          </div>

          {/* Add new rate item form */}
          <form onSubmit={handleAddRateItem} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', padding: 12, background: '#f8fafc', borderRadius: 11, border: '1px solid #e2e8f0', marginBottom: 12 }}>
            <input
              type="text"
              value={newRateName}
              onChange={(e) => setNewRateName(e.target.value)}
              placeholder="নতুন টেস্টের নাম (যেমন: Vitamin D 25-OH)"
              style={{ ...inputStyle, flex: '2 1 200px', fontSize: 12.5 }}
              required
            />
            <input
              type="number"
              value={newRateAmount}
              onChange={(e) => setNewRateAmount(e.target.value)}
              placeholder="রেট (৳)"
              style={{ ...inputStyle, width: 100, fontSize: 12.5 }}
              required
            />
            <select value={newRateCat} onChange={(e) => setNewRateCat(e.target.value)} style={{ ...inputStyle, width: 135, fontSize: 12.5 }}>
              {['Hematology', 'Biochemistry', 'Pathology', 'Microbiology', 'Immunology', 'Hormone', 'X-Ray', 'USG', 'Cardiac', 'Other'].map((c) => (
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
              <Plus size={14} /> যোগ করুন
            </button>
          </form>

          {/* Search rates */}
          <div style={{ position: 'relative', maxWidth: 340, marginBottom: 10 }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
            <input
              type="text"
              value={rateSearch}
              onChange={(e) => setRateSearch(e.target.value)}
              placeholder="রেট চার্টে টেস্ট খুঁজুন..."
              style={{ ...inputStyle, paddingLeft: 30, fontSize: 12.5 }}
            />
          </div>

          <div style={{ maxHeight: 460, overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: 10 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5 }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#475569', position: 'sticky', top: 0 }}>
                  <th style={{ padding: '8px 10px' }}>টেস্টের নাম</th>
                  <th style={{ padding: '8px 10px', width: 115 }}>বিভাগ</th>
                  <th style={{ padding: '8px 10px', width: 105 }}>রেট (৳)</th>
                  <th style={{ padding: '8px 8px', width: 70, textAlign: 'center' }}>খালি পেট</th>
                  <th style={{ padding: '8px 8px', width: 75, textAlign: 'center' }}>Fixed</th>
                  <th style={{ padding: '8px 8px', width: 42 }}></th>
                </tr>
              </thead>
              <tbody>
                {filteredRates.map((r) => (
                  <tr key={r.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '6px 10px', fontWeight: 600, color: '#0F2942' }}>{r.name}</td>
                    <td style={{ padding: '6px 10px', color: '#64748b' }}>{r.category}</td>
                    <td style={{ padding: '6px 10px' }}>
                      <input
                        type="number"
                        value={r.rate}
                        onChange={(e) =>
                          setRateChart((prev) =>
                            prev.map((x) => (x.id === r.id ? { ...x, rate: Math.max(0, Number(e.target.value) || 0) } : x))
                          )
                        }
                        style={{ ...inputStyle, padding: '4px 7px', fontSize: 12.5, fontWeight: 700, textAlign: 'right' }}
                      />
                    </td>
                    <td style={{ padding: '6px 8px', textAlign: 'center' }}>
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
                    <td style={{ padding: '6px 8px', textAlign: 'center' }}>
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
                    <td style={{ padding: '6px 8px', textAlign: 'center' }}>
                      <button
                        type="button"
                        onClick={() => setRateChart((prev) => prev.filter((x) => x.id !== r.id))}
                        style={{ border: 'none', background: 'transparent', color: '#dc2626', cursor: 'pointer' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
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
