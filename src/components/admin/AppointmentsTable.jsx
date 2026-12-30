// src/components/admin/AppointmentsTable.jsx
// ==================================================
// 📋 AppointmentsTable — With Date Filter + Confirm Modal
// ==================================================
// ✅ Responsive: hides low-priority columns on small screens
// ✅ departments + panels props for EditBookingModal
// ✅ Location column: Booking location + Check-in location
// ✅ Clickable location → Google Maps directions
// ✅ UPDATED: Pending status shows Confirm, Check-in & Complete in dropdown
// ✅ NEW: Chamber OFF badge for today's bookings
// ✅ NEW: Chatbot source badge (🤖 AI চ্যাটবট) + source filter
// ==================================================
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { AppointmentsTableSkeleton } from '../ui/SkeletonScreens';
import {
  CheckCircle,
  XCircle,
  UserCheck,
  Archive,
  Trash2,
  Clock,
  Stethoscope,
  LayoutList,
  Undo2,
  Eye,
  Search,
  Edit2,
  Save,
  X,
  ArrowUpDown,
  Printer,
  XCircle as XCircleIcon,
  QrCode,
  Calendar,
  Filter,
  MapPin,
  Ban,
  Star,
  Ticket,
} from 'lucide-react';
import { db, doc, getDoc, updateDoc } from '../../firebase';
import {
  getBDTodayString,
  normalizeBookingDate,
  normalizeAppointmentStatus,
  getBDPresetRange,
  formatDateDDMMYYYY,
} from '../../utils/bdDate';
import { useHospital } from '../../context/HospitalContext';
import { usePermission } from '../../context/PermissionContext';
import {
  invalidatePatientsCache,
  subscribeToPatients,
} from '../../services/patientService';
import {
  logActivity,
  LOG_MODULES,
  LOG_ACTIONS,
} from '../../services/activityLogService';
import ConfirmMessageModal from './ConfirmMessageModal';
import EditBookingModal from '../EditBookingModal';
import AppointmentTicketModal from './AppointmentTicketModal';
import { buildBestMapLink } from '../../utils/mapsLink';
import { subscribeToOffDoctors } from '../../services/doctorOverrideService';
import { openReviewRequestWhatsApp } from '../../services/reviewBoosterService';

// ==================================================
// ✅ Status Badge
// ==================================================
const StatusBadge = ({ status }) => {
  const styles = {
    pending: { bg: '#fef3c7', color: '#92400e', label: 'Pending' },
    confirmed: { bg: '#dbeafe', color: '#1e40af', label: 'Confirmed' },
    'checked-in': { bg: '#ede9fe', color: '#6d28d9', label: 'Checked-in' },
    completed: { bg: '#dcfce7', color: '#166534', label: 'Completed' },
    cancelled: { bg: '#fee2e2', color: '#991b1b', label: 'Cancelled' },
    'no-show': { bg: '#f3f4f6', color: '#4b5563', label: 'No-show' },
    archived: { bg: '#e5e7eb', color: '#374151', label: 'Archived' },
  };
  const style = styles[status] || styles.pending;
  return (
    <span
      style={{
        background: style.bg,
        color: style.color,
        padding: '4px 8px',
        borderRadius: '20px',
        fontSize: '11px',
        fontWeight: '700',
        whiteSpace: 'nowrap',
      }}
    >
      {style.label}
    </span>
  );
};

// ==================================================
// ✅ Chatbot Source Badge
// ==================================================
const SourceBadge = ({ source }) => {
  if (!source) return <span style={{ color: '#cbd5e1', fontSize: '11px' }}>—</span>;

  if (source === 'chatbot') {
    return (
      <span
        style={{
          background: '#e0f2fe',
          color: '#0369a1',
          padding: '2px 8px',
          borderRadius: '10px',
          fontSize: '10px',
          fontWeight: '700',
          display: 'inline-block',
          whiteSpace: 'nowrap',
        }}
      >
        🤖 AI চ্যাটবট
      </span>
    );
  }

  return (
    <span
      style={{
        background: '#f1f5f9',
        color: '#475569',
        padding: '2px 8px',
        borderRadius: '10px',
        fontSize: '10px',
        fontWeight: '600',
        display: 'inline-block',
        whiteSpace: 'nowrap',
      }}
    >
      {source}
    </span>
  );
};

// ==================================================
// ✅ Valid Status Transitions
// ==================================================
const validTransitions = {
  pending: ['confirmed', 'checked-in', 'completed', 'cancelled'],
  confirmed: ['checked-in', 'completed', 'cancelled', 'no-show', 'pending'],
  'checked-in': ['completed', 'confirmed', 'pending', 'cancelled', 'no-show'],
  completed: ['checked-in', 'confirmed', 'pending', 'cancelled', 'no-show'],
  cancelled: ['pending', 'confirmed', 'checked-in', 'no-show'],
  'no-show': ['pending', 'confirmed', 'checked-in', 'completed'],
  archived: [],
};

// ==================================================
// ✅ Action Button
// ==================================================
const ActionButton = ({ onClick, title, bg, icon }) => (
  <button
    onClick={onClick}
    title={title}
    style={{
      background: bg,
      color: '#fff',
      border: 'none',
      borderRadius: '5px',
      padding: '4px 6px',
      cursor: 'pointer',
      marginRight: '3px',
    }}
  >
    {icon}
  </button>
);

// ==================================================
// ✅ Referral Sources
// ==================================================
const REFERRAL_SOURCES = [
  'Walk-in / নিজে এসেছেন',
  'Refer Doctor',
  'Facebook',
  'Google',
  'Campaign / Medical Camp',
  'আত্মীয়/বন্ধু',
  'অন্যান্য',
];

// ==================================================
// ✅ Shared Date Preset Helpers (100% synced with Overview)
// ==================================================
const getDateRange = (preset) => getBDPresetRange(preset);

// ==================================================
// ✅ Patient Type Calculator (Instant + History-Aware — Never Stuck on 'লোড...')
// ==================================================
const normalizeMobileKey = (mobile = '') => {
  const bn = { '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9' };
  const digits = String(mobile || '')
    .replace(/[০-৯]/g, (d) => bn[d] || d)
    .replace(/\D/g, '');
  return digits.length >= 10 ? digits.slice(-10) : digits;
};

const calculatePatientType = (patient, appointment, appointmentsByMobile = null) => {
  if (!appointment) return 'নতুন';

  if (appointment.patientTypeOverride) {
    return appointment.patientTypeOverride;
  }

  const apptDate = normalizeBookingDate(appointment.bookingDate) || appointment.bookingDate || '';
  const doctorName = String(appointment.doctorName || '').trim();
  const doctorId = String(appointment.doctorId || '').trim();

  if (!apptDate || (!doctorName && !doctorId)) return 'নতুন';

  const priorDates = [];

  // 1) Check linked patient document visit history (if present)
  if (patient && Array.isArray(patient.visits)) {
    patient.visits.forEach((v) => {
      const vDate = normalizeBookingDate(v?.date) || String(v?.date || '');
      if (vDate && vDate < apptDate && v?.doctorName === doctorName) {
        priorDates.push(vDate);
      }
    });
  }

  // 2) Cross-check earlier bookings from the appointments list by mobile + doctor
  if (appointmentsByMobile) {
    const mobileKey = normalizeMobileKey(appointment.mobile);
    const sameMobileAppts = mobileKey ? appointmentsByMobile.get(mobileKey) || [] : [];
    sameMobileAppts.forEach((prev) => {
      if (!prev || prev.id === appointment.id || prev.isArchived === true) return;
      if (String(prev.status || '').toLowerCase() === 'cancelled') return;
      const sameDoc =
        (doctorId && prev.doctorId && String(prev.doctorId) === doctorId) ||
        (doctorName && String(prev.doctorName || '').trim() === doctorName);
      if (!sameDoc) return;
      const pDate = normalizeBookingDate(prev.bookingDate) || String(prev.bookingDate || '');
      if (pDate && pDate < apptDate) {
        priorDates.push(pDate);
      }
    });
  }

  if (priorDates.length === 0) return 'নতুন';

  priorDates.sort((a, b) => b.localeCompare(a));
  const lastDate = priorDates[0];
  const diffMs = Math.abs(new Date(apptDate).getTime() - new Date(lastDate).getTime());
  if (Number.isNaN(diffMs)) return 'ফলোআপ';
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  return diffDays <= 7 ? 'রিপোর্ট' : 'ফলোআপ';
};

// ==================================================
// ✅ Location Cell — Clickable → Google Maps directions
// ==================================================
const LocationCell = ({ appt }) => {
  const hasCheckIn =
    appt.checkInLocation &&
    appt.checkInLocationSummary &&
    appt.checkInLocationSummary !== 'Location not captured' &&
    appt.checkInLocationSummary !== 'Unknown Location';

  const hasBooking =
    appt.bookingLocation &&
    appt.bookingLocationSummary &&
    appt.bookingLocationSummary !== 'Location not captured' &&
    appt.bookingLocationSummary !== 'Unknown Location';

  if (!hasCheckIn && !hasBooking) {
    return <span style={{ color: '#cbd5e1', fontSize: '11px' }}>—</span>;
  }

  const mapLink = buildBestMapLink(appt);
  const canClick = !!mapLink;

  const locationData = hasCheckIn
    ? {
        type: 'checkin',
        summary: appt.checkInLocationSummary,
        loc: appt.checkInLocation,
        distanceKm:
          appt.checkInDistanceKm ?? appt.checkInLocation?.distanceKm,
        distanceText:
          appt.checkInDistanceText ?? appt.checkInLocation?.distanceText,
        distanceCategory:
          appt.checkInDistanceCategory ??
          appt.checkInLocation?.distanceCategory,
      }
    : {
        type: 'booking',
        summary: appt.bookingLocationSummary,
        loc: appt.bookingLocation,
        distanceKm:
          appt.bookingDistanceKm ?? appt.bookingLocation?.distanceKm,
        distanceText:
          appt.bookingDistanceText ?? appt.bookingLocation?.distanceText,
        distanceCategory:
          appt.bookingDistanceCategory ??
          appt.bookingLocation?.distanceCategory,
      };

  return renderLocationInfo({
    ...locationData,
    mapLink,
    canClick,
    patientName: appt.name,
  });
};

