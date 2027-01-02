// src/components/ChatbotWidget.jsx
// ==================================================
// 🤖 আল-আফিয়াহ কেয়ার — স্মার্ট ও আন্তরিক স্বাস্থ্য-সহায়ক
// ==================================================
// ✅ Vercel Serverless (/api/chatbot) + Google Gemini Free Tier
// ✅ Zero Firestore reads while closed (lazy loads cache on open)
// ✅ Conversational 1-Tap Serial Booking + Quick Doctor Card Form
// ✅ Atomic Firestore Serial Counter + Admin Push + QR Slip Link
// ✅ Free Browser-Native Bengali Voice Input (bn-BD)
// ==================================================
import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import LinkedPhoneText, { HOSPITAL_MAPS_URL } from './ui/LinkedPhoneText';
import {
  MessageCircle,
  X,
  Send,
  Loader2,
  HeartHandshake,
  User,
  Mic,
  MicOff,
  CalendarPlus,
  RotateCcw,
  MapPin,
  PhoneCall,
  CheckCircle2,
  Ticket,
  Sparkles,
  RefreshCw,
  Trash2,
  Award,
  Building2,
  CalendarDays,
  Clock,
  ExternalLink,
  Stethoscope,
} from 'lucide-react';
import {
  db,
  collection,
  doc,
  getDocs,
  addDoc,
  query,
  where,
  runTransaction,
} from '../firebase';
import { getBDTodayString, getBDOffsetDateString } from '../utils/bdDate';
import { formatAllTimeSlotsText, formatTimeSlotsForDay } from '../utils/timeSlots';
import {
  findPatientByMobile,
  createPatient,
  addPatientVisit,
} from '../services/patientService';
import { generateQRCode } from '../services/qrService';
import { getOverridesForDate } from '../services/doctorOverrideService';

const HOSPITAL_ID = 'alafiyah_main';
const HOSPITAL_WHATSAPP = '8801886776512';
const PANEL_CACHE_KEY = `alafiyah_panel_cache_${HOSPITAL_ID}`;
const REQUEST_TIMEOUT_MS = 28000;

const BANGLA_DAYS = [
  'রবিবার',
  'সোমবার',
  'মঙ্গলবার',
  'বুধবার',
  'বৃহস্পতিবার',
  'শুক্রবার',
  'শনিবার',
];

const DEFAULT_QUICK_REPLIES = [
  'আজকের ডাক্তার কারা আছেন?',
  'সিরিয়াল নিতে চাই',
  'টেস্ট ও ডিসকাউন্ট তথ্য',
  'হাসপাতালের ঠিকানা',
];

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'bot',
  text: 'আসসালামু আলাইকুম স্যার/ম্যাডাম! আল-আফিয়াহ হসপিটালে আপনাকে স্বাগতম 😊\n\nডাক্তার খোঁজা, কোনো শারীরিক সমস্যার জন্য সঠিক বিশেষজ্ঞ জানা কিংবা সিরিয়াল বুকিং—যেকোনো প্রয়োজনে নির্দ্বিধায় আমাকে বলুন!',
  doctors: [],
  quickReplies: DEFAULT_QUICK_REPLIES,
};

function getDayNameFromDateStr(dateStr) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  return BANGLA_DAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
}

function formatDateReadableBn(dateStr) {
  if (!dateStr) return '';
  const parts = String(dateStr).split('-');
  if (parts.length !== 3) return dateStr;
  const dayBn = getDayNameFromDateStr(dateStr);
  return `${parts[2]}/${parts[1]}/${parts[0]}${dayBn ? ` (${dayBn})` : ''}`;
}

function toEnglishDigits(str) {
  const bn = '০১২৩৪৫৬৭৮৯';
  return String(str || '').replace(/[০-৯]/g, (d) => String(bn.indexOf(d)));
}

function normalizeMobileTo13(raw) {
  const digits = toEnglishDigits(raw).replace(/[^0-9]/g, '');
  if (digits.startsWith('880') && digits.length === 13 && /^8801[3-9]\d{8}$/.test(digits)) {
    return digits;
  }
  if (digits.startsWith('01') && digits.length === 11 && /^01[3-9]\d{8}$/.test(digits)) {
    return `88${digits}`;
  }
  if (digits.startsWith('1') && digits.length === 10 && /^1[3-9]\d{8}$/.test(digits)) {
    return `880${digits}`;
  }
  return '';
}

function getNextAvailableDatesForDoctor(doctor, maxDays = 10) {
  const allowedDays = Array.isArray(doctor?.days) ? doctor.days : [];
  const offDates = new Set(Array.isArray(doctor?.offDates) ? doctor.offDates : []);
  const oneTimeDates = new Set(Array.isArray(doctor?.oneTimeDates) ? doctor.oneTimeDates : []);
  const validDates = [];

  for (let i = 0; i < maxDays; i++) {
    const dateStr = getBDOffsetDateString(i);
    if (offDates.has(dateStr)) continue;
    const dayBn = getDayNameFromDateStr(dateStr);
    const sitsRegular = allowedDays.length === 0 || allowedDays.includes(dayBn);
    if (sitsRegular || oneTimeDates.has(dateStr)) {
      validDates.push({
        date: dateStr,
        label:
          i === 0
            ? `আজ — ${formatDateReadableBn(dateStr)}`
            : i === 1
              ? `আগামীকাল — ${formatDateReadableBn(dateStr)}`
              : formatDateReadableBn(dateStr),
      });
    }
  }
  return validDates;
}

function TypingIndicator() {
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '5px',
        padding: '10px 14px',
        background: '#fff',
        border: '1px solid #e2e8f0',
        borderRadius: '16px',
        borderBottomLeftRadius: '4px',
      }}
      aria-label="উত্তর তৈরি হচ্ছে"
      role="status"
    >
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          style={{
            width: 7,
            height: 7,
            borderRadius: '50%',
            background: '#0d9488',
            display: 'inline-block',
            animation: `typingBounce 1.2s ${i * 0.15}s infinite ease-in-out`,
          }}
        />
      ))}
    </div>
  );
}

