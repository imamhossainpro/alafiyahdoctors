// src/components/admin/Overview.jsx
// ==================================================
// 📊 Executive Hospital Overview — Command Center
// ==================================================
// ✅ 100% synced with AppointmentsTable (BD timezone UTC+6, normalized status & dates)
// ✅ Fixes: pending undefined status, 7-day weekday shift, Bengali-digit age parsing,
//    null patientId category fallback, all booking sources, and Firestore Timestamp dates
// ✅ Native Light & Dark Mode via Admin Shell CSS tokens
// ✅ Click-to-Drilldown directly into Booking List & Searchable Location/Doctor Modals
// ==================================================
import { useState, useEffect, useMemo } from 'react';
import { OverviewSkeleton } from '../ui/SkeletonScreens';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  LabelList,
} from 'recharts';
import {
  X,
  MapPin,
  TrendingUp,
  TrendingDown,
  Calendar,
  Filter,
  Bot,
  Users,
  CheckCircle2,
  Clock,
  RefreshCw,
  Search,
  ChevronRight,
  Stethoscope,
  FlaskConical,
  Star,
  UserCheck,
  AlertCircle,
  Globe,
  Building2,
  Phone,
  Sparkles,
} from 'lucide-react';
import { subscribeToPatients } from '../../services/patientService';
import { getAllLocations } from '../../services/locationService';
import { useHospital } from '../../context/HospitalContext';
import {
  getBDTodayString,
  getBDOffsetDateString,
  normalizeBookingDate,
  normalizeAppointmentStatus,
  parseBanglaAge,
  getBDPresetRange,
  getWeekdayIndexFromISO,
} from '../../utils/bdDate';

// ---------- Status Meta ----------
const STATUS_META = [
  { key: 'pending', label: 'পেন্ডিং', en: 'Pending', color: '#f59e0b', softBg: 'rgba(245, 158, 11, 0.14)' },
  { key: 'confirmed', label: 'কনফার্মড', en: 'Confirmed', color: '#3b82f6', softBg: 'rgba(59, 130, 246, 0.14)' },
  { key: 'checked-in', label: 'চেক-ইন', en: 'Checked-in', color: '#8b5cf6', softBg: 'rgba(139, 92, 246, 0.14)' },
  { key: 'completed', label: 'সম্পন্ন', en: 'Completed', color: '#10b981', softBg: 'rgba(16, 185, 129, 0.14)' },
  { key: 'cancelled', label: 'বাতিল', en: 'Cancelled', color: '#ef4444', softBg: 'rgba(239, 68, 68, 0.14)' },
  { key: 'no-show', label: 'নো-শো', en: 'No-show', color: '#64748b', softBg: 'rgba(100, 116, 139, 0.16)' },
];

const BN_DAYS_SHORT = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'];
const BN_WEEK_ORDER = [
  { idx: 6, short: 'শনি', full: 'শনিবার' },
  { idx: 0, short: 'রবি', full: 'রবিবার' },
  { idx: 1, short: 'সোম', full: 'সোমবার' },
  { idx: 2, short: 'মঙ্গল', full: 'মঙ্গলবার' },
  { idx: 3, short: 'বুধ', full: 'বুধবার' },
  { idx: 4, short: 'বৃহঃ', full: 'বৃহস্পতিবার' },
  { idx: 5, short: 'শুক্র', full: 'শুক্রবার' },
];

const BN_MONTHS = [
  'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
  'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর',
];

const BN_MONTHS_SHORT = [
  'জানু', 'ফেব্রু', 'মার্চ', 'এপ্রি', 'মে', 'জুন',
  'জুলা', 'আগ', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে',
];

const FILTER_PRESETS = [
  { key: 'all', label: 'সব' },
  { key: 'today', label: 'আজ' },
  { key: 'yesterday', label: 'গতকাল' },
  { key: 'week', label: 'গত ৭ দিন' },
  { key: 'month', label: 'গত ৩০ দিন' },
  { key: 'this_month', label: 'চলতি মাস' },
  { key: 'custom', label: 'কাস্টম' },
];

const BAR_PALETTE = ['#0d7c73', '#1c5fa8', '#0891b2', '#7c3aed', '#d97706', '#059669', '#be123c', '#4f46e5'];

const toBnNum = (val) =>
  String(val ?? 0).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);

const formatBengaliDate = (isoDate) => {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  return `${toBnNum(d)} ${BN_MONTHS[m - 1]} ${toBnNum(y)}`;
};

const formatShortDateLabel = (isoDate) => {
  if (!isoDate) return '';
  const [, m, d] = isoDate.split('-').map(Number);
  if (!m || !d) return isoDate;
  return `${toBnNum(d)} ${BN_MONTHS_SHORT[m - 1]}`;
};

const shiftISODate = (isoDate, deltaDays) => {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
};

const diffISODaysInclusive = (startISO, endISO) => {
  if (!startISO || !endISO) return 0;
  const [y1, m1, d1] = startISO.split('-').map(Number);
  const [y2, m2, d2] = endISO.split('-').map(Number);
  const t1 = Date.UTC(y1, m1 - 1, d1);
  const t2 = Date.UTC(y2, m2 - 1, d2);
  return Math.max(1, Math.round((t2 - t1) / 86400000) + 1);
};

// ---------- Accurate Patient Category (Guaranteed 100% coverage) ----------
const getPatientTypeForOverview = (appt, patientMap) => {
  if (appt.patientTypeOverride) return appt.patientTypeOverride;
  const patientId = appt.patientId;
  if (!patientId) return 'নতুন';
  const patient = patientMap[patientId];
  if (!patient) return 'নতুন';
  const doctorName = appt.doctorName;
  const apptDate = normalizeBookingDate(appt.bookingDate);
  if (!doctorName || !apptDate) return 'নতুন';

  const visits = patient.visits || [];
  const doctorVisits = visits.filter((v) => {
    const vDate = normalizeBookingDate(v.date);
    return v.doctorName === doctorName && vDate && vDate < apptDate;
  });

  if (doctorVisits.length === 0) return 'নতুন';

  const sorted = [...doctorVisits].sort((a, b) =>
    (normalizeBookingDate(b.date) || '').localeCompare(normalizeBookingDate(a.date) || '')
  );
  const lastDate = normalizeBookingDate(sorted[0].date);
  if (!lastDate) return 'নতুন';
  const diffDays = diffISODaysInclusive(lastDate, apptDate) - 1;
  return diffDays <= 7 ? 'রিপোর্ট' : 'ফলোআপ';
};

// ---------- Multi-source Location Extractor ----------
const extractLocationKey = (appt, locationIdToName) => {
  if (appt.locationId && locationIdToName[appt.locationId]) {
    return locationIdToName[appt.locationId];
  }
  if (appt.locationName && String(appt.locationName).trim()) {
    return String(appt.locationName).trim();
  }
  if (
    appt.bookingLocationSummary &&
    appt.bookingLocationSummary !== 'Location not captured' &&
    appt.bookingLocationSummary !== 'Unknown Location'
  ) {
    const first = String(appt.bookingLocationSummary).split(',')[0].trim();
    if (first) return first;
  }
  if (appt.bookingLocation) {
    const bl = appt.bookingLocation;
    const candidate =
      (bl.area && String(bl.area).trim()) ||
      (bl.thana && String(bl.thana).trim()) ||
      (bl.city && String(bl.city).trim()) ||
      (bl.district && String(bl.district).trim());
    if (candidate) return candidate;
  }
  if (appt.address && String(appt.address).trim()) {
    const first = String(appt.address).split(',')[0].trim();
    if (first) return first;
  }
  if (
    appt.checkInLocationSummary &&
    appt.checkInLocationSummary !== 'Location not captured' &&
    appt.checkInLocationSummary !== 'Unknown Location'
  ) {
    const first = String(appt.checkInLocationSummary).split(',')[0].trim();
    if (first) return first;
  }
  return 'অন্যান্য';
};

