// src/components/pregnancy/PregnancyCareApp.jsx
// ==================================================
// 🤰 Al-Afiyah Pregnancy Care — National-Award-Grade Mobile-First PWA (/pregnancy-care)
// ==================================================
import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart,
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
  FlaskConical,
  BriefcaseMedical,
  Timer,
  Utensils,
  Loader2,
  FileImage,
  Trash2,
  X,
  Bell,
} from 'lucide-react';
import DiagnosticLayout from '../diagnostics/DiagnosticLayout';
import PregnancyCareLanding from './PregnancyCareLanding';
import MedicineReminderCard from './MedicineReminderCard';
import FoodSafetyGuideCard from './FoodSafetyGuideCard';
import BabyVaccineTrackerCard from './BabyVaccineTrackerCard';
import {
  IconHome,
  IconPulse,
  IconCheckup,
  IconCrescent,
  IconShield,
  IconSprout,
  IconBellDuotone,
  IconTune,
  IconVitals,
  IconMood,
} from './PregnancyCustomIcons';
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
  buildScheduledMotherNotifications,
} from '../../data/pregnancyNotificationsData';
import {
  registerPregnancyProfile,
  getPregnancyNotifications,
  recoverPregnancyProfileByMobile,
} from '../../services/pregnancyCareService';
import {
  captureCompleteLocation,
  captureApproximateIpLocation,
  formatExactAddressSerial,
  parseStructuredBangladeshAddress,
  BD_DIVISIONS_BN,
  inferDivisionFromDistrict,
} from '../../utils/locationTracker';
import { HOSPITAL_MAPS_DIRECTIONS_URL, HOSPITAL_WHATSAPP_SERVICE } from '../../data/hospitalServicesData';
import { applyPageSEO } from '../../utils/seoMeta';

const STORAGE_KEY = 'alafiyah_pregnancy_care_v1';
const ACTIVE_UID_KEY = 'alafiyah_pregnancy_active_uid';
const USER_STORAGE_PREFIX = 'alafiyah_pregnancy_user_';
const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

function normalizePhoneDigits(raw = '') {
  const en = String(raw || '').replace(/[০-৯]/g, (ch) => String(BN_DIGITS.indexOf(ch)));
  const digits = en.replace(/\D/g, '');
  if (digits.length === 13 && digits.startsWith('8801')) return digits.slice(2);
  return digits;
}

function getMobileUserId(rawMobile = '') {
  const phone = normalizePhoneDigits(rawMobile);
  return /^01\d{9}$/.test(phone) ? `preg_${phone}` : '';
}

