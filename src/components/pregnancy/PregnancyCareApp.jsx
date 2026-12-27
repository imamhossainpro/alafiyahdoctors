// src/components/pregnancy/PregnancyCareApp.jsx
// ==================================================
// 🤰 Al-Afiyah Pregnancy Care — National-Award-Grade Mobile-First PWA (/pregnancy-care)
// ==================================================
import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Baby,
  Heart,
  Activity,
  CalendarCheck,
  BookOpen,
  AlertTriangle,
  PhoneCall,
  MessageCircle,
  MapPin,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  RotateCcw,
  Plus,
  Search,
  Settings2,
  FlaskConical,
  BriefcaseMedical,
  Share2,
  Timer,
  Utensils,
  Loader2,
  Download,
  FileImage,
  Trash2,
  X,
  Bell,
} from 'lucide-react';
import DiagnosticLayout from '../diagnostics/DiagnosticLayout';
import PregnancyCareLanding from './PregnancyCareLanding';
import {
  PREGNANCY_WEEKS,
  CHECKUP_MILESTONES,
  HOSPITAL_BAG_ITEMS,
  ISLAMIC_DUAS,
  ISLAMIC_BABY_NAMES,
  RED_FLAG_SYMPTOMS,
  DIET_CHART_BN,
  RISK_CONDITION_OPTIONS,
} from '../../data/pregnancyCareData';
import {
  getTodayEmotionalMessage,
  getWeeklyEmotionalMessage,
  getMonthlyEmotionalMessage,
} from '../../data/pregnancyNotificationsData';
import {
  registerPregnancyProfile,
  getPregnancyNotifications,
} from '../../services/pregnancyCareService';
import { captureCompleteLocation, formatAreaThanaDistrict } from '../../utils/locationTracker';
import { HOSPITAL_MAPS_DIRECTIONS_URL, HOSPITAL_WHATSAPP_SERVICE } from '../../data/hospitalServicesData';
import { applyPageSEO } from '../../utils/seoMeta';

const STORAGE_KEY = 'alafiyah_pregnancy_care_v1';
const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const MONTHS_BN = [
  'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
  'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর',
];

