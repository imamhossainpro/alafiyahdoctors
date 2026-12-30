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
  History,
  Lock,
} from 'lucide-react';
import { getAuthHeaders } from '../../utils/authHeader';
import QuotationSlipModal from './QuotationSlipModal';
import QuotationHistoryPanel from './QuotationHistoryPanel';
import {
  generateQuoteNo,
  saveLabQuotation,
} from '../../services/labQuotationService';
import { syncAutoConsumables } from '../../utils/labConsumables';

const DEFAULT_DISCOUNT_PERCENT = 15;
const QUICK_DISCOUNTS = [0, 5, 10, 15, 20, 25, 30];

// 🔒 Strictly allowed roles for private 2,029-test rate chart
const ALLOWED_PRICE_ROLES = new Set([
  'super-admin',
  'super_admin',
  'admin',
  'sub-admin',
  'moderator',
  'editor',
]);

const FALLBACK_CATEGORIES = [
  'Biochemistry',
  'Digital X-Ray',
  'Ultrasonography 4D/3D',
  'Immunology & Hormone',
  'Clinical Pathology',
  'Histopathology',
  'MRI',
  'CT Scan',
  'Serology',
  'Microbiology',
  'Cyto-Pathology',
  'Haematology',
  'Dental',
  'Nuclear Medicine',
  'PCR Lab',
  'Endoscopy',
  'Cardiac',
  'ECG & Cardiac',
  'Ophthalmology',
  'Bone Densitometry',
  'Vaccination Center',
  'General & Consultation',
  'Others & Procedures',
];