function loadUserStateByUid(uid) {
  if (!uid) return null;
  try {
    const raw = localStorage.getItem(`${USER_STORAGE_PREFIX}${uid}`);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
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
    const activeUid = localStorage.getItem(ACTIVE_UID_KEY);
    if (activeUid) {
      const userState = loadUserStateByUid(activeUid);
      if (userState) return userState;
    }
    // One-time seamless migration from legacy single-key localStorage
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const legacy = JSON.parse(raw);
    const uid = getMobileUserId(legacy?.mobile);
    if (uid && legacy?.hasRegistered) {
      localStorage.setItem(`${USER_STORAGE_PREFIX}${uid}`, JSON.stringify(legacy));
      localStorage.setItem(ACTIVE_UID_KEY, uid);
    }
    return legacy;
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
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [hasRegistered, setHasRegistered] = useState(Boolean(saved?.hasRegistered));
  const [onboardingTab, setOnboardingTab] = useState('register'); // 'register' | 'recover'
  const [recoverMobile, setRecoverMobile] = useState('');
  const [recoverLoading, setRecoverLoading] = useState(false);
  const [regError, setRegError] = useState('');
  const [privacyAccepted, setPrivacyAccepted] = useState(Boolean(saved?.privacyAccepted));
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [activeTab, setActiveTab] = useState('home');
  const [homeSub, setHomeSub] = useState('overview'); // 'overview' | 'medicine' | 'week'
  const [trackerSub, setTrackerSub] = useState('kick'); // 'kick' | 'timer' | 'vitals' | 'mood'
  const [checkupSub, setCheckupSub] = useState('food'); // 'food' | 'schedule' | 'vaccine' | 'vault' | 'bag'
  const [islamicSub, setIslamicSub] = useState('names'); // 'names' | 'duas'
  const [motherName, setMotherName] = useState(saved?.motherName || '');
  const [mobile, setMobile] = useState(saved?.mobile || '');
  const initialParsedAddr = useMemo(
    () => parseStructuredBangladeshAddress(saved?.address || ''),
    [saved?.address]
  );
  const [address, setAddress] = useState(saved?.address || '');
  const [addressArea, setAddressArea] = useState(saved?.addressArea || initialParsedAddr.area || '');
  const [addressThana, setAddressThana] = useState(saved?.addressThana || initialParsedAddr.thana || '');
  const [addressDistrict, setAddressDistrict] = useState(saved?.addressDistrict || initialParsedAddr.district || '');
  const [addressDivision, setAddressDivision] = useState(saved?.addressDivision || initialParsedAddr.division || '');
  const [pregnancyOrder, setPregnancyOrder] = useState(saved?.pregnancyOrder || '১ম সন্তান');
  const [riskConditions, setRiskConditions] = useState(saved?.riskConditions || []);
  const [syncingProfile, setSyncingProfile] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');
  const [locLoading, setLocLoading] = useState(false);
  const [locFeedback, setLocFeedback] = useState(null); // { type: 'ok' | 'warn', text: string }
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
  const [medicines, setMedicines] = useState(Array.isArray(saved?.medicines) ? saved.medicines : null);
  const [medLogs, setMedLogs] = useState(saved?.medLogs || {});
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

  // Islamic Baby Names filter, Letter Group, Pagination & Favorites
  const [nameGender, setNameGender] = useState('all');
  const [nameLetterGroup, setNameLetterGroup] = useState('all');
  const [nameSearch, setNameSearch] = useState('');
  const [visibleNameCount, setVisibleNameCount] = useState(30);
  const [favoriteNames, setFavoriteNames] = useState(saved?.favoriteNames || []);

  // Next Checkup Reminder Date (Doctor Follow-up)
  const [nextCheckupDate, setNextCheckupDate] = useState(saved?.nextCheckupDate || '');
  const [nextCheckupNote, setNextCheckupNote] = useState(saved?.nextCheckupNote || '');
  const [editingNextCheckup, setEditingNextCheckup] = useState(false);

  // Daily Mood & Symptom Diary
  const [moodLogs, setMoodLogs] = useState(saved?.moodLogs || {});
  const [moodNoteInput, setMoodNoteInput] = useState('');

  // Bangladesh EPI Newborn Vaccination Tracker (per-mobile localStorage)
  const [babyBirthDate, setBabyBirthDate] = useState(saved?.babyBirthDate || '');
  const [babyName, setBabyName] = useState(saved?.babyName || '');
  const [epiDone, setEpiDone] = useState(saved?.epiDone || {});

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

  // Track online/offline state for calm offline mode notice
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  // Persist to per-mobile-number unique localStorage key (0 Firestore reads/writes on daily usage!)
  useEffect(() => {
    const uid = getMobileUserId(mobile);
    const snapshot = {
      userId: uid || '',
      hasRegistered,
      motherName,
      mobile,
      address,
      addressArea,
      addressThana,
      addressDistrict,
      addressDivision,
      pregnancyOrder,
      riskConditions,
      lmpDate,
      kicks,
      kickLogs,
      vitals,
      dailyChecks,
      medicines,
      medLogs,
      bagChecked,
      contractionLogs,
      reportVault,
      readNotifIds,
      favoriteNames,
      nextCheckupDate,
      nextCheckupNote,
      moodLogs,
      babyBirthDate,
      babyName,
      epiDone,
      privacyAccepted,
    };
    try {
      if (hasRegistered && uid) {
        localStorage.setItem(`${USER_STORAGE_PREFIX}${uid}`, JSON.stringify(snapshot));
        localStorage.setItem(ACTIVE_UID_KEY, uid);
      } else if (!hasRegistered) {
        // Keep anonymous draft separate without overwriting logged-out users' saved data
        localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
      }
    } catch {
      // ignore storage quota errors
    }
  }, [hasRegistered, motherName, mobile, address, addressArea, addressThana, addressDistrict, addressDivision, pregnancyOrder, riskConditions, lmpDate, kicks, kickLogs, vitals, dailyChecks, medicines, medLogs, bagChecked, contractionLogs, reportVault, readNotifIds, favoriteNames, nextCheckupDate, nextCheckupNote, moodLogs, babyBirthDate, babyName, epiDone, privacyAccepted]);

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
  const t1Pct = Math.min(100, Math.max(0, Math.round((metrics.completedWeeks / 13) * 100)));
  const t2Pct = Math.min(100, Math.max(0, Math.round(((metrics.completedWeeks - 13) / 14) * 100)));
  const t3Pct = Math.min(100, Math.max(0, Math.round(((metrics.completedWeeks - 27) / 13) * 100)));

  const openFocusedView = (tabId, subKey = null) => {
    setActiveTab(tabId);
    if (tabId === 'home') setHomeSub(subKey || 'overview');
    if (tabId === 'tracker' && subKey) setTrackerSub(subKey);
    if (tabId === 'checkup' && subKey) setCheckupSub(subKey);
    if (tabId === 'islamic' && subKey) setIslamicSub(subKey);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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

  const updateStructuredAddressPart = (field, value) => {
    const nextArea = field === 'area' ? value : addressArea;
    const nextThana = field === 'thana' ? value : addressThana;
    const nextDistrict = field === 'district' ? value : addressDistrict;
    let nextDivision = field === 'division' ? value : addressDivision;
    if (field === 'district' && !nextDivision) {
      nextDivision = inferDivisionFromDistrict(value);
    }

    setAddressArea(nextArea);
    setAddressThana(nextThana);
    setAddressDistrict(nextDistrict);
    setAddressDivision(nextDivision);

    const serial = formatExactAddressSerial({
      area: nextArea,
      thana: nextThana,
      district: nextDistrict,
      division: nextDivision,
    });
    setAddress(serial);
    if (locFeedback) setLocFeedback(null);
  };

  const handleManualAddressInput = (rawVal) => {
    setAddress(rawVal);
    const parsed = parseStructuredBangladeshAddress(rawVal);
    setAddressArea(parsed.area);
    setAddressThana(parsed.thana);
    setAddressDistrict(parsed.district);
    setAddressDivision(parsed.division);
    if (locFeedback) setLocFeedback(null);
  };

  const handleAutoLocation = async () => {
    setLocLoading(true);
    setLocFeedback(null);
    try {
      const loc = await captureCompleteLocation();
      const geoArea = loc?.geo?.area || '';
      const geoThana = loc?.geo?.thana || '';
      const geoDistrict = loc?.geo?.district || '';
      const geoDivision = loc?.geo?.division || inferDivisionFromDistrict(geoDistrict);
      const formatted = formatExactAddressSerial({
        area: geoArea,
        thana: geoThana,
        district: geoDistrict,
        division: geoDivision,
      });
      const validSummary =
        loc?.summary &&
        loc.summary !== 'Unknown Location' &&
        loc.summary !== 'Location not captured'
          ? loc.summary
          : '';
      const gpsAddress = formatted || validSummary || loc?.geo?.fullAddress || '';

      if (gpsAddress) {
        const parsed = parseStructuredBangladeshAddress(gpsAddress);
        setAddressArea(geoArea || parsed.area);
        setAddressThana(geoThana || parsed.thana);
        setAddressDistrict(geoDistrict || parsed.district);
        setAddressDivision(geoDivision || parsed.division);
        setAddress(gpsAddress);
        setLocFeedback({ type: 'ok', text: '✓ আপনার এক্সাক্ট ঠিকানা, থানা, জেলা ও বিভাগ পাওয়া গেছে।' });
        return;
      }

      // Graceful fallback when GPS is blocked/unavailable (e.g. inside older WebView or indoor GPS timeout)
      const ipLoc = await captureApproximateIpLocation();
      if (ipLoc?.summary) {
        setAddressArea(ipLoc.area || '');
        setAddressThana(ipLoc.thana || '');
        setAddressDistrict(ipLoc.district || '');
        setAddressDivision(ipLoc.division || '');
        setAddress(ipLoc.summary);
        setLocFeedback({
          type: 'ok',
          text: '✓ জেলা ও বিভাগ পাওয়া গেছে — নিচে আপনার এক্সাক্ট এলাকা ও থানা যোগ করে নিন।',
        });
        return;
      }

      setLocFeedback({
        type: 'warn',
        text: 'লোকেশন পাওয়া যায়নি। ফোনের GPS/Location চালু করে আবার চেষ্টা করুন অথবা নিচে হাতে লিখে দিন।',
      });
    } catch {
      setLocFeedback({
        type: 'warn',
        text: 'লোকেশন শনাক্ত করা যায়নি। অনুগ্রহ করে এলাকা, থানা, জেলা ও বিভাগ লিখে দিন।',
      });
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
    if (!hasRegistered && !privacyAccepted) {
      setRegError('অ্যাপ ব্যবহার শুরু করতে অনুগ্রহ করে প্রাইভেসি ও নিরাপত্তা পলিসিতে টিক মার্ক দিন।');
      return;
    }

    setSyncingProfile(true);
    setSyncMessage('');
    const serialAddress =
      formatExactAddressSerial({
        area: addressArea,
        thana: addressThana,
        district: addressDistrict,
        division: addressDivision,
      }) || address;
    const parsedFinal = parseStructuredBangladeshAddress(serialAddress);
    const finalArea = addressArea || parsedFinal.area;
    const finalThana = addressThana || parsedFinal.thana;
    const finalDistrict = addressDistrict || parsedFinal.district;
    const finalDivision = addressDivision || parsedFinal.division;
    try {
      await registerPregnancyProfile('alafiyah_main', {
        motherName: trimmedName,
        mobile,
        address: serialAddress,
        addressArea: finalArea,
        addressThana: finalThana,
        addressDistrict: finalDistrict,
        addressDivision: finalDivision,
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
        addressArea,
        addressThana,
        addressDistrict,
        addressDivision,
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

    const scheduled = buildScheduledMotherNotifications({
      totalDays: metrics.totalDays,
      completedWeeks: metrics.completedWeeks,
      extraDays: metrics.extraDays,
      weekInfo,
      riskConditions,
      vitals,
      kicks,
      toBn,
    });

    return [...adminList, ...scheduled];
  }, [customNotifs, motherTrimesterCode, metrics.totalDays, metrics.completedWeeks, metrics.extraDays, weekInfo, riskConditions, vitals, kicks]);

  const unreadCount = useMemo(
    () => allNotifications.filter((n) => !readNotifIds.includes(n.id)).length,
    [allNotifications, readNotifIds]
  );

  const handleOpenNotification = (notif) => {
    setActiveNotifPopup(notif);
    setShowNotifInbox(false);
    if (notif?.id && !readNotifIds.includes(notif.id)) {
      setReadNotifIds((prev) => [notif.id, ...prev].slice(0, 60));
    }
  };

  const nextCheckupDaysLeft = useMemo(() => {
    const dt = parseLocalYmd(nextCheckupDate);
    if (!dt) return null;
    const now = new Date();
    const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const targetUtc = Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate());
    return Math.round((targetUtc - todayUtc) / 86400000);
  }, [nextCheckupDate]);

  const todayMoodEntry = moodLogs?.[todayYmd] || { tags: [], note: '' };

  const handleToggleMoodTag = (tag) => {
    setMoodLogs((prev) => {
      const cur = prev?.[todayYmd] || { tags: [], note: '' };
      const exists = cur.tags.includes(tag);
      const nextTags = exists ? cur.tags.filter((t) => t !== tag) : [...cur.tags, tag];
      return { ...(prev || {}), [todayYmd]: { ...cur, tags: nextTags } };
    });
  };

  const handleSaveMoodNote = (e) => {
    e.preventDefault();
    if (!moodNoteInput.trim()) return;
    setMoodLogs((prev) => {
      const cur = prev?.[todayYmd] || { tags: [], note: '' };
      return { ...(prev || {}), [todayYmd]: { ...cur, note: moodNoteInput.trim() } };
    });
    setMoodNoteInput('');
  };

  const handleRecoverAccount = async (e) => {
    e.preventDefault();
    setRegError('');
    const uid = getMobileUserId(recoverMobile);
    if (!uid) {
      setRegError('অনুগ্রহ করে সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন (যেমন: ০১XXXXXXXXX)।');
      return;
    }
    if (!privacyAccepted) {
      setRegError('লগিন করতে অনুগ্রহ করে প্রাইভেসি ও নিরাপত্তা পলিসিতে টিক মার্ক দিন।');
      return;
    }

    // 1) Check local device storage first (0 Firestore reads — instant restore including medicines & logs!)
    const localProf = loadUserStateByUid(uid);
    if (localProf && localProf.lmpDate) {
      setMotherName(localProf.motherName || '');
      setMobile(localProf.mobile || normalizePhoneDigits(recoverMobile));
      const pLocal = parseStructuredBangladeshAddress(localProf.address || '');
      setAddress(localProf.address || '');
      setAddressArea(localProf.addressArea || pLocal.area || '');
      setAddressThana(localProf.addressThana || pLocal.thana || '');
      setAddressDistrict(localProf.addressDistrict || pLocal.district || '');
      setAddressDivision(localProf.addressDivision || pLocal.division || '');
      setLmpDate(localProf.lmpDate || '');
      setPregnancyOrder(localProf.pregnancyOrder || '১ম সন্তান');
      setRiskConditions(Array.isArray(localProf.riskConditions) ? localProf.riskConditions : []);
      setKicks(localProf.kicks || 0);
      setKickLogs(localProf.kickLogs || []);
      setVitals(localProf.vitals || []);
      setDailyChecks(localProf.dailyChecks || { folic: false, iron: false, calcium: false, water: false });
      setMedicines(Array.isArray(localProf.medicines) ? localProf.medicines : null);
      setMedLogs(localProf.medLogs || {});
      setBagChecked(localProf.bagChecked || {});
      setContractionLogs(localProf.contractionLogs || []);
      setReportVault(localProf.reportVault || []);
      setReadNotifIds(localProf.readNotifIds || []);
      setFavoriteNames(localProf.favoriteNames || []);
      setNextCheckupDate(localProf.nextCheckupDate || '');
      setNextCheckupNote(localProf.nextCheckupNote || '');
      setMoodLogs(localProf.moodLogs || {});
      setBrowsingWeek(null);
      setHasRegistered(true);
      try {
        localStorage.setItem(ACTIVE_UID_KEY, uid);
      } catch {
        // ignore
      }
      setSyncMessage(`✅ স্বাগতম ${localProf.motherName || 'আম্মু'}! আপনার সব তথ্য ও ওষুধের তালিকা ফিরে এসেছে।`);
      return;
    }

    // 2) Not on this device yet -> 1 single Firestore doc read via unique ID preg_<mobile>
    setRecoverLoading(true);
    try {
      const prof = await recoverPregnancyProfileByMobile(recoverMobile, 'alafiyah_main');
      setMotherName(prof.motherName || '');
      setMobile(prof.mobile || normalizePhoneDigits(recoverMobile));
      const pRemote = parseStructuredBangladeshAddress(prof.address || '');
      setAddress(prof.address || '');
      setAddressArea(prof.addressArea || pRemote.area || '');
      setAddressThana(prof.addressThana || pRemote.thana || '');
      setAddressDistrict(prof.addressDistrict || pRemote.district || '');
      setAddressDivision(prof.addressDivision || pRemote.division || '');
      setLmpDate(prof.lmpDate || '');
      setPregnancyOrder(prof.pregnancyOrder || '১ম সন্তান');
      setRiskConditions(Array.isArray(prof.riskConditions) ? prof.riskConditions : []);
      setMedicines(null);
      setMedLogs({});
      setBrowsingWeek(null);
      setHasRegistered(true);
      setSyncMessage(`✅ স্বাগতম ${prof.motherName || 'আম্মু'}! আপনার আগের প্রোফাইল সফলভাবে ফিরে এসেছে।`);
    } catch (err) {
      setRegError(err?.message || 'এই মোবাইল নম্বরে কোনো আগের প্রোফাইল পাওয়া যায়নি।');
    } finally {
      setRecoverLoading(false);
    }
  };

  const handleLogoutProfile = () => {
    if (!window.confirm('আপনি কি লগআউট করে নতুন প্রোফাইল চালু করতে চান? (আপনার মোবাইল নম্বর দিয়ে পরে আবার ফিরে আসতে পারবেন)')) {
      return;
    }
    try {
      // Only clear the active session pointer — keep per-mobile user data safely saved locally!
      localStorage.removeItem(ACTIVE_UID_KEY);
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setHasRegistered(false);
    setEditingProfile(false);
    setMotherName('');
    setMobile('');
    setAddress('');
    setAddressArea('');
    setAddressThana('');
    setAddressDistrict('');
    setAddressDivision('');
    setLmpDate('');
    setRiskConditions([]);
    setKicks(0);
    setKickLogs([]);
    setVitals([]);
    setDailyChecks({ folic: false, iron: false, calcium: false, water: false });
    setMedicines(null);
    setMedLogs({});
    setBagChecked({});
    setContractionLogs([]);
    setReportVault([]);
    setReadNotifIds([]);
    setFavoriteNames([]);
    setNextCheckupDate('');
    setNextCheckupNote('');
    setMoodLogs({});
    setRecoverMobile('');
    setOnboardingTab('register');
    setSyncMessage('');
    setRegError('');
  };

  const handleToggleFavoriteName = (name) => {
    setFavoriteNames((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [name, ...prev]
    );
  };

  const NAME_LETTER_GROUPS = useMemo(
    () => [
      { id: 'all', label: 'সব অক্ষর', chars: null },
      { id: 'a', label: 'অ / আ', chars: ['অ', 'আ'] },
      { id: 'i', label: 'ই / ঈ', chars: ['ই', 'ঈ'] },
      { id: 'u', label: 'উ / এ / ও', chars: ['উ', 'ঊ', 'এ', 'ঐ', 'ও', 'ঔ'] },
      { id: 'k', label: 'ক / খ / গ', chars: ['ক', 'খ', 'গ', 'ঘ', 'চ', 'ছ'] },
      { id: 'j', label: 'জ / ত', chars: ['জ', 'ঝ', 'ট', 'ঠ', 'ত', 'থ'] },
      { id: 'd', label: 'দ / ন / প / ফ', chars: ['ড', 'ঢ', 'দ', 'ধ', 'ন', 'প', 'ফ'] },
      { id: 'b', label: 'ব / ম', chars: ['ব', 'ভ', 'ম', 'য'] },
      { id: 'r', label: 'র / ল', chars: ['র', 'ল'] },
      { id: 's', label: 'শ / স / হ', chars: ['শ', 'ষ', 'স', 'হ'] },
    ],
    []
  );

  const filteredNames = useMemo(() => {
    const q = nameSearch.trim().toLowerCase();
    const activeGroup = NAME_LETTER_GROUPS.find((g) => g.id === nameLetterGroup);
    return ISLAMIC_BABY_NAMES.filter((n) => {
      if (nameGender === 'fav' && !favoriteNames.includes(n.name)) return false;
      if ((nameGender === 'boy' || nameGender === 'girl') && n.gender !== nameGender) return false;
      if (activeGroup?.chars && !activeGroup.chars.includes(n.name.charAt(0))) return false;
      if (q && !n.name.toLowerCase().includes(q) && !n.meaning.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [nameGender, nameLetterGroup, nameSearch, favoriteNames, NAME_LETTER_GROUPS]);

  const bagDoneCount = HOSPITAL_BAG_ITEMS.filter((it) => bagChecked[it.id]).length;
  const bagPct = Math.round((bagDoneCount / HOSPITAL_BAG_ITEMS.length) * 100);
  const redFlagCount = Object.values(checkedRedFlags).filter(Boolean).length;

  const whatsappMaternal = `https://wa.me/${HOSPITAL_WHATSAPP_SERVICE}?text=${encodeURIComponent(
    `আসসালামু আলাইকুম! আমি আল-আফিয়াহ প্রেগন্যান্সি কেয়ার অ্যাপ থেকে যোগাযোগ করছি (সপ্তাহ ${toBn(metrics.currentWeek)})। গাইনী চেকআপ/ডেলিভারি সম্পর্কে জানতে চাই।`
  )}`;

  const NAV_TABS = [
    { id: 'home', label: 'হোম', Icon: IconHome },
    { id: 'tracker', label: 'ট্র্যাকার', Icon: IconPulse },
    { id: 'checkup', label: 'চেকআপ', Icon: IconCheckup },
    { id: 'islamic', label: 'ইসলামী', Icon: IconCrescent },
    { id: 'emergency', label: 'জরুরি', Icon: IconShield },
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

          <div style={{ padding: '18px 22px 22px', display: 'flex', flexDirection: 'column', gap: 13 }}>
            {/* Switch between New Registration & Passwordless Mobile Recovery */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, background: '#F1F5F9', padding: 4, borderRadius: 12 }}>
              <button
                type="button"
                onClick={() => { setOnboardingTab('register'); setRegError(''); }}
                style={{
                  border: 'none',
                  borderRadius: 9,
                  padding: '8px 8px',
                  fontSize: 12.5,
                  fontWeight: 700,
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                  background: onboardingTab === 'register' ? '#0D7C73' : 'transparent',
                  color: onboardingTab === 'register' ? '#FFFFFF' : '#475569',
                }}
              >
                নতুন রেজিস্ট্রেশন
              </button>
              <button
                type="button"
                onClick={() => { setOnboardingTab('recover'); setRegError(''); }}
                style={{
                  border: 'none',
                  borderRadius: 9,
                  padding: '8px 8px',
                  fontSize: 12.5,
                  fontWeight: 700,
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                  background: onboardingTab === 'recover' ? '#0F2942' : 'transparent',
                  color: onboardingTab === 'recover' ? '#FFFFFF' : '#475569',
                }}
              >
                আগের অ্যাকাউন্ট ফিরিয়ে আনুন
              </button>
            </div>

            {regError && (
              <div style={{ padding: '9px 12px', borderRadius: 10, background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', fontSize: 13, fontWeight: 700 }}>
                ⚠️ {regError}
              </div>
            )}

            {onboardingTab === 'recover' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <p style={{ fontSize: 13, color: '#475569', margin: 0, lineHeight: 1.55 }}>
                  আগে রেজিস্ট্রেশন করা থাকলে শুধু আপনার <strong>১১ সংখ্যার মোবাইল নম্বর</strong> দিন — কোনো পাসওয়ার্ড ছাড়াই আপনার প্রোফাইল ও তারিখ ফিরে আসবে।
                </p>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#334155', marginBottom: 5 }}>
                    মোবাইল নম্বর <span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <input
                    type="tel"
                    value={recoverMobile}
                    onChange={(e) => setRecoverMobile(e.target.value)}
                    placeholder="০১XXXXXXXXX"
                    style={{ width: '100%', padding: '11px 13px', borderRadius: 12, border: '1.5px solid #CBD5E1', fontSize: 15, fontFamily: 'inherit', boxSizing: 'border-box' }}
                  />
                </div>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 10,
                    padding: '11px 12px',
                    borderRadius: 13,
                    background: '#F0FDFA',
                    border: `1.5px solid ${privacyAccepted ? '#0D9488' : '#99F6E4'}`,
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={privacyAccepted}
                    onChange={(e) => {
                      setPrivacyAccepted(e.target.checked);
                      if (e.target.checked) setRegError('');
                    }}
                    style={{ width: 19, height: 19, marginTop: 2, accentColor: '#0D7C73', flexShrink: 0, cursor: 'pointer' }}
                  />
                  <div style={{ fontSize: 12.5, lineHeight: 1.5, color: '#0F2942' }}>
                    <span style={{ fontWeight: 700 }}>
                      আমি{' '}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          setShowPrivacyModal(true);
                        }}
                        style={{
                          border: 'none',
                          background: 'transparent',
                          padding: 0,
                          color: '#0D7C73',
                          fontWeight: 800,
                          textDecoration: 'underline',
                          cursor: 'pointer',
                          fontFamily: 'inherit',
                          fontSize: 'inherit',
                        }}
                      >
                        প্রাইভেসি ও নিরাপত্তা পলিসি
                      </button>{' '}
                      মেনে অ্যাপ ব্যবহারে সম্মতি দিচ্ছি।
                    </span>
                    <div style={{ fontSize: 11.5, color: '#475569', marginTop: 3 }}>
                      🔒 আপনার সব ব্যক্তিগত ও স্বাস্থ্যতথ্য ১০০% নিরাপদ ও গোপন রাখা হয় — কখনোই বাইরের কারো সাথে শেয়ার করা হয় না। আপনার সুস্থতা ও ডেলিভারির প্রস্তুতির জন্য প্রয়োজনে আল-আফিয়াহ হসপিটালের মাতৃসেবা টিম ফ্রি কাউন্সেলিং ও স্বাস্থ্য পরামর্শে যোগাযোগ করতে পারবে।
                    </div>
                  </div>
                </label>
                <button
                  type="button"
                  onClick={handleRecoverAccount}
                  disabled={recoverLoading}
                  style={{
                    width: '100%',
                    padding: '13px 18px',
                    borderRadius: 13,
                    border: 'none',
                    background: 'linear-gradient(135deg, #0F2942 0%, #0D7C73 100%)',
                    color: '#FFFFFF',
                    fontSize: 15,
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  {recoverLoading ? 'খোঁজা হচ্ছে...' : 'আমার প্রোফাইল ফিরিয়ে আনুন →'}
                </button>
              </div>
            ) : (
              <>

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
                <span>পূর্ণ ঠিকানা (এলাকা, থানা, জেলা ও বিভাগ)</span>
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
                onChange={(e) => handleManualAddressInput(e.target.value)}
                placeholder="যেমন: বাকলিয়া, বাকলিয়া থানা, চট্টগ্রাম, চট্টগ্রাম বিভাগ"
                style={{ width: '100%', padding: '10px 13px', borderRadius: 12, border: '1.5px solid #CBD5E1', fontSize: 14.5, fontFamily: 'inherit', boxSizing: 'border-box' }}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7, marginTop: 7 }}>
                <input
                  type="text"
                  value={addressArea}
                  onChange={(e) => updateStructuredAddressPart('area', e.target.value)}
                  placeholder="এক্সাক্ট ঠিকানা / এলাকা"
                  style={{ width: '100%', padding: '8px 10px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13, fontFamily: 'inherit', boxSizing: 'border-box', background: '#F8FAFC' }}
                />
                <input
                  type="text"
                  value={addressThana}
                  onChange={(e) => updateStructuredAddressPart('thana', e.target.value)}
                  placeholder="থানা / উপজেলা"
                  style={{ width: '100%', padding: '8px 10px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13, fontFamily: 'inherit', boxSizing: 'border-box', background: '#F8FAFC' }}
                />
                <input
                  type="text"
                  value={addressDistrict}
                  onChange={(e) => updateStructuredAddressPart('district', e.target.value)}
                  placeholder="জেলা (যেমন: চট্টগ্রাম)"
                  style={{ width: '100%', padding: '8px 10px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13, fontFamily: 'inherit', boxSizing: 'border-box', background: '#F8FAFC' }}
                />
                <select
                  value={addressDivision}
                  onChange={(e) => updateStructuredAddressPart('division', e.target.value)}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13, fontFamily: 'inherit', boxSizing: 'border-box', background: '#F8FAFC', color: addressDivision ? '#0F172A' : '#64748B' }}
                >
                  <option value="">বিভাগ নির্বাচন করুন</option>
                  {BD_DIVISIONS_BN.map((div) => (
                    <option key={div} value={div}>{div}</option>
                  ))}
                </select>
              </div>
              {locFeedback?.text && (
                <div style={{ marginTop: 5, fontSize: 12, fontWeight: 600, color: locFeedback.type === 'ok' ? '#0D7C73' : '#B45309' }}>
                  {locFeedback.text}
                </div>
              )}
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

            <label
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 10,
                padding: '11px 12px',
                borderRadius: 13,
                background: '#F0FDFA',
                border: `1.5px solid ${privacyAccepted ? '#0D9488' : '#99F6E4'}`,
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={privacyAccepted}
                onChange={(e) => {
                  setPrivacyAccepted(e.target.checked);
                  if (e.target.checked) setRegError('');
                }}
                style={{ width: 19, height: 19, marginTop: 2, accentColor: '#0D7C73', flexShrink: 0, cursor: 'pointer' }}
              />
              <div style={{ fontSize: 12.5, lineHeight: 1.5, color: '#0F2942' }}>
                <span style={{ fontWeight: 700 }}>
                  আমি{' '}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      setShowPrivacyModal(true);
                    }}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      padding: 0,
                      color: '#0D7C73',
                      fontWeight: 800,
                      textDecoration: 'underline',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      fontSize: 'inherit',
                    }}
                  >
                    প্রাইভেসি ও নিরাপত্তা পলিসি
                  </button>{' '}
                  মেনে অ্যাপ ব্যবহারে সম্মতি দিচ্ছি।
                </span>
                <div style={{ fontSize: 11.5, color: '#475569', marginTop: 3 }}>
                  🔒 আপনার সব ব্যক্তিগত ও স্বাস্থ্যতথ্য ১০০% নিরাপদ ও গোপন রাখা হয় — কখনোই বাইরের কারো সাথে শেয়ার করা হয় না। আপনার সুস্থতা ও ডেলিভারির প্রস্তুতির জন্য প্রয়োজনে আল-আফিয়াহ হসপিটালের মাতৃসেবা টিম ফ্রি কাউন্সেলিং ও স্বাস্থ্য পরামর্শে যোগাযোগ করতে পারবে।
                </div>
              </div>
            </label>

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
              </>
            )}
          </div>
        </form>

        {showPrivacyModal && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="প্রাইভেসি ও নিরাপত্তা পলিসি"
            onClick={() => setShowPrivacyModal(false)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 9999,
              background: 'rgba(15, 41, 66, 0.58)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 16,
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: 420,
                background: '#FFFFFF',
                borderRadius: 22,
                padding: '22px 20px 18px',
                boxShadow: '0 24px 54px rgba(15, 41, 66, 0.25)',
                maxHeight: '85vh',
                overflowY: 'auto',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                  <span style={{ width: 36, height: 36, borderRadius: 11, background: '#ECFDF8', display: 'grid', placeItems: 'center', fontSize: 18 }}>
                    🛡️
                  </span>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: '#0F2942' }}>প্রাইভেসি ও ডেটা নিরাপত্তা পলিসি</h3>
                    <div style={{ fontSize: 12, color: '#0D7C73', fontWeight: 700 }}>আল-আফিয়াহ হসপিটাল এন্ড ডায়াগনস্টিক সেন্টার লিমিটেড</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPrivacyModal(false)}
                  aria-label="বন্ধ করুন"
                  style={{ border: 'none', background: '#F1F5F9', width: 32, height: 32, borderRadius: 10, display: 'grid', placeItems: 'center', cursor: 'pointer', color: '#334155' }}
                >
                  <X size={17} />
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13.5, lineHeight: 1.55, color: '#334155' }}>
                <div style={{ padding: '10px 12px', borderRadius: 12, background: '#F0FDFA', border: '1px solid #CCFBF1' }}>
                  <strong style={{ color: '#0F2942' }}>১. আপনার তথ্য শতভাগ নিরাপদ ও গোপন:</strong><br />
                  আপনার নাম, মোবাইল নম্বর, গর্ভকালের তারিখ, ওষুধের রিমাইন্ডার, বেবি কিক ও রিপোর্ট সুরক্ষিতভাবে সংরক্ষিত থাকে।
                </div>
                <div style={{ padding: '10px 12px', borderRadius: 12, background: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                  <strong style={{ color: '#0F2942' }}>২. কোনো তৃতীয় পক্ষের সাথে শেয়ার নয়:</strong><br />
                  আমরা কখনোই আপনার ব্যক্তিগত বা স্বাস্থ্যতথ্য কোনো বিজ্ঞাপনদাতা বা বাইরের কারো কাছে বিক্রি বা শেয়ার করি না।
                </div>
                <div style={{ padding: '10px 12px', borderRadius: 12, background: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                  <strong style={{ color: '#0F2942' }}>৩. মাতৃসেবা ও ফ্রি ডেলিভারি কাউন্সেলিং:</strong><br />
                  আপনার দেওয়া তথ্য কেবল সঠিক সপ্তাহ গাইড, ওষুধ রিমাইন্ডার, টিকা সূচি এবং ডেলিভারির আগে বা প্রয়োজনে আল-আফিয়াহ হসপিটালের মাতৃসেবা টিম থেকে ফ্রি স্বাস্থ্য পরামর্শ (কাউন্সেলিং কল) ও জরুরি চিকিৎসাসেবা নিশ্চিত করতেই ব্যবহৃত হয়। আপনি চাইলে যেকোনো সময় কল বন্ধ করার অনুরোধ করতে পারবেন।
                </div>
                <div style={{ padding: '10px 12px', borderRadius: 12, background: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                  <strong style={{ color: '#0F2942' }}>৪. সম্পূর্ণ নিয়ন্ত্রণ আপনার হাতে:</strong><br />
                  আপনি চাইলে যেকোনো সময় আপনার প্রোফাইল তথ্য আপডেট বা মুছে ফেলতে পারবেন। আমাদের লক্ষ্য পর্দা ও সম্মানের সাথে নিরাপদ মাতৃসেবা।
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setPrivacyAccepted(true);
                  setRegError('');
                  setShowPrivacyModal(false);
                }}
                style={{
                  marginTop: 15,
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: 12,
                  border: 'none',
                  background: 'linear-gradient(135deg, #0D7C73 0%, #0D9488 100%)',
                  color: '#FFFFFF',
                  fontSize: 15,
                  fontWeight: 800,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                আমি পড়েছি ও সম্মত আছি ✓
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // 📱 INSTALLED APP MODE — Design 1A: Serene Clinical (Apple Health Ring Pro)
  return (
    <div className="pc-app">
      <style>{`
        .pc-app {
          min-height: 100vh;
          background: #F5F7F9;
          padding: 0 0 98px;
          font-family: 'Hind Siliguri', 'Noto Sans Bengali', sans-serif;
          color: #0F172A;
          overflow-x: hidden;
        }
        /* Serene Sticky Top Bar (Logo on left of Title + Custom Duotone Icons on right) */
        .pc-top-header {
          position: sticky;
          top: 0;
          z-index: 40;
          background: rgba(255, 255, 255, 0.94);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border-bottom: 1px solid #E8EDF2;
          padding: 12px 16px;
        }
        .pc-top-inner {
          max-width: 720px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }
        .pc-icon-btn {
          position: relative;
          width: 38px;
          height: 38px;
          border-radius: 12px;
          border: 1px solid #E6ECF2;
          background: #F4F7FA;
          color: #0F2942;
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
          border: 2px solid #FFFFFF;
        }
        .pc-wrap {
          max-width: 720px;
          margin: 0 auto;
          padding: 15px 15px 0;
        }
        .pc-serene-hero {
          background: linear-gradient(155deg, #FFFFFF 0%, #F2FBF9 100%);
          border: 1px solid #D8EFEA;
          border-radius: 24px;
          padding: 18px 18px 16px;
          box-shadow: 0 10px 28px -20px rgba(13, 124, 115, 0.28);
          margin-bottom: 12px;
        }
        .pc-bento-tri-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
          margin-top: 14px;
        }
        .pc-bento-tri-track {
          height: 8px;
          border-radius: 999px;
          background: #E2F0ED;
          overflow: hidden;
          margin-bottom: 5px;
        }
        .pc-bento-tri-fill {
          height: 100%;
          border-radius: 999px;
          background: linear-gradient(90deg, #0D7C73, #14B8A6);
          transition: width 0.35s ease;
        }
        .pc-bento-tri-lbl {
          font-size: 11.5px;
          font-weight: 700;
          color: #64748B;
          text-align: center;
        }
        .pc-bento-tri-lbl.active {
          color: #0D7C73;
          font-weight: 800;
        }
        .pc-bento-2col {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 11px;
          margin-bottom: 14px;
        }
        .pc-bento-tile {
          background: #FFFFFF;
          border: 1px solid #E2EBF0;
          border-radius: 22px;
          padding: 15px 14px;
          box-shadow: 0 8px 22px -18px rgba(15, 41, 66, 0.16);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        .pc-bento-tile.mint {
          background: linear-gradient(155deg, #FFFFFF 0%, #EFFBF8 100%);
          border-color: #CFECE6;
        }
        .pc-bento-tile.rose {
          background: linear-gradient(155deg, #FFFFFF 0%, #FFF5F8 100%);
          border-color: #F8DCE7;
        }
        .pc-bkash-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 14px 8px;
        }
        .pc-bkash-item {
          border: none;
          background: transparent;
          padding: 6px 2px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 7px;
          cursor: pointer;
          font-family: inherit;
          transition: transform 0.16s ease;
        }
        .pc-bkash-item:active {
          transform: scale(0.95);
        }
        .pc-bkash-ico {
          width: 54px;
          height: 54px;
          border-radius: 18px;
          display: grid;
          place-items: center;
          font-size: 25px;
          box-shadow: 0 6px 14px -10px rgba(15, 41, 66, 0.25);
        }
        .pc-bkash-lbl {
          font-size: 13.5px;
          font-weight: 800;
          color: #0F2942;
          line-height: 1.28;
          text-align: center;
        }
        .pc-subbar {
          display: flex;
          gap: 8px;
          overflow-x: auto;
          padding: 6px;
          margin-bottom: 14px;
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          border-radius: 16px;
          scrollbar-width: none;
          -webkit-overflow-scrolling: touch;
        }
        .pc-subbar::-webkit-scrollbar {
          display: none;
        }
        .pc-sub-btn {
          flex: 1 0 auto;
          border: none;
          background: transparent;
          color: #475569;
          padding: 10px 14px;
          border-radius: 12px;
          font-family: inherit;
          font-size: 14px;
          font-weight: 800;
          cursor: pointer;
          white-space: nowrap;
          transition: all 0.18s ease;
        }
        .pc-sub-btn.active {
          background: #0D7C73;
          color: #FFFFFF;
          box-shadow: 0 6px 14px -8px rgba(13, 124, 115, 0.55);
        }
        .pc-back-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 14px;
        }
        .pc-back-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 9px 14px;
          border-radius: 12px;
          border: 1px solid #CBD5E1;
          background: #FFFFFF;
          color: #0F2942;
          font-family: inherit;
          font-size: 14px;
          font-weight: 800;
          cursor: pointer;
        }
        .pc-fruit-pedestal {
          width: 48px;
          height: 48px;
          border-radius: 16px;
          background: #FFFFFF;
          border: 1.5px solid #D8EFEA;
          box-shadow: 0 6px 14px -8px rgba(13, 124, 115, 0.32);
          display: grid;
          place-items: center;
          font-size: 26px;
          line-height: 1;
          margin-bottom: 8px;
        }
        .pc-desktop-tabs {
          display: flex;
          gap: 6px;
          padding: 5px;
          border-radius: 16px;
          background: #FFFFFF;
          border: 1px solid #E8EDF2;
          margin-bottom: 14px;
          flex-wrap: wrap;
        }
        .pc-tab-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 14px;
          border-radius: 12px;
          border: none;
          background: transparent;
          color: #64748B;
          font-family: inherit;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.18s ease;
        }
        .pc-tab-btn.active {
          background: #ECFDF8;
          color: #0D7C73;
        }
        .pc-card {
          background: #FFFFFF;
          border: 1px solid #E8EDF2;
          border-radius: 22px;
          padding: 16px;
          box-shadow: 0 8px 22px -18px rgba(15, 41, 66, 0.14);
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
          box-shadow: 0 10px 22px -10px rgba(184, 37, 110, 0.45);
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
        /* Serene Apple-Health Active-Pill Bottom Navigation Bar */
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
            bottom: 0;
            left: 0;
            right: 0;
            z-index: 95;
            display: grid;
            grid-template-columns: repeat(5, 1fr);
            background: rgba(255, 255, 255, 0.96);
            backdrop-filter: blur(18px);
            -webkit-backdrop-filter: blur(18px);
            border-top: 1px solid #E8EDF2;
            padding: 7px 4px calc(9px + env(safe-area-inset-bottom));
            box-shadow: 0 -8px 24px -14px rgba(15, 41, 66, 0.14);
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
            font-size: 12px;
            font-weight: 700;
            cursor: pointer;
            padding: 3px 2px;
          }
          .pc-m-btn.active {
            color: #0D7C73;
          }
          .pc-m-ico-wrap {
            padding: 4px 12px;
            border-radius: 999px;
            display: grid;
            place-items: center;
            transition: background 0.18s ease;
          }
          .pc-m-btn.active .pc-m-ico-wrap {
            background: #ECFDF8;
          }
        }
      `}</style>

      {/* SERENE TOP HEADER (Brand Icon on Left of Title + Custom Duotone Actions) */}
      <header className="pc-top-header">
        <div className="pc-top-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img
              src="/pregnancy-care-logo.png"
              alt="প্রেগন্যান্সি কেয়ার"
              style={{ width: 38, height: 38, borderRadius: 11, boxShadow: '0 4px 12px -4px rgba(15,41,66,0.32)' }}
            />
            <div>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#0F2942', lineHeight: 1.15 }}>
                প্রেগন্যান্সি কেয়ার
              </div>
              <div style={{ fontSize: 13, color: '#0D7C73', fontWeight: 600 }}>
                আসসালামু আলাইকুম{motherName ? `, ${motherName}` : ''}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className="pc-icon-btn"
              onClick={() => setShowNotifInbox(true)}
              aria-label="নোটিফিকেশন ও আম্মুর বার্তা"
            >
              <IconBellDuotone size={19} />
              {unreadCount > 0 && <span className="pc-notif-dot">{toBn(unreadCount)}</span>}
            </button>
            <button
              type="button"
              className="pc-icon-btn"
              onClick={() => setEditingProfile((v) => !v)}
              aria-label="তারিখ ও প্রোফাইল সেটআপ"
            >
              <IconTune size={19} />
            </button>
          </div>
        </div>
      </header>

      <div className="pc-wrap">
        {!isOnline && (
          <div
            role="status"
            style={{
              marginBottom: 12,
              padding: '9px 13px',
              borderRadius: 12,
              background: '#FFFBEB',
              border: '1px solid #FDE68A',
              color: '#92400E',
              fontSize: 12.5,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              lineHeight: 1.45,
            }}
          >
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#D97706', flexShrink: 0 }} />
            <span>অফলাইন মোড চালু — সপ্তাহের হিসাব, ওষুধ, খাবার গাইড, কিক কাউন্টার ও সেভ করা তথ্য ইন্টারনেট ছাড়াই চলছে।</span>
          </div>
        )}
        {/* Desktop Tabs */}
        <div className="pc-desktop-tabs" role="tablist">
          {NAV_TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              className={`pc-tab-btn ${activeTab === id ? 'active' : ''}`}
              onClick={() => openFocusedView(id, id === 'home' ? 'overview' : null)}
            >
              <Icon size={17} /> {label}
            </button>
          ))}
        </div>

        {/* VERSION 1B: iOS 18 BENTO SERENE — Shown cleanly on Home Overview only (so sub-views stay focused & uncluttered!) */}
        {activeTab === 'home' && homeSub === 'overview' && (
          <>
        <div className="pc-serene-hero">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
            <div style={{ minWidth: 0 }}>
              <span style={{ display: 'inline-block', padding: '3px 11px', borderRadius: 999, background: '#ECFDF8', color: '#0D7C73', fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
                {metrics.trimester}
              </span>
              <h1 style={{ fontSize: 'clamp(27px, 7vw, 34px)', fontWeight: 800, color: '#0F2942', lineHeight: 1.15, margin: '0 0 5px' }}>
                {toBn(metrics.completedWeeks)} সপ্তাহ {toBn(metrics.extraDays)} দিন
              </h1>
              <div style={{ fontSize: 14.5, color: '#64748B', lineHeight: 1.45 }}>
                সম্ভাব্য ডেলিভারি: <strong style={{ color: '#0F2942' }}>{formatDateBn(metrics.edd)}</strong>
              </div>
            </div>
            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <div style={{ fontSize: 24, fontWeight: 900, color: '#0D7C73', lineHeight: 1.05 }}>
                {toBn(metrics.progressPct)}%
              </div>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: '#64748B', marginTop: 2 }}>
                বাকি {toBn(metrics.daysRemaining)} দিন
              </div>
            </div>
          </div>

          {/* 3-Step Trimester Progress Bar */}
          <div className="pc-bento-tri-grid" aria-label="৩-ধাপের ত্রৈমাসিক অগ্রগতি">
            <div>
              <div className="pc-bento-tri-track">
                <div className="pc-bento-tri-fill" style={{ width: `${t1Pct}%` }} />
              </div>
              <div className={`pc-bento-tri-lbl ${metrics.completedWeeks <= 13 ? 'active' : ''}`}>১ম ত্রৈমাসিক</div>
            </div>
            <div>
              <div className="pc-bento-tri-track">
                <div className="pc-bento-tri-fill" style={{ width: `${t2Pct}%` }} />
              </div>
              <div className={`pc-bento-tri-lbl ${metrics.completedWeeks > 13 && metrics.completedWeeks <= 27 ? 'active' : ''}`}>২য় ত্রৈমাসিক</div>
            </div>
            <div>
              <div className="pc-bento-tri-track">
                <div className="pc-bento-tri-fill" style={{ width: `${t3Pct}%` }} />
              </div>
              <div className={`pc-bento-tri-lbl ${metrics.completedWeeks > 27 ? 'active' : ''}`}>৩য় ত্রৈমাসিক</div>
            </div>
          </div>
        </div>

        {/* 2-Column Smart Bento Cards (Baby Size + Ideal Length & Weight) */}
        <div className="pc-bento-2col">
          <div className="pc-bento-tile mint">
            <div className="pc-fruit-pedestal" role="img" aria-label={weekInfo.size}>
              {weekInfo.emoji}
            </div>
            <div>
              <div style={{ fontSize: 12.5, color: '#64748B', fontWeight: 600 }}>শিশুর বর্তমান আকার</div>
              <div style={{ fontSize: 17, fontWeight: 800, color: '#0F2942', marginTop: 2, lineHeight: 1.25 }}>
                {weekInfo.size}-এর সমান
              </div>
            </div>
          </div>

          <div className="pc-bento-tile rose">
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 13.5, color: '#64748B', fontWeight: 600 }}>আদর্শ দৈর্ঘ্য</div>
              <div style={{ fontSize: 21, fontWeight: 800, color: '#0D7C73', lineHeight: 1.2, marginTop: 2 }}>
                {weekInfo.length}
              </div>
            </div>
            <div style={{ paddingTop: 9, borderTop: '1px solid #F6DCE7' }}>
              <div style={{ fontSize: 13.5, color: '#64748B', fontWeight: 600 }}>আদর্শ ওজন</div>
              <div style={{ fontSize: 21, fontWeight: 800, color: '#0F2942', lineHeight: 1.2, marginTop: 2 }}>
                {weekInfo.weight}
              </div>
            </div>
          </div>
        </div>
          </>
        )}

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
                    <span>পূর্ণ ঠিকানা (এলাকা, থানা, জেলা ও বিভাগ)</span>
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
                    onChange={(e) => handleManualAddressInput(e.target.value)}
                    placeholder="যেমন: বাকলিয়া, বাকলিয়া থানা, চট্টগ্রাম, চট্টগ্রাম বিভাগ"
                  />
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7, marginTop: 7 }}>
                    <input
                      type="text"
                      className="pc-input"
                      style={{ padding: '8px 10px', fontSize: 13, background: '#F8FAFC' }}
                      value={addressArea}
                      onChange={(e) => updateStructuredAddressPart('area', e.target.value)}
                      placeholder="এক্সাক্ট ঠিকানা / এলাকা"
                    />
                    <input
                      type="text"
                      className="pc-input"
                      style={{ padding: '8px 10px', fontSize: 13, background: '#F8FAFC' }}
                      value={addressThana}
                      onChange={(e) => updateStructuredAddressPart('thana', e.target.value)}
                      placeholder="থানা / উপজেলা"
                    />
                    <input
                      type="text"
                      className="pc-input"
                      style={{ padding: '8px 10px', fontSize: 13, background: '#F8FAFC' }}
                      value={addressDistrict}
                      onChange={(e) => updateStructuredAddressPart('district', e.target.value)}
                      placeholder="জেলা (যেমন: চট্টগ্রাম)"
                    />
                    <select
                      className="pc-input"
                      style={{ padding: '8px 10px', fontSize: 13, background: '#F8FAFC', color: addressDivision ? '#0F172A' : '#64748B' }}
                      value={addressDivision}
                      onChange={(e) => updateStructuredAddressPart('division', e.target.value)}
                    >
                      <option value="">বিভাগ নির্বাচন করুন</option>
                      {BD_DIVISIONS_BN.map((div) => (
                        <option key={div} value={div}>{div}</option>
                      ))}
                    </select>
                  </div>
                  {locFeedback?.text && (
                    <div style={{ marginTop: 5, fontSize: 12, fontWeight: 600, color: locFeedback.type === 'ok' ? '#0D7C73' : '#B45309' }}>
                      {locFeedback.text}
                    </div>
                  )}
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

              <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 12, color: '#64748B' }}>
                  অন্য প্রোফাইল চালু করতে চান?
                </span>
                <button
                  type="button"
                  onClick={handleLogoutProfile}
                  style={{ border: '1px solid #FECACA', background: '#FEF2F2', color: '#DC2626', padding: '6px 12px', borderRadius: 10, fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
                >
                  লগআউট / নতুন প্রোফাইল
                </button>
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
              {homeSub === 'overview' && (
                <>
                  {/* bKash-Style Quick-Access Bento Service Grid (1 Tap -> Focused Section) */}
                  <div className="pc-card" style={{ padding: '18px 14px 16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, padding: '0 4px' }}>
                      <strong style={{ fontSize: 17, color: '#0F2942' }}>সব সেবা এক ট্যাপে</strong>
                      <span style={{ fontSize: 13, fontWeight: 700, color: '#0D7C73' }}>অফলাইনেও চলে</span>
                    </div>
                    <div className="pc-bkash-grid">
                      {[
                        { ico: '💊', label: 'ওষুধ', bg: '#ECFDF5', tab: 'home', sub: 'medicine' },
                        { ico: '🌱', label: 'সপ্তাহ গাইড', bg: '#F0FDFA', tab: 'home', sub: 'week' },
                        { ico: '🥗', label: 'কী খাবেন?', bg: '#ECFDF5', tab: 'checkup', sub: 'food' },
                        { ico: '🌙', label: 'শিশুর নাম', bg: '#FDF2F8', tab: 'islamic', sub: 'names' },
                        { ico: '💓', label: 'বেবি কিক', bg: '#FFF1F2', tab: 'tracker', sub: 'kick' },
                        { ico: '🩺', label: 'চেকআপ', bg: '#EFF6FF', tab: 'checkup', sub: 'schedule' },
                        { ico: '🤲', label: 'মাসনুন দুআ', bg: '#F0FDFA', tab: 'islamic', sub: 'duas' },
                        { ico: '🛡️', label: '২৪/৭ জরুরি', bg: '#FEF2F2', tab: 'emergency', sub: null },
                      ].map((svc) => (
                        <button
                          key={svc.label}
                          type="button"
                          className="pc-bkash-item"
                          onClick={() => openFocusedView(svc.tab, svc.sub)}
                        >
                          <div className="pc-bkash-ico" style={{ background: svc.bg }}>
                            {svc.ico}
                          </div>
                          <span className="pc-bkash-lbl">{svc.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Next Doctor Checkup Reminder Card (Quiet, Clean & Large Font) */}
                  <div className="pc-card" style={{ padding: '16px 18px', background: nextCheckupDaysLeft !== null && nextCheckupDaysLeft >= 0 && nextCheckupDaysLeft <= 2 ? '#FFFBEB' : '#FFFFFF', borderColor: nextCheckupDaysLeft !== null && nextCheckupDaysLeft >= 0 && nextCheckupDaysLeft <= 2 ? '#FDE68A' : '#E8EDF2' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                        <div style={{ width: 42, height: 42, borderRadius: 12, background: '#ECFDF8', color: '#0D7C73', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                          <IconCheckup size={21} />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 16, fontWeight: 800, color: '#0F2942', lineHeight: 1.3 }}>
                            {nextCheckupDate && nextCheckupDaysLeft !== null && nextCheckupDaysLeft >= 0
                              ? nextCheckupDaysLeft === 0
                                ? 'আজ আপনার ডাক্তার চেকআপ — রিপোর্ট সাথে নিন!'
                                : nextCheckupDaysLeft === 1
                                ? 'আগামীকাল আপনার ডাক্তার চেকআপ!'
                                : `পরবর্তী চেকআপ: ${formatDateBn(parseLocalYmd(nextCheckupDate))}`
                              : 'পরবর্তী ডাক্তার চেকআপ তারিখ সেট করুন'}
                          </div>
                          <div style={{ fontSize: 14, color: '#64748B', marginTop: 2 }}>
                            {nextCheckupDate && nextCheckupDaysLeft !== null && nextCheckupDaysLeft >= 0
                              ? `${nextCheckupDaysLeft > 1 ? `বাকি ${toBn(nextCheckupDaysLeft)} দিন` : 'সময়মতো উপস্থিত হোন'}${nextCheckupNote ? ` · ${nextCheckupNote}` : ''}`
                              : 'ফলো-আপ তারিখ দিয়ে রাখলে সময়মতো মনে করিয়ে দেবো'}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEditingNextCheckup((v) => !v)}
                        style={{ border: '1px solid #CBD5E1', background: '#FFFFFF', color: '#0F2942', padding: '8px 13px', borderRadius: 10, fontSize: 13.5, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', flexShrink: 0 }}
                      >
                        {editingNextCheckup ? 'বন্ধ' : nextCheckupDate ? 'বদলান' : 'সেট করুন'}
                      </button>
                    </div>

                    {editingNextCheckup && (
                      <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #F1F5F9', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                        <input
                          type="date"
                          className="pc-input"
                          min={todayYmd}
                          value={nextCheckupDate}
                          onChange={(e) => setNextCheckupDate(e.target.value)}
                        />
                        <input
                          type="text"
                          className="pc-input"
                          value={nextCheckupNote}
                          onChange={(e) => setNextCheckupNote(e.target.value)}
                          placeholder="ডাক্তারের নাম / নোট (ঐচ্ছিক)"
                        />
                      </div>
                    )}
                  </div>

                  {/* 1-Tap Bangladesh EPI Newborn Vaccination Tracker Card */}
                  <button
                    type="button"
                    onClick={() => openFocusedView('checkup', 'vaccine')}
                    className="pc-card"
                    style={{
                      width: '100%',
                      padding: '15px 18px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 12,
                      textAlign: 'left',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      background: 'linear-gradient(135deg, #F0FDFA 0%, #FFFFFF 100%)',
                      borderColor: '#CCFBF1',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                      <div style={{ width: 42, height: 42, borderRadius: 12, background: '#CCFBF1', color: '#0F766E', display: 'grid', placeItems: 'center', fontSize: 21, flexShrink: 0 }}>
                        💉
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 16, fontWeight: 800, color: '#0F2942', lineHeight: 1.3 }}>
                          নবজাতকের টিকা ক্যালেন্ডার (EPI)
                        </div>
                        <div style={{ fontSize: 13.5, color: '#64748B', marginTop: 2 }}>
                          জন্ম থেকে ১৫ মাস · বাংলাদেশ জাতীয় টিকাদান সূচি ({toBn(Object.keys(epiDone || {}).length)}/৬ সম্পন্ন)
                        </div>
                      </div>
                    </div>
                    <ChevronRight size={20} color="#0D7C73" style={{ flexShrink: 0 }} />
                  </button>
                </>
              )}

              {/* Focused View: Smart Medicine Reminder */}
              {homeSub === 'medicine' && (
                <>
                  <div className="pc-back-bar">
                    <button type="button" className="pc-back-btn" onClick={() => setHomeSub('overview')}>
                      <ChevronLeft size={17} /> হোমে ফিরুন
                    </button>
                    <span style={{ fontSize: 14, fontWeight: 800, color: '#0D7C73' }}>💊 ওষুধের রিমাইন্ডার</span>
                  </div>
                  <MedicineReminderCard
                    userId={getMobileUserId(mobile) || 'default'}
                    medicines={medicines}
                    setMedicines={setMedicines}
                    medLogs={medLogs}
                    setMedLogs={setMedLogs}
                    waterDone={Boolean(dailyChecks.water)}
                    onToggleWater={() => setDailyChecks((p) => ({ ...p, water: !p.water }))}
                  />
                </>
              )}

              {/* Focused View: Week-by-Week Explorer */}
              {homeSub === 'week' && (
                <>
                  <div className="pc-back-bar">
                    <button type="button" className="pc-back-btn" onClick={() => setHomeSub('overview')}>
                      <ChevronLeft size={17} /> হোমে ফিরুন
                    </button>
                    <span style={{ fontSize: 14, fontWeight: 800, color: '#0D7C73' }}>🌱 সপ্তাহভিত্তিক গাইড</span>
                  </div>
                  {/* Week-by-Week Explorer Card */}
                  <div className="pc-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 34, height: 34, borderRadius: 10, background: '#ECFDF8', color: '#0D7C73', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                      <IconSprout size={18} />
                    </div>
                    <div>
                      <span style={{ fontSize: 11.5, fontWeight: 700, color: '#0D7C73' }}>সপ্তাহভিত্তিক শিশুর বৃদ্ধি ও আম্মুর যত্ন</span>
                      <h2 style={{ fontSize: 18, color: '#0F2942', margin: '1px 0 0' }}>
                        সপ্তাহ {toBn(weekInfo.week)}: {weekInfo.size}-এর সমান {weekInfo.emoji}
                      </h2>
                    </div>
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
                    <div style={{ fontSize: 12, color: '#0D7C73', fontWeight: 700 }}>আদর্শ দৈর্ঘ্য</div>
                    <div style={{ fontSize: 17, fontWeight: 800, color: '#0F2942' }}>{weekInfo.length}</div>
                  </div>
                  <div style={{ background: '#EFF6FF', borderRadius: 14, padding: '12px 14px', border: '1px solid #DBEAFE' }}>
                    <div style={{ fontSize: 12, color: '#12366A', fontWeight: 700 }}>আদর্শ ওজন</div>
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
            </>
          )}

          {/* ================= TAB 2: TRACKERS (Focused Sub-Tabs) ================= */}
          {activeTab === 'tracker' && (
            <>
              <div className="pc-subbar" role="tablist" aria-label="ট্র্যাকার বিভাগ">
                {[
                  { id: 'kick', label: '💓 বেবি কিক' },
                  { id: 'timer', label: '⏱️ প্রসব টাইমার' },
                  { id: 'vitals', label: '📊 ওজন ও BP' },
                  { id: 'mood', label: '😊 মুড নোট' },
                ].map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    className={`pc-sub-btn ${trackerSub === sub.id ? 'active' : ''}`}
                    onClick={() => setTrackerSub(sub.id)}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>

              {/* Baby Kick Counter */}
              {trackerSub === 'kick' && (
              <div className="pc-card" style={{ textAlign: 'center' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 4, color: '#9D174D' }}>
                  <IconPulse size={20} />
                  <h2 style={{ fontSize: 18.5, color: '#9D174D', margin: 0 }}>বেবি কিক কাউন্টার</h2>
                </div>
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
                    মাশাআল্লাহ! ১০টি নড়াচড়া পূর্ণ হয়েছে ✓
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
              )}

              {/* Weight & BP Tracker */}
              {trackerSub === 'vitals' && (
                <div className="pc-card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, color: '#12366A' }}>
                    <IconVitals size={20} />
                    <h2 style={{ fontSize: 18, color: '#12366A', margin: 0 }}>ওজন ও ব্লাড প্রেশার লগ</h2>
                  </div>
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
              )}

              {/* Daily Mood & Symptom Diary */}
              {trackerSub === 'mood' && (
                <div className="pc-card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, color: '#0D7C73' }}>
                    <IconMood size={20} />
                    <h2 style={{ fontSize: 17.5, color: '#0F2942', margin: 0 }}>আজকের লক্ষণ ও মুড নোট</h2>
                  </div>
                  <p style={{ fontSize: 12.5, color: '#64748B', margin: '0 0 10px' }}>
                    আজ কেমন লাগছে ট্যাপ করে নোট রাখুন — চেকআপের দিন ডাক্তারকে দেখাতে কাজে লাগবে।
                  </p>
                  <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', marginBottom: 10 }}>
                    {['ভালো আছি', 'ক্লান্ত লাগছে', 'বমিভাব', 'কোমর ব্যথা', 'পা ফোলা', 'ঘুম কম', 'গ্যাস্ট্রিক'].map((tag) => {
                      const active = todayMoodEntry.tags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => handleToggleMoodTag(tag)}
                          style={{
                            padding: '6px 11px',
                            borderRadius: 999,
                            border: `1.5px solid ${active ? '#0D7C73' : '#E2E8F0'}`,
                            background: active ? '#ECFDF8' : '#FFFFFF',
                            color: active ? '#0D7C73' : '#475569',
                            fontWeight: 700,
                            fontSize: 12.5,
                            cursor: 'pointer',
                            fontFamily: 'inherit',
                          }}
                        >
                          {active ? '✓ ' : ''}{tag}
                        </button>
                      );
                    })}
                  </div>
                  <form onSubmit={handleSaveMoodNote} style={{ display: 'flex', gap: 7 }}>
                    <input
                      type="text"
                      className="pc-input"
                      value={moodNoteInput}
                      onChange={(e) => setMoodNoteInput(e.target.value)}
                      placeholder="ছোট্ট নোট লিখুন (ঐচ্ছিক)..."
                    />
                    <button type="submit" className="pc-btn-teal" style={{ padding: '0 14px', whiteSpace: 'nowrap' }}>
                      সেভ
                    </button>
                  </form>
                  {todayMoodEntry.note && (
                    <div style={{ marginTop: 8, padding: '8px 11px', borderRadius: 10, background: '#F8FAFC', border: '1px solid #E2E8F0', fontSize: 12.5, color: '#334155' }}>
                      <strong>আজকের নোট:</strong> {todayMoodEntry.note}
                    </div>
                  )}
                </div>
              )}

              {/* Contraction (Labor Pain) Timer */}
              {trackerSub === 'timer' && (
                <div className="pc-card">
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
              )}
            </>
          )}

          {/* ================= TAB 3: CHECKUPS & FOOD GUIDE (Focused Sub-Tabs) ================= */}
          {activeTab === 'checkup' && (
            <>
              <div className="pc-subbar" role="tablist" aria-label="চেকআপ ও খাবার বিভাগ">
                {[
                  { id: 'food', label: '🥗 খাবার গাইড' },
                  { id: 'schedule', label: '🩺 চেকআপ' },
                  { id: 'vaccine', label: '💉 টিকা (EPI)' },
                  { id: 'vault', label: '📄 রিপোর্ট' },
                  { id: 'bag', label: '🎒 ব্যাগ' },
                ].map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    className={`pc-sub-btn ${checkupSub === sub.id ? 'active' : ''}`}
                    onClick={() => setCheckupSub(sub.id)}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>

              {checkupSub === 'schedule' && (
              <div className="pc-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 14 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                    <div style={{ width: 34, height: 34, borderRadius: 10, background: '#ECFDF8', color: '#0D7C73', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                      <IconCheckup size={19} />
                    </div>
                    <div>
                      <h2 style={{ fontSize: 19, color: '#0F2942', margin: 0 }}>ত্রৈমাসিক চেকআপ ও টেস্ট শিডিউল</h2>
                      <p style={{ fontSize: 13, color: '#64748B', margin: '2px 0 0' }}>
                        সব পরীক্ষা আল-আফিয়াহ-তে একই লিঙ্গের স্টাফ দ্বারা পর্দার সাথে করা হয়।
                      </p>
                    </div>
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
              )}

              {/* Prescription & Ultrasound Report Vault (Saved privately on device) */}
              {checkupSub === 'vault' && (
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
              )}

              {/* What to Eat / Avoid Instant Search Guide + Daily Bangladeshi Diet Chart */}
              {checkupSub === 'food' && (
              <>
              <div id="pc-food-guide">
                <FoodSafetyGuideCard />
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
              </>
              )}

              {checkupSub === 'vaccine' && (
                <BabyVaccineTrackerCard
                  eddIso={metrics.eddIso}
                  babyBirthDate={babyBirthDate}
                  setBabyBirthDate={setBabyBirthDate}
                  babyName={babyName}
                  setBabyName={setBabyName}
                  epiDone={epiDone}
                  setEpiDone={setEpiDone}
                />
              )}

              {/* Delivery Hospital Bag Checklist */}
              {checkupSub === 'bag' && (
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
              )}
            </>
          )}

          {/* ================= TAB 4: ISLAMIC CARE & BABY NAMES (Focused Sub-Tabs) ================= */}
          {activeTab === 'islamic' && (
            <>
              <div className="pc-subbar" role="tablist" aria-label="ইসলামী বিভাগ">
                {[
                  { id: 'names', label: '🌙 ১,৫৬০+ শিশুর নাম' },
                  { id: 'duas', label: '🤲 মাসনুন দুআ' },
                ].map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    className={`pc-sub-btn ${islamicSub === sub.id ? 'active' : ''}`}
                    onClick={() => setIslamicSub(sub.id)}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>

              {islamicSub === 'duas' && (
              <div className="pc-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 14, color: '#0D7C73' }}>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: '#ECFDF8', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                    <IconCrescent size={19} />
                  </div>
                  <h2 style={{ fontSize: 19, color: '#0D7C73', margin: 0 }}>গর্ভকালীন ও প্রসবের মাসনুন দুআসমূহ</h2>
                </div>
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
              )}

              {islamicSub === 'names' && (
              <div id="pc-baby-names" className="pc-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
                  <div>
                    <h2 style={{ fontSize: 18.5, color: '#9D174D', margin: 0 }}>অর্থসহ সুন্দর ইসলামিক শিশুর নাম</h2>
                    <div style={{ fontSize: 12.5, color: '#64748B', marginTop: 2 }}>
                      মোট {toBn(ISLAMIC_BABY_NAMES.length)}টি অর্থবহ নাম · দেখানো হচ্ছে {toBn(Math.min(visibleNameCount, filteredNames.length))}/{toBn(filteredNames.length)}টি
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {[
                      { id: 'all', label: 'সব' },
                      { id: 'boy', label: 'ছেলে' },
                      { id: 'girl', label: 'মেয়ে' },
                      { id: 'fav', label: `পছন্দ (${toBn(favoriteNames.length)})` },
                    ].map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => {
                          setNameGender(g.id);
                          setVisibleNameCount(30);
                        }}
                        style={{
                          padding: '6px 12px',
                          borderRadius: 999,
                          border: '1px solid #E2E8F0',
                          background: nameGender === g.id ? '#B8256E' : '#FFFFFF',
                          color: nameGender === g.id ? '#FFFFFF' : '#475569',
                          fontWeight: 700,
                          fontSize: 12,
                          cursor: 'pointer',
                          fontFamily: 'inherit',
                        }}
                      >
                        {g.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* First-letter quick filter chips */}
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                  {NAME_LETTER_GROUPS.map((grp) => {
                    const active = nameLetterGroup === grp.id;
                    return (
                      <button
                        key={grp.id}
                        type="button"
                        onClick={() => {
                          setNameLetterGroup(grp.id);
                          setVisibleNameCount(30);
                        }}
                        style={{
                          padding: '4px 10px',
                          borderRadius: 999,
                          border: active ? '1px solid #0D7C73' : '1px solid #E2E8F0',
                          background: active ? '#ECFDF8' : '#F8FAFC',
                          color: active ? '#0D7C73' : '#475569',
                          fontWeight: 700,
                          fontSize: 11.5,
                          cursor: 'pointer',
                          fontFamily: 'inherit',
                        }}
                      >
                        {grp.label}
                      </button>
                    );
                  })}
                </div>

                <div style={{ position: 'relative', marginBottom: 14 }}>
                  <Search size={16} color="#94A3B8" style={{ position: 'absolute', left: 12, top: 13 }} />
                  <input
                    type="text"
                    className="pc-input"
                    style={{ paddingLeft: 36, paddingRight: nameSearch ? 36 : 12 }}
                    value={nameSearch}
                    onChange={(e) => {
                      setNameSearch(e.target.value);
                      setVisibleNameCount(30);
                    }}
                    placeholder="নাম বা অর্থ লিখে খুঁজুন (যেমন: জান্নাত, আলো, আয়েশা, আবদুল্লাহ)..."
                  />
                  {nameSearch && (
                    <button
                      type="button"
                      onClick={() => {
                        setNameSearch('');
                        setVisibleNameCount(30);
                      }}
                      aria-label="সার্চ মুছুন"
                      style={{
                        position: 'absolute',
                        right: 8,
                        top: 9,
                        border: 'none',
                        background: '#E2E8F0',
                        color: '#334155',
                        width: 24,
                        height: 24,
                        borderRadius: '50%',
                        display: 'grid',
                        placeItems: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>

                {filteredNames.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '20px 12px', borderRadius: 14, background: '#F8FAFC', border: '1px dashed #CBD5E1', fontSize: 13.5, color: '#64748B' }}>
                    {nameGender === 'fav'
                      ? 'এখনো কোনো নাম পছন্দের তালিকায় যোগ করা হয়নি — যেকোনো নামের পাশে ❤️ চাপুন।'
                      : 'কোনো নাম পাওয়া যায়নি। অন্য অক্ষর বা শব্দ দিয়ে চেষ্টা করুন।'}
                  </div>
                ) : (
                  <>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 10 }}>
                      {filteredNames.slice(0, visibleNameCount).map((item) => {
                        const isFav = favoriteNames.includes(item.name);
                        return (
                          <div key={item.name} style={{ padding: '12px 14px', borderRadius: 14, background: item.gender === 'girl' ? '#FFF5F8' : '#EFF6FF', border: `1px solid ${item.gender === 'girl' ? '#FCE7F3' : '#DBEAFE'}`, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                            <div>
                              <div style={{ fontSize: 15.5, fontWeight: 800, color: '#0F2942' }}>{item.name}</div>
                              <div style={{ fontSize: 12.5, color: '#475569', marginTop: 2 }}>{item.meaning}</div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleToggleFavoriteName(item.name)}
                              aria-label="পছন্দের তালিকায় রাখুন"
                              style={{ border: 'none', background: '#FFFFFF', width: 30, height: 30, borderRadius: 9, cursor: 'pointer', display: 'grid', placeItems: 'center', flexShrink: 0, color: isFav ? '#B8256E' : '#94A3B8' }}
                            >
                              <Heart size={15} fill={isFav ? '#B8256E' : 'none'} />
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    {filteredNames.length > visibleNameCount && (
                      <button
                        type="button"
                        onClick={() => setVisibleNameCount((c) => c + 40)}
                        style={{
                          marginTop: 14,
                          width: '100%',
                          padding: '11px 16px',
                          borderRadius: 12,
                          border: '1px solid #F5C2D7',
                          background: '#FFF5F8',
                          color: '#9D174D',
                          fontSize: 13.5,
                          fontWeight: 800,
                          cursor: 'pointer',
                          fontFamily: 'inherit',
                        }}
                      >
                        আরও নাম দেখুন (বাকি {toBn(filteredNames.length - visibleNameCount)}টি) ▼
                      </button>
                    )}
                  </>
                )}
              </div>
              )}
            </>
          )}

          {/* ================= TAB 5: RED-FLAG EMERGENCY ================= */}
          {activeTab === 'emergency' && (
            <div className="pc-card" style={{ borderColor: redFlagCount > 0 ? '#FCA5A5' : '#E2E8F0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 8, color: '#DC2626' }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: '#FEF2F2', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                  <IconShield size={19} />
                </div>
                <h2 style={{ fontSize: 19, color: '#DC2626', margin: 0 }}>
                  গর্ভাবস্থার বিপদসংকেত চেকার (২৪/৭ জরুরি)
                </h2>
              </div>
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

        {/* Dedicated Serene Active-Pill Mobile 5-Tab Bottom Bar */}
        <nav className="pc-mobile-bar no-print" aria-label="প্রেগন্যান্সি কেয়ার নেভিগেশন">
          {NAV_TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              className={`pc-m-btn ${activeTab === id ? 'active' : ''}`}
              onClick={() => openFocusedView(id, id === 'home' ? 'overview' : null)}
            >
              <span className="pc-m-ico-wrap">
                <Icon size={19} />
              </span>
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </div>
  );
}