function toBn(val) {
  return String(val ?? '').replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

function formatDateBn(dateObj) {
  if (!dateObj || Number.isNaN(dateObj.getTime())) return '—';
  return `${toBn(dateObj.getDate())} ${MONTHS_BN[dateObj.getMonth()]}, ${toBn(dateObj.getFullYear())}`;
}

function parseLocalYmd(ymd) {
  if (!ymd || typeof ymd !== 'string') return null;
  const parts = ymd.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null;
  const [y, m, d] = parts;
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
  return dt;
}

function formatLocalYmd(dt) {
  if (!dt || Number.isNaN(dt.getTime())) return '';
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function shiftDaysYmd(ymd, deltaDays) {
  const dt = parseLocalYmd(ymd);
  if (!dt) return '';
  return formatLocalYmd(new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + deltaDays));
}

function getTodayYmd() {
  return formatLocalYmd(new Date());
}

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function isInstalledAppMode() {
  if (typeof window === 'undefined') return false;
  const isNativeApk = typeof navigator !== 'undefined' && /AlAfiyahPregnancyApp/i.test(navigator.userAgent || '');
  const isStandaloneMedia = window.matchMedia?.('(display-mode: standalone)')?.matches;
  const isFullscreenMedia = window.matchMedia?.('(display-mode: fullscreen)')?.matches;
  const isMinimalUiMedia = window.matchMedia?.('(display-mode: minimal-ui)')?.matches;
  const isIOSStandalone = window.navigator?.standalone === true;
  const isTWA = typeof document !== 'undefined' && document.referrer?.startsWith('android-app://');
  return Boolean(isNativeApk || isStandaloneMedia || isFullscreenMedia || isMinimalUiMedia || isIOSStandalone || isTWA);
}

export default function PregnancyCareApp() {
  const saved = useMemo(() => loadSavedState(), []);

  const [isAppMode, setIsAppMode] = useState(() => isInstalledAppMode());
  const [hasRegistered, setHasRegistered] = useState(Boolean(saved?.hasRegistered));
  const [regError, setRegError] = useState('');
  const [activeTab, setActiveTab] = useState('home');
  const [motherName, setMotherName] = useState(saved?.motherName || '');
  const [mobile, setMobile] = useState(saved?.mobile || '');
  const [address, setAddress] = useState(saved?.address || '');
  const [pregnancyOrder, setPregnancyOrder] = useState(saved?.pregnancyOrder || '১ম সন্তান');
  const [riskConditions, setRiskConditions] = useState(saved?.riskConditions || []);
  const [syncingProfile, setSyncingProfile] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');
  const [locLoading, setLocLoading] = useState(false);
  const [dateInputMode, setDateInputMode] = useState('lmp'); // 'lmp' | 'edd'
  const [lmpDate, setLmpDate] = useState(saved?.lmpDate || '');
  const [editingProfile, setEditingProfile] = useState(false);
  const [browsingWeek, setBrowsingWeek] = useState(null);

  // Contraction timer state
  const [contractionStart, setContractionStart] = useState(null);
  const [contractionSec, setContractionSec] = useState(0);
  const [contractionLogs, setContractionLogs] = useState(saved?.contractionLogs || []);

  // Trackers state
  const [kicks, setKicks] = useState(saved?.kicks || 0);
  const [kickLogs, setKickLogs] = useState(saved?.kickLogs || []);
  const [vitals, setVitals] = useState(saved?.vitals || []);
  const [weightInput, setWeightInput] = useState('');
  const [bpSysInput, setBpSysInput] = useState('');
  const [bpDiaInput, setBpDiaInput] = useState('');
  const [dailyChecks, setDailyChecks] = useState(
    saved?.dailyChecks || { folic: false, iron: false, calcium: false, water: false }
  );
  const [bagChecked, setBagChecked] = useState(saved?.bagChecked || {});
  const [checkedRedFlags, setCheckedRedFlags] = useState({});

  // Prescription & Ultrasound Report Vault (saved locally on device)
  const [reportVault, setReportVault] = useState(saved?.reportVault || []);
  const [reportTitle, setReportTitle] = useState('');
  const [reportUploading, setReportUploading] = useState(false);
  const [lightboxReport, setLightboxReport] = useState(null);

  // Astha-style Emotional Notifications & Admin Custom Notifications
  const [customNotifs, setCustomNotifs] = useState([]);
  const [readNotifIds, setReadNotifIds] = useState(saved?.readNotifIds || []);
  const [showNotifInbox, setShowNotifInbox] = useState(false);
  const [activeNotifPopup, setActiveNotifPopup] = useState(null);

  // Islamic Baby Names filter
  const [nameGender, setNameGender] = useState('all');
  const [nameSearch, setNameSearch] = useState('');

  useEffect(() => {
    const mq = window.matchMedia?.('(display-mode: standalone)');
    if (!mq) return undefined;
    const onChange = () => setIsAppMode(isInstalledAppMode());
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  // Load live custom notifications sent from Admin Dashboard
  useEffect(() => {
    if (!isAppMode || !hasRegistered) return undefined;
    let active = true;
    getPregnancyNotifications('alafiyah_main')
      .then((list) => {
        if (active) setCustomNotifs(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isAppMode, hasRegistered]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    applyPageSEO({
      title: 'আল-আফিয়াহ প্রেগন্যান্সি কেয়ার | গর্ভবতী মায়েদের বাংলা অ্যাপ ও মাতৃসেবা গাইড',
      description:
        'আল-আফিয়াহ প্রেগন্যান্সি কেয়ার — সপ্তাহভিত্তিক শিশুর বৃদ্ধি, সম্ভাব্য ডেলিভারির তারিখ, বেবি কিক কাউন্টার, ইসলামী দুআ ও নাম, চেকআপ রিমাইন্ডার এবং চট্টগ্রামে সম্পূর্ণ পর্দায় ডেলিভারি ও ২৪/৭ NICU।',
      path: '/pregnancy-care',
      keywords:
        'al afiyah pregnancy care, bangla pregnancy app, chattogram parda delivery, গর্ভবতী মায়ের যত্ন, প্রেগন্যান্সি ক্যালকুলেটর বাংলা',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'আল-আফিয়াহ প্রেগন্যান্সি কেয়ার',
          applicationCategory: 'HealthApplication',
          operatingSystem: 'All',
          url: 'https://doctors.alafiyahhospital.com/pregnancy-care',
        },
      ],
    });
  }, []);

  // Persist to localStorage automatically
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          hasRegistered,
          motherName,
          mobile,
          address,
          pregnancyOrder,
          riskConditions,
          lmpDate,
          kicks,
          kickLogs,
          vitals,
          dailyChecks,
          bagChecked,
          contractionLogs,
          reportVault,
          readNotifIds,
        })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [hasRegistered, motherName, mobile, address, pregnancyOrder, riskConditions, lmpDate, kicks, kickLogs, vitals, dailyChecks, bagChecked, contractionLogs, reportVault, readNotifIds]);

  // Contraction live timer tick
  useEffect(() => {
    if (!contractionStart) return undefined;
    const id = window.setInterval(() => {
      setContractionSec(Math.floor((Date.now() - contractionStart) / 1000));
    }, 500);
    return () => window.clearInterval(id);
  }, [contractionStart]);

  const todayYmd = getTodayYmd();
  const eddInputValue = useMemo(() => (lmpDate ? shiftDaysYmd(lmpDate, 280) : ''), [lmpDate]);

  // Calculate exact pregnancy metrics from LMP using calendar-day UTC math (zero timezone drift!)
  const metrics = useMemo(() => {
    const parsedLmp = parseLocalYmd(lmpDate);
    const now = new Date();
    const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const validLmp = parsedLmp || new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const lmpUtc = Date.UTC(validLmp.getFullYear(), validLmp.getMonth(), validLmp.getDate());

    const rawDiffDays = Math.round((todayUtc - lmpUtc) / 86400000);
    const isFutureLmp = rawDiffDays < 0;
    const isOverdue = rawDiffDays > 294; // > 42 weeks
    const totalDays = Math.min(280, Math.max(0, rawDiffDays));

    // Standard obstetric gestational age: completedWeeks + extraDays (0w 0d .. 40w 0d)
    const completedWeeks = Math.floor(totalDays / 7);
    const extraDays = totalDays % 7;
    const currentWeek = Math.min(40, Math.max(1, completedWeeks === 0 ? 1 : completedWeeks));
    const daysRemaining = Math.max(0, 280 - totalDays);
    const edd = new Date(validLmp.getFullYear(), validLmp.getMonth(), validLmp.getDate() + 280);
    const eddIso = formatLocalYmd(edd);
    const progressPct = Math.min(100, Math.round((totalDays / 280) * 100));
    const trimester =
      completedWeeks < 13
        ? '১ম ত্রৈমাসিক'
        : completedWeeks < 27
        ? '২য় ত্রৈমাসিক'
        : '৩য় ত্রৈমাসিক';

    return {
      hasValidDate: Boolean(parsedLmp) && !isFutureLmp && !isOverdue,
      isFutureLmp,
      isOverdue,
      totalDays,
      completedWeeks,
      extraDays,
      currentWeek,
      daysRemaining,
      edd,
      eddIso,
      progressPct,
      trimester,
    };
  }, [lmpDate]);

  const activeWeekNum = browsingWeek || metrics.currentWeek;
  const weekInfo = PREGNANCY_WEEKS[Math.min(39, Math.max(0, activeWeekNum - 1))];

  // SVG Ring math
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (metrics.progressPct / 100) * circumference;

  const handleDateValueChange = (rawVal) => {
    setRegError('');
    if (!rawVal) {
      setLmpDate('');
      setBrowsingWeek(null);
      return;
    }
    if (dateInputMode === 'edd') {
      setLmpDate(shiftDaysYmd(rawVal, -280));
    } else {
      setLmpDate(rawVal);
    }
    setBrowsingWeek(null);
  };

  const handleAddKick = () => {
    setKicks((prev) => prev + 1);
  };

  const handleSaveKickSession = () => {
    if (kicks <= 0) return;
    const entry = {
      id: Date.now(),
      count: kicks,
      time: new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' }),
      date: formatDateBn(new Date()),
    };
    setKickLogs((prev) => [entry, ...prev].slice(0, 8));
    setKicks(0);
  };

  const handleToggleRisk = (cond) => {
    setRiskConditions((prev) =>
      prev.includes(cond) ? prev.filter((c) => c !== cond) : [...prev, cond]
    );
  };

  const handleAutoLocation = async () => {
    setLocLoading(true);
    try {
      const loc = await captureCompleteLocation();
      const formatted = formatAreaThanaDistrict({
        area: loc?.geo?.area || '',
        thana: loc?.geo?.thana || '',
        district: loc?.geo?.district || '',
      });
      if (formatted) setAddress(formatted);
    } finally {
      setLocLoading(false);
    }
  };

  const handleSaveProfile = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setRegError('');
    const trimmedName = motherName.trim();
    const digits = mobile.replace(/\D/g, '');
    if (trimmedName.length < 2) {
      setRegError('অনুগ্রহ করে মায়ের নাম লিখুন।');
      return;
    }
    if (digits.length < 10) {
      setRegError('অনুগ্রহ করে সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন।');
      return;
    }
    if (!lmpDate) {
      setRegError(
        dateInputMode === 'edd'
          ? 'অনুগ্রহ করে সম্ভাব্য ডেলিভারির তারিখ (EDD) নির্বাচন করুন।'
          : 'অনুগ্রহ করে শেষ মাসিকের প্রথম তারিখ (LMP) নির্বাচন করুন।'
      );
      return;
    }
    if (metrics.isFutureLmp) {
      setRegError('শেষ মাসিকের তারিখ আজকের পরের হতে পারবে না। ডেলিভারির তারিখ দিতে চাইলে “ডেলিভারির তারিখ (EDD)” ট্যাব সিলেক্ট করুন।');
      return;
    }
    if (metrics.isOverdue) {
      setRegError('তারিখটি ৪২ সপ্তাহের বেশি পুরোনো দেখাচ্ছে। অনুগ্রহ করে সঠিক তারিখ যাচাই করে দিন।');
      return;
    }

    setSyncingProfile(true);
    setSyncMessage('');
    try {
      await registerPregnancyProfile('alafiyah_main', {
        motherName: trimmedName,
        mobile,
        address,
        lmpDate,
        eddDate: metrics.eddIso,
        currentWeek: metrics.currentWeek,
        trimester: metrics.trimester,
        pregnancyOrder,
        riskConditions,
        highRiskAlert: riskConditions.length > 0,
        alertReason: riskConditions.length > 0 ? `ঝুঁকিপূর্ণ অবস্থা: ${riskConditions.join(', ')}` : '',
      });
      setSyncMessage('✅ আপনার প্রোফাইল ও গর্ভকালের হিসাব সেভ হয়েছে।');
    } catch {
      setSyncMessage('প্রোফাইল আপনার ফোনে সেভ হয়েছে।');
    } finally {
      setHasRegistered(true);
      setEditingProfile(false);
      setSyncingProfile(false);
    }
  };

  const handleToggleContraction = () => {
    if (!contractionStart) {
      setContractionStart(Date.now());
      setContractionSec(0);
    } else {
      const dur = Math.max(1, Math.floor((Date.now() - contractionStart) / 1000));
      const nowMs = Date.now();
      const last = contractionLogs[0];
      const gapMin = last?.ts ? Math.max(1, Math.round((nowMs - last.ts) / 60000)) : null;
      const entry = {
        id: nowMs,
        ts: nowMs,
        durationSec: dur,
        gapMin,
        time: new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' }),
      };
      setContractionLogs((prev) => [entry, ...prev].slice(0, 8));
      setContractionStart(null);
      setContractionSec(0);
    }
  };

  const handleAddVital = (e) => {
    e.preventDefault();
    if (!weightInput && !bpSysInput) return;
    const sys = Number(bpSysInput) || 0;
    const dia = Number(bpDiaInput) || 0;
    const isHighBp = sys >= 140 || dia >= 90;
    const bpText = bpSysInput && bpDiaInput ? `${bpSysInput}/${bpDiaInput}` : '';
    const entry = {
      id: Date.now(),
      weight: weightInput.trim(),
      bp: bpText,
      isHighBp,
      date: formatDateBn(new Date()),
    };
    setVitals((prev) => [entry, ...prev].slice(0, 10));
    setWeightInput('');
    setBpSysInput('');
    setBpDiaInput('');

    // Auto-sync high BP alert to hospital CRM if mother has registered mobile
    if (isHighBp && motherName.trim().length >= 2 && mobile.replace(/\D/g, '').length >= 10) {
      registerPregnancyProfile('alafiyah_main', {
        motherName,
        mobile,
        address,
        lmpDate,
        eddDate: metrics.eddIso,
        currentWeek: metrics.currentWeek,
        trimester: metrics.trimester,
        pregnancyOrder,
        riskConditions,
        highRiskAlert: true,
        alertReason: `উচ্চ ব্লাড প্রেশার লগ করা হয়েছে (BP: ${bpText})`,
        latestBp: bpText,
        latestWeight: entry.weight,
      }).catch(() => {});
    }
  };

  const handleSendEmergencySignal = async () => {
    const selectedLabels = RED_FLAG_SYMPTOMS.filter((s) => checkedRedFlags[s.id]).map((s) => s.label);
    if (motherName.trim().length >= 2 && mobile.replace(/\D/g, '').length >= 10) {
      try {
        await registerPregnancyProfile('alafiyah_main', {
          motherName,
          mobile,
          address,
          lmpDate,
          eddDate: metrics.eddIso,
          currentWeek: metrics.currentWeek,
          trimester: metrics.trimester,
          pregnancyOrder,
          riskConditions,
          highRiskAlert: true,
          alertReason: `বিপদসংকেত অ্যালার্ট: ${selectedLabels.join(', ')}`,
        });
        setSyncMessage('🚨 জরুরি অ্যালার্ট আল-আফিয়াহ রিসিপশনে পাঠানো হয়েছে। অনুগ্রহ করে ০১৮৮৬-৭৭৬৫১৩ নম্বরে কল করুন।');
      } catch {
        // silent fallback
      }
    }
  };

  const handleUploadReport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setReportUploading(true);
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 720;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL('image/jpeg', 0.72);
        const entry = {
          id: Date.now(),
          title: reportTitle.trim() || `রিপোর্ট (${toBn(metrics.completedWeeks)} সপ্তাহ)`,
          date: formatDateBn(new Date()),
          dataUrl: compressed,
        };
        setReportVault((prev) => [entry, ...prev].slice(0, 12));
        setReportTitle('');
        setReportUploading(false);
      };
      img.onerror = () => setReportUploading(false);
      img.src = String(reader.result || '');
    };
    reader.onerror = () => setReportUploading(false);
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleDownloadStoryCard = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');

    // Gradient background
    const grad = ctx.createLinearGradient(0, 0, 1080, 1080);
    grad.addColorStop(0, '#0F2942');
    grad.addColorStop(0.55, '#0D7C73');
    grad.addColorStop(1, '#115E59');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1080);

    // Decorative soft glow
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.beginPath();
    ctx.arc(880, 180, 240, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(160, 920, 220, 0, Math.PI * 2);
    ctx.fill();

    // Inner white glass card
    ctx.fillStyle = 'rgba(255,255,255,0.96)';
    ctx.beginPath();
    ctx.roundRect(90, 150, 900, 760, 48);
    ctx.fill();

    // Brand Header
    ctx.fillStyle = '#0D7C73';
    ctx.font = 'bold 34px "Hind Siliguri", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('প্রেগন্যান্সি কেয়ার · সাপ্তাহিক আপডেট', 540, 235);

    // Main Week & Day
    ctx.fillStyle = '#0F2942';
    ctx.font = 'bold 82px "Hind Siliguri", sans-serif';
    ctx.fillText(`${toBn(metrics.completedWeeks)} সপ্তাহ ${toBn(metrics.extraDays)} দিন`, 540, 355);

    // Trimester pill text
    ctx.fillStyle = '#B8256E';
    ctx.font = 'bold 36px "Hind Siliguri", sans-serif';
    ctx.fillText(`${metrics.trimester} · ${toBn(metrics.progressPct)}% সম্পন্ন`, 540, 425);

    // Baby Size Highlight Box
    ctx.fillStyle = '#FFF5F8';
    ctx.beginPath();
    ctx.roundRect(160, 480, 760, 185, 30);
    ctx.fill();

    ctx.fillStyle = '#9D174D';
    ctx.font = 'bold 30px "Hind Siliguri", sans-serif';
    ctx.fillText('শিশুর বর্তমান আকার', 540, 540);

    ctx.fillStyle = '#0F2942';
    ctx.font = 'bold 54px "Hind Siliguri", sans-serif';
    ctx.fillText(`${weekInfo.emoji} ${weekInfo.size}-এর সমান`, 540, 620);

    // EDD & Remaining Days
    ctx.fillStyle = '#334155';
    ctx.font = 'bold 34px "Hind Siliguri", sans-serif';
    ctx.fillText(`সম্ভাব্য ডেলিভারি: ${formatDateBn(metrics.edd)}`, 540, 745);

    ctx.fillStyle = '#0D7C73';
    ctx.font = 'bold 38px "Hind Siliguri", sans-serif';
    ctx.fillText(`বাকি মাত্র ${toBn(metrics.daysRemaining)} দিন`, 540, 815);

    // Footer Note
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.font = 'bold 28px "Hind Siliguri", sans-serif';
    ctx.fillText('প্রেগন্যান্সি কেয়ার অ্যাপ · doctors.alafiyahhospital.com/pregnancy-care', 540, 995);

    const link = document.createElement('a');
    link.download = `pregnancy-care-week-${metrics.completedWeeks}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const dailyDoneCount = Object.values(dailyChecks).filter(Boolean).length;

  // Build combined Mother Notifications Feed (Admin Custom + Daily + Weekly + Monthly)
  const motherTrimesterCode =
    metrics.completedWeeks < 13 ? 't1' : metrics.completedWeeks < 27 ? 't2' : 't3';

  const allNotifications = useMemo(() => {
    const adminList = customNotifs
      .filter((n) => !n.targetAudience || n.targetAudience === 'all' || n.targetAudience === motherTrimesterCode)
      .map((n) => ({
        ...n,
        category: 'admin',
        badge: n.badge || 'বিশেষ বার্তা',
      }));

    const dailyMsg = { ...getTodayEmotionalMessage(), category: 'daily' };
    const weeklyMsg = {
      ...getWeeklyEmotionalMessage(metrics.completedWeeks, weekInfo, toBn),
      category: 'weekly',
    };
    const monthlyMsg = {
      ...getMonthlyEmotionalMessage(metrics.completedWeeks),
      category: 'monthly',
    };

    return [...adminList, dailyMsg, weeklyMsg, monthlyMsg];
  }, [customNotifs, motherTrimesterCode, metrics.completedWeeks, weekInfo]);

  const unreadCount = useMemo(
    () => allNotifications.filter((n) => !readNotifIds.includes(n.id)).length,
    [allNotifications, readNotifIds]
  );

  const featuredNotification = useMemo(() => {
    const firstUnread = allNotifications.find((n) => !readNotifIds.includes(n.id));
    return firstUnread || allNotifications[0];
  }, [allNotifications, readNotifIds]);

  const handleOpenNotification = (notif) => {
    setActiveNotifPopup(notif);
    setShowNotifInbox(false);
    if (notif?.id && !readNotifIds.includes(notif.id)) {
      setReadNotifIds((prev) => [notif.id, ...prev].slice(0, 60));
    }
  };

  const familyShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `🌸 আল-আফিয়াহ প্রেগন্যান্সি কেয়ার আপডেট:\nআমার ${toBn(metrics.completedWeeks)} সপ্তাহ ${toBn(metrics.extraDays)} দিন চলছে (${metrics.trimester})!\nশিশুটি এখন একটি "${weekInfo.size}"-এর সমান ${weekInfo.emoji}\nসম্ভাব্য ডেলিভারির তারিখ: ${formatDateBn(metrics.edd)} (বাকি ${toBn(metrics.daysRemaining)} দিন)`
  )}`;

  const filteredNames = useMemo(() => {
    const q = nameSearch.trim().toLowerCase();
    return ISLAMIC_BABY_NAMES.filter((n) => {
      if (nameGender !== 'all' && n.gender !== nameGender) return false;
      if (q && !n.name.toLowerCase().includes(q) && !n.meaning.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [nameGender, nameSearch]);

  const bagDoneCount = HOSPITAL_BAG_ITEMS.filter((it) => bagChecked[it.id]).length;
  const bagPct = Math.round((bagDoneCount / HOSPITAL_BAG_ITEMS.length) * 100);
  const redFlagCount = Object.values(checkedRedFlags).filter(Boolean).length;

  const whatsappMaternal = `https://wa.me/${HOSPITAL_WHATSAPP_SERVICE}?text=${encodeURIComponent(
    `আসসালামু আলাইকুম! আমি আল-আফিয়াহ প্রেগন্যান্সি কেয়ার অ্যাপ থেকে যোগাযোগ করছি (সপ্তাহ ${toBn(metrics.currentWeek)})। গাইনী চেকআপ/ডেলিভারি সম্পর্কে জানতে চাই।`
  )}`;

  const NAV_TABS = [
    { id: 'home', label: 'হোম', Icon: Baby },
    { id: 'tracker', label: 'ট্র্যাকার', Icon: Activity },
    { id: 'checkup', label: 'চেকআপ', Icon: CalendarCheck },
    { id: 'islamic', label: 'ইসলামী', Icon: BookOpen },
    { id: 'emergency', label: 'জরুরি', Icon: AlertTriangle },
  ];

  // 🌐 WEBSITE BROWSER MODE: App cannot be used in browser — show Install Landing Page only!
  if (!isAppMode) {
    return (
      <DiagnosticLayout>
        <PregnancyCareLanding />
      </DiagnosticLayout>
    );
  }

  // 📱 INSTALLED APP MODE — First-time Mother Onboarding (Direct App Registration)
  if (!hasRegistered) {
    return (
      <div
        style={{
          minHeight: '100vh',
          background: 'linear-gradient(180deg, #F0FDFA 0%, #F3F7F9 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 16,
          fontFamily: "'Hind Siliguri', 'Noto Sans Bengali', sans-serif",
        }}
      >
        <form
          onSubmit={handleSaveProfile}
          style={{
            width: '100%',
            maxWidth: 460,
            background: '#FFFFFF',
            borderRadius: 24,
            overflow: 'hidden',
            border: '1px solid #E2E8F0',
            boxShadow: '0 24px 60px -18px rgba(15, 41, 66, 0.22)',
          }}
        >
          <div
            style={{
              background: 'linear-gradient(135deg, #0F2942 0%, #0D7C73 100%)',
              color: '#FFFFFF',
              padding: '22px 22px 20px',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <img
              src="/pregnancy-care-logo.png"
              alt="প্রেগন্যান্সি কেয়ার লোগো"
              style={{ width: 52, height: 52, borderRadius: 14, boxShadow: '0 8px 20px rgba(0,0,0,0.22)', flexShrink: 0 }}
            />
            <div>
              <div style={{ fontSize: 21, fontWeight: 700, lineHeight: 1.2 }}>প্রেগন্যান্সি কেয়ার</div>
              <div style={{ fontSize: 12.5, color: '#A7F3D0', marginTop: 3 }}>
                ২০ সেকেন্ডে আপনার ব্যক্তিগত মাতৃসেবা গাইড চালু করুন
              </div>
            </div>
          </div>

          <div style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 13 }}>
            {regError && (
              <div style={{ padding: '9px 12px', borderRadius: 10, background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', fontSize: 13, fontWeight: 700 }}>
                ⚠️ {regError}
              </div>
            )}

            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#334155', marginBottom: 5 }}>
                মায়ের নাম <span style={{ color: '#DC2626' }}>*</span>
              </label>
              <input
                type="text"
                required
                value={motherName}
                onChange={(e) => setMotherName(e.target.value)}
                placeholder="যেমন: ফাতেমা আক্তার"
                style={{ width: '100%', padding: '10px 13px', borderRadius: 12, border: '1.5px solid #CBD5E1', fontSize: 14.5, fontFamily: 'inherit', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#334155', marginBottom: 5 }}>
                মোবাইল নম্বর <span style={{ color: '#DC2626' }}>*</span>
              </label>
              <input
                type="tel"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="০১XXXXXXXXX"
                style={{ width: '100%', padding: '10px 13px', borderRadius: 12, border: '1.5px solid #CBD5E1', fontSize: 14.5, fontFamily: 'inherit', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#334155', marginBottom: 6 }}>
                তারিখ দিয়ে হিসাব করুন <span style={{ color: '#DC2626' }}>*</span>
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, background: '#F1F5F9', padding: 4, borderRadius: 11, marginBottom: 8 }}>
                <button
                  type="button"
                  onClick={() => setDateInputMode('lmp')}
                  style={{
                    border: 'none',
                    borderRadius: 8,
                    padding: '7px 8px',
                    fontSize: 12,
                    fontWeight: 700,
                    fontFamily: 'inherit',
                    cursor: 'pointer',
                    background: dateInputMode === 'lmp' ? '#0D7C73' : 'transparent',
                    color: dateInputMode === 'lmp' ? '#FFFFFF' : '#475569',
                  }}
                >
                  শেষ মাসিকের তারিখ (LMP)
                </button>
                <button
                  type="button"
                  onClick={() => setDateInputMode('edd')}
                  style={{
                    border: 'none',
                    borderRadius: 8,
                    padding: '7px 8px',
                    fontSize: 12,
                    fontWeight: 700,
                    fontFamily: 'inherit',
                    cursor: 'pointer',
                    background: dateInputMode === 'edd' ? '#0F2942' : 'transparent',
                    color: dateInputMode === 'edd' ? '#FFFFFF' : '#475569',
                  }}
                >
                  ডেলিভারির তারিখ (EDD)
                </button>
              </div>
              <input
                type="date"
                required
                value={dateInputMode === 'edd' ? eddInputValue : lmpDate}
                max={dateInputMode === 'lmp' ? todayYmd : shiftDaysYmd(todayYmd, 294)}
                min={dateInputMode === 'lmp' ? shiftDaysYmd(todayYmd, -294) : shiftDaysYmd(todayYmd, -14)}
                onChange={(e) => handleDateValueChange(e.target.value)}
                style={{ width: '100%', padding: '10px 13px', borderRadius: 12, border: '1.5px solid #CBD5E1', fontSize: 14.5, fontFamily: 'inherit', boxSizing: 'border-box' }}
              />
              {lmpDate && metrics.hasValidDate && (
                <div style={{ marginTop: 8, padding: '9px 12px', borderRadius: 11, background: '#ECFDF8', border: '1px solid #B8ECE0', fontSize: 12.5, color: '#0F2942', fontWeight: 700 }}>
                  ✓ হিসাব: <span style={{ color: '#0D7C73' }}>{toBn(metrics.completedWeeks)} সপ্তাহ {toBn(metrics.extraDays)} দিন</span> ({metrics.trimester}) · ডেলিভারি: {formatDateBn(metrics.edd)}
                </div>
              )}
            </div>

            <div>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13, fontWeight: 700, color: '#334155', marginBottom: 5 }}>
                <span>এলাকা ও থানা (ঐচ্ছিক)</span>
                <button
                  type="button"
                  onClick={handleAutoLocation}
                  disabled={locLoading}
                  style={{ border: '1px solid #99F6E4', background: '#ECFDF8', color: '#0D7C73', padding: '2px 10px', borderRadius: 999, fontSize: 11.5, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
                >
                  {locLoading ? 'খোঁজা হচ্ছে...' : '📍 অটো-ফিল'}
                </button>
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="যেমন: বাকলিয়া, বাকলিয়া থানা, চট্টগ্রাম"
                style={{ width: '100%', padding: '10px 13px', borderRadius: 12, border: '1.5px solid #CBD5E1', fontSize: 14.5, fontFamily: 'inherit', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ fontSize: 12.5, fontWeight: 700, color: '#475569' }}>সন্তান:</span>
              {['১ম সন্তান', '২য় সন্তান', '৩য়+ সন্তান'].map((ord) => (
                <button
                  key={ord}
                  type="button"
                  onClick={() => setPregnancyOrder(ord)}
                  style={{
                    padding: '5px 11px',
                    borderRadius: 999,
                    border: `1px solid ${pregnancyOrder === ord ? '#0D7C73' : '#CBD5E1'}`,
                    background: pregnancyOrder === ord ? '#ECFDF8' : '#FFFFFF',
                    color: pregnancyOrder === ord ? '#0D7C73' : '#475569',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  {ord}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={syncingProfile}
              style={{
                width: '100%',
                padding: '13px 18px',
                borderRadius: 13,
                border: 'none',
                background: 'linear-gradient(135deg, #0D7C73 0%, #0D9488 100%)',
                color: '#FFFFFF',
                fontSize: 15.5,
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'inherit',
                marginTop: 4,
              }}
            >
              {syncingProfile ? 'চালু হচ্ছে...' : 'আমার প্রেগন্যান্সি কেয়ার চালু করুন →'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  // 📱 INSTALLED APP MODE — Edge-to-Edge নেটিভ অ্যাপ Pro
  return (
    <div className="pc-app">
      <style>{`
        .pc-app {
          min-height: 100vh;
          background: #F1F6F7;
          padding: 0 0 104px;
          font-family: 'Hind Siliguri', 'Noto Sans Bengali', sans-serif;
          color: #0F172A;
          overflow-x: hidden;
        }
        /* Edge-to-Edge Curved Native Top Sheet (Blends seamlessly with #0F2942 Android Status Bar) */
        .pc-edge-sheet {
          background: linear-gradient(160deg, #0F2942 0%, #0D7C73 100%);
          color: #FFFFFF;
          padding: 14px 16px 34px;
          border-bottom-left-radius: 28px;
          border-bottom-right-radius: 28px;
          box-shadow: 0 16px 36px -18px rgba(15, 41, 66, 0.52);
        }
        .pc-edge-inner {
          max-width: 720px;
          margin: 0 auto;
        }
        .pc-nav-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 16px;
        }
        .pc-icon-btn {
          position: relative;
          width: 38px;
          height: 38px;
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.22);
          background: rgba(255, 255, 255, 0.14);
          color: #FFFFFF;
          display: grid;
          place-items: center;
          cursor: pointer;
          flex-shrink: 0;
        }
        .pc-notif-dot {
          position: absolute;
          top: -4px;
          right: -4px;
          min-width: 18px;
          height: 18px;
          padding: 0 4px;
          border-radius: 999px;
          background: #EF4444;
          color: #FFFFFF;
          font-size: 10px;
          font-weight: 800;
          display: grid;
          place-items: center;
          border: 2px solid #0F2942;
        }
        .pc-hero-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }
        .pc-wrap {
          max-width: 720px;
          margin: 0 auto;
          padding: 0 14px;
        }
        .pc-body-overlap {
          margin-top: -18px;
        }
        .pc-float-stats {
          background: #FFFFFF;
          border-radius: 20px;
          padding: 13px 10px;
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          text-align: center;
          border: 1px solid #E2E8F0;
          box-shadow: 0 12px 26px -16px rgba(15, 41, 66, 0.22);
          margin-bottom: 14px;
        }
        .pc-desktop-tabs {
          display: flex;
          gap: 6px;
          padding: 5px;
          border-radius: 16px;
          background: rgba(255, 255, 255, 0.14);
          margin-top: 14px;
          flex-wrap: wrap;
        }
        .pc-tab-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 7px 13px;
          border-radius: 12px;
          border: none;
          background: transparent;
          color: rgba(255, 255, 255, 0.86);
          font-family: inherit;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.18s ease;
        }
        .pc-tab-btn.active {
          background: #FFFFFF;
          color: #0F2942;
        }
        .pc-quick-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 9px;
          margin-bottom: 14px;
        }
        .pc-quick-tile {
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          border-radius: 16px;
          padding: 11px 6px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 5px;
          cursor: pointer;
          font-family: inherit;
          font-size: 11.5px;
          font-weight: 700;
          color: #0F2942;
          box-shadow: 0 6px 16px -12px rgba(15, 41, 66, 0.14);
          transition: transform 0.14s ease;
        }
        .pc-quick-tile:active {
          transform: scale(0.95);
        }
        .pc-card {
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          border-radius: 20px;
          padding: 16px;
          box-shadow: 0 8px 22px -16px rgba(15, 41, 66, 0.14);
          margin-bottom: 14px;
        }
        .pc-grid-2 {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
        }
        .pc-btn-berry {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          padding: 11px 16px;
          border-radius: 13px;
          border: none;
          background: linear-gradient(135deg, #B8256E 0%, #9D174D 100%);
          color: #FFFFFF;
          font-family: inherit;
          font-size: 13.5px;
          font-weight: 700;
          text-decoration: none;
          cursor: pointer;
          box-shadow: 0 10px 22px -10px rgba(184, 37, 110, 0.5);
        }
        .pc-btn-teal {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          padding: 10px 15px;
          border-radius: 13px;
          border: none;
          background: linear-gradient(135deg, #0D7C73 0%, #0D9488 100%);
          color: #FFFFFF;
          font-family: inherit;
          font-size: 13.5px;
          font-weight: 700;
          text-decoration: none;
          cursor: pointer;
        }
        .pc-kick-circle {
          width: 128px;
          height: 128px;
          border-radius: 50%;
          border: 6px solid #FCE7F3;
          background: linear-gradient(135deg, #B8256E 0%, #DB2777 100%);
          color: #FFFFFF;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          margin: 10px auto 14px;
          box-shadow: 0 16px 34px -10px rgba(184, 37, 110, 0.55);
          transition: transform 0.14s ease;
        }
        .pc-kick-circle:active {
          transform: scale(0.94);
        }
        .pc-input {
          width: 100%;
          padding: 10px 12px;
          border: 1.5px solid #CBD5E1;
          border-radius: 12px;
          font-family: inherit;
          font-size: 14px;
          outline: none;
          background: #FFFFFF;
          color: #0F172A;
          box-sizing: border-box;
        }
        .pc-input:focus {
          border-color: #0D7C73;
        }
        /* Floating Dark-Navy Glass Bottom 5-Tab Dock */
        .pc-mobile-bar {
          display: none;
        }
        @media (max-width: 768px) {
          .pc-desktop-tabs {
            display: none;
          }
          .pc-grid-2 {
            grid-template-columns: 1fr;
          }
          .pc-mobile-bar {
            position: fixed;
            bottom: calc(10px + env(safe-area-inset-bottom));
            left: 12px;
            right: 12px;
            z-index: 95;
            display: grid;
            grid-template-columns: repeat(5, 1fr);
            background: rgba(15, 41, 66, 0.96);
            backdrop-filter: blur(20px);
            -webkit-backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.12);
            border-radius: 22px;
            padding: 8px 4px;
            box-shadow: 0 16px 36px -10px rgba(15, 41, 66, 0.6);
          }
          .pc-m-btn {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 3px;
            border: none;
            background: transparent;
            color: #94A3B8;
            font-family: inherit;
            font-size: 10.5px;
            font-weight: 700;
            cursor: pointer;
            padding: 3px 2px;
          }
          .pc-m-btn.active {
            color: #5EEAD4;
          }
        }
      `}</style>

      {/* EDGE-TO-EDGE NATIVE TOP SHEET */}
      <header className="pc-edge-sheet">
        <div className="pc-edge-inner">
          <div className="pc-nav-row">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <img
                src="/pregnancy-care-logo.png"
                alt="প্রেগন্যান্সি কেয়ার"
                style={{ width: 38, height: 38, borderRadius: 11, border: '1.5px solid rgba(255,255,255,0.28)' }}
              />
              <div>
                <div style={{ fontSize: 16.5, fontWeight: 800, lineHeight: 1.15 }}>
                  প্রেগন্যান্সি কেয়ার
                </div>
                <div style={{ fontSize: 11.5, color: '#A7F3D0', fontWeight: 600 }}>
                  আসসালামু আলাইকুম{motherName ? `, ${motherName}` : ''}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                type="button"
                className="pc-icon-btn"
                onClick={() => setShowNotifInbox(true)}
                aria-label="নোটিফিকেশন ও মায়ের বার্তা"
              >
                <Bell size={18} />
                {unreadCount > 0 && <span className="pc-notif-dot">{toBn(unreadCount)}</span>}
              </button>
              <button
                type="button"
                className="pc-icon-btn"
                onClick={() => setEditingProfile((v) => !v)}
                aria-label="তারিখ ও প্রোফাইল সেটআপ"
              >
                <Settings2 size={18} />
              </button>
            </div>
          </div>

          {/* Hero Progress Row inside Edge-to-Edge Sheet */}
          <div className="pc-hero-row">
            <div style={{ minWidth: 0 }}>
              <span style={{ display: 'inline-block', padding: '2px 10px', borderRadius: 999, background: 'rgba(94, 234, 212, 0.18)', color: '#5EEAD4', fontSize: 11.5, fontWeight: 700, marginBottom: 6 }}>
                {metrics.trimester}
              </span>
              <h1 style={{ fontSize: 'clamp(23px, 6vw, 30px)', fontWeight: 800, color: '#FFFFFF', lineHeight: 1.18, margin: '0 0 5px' }}>
                {toBn(metrics.completedWeeks)} সপ্তাহ {toBn(metrics.extraDays)} দিন
              </h1>
              <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.88)', lineHeight: 1.45 }}>
                ডেলিভারি: <strong>{formatDateBn(metrics.edd)}</strong> · বাকি <strong>{toBn(metrics.daysRemaining)} দিন</strong>
              </div>
              <div style={{ display: 'flex', gap: 7, marginTop: 11, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={handleDownloadStoryCard}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '6px 11px', borderRadius: 10, border: 'none', background: '#FFFFFF', color: '#0F2942', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
                >
                  <Download size={13} /> স্টোরি কার্ড
                </button>
                <a
                  href={familyShareUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '6px 11px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.28)', background: 'rgba(255,255,255,0.14)', color: '#FFFFFF', fontSize: 12, fontWeight: 700, textDecoration: 'none' }}
                >
                  <Share2 size={13} /> শেয়ার
                </a>
              </div>
            </div>

            {/* Compact Crisp SVG Progress Ring */}
            <svg width="92" height="92" viewBox="0 0 128 128" style={{ flexShrink: 0 }}>
              <circle cx="64" cy="64" r={radius} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="11" />
              <circle
                cx="64"
                cy="64"
                r={radius}
                fill="none"
                stroke="#5EEAD4"
                strokeWidth="11"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                transform="rotate(-90 64 64)"
              />
              <text x="64" y="61" textAnchor="middle" fill="#FFFFFF" fontSize="24" fontWeight="800">
                {toBn(metrics.progressPct)}%
              </text>
              <text x="64" y="81" textAnchor="middle" fill="rgba(255,255,255,0.88)" fontSize="12" fontWeight="700">
                {toBn(metrics.completedWeeks)}/৪০ সঃ
              </text>
            </svg>
          </div>

          {/* Desktop Tabs */}
          <div className="pc-desktop-tabs" role="tablist">
            {NAV_TABS.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={activeTab === id}
                className={`pc-tab-btn ${activeTab === id ? 'active' : ''}`}
                onClick={() => setActiveTab(id)}
              >
                <Icon size={15} /> {label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="pc-wrap pc-body-overlap">
        {/* Floating 3-Stat Overlap Strip */}
        <div className="pc-float-stats">
          <div style={{ borderRight: '1px solid #F1F5F9', padding: '0 4px' }}>
            <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>শিশুর আকার</div>
            <div style={{ fontSize: 13.5, fontWeight: 800, color: '#0F2942', marginTop: 2 }}>{weekInfo.emoji} {weekInfo.size}</div>
          </div>
          <div style={{ borderRight: '1px solid #F1F5F9', padding: '0 4px' }}>
            <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>দৈর্ঘ্য</div>
            <div style={{ fontSize: 13.5, fontWeight: 800, color: '#0D7C73', marginTop: 2 }}>{weekInfo.length}</div>
          </div>
          <div style={{ padding: '0 4px' }}>
            <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>ওজন</div>
            <div style={{ fontSize: 13.5, fontWeight: 800, color: '#B8256E', marginTop: 2 }}>{weekInfo.weight}</div>
          </div>
        </div>

          {/* Quick Onboarding / Profile Editor (Synced to Al-Afiyah Maternal CRM) */}
          {editingProfile && (
            <div className="pc-card" style={{ borderColor: '#F5C2D7', background: '#FFFDFE' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 8, flexWrap: 'wrap' }}>
                <strong style={{ fontSize: 16, color: '#9D174D' }}>
                  🌸 আপনার প্রেগন্যান্সি প্রোফাইল সেট করুন
                </strong>
                <button
                  type="button"
                  onClick={handleSaveProfile}
                  disabled={syncingProfile}
                  className="pc-btn-berry"
                  style={{ padding: '7px 14px', fontSize: 13 }}
                >
                  {syncingProfile ? <Loader2 size={14} className="animate-spin" /> : 'সেভ ও শুরু করুন ✓'}
                </button>
              </div>
              <div className="pc-grid-2" style={{ gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#334155', marginBottom: 5 }}>
                    মায়ের নাম
                  </label>
                  <input
                    type="text"
                    className="pc-input"
                    value={motherName}
                    onChange={(e) => setMotherName(e.target.value)}
                    placeholder="যেমন: ফাতেমা আক্তার"
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#334155', marginBottom: 5 }}>
                    মোবাইল নম্বর (ফ্রি ফলো-আপ ও রিমাইন্ডারের জন্য)
                  </label>
                  <input
                    type="tel"
                    className="pc-input"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="০১XXXXXXXXX"
                  />
                </div>
                <div>
                  <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13, fontWeight: 700, color: '#334155', marginBottom: 5 }}>
                    <span>{dateInputMode === 'edd' ? 'সম্ভাব্য ডেলিভারির তারিখ (EDD)' : 'শেষ মাসিকের প্রথম তারিখ (LMP)'}</span>
                    <button
                      type="button"
                      onClick={() => setDateInputMode((m) => (m === 'lmp' ? 'edd' : 'lmp'))}
                      style={{ border: '1px solid #CBD5E1', background: '#F8FAFC', color: '#0F2942', padding: '2px 8px', borderRadius: 999, fontSize: 11, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
                    >
                      {dateInputMode === 'edd' ? 'LMP দিয়ে দিন' : 'EDD দিয়ে দিন'}
                    </button>
                  </label>
                  <input
                    type="date"
                    className="pc-input"
                    value={dateInputMode === 'edd' ? eddInputValue : lmpDate}
                    max={dateInputMode === 'lmp' ? todayYmd : shiftDaysYmd(todayYmd, 294)}
                    min={dateInputMode === 'lmp' ? shiftDaysYmd(todayYmd, -294) : shiftDaysYmd(todayYmd, -14)}
                    onChange={(e) => handleDateValueChange(e.target.value)}
                  />
                </div>
                <div>
                  <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13, fontWeight: 700, color: '#334155', marginBottom: 5 }}>
                    <span>এলাকা ও থানা</span>
                    <button
                      type="button"
                      onClick={handleAutoLocation}
                      disabled={locLoading}
                      style={{ border: '1px solid #99F6E4', background: '#ECFDF8', color: '#0D7C73', padding: '2px 9px', borderRadius: 999, fontSize: 11.5, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
                    >
                      {locLoading ? 'খোঁজা হচ্ছে...' : '📍 অটো-ফিল'}
                    </button>
                  </label>
                  <input
                    type="text"
                    className="pc-input"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="যেমন: বাকলিয়া, বাকলিয়া থানা, চট্টগ্রাম"
                  />
                </div>
              </div>

              <div style={{ marginTop: 12, display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: '#475569' }}>সন্তান:</span>
                  {['১ম সন্তান', '২য় সন্তান', '৩য়+ সন্তান'].map((ord) => (
                    <button
                      key={ord}
                      type="button"
                      onClick={() => setPregnancyOrder(ord)}
                      style={{
                        padding: '5px 11px',
                        borderRadius: 999,
                        border: `1px solid ${pregnancyOrder === ord ? '#B8256E' : '#E2E8F0'}`,
                        background: pregnancyOrder === ord ? '#FCE7F3' : '#FFFFFF',
                        color: pregnancyOrder === ord ? '#9D174D' : '#475569',
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                      }}
                    >
                      {ord}
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: '#475569' }}>বিশেষ অবস্থা (যদি থাকে):</span>
                  {RISK_CONDITION_OPTIONS.map((cond) => {
                    const active = riskConditions.includes(cond);
                    return (
                      <button
                        key={cond}
                        type="button"
                        onClick={() => handleToggleRisk(cond)}
                        style={{
                          padding: '5px 10px',
                          borderRadius: 999,
                          border: `1px solid ${active ? '#DC2626' : '#E2E8F0'}`,
                          background: active ? '#FEF2F2' : '#FFFFFF',
                          color: active ? '#DC2626' : '#475569',
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: 'pointer',
                          fontFamily: 'inherit',
                        }}
                      >
                        {active ? '✓ ' : ''}{cond}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {syncMessage && (
            <div style={{ marginBottom: 14, padding: '10px 14px', borderRadius: 14, background: '#ECFDF5', border: '1px solid #A7F3D0', color: '#065F46', fontSize: 13.5, fontWeight: 700 }}>
              {syncMessage}
            </div>
          )}

          {/* ================= TAB 1: HOME DASHBOARD ================= */}
          {activeTab === 'home' && (
            <>
              {/* Astha-Style Emotional Mother Letter Card (Tap to open Full Popup Story) */}
              {featuredNotification && (
                <button
                  type="button"
                  onClick={() => handleOpenNotification(featuredNotification)}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    background: 'linear-gradient(135deg, #FFF5F8 0%, #FFFFFF 55%, #F0FDFA 100%)',
                    border: '1.5px solid #F5C2D7',
                    borderRadius: 20,
                    padding: '14px 16px',
                    marginBottom: 14,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    boxShadow: '0 10px 24px -16px rgba(184, 37, 110, 0.28)',
                  }}
                >
                  <div style={{ width: 44, height: 44, borderRadius: 14, background: '#FFFFFF', border: '1px solid #FCE7F3', display: 'grid', placeItems: 'center', fontSize: 22, flexShrink: 0 }}>
                    {featuredNotification.emoji || '💌'}
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                      <span style={{ fontSize: 11, fontWeight: 800, color: '#B8256E', background: '#FCE7F3', padding: '1px 8px', borderRadius: 999 }}>
                        {featuredNotification.badge}
                      </span>
                      {!readNotifIds.includes(featuredNotification.id) && (
                        <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#EF4444' }} />
                      )}
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 800, color: '#0F2942', lineHeight: 1.3 }}>
                      {featuredNotification.title}
                    </div>
                    <div style={{ fontSize: 12, color: '#64748B', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {featuredNotification.preview || featuredNotification.body}
                    </div>
                  </div>
                  <ChevronRight size={18} color="#B8256E" style={{ flexShrink: 0 }} />
                </button>
              )}

              {/* Quick Feature Shortcuts (Feature-First, Zero Promo Clutter) */}
              <div className="pc-quick-grid">
                <button type="button" className="pc-quick-tile" onClick={() => setActiveTab('tracker')}>
                  <div style={{ width: 38, height: 38, borderRadius: 12, background: '#FFF5F8', color: '#B8256E', display: 'grid', placeItems: 'center' }}>
                    <Heart size={19} />
                  </div>
                  <span>বেবি কিক ও টাইমার</span>
                </button>
                <button type="button" className="pc-quick-tile" onClick={() => setActiveTab('checkup')}>
                  <div style={{ width: 38, height: 38, borderRadius: 12, background: '#ECFDF8', color: '#0D7C73', display: 'grid', placeItems: 'center' }}>
                    <CalendarCheck size={19} />
                  </div>
                  <span>চেকআপ ও ডায়েট</span>
                </button>
                <button type="button" className="pc-quick-tile" onClick={() => setActiveTab('islamic')}>
                  <div style={{ width: 38, height: 38, borderRadius: 12, background: '#EFF6FF', color: '#12366A', display: 'grid', placeItems: 'center' }}>
                    <BookOpen size={19} />
                  </div>
                  <span>ইসলামী দুআ ও নাম</span>
                </button>
                <button type="button" className="pc-quick-tile" onClick={() => setActiveTab('emergency')}>
                  <div style={{ width: 38, height: 38, borderRadius: 12, background: '#FEF2F2', color: '#DC2626', display: 'grid', placeItems: 'center' }}>
                    <AlertTriangle size={19} />
                  </div>
                  <span>বিপদসংকেত ও জরুরি</span>
                </button>
              </div>

              {/* Daily Routine Checklist right on Home */}
              <div className="pc-card" style={{ padding: '16px 18px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <strong style={{ fontSize: 15.5, color: '#0F2942' }}>💊 আজকের দৈনিক রুটিন</strong>
                  <span style={{ fontSize: 12, fontWeight: 800, color: dailyDoneCount === 4 ? '#047857' : '#0D7C73', background: dailyDoneCount === 4 ? '#ECFDF5' : '#F0FDFA', padding: '3px 10px', borderRadius: 999 }}>
                    {toBn(dailyDoneCount)}/৪ সম্পন্ন {dailyDoneCount === 4 ? '✓' : ''}
                  </span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
                  {[
                    { id: 'folic', label: 'ফলিক অ্যাসিড' },
                    { id: 'iron', label: 'আয়রন ট্যাবলেট' },
                    { id: 'calcium', label: 'ক্যালসিয়াম' },
                    { id: 'water', label: '৮ গ্লাস পানি' },
                  ].map((it) => {
                    const done = Boolean(dailyChecks[it.id]);
                    return (
                      <button
                        key={it.id}
                        type="button"
                        onClick={() => setDailyChecks((p) => ({ ...p, [it.id]: !p[it.id] }))}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 7,
                          padding: '9px 11px',
                          borderRadius: 12,
                          border: `1.5px solid ${done ? '#0D7C73' : '#E2E8F0'}`,
                          background: done ? '#ECFDF8' : '#FFFFFF',
                          color: done ? '#0D7C73' : '#334155',
                          fontWeight: 700,
                          fontSize: 13,
                          cursor: 'pointer',
                          fontFamily: 'inherit',
                        }}
                      >
                        <CheckCircle2 size={15} /> {it.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Week-by-Week Explorer Card */}
              <div className="pc-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
                  <div>
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#B8256E' }}>সপ্তাহভিত্তিক শিশুর বৃদ্ধি ও মায়ের যত্ন</span>
                    <h2 style={{ fontSize: 20, color: '#0F2942', margin: '2px 0 0' }}>
                      সপ্তাহ {toBn(weekInfo.week)}: বাচ্চাটি এখন একটি “{weekInfo.size}”-এর সমান {weekInfo.emoji}
                    </h2>
                  </div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <button
                      type="button"
                      disabled={activeWeekNum <= 1}
                      onClick={() => setBrowsingWeek(Math.max(1, activeWeekNum - 1))}
                      style={{ width: 34, height: 34, borderRadius: 10, border: '1px solid #E2E8F0', background: '#FFFFFF', cursor: 'pointer', display: 'grid', placeItems: 'center' }}
                      aria-label="আগের সপ্তাহ"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setBrowsingWeek(null)}
                      style={{ padding: '6px 11px', borderRadius: 10, border: '1px solid #F5C2D7', background: '#FFF5F8', color: '#9D174D', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
                    >
                      বর্তমান ({toBn(metrics.currentWeek)})
                    </button>
                    <button
                      type="button"
                      disabled={activeWeekNum >= 40}
                      onClick={() => setBrowsingWeek(Math.min(40, activeWeekNum + 1))}
                      style={{ width: 34, height: 34, borderRadius: 10, border: '1px solid #E2E8F0', background: '#FFFFFF', cursor: 'pointer', display: 'grid', placeItems: 'center' }}
                      aria-label="পরের সপ্তাহ"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>

                <input
                  type="range"
                  min={1}
                  max={40}
                  value={activeWeekNum}
                  onChange={(e) => setBrowsingWeek(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#B8256E', marginBottom: 16 }}
                  aria-label="সপ্তাহ নির্বাচন স্লাইডার"
                />

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10, marginBottom: 16 }}>
                  <div style={{ background: '#FFF5F8', borderRadius: 14, padding: '12px 14px', border: '1px solid #FCE7F3' }}>
                    <div style={{ fontSize: 12, color: '#9D174D', fontWeight: 700 }}>শিশুর আকার</div>
                    <div style={{ fontSize: 17, fontWeight: 800, color: '#0F2942' }}>{weekInfo.emoji} {weekInfo.size}</div>
                  </div>
                  <div style={{ background: '#F0FDFA', borderRadius: 14, padding: '12px 14px', border: '1px solid #CCFBF1' }}>
                    <div style={{ fontSize: 12, color: '#0D7C73', fontWeight: 700 }}>আনুমানিক দৈর্ঘ্য</div>
                    <div style={{ fontSize: 17, fontWeight: 800, color: '#0F2942' }}>{weekInfo.length}</div>
                  </div>
                  <div style={{ background: '#EFF6FF', borderRadius: 14, padding: '12px 14px', border: '1px solid #DBEAFE' }}>
                    <div style={{ fontSize: 12, color: '#12366A', fontWeight: 700 }}>আনুমানিক ওজন</div>
                    <div style={{ fontSize: 17, fontWeight: 800, color: '#0F2942' }}>{weekInfo.weight}</div>
                  </div>
                </div>

                <div className="pc-grid-2">
                  <div style={{ background: '#F8FAFC', borderRadius: 16, padding: 16, border: '1px solid #E2E8F0' }}>
                    <strong style={{ display: 'block', fontSize: 15, color: '#12366A', marginBottom: 6 }}>
                      👶 এই সপ্তাহে শিশুর বৃদ্ধি
                    </strong>
                    <p style={{ fontSize: 14, color: '#334155', margin: 0, lineHeight: 1.65 }}>{weekInfo.baby}</p>
                  </div>
                  <div style={{ background: '#FFF8FA', borderRadius: 16, padding: 16, border: '1px solid #FCE7F3' }}>
                    <strong style={{ display: 'block', fontSize: 15, color: '#9D174D', marginBottom: 6 }}>
                      💐 মায়ের করণীয় ও পরামর্শ
                    </strong>
                    <p style={{ fontSize: 14, color: '#334155', margin: 0, lineHeight: 1.65 }}>{weekInfo.mother}</p>
                  </div>
                </div>
              </div>

              {/* Subtle, Non-Intrusive Doctor Support Strip */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', padding: '12px 16px', borderRadius: 16, background: '#FFFFFF', border: '1px solid #E2E8F0', marginBottom: 14 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#334155' }}>
                  🩺 গাইনী ডাক্তারের পরামর্শ বা সিরিয়াল প্রয়োজন?
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Link to="/booking" style={{ padding: '7px 12px', borderRadius: 10, background: '#ECFDF8', color: '#0D7C73', border: '1px solid #B8ECE0', fontSize: 12.5, fontWeight: 700, textDecoration: 'none' }}>
                    সিরিয়াল নিন
                  </Link>
                  <a href={whatsappMaternal} target="_blank" rel="noreferrer" style={{ padding: '7px 12px', borderRadius: 10, background: '#EFF6FF', color: '#12366A', border: '1px solid #DBEAFE', fontSize: 12.5, fontWeight: 700, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <MessageCircle size={13} /> WhatsApp
                  </a>
                </div>
              </div>
            </>
          )}

          {/* ================= TAB 2: TRACKERS ================= */}
          {activeTab === 'tracker' && (
            <div className="pc-grid-2">
              {/* Baby Kick Counter */}
              <div className="pc-card" style={{ textAlign: 'center' }}>
                <h2 style={{ fontSize: 19, color: '#9D174D', marginBottom: 4 }}>👣 বেবি কিক কাউন্টার</h2>
                <p style={{ fontSize: 13, color: '#64748B', marginBottom: 10 }}>
                  ২৮ সপ্তাহের পর প্রতিদিন ২ ঘণ্টায় অন্তত ১০টি নড়াচড়া স্বাভাবিক।
                </p>

                <button type="button" className="pc-kick-circle" onClick={handleAddKick}>
                  <Heart size={28} fill="#FFFFFF" />
                  <span style={{ fontSize: 32, fontWeight: 800, lineHeight: 1.1 }}>{toBn(kicks)}</span>
                  <span style={{ fontSize: 12, fontWeight: 700 }}>+ ১ কিক ট্যাপ করুন</span>
                </button>

                {kicks >= 10 && (
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#047857', background: '#ECFDF5', padding: '7px 12px', borderRadius: 10, marginBottom: 10 }}>
                    ✅ মাশাআল্লাহ! ১০টি নড়াচড়া পূর্ণ হয়েছে।
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'center', gap: 8 }}>
                  <button type="button" className="pc-btn-berry" onClick={handleSaveKickSession} style={{ padding: '9px 15px' }}>
                    সেশন সেভ করুন
                  </button>
                  <button
                    type="button"
                    onClick={() => setKicks(0)}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '9px 13px', borderRadius: 12, border: '1px solid #E2E8F0', background: '#FFFFFF', color: '#475569', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
                  >
                    <RotateCcw size={14} /> রিসেট
                  </button>
                </div>

                {kickLogs.length > 0 && (
                  <div style={{ marginTop: 14, textAlign: 'left', borderTop: '1px solid #F1F5F9', paddingTop: 10 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: '#64748B', marginBottom: 6 }}>সাম্প্রতিক রেকর্ড:</div>
                    {kickLogs.slice(0, 4).map((l) => (
                      <div key={l.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '4px 0', color: '#334155' }}>
                        <span>{l.date} ({l.time})</span>
                        <strong style={{ color: '#B8256E' }}>{toBn(l.count)}টি কিক</strong>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Weight & BP Tracker + Daily Vitamins */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="pc-card" style={{ marginBottom: 0 }}>
                  <h2 style={{ fontSize: 18, color: '#12366A', marginBottom: 10 }}>🩺 ওজন ও ব্লাড প্রেশার লগ</h2>
                  <form onSubmit={handleAddVital} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: 8, marginBottom: 12 }}>
                    <input type="number" step="0.1" className="pc-input" placeholder="ওজন (কেজি)" value={weightInput} onChange={(e) => setWeightInput(e.target.value)} />
                    <input type="number" className="pc-input" placeholder="BP উপর (১২০)" value={bpSysInput} onChange={(e) => setBpSysInput(e.target.value)} />
                    <input type="number" className="pc-input" placeholder="BP নিচ (৮০)" value={bpDiaInput} onChange={(e) => setBpDiaInput(e.target.value)} />
                    <button type="submit" className="pc-btn-teal" style={{ padding: '0 14px' }} aria-label="যোগ করুন">
                      <Plus size={18} />
                    </button>
                  </form>

                  {vitals.length === 0 ? (
                    <p style={{ fontSize: 13, color: '#64748B', margin: 0 }}>নিয়মিত ওজন ও ব্লাড প্রেশার লিখে রাখুন—ডাক্তার দেখানোর সময় খুব কাজে লাগবে।</p>
                  ) : (
                    <>
                      {/* Visual Weight Trend Mini-Chart */}
                      {vitals.filter((v) => Number(v.weight) > 0).length >= 2 && (() => {
                        const pts = vitals.filter((v) => Number(v.weight) > 0).slice(0, 6).reverse();
                        const vals = pts.map((p) => Number(p.weight));
                        const minV = Math.min(...vals) - 2;
                        const maxV = Math.max(...vals) + 2;
                        const span = Math.max(1, maxV - minV);
                        const coords = pts.map((p, idx) => {
                          const x = 24 + (idx / (pts.length - 1)) * 252;
                          const y = 76 - ((Number(p.weight) - minV) / span) * 54;
                          return { x, y, val: p.weight, date: p.date };
                        });
                        const poly = coords.map((c) => `${c.x},${c.y}`).join(' ');
                        return (
                          <div style={{ marginBottom: 12, padding: '10px 12px', borderRadius: 14, background: '#F8FFFE', border: '1px solid #CCFBF1' }}>
                            <div style={{ fontSize: 12, fontWeight: 700, color: '#0D7C73', marginBottom: 4 }}>📈 ওজনের গ্রাফ (কেজি)</div>
                            <svg viewBox="0 0 300 96" style={{ width: '100%', height: 96, display: 'block' }}>
                              <polyline fill="none" stroke="#0D7C73" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={poly} />
                              {coords.map((c, i) => (
                                <g key={i}>
                                  <circle cx={c.x} cy={c.y} r="4.5" fill="#B8256E" stroke="#FFFFFF" strokeWidth="1.5" />
                                  <text x={c.x} y={c.y - 9} textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F2942">
                                    {toBn(c.val)}
                                  </text>
                                </g>
                              ))}
                            </svg>
                          </div>
                        );
                      })()}

                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {vitals.slice(0, 5).map((v) => (
                          <div key={v.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13, padding: '7px 10px', borderRadius: 10, background: v.isHighBp ? '#FEF2F2' : '#F8FAFC', border: `1px solid ${v.isHighBp ? '#FCA5A5' : '#E2E8F0'}` }}>
                            <span>{v.date}</span>
                            <span>
                              {v.weight ? `${toBn(v.weight)} কেজি` : ''} {v.bp ? `· BP ${toBn(v.bp)}` : ''}
                              {v.isHighBp && <strong style={{ color: '#DC2626', marginLeft: 6 }}>⚠️ উচ্চ প্রেশার!</strong>}
                            </span>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>

                <div className="pc-card" style={{ marginBottom: 0 }}>
                  <h2 style={{ fontSize: 17.5, color: '#0D7C73', marginBottom: 10 }}>💊 আজকের রুটিন চেকলিস্ট</h2>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    {[
                      { id: 'folic', label: 'ফলিক অ্যাসিড' },
                      { id: 'iron', label: 'আয়রন ট্যাবলেট' },
                      { id: 'calcium', label: 'ক্যালসিয়াম' },
                      { id: 'water', label: '৮–১০ গ্লাস পানি' },
                    ].map((it) => {
                      const done = Boolean(dailyChecks[it.id]);
                      return (
                        <button
                          key={it.id}
                          type="button"
                          onClick={() => setDailyChecks((p) => ({ ...p, [it.id]: !p[it.id] }))}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            padding: '10px 12px',
                            borderRadius: 12,
                            border: `1.5px solid ${done ? '#0D7C73' : '#E2E8F0'}`,
                            background: done ? '#ECFDF8' : '#FFFFFF',
                            color: done ? '#0D7C73' : '#334155',
                            fontWeight: 700,
                            fontSize: 13.5,
                            cursor: 'pointer',
                            fontFamily: 'inherit',
                          }}
                        >
                          <CheckCircle2 size={16} /> {it.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Contraction (Labor Pain) Timer */}
                <div className="pc-card" style={{ marginBottom: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <h2 style={{ fontSize: 17.5, color: '#9D174D', margin: 0, display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                      <Timer size={18} /> প্রসব বেদনা (Contraction) টাইমার
                    </h2>
                    {contractionStart && (
                      <span style={{ fontSize: 18, fontWeight: 800, color: '#DC2626' }}>
                        {toBn(contractionSec)} সেকেন্ড
                      </span>
                    )}
                  </div>
                  <p style={{ fontSize: 12.5, color: '#64748B', margin: '0 0 10px' }}>
                    ব্যথা শুরু হলে “শুরু” এবং থামলে “শেষ” ট্যাপ করুন। প্রতি ৫–৬ মিনিট পরপর ব্যথা হলে দ্রুত হাসপাতালে আসুন।
                  </p>
                  <button
                    type="button"
                    onClick={handleToggleContraction}
                    className="pc-btn-berry"
                    style={{ width: '100%', background: contractionStart ? '#DC2626' : undefined }}
                  >
                    {contractionStart ? '⏹ ব্যথা থেমেছে — রেকর্ড করুন' : '▶ ব্যথা শুরু হয়েছে — টাইমার চালু করুন'}
                  </button>
                  {contractionLogs.length > 0 && (
                    <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 5 }}>
                      {contractionLogs.slice(0, 3).map((c) => (
                        <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, padding: '6px 9px', borderRadius: 9, background: c.gapMin && c.gapMin <= 6 ? '#FEF2F2' : '#F8FAFC', border: '1px solid #E2E8F0' }}>
                          <span>{c.time} · স্থায়িত্ব: <strong>{toBn(c.durationSec)} সেঃ</strong></span>
                          <span>{c.gapMin ? `ব্যবধান: ${toBn(c.gapMin)} মিঃ` : 'প্রথম রেকর্ড'}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 3: CHECKUPS & DELIVERY BAG ================= */}
          {activeTab === 'checkup' && (
            <>
              <div className="pc-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 14 }}>
                  <div>
                    <h2 style={{ fontSize: 20, color: '#0F2942', margin: 0 }}>🔬 ত্রৈমাসিক চেকআপ ও টেস্ট শিডিউল</h2>
                    <p style={{ fontSize: 13.5, color: '#64748B', margin: '3px 0 0' }}>
                      সব পরীক্ষা আল-আফিয়াহ-তে একই লিঙ্গের স্টাফ দ্বারা পর্দার সাথে করা হয়।
                    </p>
                  </div>
                  <a href="tel:01898792305" className="pc-btn-teal" style={{ padding: '9px 15px' }}>
                    <FlaskConical size={15} /> হোম স্যাম্পল: ০১৮৯৮-৭৯২৩০৫
                  </a>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {CHECKUP_MILESTONES.map((m) => {
                    const isCurrent = metrics.currentWeek >= m.minWeek && metrics.currentWeek <= m.maxWeek;
                    return (
                      <div
                        key={m.id}
                        style={{
                          padding: 16,
                          borderRadius: 16,
                          border: `1.5px solid ${isCurrent ? '#B8256E' : '#E2E8F0'}`,
                          background: isCurrent ? '#FFF5F8' : '#F8FAFC',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                          <strong style={{ fontSize: 16, color: isCurrent ? '#9D174D' : '#12366A' }}>
                            {m.trimester}
                          </strong>
                          {isCurrent && (
                            <span style={{ fontSize: 11.5, fontWeight: 700, padding: '3px 10px', borderRadius: 999, background: '#B8256E', color: '#FFFFFF' }}>
                              আপনার বর্তমান ধাপ
                            </span>
                          )}
                        </div>
                        <ul style={{ margin: '0 0 8px 18px', fontSize: 14, color: '#334155', lineHeight: 1.7 }}>
                          {m.tests.map((t) => <li key={t}>{t}</li>)}
                        </ul>
                        <div style={{ fontSize: 13, color: '#0D7C73', fontWeight: 700 }}>💡 {m.tip}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Prescription & Ultrasound Report Vault (Saved privately on device) */}
              <div className="pc-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
                  <h2 style={{ fontSize: 18.5, color: '#0F2942', margin: 0, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <FileImage size={18} color="#0D7C73" /> প্রেসক্রিপশন ও আল্ট্রাসনো রিপোর্ট ফোল্ডার
                  </h2>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#64748B' }}>
                    {toBn(reportVault.length)}টি সেভ করা
                  </span>
                </div>
                <p style={{ fontSize: 13, color: '#64748B', margin: '0 0 12px' }}>
                  আপনার আল্ট্রাসনো রিপোর্ট ও প্রেসক্রিপশনের ছবি এখানে নিরাপদে (শুধু আপনার ফোনে) সংরক্ষণ করুন।
                </p>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
                  <input
                    type="text"
                    className="pc-input"
                    style={{ flex: 1, minWidth: 160 }}
                    placeholder="রিপোর্টের নাম (যেমন: ২৪ সপ্তাহের আল্ট্রাসনো)"
                    value={reportTitle}
                    onChange={(e) => setReportTitle(e.target.value)}
                  />
                  <label
                    className="pc-btn-teal"
                    style={{ cursor: 'pointer', padding: '10px 16px', whiteSpace: 'nowrap' }}
                  >
                    <FileImage size={15} /> {reportUploading ? 'সেভ হচ্ছে...' : 'ছবি যুক্ত করুন'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleUploadReport}
                      disabled={reportUploading}
                      style={{ display: 'none' }}
                    />
                  </label>
                </div>

                {reportVault.length > 0 && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 10 }}>
                    {reportVault.map((rep) => (
                      <div key={rep.id} style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                        <img
                          src={rep.dataUrl}
                          alt={rep.title}
                          onClick={() => setLightboxReport(rep)}
                          style={{ width: '100%', height: 105, objectFit: 'cover', display: 'block', cursor: 'pointer' }}
                        />
                        <div style={{ padding: '7px 8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4 }}>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: 12, fontWeight: 700, color: '#0F2942', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {rep.title}
                            </div>
                            <div style={{ fontSize: 10.5, color: '#64748B' }}>{rep.date}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setReportVault((prev) => prev.filter((r) => r.id !== rep.id))}
                            aria-label="মুছে ফেলুন"
                            style={{ border: 'none', background: '#FEF2F2', color: '#DC2626', width: 26, height: 26, borderRadius: 8, cursor: 'pointer', display: 'grid', placeItems: 'center', flexShrink: 0 }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Bangladeshi Pregnancy Diet Chart */}
              <div className="pc-card">
                <h2 style={{ fontSize: 19, color: '#0D7C73', marginBottom: 12, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <Utensils size={18} /> গর্ভবতী মায়ের দৈনিক বাংলাদেশি খাদ্যতালিকা
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
                  {DIET_CHART_BN.map((d) => (
                    <div key={d.meal} style={{ padding: '12px 14px', borderRadius: 14, background: '#F8FFFE', border: '1px solid #CCFBF1' }}>
                      <div style={{ fontSize: 13.5, fontWeight: 800, color: '#0D7C73', marginBottom: 4 }}>{d.meal}</div>
                      <div style={{ fontSize: 13, color: '#334155', lineHeight: 1.55 }}>{d.items}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Delivery Hospital Bag Checklist */}
              <div className="pc-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <h2 style={{ fontSize: 19, color: '#12366A', margin: 0, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <BriefcaseMedical size={19} color="#B8256E" /> ডেলিভারি হসপিটাল ব্যাগ চেকলিস্ট
                  </h2>
                  <span style={{ fontSize: 13, fontWeight: 800, color: '#0D7C73' }}>
                    {toBn(bagDoneCount)}/{toBn(HOSPITAL_BAG_ITEMS.length)} প্রস্তুত ({toBn(bagPct)}%)
                  </span>
                </div>
                <div style={{ height: 8, background: '#F1F5F9', borderRadius: 999, overflow: 'hidden', marginBottom: 14 }}>
                  <div style={{ width: `${bagPct}%`, height: '100%', background: 'linear-gradient(90deg, #B8256E, #0D7C73)', transition: 'width 0.25s ease' }} />
                </div>
                <div className="pc-grid-2">
                  {HOSPITAL_BAG_ITEMS.map((item) => {
                    const checked = Boolean(bagChecked[item.id]);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setBagChecked((p) => ({ ...p, [item.id]: !p[item.id] }))}
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 10,
                          textAlign: 'left',
                          padding: '11px 13px',
                          borderRadius: 13,
                          border: `1px solid ${checked ? '#A7F3D0' : '#E2E8F0'}`,
                          background: checked ? '#ECFDF8' : '#FFFFFF',
                          cursor: 'pointer',
                          fontFamily: 'inherit',
                        }}
                      >
                        <CheckCircle2 size={17} color={checked ? '#0D7C73' : '#CBD5E1'} style={{ flexShrink: 0, marginTop: 2 }} />
                        <div>
                          <div style={{ fontSize: 11.5, fontWeight: 700, color: '#B8256E' }}>{item.group}</div>
                          <div style={{ fontSize: 13.5, fontWeight: 600, color: checked ? '#065F46' : '#1E293B', textDecoration: checked ? 'line-through' : 'none' }}>
                            {item.label}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* ================= TAB 4: ISLAMIC CARE & BABY NAMES ================= */}
          {activeTab === 'islamic' && (
            <>
              <div className="pc-card">
                <h2 style={{ fontSize: 20, color: '#0D7C73', marginBottom: 14 }}>🕌 গর্ভকালীন ও প্রসবের মাসনুন দুআসমূহ</h2>
                <div className="pc-grid-2">
                  {ISLAMIC_DUAS.map((dua) => (
                    <div key={dua.title} style={{ padding: 16, borderRadius: 16, background: '#F8FFFE', border: '1px solid #CCFBF1' }}>
                      <div style={{ fontSize: 14, fontWeight: 700, color: '#0D7C73', marginBottom: 8 }}>{dua.title}</div>
                      <div dir="rtl" style={{ fontSize: 20, fontWeight: 700, color: '#0F2942', lineHeight: 1.8, marginBottom: 8 }}>
                        {dua.arabic}
                      </div>
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                        উচ্চারণ: {dua.pronunciation}
                      </div>
                      <div style={{ fontSize: 13, color: '#475569' }}>অর্থ: {dua.meaning}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pc-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
                  <h2 style={{ fontSize: 19, color: '#9D174D', margin: 0 }}>✨ অর্থসহ সুন্দর ইসলামিক শিশুর নাম</h2>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {[
                      { id: 'all', label: 'সব' },
                      { id: 'boy', label: 'ছেলে' },
                      { id: 'girl', label: 'মেয়ে' },
                    ].map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setNameGender(g.id)}
                        style={{
                          padding: '6px 13px',
                          borderRadius: 999,
                          border: '1px solid #E2E8F0',
                          background: nameGender === g.id ? '#B8256E' : '#FFFFFF',
                          color: nameGender === g.id ? '#FFFFFF' : '#475569',
                          fontWeight: 700,
                          fontSize: 12.5,
                          cursor: 'pointer',
                          fontFamily: 'inherit',
                        }}
                      >
                        {g.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ position: 'relative', marginBottom: 14 }}>
                  <Search size={16} color="#94A3B8" style={{ position: 'absolute', left: 12, top: 13 }} />
                  <input
                    type="text"
                    className="pc-input"
                    style={{ paddingLeft: 36 }}
                    value={nameSearch}
                    onChange={(e) => setNameSearch(e.target.value)}
                    placeholder="নাম বা অর্থ লিখে খুঁজুন..."
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 10 }}>
                  {filteredNames.map((item) => (
                    <div key={item.name} style={{ padding: '12px 14px', borderRadius: 14, background: item.gender === 'girl' ? '#FFF5F8' : '#EFF6FF', border: `1px solid ${item.gender === 'girl' ? '#FCE7F3' : '#DBEAFE'}` }}>
                      <div style={{ fontSize: 15.5, fontWeight: 800, color: '#0F2942' }}>{item.name}</div>
                      <div style={{ fontSize: 12.5, color: '#475569', marginTop: 2 }}>{item.meaning}</div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* ================= TAB 5: RED-FLAG EMERGENCY ================= */}
          {activeTab === 'emergency' && (
            <div className="pc-card" style={{ borderColor: redFlagCount > 0 ? '#FCA5A5' : '#E2E8F0' }}>
              <h2 style={{ fontSize: 20, color: '#DC2626', marginBottom: 6 }}>
                🚨 গর্ভাবস্থার বিপদসংকেত চেকার (২৪/৭ জরুরি সহায়তা)
              </h2>
              <p style={{ fontSize: 14, color: '#475569', marginBottom: 14 }}>
                নিচের যেকোনো একটি লক্ষণ দেখা দিলে দেরি না করে দ্রুত হাসপাতালে যোগাযোগ করুন:
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginBottom: 18 }}>
                {RED_FLAG_SYMPTOMS.map((sym) => {
                  const active = Boolean(checkedRedFlags[sym.id]);
                  return (
                    <button
                      key={sym.id}
                      type="button"
                      onClick={() => setCheckedRedFlags((p) => ({ ...p, [sym.id]: !p[sym.id] }))}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        textAlign: 'left',
                        padding: '12px 14px',
                        borderRadius: 13,
                        border: `1.5px solid ${active ? '#DC2626' : '#E2E8F0'}`,
                        background: active ? '#FEF2F2' : '#FFFFFF',
                        color: active ? '#991B1B' : '#1E293B',
                        fontWeight: 700,
                        fontSize: 14,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                      }}
                    >
                      <AlertTriangle size={17} color={active ? '#DC2626' : '#94A3B8'} style={{ flexShrink: 0 }} />
                      <span>{sym.label}</span>
                    </button>
                  );
                })}
              </div>

              {redFlagCount > 0 && (
                <div style={{ padding: 16, borderRadius: 16, background: '#FEF2F2', border: '2px solid #EF4444', marginBottom: 16, color: '#991B1B' }}>
                  <strong style={{ fontSize: 16, display: 'block', marginBottom: 4 }}>
                    ⚠️ অনুগ্রহ করে দেরি না করে এখনই আল-আফিয়াহ ২৪/৭ ইমার্জেন্সিতে কল করুন!
                  </strong>
                  <span style={{ fontSize: 13.5, display: 'block', marginBottom: 10 }}>
                    আমাদের নারী ও পুরুষ পৃথক জরুরি বিভাগ, গাইনী ডাক্তার এবং আধুনিক NICU দিনরাত ২৪ ঘণ্টা প্রস্তুত।
                  </span>
                  {mobile.replace(/\D/g, '').length >= 10 && (
                    <button
                      type="button"
                      onClick={handleSendEmergencySignal}
                      style={{ border: 'none', background: '#991B1B', color: '#FFFFFF', padding: '8px 14px', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
                    >
                      🚨 হাসপাতালে জরুরি অ্যালার্ট পাঠান (কল ব্যাক রিকোয়েস্ট)
                    </button>
                  )}
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 10 }}>
                <a href="tel:01886776513" className="pc-btn-berry" style={{ background: '#DC2626' }}>
                  <PhoneCall size={16} /> জরুরি: ০১৮৮৬-৭৭৬৫১৩
                </a>
                <a href="tel:01886776512" className="pc-btn-teal">
                  <PhoneCall size={16} /> চেম্বার: ০১৮৮৬-৭৭৬৫১২
                </a>
                <a href={HOSPITAL_MAPS_DIRECTIONS_URL} target="_blank" rel="noreferrer" className="pc-btn-teal" style={{ background: '#12366A' }}>
                  <MapPin size={16} /> গুগল ম্যাপ রুট
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Notifications Inbox Modal (Daily, Weekly, Monthly & Admin Custom Messages) */}
        {showNotifInbox && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="মায়ের বার্তা ও নোটিফিকেশন"
            onClick={() => setShowNotifInbox(false)}
            style={{ position: 'fixed', inset: 0, zIndex: 9998, background: 'rgba(15, 23, 42, 0.62)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', padding: 12 }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{ width: '100%', maxWidth: 480, maxHeight: '82vh', background: '#FFFFFF', borderRadius: 24, overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 26px 60px rgba(0,0,0,0.35)' }}
            >
              <div style={{ background: 'linear-gradient(135deg, #0F2942 0%, #0D7C73 100%)', color: '#FFFFFF', padding: '16px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <strong style={{ fontSize: 16.5, display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                    <Bell size={17} color="#5EEAD4" /> মায়ের বার্তা ও নোটিফিকেশন
                  </strong>
                  <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.85)', marginTop: 2 }}>
                    যেকোনো বার্তায় ট্যাপ করে বিস্তারিত পড়ুন
                  </div>
                </div>
                <button type="button" onClick={() => setShowNotifInbox(false)} style={{ border: 'none', background: 'rgba(255,255,255,0.18)', color: '#FFFFFF', width: 32, height: 32, borderRadius: 10, cursor: 'pointer', display: 'grid', placeItems: 'center' }}>
                  <X size={16} />
                </button>
              </div>

              <div style={{ padding: 14, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
                {allNotifications.map((item) => {
                  const isUnread = !readNotifIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleOpenNotification(item)}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        padding: '12px 14px',
                        borderRadius: 16,
                        border: `1.5px solid ${isUnread ? '#F5C2D7' : '#E2E8F0'}`,
                        background: isUnread ? '#FFF9FB' : '#F8FAFC',
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 11,
                      }}
                    >
                      <div style={{ width: 40, height: 40, borderRadius: 12, background: '#FFFFFF', border: '1px solid #E2E8F0', display: 'grid', placeItems: 'center', fontSize: 20, flexShrink: 0 }}>
                        {item.emoji || '💌'}
                      </div>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                          <span style={{ fontSize: 11, fontWeight: 800, color: item.category === 'admin' ? '#0D7C73' : '#B8256E' }}>
                            {item.badge}
                          </span>
                          {isUnread && (
                            <span style={{ fontSize: 10, fontWeight: 800, color: '#FFFFFF', background: '#EF4444', padding: '1px 7px', borderRadius: 999 }}>
                              নতুন
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: '#0F2942', lineHeight: 1.35 }}>
                          {item.title}
                        </div>
                        <div style={{ fontSize: 12, color: '#64748B', marginTop: 2, lineHeight: 1.45 }}>
                          {item.preview || item.body}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Full Emotional Story Popup Page (Astha-Style Reading Experience) */}
        {activeNotifPopup && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeNotifPopup.title}
            onClick={() => setActiveNotifPopup(null)}
            style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(15, 23, 42, 0.72)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14, overflowY: 'auto' }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{ width: '100%', maxWidth: 460, background: '#FFFFFF', borderRadius: 26, overflow: 'hidden', boxShadow: '0 30px 70px rgba(0,0,0,0.42)' }}
            >
              <div style={{ background: 'linear-gradient(145deg, #0F2942 0%, #0D7C73 100%)', color: '#FFFFFF', padding: '22px 20px 20px', textAlign: 'center', position: 'relative' }}>
                <button
                  type="button"
                  onClick={() => setActiveNotifPopup(null)}
                  aria-label="বন্ধ করুন"
                  style={{ position: 'absolute', top: 14, right: 14, border: 'none', background: 'rgba(255,255,255,0.18)', color: '#FFFFFF', width: 32, height: 32, borderRadius: 10, cursor: 'pointer', display: 'grid', placeItems: 'center' }}
                >
                  <X size={16} />
                </button>
                <div style={{ width: 62, height: 62, margin: '0 auto 10px', borderRadius: 20, background: 'rgba(255,255,255,0.16)', display: 'grid', placeItems: 'center', fontSize: 32 }}>
                  {activeNotifPopup.emoji || '💌'}
                </div>
                <span style={{ display: 'inline-block', padding: '3px 11px', borderRadius: 999, background: 'rgba(94, 234, 212, 0.2)', color: '#5EEAD4', fontSize: 11.5, fontWeight: 700, marginBottom: 6 }}>
                  {activeNotifPopup.badge}
                </span>
                <h3 style={{ fontSize: 19, fontWeight: 800, margin: 0, lineHeight: 1.35, color: '#FFFFFF' }}>
                  {activeNotifPopup.title}
                </h3>
              </div>

              <div style={{ padding: '18px 20px 20px', maxHeight: '62vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
                {activeNotifPopup.babyQuote && (
                  <div style={{ padding: '12px 14px', borderRadius: 16, background: '#FFF5F8', border: '1px solid #FBCFE8', color: '#9D174D', fontSize: 13.5, fontWeight: 700, fontStyle: 'italic', lineHeight: 1.6 }}>
                    {activeNotifPopup.babyQuote}
                  </div>
                )}

                <p style={{ fontSize: 14.5, color: '#334155', lineHeight: 1.75, margin: 0, whiteSpace: 'pre-line' }}>
                  {activeNotifPopup.body}
                </p>

                {activeNotifPopup.tip && (
                  <div style={{ padding: '11px 13px', borderRadius: 14, background: '#F0FDFA', border: '1px solid #CCFBF1', fontSize: 13, color: '#0F2942', lineHeight: 1.55 }}>
                    <strong style={{ color: '#0D7C73' }}>💡 আজকের যত্ন:</strong> {activeNotifPopup.tip}
                  </div>
                )}

                {activeNotifPopup.dua && (
                  <div style={{ padding: '10px 13px', borderRadius: 14, background: '#F8FAFC', border: '1px solid #E2E8F0', fontSize: 12.5, color: '#475569', lineHeight: 1.55 }}>
                    <strong>🤲 দুআ:</strong> {activeNotifPopup.dua}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setActiveNotifPopup(null)}
                  className="pc-btn-berry"
                  style={{ width: '100%', marginTop: 4 }}
                >
                  ❤️ পড়েছি ও ভালো লাগলো
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Report Full-Screen Lightbox */}
        {lightboxReport && (
          <div
            role="dialog"
            aria-modal="true"
            onClick={() => setLightboxReport(null)}
            style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(15, 23, 42, 0.85)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 16 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', maxWidth: 560, color: '#FFFFFF', marginBottom: 10 }}>
              <div>
                <strong style={{ fontSize: 15 }}>{lightboxReport.title}</strong>
                <div style={{ fontSize: 12, color: '#CBD5E1' }}>{lightboxReport.date}</div>
              </div>
              <button type="button" onClick={() => setLightboxReport(null)} style={{ border: 'none', background: 'rgba(255,255,255,0.2)', color: '#FFFFFF', width: 34, height: 34, borderRadius: 10, cursor: 'pointer', display: 'grid', placeItems: 'center' }}>
                <X size={18} />
              </button>
            </div>
            <img
              src={lightboxReport.dataUrl}
              alt={lightboxReport.title}
              onClick={(e) => e.stopPropagation()}
              style={{ maxWidth: '100%', maxHeight: '80vh', borderRadius: 16, boxShadow: '0 24px 60px rgba(0,0,0,0.45)' }}
            />
          </div>
        )}

        {/* Quiet Brand Credit */}
        <div style={{ textAlign: 'center', fontSize: 11.5, color: '#94A3B8', padding: '6px 12px 14px' }}>
          প্রেগন্যান্সি কেয়ার · Powered by আল-আফিয়াহ
        </div>

        {/* Dedicated Native Mobile 5-Tab Bottom Bar */}
        <nav className="pc-mobile-bar no-print" aria-label="প্রেগন্যান্সি কেয়ার নেভিগেশন">
          {NAV_TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              className={`pc-m-btn ${activeTab === id ? 'active' : ''}`}
              onClick={() => setActiveTab(id)}
            >
              <Icon size={20} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </div>
  );
}