// ==================================================
// ✅ Helper: Render location info (clickable)
// ==================================================
const renderLocationInfo = ({
  type,
  summary,
  loc,
  distanceKm,
  distanceText,
  distanceCategory,
  mapLink,
  canClick,
  patientName,
}) => {
  const distanceColor =
    distanceCategory === 'near'      ? '#16a34a' :
    distanceCategory === 'local'     ? '#0891b2' :
    distanceCategory === 'district'  ? '#d97706' :
    distanceCategory === 'far'       ? '#ea580c' :
    distanceCategory === 'very-far'  ? '#dc2626' :
                                        '#94a3b8';

  const isCheckin = type === 'checkin';

  const handleClick = (e) => {
    e.stopPropagation(); 
    if (canClick && mapLink) {
      window.open(mapLink, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div
      style={{
        lineHeight: '1.3',
        minWidth: '140px',
        cursor: canClick ? 'pointer' : 'default',
        padding: '4px 6px',
        margin: '-4px -6px',
        borderRadius: '6px',
        transition: 'background 0.15s ease',
      }}
      onClick={handleClick}
      onMouseEnter={(e) => {
        if (canClick) {
          e.currentTarget.style.background = '#f0f9ff';
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = 'transparent';
      }}
      title={
        canClick
          ? `Click to see direction from hospital to ${patientName || 'patient'}`
          : ''
      }
    >
      <div
        style={{
          display: 'inline-block',
          background: isCheckin ? '#ede9fe' : '#dbeafe',
          color: isCheckin ? '#6d28d9' : '#1e40af',
          padding: '1px 7px',
          borderRadius: '8px',
          fontSize: '9.5px',
          fontWeight: '700',
          marginBottom: '3px',
          whiteSpace: 'nowrap',
        }}
      >
        {isCheckin ? '📍 Check-in' : '📝 Booked'}
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          color: '#0891b2',
          fontWeight: '700',
          fontSize: '11.5px',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          maxWidth: '160px',
        }}
        title={summary}
      >
        <MapPin size={11} style={{ flexShrink: 0 }} />
        <span
          style={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {summary}
        </span>
      </div>

      {distanceText && distanceText !== '—' && distanceKm !== null && distanceKm !== undefined && (
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '3px',
            marginTop: '3px',
            background: `${distanceColor}15`,
            color: distanceColor,
            padding: '2px 8px',
            borderRadius: '10px',
            fontSize: '10.5px',
            fontWeight: '700',
            border: `1px solid ${distanceColor}30`,
            whiteSpace: 'nowrap',
          }}
          title={
            canClick
              ? 'Click to open Google Maps directions'
              : `Distance from hospital: ${distanceText}`
          }
        >
          🚗 {distanceText}
          {canClick && (
            <span style={{ marginLeft: '3px', fontSize: '9px', opacity: 0.7 }}>
              ↗
            </span>
          )}
        </div>
      )}

      {loc?.latitude && loc?.longitude && (
        <div
          style={{
            fontSize: '10px',
            color: '#94a3b8',
            marginTop: '2px',
            fontFamily: 'monospace',
            whiteSpace: 'nowrap',
          }}
          title={`Lat: ${loc.latitude}, Lng: ${loc.longitude}`}
        >
          {loc.latitude.toFixed(4)}, {loc.longitude.toFixed(4)}
        </div>
      )}

      {(loc?.deviceType || loc?.browser) && (
        <div
          style={{
            fontSize: '10px',
            color: '#64748b',
            marginTop: '2px',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            flexWrap: 'wrap',
          }}
        >
          {loc.deviceType && (
            <span
              style={{
                background: '#f1f5f9',
                padding: '1px 6px',
                borderRadius: '8px',
                fontWeight: '600',
              }}
            >
              {loc.deviceType}
            </span>
          )}
          {loc.browser && <span style={{ color: '#94a3b8' }}>{loc.browser}</span>}
        </div>
      )}

      {canClick && (
        <div
          style={{
            fontSize: '9.5px',
            color: '#0891b2',
            marginTop: '3px',
            display: 'flex',
            alignItems: 'center',
            gap: '3px',
            fontWeight: '600',
          }}
        >
          🗺️ ক্লিক করুন — রাস্তা দেখুন
        </div>
      )}
    </div>
  );
};