function compressImageToBase64(file, maxDim = 1024, quality = 0.78) {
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
  const hasRoleAccess = ALLOWED_PRICE_ROLES.has(String(user?.role || '').toLowerCase());
  const [subTab, setSubTab] = useState(
    initialView === 'rates' && canEditPrices ? 'rates' : 'quote'
  );
  const [rateChart, setRateChart] = useState([]);
  const [loadingRates, setLoadingRates] = useState(true);
  const [rateLoadError, setRateLoadError] = useState('');
  const [rateVisibleCount, setRateVisibleCount] = useState(100);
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
  const [slipModalOpen, setSlipModalOpen] = useState(false);
  const [activeQuoteNo, setActiveQuoteNo] = useState('');
  const [savingQuote, setSavingQuote] = useState(false);
  const [autoConsumables, setAutoConsumables] = useState(true);
  const [dismissedConsumables, setDismissedConsumables] = useState(() => new Set());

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

  // 🔒 Load official 2,029-test rate chart securely from server API (0 bytes in public JS!)
  useEffect(() => {
    if (!hospitalId || !hasRoleAccess) {
      setLoadingRates(false);
      return;
    }
    let mounted = true;
    setLoadingRates(true);
    setRateLoadError('');
    (async () => {
      try {
        const headers = await getAuthHeaders({ 'Content-Type': 'application/json' });
        const resp = await fetch('/api/chatbot', {
          method: 'POST',
          headers,
          body: JSON.stringify({ action: 'get_lab_rate_chart', hospitalId }),
        });
        const json = await resp.json().catch(() => ({}));
        if (!mounted) return;
        if (!resp.ok || !json?.success) {
          setRateLoadError(json?.error || 'টেস্ট প্রাইস তালিকা লোড করা যায়নি।');
          return;
        }
        if (Array.isArray(json.items)) {
          setRateChart(json.items);
        }
        if (typeof json.defaultDiscount === 'number') {
          const clamped = clampPct(json.defaultDiscount);
          setDefaultDiscount(clamped);
          setDiscountPercent(clamped);
        }
      } catch (err) {
        if (mounted) setRateLoadError(err?.message || 'সার্ভার থেকে টেস্ট প্রাইস লোড করা যায়নি।');
      } finally {
        if (mounted) setLoadingRates(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [hospitalId, hasRoleAccess]);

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
      const rateByName = new Map(
        rateChart.map((r) => [String(r.name || '').trim().toLowerCase(), r])
      );
      const activeGlobalPct = clampPct(discountPercent);
      const extracted = (json.tests || []).map((t, idx) => {
        const matched =
          (t.matchedId ? rateById.get(t.matchedId) : null) ||
          (t.suggestedName
            ? rateByName.get(String(t.suggestedName).trim().toLowerCase())
            : null);
        const isFixed = Boolean(matched ? matched.govtFixed : t.govtFixed);
        const matchedRate = matched
          ? Number(matched.rate) || 0
          : Number(t.rate) || 0;
        const resolvedId = matched?.id || t.matchedId || '';
        return {
          uid: `ocr_${Date.now()}_${idx}`,
          rateId: resolvedId,
          code: matched?.code || t.code || '',
          category: matched?.category || t.category || '',
          name: matched?.name || t.suggestedName || t.writtenText || 'Unknown Test',
          writtenText: t.writtenText || '',
          rate: matchedRate,
          discountPercent: isFixed ? 0 : activeGlobalPct,
          govtFixed: isFixed,
          fasting: Boolean(matched?.fasting || t.fasting),
          confidence: t.confidence || (resolvedId ? 'high' : 'low'),
          unmatched: matchedRate <= 0,
        };
      });

      if (extracted.length === 0) {
        setStatusBanner({
          type: 'error',
          text: 'এই ছবিতে কোনো ডায়াগনস্টিক টেস্ট শনাক্ত হয়নি। নিচে থেকে ম্যানুয়ালি টেস্ট সার্চ করে যোগ করুন।',
        });
      } else {
        const freshDismissed = new Set();
        setDismissedConsumables(freshDismissed);
        const withConsumables = syncAutoConsumables(
          extracted,
          rateChart,
          autoConsumables,
          freshDismissed
        );
        const addedConsumableCount = withConsumables.filter((x) => x.isAutoConsumable).length;
        setQuoteItems(withConsumables);
        const unmatchedCount = extracted.filter((x) => x.unmatched).length;
        setStatusBanner({
          type: 'success',
          text: `✅ AI সফলভাবে ${extracted.length}টি টেস্ট পড়েছে${
            addedConsumableCount > 0 ? ` (+ ${addedConsumableCount}টি টিউব/নিডল/পট স্বয়ংক্রিয়ভাবে যোগ হয়েছে)` : ''
          }!${unmatchedCount > 0 ? ` (${unmatchedCount}টি টেস্টের রেট পাশে বসিয়ে দিন)` : ''}`,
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
    setQuoteItems((prev) =>
      syncAutoConsumables(
        [
          ...prev,
          {
            uid: `man_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            rateId: item.id,
            code: item.code || '',
            category: item.category || '',
            name: item.name,
            writtenText: '',
            rate: rateVal,
            discountPercent: isFixed ? 0 : clampPct(discountPercent),
            govtFixed: isFixed,
            fasting: Boolean(item.fasting),
            confidence: 'high',
            unmatched: rateVal <= 0,
          },
        ],
        rateChart,
        autoConsumables,
        dismissedConsumables
      )
    );
    setTestSearch('');
  };

  const addCustomAdHocTest = () => {
    if (!customTestName.trim()) return;
    setQuoteItems((prev) =>
      syncAutoConsumables(
        [
          ...prev,
          {
            uid: `adhoc_${Date.now()}`,
            rateId: '',
            code: '',
            category: '',
            name: customTestName.trim(),
            writtenText: '',
            rate: Math.max(0, Number(customTestRate) || 0),
            discountPercent: clampPct(discountPercent),
            govtFixed: false,
            fasting: false,
            confidence: 'high',
            unmatched: false,
          },
        ],
        rateChart,
        autoConsumables,
        dismissedConsumables
      )
    );
    setCustomTestName('');
    setCustomTestRate('');
  };

  const updateQuoteItem = (uid, patch) => {
    setQuoteItems((prev) => {
      const target = prev.find((it) => it.uid === uid);
      const next = prev.map((it) =>
        it.uid === uid
          ? { ...it, ...patch, ...(it.isAutoConsumable ? { userEdited: true } : {}) }
          : it
      );
      if (target && !target.isAutoConsumable && 'name' in patch) {
        return syncAutoConsumables(next, rateChart, autoConsumables, dismissedConsumables);
      }
      return next;
    });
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
              ...(it.isAutoConsumable ? { userEdited: true } : {}),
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
              ...(it.isAutoConsumable ? { userEdited: true } : {}),
            }
          : it
      )
    );
  };

  const removeQuoteItem = (uid) => {
    const removed = quoteItems.find((it) => it.uid === uid);
    if (removed?.isAutoConsumable && removed?.consumableKey) {
      const nextDismissed = new Set(dismissedConsumables);
      nextDismissed.add(removed.consumableKey);
      setDismissedConsumables(nextDismissed);
      setQuoteItems((prev) => prev.filter((it) => it.uid !== uid));
      return;
    }
    setQuoteItems((prev) =>
      syncAutoConsumables(
        prev.filter((it) => it.uid !== uid),
        rateChart,
        autoConsumables,
        dismissedConsumables
      )
    );
  };

  const toggleAutoConsumables = () => {
    const nextEnabled = !autoConsumables;
    setAutoConsumables(nextEnabled);
    const freshDismissed = new Set();
    if (nextEnabled) setDismissedConsumables(freshDismissed);
    setQuoteItems((prev) =>
      syncAutoConsumables(prev, rateChart, nextEnabled, nextEnabled ? freshDismissed : dismissedConsumables)
    );
  };

  const clearQuote = () => {
    setQuoteItems([]);
    setDismissedConsumables(new Set());
    setPreviewUrl('');
    setImagePayload(null);
    setOcrMeta(null);
    setPatientName('');
    setPatientPhone('');
    setDoctorName('');
    setPrepNote('');
    setExtraFlatDiscount('');
    setDiscountPercent(clampPct(defaultDiscount));
    setActiveQuoteNo('');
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
        if (it.isAutoConsumable) {
          return `${i + 1}. ${it.name} — ${formatTaka(it.rate)}`;
        }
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
      `✅ *সর্বমোট মূল্য: ${formatTaka(totals.netPayable)}*`,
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

  const persistCurrentQuotation = async (channel = 'manual', showSuccess = false) => {
    if (!computedRows.length) return null;
    const qNo = activeQuoteNo || generateQuoteNo();
    if (!activeQuoteNo) setActiveQuoteNo(qNo);
    setSavingQuote(true);
    try {
      const saved = await saveLabQuotation(hospitalId, {
        quoteNo: qNo,
        patientName,
        patientPhone,
        doctorName,
        computedRows,
        totals,
        prepNote: autoPrepText,
        deliveryChannel: channel,
        user,
      });
      if (showSuccess) {
        setStatusBanner({
          type: 'success',
          text: `✅ কোটেশন #${qNo} হিস্ট্রিতে সেভ হয়েছে! (কোটেশন হিস্ট্রি ট্যাবে কনভার্সন ট্র্যাক করতে পারবেন)`,
        });
      }
      return saved;
    } catch (err) {
      if (showSuccess) {
        setStatusBanner({ type: 'error', text: err?.message || 'কোটেশন হিস্ট্রিতে সেভ করা যায়নি।' });
      } else {
        console.warn('⚠️ Auto-save quotation failed:', err?.message);
      }
      return null;
    } finally {
      setSavingQuote(false);
    }
  };

  const handleLoadQuoteFromHistory = (rec) => {
    if (!rec) return;
    setActiveQuoteNo(rec.quoteNo || rec.id || '');
    setPatientName(rec.patientName === 'অজানা রোগী' ? '' : rec.patientName || '');
    setPatientPhone(rec.patientPhone || '');
    setDoctorName(rec.doctorName || '');
    setPrepNote(rec.prepNote || '');
    setExtraFlatDiscount('');
    setQuoteItems(
      (rec.items || []).map((it, idx) => ({
        uid: `hist_${Date.now()}_${idx}`,
        rateId: '',
        code: it.code || '',
        name: it.name || '',
        writtenText: '',
        rate: Number(it.rate) || 0,
        discountPercent: Number(it.rowPct) || 0,
        govtFixed: Boolean(it.govtFixed),
        fasting: Boolean(it.fasting),
        confidence: 'high',
        unmatched: false,
      }))
    );
    setSubTab('quote');
    setStatusBanner({
      type: 'success',
      text: `🧾 কোটেশন #${rec.quoteNo || rec.id} এডিটরে লোড করা হয়েছে — চাইলে স্লিপ/WhatsApp পুনরায় পাঠান।`,
    });
  };

  const handleCopyQuote = async () => {
    if (!computedRows.length) return;
    try {
      await navigator.clipboard.writeText(whatsappMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      persistCurrentQuotation('copy', false);
    } catch {
      setStatusBanner({ type: 'error', text: 'কপি করা যায়নি।' });
    }
  };

  const handleSendWhatsApp = () => {
    if (!computedRows.length) return;
    persistCurrentQuotation('whatsapp', false);
    const waNum = normalizeWhatsAppBD(patientPhone);
    const url = waNum
      ? `https://wa.me/${waNum}?text=${encodeURIComponent(whatsappMessage)}`
      : `https://wa.me/?text=${encodeURIComponent(whatsappMessage)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handlePrintSlip = () => {
    if (!computedRows.length) return;
    const qNo = activeQuoteNo || generateQuoteNo();
    if (!activeQuoteNo) setActiveQuoteNo(qNo);
    persistCurrentQuotation('slip', false);
    setSlipModalOpen(true);
  };

  // Dynamic department list from loaded 2,029-test official catalog
  const allCategories = useMemo(() => {
    const set = new Set(FALLBACK_CATEGORIES);
    rateChart.forEach((r) => {
      if (r.category) set.add(r.category);
    });
    return Array.from(set).sort();
  }, [rateChart]);

  // Manual search matches from full 2,029-test rate chart (smart ranking by shortName, code, exact prefix)
  const searchMatches = useMemo(() => {
    const q = testSearch.trim().toLowerCase();
    if (!q) return [];
    const scored = [];
    for (const r of rateChart) {
      const nameL = String(r.name || '').toLowerCase();
      const shortL = String(r.shortName || '').toLowerCase();
      const codeL = String(r.code || '').toLowerCase();
      const catL = String(r.category || '').toLowerCase();
      let score = 0;
      if (shortL === q || codeL === q) score = 100;
      else if (nameL === q) score = 95;
      else if (nameL.startsWith(q) || shortL.startsWith(q) || codeL.startsWith(q)) score = 70;
      else if (nameL.includes(q)) score = 45;
      else if (shortL.includes(q) || codeL.includes(q) || catL.includes(q)) score = 30;
      if (score > 0) {
        if (Number(r.rate) > 0) score += 5;
        scored.push({ r, score });
      }
    }
    scored.sort((a, b) => b.score - a.score || (a.r.sl || 0) - (b.r.sl || 0));
    return scored.slice(0, 20).map((x) => x.r);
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
      if (rateCategoryFilter !== 'all' && (r.category || 'Others & Procedures') !== rateCategoryFilter) return false;
      if (!q) return true;
      return (
        (r.name || '').toLowerCase().includes(q) ||
        (r.shortName || '').toLowerCase().includes(q) ||
        (r.code || '').toLowerCase().includes(q) ||
        (r.category || '').toLowerCase().includes(q) ||
        (r.id || '').toLowerCase().includes(q)
      );
    });
  }, [rateChart, rateSearch, rateFilter, rateCategoryFilter]);

  useEffect(() => {
    setRateVisibleCount(100);
  }, [rateSearch, rateFilter, rateCategoryFilter]);

  const handleAddRateItem = (e) => {
    e.preventDefault();
    if (!newRateName.trim()) return;
    const nextItem = {
      sl: rateChart.length + 1,
      id: `EX-CUST-${Date.now().toString().slice(-5)}`,
      code: `C${Date.now().toString().slice(-4)}`,
      name: newRateName.trim(),
      shortName: '',
      rate: Math.max(0, Number(newRateAmount) || 0),
      category: newRateCat,
      department: newRateCat,
      fasting: newRateFasting,
      govtFixed: newRateFixed,
    };
    setRateChart((prev) => [nextItem, ...prev]);
    setNewRateName('');
    setNewRateAmount('');
    setNewRateFasting(false);
    setNewRateFixed(false);
  };

  const handleSaveRateChart = async (resetToOfficial = false) => {
    if (
      resetToOfficial &&
      !window.confirm('সব কাস্টম এডিট বাদ দিয়ে অফিশিয়াল ২,০২৯টি টেস্টের ফাইনাল প্রাইস তালিকা রিসেট করতে চান?')
    ) {
      return;
    }
    setSavingRates(true);
    setStatusBanner(null);
    try {
      const clampedDefault = clampPct(defaultDiscount);
      const headers = await getAuthHeaders({ 'Content-Type': 'application/json' });
      const resp = await fetch('/api/chatbot', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          action: 'save_lab_rate_chart',
          hospitalId,
          resetToOfficial,
          items: resetToOfficial ? undefined : rateChart,
          defaultDiscount: clampedDefault,
        }),
      });
      const json = await resp.json().catch(() => ({}));
      if (!resp.ok || !json?.success) {
        throw new Error(json?.error || 'টেস্ট প্রাইস সেভ করা যায়নি।');
      }
      if (resetToOfficial && Array.isArray(json.items)) {
        setRateChart(json.items);
      }
      setDefaultDiscount(clampedDefault);
      setDiscountPercent(clampedDefault);
      setStatusBanner({
        type: 'success',
        text: resetToOfficial
          ? `✅ অফিশিয়াল ${json.totalCount}টি টেস্টের ফাইনাল প্রাইস তালিকা রিসেট ও সেভ হয়েছে!`
          : `✅ ${json.totalCount || rateChart.length}টি টেস্টের প্রাইস তালিকা (ডিফল্ট ডিসকাউন্ট ${clampedDefault}%) সফলভাবে সেভ হয়েছে!`,
      });
    } catch (err) {
      setStatusBanner({ type: 'error', text: err.message || 'টেস্ট প্রাইস সেভ করা যায়নি।' });
    } finally {
      setSavingRates(false);
    }
  };

  if (!hasRoleAccess) {
    return (
      <div
        style={{
          ...cardStyle,
          textAlign: 'center',
          padding: '44px 24px',
          maxWidth: 560,
          margin: '24px auto',
        }}
      >
        <Lock size={38} color="#dc2626" style={{ marginBottom: 10 }} />
        <h3 style={{ margin: '0 0 8px', fontSize: 18, color: '#0F2942' }}>
          প্রাইভেট টেস্ট প্রাইস তালিকা সংরক্ষিত
        </h3>
        <p style={{ margin: 0, fontSize: 13.5, color: '#475569', lineHeight: 1.7 }}>
          এই টেস্ট প্রাইস ও কোটেশন মডিউলটি শুধুমাত্র <strong>সুপার এডমিন, এডমিন, মডারেটর ও এডিটর</strong>-দের জন্য সংরক্ষিত।
          অন্য কোনো ইউজার বা রোগীর জন্য এটি উন্মুক্ত নয়।
        </p>
      </div>
    );
  }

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
            {subTab === 'rates' ? <Tags size={22} /> : subTab === 'history' ? <History size={22} /> : <FileScan size={22} />}
            {subTab === 'rates'
              ? 'টেস্ট প্রাইস তালিকা ও প্রাইভেট রেট চার্ট'
              : subTab === 'history'
              ? 'ল্যাব কোটেশন হিস্ট্রি ও কনভার্সন ট্র্যাকার'
              : '১-ক্লিক প্রেসক্রিপশন রিডার ও ল্যাব কোটেশন'}
          </div>
          <div style={{ fontSize: 13, color: '#ccfbf1', marginTop: 4 }}>
            {subTab === 'rates'
              ? 'হাসপাতালের সব ডায়াগনস্টিক টেস্টের প্রাইস এখান থেকে সেট ও আপডেট করুন — কোটেশনে স্বয়ংক্রিয়ভাবে হিসাব হবে (পাবলিক ওয়েবসাইটে দেখাবে না)'
              : subTab === 'history'
              ? 'প্রতিটি কোটেশন অটো সেভ হয় — কে বানালো, কত টাকা, রোগী টেস্ট করালো কিনা (Pending → Done) এবং মাসিক রিপোর্ট দেখুন'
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
          <button
            type="button"
            onClick={() => {
              setSubTab('history');
              setStatusBanner(null);
            }}
            style={tabBtnStyle(subTab === 'history')}
          >
            <History size={14} /> কোটেশন হিস্ট্রি ও রিপোর্ট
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

      {loadingRates && (
        <div style={{ ...cardStyle, textAlign: 'center', color: '#0D7C73', fontWeight: 700, fontSize: 13.5 }}>
          🔒 সার্ভার থেকে অফিশিয়াল ২,০২৯টি প্রাইভেট টেস্ট প্রাইস তালিকা লোড হচ্ছে...
        </div>
      )}

      {rateLoadError && (
        <div
          style={{
            padding: '11px 14px',
            borderRadius: 10,
            background: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#991b1b',
            fontSize: 13,
            fontWeight: 700,
          }}
        >
          ⚠️ {rateLoadError}
        </div>
      )}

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
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#0F2942' }}>
                          {item.name}
                          {item.shortName ? (
                            <span style={{ marginLeft: 6, fontSize: 11, fontWeight: 800, color: '#0369a1', background: '#e0f2fe', padding: '1px 6px', borderRadius: 6 }}>
                              {item.shortName}
                            </span>
                          ) : null}
                        </div>
                        <div style={{ fontSize: 11, color: '#64748b' }}>
                          {item.code ? `${item.code} • ` : ''}
                          {item.category}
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
                🧾 ধাপ ২: লাইভ কোটেশন ({quoteItems.filter((x) => !x.isAutoConsumable).length}টি টেস্ট
                {quoteItems.some((x) => x.isAutoConsumable)
                  ? ` + ${quoteItems.filter((x) => x.isAutoConsumable).length}টি টিউব/নিডল`
                  : ''})
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={toggleAutoConsumables}
                  title="প্রতিটি টেস্ট অনুযায়ী প্রয়োজনীয় Vacuette টিউব, নিডল ও ইউরিন/স্টুল পট স্বয়ংক্রিয়ভাবে যোগ করবে"
                  style={{
                    padding: '4px 10px',
                    borderRadius: 7,
                    border: `1px solid ${autoConsumables ? '#7dd3fc' : '#cbd5e1'}`,
                    background: autoConsumables ? '#f0f9ff' : '#f8fafc',
                    color: autoConsumables ? '#0369a1' : '#64748b',
                    fontSize: 11.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontFamily: 'inherit',
                  }}
                >
                  🧪 অটো টিউব/নিডল: {autoConsumables ? 'চালু' : 'বন্ধ'}
                </button>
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
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5, minWidth: 540 }}>
                  <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#475569' }}>
                      <th style={{ padding: '7px 4px', width: 32, textAlign: 'center' }}>S.N</th>
                      <th style={{ padding: '7px 4px', width: 66 }}>Code</th>
                      <th style={{ padding: '7px 5px' }}>টেস্ট</th>
                      <th style={{ padding: '7px 5px', width: 78, textAlign: 'right' }}>রেট (৳)</th>
                      <th style={{ padding: '7px 5px', width: 74, textAlign: 'center' }}>ছাড় (%)</th>
                      <th style={{ padding: '7px 5px', width: 74, textAlign: 'right' }}>নেট (৳)</th>
                      <th style={{ padding: '7px 4px', width: 46, textAlign: 'center' }} title="Govt. Fixed Rate">Fixed</th>
                      <th style={{ padding: '7px 3px', width: 28 }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {computedRows.map((it, idx) => (
                      <tr
                        key={it.uid}
                        style={{
                          borderBottom: '1px solid #f1f5f9',
                          background: it.unmatched
                            ? '#fffbeb'
                            : it.isAutoConsumable
                            ? '#f0f9ff'
                            : 'transparent',
                        }}
                      >
                        <td style={{ padding: '6px 4px', textAlign: 'center', fontWeight: 700, color: '#64748b', fontSize: 11.5 }}>
                          {String(idx + 1).padStart(2, '0')}
                        </td>
                        <td style={{ padding: '6px 4px', fontFamily: "Consolas, 'Courier New', monospace", fontSize: 11, fontWeight: 700, color: '#0F2942', whiteSpace: 'nowrap' }}>
                          {it.code || '—'}
                        </td>
                        <td style={{ padding: '6px 5px' }}>
                          <input
                            type="text"
                            value={it.name}
                            onChange={(e) => updateQuoteItem(it.uid, { name: e.target.value })}
                            style={{ ...inputStyle, padding: '4px 6px', fontSize: 12, fontWeight: 700 }}
                          />
                          {it.isAutoConsumable && (
                            <div style={{ fontSize: 10.5, color: '#0369a1', fontWeight: 700, marginTop: 2 }}>
                              🧪 অটো স্যাম্পল কালেকশন (চাইলে রেট বদলাতে বা বাদ দিতে পারবেন)
                            </div>
                          )}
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
                <span>সর্বমোট মূল্য:</span>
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
                <Printer size={15} /> স্লিপ / PNG / PDF
              </button>
              <button
                type="button"
                disabled={computedRows.length === 0 || savingQuote}
                onClick={() => persistCurrentQuotation('manual', true)}
                style={{
                  ...secBtnStyle,
                  justifyContent: 'center',
                  background: '#f0fdfa',
                  color: '#0D7C73',
                  borderColor: '#0D7C73',
                  opacity: computedRows.length ? 1 : 0.5,
                }}
              >
                <Save size={15} /> {savingQuote ? 'সেভ হচ্ছে...' : 'হিস্ট্রিতে সেভ'}
              </button>
            </div>
            {activeQuoteNo && (
              <div style={{ marginTop: 8, fontSize: 11.5, color: '#0D7C73', fontWeight: 700 }}>
                ✅ অটো-সেভ কোটেশন নং: #{activeQuoteNo}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 1.5: LAB QUOTATION HISTORY & CONVERSION TRACKER */}
      {subTab === 'history' && (
        <QuotationHistoryPanel
          hospitalId={hospitalId}
          user={user}
          onLoadQuoteToEditor={handleLoadQuoteFromHistory}
        />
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
                onClick={() => handleSaveRateChart(false)}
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
              <button
                type="button"
                disabled={savingRates}
                onClick={() => handleSaveRateChart(true)}
                style={{
                  ...secBtnStyle,
                  padding: '8px 12px',
                  fontSize: 12,
                }}
                title="অফিশিয়াল ২,০২৯টি টেস্টের ফাইনাল তালিকা রিলোড ও সেভ করুন"
              >
                <RotateCcw size={14} /> অফিশিয়াল তালিকা রিসেট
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
            <select value={newRateCat} onChange={(e) => setNewRateCat(e.target.value)} style={{ ...inputStyle, width: 170, fontSize: 12.5 }}>
              {allCategories.map((c) => (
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
                style={{ ...inputStyle, width: 180, padding: '6px 9px', fontSize: 12.5 }}
              >
                <option value="all">সব বিভাগ ({allCategories.length})</option>
                {allCategories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

              <div style={{ position: 'relative', width: 260 }}>
                <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                <input
                  type="text"
                  value={rateSearch}
                  onChange={(e) => setRateSearch(e.target.value)}
                  placeholder="নাম, শর্ট নেম বা কোড (CBC, HEM28, USG)..."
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
                {filteredRates.slice(0, rateVisibleCount).map((r) => {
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
                        <div style={{ fontWeight: 700, color: '#0F2942' }}>
                          {r.name}
                          {r.shortName && (
                            <span style={{ marginLeft: 6, fontSize: 10.5, fontWeight: 800, color: '#0369a1', background: '#e0f2fe', padding: '1px 6px', borderRadius: 6 }}>
                              {r.shortName}
                            </span>
                          )}
                        </div>
                        {(r.code || r.sl) && (
                          <div style={{ fontSize: 11, color: '#64748b', marginTop: 1 }}>
                            {r.sl ? `#${r.sl}` : ''}
                            {r.code ? ` • Code: ${r.code}` : ''}
                          </div>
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
          {filteredRates.length > rateVisibleCount && (
            <div style={{ textAlign: 'center', marginTop: 12 }}>
              <button
                type="button"
                onClick={() => setRateVisibleCount((prev) => prev + 150)}
                style={{
                  ...secBtnStyle,
                  padding: '8px 18px',
                  background: '#f0fdfa',
                  borderColor: '#0D7C73',
                  color: '#0D7C73',
                }}
              >
                আরও দেখুন ({rateVisibleCount}/{filteredRates.length}টি দেখানো হচ্ছে)
              </button>
            </div>
          )}
        </div>
      )}
      {/* Official Al-Afiyah Quotation Slip Modal (Copy Image / PNG / PDF / Print) */}
      <QuotationSlipModal
        open={slipModalOpen}
        onClose={() => setSlipModalOpen(false)}
        quoteNo={activeQuoteNo}
        computedRows={computedRows}
        totals={totals}
        patientName={patientName}
        patientPhone={patientPhone}
        doctorName={doctorName}
        prepNote={autoPrepText}
        preparedBy={user?.name || user?.displayName || user?.email?.split('@')[0] || 'Al-Afiyah Desk'}
      />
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