// ---------- Embedded Theme-Aware Styles ----------
const OVERVIEW_CSS = `
  .ov-wrap {
    display: flex;
    flex-direction: column;
    gap: 20px;
    color: var(--ad-text, #0f172a);
  }

  /* Command Filter Toolbar */
  .ov-toolbar {
    background: var(--ad-surface, #ffffff);
    border: 1px solid var(--ad-border, #e2e8f0);
    border-radius: 14px;
    padding: 12px 16px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    box-shadow: var(--ad-shadow, 0 4px 16px rgba(15, 23, 42, 0.04));
  }

  .ov-toolbar-left,
  .ov-toolbar-right {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  .ov-preset-group {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 4px;
    background: var(--ad-surface-2, #f8fafc);
    border: 1px solid var(--ad-border, #e2e8f0);
    padding: 4px;
    border-radius: 12px;
  }

  .ov-preset-btn {
    height: 32px;
    padding: 0 12px;
    border-radius: 8px;
    border: none;
    background: transparent;
    color: var(--ad-text-2, #334155);
    font-size: 12.5px;
    font-weight: 700;
    font-family: inherit;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.15s ease;
    white-space: nowrap;
  }

  .ov-preset-btn:hover:not(.active) {
    background: var(--ad-hover, #f1f5f9);
    color: var(--ad-text, #0f172a);
  }

  .ov-preset-btn.active {
    background: var(--ad-teal-bar, #0d7c73);
    color: #ffffff;
    box-shadow: 0 2px 8px rgba(13, 124, 115, 0.25);
  }

  .ov-custom-dates {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    padding: 4px 8px;
    border-radius: 10px;
    background: var(--ad-surface-2, #f8fafc);
    border: 1px solid var(--ad-border, #e2e8f0);
  }

  .ov-custom-dates input[type="date"] {
    height: 32px;
    padding: 0 8px;
    border: 1px solid var(--ad-border, #cbd5e1);
    border-radius: 8px;
    font-size: 12.5px;
    background: var(--ad-input-bg, #ffffff);
    color: var(--ad-text, #0f172a);
    font-family: inherit;
  }

  .ov-scope-switch {
    display: inline-flex;
    background: var(--ad-surface-2, #f8fafc);
    border: 1px solid var(--ad-border, #e2e8f0);
    border-radius: 10px;
    padding: 4px;
    gap: 4px;
  }

  .ov-scope-btn {
    height: 32px;
    padding: 0 12px;
    border-radius: 8px;
    border: none;
    background: transparent;
    color: var(--ad-muted, #526277);
    font-size: 12px;
    font-weight: 700;
    font-family: inherit;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.15s ease;
    white-space: nowrap;
  }

  .ov-scope-btn.active {
    background: var(--ad-surface, #ffffff);
    color: var(--ad-teal, #0b6e66);
    box-shadow: 0 1px 4px rgba(15, 23, 42, 0.1);
  }

  .ov-sync-pill {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    height: 36px;
    padding: 0 12px;
    border-radius: 999px;
    background: var(--ad-teal-bg, #ecfaf8);
    border: 1px solid var(--ad-teal-border, #a7dfd8);
    color: var(--ad-teal, #0b6e66);
    font-size: 12.5px;
    font-weight: 700;
    white-space: nowrap;
  }

  /* Live Hospital Pulse Bar */
  .ov-pulse-bar {
    background: var(--ad-surface, #ffffff);
    border: 1px solid var(--ad-border, #e2e8f0);
    border-radius: 12px;
    padding: 12px 16px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .ov-pulse-title {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 12.5px;
    font-weight: 800;
    color: var(--ad-text-2, #334155);
  }

  .ov-pulse-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #10b981;
    box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.22);
  }

  .ov-pulse-chips {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  .ov-pulse-chip {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    height: 32px;
    padding: 0 12px;
    border-radius: 999px;
    border: 1px solid var(--ad-border, #e2e8f0);
    background: var(--ad-surface-2, #f8fafc);
    color: var(--ad-text, #0f172a);
    font-size: 12px;
    font-weight: 700;
    font-family: inherit;
    cursor: pointer;
    transition: transform 0.14s ease, border-color 0.14s ease;
  }

  .ov-pulse-chip:hover {
    transform: translateY(-1px);
    border-color: var(--ad-teal-bar, #0d7c73);
  }

  .ov-pulse-chip.warn {
    background: rgba(245, 158, 11, 0.12);
    border-color: rgba(245, 158, 11, 0.35);
    color: #b45309;
  }

  .ad-dark .ov-pulse-chip.warn { color: #fcd34d; }

  .ov-pulse-chip.danger {
    background: rgba(239, 68, 68, 0.12);
    border-color: rgba(239, 68, 68, 0.35);
    color: #b91c1c;
  }

  .ad-dark .ov-pulse-chip.danger { color: #fca5a5; }

  .ov-pulse-chip.info {
    background: rgba(59, 130, 246, 0.12);
    border-color: rgba(59, 130, 246, 0.35);
    color: #1d4ed8;
  }

  .ad-dark .ov-pulse-chip.info { color: #93c5fd; }

  .ov-pulse-chip.ok {
    background: rgba(16, 185, 129, 0.12);
    border-color: rgba(16, 185, 129, 0.32);
    color: #047857;
    cursor: default;
  }

  .ad-dark .ov-pulse-chip.ok { color: #6ee7b7; }

  /* 4 Hero KPI Cards */
  .ov-hero-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 16px;
    align-items: stretch;
  }

  @media (max-width: 1120px) {
    .ov-hero-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  @media (max-width: 580px) {
    .ov-hero-grid { grid-template-columns: 1fr; }
  }

  .ov-kpi-card {
    background: var(--ad-surface, #ffffff);
    border: 1px solid var(--ad-border, #e2e8f0);
    border-radius: 16px;
    padding: 20px;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 12px;
    position: relative;
    overflow: hidden;
    cursor: pointer;
    text-align: left;
    font-family: inherit;
    box-shadow: var(--ad-shadow, 0 4px 16px rgba(15, 23, 42, 0.04));
    transition: transform 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
  }

  .ov-kpi-card::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3.5px;
    background: var(--kpi-accent, #0d7c73);
  }

  .ov-kpi-card:hover {
    transform: translateY(-2px);
    border-color: var(--kpi-accent, #0d7c73);
  }

  .ov-kpi-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .ov-kpi-label {
    font-size: 13px;
    font-weight: 700;
    color: var(--ad-muted, #526277);
  }

  .ov-kpi-icon {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .ov-kpi-val-row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
  }

  .ov-kpi-val {
    font-size: 30px;
    font-weight: 800;
    line-height: 1.1;
    color: var(--ad-text, #0f172a);
  }

  .ov-delta-badge {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    padding: 2px 8px;
    border-radius: 999px;
    font-size: 11.5px;
    font-weight: 700;
    white-space: nowrap;
  }

  .ov-delta-badge.up {
    background: rgba(16, 185, 129, 0.14);
    color: #047857;
  }

  .ad-dark .ov-delta-badge.up { color: #6ee7b7; }

  .ov-delta-badge.down {
    background: rgba(239, 68, 68, 0.14);
    color: #b91c1c;
  }

  .ad-dark .ov-delta-badge.down { color: #fca5a5; }

  .ov-delta-badge.flat {
    background: var(--ad-surface-2, #f1f5f9);
    color: var(--ad-muted, #526277);
  }

  .ov-kpi-sub {
    font-size: 12px;
    font-weight: 600;
    color: var(--ad-muted, #526277);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
  }

  .ov-mini-track {
    width: 100%;
    height: 6px;
    border-radius: 999px;
    background: var(--ad-surface-2, #f1f5f9);
    overflow: hidden;
    display: flex;
  }

  /* Generic Executive Card */
  .ov-card {
    background: var(--ad-surface, #ffffff);
    border: 1px solid var(--ad-border, #e2e8f0);
    border-radius: 16px;
    padding: 20px;
    height: 100%;
    box-shadow: var(--ad-shadow, 0 4px 16px rgba(15, 23, 42, 0.04));
    display: flex;
    flex-direction: column;
    gap: 16px;
    min-width: 0;
  }

  .ov-card-head {
    min-height: 44px;
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
  }

  .ov-card-head > div:first-child {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }

  .ov-card-title {
    margin: 0;
    font-size: 15px;
    font-weight: 800;
    line-height: 1.3;
    color: var(--ad-text, #0f172a) !important;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .ov-card-title svg {
    flex-shrink: 0;
  }

  .ov-card-sub {
    display: block;
    font-size: 12px;
    font-weight: 600;
    line-height: 1.4;
    color: var(--ad-muted, #526277);
  }

  .ov-card-head > .ov-card-sub {
    align-self: center;
    flex-shrink: 0;
  }

  /* 6-Stage Interactive Status Funnel */
  .ov-funnel-bar {
    width: 100%;
    height: 8px;
    border-radius: 999px;
    overflow: hidden;
    display: flex;
    background: var(--ad-surface-2, #f1f5f9);
    gap: 2px;
  }

  .ov-funnel-pills {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 12px;
    align-items: stretch;
  }

  @media (max-width: 1024px) {
    .ov-funnel-pills { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }

  @media (max-width: 540px) {
    .ov-funnel-pills { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  .ov-status-pill {
    padding: 12px;
    height: 100%;
    border-radius: 12px;
    border: 1px solid var(--ad-border, #e2e8f0);
    background: var(--ad-surface-2, #f8fafc);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 4px;
    cursor: pointer;
    text-align: left;
    font-family: inherit;
    transition: all 0.15s ease;
  }

  .ov-status-pill:hover {
    border-color: var(--pill-color, #0d7c73);
    transform: translateY(-1px);
  }

  .ov-status-pill-top {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 700;
    color: var(--ad-text-2, #334155);
  }

  .ov-status-pill-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .ov-status-pill-num {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 4px;
  }

  .ov-status-pill-count {
    font-size: 19px;
    font-weight: 800;
    color: var(--ad-text, #0f172a);
  }

  .ov-status-pill-pct {
    font-size: 11.5px;
    font-weight: 700;
    color: var(--ad-muted, #526277);
  }

  /* Grid Layouts */
  .ov-grid-2-1 {
    display: grid;
    grid-template-columns: minmax(0, 1.85fr) minmax(0, 1fr);
    gap: 20px;
    align-items: stretch;
  }

  .ov-grid-1-1 {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 20px;
    align-items: stretch;
  }

  .ov-grid-3 {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 20px;
    align-items: stretch;
  }

  @media (max-width: 1120px) {
    .ov-grid-2-1,
    .ov-grid-1-1,
    .ov-grid-3 {
      grid-template-columns: 1fr;
    }
  }

  /* Trend Range Pills */
  .ov-mini-tabs {
    display: inline-flex;
    gap: 4px;
    background: var(--ad-surface-2, #f8fafc);
    border: 1px solid var(--ad-border, #e2e8f0);
    padding: 4px;
    border-radius: 10px;
  }

  .ov-mini-tab {
    height: 28px;
    padding: 0 12px;
    border-radius: 6px;
    border: none;
    background: transparent;
    color: var(--ad-muted, #526277);
    font-size: 12px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    font-family: inherit;
  }

  .ov-mini-tab.active {
    background: var(--ad-teal-bar, #0d7c73);
    color: #ffffff;
  }

  /* Ranked Leaderboard List (Locations, Doctors, Departments, Referrals) */
  .ov-rank-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    flex: 1;
  }

  .ov-rank-row {
    width: 100%;
    padding: 12px;
    border-radius: 12px;
    border: 1px solid var(--ad-border-soft, #f1f5f9);
    background: var(--ad-surface-2, #f8fafc);
    display: flex;
    flex-direction: column;
    gap: 8px;
    cursor: pointer;
    text-align: left;
    font-family: inherit;
    transition: border-color 0.15s ease, background 0.15s ease;
  }

  .ov-rank-row:hover {
    border-color: var(--ad-teal-border, #a7dfd8);
    background: var(--ad-teal-bg, #ecfaf8);
  }

  .ov-rank-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .ov-rank-left {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  .ov-rank-num {
    width: 22px;
    height: 22px;
    border-radius: 7px;
    background: var(--ad-surface, #ffffff);
    border: 1px solid var(--ad-border, #e2e8f0);
    color: var(--ad-text-2, #334155);
    font-size: 11.5px;
    font-weight: 800;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .ov-rank-num.top3 {
    background: var(--ad-teal-bar, #0d7c73);
    border-color: var(--ad-teal-bar, #0d7c73);
    color: #ffffff;
  }

  .ov-rank-name {
    font-size: 13.5px;
    font-weight: 700;
    color: var(--ad-text, #0f172a);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .ov-rank-meta {
    font-size: 11.5px;
    color: var(--ad-muted, #526277);
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .ov-rank-right {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
  }

  .ov-rank-count {
    font-size: 14px;
    font-weight: 800;
    color: var(--ad-text, #0f172a);
  }

  .ov-rank-pct {
    font-size: 11.5px;
    font-weight: 700;
    color: var(--ad-muted, #526277);
  }

  .ov-rate-badge {
    padding: 2px 7px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 700;
    background: rgba(16, 185, 129, 0.14);
    color: #047857;
    white-space: nowrap;
  }

  .ad-dark .ov-rate-badge { color: #6ee7b7; }

  .ov-bar-track {
    width: 100%;
    height: 6px;
    border-radius: 999px;
    background: var(--ad-border, #e2e8f0);
    overflow: hidden;
  }

  .ov-bar-fill {
    height: 100%;
    border-radius: 999px;
    transition: width 0.3s ease;
  }

  .ov-link-btn {
    width: 100%;
    height: 36px;
    padding: 0 12px;
    margin-top: auto;
    border-radius: 10px;
    border: 1px dashed var(--ad-border, #cbd5e1);
    background: transparent;
    color: var(--ad-teal, #0b6e66);
    font-size: 12.5px;
    font-weight: 700;
    font-family: inherit;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    transition: background 0.15s ease, border-color 0.15s ease;
  }

  .ov-link-btn:hover {
    background: var(--ad-teal-bg, #ecfaf8);
    border-color: var(--ad-teal-bar, #0d7c73);
  }

  .ov-insight-strip {
    padding: 12px;
    margin-top: auto;
    border-radius: 10px;
    background: var(--ad-teal-bg, #ecfaf8);
    border: 1px solid var(--ad-teal-border, #a7dfd8);
    color: var(--ad-teal, #0b6e66);
    font-size: 12.5px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .ov-cat-new { color: #059669; }
  .ov-cat-report { color: #b45309; }
  .ov-cat-followup { color: #6d28d9; }
  .ad-dark .ov-cat-new { color: #34d399; }
  .ad-dark .ov-cat-report { color: #fbbf24; }
  .ad-dark .ov-cat-followup { color: #c4b5fd; }

  .ov-empty {
    padding: 32px 16px;
    text-align: center;
    color: var(--ad-muted, #526277);
    font-size: 13px;
    font-weight: 600;
  }

  /* Custom Recharts Tooltip */
  .ov-tooltip {
    background: var(--ad-surface, #ffffff);
    border: 1px solid var(--ad-border, #e2e8f0);
    border-radius: 10px;
    padding: 10px 12px;
    box-shadow: 0 10px 28px rgba(15, 23, 42, 0.18);
    color: var(--ad-text, #0f172a);
    font-size: 12.5px;
  }

  .ov-tooltip-title {
    font-weight: 800;
    margin-bottom: 6px;
    color: var(--ad-text, #0f172a);
  }

  .ov-tooltip-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    margin-top: 3px;
    color: var(--ad-text-2, #334155);
  }

  /* Modals (Apple Frosted Backdrop + Specular Frame) */
  .ov-modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.50);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    z-index: 9995;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
  }

  .ov-modal-box {
    background: var(--ad-surface, #ffffff);
    border: 1px solid var(--ad-border, #e2e8f0);
    border-radius: 20px;
    width: 100%;
    max-width: 780px;
    max-height: 82vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    box-shadow: 0 28px 68px rgba(0, 0, 0, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.25);
    color: var(--ad-text, #0f172a);
  }

  .ov-modal-head {
    padding: 15px 20px;
    border-bottom: 1px solid var(--ad-border, #e2e8f0);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }

  .ov-modal-head h3 {
    margin: 0;
    font-size: 16px;
    font-weight: 800;
    color: var(--ad-text, #0f172a) !important;
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }

  .ov-modal-close {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    border: 1px solid var(--ad-border, #e2e8f0);
    background: var(--ad-surface-2, #f8fafc);
    color: var(--ad-text-2, #334155);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }

  .ov-modal-body {
    padding: 16px 20px;
    overflow-y: auto;
    flex: 1;
  }

  .ov-modal-search {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 12px;
    border-radius: 10px;
    border: 1px solid var(--ad-border, #e2e8f0);
    background: var(--ad-input-bg, #f8fafc);
    margin-bottom: 12px;
  }

  .ov-modal-search input {
    border: none !important;
    background: transparent !important;
    outline: none;
    width: 100%;
    font-size: 13.5px;
    color: var(--ad-text, #0f172a);
    font-family: inherit;
  }

  .ov-modal-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13.5px;
  }

  .ov-modal-table th {
    text-align: left;
    padding: 10px 10px;
    background: var(--ad-surface-2, #f8fafc);
    color: var(--ad-text-2, #334155);
    font-weight: 700;
    border-bottom: 1px solid var(--ad-border, #e2e8f0);
  }

  .ov-modal-table td {
    padding: 10px 10px;
    border-bottom: 1px solid var(--ad-border-soft, #f1f5f9);
    color: var(--ad-text, #0f172a);
  }
`;