// ==================================================
// ✅ MAIN COMPONENT
// ==================================================
export default function AppointmentsTable({
  appointments,
  onStatusChange,
  onArchive,
  onRestore,
  onPermanentDelete,
  isArchivedView,
  user,
  marketingTeam = [],
  onAppointmentsChange,
  departments = [],
  panels = [],
  externalFilter = null,
}) {
  const { currentHospital } = useHospital();
  const hospitalId = currentHospital?.id;
  const { can } = usePermission();

  const todayStr = getBDTodayString();
  const [offDoctorIdsToday, setOffDoctorIdsToday] = useState(new Set());

  useEffect(() => {
    if (!hospitalId) return;
    const unsub = subscribeToOffDoctors(hospitalId, todayStr, (ids) => setOffDoctorIdsToday(ids));
    return () => unsub();
  }, [hospitalId, todayStr]);

  const [screenWidth, setScreenWidth] = useState(
    typeof window !== 'undefined' ? window.innerWidth : 1400
  );

  useEffect(() => {
    const handleResize = () => setScreenWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isSmallScreen = screenWidth < 1024;
  const isMobile = screenWidth < 768;

  const [viewMode, setViewMode] = useState('list');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewDetails, setViewDetails] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});
  const [patientTypes, setPatientTypes] = useState({});
  const [allPatients, setAllPatients] = useState({});
  const [updatingPatient, setUpdatingPatient] = useState(null);
  const [updatingHighlight, setUpdatingHighlight] = useState(null);
  const [sortOrder, setSortOrder] = useState('desc');

  const [datePreset, setDatePreset] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const [confirmModalAppt, setConfirmModalAppt] = useState(null);
  const [editBookingModalAppt, setEditBookingModalAppt] = useState(null);
  const [ticketModalAppt, setTicketModalAppt] = useState(null);

  const userModifiedRef = useRef(new Set());
  const [initialLoadDone, setInitialLoadDone] = useState(false);

  const [filterOfficer, setFilterOfficer] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDoctor, setFilterDoctor] = useState('all');
  // ✅ নতুন: Chatbot/Website সোর্স ফিল্টার
  const [filterSource, setFilterSource] = useState('all');

  // ✅ Sync drill-down filters triggered from Overview KPI / Status / Doctor clicks
  useEffect(() => {
    if (!externalFilter?.nonce) return;
    setSearchTerm(externalFilter.search || '');
    setFilterStatus(externalFilter.status || 'all');
    setFilterDoctor(externalFilter.doctor || 'all');
    setFilterSource(externalFilter.source || 'all');
    setFilterOfficer('all');
    if (externalFilter.datePreset) {
      setDatePreset(externalFilter.datePreset);
      if (externalFilter.datePreset === 'all') {
        setStartDate('');
        setEndDate('');
      } else if (externalFilter.datePreset === 'custom') {
        setStartDate(externalFilter.startDate || '');
        setEndDate(externalFilter.endDate || '');
      } else {
        const range = getBDPresetRange(externalFilter.datePreset);
        setStartDate(range.start);
        setEndDate(range.end);
      }
    }
  }, [externalFilter]);

  const canView = can('booking.view');
  const canEdit = can('booking.edit');
  const canStatusChange = can('booking.status_change');
  const canPatientTypeChange = can('booking.patient_type_change');
  const canMarketingAssign = can('booking.marketing_assignment');
  const canReferralEdit = can('booking.referral_edit');
  const canPrint = can('booking.print');
  const canQR = can('booking.qr_view');
  const canArchive = can('booking.archive');
  const canRestore = can('archive.restore');
  const canPermanentDelete = can('archive.delete');

  const applyDatePreset = (preset) => {
    setDatePreset(preset);
    if (preset === 'all') {
      setStartDate('');
      setEndDate('');
    } else if (preset === 'custom') {
      return;
    } else {
      const range = getDateRange(preset);
      setStartDate(range.start);
      setEndDate(range.end);
    }
  };

  const uniqueDoctors = useMemo(() => {
    const doctors = new Set();
    appointments.forEach((a) => {
      if (a.doctorName) doctors.add(a.doctorName);
    });
    return ['all', ...Array.from(doctors)];
  }, [appointments]);

  const uniqueStatuses = [
    'all',
    'pending',
    'confirmed',
    'checked-in',
    'completed',
    'cancelled',
    'no-show',
  ];

  // ==================================================
  // ✅ Filtering logic (filterSource সহ + dependency array-তে যোগ)
  // ==================================================
  const filteredAppointments = useMemo(() => {
    let filtered = appointments;

    if (startDate && endDate) {
      filtered = filtered.filter((a) => {
        const apptDate = normalizeBookingDate(a.bookingDate);
        if (!apptDate) return false;
        return apptDate >= startDate && apptDate <= endDate;
      });
    } else if (startDate) {
      filtered = filtered.filter((a) => {
        const apptDate = normalizeBookingDate(a.bookingDate);
        return apptDate && apptDate >= startDate;
      });
    } else if (endDate) {
      filtered = filtered.filter((a) => {
        const apptDate = normalizeBookingDate(a.bookingDate);
        return apptDate && apptDate <= endDate;
      });
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (a) =>
          (a.name?.toLowerCase().includes(term) || '') ||
          (a.mobile?.toLowerCase().includes(term) || '') ||
          String(a.serialNo || '').includes(term) ||
          (a.doctorName?.toLowerCase().includes(term) || '') ||
          (a.id?.toLowerCase().includes(term) || '') ||
          (a.checkInLocationSummary?.toLowerCase().includes(term) || '') ||
          (a.bookingLocationSummary?.toLowerCase().includes(term) || '')
      );
    }

    if (filterOfficer !== 'all') {
      filtered = filtered.filter((a) => a.marketingOfficer === filterOfficer);
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter((a) => normalizeAppointmentStatus(a.status) === filterStatus);
    }

    // ✅ Source filter (chatbot / website)
    if (filterSource !== 'all') {
      if (filterSource === 'website') {
        filtered = filtered.filter((a) => !a.source || a.source === 'website');
      } else {
        filtered = filtered.filter((a) => a.source === filterSource);
      }
    }

    if (filterDoctor !== 'all') {
      filtered = filtered.filter((a) => a.doctorName === filterDoctor);
    }

    filtered = [...filtered].sort((a, b) => {
      if (isArchivedView) {
        const timeA = a.archivedAt?.toDate?.().getTime?.() || (a.archivedAt ? new Date(a.archivedAt).getTime() : 0);
        const timeB = b.archivedAt?.toDate?.().getTime?.() || (b.archivedAt ? new Date(b.archivedAt).getTime() : 0);
        return sortOrder === 'desc' ? timeB - timeA : timeA - timeB;
      }
      const timeA = a.createdAt?.toDate ? a.createdAt.toDate().getTime() : a.timestamp ? new Date(a.timestamp).getTime() : 0;
      const timeB = b.createdAt?.toDate ? b.createdAt.toDate().getTime() : b.timestamp ? new Date(b.timestamp).getTime() : 0;
      return sortOrder === 'desc' ? timeB - timeA : timeA - timeB;
    });

    return filtered;
  }, [
    appointments,
    startDate,
    endDate,
    searchTerm,
    filterOfficer,
    filterStatus,
    filterDoctor,
    filterSource, // ✅ যোগ করা হয়েছে
    sortOrder,
    isArchivedView,
  ]);

  useEffect(() => {
    if (appointments.length > 0) {
      setInitialLoadDone(true);
      return;
    }
    const timer = setTimeout(() => setInitialLoadDone(true), 800);
    return () => clearTimeout(timer);
  }, [appointments]);

  useEffect(() => {
    if (!hospitalId) return;
    invalidatePatientsCache();

    const unsub = subscribeToPatients(
      hospitalId,
      (patients) => {
        const map = {};
        (patients || []).forEach((p) => {
          map[p.id] = p;
        });
        setAllPatients(map);
      },
      (error) => {
        console.error('❌ Patients subscription error:', error);
      }
    );

    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, [hospitalId]);

  const appointmentsByMobile = useMemo(() => {
    const map = new Map();
    (appointments || []).forEach((a) => {
      const key = normalizeMobileKey(a?.mobile);
      if (!key) return;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(a);
    });
    return map;
  }, [appointments]);

  useEffect(() => {
    if (!filteredAppointments.length) return;

    const types = {};
    for (const appt of filteredAppointments) {
      if (appt.patientTypeOverride) {
        types[appt.id] = appt.patientTypeOverride;
        continue;
      }
      if (userModifiedRef.current.has(appt.id)) continue;

      const patient = appt.patientId ? allPatients[appt.patientId] : null;
      types[appt.id] = calculatePatientType(patient, appt, appointmentsByMobile);
    }

    setPatientTypes((prev) => ({ ...prev, ...types }));
  }, [filteredAppointments, allPatients, appointmentsByMobile]);

  const handleRowClick = async (apptId) => {
    if (!hospitalId) return;
    const appt = appointments.find((a) => a.id === apptId);
    if (!appt || !appt.isNew || updatingHighlight) return;
    try {
      setUpdatingHighlight(apptId);
      await updateDoc(doc(db, 'hospitals', hospitalId, 'appointments', apptId), {
        isNew: false,
      });
    } catch (error) {
      console.error('Error removing highlight:', error);
    } finally {
      setUpdatingHighlight(null);
    }
  };

 const handleOpenConfirmModal = async (appt) => {
  if (!canStatusChange) {
    alert('❌ আপনার status পরিবর্তন করার permission নেই।');
    return;
  }
  if (!hospitalId) {
    alert('হাসপাতাল আইডি পাওয়া যায়নি!');
    return;
  }
  try {
    // ✅ ফায়ারস্টোর থেকে সর্বশেষ ডেটা নিয়ে আসা
    const apptRef = doc(db, 'hospitals', hospitalId, 'appointments', appt.id);
    const apptSnap = await getDoc(apptRef);
    if (apptSnap.exists()) {
      setConfirmModalAppt({ id: apptSnap.id, ...apptSnap.data() });
    } else {
      setConfirmModalAppt(appt);
    }
  } catch (err) {
    console.error('Error fetching latest appointment:', err);
    setConfirmModalAppt(appt);
  }
};

const handleConfirmSuccess = async () => {
  try {
    if (onAppointmentsChange) {
      await onAppointmentsChange();
    }
  } catch (err) {
    console.error('Refresh error:', err);
  }
};

  const handleOpenEditBookingModal = (appt) => {
    if (!canEdit && !canStatusChange) {
      alert('❌ আপনার বুকিং পরিবর্তন করার permission নেই।');
      return;
    }
    if (appt.status === 'completed' || appt.status === 'cancelled') {
      alert('❌ সম্পন্ন বা বাতিল করা বুকিং পরিবর্তন করা যায় না।');
      return;
    }
    setEditBookingModalAppt(appt);
  };

    const handleEditBookingSuccess = async (updatedData) => {
    // ✅ প্যারেন্টকে রিফ্রেশ করতে বলুন
    if (onAppointmentsChange) {
      await onAppointmentsChange();
    }

    // ✅ যদি কনফার্ম মডাল খোলা থাকে, তবে তার ডেটা আপডেট করুন
    if (confirmModalAppt && updatedData) {
      setConfirmModalAppt({
        ...confirmModalAppt,
        ...updatedData,
      });
    }
  };

  const handleManualCategoryChange = async (
    appointmentId,
    patientId,
    newCategory
  ) => {
    if (!canPatientTypeChange) {
      alert('❌ আপনার রোগীর টাইপ পরিবর্তন করার permission নেই।');
      return;
    }
    if (!hospitalId) {
      alert('হাসপাতাল আইডি পাওয়া যায়নি!');
      return;
    }

    const oldCategory = patientTypes[appointmentId] || '—';
    const appointment = appointments.find((a) => a.id === appointmentId);

    if (!appointment) {
      alert('অ্যাপয়েন্টমেন্ট পাওয়া যায়নি।');
      return;
    }

    userModifiedRef.current.add(appointmentId);
    setTimeout(() => {
      userModifiedRef.current.delete(appointmentId);
    }, 8000);

    setPatientTypes((prev) => ({ ...prev, [appointmentId]: newCategory }));

    try {
      setUpdatingPatient(appointmentId);
      const now = new Date().toISOString();

      const appointmentRef = doc(
        db,
        'hospitals',
        hospitalId,
        'appointments',
        appointmentId
      );

      await updateDoc(appointmentRef, {
        patientTypeOverride: newCategory,
        patientTypeOverrideAt: now,
        patientTypeOverrideBy: user?.uid || user?.id || null,
      });

      if (patientId) {
        try {
          const patientRef = doc(db, 'hospitals', hospitalId, 'patients', patientId);
          const patientSnap = await getDoc(patientRef);

          if (patientSnap.exists()) {
            const patient = patientSnap.data();
            let visits = Array.isArray(patient.visits) ? [...patient.visits] : [];
            const doctorName = appointment.doctorName || '';

            if (doctorName) {
              if (newCategory === 'নতুন') {
                visits = visits.filter((v) => v.doctorName !== doctorName);
              } else if (newCategory === 'রিপোর্ট') {
                const doctorVisits = visits.filter((v) => v.doctorName === doctorName);
                if (doctorVisits.length === 0) {
                  const yesterday = new Date();
                  yesterday.setDate(yesterday.getDate() - 1);
                  visits.push({
                    doctorName,
                    date: yesterday.toISOString().split('T')[0],
                  });
                }
              } else if (newCategory === 'ফলোআপ') {
                const doctorVisits = visits.filter((v) => v.doctorName === doctorName);
                if (doctorVisits.length === 0) {
                  const eightDaysAgo = new Date();
                  eightDaysAgo.setDate(eightDaysAgo.getDate() - 8);
                  visits.push({
                    doctorName,
                    date: eightDaysAgo.toISOString().split('T')[0],
                  });
                }
              }

              await updateDoc(patientRef, { visits, updatedAt: now });
              invalidatePatientsCache();
            }
          }
        } catch (patientErr) {
          console.warn('⚠️ Patient update failed (non-critical):', patientErr);
        }
      }

      try {
        await logActivity({
          hospitalId,
          module: LOG_MODULES.BOOKING,
          action: LOG_ACTIONS.PATIENT_TYPE_CHANGE,
          recordId: appointmentId,
          description: `${appointment.name || 'রোগী'} এর ধরন পরিবর্তন: ${oldCategory} → ${newCategory}`,
          oldValue: oldCategory,
          newValue: newCategory,
          user,
        });
      } catch (logErr) {
        console.error('Patient type log error:', logErr);
      }

      if (onAppointmentsChange) {
        try {
          await onAppointmentsChange();
        } catch (e) {
          console.error(e);
        }
      }
    } catch (error) {
      console.error('❌ Error updating patient category:', error);
      alert('রোগীর টাইপ পরিবর্তন করতে সমস্যা হয়েছে: ' + error.message);
      setPatientTypes((prev) => ({ ...prev, [appointmentId]: oldCategory }));
    } finally {
      setUpdatingPatient(null);
    }
  };

  const resetFilters = () => {
    setSearchTerm('');
    setFilterOfficer('all');
    setFilterStatus('all');
    setFilterDoctor('all');
    setFilterSource('all'); // ✅ যোগ করা হয়েছে
    setDatePreset('all');
    setStartDate('');
    setEndDate('');
  };

   const startEdit = (appt) => {
    if (!canEdit && !canReferralEdit && !canMarketingAssign) {
      alert('❌ আপনার edit permission নেই।');
      return;
    }
    setEditingId(appt.id);
    setEditData({
      referralSource: appt.referralSource || '',
      marketingOfficer: appt.marketingOfficer || '',
      marketingOfficerId: appt.marketingOfficerId || '',
      remarks: appt.remarks || '', // ✅ রিমার্কস ঠিকমতো সেট হচ্ছে
    });
  };

    const saveEdit = async (id) => {
    if (!hospitalId) {
      alert('হাসপাতাল আইডি পাওয়া যায়নি!');
      return;
    }
    const oldAppt = appointments.find((a) => a.id === id);
    if (!oldAppt) {
      alert('অ্যাপয়েন্টমেন্ট পাওয়া যায়নি');
      return;
    }

    try {
      const updates = {};

      // ✅ Referral Source এবং Remarks আপডেট
      if (canReferralEdit) {
        if ((oldAppt.referralSource || '') !== (editData.referralSource || '')) {
          updates.referralSource = editData.referralSource;
        }
        if ((oldAppt.remarks || '') !== (editData.remarks || '')) {
          updates.remarks = editData.remarks;
        }
      }

      // ✅ Marketing Officer আপডেট
      if (canMarketingAssign) {
        const oldOffId = oldAppt.marketingOfficerId || '';
        const newOffId = editData.marketingOfficerId || '';
        if (oldOffId !== newOffId) {
          updates.marketingOfficer = editData.marketingOfficer;
          updates.marketingOfficerId = newOffId || null;
        }
      }

      if (Object.keys(updates).length === 0) {
        setEditingId(null);
        return;
      }

      // ✅ ফায়ারস্টোরে আপডেট
      await updateDoc(doc(db, 'hospitals', hospitalId, 'appointments', id), updates);

      // ✅ লোকাল স্টেট আপডেট করা (যাতে রিফ্রেশ ছাড়াই দেখা যায়)
      setEditingId(null);

      // ✅ প্যারেন্টকে রিফ্রেশ করতে বলুন
      if (onAppointmentsChange) {
        try {
          await onAppointmentsChange();
        } catch (e) {
          console.error(e);
        }
      }

      alert('✅ আপডেট সফল হয়েছে!');
    } catch (error) {
      console.error('Save edit error:', error);
      alert('আপডেট করতে সমস্যা হয়েছে।');
    }
  };

  const cancelEdit = () => setEditingId(null);

  const handleDropdownChange = (id, newStatus) => {
    if (!canStatusChange) {
      alert('❌ আপনার status পরিবর্তন করার permission নেই।');
      return;
    }

    if (newStatus === 'confirmed') {
      const appt = filteredAppointments.find((a) => a.id === id);
      if (appt) {
        handleOpenConfirmModal(appt);
      }
      return;
    }

    const appt = filteredAppointments.find((a) => a.id === id);
    if (appt) {
      if (
        validTransitions[appt.status] &&
        validTransitions[appt.status].includes(newStatus)
      ) {
        onStatusChange(id, newStatus);
      } else {
        alert('Invalid Status Transition!');
      }
    }
  };

  const printDoctorWise = (doctorName, patients) => {
    if (!canPrint) {
      alert('❌ আপনার print করার permission নেই।');
      return;
    }
    const printWindow = window.open('', '_blank', 'width=1000,height=800');
    if (!printWindow) {
      alert('পপ-আপ ব্লকার সক্রিয় থাকতে পারে।');
      return;
    }

    const sortedPatients = [...patients].sort(
      (a, b) => Number(a.serialNo) - Number(b.serialNo)
    );

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <title>${doctorName} - রোগীর তালিকা</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: "Tiro Bangla", 'Hind Siliguri', 'Noto Sans Bengali', Arial, sans-serif; padding: 30px; background: #fff; color: #1e293b; }
            .print-header { text-align: center; margin-bottom: 25px; border-bottom: 2px solid #1c5fa8; padding-bottom: 15px; }
            .print-header h1 { color: #1c5fa8; font-size: 24px; margin-bottom: 5px; }
            .print-header .sub { color: #475569; font-size: 14px; }
            .print-date { text-align: right; font-size: 13px; color: #64748b; margin-bottom: 15px; }
            table { width: 100%; border-collapse: collapse; font-size: 14px; }
            th { background: #1c5fa8; color: #fff; padding: 10px 12px; text-align: left; font-weight: 700; }
            td { padding: 8px 12px; border-bottom: 1px solid #e2e8f0; }
            tr:nth-child(even) { background: #f8fafc; }
            .footer { margin-top: 20px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 15px; }
          </style>
        </head>
        <body>
          <div style="text-align:right;margin-bottom:15px;">
            <button onclick="window.print()" style="padding:8px 20px;background:#1c5fa8;color:#fff;border:none;border-radius:6px;cursor:pointer;font-size:14px;">🖨️ প্রিন্ট করুন</button>
            <button onclick="window.close()" style="padding:8px 20px;background:#e2e8f0;color:#1e293b;border:none;border-radius:6px;cursor:pointer;font-size:14px;margin-left:10px;">বন্ধ করুন</button>
          </div>
          <div class="print-header">
            <h1>${doctorName}</h1>
            <div class="sub">রোগীর বুকিং তালিকা</div>
          </div>
          <div class="print-date">প্রিন্ট তারিখ: ${new Date().toLocaleString('bn-BD')}</div>
          <table>
            <thead><tr><th>সিরিয়াল</th><th>রোগীর নাম</th><th>মোবাইল</th><th>বুকিং তারিখ</th><th>স্ট্যাটাস</th></tr></thead>
            <tbody>
              ${sortedPatients
                .map(
                  (appt) => `
                <tr>
                  <td>${appt.serialNo || '-'}</td>
                  <td>${appt.name || '-'}</td>
                  <td>${appt.mobile || '-'}</td>
                  <td>${formatDateDDMMYYYY(appt.bookingDate) || '-'}</td>
                  <td>${appt.status || 'pending'}</td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
          <div class="footer">মোট রোগী: ${sortedPatients.length} জন</div>
        </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
  };

  const doctorWiseData = {};
  filteredAppointments.forEach((appt) => {
    const doctorName = appt.doctorName || 'Unknown Doctor';
    if (!doctorWiseData[doctorName])
      doctorWiseData[doctorName] = { dept: appt.doctorDept || '', patients: [] };
    doctorWiseData[doctorName].patients.push(appt);
  });

  const handleShowQR = (appointmentId) => {
    if (!canQR) {
      alert('❌ আপনার QR কোড দেখার permission নেই।');
      return;
    }
    if (!appointmentId) {
      alert('অ্যাপয়েন্টমেন্ট আইডি পাওয়া যায়নি');
      return;
    }
    const url = `${window.location.origin}/checkin/${appointmentId}`;
    window.open(url, '_blank');
  };

  const renderActions = (appt) => {
    const actions = [];

    actions.push(
      <ActionButton
        key="view"
        onClick={() => setViewDetails(appt)}
        title="বিস্তারিত দেখুন"
        bg="#64748b"
        icon={<Eye size={13} />}
      />
    );

    actions.push(
      <ActionButton
        key="ticket-png"
        onClick={() => setTicketModalAppt(appt)}
        title="ডাক্তার বুকিং টিকেট (PNG)"
        bg="#064e73"
        icon={<Ticket size={13} />}
      />
    );

    if (isArchivedView) {
      if (canRestore) {
        actions.push(
          <ActionButton
            key="restore"
            onClick={() => onRestore(appt.id)}
            title="Restore করুন"
            bg="#2f9e52"
            icon={<Undo2 size={13} />}
          />
        );
      }
      if (canPermanentDelete) {
        actions.push(
          <ActionButton
            key="permadelete"
            onClick={() => onPermanentDelete(appt.id)}
            title="স্থায়ীভাবে মুছুন"
            bg="#dc2626"
            icon={<Trash2 size={13} />}
          />
        );
      }
      return actions;
    }

    const currentStatus = appt.status || 'pending';
    const nextStatuses = validTransitions[currentStatus] || [];

    if (
      (canEdit || canStatusChange) &&
      currentStatus !== 'completed' &&
      currentStatus !== 'cancelled'
    ) {
      actions.push(
        <ActionButton
          key="editBooking"
          onClick={() => handleOpenEditBookingModal(appt)}
          title="তারিখ/ডাক্তার পরিবর্তন করুন"
          bg="#0891b2"
          icon={<Calendar size={13} />}
        />
      );
    }

    if ((currentStatus === 'pending' || currentStatus === 'confirmed') && canQR) {
      actions.push(
        <ActionButton
          key="qr"
          onClick={() => handleShowQR(appt.id)}
          title="QR কোড দেখুন"
          bg="#8b5cf6"
          icon={<QrCode size={13} />}
        />
      );
    }

    if (currentStatus !== 'cancelled' && currentStatus !== 'no-show') {
      actions.push(
        <ActionButton
          key="reviewBooster"
          onClick={() =>
            openReviewRequestWhatsApp({
              mobile: appt.mobile || '',
              patientName: appt.name || appt.nameEn || '',
              doctorName: appt.doctorName || '',
              appointmentId: appt.id,
            })
          }
          title="⭐ ১-ক্লিক Google Review / ফিডব্যাক লিংক পাঠান (WhatsApp)"
          bg="#f59e0b"
          icon={<Star size={13} />}
        />
      );
    }

    if (canStatusChange) {
      if (currentStatus === 'pending') {
        actions.push(
          <ActionButton
            key="confirm"
            onClick={() => handleOpenConfirmModal(appt)}
            title="Confirm করুন (মেসেজ এডিটসহ)"
            bg="#3b82f6"
            icon={<CheckCircle size={13} />}
          />
        );
        actions.push(
          <ActionButton
            key="cancel"
            onClick={() => onStatusChange(appt.id, 'cancelled')}
            title="Cancel করুন"
            bg="#d97706"
            icon={<XCircle size={13} />}
          />
        );
      } else if (currentStatus === 'confirmed') {
        actions.push(
          <ActionButton
            key="checkin"
            onClick={() => onStatusChange(appt.id, 'checked-in')}
            title="Checked-in করুন"
            bg="#8b5cf6"
            icon={<UserCheck size={13} />}
          />
        );
        actions.push(
          <ActionButton
            key="cancel"
            onClick={() => onStatusChange(appt.id, 'cancelled')}
            title="Cancel করুন"
            bg="#d97706"
            icon={<XCircle size={13} />}
          />
        );
        actions.push(
          <ActionButton
            key="noshow"
            onClick={() => onStatusChange(appt.id, 'no-show')}
            title="No-show করুন"
            bg="#6b7280"
            icon={<Clock size={13} />}
          />
        );
      } else if (currentStatus === 'checked-in') {
        actions.push(
          <ActionButton
            key="complete"
            onClick={() => onStatusChange(appt.id, 'completed')}
            title="Completed করুন"
            bg="#22c55e"
            icon={<CheckCircle size={13} />}
          />
        );
      }
    }

    if (canArchive) {
      actions.push(
        <ActionButton
          key="archive"
          onClick={() => onArchive(appt.id)}
          title="আর্কাইভ করুন"
          bg="#d97706"
          icon={<Archive size={13} />}
        />
      );
    }

    if (canStatusChange && nextStatuses.length > 0) {
      actions.push(
        <select
          key="dropdown"
          value=""
          onChange={(e) => handleDropdownChange(appt.id, e.target.value)}
          style={{
            padding: '4px 6px',
            borderRadius: '5px',
            border: '1px solid #e2e8f0',
            fontSize: '11px',
            color: '#334155',
            background: '#ffffff',
          }}
        >
          <option value="" disabled>
            Set
          </option>
          {nextStatuses.map((status) => (
            <option key={status} value={status}>
              {status === 'checked-in'
                ? 'Check-in'
                : status === 'completed'
                ? 'Complete'
                : status === 'confirmed'
                ? 'Confirm'
                : status.replace('-', ' ')}
            </option>
          ))}
        </select>
      );
    }

    return actions;
  };

  if (!canView) {
    return (
      <div
        style={{
          background: '#fff',
          padding: '60px 20px',
          borderRadius: '10px',
          border: '1px solid #e2e8f0',
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: '64px', marginBottom: '16px' }}>🚫</div>
        <h3 style={{ color: '#dc2626', marginBottom: '8px' }}>Access Denied</h3>
        <p style={{ color: '#64748b' }}>
          আপনার বুকিং লিস্ট দেখার permission নেই।
        </p>
      </div>
    );
  }

  return (
    <div
      className={initialLoadDone ? 'content-fade-in' : ''}
      style={{
        background: '#ffffff',
        borderRadius: '10px',
        padding: isMobile ? '12px' : '20px',
        width: '100%',
        overflowX: 'auto',
        color: '#1f2937',
        boxSizing: 'border-box',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '15px',
          flexWrap: 'wrap',
          gap: '10px',
        }}
      >
        <div>
          <h3 style={{ margin: 0, color: '#1f2937', fontSize: isMobile ? '16px' : '20px' }}>
            {isArchivedView ? '📦 আর্কাইভ করা বুকিং' : 'রোগীর বুকিং লিস্ট'}
          </h3>
          {isArchivedView && (
            <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#64748b' }}>
              শুধুমাত্র আর্কাইভ করা বুকিংগুলো এখানে সংরক্ষিত থাকবে।
            </p>
          )}
        </div>
      </div>

      {/* Date Filter Section */}
      {!isArchivedView && (
        <div
          style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            padding: isMobile ? '12px' : '16px',
            marginBottom: '16px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '12px',
            }}
          >
            <Calendar size={14} color="#1c5fa8" />
            <strong style={{ fontSize: '12.5px', color: '#1e293b' }}>
              তারিখ অনুযায়ী ফিল্টার
            </strong>
          </div>

          <div
            style={{
              display: 'flex',
              gap: '8px',
              flexWrap: 'wrap',
              marginBottom: '12px',
            }}
          >
            {[
              { key: 'all', label: 'সব' },
              { key: 'today', label: 'আজ' },
              { key: 'yesterday', label: 'গতকাল' },
              { key: 'week', label: 'গত ৭ দিন' },
              { key: 'month', label: 'গত ৩০ দিন' },
              { key: 'this_month', label: 'চলতি মাস' },
              { key: 'year', label: 'গত ১ বছর' },
              { key: 'custom', label: 'কাস্টম' },
            ].map((p) => (
              <button
                key={p.key}
                onClick={() => applyDatePreset(p.key)}
                style={{
                  padding: '5px 11px',
                  background: datePreset === p.key ? '#1c5fa8' : '#fff',
                  color: datePreset === p.key ? '#fff' : '#334155',
                  border: '1px solid ' + (datePreset === p.key ? '#1c5fa8' : '#cbd5e1'),
                  borderRadius: '20px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: '600',
                }}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div
            style={{
              display: 'flex',
              gap: '10px',
              flexWrap: 'wrap',
              alignItems: 'center',
            }}
          >
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '11px',
                  fontWeight: '600',
                  color: '#64748b',
                  marginBottom: '4px',
                }}
              >
                শুরু তারিখ
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setDatePreset('custom');
                }}
                style={{
                  padding: '6px 10px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  fontSize: '13px',
                  background: '#fff',
                  color: '#1e293b',
                }}
              />
            </div>

            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '11px',
                  fontWeight: '600',
                  color: '#64748b',
                  marginBottom: '4px',
                }}
              >
                শেষ তারিখ
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setDatePreset('custom');
                }}
                style={{
                  padding: '6px 10px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  fontSize: '13px',
                  background: '#fff',
                  color: '#1e293b',
                }}
              />
            </div>

            {(startDate || endDate) && (
              <div
                style={{
                  background: '#dbeafe',
                  color: '#1e40af',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                📅{' '}
                {startDate && endDate
                  ? `${startDate} → ${endDate}`
                  : startDate
                  ? `${startDate} থেকে`
                  : `${endDate} পর্যন্ত`}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Filter Row */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          alignItems: 'center',
          flexWrap: 'wrap',
          marginBottom: '16px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: '#f1f5f9',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            height: '36px',
            padding: '0 12px',
            boxSizing: 'border-box',
          }}
        >
          <Search size={14} color="#64748b" />
          <input
            type="text"
            placeholder="নাম, মোবাইল, সিরিয়াল..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              border: 'none',
              background: 'transparent',
              outline: 'none',
              padding: 0,
              height: '100%',
              fontSize: '12.5px',
              width: '160px',
            }}
          />
        </div>

        {!isArchivedView && (
          <select
            value={filterOfficer}
            onChange={(e) => setFilterOfficer(e.target.value)}
            style={{
              height: '36px',
              padding: '0 12px',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              fontSize: '12.5px',
              background: '#fff',
              boxSizing: 'border-box',
            }}
          >
            <option value="all">সব অফিসার</option>
            {marketingTeam.map((m, idx) => {
              const name = typeof m === 'string' ? m : m.name;
              const key = typeof m === 'string' ? idx : m.id || idx;
              return (
                <option key={key} value={name}>
                  {name}
                </option>
              );
            })}
          </select>
        )}

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          style={{
            height: '36px',
            padding: '0 12px',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            fontSize: '12.5px',
            background: '#fff',
            boxSizing: 'border-box',
          }}
        >
          <option value="all">সব স্ট্যাটাস</option>
          {uniqueStatuses
            .filter((s) => s !== 'all')
            .map((s) => (
              <option key={s} value={s}>
                {s.replace('-', ' ')}
              </option>
            ))}
        </select>

        <select
          value={filterDoctor}
          onChange={(e) => setFilterDoctor(e.target.value)}
          style={{
            height: '36px',
            padding: '0 12px',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            fontSize: '12.5px',
            background: '#fff',
            boxSizing: 'border-box',
          }}
        >
          <option value="all">সব ডাক্তার</option>
          {uniqueDoctors
            .filter((d) => d !== 'all')
            .map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
        </select>

        {/* ✅ Source Filter Dropdown (chatbot / website) */}
        {!isArchivedView && (
          <select
            value={filterSource}
            onChange={(e) => setFilterSource(e.target.value)}
            style={{
              height: '36px',
              padding: '0 12px',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              fontSize: '12.5px',
              background: '#fff',
              boxSizing: 'border-box',
            }}
          >
            <option value="all">সব সোর্স</option>
            <option value="chatbot">🤖 AI চ্যাটবট</option>
            <option value="website">ওয়েবসাইট</option>
          </select>
        )}

        <button
          onClick={resetFilters}
          style={{
            height: '36px',
            padding: '0 12px',
            background: '#f1f5f9',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '12.5px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            boxSizing: 'border-box',
          }}
        >
          <XCircleIcon size={12} /> রিসেট
        </button>

        <button
          onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
          style={{
            height: '36px',
            padding: '0 12px',
            background: '#e2e8f0',
            border: '1px solid #cbd5e1',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '12.5px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            boxSizing: 'border-box',
          }}
        >
          <ArrowUpDown size={12} />{' '}
          {sortOrder === 'asc' ? 'পুরনো→নতুন' : 'নতুন→পুরনো'}
        </button>

        {!isArchivedView && (
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              background: '#f1f5f9',
              height: '36px',
              padding: '4px',
              borderRadius: '8px',
              boxSizing: 'border-box',
            }}
          >
            <button
              onClick={() => setViewMode('list')}
              style={{
                height: '28px',
                padding: '0 12px',
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer',
                background: viewMode === 'list' ? '#1c5fa8' : 'transparent',
                color: viewMode === 'list' ? '#fff' : '#475569',
                fontWeight: '600',
                fontSize: '12px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <LayoutList size={12} /> সাধারণ
            </button>
            <button
              onClick={() => setViewMode('doctor')}
              style={{
                height: '28px',
                padding: '0 12px',
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer',
                background: viewMode === 'doctor' ? '#1c5fa8' : 'transparent',
                color: viewMode === 'doctor' ? '#fff' : '#475569',
                fontWeight: '600',
                fontSize: '12px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <Stethoscope size={12} /> ডাক্তার ওয়াইজ
            </button>
          </div>
        )}
      </div>

      {/* Active Filter Indicators */}
      {(filterOfficer !== 'all' ||
        filterStatus !== 'all' ||
        filterDoctor !== 'all' ||
        filterSource !== 'all' ||
        searchTerm ||
        startDate ||
        endDate) && (
        <div
          style={{
            fontSize: '12px',
            color: '#64748b',
            marginBottom: '10px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            flexWrap: 'wrap',
          }}
        >
          <Filter size={12} />
          <span>ফিল্টার:</span>
          {startDate && (
            <span
              style={{
                background: '#dbeafe',
                padding: '2px 8px',
                borderRadius: '12px',
                color: '#1e40af',
                fontWeight: '600',
              }}
            >
              📅 {startDate}
              {endDate ? ` → ${endDate}` : ''}
            </span>
          )}
          {filterOfficer !== 'all' && (
            <span
              style={{
                background: '#eef1f7',
                padding: '2px 8px',
                borderRadius: '12px',
              }}
            >
              অফিসার: {filterOfficer}
            </span>
          )}
          {filterStatus !== 'all' && (
            <span
              style={{
                background: '#eef1f7',
                padding: '2px 8px',
                borderRadius: '12px',
              }}
            >
              স্ট্যাটাস: {filterStatus}
            </span>
          )}
          {filterDoctor !== 'all' && (
            <span
              style={{
                background: '#eef1f7',
                padding: '2px 8px',
                borderRadius: '12px',
              }}
            >
              ডাক্তার: {filterDoctor}
            </span>
          )}
          {/* ✅ Source filter indicator */}
          {filterSource !== 'all' && (
            <span
              style={{
                background: '#e0f2fe',
                padding: '2px 8px',
                borderRadius: '12px',
                color: '#0369a1',
                fontWeight: '600',
              }}
            >
              সোর্স: {filterSource === 'chatbot' ? '🤖 AI চ্যাটবট' : filterSource}
            </span>
          )}
          {searchTerm && (
            <span
              style={{
                background: '#eef1f7',
                padding: '2px 8px',
                borderRadius: '12px',
              }}
            >
              সার্চ: {searchTerm}
            </span>
          )}
          <span
            style={{
              marginLeft: '10px',
              fontWeight: '700',
              color: '#1c5fa8',
            }}
          >
            মোট: {filteredAppointments.length}টি
          </span>
        </div>
      )}

      {/* Table / Skeleton / Empty */}
      {!initialLoadDone ? (
        <AppointmentsTableSkeleton rows={isArchivedView ? 5 : 8} />
      ) : appointments.length === 0 ? (
        <div
          style={{
            padding: '40px 20px',
            textAlign: 'center',
            color: '#64748b',
          }}
        >
          {isArchivedView ? (
            <>
              <div style={{ fontSize: '48px', marginBottom: '12px' }}>📦</div>
              <p
                style={{
                  fontWeight: '600',
                  fontSize: '16px',
                  color: '#475569',
                }}
              >
                কোনো আর্কাইভ করা বুকিং নেই
              </p>
            </>
          ) : (
            <p>📭 এখনো কোনো অ্যাপয়েন্টমেন্ট নেই।</p>
          )}
        </div>
      ) : filteredAppointments.length === 0 ? (
        <div
          style={{
            padding: '40px 20px',
            textAlign: 'center',
            color: '#64748b',
            background: '#f8fafc',
            borderRadius: '10px',
            border: '1px dashed #cbd5e1',
          }}
        >
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>🔍</div>
          <p
            style={{
              fontWeight: '600',
              fontSize: '16px',
              color: '#475569',
            }}
          >
            এই ফিল্টারে কোনো বুকিং পাওয়া যায়নি
          </p>
          <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '6px' }}>
            তারিখ বা ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন।
          </p>
          <button
            onClick={resetFilters}
            style={{
              marginTop: '16px',
              padding: '8px 20px',
              background: '#1c5fa8',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '13px',
            }}
          >
            সব ফিল্টার রিসেট করুন
          </button>
        </div>
      ) : viewMode === 'list' || isArchivedView ? (
        // ============ LIST VIEW ============
        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              minWidth: isSmallScreen
                ? '700px'
                : isArchivedView
                ? '1000px'
                : '1150px',
              fontSize: isSmallScreen ? '11.5px' : '13px',
            }}
          >
            <thead>
              <tr
                style={{
                  background: '#eef1f7',
                  textAlign: 'left',
                  color: '#1f2937',
                }}
              >
                <th style={{ padding: '8px 6px', whiteSpace: 'nowrap' }}>সিরিয়াল</th>
                <th style={{ padding: '8px 6px' }}>নাম</th>
                {!isSmallScreen && <th style={{ padding: '8px 6px' }}>বয়স</th>}
                <th style={{ padding: '8px 6px', whiteSpace: 'nowrap' }}>মোবাইল</th>
                <th style={{ padding: '8px 6px', whiteSpace: 'nowrap' }}>বুকিং</th>
                <th style={{ padding: '8px 6px' }}>ডাক্তার</th>
                {!isSmallScreen && <th style={{ padding: '8px 6px' }}>রেফারেল</th>}
                {!isArchivedView && !isSmallScreen && (
                  <th style={{ padding: '8px 6px' }}>মার্কেটিং</th>
                )}
                <th style={{ padding: '8px 6px', whiteSpace: 'nowrap' }}>টাইপ</th>
                {!isArchivedView && !isSmallScreen && (
                  <th style={{ padding: '8px 6px' }}>রিমার্কস</th>
                )}
                {!isSmallScreen && (
                  <th style={{ padding: '8px 6px', whiteSpace: 'nowrap' }}>
                    সোর্স
                  </th>
                )}
                {!isSmallScreen && (
                  <th style={{ padding: '8px 6px', whiteSpace: 'nowrap' }}>
                    📍 Location
                  </th>
                )}

                <th style={{ padding: '8px 6px' }}>স্ট্যাটাস</th>
                {isArchivedView && !isSmallScreen && (
                  <th style={{ padding: '8px 6px', whiteSpace: 'nowrap' }}>আর্কাইভ</th>
                )}
                <th style={{ padding: '8px 6px' }}>অ্যাকশন</th>
              </tr>
            </thead>
            <tbody>
              {filteredAppointments.map((appt) => {
                const isEditing = editingId === appt.id;
                const patientType = appt.patientTypeOverride || patientTypes[appt.id] || 'নতুন';
                const isUpdating = updatingPatient === appt.id;
                const isNew = appt.isNew === true && !isArchivedView;
                const isOffToday = offDoctorIdsToday.has(appt.doctorId) && appt.bookingDate === todayStr;

                const archivedDate = appt.archivedAt?.toDate
                  ? appt.archivedAt.toDate().toLocaleDateString('bn-BD')
                  : appt.archivedAt
                  ? new Date(appt.archivedAt).toLocaleDateString('bn-BD')
                  : '-';

                return (
                  <tr
                    key={appt.id}
                    style={{
                      borderBottom: '1px solid #eee',
                      color: '#334155',
                      background: isNew ? '#f0fdf4' : 'transparent',
                      transition: 'background 0.3s ease',
                      cursor: isNew ? 'pointer' : 'default',
                    }}
                    onClick={() => isNew && handleRowClick(appt.id)}
                    title={isNew ? 'হাইলাইট সরাতে ক্লিক করুন' : ''}
                  >
                    <td style={{ padding: '8px 6px', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                      {appt.serialNo}
                      {isNew && (
                        <span
                          style={{
                            marginLeft: '4px',
                            fontSize: '9px',
                            color: '#16a34a',
                            fontWeight: 'normal',
                          }}
                        >
                          ●
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '8px 6px' }}>{appt.name}</td>
                    {!isSmallScreen && (
                      <td style={{ padding: '8px 6px' }}>{appt.age || '-'}</td>
                    )}
                    <td style={{ padding: '8px 6px', whiteSpace: 'nowrap' }}>
                      {appt.mobile}
                    </td>
                    <td style={{ padding: '8px 6px', whiteSpace: 'nowrap', fontSize: isSmallScreen ? '11px' : '13px' }}>
                      {formatDateDDMMYYYY(appt.bookingDate)}
                      <br />
                      <small style={{ color: '#64748b' }}>({appt.bookingDay})</small>
                    </td>
                    <td style={{ padding: '8px 6px' }}>
                      <div>{appt.doctorName}</div>
                      <small style={{ color: '#64748b' }}>{appt.doctorDept}</small>
                      {appt.doctorTime && (
                        <div>
                          <small
                            style={{
                              color: '#b45309',
                              fontWeight: '500',
                            }}
                          >
                            ⏱ {appt.doctorTime}
                          </small>
                        </div>
                      )}
                      {isOffToday && (
                        <div style={{ marginTop: 6, padding: '6px 10px', background: '#fef2f2', border: '1.5px solid #fca5a5', borderRadius: 8, fontSize: 11, color: '#991b1b', maxWidth: 220 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontWeight: 700, marginBottom: 2 }}>
                            <Ban size={11} /> আজ চেম্বার অফ
                          </div>
                          <div style={{ fontWeight: 400, fontSize: 10.5, lineHeight: 1.3 }}>পরবর্তী চেম্বারে দিন সিরিয়াল নিতে পারবেন</div>
                        </div>
                      )}
                    </td>

                    {!isSmallScreen && (
                      <td style={{ padding: '8px 6px' }}>
                        {isEditing && canReferralEdit && !isArchivedView ? (
                          <select
                            value={editData.referralSource}
                            onChange={(e) =>
                              setEditData({
                                ...editData,
                                referralSource: e.target.value,
                              })
                            }
                            style={{
                              padding: '4px',
                              border: '1px solid #cbd5e1',
                              borderRadius: '4px',
                              width: '100%',
                              fontSize: '11px',
                            }}
                          >
                            {REFERRAL_SOURCES.map((src) => (
                              <option key={src} value={src}>
                                {src}
                              </option>
                            ))}
                          </select>
                        ) : (
                          appt.referralSource || '-'
                        )}
                      </td>
                    )}

                    {!isArchivedView && !isSmallScreen && (
                      <td style={{ padding: '8px 6px' }}>
                        {isEditing && canMarketingAssign ? (
                          <select
                            value={editData.marketingOfficerId || ''}
                            onChange={(e) => {
                              const selectedId = e.target.value;
                              const officer = marketingTeam.find((m) => {
                                const id = typeof m === 'string' ? m : m.id || m.name;
                                return id === selectedId;
                              });
                              const officerName = officer
                                ? typeof officer === 'string'
                                  ? officer
                                  : officer.name
                                : '';
                              setEditData({
                                ...editData,
                                marketingOfficerId: selectedId || '',
                                marketingOfficer: officerName,
                              });
                            }}
                            style={{
                              padding: '4px',
                              border: '1px solid #cbd5e1',
                              borderRadius: '4px',
                              width: '100%',
                              fontSize: '11px',
                            }}
                          >
                            <option value="">নির্বাচন করুন</option>
                            {marketingTeam.map((m, idx) => {
                              const name = typeof m === 'string' ? m : m.name;
                              const id = typeof m === 'string' ? m : m.id || m.name;
                              const key = typeof m === 'string' ? idx : m.id || idx;
                              return (
                                <option key={key} value={id}>
                                  {name}
                                </option>
                              );
                            })}
                          </select>
                        ) : (
                          <span style={{ fontWeight: '500' }}>
                            {appt.marketingOfficer || (
                              <span style={{ color: '#94a3b8' }}>-</span>
                            )}
                          </span>
                        )}
                      </td>
                    )}

                    <td style={{ padding: '8px 6px' }}>
                      {canPatientTypeChange && !isArchivedView ? (
                        <select
                          value={patientType}
                          onChange={(e) =>
                            handleManualCategoryChange(
                              appt.id,
                              appt.patientId,
                              e.target.value
                            )
                          }
                          disabled={isUpdating}
                          style={{
                            padding: '4px 8px',
                            borderRadius: '24px',
                            fontSize: '11px',
                            fontWeight: '600',
                            border: '1px solid #e2e8f0',
                            background:
                              patientType === 'নতুন'
                                ? '#dcfce7'
                                : patientType === 'রিপোর্ট'
                                ? '#fef3c7'
                                : patientType === 'ফলোআপ'
                                ? '#dbeafe'
                                : '#f1f5f9',
                            color:
                              patientType === 'নতুন'
                                ? '#166534'
                                : patientType === 'রিপোর্ট'
                                ? '#92400e'
                                : patientType === 'ফলোআপ'
                                ? '#1e40af'
                                : '#64748b',
                            cursor: isUpdating ? 'not-allowed' : 'pointer',
                            minWidth: '80px',
                            outline: 'none',
                          }}
                        >
                          <option value="নতুন">নতুন</option>
                          <option value="রিপোর্ট">রিপোর্ট</option>
                          <option value="ফলোআপ">ফলোআপ</option>
                        </select>
                      ) : (
                        <span
                          style={{
                            background:
                              patientType === 'নতুন'
                                ? '#dcfce7'
                                : patientType === 'রিপোর্ট'
                                ? '#fef3c7'
                                : patientType === 'ফলোআপ'
                                ? '#dbeafe'
                                : '#f1f5f9',
                            color:
                              patientType === 'নতুন'
                                ? '#166534'
                                : patientType === 'রিপোর্ট'
                                ? '#92400e'
                                : patientType === 'ফলোআপ'
                                ? '#1e40af'
                                : '#64748b',
                            padding: '3px 10px',
                            borderRadius: '24px',
                            fontSize: '11px',
                            fontWeight: '600',
                            whiteSpace: 'nowrap',
                            display: 'inline-block',
                          }}
                        >
                          {patientType}
                        </span>
                      )}
                    </td>

                    {!isArchivedView && !isSmallScreen && (
                      <td style={{ padding: '8px 6px', minWidth: '120px' }}>
                        {isEditing && canReferralEdit ? (
                          <div
                            style={{
                              display: 'flex',
                              gap: '4px',
                              alignItems: 'center',
                            }}
                          >
                            <input
                              type="text"
                              value={editData.remarks || ''}
                              onChange={(e) =>
                                setEditData({
                                  ...editData,
                                  remarks: e.target.value,
                                })
                              }
                              placeholder="রিমার্কস"
                              style={{
                                padding: '3px 6px',
                                border: '1px solid #cbd5e1',
                                borderRadius: '4px',
                                flex: '1',
                                fontSize: '11px',
                                width: '80px',
                              }}
                            />
                            <button
                              onClick={() => saveEdit(appt.id)}
                              style={{
                                background: '#22c55e',
                                color: '#fff',
                                border: 'none',
                                borderRadius: '4px',
                                padding: '3px 6px',
                                cursor: 'pointer',
                              }}
                            >
                              <Save size={12} />
                            </button>
                            <button
                              onClick={cancelEdit}
                              style={{
                                background: '#ef4444',
                                color: '#fff',
                                border: 'none',
                                borderRadius: '4px',
                                padding: '3px 6px',
                                cursor: 'pointer',
                              }}
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ) : (
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                            }}
                          >
                            <span style={{ fontSize: '11px' }}>
                              {appt.remarks || '-'}
                            </span>
                            {(canEdit || canReferralEdit || canMarketingAssign) && (
                              <button
                                onClick={() => startEdit(appt)}
                                style={{
                                  background: 'transparent',
                                  border: 'none',
                                  cursor: 'pointer',
                                  color: '#64748b',
                                }}
                              >
                                <Edit2 size={12} />
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    )}

                    {/* ✅ Source Column (chatbot/website) */}
                    {!isSmallScreen && (
                      <td style={{ padding: '8px 6px', whiteSpace: 'nowrap' }}>
                        <SourceBadge source={appt.source} />
                      </td>
                    )}

                    {!isSmallScreen && (
                      <td
                        style={{
                          padding: '8px 6px',
                          minWidth: '140px',
                          maxWidth: '200px',
                          verticalAlign: 'top',
                        }}
                      >
                        <LocationCell appt={appt} />
                      </td>
                    )}

                    <td style={{ padding: '8px 6px' }}>
                      <StatusBadge status={appt.status || 'pending'} />
                    </td>

                    {isArchivedView && !isSmallScreen && (
                      <td
                        style={{
                          padding: '8px 6px',
                          fontSize: '11px',
                          color: '#64748b',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {archivedDate}
                      </td>
                    )}

                    <td
                      style={{
                        padding: '8px 6px',
                        display: 'flex',
                        gap: '3px',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        minWidth: '140px',
                      }}
                    >
                      {renderActions(appt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        // ============ DOCTOR-WISE VIEW ============
        <div>
          {Object.keys(doctorWiseData).length === 0 ? (
            <div
              style={{
                padding: '20px',
                textAlign: 'center',
                color: '#64748b',
              }}
            >
              কোনো বুকিং পাওয়া যায়নি
            </div>
          ) : (
            Object.entries(doctorWiseData).map(([doctorName, info]) => (
              <div
                key={doctorName}
                style={{
                  marginBottom: '20px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    background: '#f8fafc',
                    padding: '10px 12px',
                    borderBottom: '1px solid #e2e8f0',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '8px',
                  }}
                >
                  <strong style={{ color: '#1c5fa8', fontSize: '14px' }}>
                    {doctorName}
                  </strong>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span
                      style={{
                        background: '#0d9488',
                        color: '#fff',
                        padding: '3px 10px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: '700',
                      }}
                    >
                      মোট: {info.patients.length} জন
                    </span>
                    {canPrint && (
                      <button
                        onClick={() => printDoctorWise(doctorName, info.patients)}
                        style={{
                          background: '#1c5fa8',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '6px',
                          padding: '3px 10px',
                          cursor: 'pointer',
                          fontSize: '12px',
                          fontWeight: '600',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        <Printer size={13} /> প্রিন্ট
                      </button>
                    )}
                  </span>
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table
                    style={{
                      width: '100%',
                      borderCollapse: 'collapse',
                      minWidth: isSmallScreen ? '650px' : '900px',
                      fontSize: isSmallScreen ? '11.5px' : '13px',
                    }}
                  >
                    <thead>
                      <tr
                        style={{
                          background: '#f1f5f9',
                          textAlign: 'left',
                          fontSize: '12px',
                        }}
                      >
                        <th style={{ padding: '6px 8px' }}>সিরিয়াল</th>
                        <th style={{ padding: '6px 8px' }}>নাম</th>
                        {!isSmallScreen && <th style={{ padding: '6px 8px' }}>বয়স</th>}
                        <th style={{ padding: '6px 8px' }}>মোবাইল</th>
                        <th style={{ padding: '6px 8px' }}>তারিখ</th>
                        {!isSmallScreen && <th style={{ padding: '6px 8px' }}>রেফারেল</th>}
                        {!isSmallScreen && <th style={{ padding: '6px 8px' }}>অফিসার</th>}
                        <th style={{ padding: '6px 8px' }}>টাইপ</th>
                        {!isSmallScreen && <th style={{ padding: '6px 8px' }}>রিমার্কস</th>}
                        {!isSmallScreen && <th style={{ padding: '6px 8px' }}>সোর্স</th>}
                        <th style={{ padding: '6px 8px' }}>স্ট্যাটাস</th>
                        <th style={{ padding: '6px 8px' }}>অ্যাকশন</th>
                      </tr>
                    </thead>
                    <tbody>
                      {info.patients.map((appt) => {
                        const patientType = appt.patientTypeOverride || patientTypes[appt.id] || 'নতুন';
                        const isUpdating = updatingPatient === appt.id;
                        const isNew = appt.isNew === true;

                        return (
                          <tr
                            key={appt.id}
                            style={{
                              borderBottom: '1px solid #eee',
                              fontSize: isSmallScreen ? '11.5px' : '13px',
                              background: isNew ? '#f0fdf4' : 'transparent',
                            }}
                          >
                            <td style={{ padding: '6px 8px', fontWeight: 'bold' }}>
                              {appt.serialNo}
                            </td>
                            <td style={{ padding: '6px 8px' }}>{appt.name}</td>
                            {!isSmallScreen && (
                              <td style={{ padding: '6px 8px' }}>{appt.age || '-'}</td>
                            )}
                            <td style={{ padding: '6px 8px', whiteSpace: 'nowrap' }}>
                              {appt.mobile}
                            </td>
                            <td style={{ padding: '6px 8px', whiteSpace: 'nowrap' }}>
                              {formatDateDDMMYYYY(appt.bookingDate)}
                            </td>
                            {!isSmallScreen && (
                              <td style={{ padding: '6px 8px' }}>
                                {appt.referralSource || '-'}
                              </td>
                            )}
                            {!isSmallScreen && (
                              <td style={{ padding: '6px 8px' }}>
                                {appt.marketingOfficer || '-'}
                              </td>
                            )}
                            <td style={{ padding: '6px 8px' }}>
                              {canPatientTypeChange && !isArchivedView ? (
                                <select
                                  value={patientType}
                                  onChange={(e) =>
                                    handleManualCategoryChange(
                                      appt.id,
                                      appt.patientId,
                                      e.target.value
                                    )
                                  }
                                  disabled={isUpdating}
                                  style={{
                                    padding: '3px 6px',
                                    borderRadius: '4px',
                                    fontSize: '11px',
                                    fontWeight: '600',
                                    border: '1px solid #cbd5e1',
                                    background:
                                      patientType === 'নতুন'
                                        ? '#dcfce7'
                                        : patientType === 'রিপোর্ট'
                                        ? '#fef3c7'
                                        : patientType === 'ফলোআপ'
                                        ? '#dbeafe'
                                        : '#f1f5f9',
                                    color:
                                      patientType === 'নতুন'
                                        ? '#166534'
                                        : patientType === 'রিপোর্ট'
                                        ? '#92400e'
                                        : patientType === 'ফলোআপ'
                                        ? '#1e40af'
                                        : '#64748b',
                                    cursor: isUpdating ? 'not-allowed' : 'pointer',
                                    minWidth: '70px',
                                  }}
                                >
                                  <option value="নতুন">নতুন</option>
                                  <option value="রিপোর্ট">রিপোর্ট</option>
                                  <option value="ফলোআপ">ফলোআপ</option>
                                </select>
                              ) : (
                                <span
                                  style={{
                                    background:
                                      patientType === 'নতুন'
                                        ? '#dcfce7'
                                        : patientType === 'রিপোর্ট'
                                        ? '#fef3c7'
                                        : patientType === 'ফলোআপ'
                                        ? '#dbeafe'
                                        : '#f1f5f9',
                                    color:
                                      patientType === 'নতুন'
                                        ? '#166534'
                                        : patientType === 'রিপোর্ট'
                                        ? '#92400e'
                                        : patientType === 'ফলোআপ'
                                        ? '#1e40af'
                                        : '#64748b',
                                    padding: '3px 8px',
                                    borderRadius: '20px',
                                    fontSize: '11px',
                                    fontWeight: '600',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  {patientType}
                                </span>
                              )}
                            </td>
                            {!isSmallScreen && (
                              <td style={{ padding: '6px 8px' }}>
                                {appt.remarks || '-'}
                              </td>
                            )}
                            {!isSmallScreen && (
                              <td style={{ padding: '6px 8px', whiteSpace: 'nowrap' }}>
                                <SourceBadge source={appt.source} />
                              </td>
                            )}
                            <td style={{ padding: '6px 8px' }}>
                              <StatusBadge status={appt.status || 'pending'} />
                            </td>
                            <td
                              style={{
                                padding: '6px 8px',
                                display: 'flex',
                                gap: '3px',
                                flexWrap: 'wrap',
                              }}
                            >
                              {renderActions(appt)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ============ Details Modal ============ */}
      {viewDetails && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
          onClick={() => setViewDetails(null)}
        >
          <div
            style={{
              background: '#fff',
              borderRadius: '12px',
              maxWidth: '540px',
              width: '100%',
              padding: isMobile ? '16px' : '24px',
              position: 'relative',
              maxHeight: '85vh',
              overflowY: 'auto',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setViewDetails(null)}
              style={{
                position: 'absolute',
                top: '15px',
                right: '15px',
                background: '#f1f5f9',
                border: 'none',
                borderRadius: '50%',
                width: '30px',
                height: '30px',
                cursor: 'pointer',
                fontWeight: 'bold',
              }}
            >
              ✕
            </button>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                borderBottom: '1px solid #e2e8f0',
                paddingBottom: '10px',
                marginBottom: '14px',
                paddingRight: '38px',
                flexWrap: 'wrap',
              }}
            >
              <h3
                style={{
                  margin: 0,
                  color: '#1c5fa8',
                  fontSize: '16px',
                }}
              >
                {isArchivedView ? '📦 আর্কাইভকৃত বুকিং বিস্তারিত' : 'রোগীর বিস্তারিত তথ্য'}
              </h3>
              <button
                type="button"
                onClick={() => setTicketModalAppt(viewDetails)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: '#04253e',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '7px 12px',
                  fontSize: '12px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  boxShadow: '0 2px 8px rgba(4, 37, 62, 0.18)',
                }}
              >
                <Ticket size={14} />
                <span>বুকিং টিকেট (PNG)</span>
              </button>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
                gap: '12px',
                fontSize: '13px',
              }}
            >
              <div>
                <strong>নাম:</strong>
                <br />
                <span style={{ fontWeight: '700' }}>{viewDetails.name}</span>
              </div>
              <div>
                <strong>বয়স:</strong>
                <br />
                <span style={{ fontWeight: '700' }}>{viewDetails.age || '-'}</span>
              </div>
              <div>
                <strong>মোবাইল:</strong>
                <br />
                <span style={{ fontWeight: '700' }}>{viewDetails.mobile}</span>
              </div>
              <div>
                <strong>লিঙ্গ:</strong>
                <br />
                <span style={{ fontWeight: '700' }}>{viewDetails.gender || '-'}</span>
              </div>
              <div style={{ gridColumn: isMobile ? 'auto' : '1 / -1' }}>
                <strong>ঠিকানা:</strong>
                <br />
                <span style={{ fontWeight: '700' }}>{viewDetails.address || '-'}</span>
              </div>
              <div>
                <strong>বুকিং তারিখ:</strong>
                <br />
                <span style={{ fontWeight: '700' }}>
                  {formatDateDDMMYYYY(viewDetails.bookingDate)} ({viewDetails.bookingDay})
                </span>
              </div>
              <div>
                <strong>সিরিয়াল:</strong>
                <br />
                <span style={{ fontWeight: '700' }}>{viewDetails.serialNo}</span>
              </div>
              <div>
                <strong>ডাক্তার:</strong>
                <br />
                <span style={{ fontWeight: '700' }}>{viewDetails.doctorName}</span>
              </div>
              <div>
                <strong>বিভাগ:</strong>
                <br />
                <span style={{ fontWeight: '700' }}>{viewDetails.doctorDept}</span>
              </div>
              <div>
                <strong>সময়:</strong>
                <br />
                <span style={{ fontWeight: '700' }}>
                  {viewDetails.doctorTime || '-'}
                </span>
              </div>
              <div>
                <strong>রেফারেল সোর্স:</strong>
                <br />
                <span style={{ fontWeight: '700' }}>
                  {viewDetails.referralSource || '-'}
                </span>
              </div>
              {viewDetails.referredDoctorName && (
                <div style={{ gridColumn: isMobile ? 'auto' : '1 / -1' }}>
                  <strong>রেফারিং ডাক্তার:</strong>
                  <br />
                  <span style={{ fontWeight: '700' }}>
                    {viewDetails.referredDoctorName}
                  </span>
                </div>
              )}
              <div>
                <strong>মার্কেটিং অফিসার:</strong>
                <br />
                <span style={{ fontWeight: '700' }}>
                  {viewDetails.marketingOfficer || '-'}
                </span>
              </div>
              {/* ✅ Booking Source */}
              <div>
                <strong>বুকিং সোর্স:</strong>
                <br />
                <SourceBadge source={viewDetails.source} />
              </div>
              <div style={{ gridColumn: isMobile ? 'auto' : '1 / -1' }}>
                <strong>রোগীর টাইপ:</strong>
                <br />
                <span style={{ fontWeight: '700' }}>
                  {viewDetails.patientTypeOverride ||
                    patientTypes[viewDetails.id] ||
                    'অজানা'}
                </span>
              </div>
              <div style={{ gridColumn: isMobile ? 'auto' : '1 / -1' }}>
                <strong>রিমার্কস:</strong>
                <br />
                <span style={{ fontWeight: '700' }}>{viewDetails.remarks || '-'}</span>
              </div>
              {viewDetails.confirmNote && (
                <div style={{ gridColumn: isMobile ? 'auto' : '1 / -1' }}>
                  <strong style={{ color: '#d97706' }}>📌 কনফার্ম নোট:</strong>
                  <br />
                  <span style={{ fontWeight: '700', color: '#92400e' }}>
                    {viewDetails.confirmNote}
                  </span>
                </div>
              )}

              {/* ✅ Booking Location Details */}
              {viewDetails.bookingLocation && (
                <div
                  style={{
                    gridColumn: isMobile ? 'auto' : '1 / -1',
                    marginTop: '8px',
                    borderTop: '1px solid #e2e8f0',
                    paddingTop: '12px',
                  }}
                >
                  <strong
                    style={{
                      color: '#1e40af',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <MapPin size={14} /> Booking Location
                  </strong>

                  <div
                    style={{
                      marginTop: '10px',
                      background: '#eff6ff',
                      borderRadius: '8px',
                      padding: '12px 14px',
                      fontSize: '12.5px',
                      lineHeight: '1.8',
                    }}
                  >
                    {viewDetails.bookingLocationSummary &&
                      viewDetails.bookingLocationSummary !== 'Location not captured' && (
                        <div style={{ marginBottom: '6px' }}>
                          <strong style={{ color: '#1c5fa8', fontSize: '13px' }}>
                            🌍 {viewDetails.bookingLocationSummary}
                          </strong>
                        </div>
                      )}

                    {viewDetails.bookingLocation.latitude && (
                      <div>
                        <strong>GPS:</strong>{' '}
                        <code
                          style={{
                            background: '#fff',
                            padding: '1px 6px',
                            borderRadius: '3px',
                            fontSize: '11px',
                          }}
                        >
                          {viewDetails.bookingLocation.latitude.toFixed(5)},{' '}
                          {viewDetails.bookingLocation.longitude.toFixed(5)}
                        </code>
                        {viewDetails.bookingLocation.accuracy && (
                          <span
                            style={{
                              color: '#64748b',
                              fontSize: '11px',
                              marginLeft: '6px',
                            }}
                          >
                            (±{viewDetails.bookingLocation.accuracy}m)
                          </span>
                        )}
                      </div>
                    )}

                    {viewDetails.bookingLocation.fullAddress && (
                      <div>
                        <strong>ঠিকানা:</strong>{' '}
                        <span style={{ color: '#334155' }}>
                          {viewDetails.bookingLocation.fullAddress}
                        </span>
                      </div>
                    )}

                    {viewDetails.bookingDistanceText &&
                      viewDetails.bookingDistanceText !== '—' && (
                        <div style={{ marginTop: '6px' }}>
                          <strong>🚗 Distance from Hospital:</strong>{' '}
                          <span
                            style={{
                              background: '#dcfce7',
                              color: '#166534',
                              padding: '2px 10px',
                              borderRadius: '12px',
                              fontWeight: '700',
                              fontSize: '12px',
                            }}
                          >
                            {viewDetails.bookingDistanceText}
                          </span>
                        </div>
                      )}

                    {viewDetails.bookingLocation.deviceType && (
                      <div
                        style={{
                          marginTop: '6px',
                          paddingTop: '6px',
                          borderTop: '1px dashed #bfdbfe',
                        }}
                      >
                        <strong>📱 Device:</strong>{' '}
                        {viewDetails.bookingLocation.deviceType}
                        {viewDetails.bookingLocation.browser &&
                          ` · ${viewDetails.bookingLocation.browser}`}
                        {viewDetails.bookingLocation.os &&
                          ` · ${viewDetails.bookingLocation.os}`}
                      </div>
                    )}

                    {viewDetails.bookingLocation.capturedAt && (
                      <div
                        style={{
                          fontSize: '11px',
                          color: '#94a3b8',
                          marginTop: '4px',
                        }}
                      >
                        🕒 Booked:{' '}
                        {new Date(
                          viewDetails.bookingLocation.capturedAt
                        ).toLocaleString('bn-BD')}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ✅ Check-in Location Details */}
              {viewDetails.checkInLocation && (
                <div
                  style={{
                    gridColumn: isMobile ? 'auto' : '1 / -1',
                    marginTop: '8px',
                    borderTop: '1px solid #e2e8f0',
                    paddingTop: '12px',
                  }}
                >
                  <strong
                    style={{
                      color: '#0891b2',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <MapPin size={14} /> Check-in Location
                  </strong>

                  <div
                    style={{
                      marginTop: '10px',
                      background: '#f0f9ff',
                      borderRadius: '8px',
                      padding: '12px 14px',
                      fontSize: '12.5px',
                      lineHeight: '1.8',
                    }}
                  >
                    {viewDetails.checkInLocationSummary &&
                      viewDetails.checkInLocationSummary !== 'Location not captured' && (
                        <div style={{ marginBottom: '6px' }}>
                          <strong style={{ color: '#1c5fa8', fontSize: '13px' }}>
                            🌍 {viewDetails.checkInLocationSummary}
                          </strong>
                        </div>
                      )}

                    {viewDetails.checkInLocation.latitude && (
                      <div>
                        <strong>GPS:</strong>{' '}
                        <code
                          style={{
                            background: '#fff',
                            padding: '1px 6px',
                            borderRadius: '3px',
                            fontSize: '11px',
                          }}
                        >
                          {viewDetails.checkInLocation.latitude.toFixed(5)},{' '}
                          {viewDetails.checkInLocation.longitude.toFixed(5)}
                        </code>
                        {viewDetails.checkInLocation.accuracy && (
                          <span
                            style={{
                              color: '#64748b',
                              fontSize: '11px',
                              marginLeft: '6px',
                            }}
                          >
                            (±{viewDetails.checkInLocation.accuracy}m)
                          </span>
                        )}
                      </div>
                    )}

                    {viewDetails.checkInLocation.fullAddress && (
                      <div>
                        <strong>ঠিকানা:</strong>{' '}
                        <span style={{ color: '#334155' }}>
                          {viewDetails.checkInLocation.fullAddress}
                        </span>
                      </div>
                    )}

                    {viewDetails.checkInDistanceText &&
                      viewDetails.checkInDistanceText !== '—' && (
                        <div style={{ marginTop: '6px' }}>
                          <strong>🚗 Distance from Hospital:</strong>{' '}
                          <span
                            style={{
                              background: '#dcfce7',
                              color: '#166534',
                              padding: '2px 10px',
                              borderRadius: '12px',
                              fontWeight: '700',
                              fontSize: '12px',
                            }}
                          >
                            {viewDetails.checkInDistanceText}
                          </span>
                        </div>
                      )}

                    {viewDetails.checkInLocation.deviceType && (
                      <div
                        style={{
                          marginTop: '6px',
                          paddingTop: '6px',
                          borderTop: '1px dashed #bae6fd',
                        }}
                      >
                        <strong>📱 Device:</strong>{' '}
                        {viewDetails.checkInLocation.deviceType}
                        {viewDetails.checkInLocation.browser &&
                          ` · ${viewDetails.checkInLocation.browser}`}
                        {viewDetails.checkInLocation.os &&
                          ` · ${viewDetails.checkInLocation.os}`}
                      </div>
                    )}

                    {viewDetails.checkInLocation.capturedAt && (
                      <div
                        style={{
                          fontSize: '11px',
                          color: '#94a3b8',
                          marginTop: '4px',
                        }}
                      >
                        🕒 Checked-in:{' '}
                        {new Date(
                          viewDetails.checkInLocation.capturedAt
                        ).toLocaleString('bn-BD')}
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div style={{ gridColumn: isMobile ? 'auto' : '1 / -1' }}>
                <strong>স্ট্যাটাস:</strong>
                <br />
                <StatusBadge status={viewDetails.status || 'pending'} />
              </div>

              {isArchivedView && (
                <>
                  <div
                    style={{
                      gridColumn: isMobile ? 'auto' : '1 / -1',
                      marginTop: '8px',
                      borderTop: '1px solid #e2e8f0',
                      paddingTop: '12px',
                    }}
                  >
                    <strong style={{ color: '#d97706' }}>📦 আর্কাইভ তথ্য</strong>
                  </div>
                  <div>
                    <strong>আর্কাইভের তারিখ:</strong>
                    <br />
                    <span style={{ fontWeight: '700' }}>
                      {viewDetails.archivedAt?.toDate
                        ? viewDetails.archivedAt.toDate().toLocaleString('bn-BD')
                        : viewDetails.archivedAt
                        ? new Date(viewDetails.archivedAt).toLocaleString('bn-BD')
                        : '-'}
                    </span>
                  </div>
                  <div>
                    <strong>আর্কাইভ করেছেন:</strong>
                    <br />
                    <span style={{ fontWeight: '700' }}>
                      {viewDetails.archivedByName || viewDetails.archivedBy || '-'}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Confirm Message Modal */}
      {confirmModalAppt && (
        <ConfirmMessageModal
          appointment={confirmModalAppt}
          hospitalId={hospitalId}
          onClose={() => setConfirmModalAppt(null)}
          onSuccess={handleConfirmSuccess}
        />
      )}

      {/* Edit Booking Modal */}
      {editBookingModalAppt && (
        <EditBookingModal
          appointment={editBookingModalAppt}
          departments={departments}
          panels={panels}
          onClose={() => setEditBookingModalAppt(null)}
          onSuccess={handleEditBookingSuccess}
        />
      )}

      {/* Backend-Only Clean Doctor Booking Ticket Modal (PNG Export, No Serial) */}
      {ticketModalAppt && (
        <AppointmentTicketModal
          appointment={ticketModalAppt}
          patientTypeLabel={
            ticketModalAppt.patientTypeOverride ||
            patientTypes[ticketModalAppt.id] ||
            'অজানা'
          }
          onClose={() => setTicketModalAppt(null)}
        />
      )}
    </div>
  );
}