export default function ChatbotWidget() {
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [isDismissedForSession, setIsDismissedForSession] = useState(false);
  const [fabPos, setFabPos] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isOverTrash, setIsOverTrash] = useState(false);
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [showTooltip, setShowTooltip] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);

  // Quick booking modal (when tapping a doctor card)
  const [selectedDoctorForBooking, setSelectedDoctorForBooking] = useState(null);
  const [bookingForm, setBookingForm] = useState({
    name: '',
    mobile: '',
    age: '',
    gender: 'পুরুষ',
    bookingDate: '',
  });
  const [bookingLoading, setBookingLoading] = useState(false);
  const [confirmingMsgId, setConfirmingMsgId] = useState(null);

  const messagesContainerRef = useRef(null);
  const abortControllerRef = useRef(null);
  const recognitionRef = useRef(null);
  const hospitalContextRef = useRef(null);
  const loadingContextPromiseRef = useRef(null);
  const dragStateRef = useRef(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  // Keep dragged chat icon inside screen bounds on resize / orientation change
  useEffect(() => {
    const handleResize = () => {
      setFabPos((prev) => {
        if (!prev) return prev;
        const fabSize = 58;
        const margin = 12;
        const maxX = Math.max(margin, window.innerWidth - fabSize - margin);
        const maxY = Math.max(margin, window.innerHeight - fabSize - margin);
        return {
          x: Math.min(Math.max(prev.x, margin), maxX),
          y: Math.min(Math.max(prev.y, margin), maxY),
        };
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Gentle greeting bubble once per browser session (after 8 seconds)
  useEffect(() => {
    if (isDismissedForSession) return undefined;
    try {
      if (sessionStorage.getItem('alafiyah_chat_greeted') === '1') return undefined;
    } catch {
      // ignore
    }

    const showTimer = setTimeout(() => {
      if (!isMountedRef.current) return;
      setHasUnread(true);
      setShowTooltip(true);
      try {
        sessionStorage.setItem('alafiyah_chat_greeted', '1');
      } catch {
        // ignore
      }
    }, 8000);

    const hideTimer = setTimeout(() => {
      if (isMountedRef.current) setShowTooltip(false);
    }, 15000);

    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, [isDismissedForSession]);

  // Smooth auto-scroll on new messages
  useEffect(() => {
    if (!isOpen || !messagesContainerRef.current) return;
    const el = messagesContainerRef.current;
    const raf = requestAnimationFrame(() => {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    });
    return () => cancelAnimationFrame(raf);
  }, [messages, isLoading, isOpen]);

  // ==================================================
  // 📚 Load Live Doctor Snapshot (Cache-first, Zero wasted reads)
  // ==================================================
  const ensureHospitalContext = useCallback(async () => {
    if (hospitalContextRef.current) return hospitalContextRef.current;
    if (loadingContextPromiseRef.current) return loadingContextPromiseRef.current;

    const promise = (async () => {
      try {
        let depts = [];
        let panels = [];

        // 1. Try reusing homepage localStorage cache first (0 Firestore reads!)
        try {
          const raw = localStorage.getItem(PANEL_CACHE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed?.depts) && Array.isArray(parsed?.panels) && parsed.depts.length > 0) {
              depts = parsed.depts;
              panels = parsed.panels;
            }
          }
        } catch {
          // ignore cache parse errors
        }

        const todayStr = getBDTodayString();

        // 2. Fetch missing depts/panels + upcoming overrides in parallel
        const tasks = [];
        if (depts.length === 0) {
          tasks.push(
            getDocs(collection(db, 'hospitals', HOSPITAL_ID, 'departments')).then((snap) => {
              depts = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            })
          );
        }
        if (panels.length === 0) {
          tasks.push(
            getDocs(collection(db, 'hospitals', HOSPITAL_ID, 'panels')).then((snap) => {
              panels = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            })
          );
        }

        let overrides = [];
        tasks.push(
          getDocs(
            query(
              collection(db, 'hospitals', HOSPITAL_ID, 'doctorOverrides'),
              where('date', '>=', todayStr)
            )
          )
            .then((snap) => {
              overrides = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            })
            .catch(() => {})
        );

        await Promise.all(tasks);

        // Compile compact doctor catalog
        const daysByDoc = new Map();
        panels.forEach((p) => {
          const dayName = (p.name || p.id || '').trim();
          const ids = Array.isArray(p.activeDoctorIds) ? p.activeDoctorIds : [];
          ids.forEach((id) => {
            if (!daysByDoc.has(id)) daysByDoc.set(id, []);
            if (dayName && !daysByDoc.get(id).includes(dayName)) {
              daysByDoc.get(id).push(dayName);
            }
          });
        });

        const offByDoc = new Map();
        const oneTimeByDoc = new Map();
        const oneTimeExtra = [];

        overrides.forEach((ov) => {
          if (!ov?.doctorId || !ov?.date) return;
          if (ov.type === 'off') {
            if (!offByDoc.has(ov.doctorId)) offByDoc.set(ov.doctorId, []);
            offByDoc.get(ov.doctorId).push(ov.date);
          } else if (ov.type === 'add') {
            if (!oneTimeByDoc.has(ov.doctorId)) oneTimeByDoc.set(ov.doctorId, []);
            oneTimeByDoc.get(ov.doctorId).push(ov.date);
            if (ov.doctorSnapshot) oneTimeExtra.push(ov);
          }
        });

        const doctors = [];
        const seenIds = new Set();

        depts.forEach((dept) => {
          (dept.doctors || []).forEach((d) => {
            if (!d?.id || seenIds.has(d.id)) return;
            seenIds.add(d.id);
            const slots = Array.isArray(d.timeSlots) ? d.timeSlots : [];
            doctors.push({
              id: d.id,
              name: d.name || '',
              nameEn: d.nameEn || '',
              deptId: dept.id || '',
              deptName: dept.name || '',
              quals: d.quals || '',
              spec: d.specialty || d.spec || '',
              specialty: d.specialty || d.spec || '',
              inst: d.workplace || d.inst || '',
              workplace: d.workplace || d.inst || '',
              visitFee: String(d.visitFee || '').trim(),
              followUpFee: String(d.followUpFee || '').trim(),
              timeSlots: slots,
              timeText: formatAllTimeSlotsText(slots),
              imageUrl: d.imageUrl && !String(d.imageUrl).startsWith('data:') ? d.imageUrl : '',
              days: daysByDoc.get(d.id) || [],
              offDates: offByDoc.get(d.id) || [],
              oneTimeDates: oneTimeByDoc.get(d.id) || [],
            });
          });
        });

        oneTimeExtra.forEach((ov) => {
          if (seenIds.has(ov.doctorId)) return;
          seenIds.add(ov.doctorId);
          const snap = ov.doctorSnapshot || {};
          const slots = Array.isArray(snap.timeSlots) ? snap.timeSlots : [];
          doctors.push({
            id: ov.doctorId,
            name: snap.name || '',
            nameEn: snap.nameEn || '',
            deptId: snap.deptId || '',
            deptName: snap.deptName || 'বিশেষজ্ঞ চিকিৎসক',
            quals: snap.quals || '',
            spec: snap.specialty || snap.spec || '',
            specialty: snap.specialty || snap.spec || '',
            inst: snap.workplace || snap.inst || '',
            workplace: snap.workplace || snap.inst || '',
            visitFee: String(snap.visitFee || '').trim(),
            followUpFee: String(snap.followUpFee || '').trim(),
            timeSlots: slots,
            timeText: formatAllTimeSlotsText(slots),
            imageUrl: snap.imageUrl && !String(snap.imageUrl).startsWith('data:') ? snap.imageUrl : '',
            days: [],
            offDates: [],
            oneTimeDates: oneTimeByDoc.get(ov.doctorId) || [ov.date],
            isOneTime: true,
          });
        });

        const ctx = { doctors };
        hospitalContextRef.current = ctx;
        return ctx;
      } catch (err) {
        console.warn('⚠️ Chatbot context load failed:', err.message);
        return { doctors: [] };
      } finally {
        loadingContextPromiseRef.current = null;
      }
    })();

    loadingContextPromiseRef.current = promise;
    return promise;
  }, []);

  const handleOpenChat = () => {
    setIsOpen(true);
    setHasUnread(false);
    setShowTooltip(false);
    ensureHospitalContext();
  };

  // ==================================================
  // 🧲 Messenger-Style Drag + Bottom Recycle Bin Dismiss
  // ==================================================
  const FAB_SIZE = 58;
  const DRAG_THRESHOLD = 8;

  const isPointInTrashZone = (fabLeft, fabTop) => {
    const centerX = fabLeft + FAB_SIZE / 2;
    const centerY = fabTop + FAB_SIZE / 2;
    const trashCenterX = window.innerWidth / 2;
    const trashCenterY = window.innerHeight - 66;
    return Math.hypot(centerX - trashCenterX, centerY - trashCenterY) < 78;
  };

  const handleFabPointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    dragStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: rect.left,
      originY: rect.top,
      lastX: rect.left,
      lastY: rect.top,
      moved: false,
      overTrash: false,
    };
  };

  const handleFabPointerMove = (e) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;

    if (!drag.moved && Math.hypot(dx, dy) > DRAG_THRESHOLD) {
      drag.moved = true;
      setIsDragging(true);
      setShowTooltip(false);
    }

    if (!drag.moved) return;

    const margin = 10;
    const maxX = Math.max(margin, window.innerWidth - FAB_SIZE - margin);
    const maxY = Math.max(margin, window.innerHeight - FAB_SIZE - margin);
    const nextX = Math.min(Math.max(drag.originX + dx, margin), maxX);
    const nextY = Math.min(Math.max(drag.originY + dy, margin), maxY);

    drag.lastX = nextX;
    drag.lastY = nextY;

    const over = isPointInTrashZone(nextX, nextY);
    if (over && !drag.overTrash && typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate(20);
      } catch {
        // ignore
      }
    }
    drag.overTrash = over;
    setIsOverTrash(over);
    setFabPos({ x: nextX, y: nextY });
  };

  const finishFabPointer = (e, cancelled = false) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    dragStateRef.current = null;

    try {
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }

    if (!drag.moved) {
      if (!cancelled) handleOpenChat();
      return;
    }

    setIsDragging(false);
    setIsOverTrash(false);

    if (!cancelled && drag.overTrash) {
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        try {
          navigator.vibrate(30);
        } catch {
          // ignore
        }
      }
      // মেমোরি স্টেটে হাইড — পেজ/অ্যাপ রিলোড হলে আবার অটো দেখাবে
      setIsDismissedForSession(true);
      setShowTooltip(false);
      return;
    }

    // Messenger-এর মতো কাছের ডান বা বাম কিনারে স্মুথলি স্ন্যাপ করবে
    const edgeMargin = 16;
    const topBottomMargin = 16;
    const fabCenterX = drag.lastX + FAB_SIZE / 2;
    const snapX =
      fabCenterX < window.innerWidth / 2
        ? edgeMargin
        : Math.max(edgeMargin, window.innerWidth - FAB_SIZE - edgeMargin);
    const snapY = Math.min(
      Math.max(drag.lastY, topBottomMargin),
      Math.max(topBottomMargin, window.innerHeight - FAB_SIZE - topBottomMargin)
    );
    setFabPos({ x: snapX, y: snapY });
  };

  const handleResetChat = () => {
    if (isLoading) return;
    setMessages([{ ...WELCOME_MESSAGE, id: `welcome_${Date.now()}` }]);
    setSelectedDoctorForBooking(null);
  };

  // ==================================================
  // 💬 1-Tap WhatsApp Handoff (pre-fills patient's last query & logs analytics)
  // ==================================================
  const getLastUserQuery = () => {
    const lastUser = [...messages].reverse().find((m) => m.role === 'user' && m.text);
    return lastUser?.text || '';
  };

  const handleWhatsAppHandoff = (customQuery = '', detectedDepartment = '') => {
    const queryText = String(customQuery || getLastUserQuery() || '').trim();
    const waMessage = queryText
      ? `আসসালামু আলাইকুম, আমি আল-আফিয়াহ কেয়ার চ্যাট থেকে যোগাযোগ করছি। আমার প্রশ্ন: "${queryText}"`
      : 'আসসালামু আলাইকুম, আমি আল-আফিয়াহ হসপিটাল সম্পর্কে জানতে চাই।';
    const waUrl = `https://wa.me/${HOSPITAL_WHATSAPP}?text=${encodeURIComponent(waMessage)}`;

    // Best-effort analytics log (non-blocking: tries server first, falls back to Firestore client if server Admin not set)
    fetch('/api/chatbot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventType: 'whatsapp_handoff',
        hospitalId: HOSPITAL_ID,
        message: queryText || 'Header WhatsApp Handoff',
        department: detectedDepartment || '',
      }),
      keepalive: true,
    })
      .then((r) => r.json().catch(() => ({})))
      .then((json) => {
        if (!json?.loggedOnServer) {
          addDoc(collection(db, 'hospitals', HOSPITAL_ID, 'chatbotLogs'), {
            type: 'whatsapp_handoff',
            query: (queryText || 'Header WhatsApp Handoff').slice(0, 240),
            intent: 'whatsapp_handoff',
            topic: 'WhatsApp হ্যান্ডঅফ',
            departments: detectedDepartment ? [detectedDepartment] : [],
            matchedDoctorCount: 0,
            hasBookingDraft: false,
            date: getBDTodayString(),
            createdAt: new Date().toISOString(),
          }).catch(() => {});
        }
      })
      .catch(() => {});

    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  // ==================================================
  // 💬 Send Message to /api/chatbot (Gemini Free Tier)
  // ==================================================
  const sendMessage = useCallback(
    async (rawText) => {
      const userMsg = String(rawText ?? '').trim();
      if (!userMsg || isLoading) return;

      const userEntry = {
        id: `u_${Date.now()}`,
        role: 'user',
        text: userMsg,
      };

      const historyPayload = messages
        .filter((m) => m.id !== 'welcome' && !m.isError && m.text)
        .slice(-10)
        .map((m) => ({
          role: m.role === 'user' ? 'user' : 'model',
          text: m.text,
        }));

      setMessages((prev) => [...prev, userEntry]);
      setInput('');
      setIsLoading(true);

      const controller = new AbortController();
      abortControllerRef.current = controller;
      const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

      try {
        const clientContext = await ensureHospitalContext();

        const res = await fetch('/api/chatbot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: userMsg,
            history: historyPayload,
            hospitalId: HOSPITAL_ID,
            clientContext,
          }),
          signal: controller.signal,
        });

        const data = await res.json().catch(() => ({}));
        if (!isMountedRef.current) return;

        if (!res.ok && !data?.answer) {
          throw new Error(data?.error || `HTTP ${res.status}`);
        }

        // If Vercel FIREBASE_SERVICE_ACCOUNT is not yet configured, log via client SDK as fallback
        if (res.ok && data?.loggedOnServer === false && data?.analytics) {
          addDoc(collection(db, 'hospitals', HOSPITAL_ID, 'chatbotLogs'), {
            ...data.analytics,
            date: getBDTodayString(),
            createdAt: new Date().toISOString(),
          }).catch(() => {});
        }

        const botMsg = {
          id: `b_${Date.now()}`,
          role: 'bot',
          text:
            (data?.answer && String(data.answer).trim()) ||
            'দুঃখিত স্যার/ম্যাডাম, ঠিক বুঝতে পারিনি। অনুগ্রহ করে একটু আবার বলবেন?',
          doctors: Array.isArray(data?.doctors) ? data.doctors : [],
          quickReplies: Array.isArray(data?.quickReplies) ? data.quickReplies : [],
          bookingDraft: data?.bookingDraft?.readyToConfirm ? data.bookingDraft : null,
          showMap: Boolean(data?.showMap),
          showCallButton: Boolean(data?.showCallButton),
          showWhatsApp: Boolean(data?.showWhatsApp || data?.showCallButton),
          detectedDepartment: data?.detectedDepartment || '',
          sourceQuery: userMsg,
          isError: !res.ok,
          retryText: !res.ok ? userMsg : undefined,
        };

        setMessages((prev) => [...prev, botMsg]);
      } catch (err) {
        if (!isMountedRef.current || err?.name === 'AbortError') {
          if (isMountedRef.current && err?.name === 'AbortError') {
            setMessages((prev) => [
              ...prev,
              {
                id: `e_${Date.now()}`,
                role: 'bot',
                text: 'উত্তর আসতে একটু বেশি সময় লাগছে স্যার/ম্যাডাম। অনুগ্রহ করে আবার চেষ্টা করুন অথবা সরাসরি কল করুন: ০১৮৮৬-৭৭৬৫১২।',
                isError: true,
                retryText: userMsg,
                showCallButton: true,
              },
            ]);
          }
          return;
        }

        console.error('❌ Chatbot request error:', err);
        setMessages((prev) => [
          ...prev,
          {
            id: `e_${Date.now()}`,
            role: 'bot',
            text: 'দুঃখিত স্যার/ম্যাডাম, এই মুহূর্তে নেটওয়ার্কে একটু সমস্যা হচ্ছে। অনুগ্রহ করে আবার চেষ্টা করুন অথবা আমাদের হটলাইনে কল করুন: ০১৮৮৬-৭৭৬৫১২।',
            isError: true,
            retryText: userMsg,
            showCallButton: true,
          },
        ]);
      } finally {
        clearTimeout(timeoutId);
        if (abortControllerRef.current === controller) abortControllerRef.current = null;
        if (isMountedRef.current) setIsLoading(false);
      }
    },
    [isLoading, messages, ensureHospitalContext]
  );

  // ==================================================
  // ✅ Real Atomic Firestore Serial Booking (shared by 1-Tap Draft & Quick Modal)
  // ==================================================
  const executeFirestoreBooking = async ({
    doctorId,
    doctorName,
    doctorNameEn,
    deptId,
    deptName,
    doctorQuals,
    doctorTime,
    isOneTime,
    bookingDate,
    patientName,
    patientNameEn,
    mobile,
    age,
    gender,
  }) => {
    const mobile13 = normalizeMobileTo13(mobile);
    if (!mobile13) {
      throw new Error('সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (যেমন: 018XXXXXXXX)।');
    }

    const cleanName = String(patientName || '').trim();
    if (cleanName.length < 2) {
      throw new Error('রোগীর সঠিক নাম দিন।');
    }

    const cleanAge = toEnglishDigits(age).replace(/[^0-9]/g, '');
    if (!cleanAge) {
      throw new Error('রোগীর বয়স দিন।');
    }

    const targetDate = bookingDate || getBDTodayString();
    const todayStr = getBDTodayString();
    if (targetDate < todayStr) {
      throw new Error('অতীত তারিখে সিরিয়াল নেওয়া যাবে না। অনুগ্রহ করে আজ বা পরবর্তী তারিখ দিন।');
    }

    // Live chamber-off check right before committing
    try {
      const { offIds } = await getOverridesForDate(HOSPITAL_ID, targetDate);
      if (offIds.has(doctorId)) {
        throw new Error(
          `দুঃখিত, ${doctorName} এই তারিখে (${formatDateReadableBn(targetDate)}) চেম্বার বন্ধ রেখেছেন। অনুগ্রহ করে অন্য তারিখ বেছে নিন।`
        );
      }
    } catch (ovErr) {
      if (ovErr.message?.includes('চেম্বার বন্ধ')) throw ovErr;
    }

    const bookingDay = getDayNameFromDateStr(targetDate);
    const counterKey = `${doctorId}_${targetDate}`;
    const counterRef = doc(db, 'hospitals', HOSPITAL_ID, 'counters', counterKey);

    const [existingPatient, serialNo] = await Promise.all([
      findPatientByMobile(HOSPITAL_ID, mobile13).catch(() => null),
      runTransaction(db, async (tx) => {
        const counterDoc = await tx.get(counterRef);
        const nowIso = new Date().toISOString();
        if (counterDoc.exists()) {
          const nextSerial = (counterDoc.data().count || 0) + 1;
          tx.set(
            counterRef,
            {
              count: nextSerial,
              doctorId,
              doctorName,
              date: targetDate,
              updatedAt: nowIso,
            },
            { merge: true }
          );
          return nextSerial;
        }
        tx.set(counterRef, {
          count: 1,
          doctorId,
          doctorName,
          date: targetDate,
          createdAt: nowIso,
        });
        return 1;
      }),
    ]);

    let patientId = existingPatient?.id || null;
    const isNewPatient = !existingPatient;
    const safeNameEn =
      patientNameEn && /^[A-Za-z\s.'-]+$/.test(patientNameEn.trim())
        ? patientNameEn.trim()
        : /^[A-Za-z\s.'-]+$/.test(cleanName)
          ? cleanName
          : cleanName;

    if (!existingPatient) {
      try {
        const created = await createPatient(HOSPITAL_ID, {
          name: cleanName,
          nameEn: safeNameEn,
          mobile: mobile13,
          age: cleanAge,
          gender: gender || 'পুরুষ',
          address: '',
        });
        patientId = created.id;
      } catch {
        // non-blocking
      }
    }

    const appointmentData = {
      name: cleanName,
      nameEn: safeNameEn,
      age: cleanAge,
      gender: gender || 'পুরুষ',
      mobile: mobile13,
      address: '',
      departmentId: deptId || '',
      referralSource: 'AI Chatbot',
      remarks: 'Booked via Al-Afiyah AI Assistant',
      patientId,
      doctorId,
      doctorName,
      doctorNameEn: doctorNameEn || doctorName,
      doctorDept: deptName || '',
      doctorQuals: doctorQuals || '',
      doctorTime: doctorTime || '',
      bookingDate: targetDate,
      bookingDay,
      serialNo,
      status: 'pending',
      timestamp: new Date().toISOString(),
      isNew: isNewPatient,
      isRead: false,
      hospitalId: HOSPITAL_ID,
      fromDoctorLink: false,
      isOneTimeBooking: Boolean(isOneTime),
    };

    const docRef = await addDoc(
      collection(db, 'hospitals', HOSPITAL_ID, 'appointments'),
      appointmentData
    );

    // Background notifications & QR (non-blocking)
    fetch('/api/notify-booking', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hospitalId: HOSPITAL_ID, appointmentId: docRef.id }),
      keepalive: true,
    }).catch(() => {});

    if (patientId) {
      addPatientVisit(HOSPITAL_ID, {
        patientId,
        doctorName,
        visitDate: targetDate,
      }).catch(() => {});
    }

    generateQRCode(HOSPITAL_ID, docRef.id).catch(() => {});

    return {
      appointmentId: docRef.id,
      serialNo,
      doctorName,
      bookingDate: targetDate,
      doctorTime: doctorTime || '',
      patientName: cleanName,
    };
  };

  // 1-Tap Confirm from Conversational Draft Card
  const handleConfirmDraftBooking = async (msgId, draft) => {
    if (confirmingMsgId || bookingLoading) return;
    setConfirmingMsgId(msgId);
    try {
      const result = await executeFirestoreBooking(draft);
      if (!isMountedRef.current) return;

      setMessages((prev) => [
        ...prev.map((m) => (m.id === msgId ? { ...m, draftBooked: true } : m)),
        {
          id: `ok_${Date.now()}`,
          role: 'bot',
          text: `🎉 অভিনন্দন ${result.patientName}! আপনার বুকিং রিকোয়েস্টটি সফলভাবে জমা হয়েছে।\n\n🩺 ডাক্তার: ${result.doctorName}\n📅 তারিখ: ${formatDateReadableBn(result.bookingDate)}${result.doctorTime ? `\n⏰ সময়: ${result.doctorTime}` : ''}\n\n📞 আমাদের প্রতিনিধি শীঘ্রই কল অথবা মেসেজের (SMS) মাধ্যমে আপনার চূড়ান্ত সিরিয়াল নম্বর জানিয়ে দেবেন। আপনার সুস্থতা কামনা করছি! 💚`,
          bookingSuccess: result,
          quickReplies: ['হাসপাতালের ঠিকানা', 'আরও একটি সিরিয়াল নেবো'],
        },
      ]);
    } catch (err) {
      if (!isMountedRef.current) return;
      const isQuota =
        err?.code === 'resource-exhausted' ||
        String(err?.message || '').toLowerCase().includes('quota');
      setMessages((prev) => [
        ...prev,
        {
          id: `berr_${Date.now()}`,
          role: 'bot',
          text: isQuota
            ? 'দুঃখিত, এই মুহূর্তে অনলাইন বুকিং সার্ভারে সাময়িক চাপ চলছে। দ্রুত সিরিয়ালের জন্য নিচের নম্বরে সরাসরি কল করুন: ০১৮৮৬-৭৭৬৫১২।'
            : `⚠️ ${err?.message || 'বুকিং সম্পন্ন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।'}`,
          isError: true,
          showCallButton: true,
        },
      ]);
    } finally {
      if (isMountedRef.current) setConfirmingMsgId(null);
    }
  };

  // Open Quick Booking Modal from Doctor Card
  const openQuickBookingForDoctor = (docObj) => {
    const validDates = getNextAvailableDatesForDoctor(docObj, 12);
    setSelectedDoctorForBooking({
      ...docObj,
      availableDates: validDates,
    });
    setBookingForm({
      name: '',
      mobile: '',
      age: '',
      gender: 'পুরুষ',
      bookingDate: validDates[0]?.date || getBDTodayString(),
    });
  };

  const handleQuickModalSubmit = async (e) => {
    e.preventDefault();
    if (bookingLoading || !selectedDoctorForBooking) return;

    setBookingLoading(true);
    try {
      const result = await executeFirestoreBooking({
        doctorId: selectedDoctorForBooking.id,
        doctorName: selectedDoctorForBooking.name,
        doctorNameEn: selectedDoctorForBooking.nameEn,
        deptId: selectedDoctorForBooking.deptId,
        deptName: selectedDoctorForBooking.deptName,
        doctorQuals: selectedDoctorForBooking.quals,
        doctorTime:
          formatTimeSlotsForDay(
            selectedDoctorForBooking.timeSlots,
            getDayNameFromDateStr(bookingForm.bookingDate)
          ) || selectedDoctorForBooking.timeText || '',
        isOneTime: selectedDoctorForBooking.isOneTime,
        bookingDate: bookingForm.bookingDate,
        patientName: bookingForm.name,
        patientNameEn: bookingForm.name,
        mobile: bookingForm.mobile,
        age: bookingForm.age,
        gender: bookingForm.gender,
      });

      if (!isMountedRef.current) return;
      setSelectedDoctorForBooking(null);
      setMessages((prev) => [
        ...prev,
        {
          id: `ok_${Date.now()}`,
          role: 'bot',
          text: `🎉 অভিনন্দন ${result.patientName}! আপনার বুকিং রিকোয়েস্টটি সফলভাবে জমা হয়েছে।\n\n🩺 ডাক্তার: ${result.doctorName}\n📅 তারিখ: ${formatDateReadableBn(result.bookingDate)}${result.doctorTime ? `\n⏰ সময়: ${result.doctorTime}` : ''}\n\n📞 আমাদের প্রতিনিধি শীঘ্রই কল অথবা মেসেজের (SMS) মাধ্যমে আপনার চূড়ান্ত সিরিয়াল নম্বর জানিয়ে দেবেন। আপনার সুস্থতা কামনা করছি! 💚`,
          bookingSuccess: result,
          quickReplies: ['হাসপাতালের ঠিকানা', 'আরও একটি সিরিয়াল নেবো'],
        },
      ]);
    } catch (err) {
      if (!isMountedRef.current) return;
      alert(err?.message || 'বুকিং করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
    } finally {
      if (isMountedRef.current) setBookingLoading(false);
    }
  };

  // ==================================================
  // 🎤 Free Browser-Native Bengali Voice Input (bn-BD)
  // ==================================================
  const toggleVoiceInput = () => {
    const SpeechRec =
      typeof window !== 'undefined' &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);

    if (!SpeechRec) {
      alert('আপনার ব্রাউজারে বাংলা ভয়েস টাইপিং সাপোর্ট করছে না। অনুগ্রহ করে লিখে প্রশ্ন করুন।');
      return;
    }

    if (isListening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = 'bn-BD';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        if (isMountedRef.current) setIsListening(true);
      };
      recognition.onresult = (event) => {
        const transcript = event?.results?.[0]?.[0]?.transcript || '';
        if (transcript && isMountedRef.current) {
          setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };
      recognition.onerror = () => {
        if (isMountedRef.current) setIsListening(false);
      };
      recognition.onend = () => {
        if (isMountedRef.current) setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  const handleSubmit = (e) => {
    e?.preventDefault();
    sendMessage(input);
  };

  if (isDismissedForSession) return null;

  const latestQuickReplies =
    [...messages]
      .reverse()
      .find((m) => m.role === 'bot' && Array.isArray(m.quickReplies) && m.quickReplies.length > 0)
      ?.quickReplies || DEFAULT_QUICK_REPLIES;

  return (
    <>
      <style>{`
        .chat-fab { position: fixed !important; bottom: max(18px, env(safe-area-inset-bottom, 18px)); right: max(18px, env(safe-area-inset-right, 18px)); width: 54px; height: 54px; border-radius: 50%; background: rgba(255, 255, 255, 0.78); backdrop-filter: blur(20px) saturate(185%); -webkit-backdrop-filter: blur(20px) saturate(185%); color: #0d7c73; display: flex; align-items: center; justify-content: center; box-shadow: 0 10px 28px rgba(15, 23, 42, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.95); cursor: grab; z-index: 99992 !important; border: 1px solid rgba(255, 255, 255, 0.92); opacity: 0.94; transition: opacity 0.2s ease, background 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease, left 0.22s cubic-bezier(0.22, 1, 0.36, 1), top 0.22s cubic-bezier(0.22, 1, 0.36, 1); touch-action: none; user-select: none; -webkit-user-select: none; }
        .chat-fab:hover { opacity: 1; background: rgba(255, 255, 255, 0.96); color: #0d7c73; border-color: #a7dfd8; transform: scale(1.06); box-shadow: 0 12px 32px rgba(13, 124, 115, 0.24), inset 0 1px 0 #ffffff; }
        .chat-fab.dragging { opacity: 0.96; cursor: grabbing; background: rgba(255, 255, 255, 0.92); color: #1c5fa8; transition: transform 0.12s ease, box-shadow 0.12s ease; transform: scale(1.06); box-shadow: 0 12px 26px rgba(15, 23, 42, 0.22); }
        .chat-fab.over-trash { opacity: 1; transform: scale(0.84); background: rgba(239, 68, 68, 0.9); color: #ffffff; border-color: #fecaca; box-shadow: 0 8px 24px rgba(220, 38, 38, 0.45); }
        .chat-trash-backdrop { position: fixed; left: 0; right: 0; bottom: 0; height: 150px; background: linear-gradient(to top, rgba(15, 23, 42, 0.48), rgba(15, 23, 42, 0)); pointer-events: none; z-index: 99990; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; padding-bottom: max(22px, env(safe-area-inset-bottom, 22px)); animation: trashFadeUp 0.18s ease-out; font-family: "Tiro Bangla", 'Hind Siliguri', 'Noto Sans Bengali', sans-serif; }
        .chat-trash-zone { width: 64px; height: 64px; border-radius: 50%; background: rgba(15, 23, 42, 0.78); border: 2px solid rgba(255, 255, 255, 0.85); color: #ffffff; display: flex; align-items: center; justify-content: center; box-shadow: 0 8px 26px rgba(15, 23, 42, 0.35); transition: transform 0.16s ease, background 0.16s ease, border-color 0.16s ease; }
        .chat-trash-zone.active { transform: scale(1.22); background: #dc2626; border-color: #ffffff; box-shadow: 0 10px 30px rgba(220, 38, 38, 0.6); }
        .chat-trash-label { margin-top: 8px; font-size: 12px; font-weight: 700; color: #ffffff; background: rgba(15, 23, 42, 0.72); padding: 3px 10px; border-radius: 999px; letter-spacing: 0.01em; }
        .chat-trash-label.active { background: #dc2626; }
        @keyframes trashFadeUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .chat-badge { position: absolute; top: 3px; right: 3px; background: rgba(13, 148, 136, 0.85); color: white; font-size: 0; width: 9px; height: 9px; border-radius: 50%; border: 1.5px solid rgba(255,255,255,0.9); }
        .chat-popup { position: fixed; bottom: 82px; right: 20px; background: rgba(255, 255, 255, 0.86); backdrop-filter: blur(20px) saturate(185%); -webkit-backdrop-filter: blur(20px) saturate(185%); padding: 10px 14px; border-radius: 14px; box-shadow: 0 12px 30px rgba(15, 23, 42, 0.14), inset 0 1px 0 #ffffff; border: 1px solid rgba(255, 255, 255, 0.88); font-size: 13px; color: #1e293b; z-index: 99989; max-width: 240px; animation: popUpFade 0.4s ease; cursor: pointer; font-family: "Tiro Bangla", 'Hind Siliguri', 'Noto Sans Bengali', sans-serif; line-height: 1.45; }
        .chat-popup::after { content: ''; position: absolute; bottom: -6px; right: 20px; width: 12px; height: 12px; background: rgba(255, 255, 255, 0.92); transform: rotate(45deg); border-bottom: 1px solid rgba(226, 232, 240, 0.9); border-right: 1px solid rgba(226, 232, 240, 0.9); }
        .chat-window { position: fixed !important; bottom: max(88px, calc(env(safe-area-inset-bottom, 0px) + 88px)) !important; right: max(20px, env(safe-area-inset-right, 20px)) !important; width: 390px; height: min(590px, calc(100dvh - 110px)); background: rgba(255, 255, 255, 0.86); backdrop-filter: blur(24px) saturate(185%); -webkit-backdrop-filter: blur(24px) saturate(185%); border-radius: 22px; box-shadow: 0 24px 60px rgba(15, 23, 42, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.95); display: flex; flex-direction: column; z-index: 99999 !important; overflow: hidden; font-family: "Tiro Bangla", 'Hind Siliguri', 'Noto Sans Bengali', sans-serif; border: 1px solid rgba(255, 255, 255, 0.88); }
        .chat-header { background: linear-gradient(135deg, rgba(18, 54, 106, 0.95), rgba(13, 124, 115, 0.95)); backdrop-filter: blur(12px); color: #fff; padding: 14px 16px; display: flex; justify-content: space-between; align-items: center; flex-shrink: 0; border-bottom: 1px solid rgba(255, 255, 255, 0.16); }
        .chat-header-title { display: flex; align-items: center; gap: 10px; }
        .chat-header-avatar { width: 38px; height: 38px; border-radius: 50%; background: rgba(255,255,255,0.2); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .chat-header h3 { margin: 0; font-size: 15.5px; font-weight: 700; display: flex; align-items: center; gap: 5px; }
        .chat-header p { margin: 2px 0 0 0; font-size: 11.5px; opacity: 0.92; display: flex; align-items: center; gap: 5px; }
        .chat-online-dot { width: 7px; height: 7px; border-radius: 50%; background: #4ade80; display: inline-block; box-shadow: 0 0 0 2px rgba(74,222,128,0.3); }
        .chat-header-actions { display: flex; align-items: center; gap: 6px; }
        .chat-icon-btn { background: rgba(255, 255, 255, 0.18); border: none; color: white; width: 32px; height: 32px; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: background 0.15s; }
        .chat-icon-btn:hover { background: rgba(255, 255, 255, 0.3); }
        .chat-icon-btn.wa { background: #22c55e; color: #fff; box-shadow: 0 2px 8px rgba(34, 197, 94, 0.35); }
        .chat-icon-btn.wa:hover { background: #16a34a; }
        .chat-messages { flex: 1; padding: 14px; overflow-y: auto; overflow-x: hidden; background: rgba(248, 250, 252, 0.72); display: flex; flex-direction: column; gap: 12px; scroll-behavior: smooth; -webkit-overflow-scrolling: touch; }
        .chat-message { display: flex; gap: 8px; max-width: 94%; }
        .chat-message.user { align-self: flex-end; flex-direction: row-reverse; }
        .chat-bubble { padding: 10px 13px; border-radius: 16px; font-size: 13.8px; line-height: 1.55; word-break: break-word; overflow-wrap: anywhere; white-space: pre-wrap; unicode-bidi: plaintext; }
        .chat-message.bot .chat-bubble { background: #fff; color: #1e293b; border: 1px solid #e2e8f0; border-bottom-left-radius: 4px; box-shadow: 0 1px 2px rgba(15,23,42,0.03); }
        .chat-message.user .chat-bubble { background: linear-gradient(135deg, #1c5fa8, #1971c2); color: #fff; border-bottom-right-radius: 4px; }
        .chat-message.bot.is-error .chat-bubble { background: #fef2f2; color: #991b1b; border-color: #fecaca; }
        .chat-avatar { width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0; margin-top: 2px; }
        .chat-message.bot .chat-avatar { background: #ccfbf1; color: #0f766e; }
        .chat-message.user .chat-avatar { background: #dbeafe; color: #1c5fa8; }
        .chat-inline-links { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 9px; }
        .chat-inline-link { display: inline-flex; align-items: center; gap: 5px; padding: 6px 11px; border-radius: 8px; font-size: 12.5px; font-weight: 700; text-decoration: none; cursor: pointer; border: none; font-family: inherit; }
        .chat-inline-link.map { background: #e0f2fe; color: #0369a1; }
        .chat-inline-link.call { background: #dcfce7; color: #15803d; }
        .chat-inline-link.wa { background: #16a34a; color: #ffffff; }
        .chat-inline-link.wa:hover { background: #15803d; }
        .chat-inline-link.slip { background: linear-gradient(135deg, #0d9488, #1c5fa8); color: #fff; width: 100%; justify-content: center; padding: 9px 12px; font-size: 13px; margin-top: 4px; }
        .quick-actions { display: flex; flex-wrap: wrap; gap: 6px; padding: 8px 12px; background: rgba(255, 255, 255, 0.84); backdrop-filter: blur(14px); border-top: 1px solid rgba(226, 232, 240, 0.75); flex-shrink: 0; }
        .quick-chip { padding: 5px 10px; border-radius: 999px; border: 1px solid rgba(203, 213, 225, 0.85); background: rgba(255, 255, 255, 0.85); color: #0f766e; font-size: 11.8px; font-weight: 600; cursor: pointer; font-family: inherit; transition: all 0.15s; white-space: nowrap; }
        .quick-chip:hover:not(:disabled) { background: #0d7c73; color: #fff; border-color: #0d7c73; }
        .quick-chip:disabled { opacity: 0.5; cursor: not-allowed; }
        .chat-input-area { padding: 10px 12px; padding-bottom: max(10px, env(safe-area-inset-bottom, 10px)); background: rgba(255, 255, 255, 0.88); backdrop-filter: blur(16px); border-top: 1px solid rgba(226, 232, 240, 0.75); display: flex; gap: 7px; align-items: center; flex-shrink: 0; }
        .chat-input-area input { flex: 1; min-width: 0; padding: 9.5px 14px; border: 1.5px solid rgba(203, 213, 225, 0.9); background: rgba(255, 255, 255, 0.94); border-radius: 999px; font-size: 14px; font-family: inherit; outline: none; }
        .chat-input-area input:focus { border-color: #0d7c73; }
        .chat-action-btn { background: rgba(241, 245, 249, 0.9); color: #475569; border: 1px solid rgba(226, 232, 240, 0.8); width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.2s; flex-shrink: 0; }
        .chat-action-btn.listening { background: #fee2e2; color: #dc2626; animation: pulseMic 1.2s infinite; }
        .chat-send-btn { background: linear-gradient(180deg, #109488 0%, #0d7c73 100%); color: white; border: 1px solid rgba(255, 255, 255, 0.28); box-shadow: 0 6px 14px rgba(13, 124, 115, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.4); width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; flex-shrink: 0; }
        .chat-send-btn:disabled { background: #94a3b8; cursor: not-allowed; }
        .retry-btn { margin-top: 7px; display: inline-flex; align-items: center; gap: 5px; padding: 5px 11px; background: #fff; border: 1px solid #fecaca; color: #991b1b; border-radius: 8px; font-size: 12px; font-weight: 600; cursor: pointer; font-family: inherit; }
        .doctor-chat-card { background: #ffffff; border: 1px solid #dbeafe; border-radius: 14px; padding: 12px; margin-top: 8px; box-shadow: 0 3px 12px rgba(15, 23, 42, 0.06); display: flex; flex-direction: column; gap: 9px; transition: border-color 0.18s ease, box-shadow 0.18s ease; }
        .doctor-chat-card:hover { border-color: #93c5fd; box-shadow: 0 5px 16px rgba(28, 95, 168, 0.1); }
        .doctor-chat-header { display: flex; align-items: flex-start; gap: 10px; }
        .doctor-chat-img { width: 52px; height: 52px; border-radius: 13px; object-fit: cover; border: 2px solid #ccfbf1; flex-shrink: 0; background: #f1f5f9; }
        .doctor-chat-placeholder { width: 52px; height: 52px; border-radius: 13px; background: linear-gradient(135deg, #eff6ff, #ccfbf1); color: #1c5fa8; border: 1px solid #bfdbfe; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .doctor-chat-info { flex: 1; min-width: 0; }
        .doctor-chat-info h4 { margin: 0; font-size: 14px; font-weight: 700; color: #0f172a; line-height: 1.3; }
        .doctor-chat-dept-badge { display: inline-flex; align-items: center; margin-top: 4px; padding: 2px 8px; border-radius: 999px; background: #eff6ff; color: #1c5fa8; border: 1px solid #dbeafe; font-size: 11px; font-weight: 700; line-height: 1.3; }
        .doctor-chat-spec { margin: 4px 0 0 0; font-size: 11.8px; color: #0f766e; font-weight: 600; line-height: 1.35; }
        .doctor-chat-meta { display: flex; flex-direction: column; gap: 4px; padding-top: 2px; }
        .doctor-chat-meta-row { display: flex; align-items: flex-start; gap: 6px; font-size: 11.8px; color: #334155; line-height: 1.42; }
        .doctor-chat-meta-row svg { flex-shrink: 0; margin-top: 2px; }
        .doctor-chat-meta-row.quals { color: #1e293b; font-weight: 500; }
        .doctor-chat-meta-row.workplace { color: #475569; font-size: 11.4px; }
        .doctor-chat-schedule { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 9px; padding: 7px 9px; display: flex; flex-direction: column; gap: 4px; }
        .doctor-chat-schedule-row { display: flex; align-items: flex-start; gap: 6px; font-size: 11.6px; color: #334155; line-height: 1.4; }
        .doctor-chat-schedule-row svg { flex-shrink: 0; margin-top: 2px; color: #1c5fa8; }
        .doctor-chat-schedule-row.time { color: #0f766e; font-weight: 700; }
        .doctor-chat-schedule-row.time svg { color: #0d9488; }
        .doctor-chat-actions { display: flex; gap: 7px; margin-top: 1px; }
        .doctor-chat-profile-btn { flex: 1; padding: 8px 9px; background: #f0f9ff; color: #1c5fa8; border: 1px solid #bae6fd; border-radius: 9px; font-size: 12.2px; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 5px; font-family: inherit; transition: background 0.15s ease, border-color 0.15s ease; white-space: nowrap; }
        .doctor-chat-profile-btn:hover { background: #e0f2fe; border-color: #7dd3fc; }
        .doctor-chat-btn { flex: 1.15; padding: 8px 10px; background: linear-gradient(135deg, #1c5fa8, #0d9488); color: white; border: none; border-radius: 9px; font-size: 12.5px; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 5px; font-family: inherit; box-shadow: 0 2px 6px rgba(13, 148, 136, 0.22); white-space: nowrap; }
        .doctor-chat-btn:hover { filter: brightness(1.05); }
        .draft-card { background: #f0fdfa; border: 1.5px solid #5eead4; border-radius: 12px; padding: 12px; margin-top: 8px; display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: #0f172a; }
        .draft-card-title { font-weight: 700; color: #0f766e; display: flex; align-items: center; gap: 6px; font-size: 13.5px; margin-bottom: 2px; }
        .draft-row { display: flex; justify-content: space-between; gap: 8px; font-size: 12.5px; border-bottom: 1px dashed #ccfbf1; padding-bottom: 4px; }
        .draft-row span:first-child { color: #475569; }
        .draft-row strong { color: #0f172a; text-align: right; }
        .draft-actions { display: flex; gap: 7px; margin-top: 6px; }
        .draft-confirm-btn { flex: 1.5; padding: 9px; background: linear-gradient(135deg, #0d9488, #1c5fa8); color: #fff; border: none; border-radius: 9px; font-size: 13px; font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 5px; font-family: inherit; }
        .draft-confirm-btn:disabled { opacity: 0.65; cursor: not-allowed; }
        .draft-edit-btn { flex: 1; padding: 9px; background: #fff; color: #334155; border: 1px solid #cbd5e1; border-radius: 9px; font-size: 12.5px; font-weight: 600; cursor: pointer; font-family: inherit; }
        .booking-modal-overlay { position: absolute; inset: 0; background: rgba(15, 23, 42, 0.62); display: flex; align-items: center; justify-content: center; z-index: 100000; padding: 14px; }
        .booking-modal { background: #fff; width: 100%; max-height: 92%; overflow-y: auto; border-radius: 16px; padding: 18px; display: flex; flex-direction: column; gap: 10px; box-shadow: 0 10px 40px rgba(0, 0, 0, 0.25); }
        .booking-modal h4 { margin: 0 0 4px 0; color: #1c5fa8; text-align: center; font-size: 15.5px; }
        .booking-modal label { font-size: 12px; font-weight: 600; color: #475569; margin-bottom: -6px; }
        .booking-modal input, .booking-modal select { width: 100%; padding: 9.5px 11px; border: 1.5px solid #cbd5e1; border-radius: 9px; font-size: 13.8px; font-family: inherit; box-sizing: border-box; }
        .booking-modal-actions { display: flex; gap: 8px; margin-top: 6px; }
        .booking-modal-actions button { flex: 1; padding: 10px; border: none; border-radius: 9px; font-size: 13.8px; font-weight: 700; cursor: pointer; font-family: inherit; }
        .booking-modal-actions .cancel { background: #f1f5f9; color: #475569; }
        .booking-modal-actions .submit { background: linear-gradient(135deg, #1c5fa8, #0d9488); color: white; }
        .booking-modal-actions .submit:disabled { background: #94a3b8; cursor: not-allowed; }
        @keyframes typingBounce { 0%, 60%, 100% { transform: translateY(0); opacity: 0.45; } 30% { transform: translateY(-5px); opacity: 1; } }
        @keyframes bounceIn { 0% { transform: scale(0); } 50% { transform: scale(1.2); } 100% { transform: scale(1); } }
        @keyframes popUpFade { 0% { opacity: 0; transform: translateY(10px) scale(0.95); } 100% { opacity: 1; transform: translateY(0) scale(1); } }
        @keyframes pulseMic { 0%, 100% { box-shadow: 0 0 0 0 rgba(220,38,38,0.4); } 50% { box-shadow: 0 0 0 7px rgba(220,38,38,0); } }
        @media (max-width: 920px) { .chat-fab { bottom: max(84px, calc(env(safe-area-inset-bottom, 0px) + 84px)); right: 14px; } .chat-popup { bottom: max(144px, calc(env(safe-area-inset-bottom, 0px) + 144px)); right: 14px; } }
        @media (max-width: 480px) { .chat-window { width: 100vw; height: 100dvh; right: 0 !important; bottom: 0 !important; border-radius: 0; border: none; } }
      `}</style>

      {isOpen && (
        <div className="chat-window" role="dialog" aria-label="আল-আফিয়াহ কেয়ার চ্যাট">
          {selectedDoctorForBooking && (
            <div className="booking-modal-overlay">
              <form className="booking-modal" onSubmit={handleQuickModalSubmit}>
                <h4>{selectedDoctorForBooking.name} — সিরিয়াল বুকিং</h4>

                <label>তারিখ নির্বাচন করুন *</label>
                {selectedDoctorForBooking.availableDates?.length > 0 ? (
                  <select
                    value={bookingForm.bookingDate}
                    onChange={(e) =>
                      setBookingForm({ ...bookingForm, bookingDate: e.target.value })
                    }
                    required
                  >
                    {selectedDoctorForBooking.availableDates.map((d) => (
                      <option key={d.date} value={d.date}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="date"
                    min={getBDTodayString()}
                    max={getBDOffsetDateString(14)}
                    value={bookingForm.bookingDate}
                    onChange={(e) =>
                      setBookingForm({ ...bookingForm, bookingDate: e.target.value })
                    }
                    required
                  />
                )}

                <label>রোগীর নাম *</label>
                <input
                  type="text"
                  placeholder="রোগীর পূর্ণ নাম (ইংরেজিতে লিখলে ভালো)"
                  value={bookingForm.name}
                  onChange={(e) => setBookingForm({ ...bookingForm, name: e.target.value })}
                  required
                />

                <label>মোবাইল নম্বর *</label>
                <input
                  type="tel"
                  placeholder="যেমন: 018XXXXXXXX"
                  value={bookingForm.mobile}
                  onChange={(e) => setBookingForm({ ...bookingForm, mobile: e.target.value })}
                  required
                />

                <div style={{ display: 'flex', gap: '8px' }}>
                  <div style={{ flex: 1 }}>
                    <label>বয়স *</label>
                    <input
                      type="text"
                      placeholder="বয়স"
                      value={bookingForm.age}
                      onChange={(e) => setBookingForm({ ...bookingForm, age: e.target.value })}
                      required
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label>লিঙ্গ</label>
                    <select
                      value={bookingForm.gender}
                      onChange={(e) => setBookingForm({ ...bookingForm, gender: e.target.value })}
                    >
                      <option value="পুরুষ">পুরুষ</option>
                      <option value="মহিলা">মহিলা</option>
                      <option value="অন্যান্য">অন্যান্য</option>
                    </select>
                  </div>
                </div>

                <div className="booking-modal-actions">
                  <button
                    type="button"
                    className="cancel"
                    onClick={() => setSelectedDoctorForBooking(null)}
                    disabled={bookingLoading}
                  >
                    বাতিল
                  </button>
                  <button type="submit" className="submit" disabled={bookingLoading}>
                    {bookingLoading ? 'অপেক্ষা করুন...' : 'সিরিয়াল নিশ্চিত করুন'}
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="chat-header">
            <div className="chat-header-title">
              <div className="chat-header-avatar">
                <HeartHandshake size={20} />
              </div>
              <div>
                <h3>
                  আল-আফিয়াহ কেয়ার <Sparkles size={13} />
                </h3>
                <p>
                  <span className="chat-online-dot" /> আপনার স্বাস্থ্য-সহায়ক · সিরিয়াল নিন সহজেই
                </p>
              </div>
            </div>
            <div className="chat-header-actions">
              <button
                type="button"
                className="chat-icon-btn wa"
                onClick={() => handleWhatsAppHandoff()}
                title="WhatsApp-এ সরাসরি প্রতিনিধির সাথে কথা বলুন"
                aria-label="WhatsApp-এ কথা বলুন"
              >
                <MessageCircle size={16} />
              </button>
              <button
                type="button"
                className="chat-icon-btn"
                onClick={handleResetChat}
                title="নতুন চ্যাট শুরু করুন"
                aria-label="নতুন চ্যাট"
              >
                <RefreshCw size={15} />
              </button>
              <button
                type="button"
                className="chat-icon-btn"
                onClick={() => setIsOpen(false)}
                aria-label="চ্যাট বন্ধ করুন"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="chat-messages" ref={messagesContainerRef}>
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`chat-message ${msg.role} ${msg.isError ? 'is-error' : ''}`}
              >
                <div className="chat-avatar">
                  {msg.role === 'bot' ? <HeartHandshake size={16} /> : <User size={16} />}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="chat-bubble">
                    {msg.role === 'bot' ? <LinkedPhoneText text={msg.text} /> : msg.text}

                    {(msg.showMap ||
                      msg.showCallButton ||
                      msg.showWhatsApp ||
                      msg.isError ||
                      msg.bookingSuccess ||
                      (msg.role === 'bot' && msg.text?.includes('বাকলিয়া'))) && (
                      <div className="chat-inline-links">
                        {(msg.showMap ||
                          (msg.role === 'bot' && msg.text?.includes('বাকলিয়া'))) && (
                          <a
                            href={HOSPITAL_MAPS_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="chat-inline-link map"
                          >
                            <MapPin size={14} /> গুগল ম্যাপে দেখুন
                          </a>
                        )}
                        {msg.showCallButton && (
                          <a href="tel:01886776512" className="chat-inline-link call">
                            <PhoneCall size={14} /> ০১৮৮৬-৭৭৬৫১২
                          </a>
                        )}
                        {(msg.showWhatsApp || msg.showCallButton || msg.isError) && (
                          <button
                            type="button"
                            className="chat-inline-link wa"
                            onClick={() =>
                              handleWhatsAppHandoff(
                                msg.sourceQuery || msg.retryText || '',
                                msg.detectedDepartment || ''
                              )
                            }
                          >
                            <MessageCircle size={14} /> WhatsApp-এ কথা বলুন
                          </button>
                        )}
                        {msg.bookingSuccess?.appointmentId && (
                          <button
                            type="button"
                            className="chat-inline-link slip"
                            onClick={() => {
                              setIsOpen(false);
                              navigate(`/booking-success/${msg.bookingSuccess.appointmentId}`);
                            }}
                          >
                            <Ticket size={15} /> সিরিয়াল স্লিপ ও QR কোড দেখুন
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {msg.isError && msg.retryText && (
                    <button
                      type="button"
                      className="retry-btn"
                      onClick={() => sendMessage(msg.retryText)}
                      disabled={isLoading}
                    >
                      <RotateCcw size={12} /> আবার চেষ্টা করুন
                    </button>
                  )}

                  {/* ✅ Conversational 1-Tap Booking Confirmation Card */}
                  {msg.bookingDraft?.readyToConfirm && !msg.draftBooked && (
                    <div className="draft-card">
                      <div className="draft-card-title">
                        <CheckCircle2 size={16} /> সিরিয়ালের তথ্য যাচাই করুন
                      </div>
                      <div className="draft-row">
                        <span>ডাক্তার:</span>
                        <strong>{msg.bookingDraft.doctorName}</strong>
                      </div>
                      <div className="draft-row">
                        <span>তারিখ:</span>
                        <strong>{formatDateReadableBn(msg.bookingDraft.bookingDate)}</strong>
                      </div>
                      {msg.bookingDraft.doctorTime && (
                        <div className="draft-row">
                          <span>চেম্বার সময়:</span>
                          <strong>{msg.bookingDraft.doctorTime}</strong>
                        </div>
                      )}
                      <div className="draft-row">
                        <span>রোগীর নাম:</span>
                        <strong>
                          {msg.bookingDraft.patientName} ({msg.bookingDraft.age} বছর,{' '}
                          {msg.bookingDraft.gender})
                        </strong>
                      </div>
                      <div className="draft-row">
                        <span>মোবাইল:</span>
                        <strong>{msg.bookingDraft.mobile}</strong>
                      </div>

                      <div className="draft-actions">
                        <button
                          type="button"
                          className="draft-confirm-btn"
                          disabled={confirmingMsgId === msg.id}
                          onClick={() => handleConfirmDraftBooking(msg.id, msg.bookingDraft)}
                        >
                          {confirmingMsgId === msg.id ? (
                            <>
                              <Loader2
                                size={14}
                                style={{ animation: 'spin 1s linear infinite' }}
                              />{' '}
                              অপেক্ষা করুন...
                            </>
                          ) : (
                            <>
                              <CheckCircle2 size={14} /> সিরিয়াল নিশ্চিত করুন
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          className="draft-edit-btn"
                          disabled={confirmingMsgId === msg.id}
                          onClick={() => sendMessage('আমার কিছু তথ্য পরিবর্তন করতে চাই')}
                        >
                          তথ্য বদলান
                        </button>
                      </div>
                    </div>
                  )}

                  {/* ✅ Suggested Doctor Cards */}
                  {msg.doctors && msg.doctors.length > 0 && (
                    <div style={{ marginTop: '6px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {msg.doctors.map((docObj) => {
                        const specialtyText = docObj.specialty || docObj.spec || '';
                        const workplaceText = docObj.workplace || docObj.inst || '';
                        const hasSchedule =
                          (docObj.days && docObj.days.length > 0) ||
                          (docObj.oneTimeDates && docObj.oneTimeDates.length > 0) ||
                          Boolean(docObj.timeText);
                        const canViewProfile = Boolean(docObj.id && !docObj.isOneTime);

                        return (
                          <div key={docObj.id} className="doctor-chat-card">
                            <div className="doctor-chat-header">
                              {docObj.imageUrl ? (
                                <img
                                  src={docObj.imageUrl}
                                  alt={docObj.name}
                                  className="doctor-chat-img"
                                  loading="lazy"
                                />
                              ) : (
                                <div className="doctor-chat-placeholder">
                                  <Stethoscope size={22} />
                                </div>
                              )}
                              <div className="doctor-chat-info">
                                <h4>{docObj.name}</h4>
                                {docObj.deptName && (
                                  <span className="doctor-chat-dept-badge">{docObj.deptName}</span>
                                )}
                                {specialtyText && specialtyText !== docObj.deptName && (
                                  <p className="doctor-chat-spec">{specialtyText}</p>
                                )}
                              </div>
                            </div>

                            {(docObj.quals || workplaceText) && (
                              <div className="doctor-chat-meta">
                                {docObj.quals && (
                                  <div className="doctor-chat-meta-row quals">
                                    <Award size={13} color="#0d9488" />
                                    <span>{docObj.quals}</span>
                                  </div>
                                )}
                                {workplaceText && (
                                  <div className="doctor-chat-meta-row workplace">
                                    <Building2 size={13} color="#64748b" />
                                    <span>{workplaceText}</span>
                                  </div>
                                )}
                              </div>
                            )}

                            {hasSchedule && (
                              <div className="doctor-chat-schedule">
                                {docObj.days?.length > 0 ? (
                                  <div className="doctor-chat-schedule-row">
                                    <CalendarDays size={13} />
                                    <span>{docObj.days.join(', ')}</span>
                                  </div>
                                ) : docObj.oneTimeDates?.length > 0 ? (
                                  <div className="doctor-chat-schedule-row">
                                    <CalendarDays size={13} />
                                    <span>
                                      বিশেষ চেম্বার:{' '}
                                      {docObj.oneTimeDates.map(formatDateReadableBn).join(', ')}
                                    </span>
                                  </div>
                                ) : null}
                                {docObj.timeText && (
                                  <div className="doctor-chat-schedule-row time">
                                    <Clock size={13} />
                                    <span>{docObj.timeText}</span>
                                  </div>
                                )}
                              </div>
                            )}

                            <div className="doctor-chat-actions">
                              {canViewProfile && (
                                <button
                                  type="button"
                                  className="doctor-chat-profile-btn"
                                  onClick={() => {
                                    setIsOpen(false);
                                    navigate(`/dr/${encodeURIComponent(docObj.id)}`);
                                  }}
                                >
                                  <ExternalLink size={13} /> প্রোফাইল দেখুন
                                </button>
                              )}
                              <button
                                type="button"
                                className="doctor-chat-btn"
                                onClick={() => openQuickBookingForDoctor(docObj)}
                              >
                                <CalendarPlus size={14} /> সিরিয়াল দিন
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="chat-message bot">
                <div className="chat-avatar">
                  <HeartHandshake size={16} />
                </div>
                <TypingIndicator />
              </div>
            )}
          </div>

          <div className="quick-actions">
            {latestQuickReplies.map((label, idx) => (
              <button
                key={`${label}_${idx}`}
                type="button"
                className="quick-chip"
                onClick={() => sendMessage(label)}
                disabled={isLoading}
              >
                {label}
              </button>
            ))}
          </div>

          <form className="chat-input-area" onSubmit={handleSubmit}>
            <button
              type="button"
              className={`chat-action-btn ${isListening ? 'listening' : ''}`}
              onClick={toggleVoiceInput}
              title={isListening ? 'শোনা বন্ধ করুন' : 'মুখে বাংলায় বলুন'}
              aria-label="বাংলা ভয়েস ইনপুট"
            >
              {isListening ? <MicOff size={18} /> : <Mic size={18} />}
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isListening ? 'বলুন, আমি শুনছি...' : 'স্যার/ম্যাডাম, আপনার প্রশ্ন লিখুন...'}
              disabled={isLoading}
              autoComplete="off"
            />
            <button
              type="submit"
              className="chat-send-btn"
              disabled={!input.trim() || isLoading}
              aria-label="মেসেজ পাঠান"
            >
              {isLoading ? (
                <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
              ) : (
                <Send size={17} />
              )}
            </button>
          </form>
        </div>
      )}

      {showTooltip && !isOpen && !isDragging && !fabPos && (
        <div className="chat-popup" onClick={handleOpenChat}>
          <strong>আল-আফিয়াহ কেয়ার 😊</strong>
          <br />
          আসসালামু আলাইকুম স্যার/ম্যাডাম! ডাক্তার খুঁজছেন বা সিরিয়াল নেবেন?
        </div>
      )}

      {isDragging && !isOpen && (
        <div className="chat-trash-backdrop" aria-hidden="true">
          <div className={`chat-trash-zone ${isOverTrash ? 'active' : ''}`}>
            <Trash2 size={26} />
          </div>
          <span className={`chat-trash-label ${isOverTrash ? 'active' : ''}`}>
            {isOverTrash ? 'সরাতে ছেড়ে দিন' : 'সরাতে এখানে আনুন'}
          </span>
        </div>
      )}

      {!isOpen && (
        <button
          type="button"
          className={`chat-fab ${isDragging ? 'dragging' : ''} ${isOverTrash ? 'over-trash' : ''}`}
          style={
            fabPos
              ? {
                  left: `${fabPos.x}px`,
                  top: `${fabPos.y}px`,
                  right: 'auto',
                  bottom: 'auto',
                }
              : undefined
          }
          onPointerDown={handleFabPointerDown}
          onPointerMove={handleFabPointerMove}
          onPointerUp={(e) => finishFabPointer(e, false)}
          onPointerCancel={(e) => finishFabPointer(e, true)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleOpenChat();
            }
          }}
          title="ট্যাপ করে চ্যাট করুন · টেনে সরান বা নিচে ফেলে লুকান"
          aria-label="চ্যাট খুলুন"
        >
          <MessageCircle size={24} aria-hidden="true" />
          {hasUnread && !isDragging && <span className="chat-badge" aria-hidden="true">1</span>}
        </button>
      )}
    </>
  );
}