// ---------- Location Patients Drilldown Modal ----------
function LocationDrillModal({ location, patients = [], onClose }) {
  const [q, setQ] = useState('');
  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return patients;
    return patients.filter(
      (p) =>
        (p.name || '').toLowerCase().includes(term) ||
        (p.mobile || '').includes(term) ||
        (p.doctorName || '').toLowerCase().includes(term)
    );
  }, [patients, q]);

  if (!location) return null;

  return (
    <div className="ov-modal-backdrop" onClick={onClose}>
      <div className="ov-modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="ov-modal-head">
          <h3>
            <MapPin size={18} color="#0d7c73" />
            {location} — মোট {toBnNum(patients.length)} টি সিরিয়াল
          </h3>
          <button type="button" className="ov-modal-close" onClick={onClose} aria-label="বন্ধ করুন">
            <X size={16} />
          </button>
        </div>
        <div className="ov-modal-body">
          <div className="ov-modal-search">
            <Search size={15} color="#64748b" />
            <input
              type="text"
              placeholder="রোগীর নাম, মোবাইল বা ডাক্তার খুঁজুন..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          {filtered.length === 0 ? (
            <div className="ov-empty">এই লোকেশনে কোনো রোগী পাওয়া যায়নি</div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="ov-modal-table">
                <thead>
                  <tr>
                    <th>তারিখ</th>
                    <th>সিরিয়াল</th>
                    <th>রোগীর নাম</th>
                    <th>মোবাইল</th>
                    <th>ডাক্তার</th>
                    <th>স্ট্যাটাস</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p, idx) => {
                    const st = normalizeAppointmentStatus(p.status);
                    const meta = STATUS_META.find((m) => m.key === st) || STATUS_META[0];
                    return (
                      <tr key={p.id || idx}>
                        <td style={{ whiteSpace: 'nowrap' }}>{normalizeBookingDate(p.bookingDate) || '-'}</td>
                        <td>#{p.serialNo || '-'}</td>
                        <td style={{ fontWeight: 700 }}>{p.name || '-'}</td>
                        <td>
                          {p.mobile ? (
                            <a href={`tel:${p.mobile}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, textDecoration: 'none', fontWeight: 600 }}>
                              <Phone size={12} /> {p.mobile}
                            </a>
                          ) : '-'}
                        </td>
                        <td>{p.doctorName || '-'}</td>
                        <td>
                          <span
                            style={{
                              padding: '2px 9px',
                              borderRadius: 999,
                              fontSize: 11.5,
                              fontWeight: 700,
                              background: meta.softBg,
                              color: meta.color,
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {meta.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------- Searchable All-Items Modal (Locations or Doctors) ----------
function DirectoryModal({ mode, items = [], totalCount = 1, onSelectLocation, onSelectDoctor, onClose }) {
  const [q, setQ] = useState('');
  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return items;
    return items.filter(
      (it) =>
        (it.name || '').toLowerCase().includes(term) ||
        (it.dept || '').toLowerCase().includes(term)
    );
  }, [items, q]);

  if (!mode) return null;
  const isLoc = mode === 'locations';

  return (
    <div className="ov-modal-backdrop" onClick={onClose}>
      <div className="ov-modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="ov-modal-head">
          <h3>
            {isLoc ? <MapPin size={18} color="#0d7c73" /> : <Stethoscope size={18} color="#0d7c73" />}
            {isLoc ? `সকল এলাকা (${toBnNum(items.length)} টি)` : `সকল ডাক্তার পারফরম্যান্স (${toBnNum(items.length)} জন)`}
          </h3>
          <button type="button" className="ov-modal-close" onClick={onClose} aria-label="বন্ধ করুন">
            <X size={16} />
          </button>
        </div>
        <div className="ov-modal-body">
          <div className="ov-modal-search">
            <Search size={15} color="#64748b" />
            <input
              type="text"
              placeholder={isLoc ? 'এলাকার নাম লিখুন...' : 'ডাক্তারের নাম বা বিভাগ লিখুন...'}
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          {filtered.length === 0 ? (
            <div className="ov-empty">কোনো ফলাফল পাওয়া যায়নি</div>
          ) : (
            <div className="ov-rank-list">
              {filtered.map((item, idx) => {
                const pct = totalCount > 0 ? Math.round((item.count / totalCount) * 100) : 0;
                const fillW = items[0]?.count ? Math.max(4, Math.round((item.count / items[0].count) * 100)) : 0;
                return (
                  <button
                    key={item.name}
                    type="button"
                    className="ov-rank-row"
                    onClick={() => {
                      if (isLoc) {
                        onClose();
                        onSelectLocation(item.name);
                      } else {
                        onClose();
                        onSelectDoctor(item.name);
                      }
                    }}
                  >
                    <div className="ov-rank-top">
                      <div className="ov-rank-left">
                        <span className={`ov-rank-num ${idx < 3 ? 'top3' : ''}`}>{toBnNum(idx + 1)}</span>
                        <div style={{ minWidth: 0 }}>
                          <div className="ov-rank-name">{item.name}</div>
                          {!isLoc && item.dept && <div className="ov-rank-meta">{item.dept}</div>}
                        </div>
                      </div>
                      <div className="ov-rank-right">
                        {!isLoc && (
                          <span className="ov-rate-badge">সম্পন্ন {toBnNum(item.visitRate)}%</span>
                        )}
                        <span className="ov-rank-count">{toBnNum(item.count)}</span>
                        <span className="ov-rank-pct">({toBnNum(pct)}%)</span>
                      </div>
                    </div>
                    <div className="ov-bar-track">
                      <div
                        className="ov-bar-fill"
                        style={{ width: `${fillW}%`, background: isLoc ? '#d97706' : '#0d7c73' }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ==================================================
// ✅ MAIN EXECUTIVE OVERVIEW COMPONENT
// ==================================================
export default function Overview({
  appointments = [],
  pendingDiagnosticRequests = 0,
  pendingReviews = 0,
  pendingProfileRequests = 0,
  onNavigateToBookings,
  onNavigateTab,
}) {
  const { currentHospital } = useHospital();
  const hospitalId = currentHospital?.id;

  const [patients, setPatients] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(Boolean(hospitalId));

  const [filterPreset, setFilterPreset] = useState('all');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [scopeMode, setScopeMode] = useState('all'); // 'all' | 'visited'
  const [trendDays, setTrendDays] = useState(7);

  const [drillLocation, setDrillLocation] = useState(null);
  const [drillPatients, setDrillPatients] = useState([]);
  const [directoryModal, setDirectoryModal] = useState(null); // null | 'locations' | 'doctors'

  useEffect(() => {
    if (!hospitalId) {
      return undefined;
    }
    let mounted = true;
    getAllLocations(hospitalId)
      .then((locs) => {
        if (mounted) setLocations(locs || []);
      })
      .catch(() => {
        if (mounted) setLocations([]);
      });

    const unsubscribe = subscribeToPatients(
      hospitalId,
      (patientsData) => {
        if (mounted) {
          setPatients(patientsData || []);
          setLoading(false);
        }
      },
      () => {
        if (mounted) {
          setPatients([]);
          setLoading(false);
        }
      }
    );

    return () => {
      mounted = false;
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [hospitalId]);

  const todayStr = getBDTodayString();
  const yesterdayStr = getBDOffsetDateString(-1);

  const activeRange = useMemo(() => {
    if (filterPreset === 'custom') {
      return { start: customStart || '', end: customEnd || '' };
    }
    return getBDPresetRange(filterPreset);
  }, [filterPreset, customStart, customEnd]);

  const isFiltered = Boolean(activeRange.start || activeRange.end);

  // 100% synced date filtering with AppointmentsTable
  const filteredAppointments = useMemo(() => {
    if (!Array.isArray(appointments)) return [];
    if (!isFiltered) return appointments;
    return appointments.filter((appt) => {
      const apptDate = normalizeBookingDate(appt.bookingDate);
      if (!apptDate) return false;
      if (activeRange.start && apptDate < activeRange.start) return false;
      if (activeRange.end && apptDate > activeRange.end) return false;
      return true;
    });
  }, [appointments, activeRange, isFiltered]);

  // Previous-period appointments for growth delta badge
  const previousPeriodCount = useMemo(() => {
    if (!isFiltered || !activeRange.start || !activeRange.end) return null;
    const spanDays = diffISODaysInclusive(activeRange.start, activeRange.end);
    const prevEnd = shiftISODate(activeRange.start, -1);
    const prevStart = shiftISODate(prevEnd, -(spanDays - 1));
    return appointments.filter((appt) => {
      const d = normalizeBookingDate(appt.bookingDate);
      return d && d >= prevStart && d <= prevEnd;
    }).length;
  }, [appointments, activeRange, isFiltered]);

  // All-time live counts (for Hospital Pulse Bar & Today summary)
  const livePulse = useMemo(() => {
    let todayCount = 0;
    let yesterdayCount = 0;
    let allPending = 0;
    let allConfirmed = 0;
    appointments.forEach((a) => {
      const d = normalizeBookingDate(a.bookingDate);
      if (d === todayStr) todayCount += 1;
      else if (d === yesterdayStr) yesterdayCount += 1;
      const st = normalizeAppointmentStatus(a.status);
      if (st === 'pending') allPending += 1;
      else if (st === 'confirmed') allConfirmed += 1;
    });
    return { todayCount, yesterdayCount, allPending, allConfirmed };
  }, [appointments, todayStr, yesterdayStr]);

  // Exact status counts (100% matching AppointmentsTable)
  const statusCounts = useMemo(() => {
    const counts = {
      pending: 0,
      confirmed: 0,
      'checked-in': 0,
      completed: 0,
      cancelled: 0,
      'no-show': 0,
    };
    filteredAppointments.forEach((a) => {
      const st = normalizeAppointmentStatus(a.status);
      if (Object.prototype.hasOwnProperty.call(counts, st)) counts[st] += 1;
      else counts.pending += 1;
    });
    return counts;
  }, [filteredAppointments]);

  const total = filteredAppointments.length;
  const visitedCount = statusCounts.completed + statusCounts['checked-in'];
  const activeQueueCount = statusCounts.pending + statusCounts.confirmed;
  const dropOffCount = statusCounts.cancelled + statusCounts['no-show'];
  const visitRate = total > 0 ? (visitedCount / total) * 100 : 0;
  const dropOffRate = total > 0 ? (dropOffCount / total) * 100 : 0;

  // Scope dataset for breakdowns (All bookings vs Successful visits only)
  const breakdownAppointments = useMemo(() => {
    if (scopeMode === 'visited') {
      return filteredAppointments.filter((a) => {
        const st = normalizeAppointmentStatus(a.status);
        return st === 'completed' || st === 'checked-in';
      });
    }
    return filteredAppointments;
  }, [filteredAppointments, scopeMode]);

  const breakdownTotal = breakdownAppointments.length;

  // Patient map for New / Report / Follow-up
  const patientMap = useMemo(() => {
    const map = {};
    patients.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [patients]);

  const categorizedCounts = useMemo(() => {
    let newC = 0;
    let reportC = 0;
    let followupC = 0;
    filteredAppointments.forEach((appt) => {
      const t = getPatientTypeForOverview(appt, patientMap);
      if (t === 'রিপোর্ট') reportC += 1;
      else if (t === 'ফলোআপ') followupC += 1;
      else newC += 1;
    });
    return { new: newC, report: reportC, followup: followupC };
  }, [filteredAppointments, patientMap]);

  const repeatCount = categorizedCounts.report + categorizedCounts.followup;
  const repeatRate = total > 0 ? (repeatCount / total) * 100 : 0;

  // Daily Dual Trend: Total Serials vs Successful Visits (BD time, exact weekdays!)
  const dailyTrendData = useMemo(() => {
    const dayMap = {};
    const dates = [];
    for (let i = trendDays - 1; i >= 0; i--) {
      const iso = getBDOffsetDateString(-i);
      const wIdx = getWeekdayIndexFromISO(iso);
      const shortDay = wIdx >= 0 ? BN_DAYS_SHORT[wIdx] : '';
      dates.push(iso);
      dayMap[iso] = {
        date: iso,
        label: trendDays <= 7 ? shortDay : formatShortDateLabel(iso),
        fullDate: `${formatBengaliDate(iso)} (${shortDay})`,
        total: 0,
        visited: 0,
      };
    }

    // Use all active appointments for 7/14/30-day rolling trend unless custom filter is narrower
    const sourceList = filterPreset === 'custom' ? filteredAppointments : appointments;
    sourceList.forEach((a) => {
      const d = normalizeBookingDate(a.bookingDate);
      if (!d || !dayMap[d]) return;
      dayMap[d].total += 1;
      const st = normalizeAppointmentStatus(a.status);
      if (st === 'completed' || st === 'checked-in') {
        dayMap[d].visited += 1;
      }
    });

    return dates.map((iso) => dayMap[iso]);
  }, [appointments, filteredAppointments, filterPreset, trendDays]);

  // Peak Day of Week Analysis (Sat -> Fri)
  const weekdayStats = useMemo(() => {
    const counts = [0, 0, 0, 0, 0, 0, 0];
    breakdownAppointments.forEach((a) => {
      const d = normalizeBookingDate(a.bookingDate);
      const idx = getWeekdayIndexFromISO(d);
      if (idx >= 0) counts[idx] += 1;
    });
    const list = BN_WEEK_ORDER.map((day) => ({
      short: day.short,
      full: day.full,
      count: counts[day.idx],
    }));
    const peak = list.reduce((best, cur) => (cur.count > best.count ? cur : best), { full: '', count: 0 });
    return { list, peak };
  }, [breakdownAppointments]);

  // Location Leaderboard (Top 8 + Searchable All Modal)
  const locationData = useMemo(() => {
    const locMap = {};
    locations.forEach((loc) => {
      if (loc.id && loc.name) locMap[loc.id] = loc.name;
    });
    const grouped = {};
    breakdownAppointments.forEach((appt) => {
      const key = extractLocationKey(appt, locMap);
      if (!grouped[key]) grouped[key] = { name: key, count: 0, patients: [] };
      grouped[key].count += 1;
      grouped[key].patients.push(appt);
    });
    return Object.values(grouped).sort((a, b) => b.count - a.count);
  }, [breakdownAppointments, locations]);

  // Doctor Performance Leaderboard (Total, Visited %, Drop-off)
  const doctorData = useMemo(() => {
    const grouped = {};
    breakdownAppointments.forEach((a) => {
      const name = (a.doctorName || 'অজানা ডাক্তার').trim();
      if (!grouped[name]) {
        grouped[name] = { name, dept: a.doctorDept || '', count: 0, visited: 0, cancelled: 0 };
      }
      grouped[name].count += 1;
      if (!grouped[name].dept && a.doctorDept) grouped[name].dept = a.doctorDept;
      const st = normalizeAppointmentStatus(a.status);
      if (st === 'completed' || st === 'checked-in') grouped[name].visited += 1;
      if (st === 'cancelled' || st === 'no-show') grouped[name].cancelled += 1;
    });
    return Object.values(grouped)
      .map((d) => ({
        ...d,
        visitRate: d.count > 0 ? Math.round((d.visited / d.count) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);
  }, [breakdownAppointments]);

  // Department Breakdown
  const departmentData = useMemo(() => {
    const grouped = {};
    breakdownAppointments.forEach((a) => {
      const dept = (a.doctorDept || 'অনির্ধারিত বিভাগ').trim();
      grouped[dept] = (grouped[dept] || 0) + 1;
    });
    return Object.entries(grouped)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [breakdownAppointments]);

  // Booking Sources (100% accounts for Website + AI Chatbot + Other/Manual)
  const sourceStats = useMemo(() => {
    let website = 0;
    let chatbot = 0;
    let other = 0;
    breakdownAppointments.forEach((a) => {
      const src = String(a.source || '').trim().toLowerCase();
      if (src === 'chatbot') chatbot += 1;
      else if (!src || src === 'website') website += 1;
      else other += 1;
    });
    return { website, chatbot, other };
  }, [breakdownAppointments]);

  // Referral Breakdown
  const referralData = useMemo(() => {
    const grouped = {};
    breakdownAppointments.forEach((a) => {
      const raw = String(a.referralSource || '').trim();
      const label = !raw || raw === 'Unknown' ? 'অনির্ধারিত / সরাসরি' : raw;
      grouped[label] = (grouped[label] || 0) + 1;
    });
    return Object.entries(grouped)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [breakdownAppointments]);

  // Age Distribution (Fixed Bengali-digit parser!)
  const ageStats = useMemo(() => {
    const groups = { '০-১২': 0, '১৩-২০': 0, '২১-৩০': 0, '৩১-৪০': 0, '৪১-৫০': 0, '৫০+': 0 };
    let validCount = 0;
    breakdownAppointments.forEach((a) => {
      const age = parseBanglaAge(a.age);
      if (age === null) return;
      validCount += 1;
      if (age <= 12) groups['০-১২'] += 1;
      else if (age <= 20) groups['১৩-২০'] += 1;
      else if (age <= 30) groups['২১-৩০'] += 1;
      else if (age <= 40) groups['৩১-৪০'] += 1;
      else if (age <= 50) groups['৪১-৫০'] += 1;
      else groups['৫০+'] += 1;
    });
    return {
      validCount,
      data: Object.entries(groups).map(([name, count]) => ({ name, count })),
    };
  }, [breakdownAppointments]);

  // Navigation Drilldown Helper
  const jumpToBookings = (extra = {}) => {
    if (typeof onNavigateToBookings !== 'function') return;
    onNavigateToBookings({
      datePreset: filterPreset,
      startDate: activeRange.start,
      endDate: activeRange.end,
      ...extra,
    });
  };

  const handlePresetChange = (preset) => {
    setFilterPreset(preset);
    if (preset !== 'custom') {
      setCustomStart('');
      setCustomEnd('');
    } else if (!customStart && !customEnd) {
      setCustomStart(todayStr);
      setCustomEnd(todayStr);
    }
  };

  const openLocationDrill = (locName) => {
    const found = locationData.find((l) => l.name === locName);
    if (found) {
      setDrillLocation(locName);
      setDrillPatients(found.patients || []);
    }
  };

  // Growth Delta calculation
  const growthDelta = useMemo(() => {
    if (previousPeriodCount === null) return null;
    if (previousPeriodCount === 0) {
      return total > 0 ? { dir: 'up', label: `+${toBnNum(total)} নতুন` } : { dir: 'flat', label: '০%' };
    }
    const pct = Math.round(((total - previousPeriodCount) / previousPeriodCount) * 100);
    if (pct > 0) return { dir: 'up', label: `+${toBnNum(pct)}%` };
    if (pct < 0) return { dir: 'down', label: `${toBnNum(pct)}%` };
    return { dir: 'flat', label: '০%' };
  }, [total, previousPeriodCount]);

  if (loading) return <OverviewSkeleton />;

  const hasAnyPendingAction =
    livePulse.allPending > 0 ||
    livePulse.allConfirmed > 0 ||
    pendingDiagnosticRequests > 0 ||
    pendingReviews > 0 ||
    pendingProfileRequests > 0;

  return (
    <div className="ov-wrap content-fade-in">
      <style>{OVERVIEW_CSS}</style>

      {/* 1. Command Filter & Scope Toolbar */}
      <div className="ov-toolbar">
        <div className="ov-toolbar-left">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 800, color: 'var(--ad-text-2)' }}>
            <Filter size={15} color="#0d7c73" />
            সময়কাল:
          </span>
          <div className="ov-preset-group">
            {FILTER_PRESETS.map((p) => (
              <button
                key={p.key}
                type="button"
                className={`ov-preset-btn ${filterPreset === p.key ? 'active' : ''}`}
                onClick={() => handlePresetChange(p.key)}
              >
                {p.label}
              </button>
            ))}
          </div>

          {filterPreset === 'custom' && (
            <div className="ov-custom-dates">
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                max={customEnd || undefined}
              />
              <span style={{ fontSize: 12, color: 'var(--ad-muted)' }}>→</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                min={customStart || undefined}
              />
            </div>
          )}
        </div>

        <div className="ov-toolbar-right">
          <div className="ov-scope-switch" title="নিচের এলাকা, ডাক্তার ও বিভাগ বিশ্লেষণের ডেটা নির্বাচন">
            <button
              type="button"
              className={`ov-scope-btn ${scopeMode === 'all' ? 'active' : ''}`}
              onClick={() => setScopeMode('all')}
            >
              সব বুকিং ({toBnNum(total)})
            </button>
            <button
              type="button"
              className={`ov-scope-btn ${scopeMode === 'visited' ? 'active' : ''}`}
              onClick={() => setScopeMode('visited')}
            >
              শুধু সফল ভিজিট ({toBnNum(visitedCount)})
            </button>
          </div>

          <span className="ov-sync-pill" title="বুকিং লিস্টের সাথে ১০০% সিঙ্ককৃত সংখ্যা">
            <Calendar size={13} />
            আজ: {toBnNum(livePulse.todayCount)} · গতকাল: {toBnNum(livePulse.yesterdayCount)}
          </span>
        </div>
      </div>

      {/* 2. Live Hospital Pulse / Action Center */}
      <div className="ov-pulse-bar">
        <span className="ov-pulse-title">
          <span className="ov-pulse-dot" />
          লাইভ হসপিটাল অ্যাকশন সেন্টার
        </span>

        <div className="ov-pulse-chips">
          {livePulse.allPending > 0 && (
            <button
              type="button"
              className="ov-pulse-chip warn"
              onClick={() => jumpToBookings({ datePreset: 'all', status: 'pending' })}
            >
              <Clock size={13} />
              পেন্ডিং সিরিয়াল: {toBnNum(livePulse.allPending)}
              <ChevronRight size={13} />
            </button>
          )}
          {livePulse.allConfirmed > 0 && (
            <button
              type="button"
              className="ov-pulse-chip info"
              onClick={() => jumpToBookings({ datePreset: 'all', status: 'confirmed' })}
            >
              <CheckCircle2 size={13} />
              কনফার্মড অপেক্ষমাণ: {toBnNum(livePulse.allConfirmed)}
              <ChevronRight size={13} />
            </button>
          )}
          {pendingDiagnosticRequests > 0 && (
            <button
              type="button"
              className="ov-pulse-chip danger"
              onClick={() => onNavigateTab?.('diagnostics')}
            >
              <FlaskConical size={13} />
              পেন্ডিং ডায়াগনস্টিক: {toBnNum(pendingDiagnosticRequests)}
              <ChevronRight size={13} />
            </button>
          )}
          {pendingReviews > 0 && (
            <button
              type="button"
              className="ov-pulse-chip warn"
              onClick={() => onNavigateTab?.('reviews')}
            >
              <Star size={13} />
              পেন্ডিং রিভিউ: {toBnNum(pendingReviews)}
              <ChevronRight size={13} />
            </button>
          )}
          {pendingProfileRequests > 0 && (
            <button
              type="button"
              className="ov-pulse-chip info"
              onClick={() => onNavigateTab?.('profile_requests')}
            >
              <UserCheck size={13} />
              প্রোফাইল রিকোয়েস্ট: {toBnNum(pendingProfileRequests)}
              <ChevronRight size={13} />
            </button>
          )}
          {!hasAnyPendingAction && (
            <span className="ov-pulse-chip ok">
              <CheckCircle2 size={13} />
              সব অ্যাকশন আপ-টু-ডেট — কোনো পেন্ডিং সিরিয়াল বা রিকোয়েস্ট নেই
            </span>
          )}
        </div>
      </div>

      {/* 3. 4 Balanced Executive Hero KPI Cards */}
      <div className="ov-hero-grid">
        {/* Card 1: Total Serials */}
        <button
          type="button"
          className="ov-kpi-card"
          style={{ '--kpi-accent': '#0d7c73' }}
          onClick={() => jumpToBookings({ status: 'all' })}
        >
          <div className="ov-kpi-top">
            <span className="ov-kpi-label">মোট সিরিয়াল বুকিং</span>
            <span className="ov-kpi-icon" style={{ background: 'rgba(13, 124, 115, 0.12)', color: '#0d7c73' }}>
              <Users size={17} />
            </span>
          </div>
          <div className="ov-kpi-val-row">
            <span className="ov-kpi-val">{toBnNum(total)}</span>
            {growthDelta ? (
              <span className={`ov-delta-badge ${growthDelta.dir}`}>
                {growthDelta.dir === 'up' && <TrendingUp size={12} />}
                {growthDelta.dir === 'down' && <TrendingDown size={12} />}
                {growthDelta.label}
              </span>
            ) : (
              <span className="ov-delta-badge flat">সর্বমোট</span>
            )}
          </div>
          <div className="ov-mini-track">
            <div style={{ width: `${total > 0 ? (sourceStats.website / total) * 100 : 0}%`, background: '#0d7c73' }} />
            <div style={{ width: `${total > 0 ? (sourceStats.chatbot / total) * 100 : 0}%`, background: '#0369a1' }} />
          </div>
          <div className="ov-kpi-sub">
            <span>চ্যাটবট: {toBnNum(sourceStats.chatbot)} · ওয়েব: {toBnNum(sourceStats.website)}</span>
            <ChevronRight size={14} />
          </div>
        </button>

        {/* Card 2: Successful Visits */}
        <button
          type="button"
          className="ov-kpi-card"
          style={{ '--kpi-accent': '#10b981' }}
          onClick={() => jumpToBookings({ status: 'completed' })}
        >
          <div className="ov-kpi-top">
            <span className="ov-kpi-label">সফল ভিজিট (Completed)</span>
            <span className="ov-kpi-icon" style={{ background: 'rgba(16, 185, 129, 0.12)', color: '#10b981' }}>
              <CheckCircle2 size={17} />
            </span>
          </div>
          <div className="ov-kpi-val-row">
            <span className="ov-kpi-val">{toBnNum(visitedCount)}</span>
            <span className="ov-delta-badge up">ভিজিট রেট {toBnNum(visitRate.toFixed(1))}%</span>
          </div>
          <div className="ov-mini-track">
            <div style={{ width: `${Math.min(100, visitRate)}%`, background: '#10b981' }} />
          </div>
          <div className="ov-kpi-sub">
            <span>সম্পন্ন {toBnNum(statusCounts.completed)} · চেক-ইন {toBnNum(statusCounts['checked-in'])}</span>
            <ChevronRight size={14} />
          </div>
        </button>

        {/* Card 3: Action / Drop-off */}
        <button
          type="button"
          className="ov-kpi-card"
          style={{ '--kpi-accent': activeQueueCount > 0 ? '#f59e0b' : '#ef4444' }}
          onClick={() =>
            jumpToBookings({ status: activeQueueCount > 0 ? 'pending' : 'cancelled' })
          }
        >
          <div className="ov-kpi-top">
            <span className="ov-kpi-label">
              {activeQueueCount > 0 ? 'অপেক্ষমাণ (Pending / Confirmed)' : 'বাতিল ও নো-শো'}
            </span>
            <span
              className="ov-kpi-icon"
              style={{
                background: activeQueueCount > 0 ? 'rgba(245, 158, 11, 0.14)' : 'rgba(239, 68, 68, 0.12)',
                color: activeQueueCount > 0 ? '#d97706' : '#ef4444',
              }}
            >
              {activeQueueCount > 0 ? <Clock size={17} /> : <AlertCircle size={17} />}
            </span>
          </div>
          <div className="ov-kpi-val-row">
            <span className="ov-kpi-val">{toBnNum(activeQueueCount > 0 ? activeQueueCount : dropOffCount)}</span>
            <span className={`ov-delta-badge ${dropOffRate > 30 ? 'down' : 'flat'}`}>
              ড্রপ-অফ {toBnNum(dropOffRate.toFixed(1))}%
            </span>
          </div>
          <div className="ov-mini-track">
            <div style={{ width: `${Math.min(100, dropOffRate)}%`, background: '#ef4444' }} />
          </div>
          <div className="ov-kpi-sub">
            <span>বাতিল {toBnNum(statusCounts.cancelled)} · নো-শো {toBnNum(statusCounts['no-show'])}</span>
            <ChevronRight size={14} />
          </div>
        </button>

        {/* Card 4: New vs Repeat Patients */}
        <button
          type="button"
          className="ov-kpi-card"
          style={{ '--kpi-accent': '#7c3aed' }}
          onClick={() => jumpToBookings({ status: 'all' })}
        >
          <div className="ov-kpi-top">
            <span className="ov-kpi-label">রিপিট রোগী ও ধরে রাখার হার</span>
            <span className="ov-kpi-icon" style={{ background: 'rgba(124, 58, 237, 0.12)', color: '#7c3aed' }}>
              <RefreshCw size={17} />
            </span>
          </div>
          <div className="ov-kpi-val-row">
            <span className="ov-kpi-val">{toBnNum(repeatRate.toFixed(1))}%</span>
            <span className="ov-delta-badge flat">{toBnNum(repeatCount)} রিপিট</span>
          </div>
          <div className="ov-mini-track">
            <div style={{ width: `${total > 0 ? (categorizedCounts.new / total) * 100 : 0}%`, background: '#10b981' }} />
            <div style={{ width: `${total > 0 ? (categorizedCounts.report / total) * 100 : 0}%`, background: '#f59e0b' }} />
            <div style={{ width: `${total > 0 ? (categorizedCounts.followup / total) * 100 : 0}%`, background: '#7c3aed' }} />
          </div>
          <div className="ov-kpi-sub">
            <span>নতুন {toBnNum(categorizedCounts.new)} · রিপোর্ট {toBnNum(categorizedCounts.report)} · ফলোআপ {toBnNum(categorizedCounts.followup)}</span>
          </div>
        </button>
      </div>

      {/* 4. Interactive 6-Stage Status Funnel Strip */}
      <div className="ov-card">
        <div className="ov-card-head">
          <h4 className="ov-card-title">স্ট্যাটাস ফানেল (যেকোনো স্ট্যাটাসে ক্লিক করলে বুকিং লিস্ট খুলবে)</h4>
          <span className="ov-card-sub">
            {isFiltered && activeRange.start && activeRange.end
              ? `${formatBengaliDate(activeRange.start)} → ${formatBengaliDate(activeRange.end)}`
              : 'সর্বকালীন সক্রিয় বুকিং (আর্কাইভ বাদে)'}
          </span>
        </div>

        <div className="ov-funnel-bar" aria-label="স্ট্যাটাস অনুপাত">
          {STATUS_META.map((st) => {
            const count = statusCounts[st.key] || 0;
            const pct = total > 0 ? (count / total) * 100 : 0;
            if (pct <= 0) return null;
            return (
              <div
                key={st.key}
                title={`${st.label}: ${count} (${pct.toFixed(1)}%)`}
                style={{ width: `${pct}%`, background: st.color }}
              />
            );
          })}
        </div>

        <div className="ov-funnel-pills">
          {STATUS_META.map((st) => {
            const count = statusCounts[st.key] || 0;
            const pct = total > 0 ? ((count / total) * 100).toFixed(1) : '0.0';
            return (
              <button
                key={st.key}
                type="button"
                className="ov-status-pill"
                style={{ '--pill-color': st.color }}
                onClick={() => jumpToBookings({ status: st.key })}
              >
                <div className="ov-status-pill-top">
                  <span className="ov-status-pill-dot" style={{ background: st.color }} />
                  <span>{st.label}</span>
                </div>
                <div className="ov-status-pill-num">
                  <span className="ov-status-pill-count">{toBnNum(count)}</span>
                  <span className="ov-status-pill-pct">{toBnNum(pct)}%</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Row 1 — Daily Dual Trend (2fr) + Weekly Peak Day Analysis (1fr) */}
      <div className="ov-grid-2-1">
        <div className="ov-card">
          <div className="ov-card-head">
            <div>
              <h4 className="ov-card-title">
                <TrendingUp size={17} color="#0d7c73" />
                দৈনিক সিরিয়াল বনাম সফল ভিজিট (গত {toBnNum(trendDays)} দিন)
              </h4>
              <span className="ov-card-sub">বাংলাদেশ সময় অনুযায়ী সঠিক বার ও তারিখ</span>
            </div>
            <div className="ov-mini-tabs">
              {[7, 14, 30].map((d) => (
                <button
                  key={d}
                  type="button"
                  className={`ov-mini-tab ${trendDays === d ? 'active' : ''}`}
                  onClick={() => setTrendDays(d)}
                >
                  {toBnNum(d)} দিন
                </button>
              ))}
            </div>
          </div>

          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={dailyTrendData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="ovGradTotal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0d7c73" stopOpacity={0.34} />
                  <stop offset="95%" stopColor="#0d7c73" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="ovGradVisited" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.32} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} interval={trendDays === 30 ? 3 : 0} />
              <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const row = payload[0].payload;
                  return (
                    <div className="ov-tooltip">
                      <div className="ov-tooltip-title">{row.fullDate}</div>
                      <div className="ov-tooltip-row">
                        <span>● মোট সিরিয়াল</span>
                        <strong>{toBnNum(row.total)} টি</strong>
                      </div>
                      <div className="ov-tooltip-row">
                        <span style={{ color: '#10b981' }}>● সফল ভিজিট</span>
                        <strong>{toBnNum(row.visited)} টি</strong>
                      </div>
                    </div>
                  );
                }}
              />
              <Area type="monotone" dataKey="total" stroke="#0d7c73" strokeWidth={2.5} fill="url(#ovGradTotal)" name="মোট সিরিয়াল" />
              <Area type="monotone" dataKey="visited" stroke="#10b981" strokeWidth={2.5} fill="url(#ovGradVisited)" name="সফল ভিজিট" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="ov-card">
          <div className="ov-card-head">
            <div>
              <h4 className="ov-card-title">
                <Sparkles size={16} color="#0d7c73" />
                সপ্তাহের ব্যস্ততম দিন
              </h4>
              <span className="ov-card-sub">কোন বারে রোগীর চাপ সবচেয়ে বেশি</span>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={weekdayStats.list} margin={{ top: 18, right: 6, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="short" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 11.5 }} allowDecimals={false} />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const d = payload[0].payload;
                  return (
                    <div className="ov-tooltip">
                      <div className="ov-tooltip-title">{d.full}</div>
                      <div className="ov-tooltip-row">
                        <span>মোট সিরিয়াল</span>
                        <strong>{toBnNum(d.count)} টি</strong>
                      </div>
                    </div>
                  );
                }}
              />
              <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={32}>
                {weekdayStats.list.map((entry, idx) => (
                  <Cell
                    key={idx}
                    fill={entry.count === weekdayStats.peak.count && entry.count > 0 ? '#0d7c73' : '#94a3b8'}
                  />
                ))}
                <LabelList dataKey="count" position="top" formatter={(v) => (v > 0 ? toBnNum(v) : '')} style={{ fontSize: 11, fontWeight: 700, fill: '#334155' }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          <div className="ov-insight-strip">
            <span>
              {weekdayStats.peak.count > 0
                ? `🔥 সবচেয়ে ব্যস্ত: ${weekdayStats.peak.full}`
                : 'পর্যাপ্ত ডেটা পাওয়া যায়নি'}
            </span>
            {weekdayStats.peak.count > 0 && <span>{toBnNum(weekdayStats.peak.count)} সিরিয়াল</span>}
          </div>
        </div>
      </div>

      {/* 6. Row 2 — Balanced Equal-Height Leaderboards: Locations (Top 8) & Doctors (Top 8) */}
      <div className="ov-grid-1-1">
        {/* Top 8 Locations */}
        <div className="ov-card">
          <div className="ov-card-head">
            <div>
              <h4 className="ov-card-title">
                <MapPin size={17} color="#d97706" />
                শীর্ষ এলাকাভিত্তিক রোগী
              </h4>
              <span className="ov-card-sub">মোট {toBnNum(locationData.length)} টি এলাকা · ক্লিক করলে রোগীর তালিকা দেখাবে</span>
            </div>
          </div>

          {locationData.length === 0 ? (
            <div className="ov-empty">এই সময়সীমায় কোনো লোকেশন ডেটা নেই</div>
          ) : (
            <div className="ov-rank-list">
              {locationData.slice(0, 8).map((loc, idx) => {
                const pct = breakdownTotal > 0 ? Math.round((loc.count / breakdownTotal) * 100) : 0;
                const fillW = locationData[0]?.count ? Math.max(5, Math.round((loc.count / locationData[0].count) * 100)) : 0;
                return (
                  <button
                    key={loc.name}
                    type="button"
                    className="ov-rank-row"
                    onClick={() => openLocationDrill(loc.name)}
                  >
                    <div className="ov-rank-top">
                      <div className="ov-rank-left">
                        <span className={`ov-rank-num ${idx < 3 ? 'top3' : ''}`}>{toBnNum(idx + 1)}</span>
                        <span className="ov-rank-name">{loc.name}</span>
                      </div>
                      <div className="ov-rank-right">
                        <span className="ov-rank-count">{toBnNum(loc.count)}</span>
                        <span className="ov-rank-pct">({toBnNum(pct)}%)</span>
                      </div>
                    </div>
                    <div className="ov-bar-track">
                      <div className="ov-bar-fill" style={{ width: `${fillW}%`, background: '#d97706' }} />
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {locationData.length > 8 && (
            <button
              type="button"
              className="ov-link-btn"
              onClick={() => setDirectoryModal('locations')}
            >
              <Search size={14} />
              সব {toBnNum(locationData.length)} টি এলাকা দেখুন ও সার্চ করুন
            </button>
          )}
        </div>

        {/* Top 8 Doctors Performance */}
        <div className="ov-card">
          <div className="ov-card-head">
            <div>
              <h4 className="ov-card-title">
                <Stethoscope size={17} color="#0d7c73" />
                শীর্ষ ডাক্তারভিত্তিক পারফরম্যান্স
              </h4>
              <span className="ov-card-sub">মোট {toBnNum(doctorData.length)} জন ডাক্তার · ক্লিক করলে বুকিং লিস্ট খুলবে</span>
            </div>
          </div>

          {doctorData.length === 0 ? (
            <div className="ov-empty">এই সময়সীমায় কোনো ডাক্তার সিরিয়াল নেই</div>
          ) : (
            <div className="ov-rank-list">
              {doctorData.slice(0, 8).map((docItem, idx) => {
                const fillW = doctorData[0]?.count ? Math.max(5, Math.round((docItem.count / doctorData[0].count) * 100)) : 0;
                return (
                  <button
                    key={docItem.name}
                    type="button"
                    className="ov-rank-row"
                    onClick={() => jumpToBookings({ doctor: docItem.name, status: 'all' })}
                  >
                    <div className="ov-rank-top">
                      <div className="ov-rank-left">
                        <span className={`ov-rank-num ${idx < 3 ? 'top3' : ''}`}>{toBnNum(idx + 1)}</span>
                        <div style={{ minWidth: 0 }}>
                          <div className="ov-rank-name">{docItem.name}</div>
                          {docItem.dept && <div className="ov-rank-meta">{docItem.dept}</div>}
                        </div>
                      </div>
                      <div className="ov-rank-right">
                        <span className="ov-rate-badge">সম্পন্ন {toBnNum(docItem.visitRate)}%</span>
                        <span className="ov-rank-count">{toBnNum(docItem.count)}</span>
                      </div>
                    </div>
                    <div className="ov-bar-track">
                      <div className="ov-bar-fill" style={{ width: `${fillW}%`, background: '#0d7c73' }} />
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {doctorData.length > 8 && (
            <button
              type="button"
              className="ov-link-btn"
              onClick={() => setDirectoryModal('doctors')}
            >
              <Search size={14} />
              সব {toBnNum(doctorData.length)} জন ডাক্তার দেখুন ও সার্চ করুন
            </button>
          )}
        </div>
      </div>

      {/* 7. Row 3 — Clean 3-Column Breakdown: Departments · Sources & Referrals · Age & Categories */}
      <div className="ov-grid-3">
        {/* Col 1: Departments */}
        <div className="ov-card">
          <div className="ov-card-head">
            <h4 className="ov-card-title">
              <Building2 size={16} color="#1c5fa8" />
              বিভাগভিত্তিক সিরিয়াল
            </h4>
            <span className="ov-card-sub">{toBnNum(departmentData.length)} বিভাগ</span>
          </div>

          {departmentData.length === 0 ? (
            <div className="ov-empty">কোনো ডেটা নেই</div>
          ) : (
            <div className="ov-rank-list">
              {departmentData.slice(0, 7).map((dept, idx) => {
                const pct = breakdownTotal > 0 ? Math.round((dept.count / breakdownTotal) * 100) : 0;
                const fillW = departmentData[0]?.count ? Math.max(6, Math.round((dept.count / departmentData[0].count) * 100)) : 0;
                return (
                  <div key={dept.name} className="ov-rank-row" style={{ cursor: 'default' }}>
                    <div className="ov-rank-top">
                      <span className="ov-rank-name">{dept.name}</span>
                      <div className="ov-rank-right">
                        <span className="ov-rank-count">{toBnNum(dept.count)}</span>
                        <span className="ov-rank-pct">({toBnNum(pct)}%)</span>
                      </div>
                    </div>
                    <div className="ov-bar-track">
                      <div
                        className="ov-bar-fill"
                        style={{ width: `${fillW}%`, background: BAR_PALETTE[idx % BAR_PALETTE.length] }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Col 2: Booking Sources + Referrals */}
        <div className="ov-card">
          <div className="ov-card-head">
            <h4 className="ov-card-title">
              <Bot size={16} color="#0369a1" />
              বুকিং সোর্স ও রেফারেল
            </h4>
            <span className="ov-card-sub">চ্যানেল বিশ্লেষণ</span>
          </div>

          {/* Channel Segmented Bar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div className="ov-funnel-bar">
              {sourceStats.website > 0 && (
                <div
                  style={{ width: `${breakdownTotal > 0 ? (sourceStats.website / breakdownTotal) * 100 : 0}%`, background: '#0d7c73' }}
                  title={`ওয়েবসাইট: ${sourceStats.website}`}
                />
              )}
              {sourceStats.chatbot > 0 && (
                <div
                  style={{ width: `${breakdownTotal > 0 ? (sourceStats.chatbot / breakdownTotal) * 100 : 0}%`, background: '#0369a1' }}
                  title={`AI চ্যাটবট: ${sourceStats.chatbot}`}
                />
              )}
              {sourceStats.other > 0 && (
                <div
                  style={{ width: `${breakdownTotal > 0 ? (sourceStats.other / breakdownTotal) * 100 : 0}%`, background: '#7c3aed' }}
                  title={`অন্যান্য: ${sourceStats.other}`}
                />
              )}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              <button
                type="button"
                className="ov-pulse-chip"
                onClick={() => jumpToBookings({ source: 'website', status: 'all' })}
              >
                <Globe size={12} color="#0d7c73" />
                ওয়েব: {toBnNum(sourceStats.website)}
              </button>
              <button
                type="button"
                className="ov-pulse-chip"
                onClick={() => jumpToBookings({ source: 'chatbot', status: 'all' })}
              >
                <Bot size={12} color="#0369a1" />
                চ্যাটবট: {toBnNum(sourceStats.chatbot)}
              </button>
              {sourceStats.other > 0 && (
                <span className="ov-pulse-chip" style={{ cursor: 'default' }}>
                  অন্যান্য: {toBnNum(sourceStats.other)}
                </span>
              )}
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--ad-border-soft)', paddingTop: 10 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ad-muted)', marginBottom: 8 }}>
              রেফারেল মাধ্যম
            </div>
            {referralData.length === 0 ? (
              <div className="ov-empty" style={{ padding: 14 }}>কোনো রেফারেল ডেটা নেই</div>
            ) : (
              <div className="ov-rank-list">
                {referralData.slice(0, 5).map((ref, idx) => {
                  const pct = breakdownTotal > 0 ? Math.round((ref.count / breakdownTotal) * 100) : 0;
                  const fillW = referralData[0]?.count ? Math.max(6, Math.round((ref.count / referralData[0].count) * 100)) : 0;
                  return (
                    <div key={ref.name} className="ov-rank-row" style={{ cursor: 'default', padding: '7px 10px' }}>
                      <div className="ov-rank-top">
                        <span className="ov-rank-name" style={{ fontSize: 12.5 }}>{ref.name}</span>
                        <div className="ov-rank-right">
                          <span className="ov-rank-count" style={{ fontSize: 13 }}>{toBnNum(ref.count)}</span>
                          <span className="ov-rank-pct">({toBnNum(pct)}%)</span>
                        </div>
                      </div>
                      <div className="ov-bar-track">
                        <div
                          className="ov-bar-fill"
                          style={{ width: `${fillW}%`, background: BAR_PALETTE[(idx + 2) % BAR_PALETTE.length] }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Col 3: Age Distribution (Fixed Bangla Digits) + Patient Category */}
        <div className="ov-card">
          <div className="ov-card-head">
            <h4 className="ov-card-title">রোগীর বয়স ও ক্যাটাগরি</h4>
            <span className="ov-card-sub">{toBnNum(ageStats.validCount)} জনের বয়স রেকর্ডকৃত</span>
          </div>

          <ResponsiveContainer width="100%" height={195}>
            <BarChart data={ageStats.data} margin={{ top: 18, right: 4, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11.5 }} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const row = payload[0].payload;
                  return (
                    <div className="ov-tooltip">
                      <div className="ov-tooltip-title">বয়স {row.name} বছর</div>
                      <div className="ov-tooltip-row">
                        <span>রোগীর সংখ্যা</span>
                        <strong>{toBnNum(row.count)} জন</strong>
                      </div>
                    </div>
                  );
                }}
              />
              <Bar dataKey="count" fill="#0d7c73" radius={[6, 6, 0, 0]} maxBarSize={30}>
                <LabelList dataKey="count" position="top" formatter={(v) => (v > 0 ? toBnNum(v) : '')} style={{ fontSize: 11, fontWeight: 700, fill: '#334155' }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          <div style={{ borderTop: '1px solid var(--ad-border-soft)', paddingTop: 12, marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ad-muted)' }}>
              রোগীর ধরন (মোট {toBnNum(total)} টি সিরিয়াল)
            </div>
            <div className="ov-funnel-bar">
              <div style={{ width: `${total > 0 ? (categorizedCounts.new / total) * 100 : 0}%`, background: '#10b981' }} />
              <div style={{ width: `${total > 0 ? (categorizedCounts.report / total) * 100 : 0}%`, background: '#f59e0b' }} />
              <div style={{ width: `${total > 0 ? (categorizedCounts.followup / total) * 100 : 0}%`, background: '#7c3aed' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6, fontSize: 12, fontWeight: 700 }}>
              <span className="ov-cat-new">● নতুন: {toBnNum(categorizedCounts.new)}</span>
              <span className="ov-cat-report">● রিপোর্ট: {toBnNum(categorizedCounts.report)}</span>
              <span className="ov-cat-followup">● ফলোআপ: {toBnNum(categorizedCounts.followup)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Location Patient List Modal */}
      {drillLocation && (
        <LocationDrillModal
          location={drillLocation}
          patients={drillPatients}
          onClose={() => setDrillLocation(null)}
        />
      )}

      {/* Searchable All Locations / All Doctors Modal */}
      {directoryModal && (
        <DirectoryModal
          mode={directoryModal}
          items={directoryModal === 'locations' ? locationData : doctorData}
          totalCount={breakdownTotal}
          onSelectLocation={(locName) => openLocationDrill(locName)}
          onSelectDoctor={(docName) => jumpToBookings({ doctor: docName, status: 'all' })}
          onClose={() => setDirectoryModal(null)}
        />
      )}
    </div>
  );
}
