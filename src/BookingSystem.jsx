// src/components/BookingSystem.jsx
// ==================================================
// 📅 BookingSystem — Booking Form + Redirect to Success
// ==================================================
// ✅ FIXED: Bengali day-name matching (trim + lowercase + id fallback)
// ✅ FIXED: Detailed empty-state messages for debugging
// ✅ NEW: Added GA4 Funnel Events (Step 1, 2, 3)
// ==================================================
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, doc, addDoc, collection, runTransaction, trackEvent } from './firebase';
import {
  findPatientByMobile,
  createPatient,
  addPatientVisit,
} from './services/patientService';
import { generateQRCode } from './services/qrService';
import { addLocationFromBooking } from './services/locationService';
import { useHospital } from './context/HospitalContext';
import { useAuth } from './context/AuthContext';
import BangladeshMobileInput, {
  toDisplayFormat,
} from './components/BangladeshMobileInput';
import { trackMetaEvent } from './utils/metaPixel';
import { getBDOffsetDateString } from './utils/bdDate';
import {
  formatSlotLabelBn,
  formatDayTimeTextBn,
  formatTimeSlotsForDay,
  mergeIdenticalTimeSlots,
} from './utils/timeSlots';
import {
  getOverridesForDate,
  getOneTimeDoctorsForDate,
  subscribeToOffDoctors,
} from './services/doctorOverrideService';
import {
  Send,
  Loader2,
  User,
  MapPin,
  Stethoscope,
  CalendarDays,
  ArrowLeft,
  PlusCircle,
  CheckCircle2,
  MessageSquare,
  PhoneCall,
  X,
  Info,
  Ban,
  CalendarX2,
  Lock,
} from 'lucide-react';

import {
  captureCompleteLocation,
  buildBookingLocationPayload,
  formatAreaThanaDistrict,
} from './utils/locationTracker';

// ==================================================
// ✅ Constants
// ==================================================
const DEFAULT_HOSPITAL_ID = 'alafiyah_main';

const BANGLA_DAYS = [
  'রবিবার',
  'সোমবার',
  'মঙ্গলবার',
  'বুধবার',
  'বৃহস্পতিবার',
  'শুক্রবার',
  'শনিবার',
];

const MAX_DAYS_AHEAD = 7;
const BILINGUAL_NAME_REGEX = /^[\u0980-\u09FFA-Za-z\s.\-']*$/;

// ==================================================
// ✅ BD timezone helpers
// ==================================================
const getBDTodayString = () => {
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const bd = new Date(utc + 6 * 60 * 60000);
  return `${bd.getFullYear()}-${String(bd.getMonth() + 1).padStart(2, '0')}-${String(
    bd.getDate()
  ).padStart(2, '0')}`;
};

const getTodayString = getBDTodayString;

const toEnglishDigits = (str) => {
  const banglaDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  const englishDigits = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  return str.replace(/[০-৯]/g, (char) =>
    banglaDigits.indexOf(char) !== -1
      ? englishDigits[banglaDigits.indexOf(char)]
      : char
  );
};

const toBanglaDigits = (val) => {
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(val ?? '').replace(/\d/g, (d) => bn[Number(d)]);
};

const SHORT_MONTHS_BN = [
  'জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
  'জুলাই', 'আগস্ট', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে',
];

const SHORT_WEEKDAYS_BN = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'];

// ==================================================
// ✅ 7-Day Quick Date Picker (Doctor-Aware Active Days)
// ==================================================
function QuickSevenDayPicker({ selectedDate, onDateChange, allowedDays }) {
  const daysList = useMemo(() => {
    const out = [];
    for (let i = 0; i <= MAX_DAYS_AHEAD; i++) {
      const dateStr = getBDOffsetDateString(i);
      const [y, m, d] = dateStr.split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      const wdIdx = dt.getDay();
      const fullDayName = BANGLA_DAYS[wdIdx];
      const isAllowed = !allowedDays || allowedDays.length === 0 || allowedDays.includes(fullDayName);
      out.push({
        dateStr,
        tag: i === 0 ? 'আজ' : i === 1 ? 'কাল' : SHORT_MONTHS_BN[m - 1],
        dayNumBn: toBanglaDigits(String(d).padStart(2, '0')),
        shortWd: SHORT_WEEKDAYS_BN[wdIdx],
        fullDayName,
        isAllowed,
      });
    }
    return out;
  }, [allowedDays]);

  return (
    <div className="quick-days-grid" role="radiogroup" aria-label="আগামী ৭ দিনের তারিখ নির্বাচন">
      {daysList.map((item) => {
        const isSelected = selectedDate === item.dateStr;
        return (
          <button
            key={item.dateStr}
            type="button"
            disabled={!item.isAllowed}
            onClick={() => item.isAllowed && onDateChange(item.dateStr)}
            className={`quick-day-card ${isSelected ? 'is-selected' : ''} ${
              !item.isAllowed ? 'is-disabled' : 'is-available'
            }`}
            title={
              item.isAllowed
                ? `${item.dateStr} (${item.fullDayName}) — চেম্বার আছে`
                : `${item.fullDayName} — চেম্বার বন্ধ`
            }
          >
            <span className="qdc-tag">{item.tag}</span>
            <span className="qdc-num">{item.dayNumBn}</span>
            <span className="qdc-wd">{item.isAllowed ? item.shortWd : 'বন্ধ'}</span>
          </button>
        );
      })}
    </div>
  );
}

// ==================================================
// ✅ Custom Calendar with allowed days support
// ==================================================
function CustomCalendar({ selectedDate, onDateChange, allowedDays }) {
  const today = new Date();
  const todayStr = getTodayString();

  const maxDateStr = getBDOffsetDateString(MAX_DAYS_AHEAD);

  const [viewDate, setViewDate] = useState(() => {
    if (selectedDate) {
      const parts = selectedDate.split('-').map(Number);
      return new Date(parts[0], parts[1] - 1, parts[2]);
    }
    return new Date(today.getFullYear(), today.getMonth(), today.getDate());
  });

  useEffect(() => {
    if (selectedDate) {
      const parts = selectedDate.split('-').map(Number);
      setViewDate(new Date(parts[0], parts[1] - 1, parts[2]));
    }
  }, [selectedDate]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthNames = [
    'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
    'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর',
  ];
  const dayNames = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'];

  const isDayAllowed = (dateStr) => {
    if (!allowedDays || allowedDays.length === 0) return true;
    const d = new Date(dateStr + 'T00:00:00');
    const banglaDayName = BANGLA_DAYS[d.getDay()];
    return allowedDays.includes(banglaDayName);
  };

  return (
    <div className="custom-calendar">
      <div className="cal-header">
        <button type="button" onClick={() => setViewDate(new Date(year, month - 1, 1))}>
          &lt;
        </button>
        <span>{monthNames[month]} {year}</span>
        <button type="button" onClick={() => setViewDate(new Date(year, month + 1, 1))}>
          &gt;
        </button>
      </div>
      <div className="cal-grid cal-weekdays">
        {dayNames.map((d) => (
          <div key={d} className="cal-day-name">{d}</div>
        ))}
      </div>
      <div className="cal-grid cal-days">
        {Array.from({ length: firstDay }).map((_, i) => (
          <div key={`empty-${i}`} className="cal-day empty"></div>
        ))}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const isSelected = selectedDate === dateStr;
          const isPast = dateStr < todayStr;
          const isFutureBeyondMax = dateStr > maxDateStr;
          const allowed = isDayAllowed(dateStr);
          const isDisabled = isPast || isFutureBeyondMax || !allowed;
          const isToday = dateStr === todayStr;

          return (
            <div
              key={day}
              className={`cal-day ${isSelected ? 'selected' : ''} ${isDisabled ? 'disabled' : ''} ${isToday ? 'today' : ''} ${!allowed && !isPast ? 'not-allowed' : ''}`}
              onClick={() => !isDisabled && onDateChange(dateStr)}
              title={!allowed ? 'ডাক্তার এই দিনে চেম্বারে থাকেন না' : ''}
            >
              {day}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ==================================================
// ✅ CSS (আগের মতোই আছে, কোনো পরিবর্তন নেই)
// ==================================================
const BookingCSS = `
  .booking-wrapper { max-width: 650px; margin: 40px auto; padding: 20px; font-family: 'Hind Siliguri', 'Noto Sans Bengali', Arial, sans-serif; background: #f4f7f6; border-radius: 20px; }
  .booking-card { background: #fff; border-radius: 16px; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06); padding: 30px; border: 1px solid #e2e8f0; min-height: 500px; position: relative; }
  .booking-title { text-align: center; color: #0f766e; font-size: 24px; font-weight: 700; margin-bottom: 25px!important; font-family:'Hind Siliguri','Noto Sans Bengali',Arial,sans-serif;}

  /* 4-State Trustworthy Soft-Prompt Location Card */
  .loc-soft-card {
    background: #F0FAF9;
    border: 1px solid #B2E2DC;
    border-radius: 14px;
    padding: 16px 20px;
    margin-bottom: 22px;
    display: flex;
    align-items: flex-start;
    gap: 14px;
    transition: all 0.2s ease;
  }
  .loc-soft-icon {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    background: #0D7C73;
    color: #FFFFFF;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    box-shadow: 0 6px 14px -4px rgba(13, 124, 115, 0.4);
  }
  .loc-soft-content {
    flex: 1;
    min-width: 0;
  }
  .loc-soft-title {
    margin: 0 0 4px;
    font-family: 'Hind Siliguri', 'Noto Sans Bengali', sans-serif;
    font-size: 15.5px;
    font-weight: 700;
    color: #1B365D;
    line-height: 1.35;
  }
  .loc-soft-sub {
    margin: 0 0 12px;
    font-size: 13px;
    color: #475569;
    line-height: 1.55;
  }
  .loc-soft-actions {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    margin-bottom: 10px;
  }
  .loc-btn-primary {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 8px 16px;
    border-radius: 9999px;
    border: none;
    background: #0D7C73;
    color: #FFFFFF;
    font-family: 'Hind Siliguri', 'Noto Sans Bengali', sans-serif;
    font-size: 13.5px;
    font-weight: 700;
    cursor: pointer;
    box-shadow: 0 4px 12px -3px rgba(13, 124, 115, 0.42);
    transition: background 0.16s ease, transform 0.16s ease;
  }
  .loc-btn-primary:hover {
    background: #0A635C;
    transform: translateY(-1px);
  }
  .loc-btn-secondary {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 8px 15px;
    border-radius: 9999px;
    border: 1px solid #CBD5E1;
    background: #FFFFFF;
    color: #334155;
    font-family: 'Hind Siliguri', 'Noto Sans Bengali', sans-serif;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.15s ease, border-color 0.15s ease;
  }
  .loc-btn-secondary:hover {
    background: #F8FAFC;
    border-color: #94A3B8;
  }
  .loc-privacy-note {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 12px;
    color: #64748B;
    line-height: 1.45;
  }
  .loc-loading-card {
    background: #F0FAF9;
    border: 1px solid #B2E2DC;
    border-radius: 14px;
    padding: 16px 20px;
    margin-bottom: 22px;
    display: flex;
    align-items: center;
    gap: 12px;
    color: #0F766E;
    font-size: 13.5px;
    font-weight: 600;
    line-height: 1.55;
  }
  .loc-success-banner {
    background: #ECFDF5;
    border: 1px solid #A7F3D0;
    border-radius: 12px;
    padding: 12px 16px;
    margin-bottom: 22px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
    color: #065F46;
    font-size: 13.5px;
  }
  .loc-success-left {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1;
    min-width: 200px;
    line-height: 1.45;
  }
  .loc-success-actions {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
  }
  .loc-edit-link {
    background: #FFFFFF;
    border: 1px solid #A7F3D0;
    color: #047857;
    border-radius: 9999px;
    padding: 4px 12px;
    font-size: 12.5px;
    font-weight: 700;
    cursor: pointer;
    font-family: inherit;
    transition: background 0.15s ease;
  }
  .loc-edit-link:hover {
    background: #D1FAE5;
  }
  .loc-skipped-banner {
    background: #F8FAFC;
    border: 1px solid #E2E8F0;
    border-radius: 12px;
    padding: 12px 16px;
    margin-bottom: 22px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
    color: #475569;
    font-size: 13px;
    line-height: 1.5;
  }
  .loc-skipped-left {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    flex: 1;
    min-width: 200px;
  }
  .loc-retry-link {
    background: transparent;
    border: none;
    color: #0D7C73;
    font-size: 12.5px;
    font-weight: 700;
    cursor: pointer;
    font-family: inherit;
    padding: 2px 4px;
    text-decoration: underline;
    white-space: nowrap;
  }
  .loc-detected-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 6px;
  }
  .loc-detected-chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 9px;
    border-radius: 9999px;
    background: #FFFFFF;
    border: 1px solid #A7F3D0;
    color: #065F46;
    font-size: 12px;
    font-weight: 600;
  }
  .loc-fields-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
  }
  @media (max-width: 600px) {
    .loc-fields-grid {
      grid-template-columns: 1fr;
    }
  }

  .doctor-profile-card { background: linear-gradient(135deg, #1565C0 0%, #1976D2 50%, #2196F3 100%); border-radius: 16px; padding: 20px; margin-bottom: 24px; color: #fff; box-shadow: 0 8px 20px rgba(13,148,136,0.25); text-align: center; }
  .doctor-profile-avatar { width: 80px; height: 80px; border-radius: 50%; background: rgba(255,255,255,0.2); border: 3px solid rgba(255,255,255,0.5); margin: 0 auto 12px; display: flex; align-items: center; justify-content: center; font-size: 32px; font-weight: 800; overflow: hidden; padding: 0; transition: transform 0.2s ease, box-shadow 0.2s ease; }
  .doctor-profile-avatar img { width: 100%; height: 100%; object-fit: cover; border-radius: 50%; display: block; }
  .doctor-profile-avatar.clickable { cursor: pointer; }
  .doctor-profile-avatar.clickable:hover { transform: scale(1.05); box-shadow: 0 0 0 4px rgba(255,255,255,0.35), 0 8px 20px rgba(0,0,0,0.25); }
  .doctor-profile-name { font-size: 22px; font-weight: 800; margin-bottom: 4px; }
  .doctor-profile-specialty { font-size: 15px; font-weight: 700; color: #fef3c7; margin-bottom: 6px; }
  .doctor-profile-quals { font-size: 13px; opacity: 0.95; line-height: 1.5; white-space: pre-line; margin-bottom: 6px; }
  .doctor-profile-workplace { font-size: 13px; opacity: 0.9; line-height: 1.5; white-space: pre-line; margin-bottom: 8px; }
  .doctor-profile-dept { display: inline-block; background: rgba(255,255,255,0.2); padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; margin-bottom: 4px; }
  .doctor-profile-times { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin-top: 10px; }
  .doctor-profile-time { background: rgba(255,255,255,0.2); padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; }

  .lightbox-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.88); z-index: 99999; display: flex; align-items: center; justify-content: center; padding: 20px; animation: lightboxFadeIn 0.25s ease; backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px); }
  @keyframes lightboxFadeIn { from { opacity: 0; } to { opacity: 1; } }
  .lightbox-content { position: relative; max-width: 90vw; max-height: 90vh; display: flex; flex-direction: column; align-items: center; gap: 16px; animation: lightboxZoomIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1); }
  @keyframes lightboxZoomIn { from { transform: scale(0.85); opacity: 0; } to { transform: scale(1); opacity: 1; } }
  .lightbox-image { max-width: 100%; max-height: 75vh; width: auto; height: auto; border-radius: 16px; box-shadow: 0 20px 60px rgba(0,0,0,0.5); background: #fff; object-fit: contain; display: block; }
  .lightbox-close-btn { position: absolute; top: -50px; right: -10px; width: 42px; height: 42px; border-radius: 50%; background: rgba(255,255,255,0.95); color: #1e293b; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(0,0,0,0.3); transition: all 0.2s ease; z-index: 1; }
  .lightbox-close-btn:hover { background: #dc2626; color: #fff; transform: rotate(90deg) scale(1.08); box-shadow: 0 6px 20px rgba(220,38,38,0.5); }
  .lightbox-close-btn:active { transform: rotate(90deg) scale(0.95); }
  .lightbox-caption { color: #fff; font-size: 16px; font-weight: 700; text-align: center; font-family: 'Hind Siliguri','Noto Sans Bengali',Arial,sans-serif; text-shadow: 0 2px 8px rgba(0,0,0,0.5); padding: 0 20px; line-height: 1.4; }
  .lightbox-caption-sub { font-size: 13px; font-weight: 500; opacity: 0.85; margin-top: 4px; font-style: italic; }

  @keyframes locationFadeIn { from { opacity: 0; } to { opacity: 1; } }
  @keyframes locationSlideUp { from { opacity: 0; transform: translateY(20px) scale(0.95); } to { opacity: 1; transform: translateY(0) scale(1); } }
  .location-modal-overlay { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.7); z-index: 99998; display: flex; align-items: center; justify-content: center; padding: 20px; backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px); animation: locationFadeIn 0.2s ease; }
  .location-modal-box { background: #fff; border-radius: 16px; max-width: 440px; width: 100%; max-height: 88vh; overflow-y: auto; box-shadow: 0 25px 60px rgba(0, 0, 0, 0.35); position: relative; animation: locationSlideUp 0.3s ease; }
  .location-modal-header { padding: 18px 22px; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; background: linear-gradient(135deg, #0891b2, #0e7490); border-radius: 16px 16px 0 0; color: #fff; }
  .location-modal-header h3 { margin: 0; font-size: 16px; font-weight: 700; display: flex; align-items: center; gap: 8px; }
  .location-modal-close { background: rgba(255,255,255,0.2); border: none; border-radius: 50%; width: 32px; height: 32px; cursor: pointer; color: #fff; display: flex; align-items: center; justify-content: center; }
  .location-modal-close:hover { background: rgba(255,255,255,0.3); }
  .location-modal-body { padding: 20px 22px; }
  .location-summary-box { background: #ecfdf5; border: 1.5px solid #86efac; border-radius: 12px; padding: 16px; margin-bottom: 16px; text-align: center; }
  .location-summary-label { font-size: 12.5px; color: #065f46; font-weight: 700; margin-bottom: 6px; letter-spacing: 0; }
  .location-summary-value { font-size: 18px; font-weight: 800; color: #166534; line-height: 1.4; }
  .distance-big-box { background: linear-gradient(135deg, #0891b2, #0e7490); border-radius: 12px; padding: 20px; margin-bottom: 16px; text-align: center; color: #fff; box-shadow: 0 8px 20px rgba(8, 145, 178, 0.3); }
  .distance-big-label { font-size: 12.5px; opacity: 0.92; margin-bottom: 6px; font-weight: 600; letter-spacing: 0; }
  .distance-big-value { font-size: 40px; font-weight: 900; line-height: 1; margin-bottom: 4px; }
  .distance-big-category { font-size: 13px; opacity: 0.9; font-weight: 600; }
  .hospital-info-box { background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 10px; padding: 12px 14px; margin-bottom: 16px; font-size: 12.5px; line-height: 1.6; color: #1e40af; }
  .hospital-info-title { font-weight: 700; margin-bottom: 4px; }
  .hospital-info-sub { font-size: 11.5px; opacity: 0.85; margin-top: 2px; }
  .directions-btn { display: flex; align-items: center; justify-content: center; gap: 8px; background: linear-gradient(135deg, #16a34a, #15803d); color: #fff; padding: 14px; border-radius: 10px; text-decoration: none; font-size: 15px; font-weight: 700; box-shadow: 0 4px 12px rgba(22, 163, 74, 0.3); transition: all 0.2s ease; }
  .directions-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(22, 163, 74, 0.4); }
  .location-helper-text { font-size: 11.5px; color: #94a3b8; text-align: center; margin-top: 12px; margin-bottom: 0; line-height: 1.5; }

  .allowed-days-hint { background: #f0fdfa; border: 1px solid #99f6e4; border-radius: 10px; padding: 10px 14px; margin-bottom: 12px; font-size: 13px; color: #0f766e; display: flex; align-items: center; gap: 8px; }
  .allowed-days-hint strong { color: #115e59; }

  .form-section { margin-bottom: 25px; }
  .section-title { font-size: 15px; font-weight: 700; color: #334155; display: flex; align-items: center; gap: 8px; margin-bottom: 15px; padding-bottom: 10px; border-bottom: 1px solid #f1f5f9; }
  .form-group { margin-bottom: 15px; }
  .form-group label { display: block; font-size: 13.5px; font-weight: 600; color: #475569; margin-bottom: 6px; }
  .required-asterisk { color: #dc2626; margin-left: 4px; }
  .input, .select, .textarea { width: 100%; padding: 12px 14px; border: 1.5px solid #cbd5e1; border-radius: 10px; font-size: 14px; font-family: inherit; color: #1e293b; background: #fff; transition: all 0.2s ease; box-sizing: border-box; }
  .input:focus, .select:focus, .textarea:focus { outline: none; border-color: #0d9488; box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.15); }
  .textarea { resize: vertical; min-height: 80px; }
  .conditional-field { margin-top: 10px; padding: 10px; background: #f0fdfa; border-left: 3px solid #0d9488; border-radius: 0 8px 8px 0; animation: slideDown 0.3s ease; }
  @keyframes slideDown { from { opacity: 0; transform: translateY(-5px); } to { opacity: 1; transform: translateY(0); } }
  .day-badge { display: inline-block; background: #0f766e; color: #fff; padding: 4px 10px; border-radius: 20px; font-size: 12px; margin-top: 5px; }
  .doctor-options { max-height: 250px; overflow-y: auto; border: 1px solid #e2e8f0; border-radius: 8px; margin-top: 10px; background: #fff; }
  .doctor-option { padding: 12px 15px; border-bottom: 1px solid #f1f5f9; cursor: pointer; display: flex; justify-content: space-between; align-items: center; }
  .doctor-option:last-child { border-bottom: none; }
  .doctor-option:hover, .doctor-option.selected { background: #f0fdfa; }
  .doctor-option.is-off { background: #fef2f2 !important; cursor: not-allowed; opacity: 0.8; }
  .doctor-name { font-weight: 700; color: #1e293b; font-size: 15px; }
  .doctor-details { font-size: 12.5px; color: #64748b; margin-top: 2px; text-align: left; }
  .slot-display { margin-top: 6px; display: flex; flex-wrap: wrap; gap: 6px; }
  .slot-badge { background: #08eb9ff1; padding: 2px 12px; border-radius: 12px; font-size: 12px; color: #1e293b; border: 1px solid #e2e8f0; }
  .clear-doctor-btn { width: 100%; padding: 10px; margin-top: 10px; background: #f1f5f9; border: 1px dashed #cbd5e1; color: #475569; border-radius: 8px; cursor: pointer; font-size: 14px; font-weight: 600; transition: all 0.2s; }
  .clear-doctor-btn:hover { background: #e2e8f0; color: #1e293b; }
  .summary-box { background: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 12px; padding: 15px; margin-bottom: 20px; }
  .summary-row { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 14px; }
  .summary-label { color: #64748b; font-weight: 500; }
  .summary-value { color: #1e293b; font-weight: 700; text-align: right; }
  .submit-btn { width: 100%; padding: 14px; background: linear-gradient(45deg, #0d9488, #14b8a6); border: none; border-radius: 12px; color: white; font-size: 16px; font-weight: 700; cursor: pointer; display: flex; justify-content: center; align-items: center; gap: 8px; transition: all 0.3s; box-shadow: 0 4px 6px -1px rgba(13, 148, 136, 0.2); }
  .submit-btn:hover { transform: translateY(-2px); box-shadow: 0 10px 15px -3px rgba(13, 148, 136, 0.3); }
  .submit-btn:active { transform: scale(0.96); }
  .submit-btn:disabled { background: #94a3b8; cursor: not-allowed; }
  .spin { animation: spin 1s linear infinite; }
  @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

  .custom-calendar { background: linear-gradient(135deg, #0d9488, #0f766e); padding: 20px; border-radius: 16px; color: white; box-shadow: 0 10px 25px rgba(13, 148, 136, 0.3); margin-bottom: 20px; }
  .cal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; font-weight: 800; font-size: 16px; }
  .cal-header button { background: rgba(255,255,255,0.2); border: none; color: white; width: 30px; height: 30px; border-radius: 50%; cursor: pointer; font-size: 16px; display: flex; align-items: center; justify-content: center; }
  .cal-header button:hover { background: rgba(255,255,255,0.4); }
  .cal-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 5px; text-align: center; }
  .cal-weekdays { display: grid; grid-template-columns: repeat(7, 1fr); gap: 5px; margin-bottom: 10px; padding-bottom: 10px; border-bottom: 1px solid rgba(255, 255, 255, 0.2); }
  .cal-day-name { font-size: 13px; font-weight: 700; color: rgba(255, 255, 255, 0.9); display: flex; align-items: center; justify-content: center; height: 30px; }
  .cal-day { width: 35px; height: 35px; display: flex; align-items: center; justify-content: center; border-radius: 50%; cursor: pointer; font-size: 14px; margin: 0 auto; transition: 0.2s; }
  .cal-day:hover { background: rgba(255,255,255,0.2); }
  .cal-day.empty { pointer-events: none; }
  .cal-day.selected { background: #fff; color: #0d9488; font-weight: 800; box-shadow: 0 4px 10px rgba(0,0,0,0.2); }
  .cal-day.today { border: 2px solid rgba(255,255,255,0.8); }
  .cal-day.disabled { opacity: 0.4; cursor: not-allowed; background: transparent; }
  .cal-day.not-allowed { opacity: 0.3; text-decoration: line-through; }
  .cal-day.not-allowed:hover { background: transparent; }

  @media (max-width: 600px) {
    .booking-wrapper { margin: 0; padding: 10px 10px 92px; }
    .booking-card { padding: 18px 14px; border-radius: 16px; }
    .booking-title { font-size: 20px; margin-bottom: 16px; }
    .doctor-profile-card { padding: 16px 14px; margin-bottom: 18px; }
    .doctor-profile-name { font-size: 20px; line-height: 1.35; }
    .doctor-profile-quals, .doctor-profile-workplace { font-size: 14px; line-height: 1.55; }
    .loc-soft-card { padding: 14px; gap: 11px; flex-direction: column; }
    .loc-soft-icon { width: 38px; height: 38px; }
    .loc-soft-actions { width: 100%; }
    .loc-btn-primary, .loc-btn-secondary { flex: 1 1 100%; justify-content: center; text-align: center; }
    .input, .select, .textarea { font-size: 16px; padding: 11px 12px; }
    .doctor-option { flex-wrap: wrap; gap: 8px; padding: 11px 12px; }
    .custom-calendar { padding: 14px 10px; border-radius: 14px; }
    .cal-header { margin-bottom: 14px; font-size: 15px; }
    .cal-grid, .cal-weekdays { gap: 3px; }
    .cal-day-name { font-size: 11.5px; height: 26px; }
    .cal-day { width: 100%; max-width: 34px; height: 32px; font-size: 12.5px; }
    .summary-row { flex-direction: column; gap: 3px; }
    .summary-value { text-align: left; }
    .lightbox-close-btn { top: -46px; right: 0; width: 38px; height: 38px; }
    .lightbox-image { max-height: 68vh; border-radius: 12px; }
    .lightbox-caption { font-size: 14px; }
    .distance-big-value { font-size: 34px; }
  }
`;

// ==================================================
// ✅ Main Component
// ==================================================
export default function BookingSystem({
  departments,
  panels,
  preselectedDoctorId,
  onBack,
}) {
  const navigate = useNavigate();
  const { currentHospital } = useHospital();
  const hospitalId = currentHospital?.id || DEFAULT_HOSPITAL_ID;
  const { user } = useAuth();

  const isDirectBooking = !!preselectedDoctorId;

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    nameEn: '',
    age: '',
    mobile: '',
    gender: 'পুরুষ',
    area: '',
    thana: '',
    district: '',
    address: '',
    referralSource: '',
    referredDoctorName: '',
    otherReferralNote: '',
    departmentId: '',
  });

  const [selectedDate, setSelectedDate] = useState(getTodayString());
  const [selectedDayName, setSelectedDayName] = useState('');
  const [availableDoctors, setAvailableDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [doctorSearch, setDoctorSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // ✅ NEW: Track Step 1 (Prevents multiple fires on every keystroke)
  const [hasTrackedStep1, setHasTrackedStep1] = useState(false);

  // Lightbox + location popup + collapsible optional details
  const [showImageLightbox, setShowImageLightbox] = useState(false);
  const [showLocationDetails, setShowLocationDetails] = useState(false);
  const [showExtraInfo, setShowExtraInfo] = useState(false);

  // Location (4-state Soft-Prompt: 'prompt' | 'loading' | 'captured' | 'skipped')
  const [bookingLocation, setBookingLocation] = useState(null);
  const [locationStatus, setLocationStatus] = useState('prompt');
  const addressInputRef = useRef(null);

  // ✅ Chamber OFF + one-time doctors
  const [offDoctorIds, setOffDoctorIds] = useState(new Set());
  const [chamberOffAlert, setChamberOffAlert] = useState(null);

  // ==================================================
  // ✅ Doctor's allowed days (from panels)
  // ==================================================
  const doctorAllowedDays = useMemo(() => {
    if (!preselectedDoctorId || !panels || panels.length === 0) return [];

    const allowed = [];
    panels.forEach((panel) => {
      const activeIds = panel.activeDoctorIds || [];
      if (activeIds.includes(preselectedDoctorId)) {
        allowed.push(panel.name);
      }
    });

    return allowed;
  }, [preselectedDoctorId, panels]);

  // ==================================================
  // ✅ User-Initiated Location Capture (Trustworthy Soft-Prompt — NEVER auto-called on page load)
  // ==================================================
  const handleRequestLocation = async () => {
    setLocationStatus('loading');
    try {
      const location = await captureCompleteLocation();
      if (location?.gps) {
        setBookingLocation(location);
        setLocationStatus('captured');

        const detectedArea = location.geo?.area || '';
        const detectedThana = location.geo?.thana || '';
        const detectedDistrict = location.geo?.district || '';
        const combinedAddress =
          formatAreaThanaDistrict({
            area: detectedArea,
            thana: detectedThana,
            district: detectedDistrict,
          }) ||
          (location.summary && location.summary !== 'Unknown Location'
            ? location.summary
            : location.geo?.fullAddress || '');

        setFormData((prev) => {
          const nextArea = prev.area.trim() ? prev.area : detectedArea;
          const nextThana = prev.thana.trim() ? prev.thana : detectedThana;
          const nextDistrict = prev.district.trim() ? prev.district : detectedDistrict;
          const nextAddress =
            formatAreaThanaDistrict({
              area: nextArea,
              thana: nextThana,
              district: nextDistrict,
            }) ||
            (prev.address.trim() ? prev.address : combinedAddress);

          return {
            ...prev,
            area: nextArea,
            thana: nextThana,
            district: nextDistrict,
            address: nextAddress,
          };
        });

        console.log('📍 Booking location captured:', {
          area: detectedArea,
          thana: detectedThana,
          district: detectedDistrict,
          summary: location.summary,
          hasGPS: true,
          distance: location.distance?.distanceText,
        });
      } else {
        setLocationStatus('skipped');
      }
    } catch (err) {
      console.warn('⚠️ Booking location capture declined/failed:', err);
      setLocationStatus('skipped');
    }
  };

  const handleSkipLocation = () => {
    setLocationStatus('skipped');
  };

  const handleEditAddressManual = () => {
    if (addressInputRef.current) {
      addressInputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      addressInputRef.current.focus();
    }
  };

  // ==================================================
  // ✅ ESC closes modals
  // ==================================================
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (showImageLightbox) setShowImageLightbox(false);
        if (showLocationDetails) setShowLocationDetails(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showImageLightbox, showLocationDetails]);

  // ==================================================
  // ✅ Subscribe to Chamber OFF doctors
  // ==================================================
  useEffect(() => {
    if (!hospitalId || !selectedDate) return;

    const unsub = subscribeToOffDoctors(
      hospitalId,
      selectedDate,
      (ids) => {
        console.log('🔍 [BookingSystem] Off doctors for', selectedDate, ':', [...ids]);
        setOffDoctorIds(ids);
      },
      (err) => {
        console.error('❌ [BookingSystem] Off doctors subscription error:', err);
      }
    );

    return () => unsub();
  }, [hospitalId, selectedDate]);

  // ==================================================
  // ✅ Direct booking — auto-select doctor
  // ==================================================
  useEffect(() => {
    if (!preselectedDoctorId || !departments || departments.length === 0) return;

    let foundDoctor = null;
    let foundDept = null;

    for (const dept of departments) {
      const doc = (dept.doctors || []).find((d) => d.id === preselectedDoctorId);
      if (doc) {
        foundDoctor = doc;
        foundDept = dept;
        break;
      }
    }

    if (foundDoctor) {
      const docWithDept = {
        ...foundDoctor,
        deptName: foundDept.name,
        deptId: foundDept.id,
      };
      setSelectedDoctor(docWithDept);
      setFormData((prev) => ({
        ...prev,
        departmentId: foundDept.id,
      }));
      console.log('✅ Direct booking: doctor pre-selected:', foundDoctor.name);
    } else {
      console.warn('⚠️ Direct booking: doctor not found for ID:', preselectedDoctorId);
    }
  }, [preselectedDoctorId, departments]);

  // ==================================================
  // ✅ Chamber OFF alert — সব ক্ষেত্রে (direct + normal booking)
  // ==================================================
  useEffect(() => {
    if (!selectedDoctor) {
      setChamberOffAlert(null);
      return;
    }
    if (!offDoctorIds.has(selectedDoctor.id)) {
      setChamberOffAlert(null);
      return;
    }

    let cancelled = false;
    (async () => {
      const today = new Date();
      let suggested = null;

      // Next available date — skip OFF days + skip non-chamber days
      for (let i = 1; i <= MAX_DAYS_AHEAD; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const dayName = BANGLA_DAYS[d.getDay()];

        // Skip if doctor doesn't chamber on this day (only for direct booking)
        if (isDirectBooking && doctorAllowedDays.length > 0) {
          if (!doctorAllowedDays.includes(dayName)) continue;
        }

        // For normal booking — find a day where doctor has a panel
        if (!isDirectBooking) {
          const hasPanel = panels.some(
            (p) => p.name === dayName && (p.activeDoctorIds || []).includes(selectedDoctor.id)
          );
          if (!hasPanel) continue;
        }

        // Check if doctor is OFF on this date
        try {
          const { offIds } = await getOverridesForDate(hospitalId, dateStr);
          if (!offIds.has(selectedDoctor.id)) {
            suggested = dateStr;
            break;
          }
        } catch {
          suggested = dateStr;
          break;
        }
      }

      if (!cancelled) {
        setChamberOffAlert({
          doctor: selectedDoctor,
          suggestedDate: suggested,
        });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [selectedDoctor, offDoctorIds, hospitalId, isDirectBooking, doctorAllowedDays, panels]);

  // ==================================================
  // ✅ Direct booking — auto-move to allowed date
  // ==================================================
  useEffect(() => {
    if (!isDirectBooking || doctorAllowedDays.length === 0) return;

    const today = new Date();
    const currentDateObj = new Date(selectedDate + 'T00:00:00');
    const currentDayName = BANGLA_DAYS[currentDateObj.getDay()];
    const isCurrentAllowed = doctorAllowedDays.includes(currentDayName);

    if (!isCurrentAllowed) {
      for (let i = 0; i <= MAX_DAYS_AHEAD; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        const dayName = BANGLA_DAYS[d.getDay()];
        if (doctorAllowedDays.includes(dayName)) {
          const yyyy = d.getFullYear();
          const mm = String(d.getMonth() + 1).padStart(2, '0');
          const dd = String(d.getDate()).padStart(2, '0');
          setSelectedDate(`${yyyy}-${mm}-${dd}`);
          break;
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDirectBooking, doctorAllowedDays.join(',')]);

  // ==================================================
  // ✅ Load available doctors for selected date (FIXED)
  // ==================================================
  useEffect(() => {
    if (isDirectBooking) return;
    if (!panels || panels.length === 0) {
      setAvailableDoctors([]);
      return;
    }
    if (!departments || departments.length === 0) {
      setAvailableDoctors([]);
      return;
    }

    const loadDoctors = async () => {
      const dateObj = new Date(selectedDate + 'T00:00:00');
      const englishDay = dateObj.getDay();
      const dayName = BANGLA_DAYS[englishDay];
      setSelectedDayName(dayName);

      // 🔍 DEBUG: Panels & Day Name matching
      console.log('📅 Date:', selectedDate, '| Day:', dayName);
      console.log('📋 Panels:', panels.map(p => ({ id: p.id, name: p.name })));

      // ✅ FIXED: Robust matching (trim + lowercase + id fallback)
      const dayLower = dayName.toLowerCase().trim();
      const dayPanel = panels.find((p) => {
        const nameLower = (p.name || '').toLowerCase().trim();
        const idLower = (p.id || '').toLowerCase().trim();
        return nameLower === dayLower || idLower === dayLower;
      });

      console.log('🎯 Matched Panel:', dayPanel ? dayPanel.name : 'NONE');

      const activeIds = dayPanel ? (dayPanel.activeDoctorIds || []) : [];
      console.log('👨‍⚕️ Active IDs:', activeIds);

      let filteredDocs = [];

      // Regular doctors from panel
      departments.forEach((dept) => {
        const deptDoctors = dept.doctors || [];
        deptDoctors.forEach((doc) => {
          if (activeIds.includes(doc.id)) {
            filteredDocs.push({ ...doc, deptName: dept.name, deptId: dept.id });
          }
        });
      });

      // ✅ One-time doctors for this specific date
      try {
        const oneTimeDocs = await getOneTimeDoctorsForDate(hospitalId, selectedDate);
        oneTimeDocs.forEach((entry) => {
          if (entry.doctorSnapshot && !filteredDocs.find((d) => d.id === entry.doctorId)) {
            filteredDocs.push({
              ...entry.doctorSnapshot,
              deptName: entry.doctorSnapshot.deptName || 'One-time',
              isOneTime: true,
            });
          }
        });
        if (oneTimeDocs.length > 0) {
          console.log(`📋 [BookingSystem] +${oneTimeDocs.length} one-time doctors for ${selectedDate}`);
        }
      } catch (err) {
        console.warn('⚠️ One-time doctors load error:', err);
      }

      console.log('✅ Final Filtered Doctors:', filteredDocs.length);
      setAvailableDoctors(filteredDocs);
    };

    loadDoctors();
  }, [selectedDate, panels, departments, isDirectBooking, hospitalId]);

  // ==================================================
  // ✅ Update selected day name
  // ==================================================
  useEffect(() => {
    const dateObj = new Date(selectedDate + 'T00:00:00');
    setSelectedDayName(BANGLA_DAYS[dateObj.getDay()]);
  }, [selectedDate]);

  // ==================================================
  // ✅ Input handlers
  // ==================================================
  const handleNameKeyDown = (e) => {
    if (
      e.key === 'Backspace' ||
      e.key === 'Delete' ||
      e.key === 'Tab' ||
      e.key === 'Enter' ||
      e.key === 'ArrowLeft' ||
      e.key === 'ArrowRight' ||
      e.key === 'ArrowUp' ||
      e.key === 'ArrowDown' ||
      e.key === 'Home' ||
      e.key === 'End' ||
      e.ctrlKey ||
      e.metaKey ||
      e.key.length > 1
    ) {
      return;
    }
    if (!/^[\u0980-\u09FFA-Za-z\s.\-']$/.test(e.key)) {
      e.preventDefault();
    }
  };

  const handleNamePaste = (e) => {
    const pasted = (e.clipboardData || window.clipboardData).getData('text');
    if (!BILINGUAL_NAME_REGEX.test(pasted)) {
      e.preventDefault();
      alert('অনুগ্রহ করে বাংলা বা ইংরেজি অক্ষরে নাম লিখুন');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    // ✅ GA4 Step 1: Track when patient starts typing name or age
    if ((name === 'nameEn' || name === 'age') && value.length > 1 && !hasTrackedStep1) {
      trackEvent('step_1_patient_info', {
        field_typing: name,
      });
      setHasTrackedStep1(true);
    }

    if (name === 'age') {
      setFormData((prev) => ({ ...prev, [name]: toEnglishDigits(value) }));
    } else if (name === 'nameEn') {
      const cleaned = value.replace(/[^\u0980-\u09FFA-Za-z\s.\-']/g, '');
      setFormData((prev) => ({ ...prev, [name]: cleaned }));
    } else if (name === 'area' || name === 'thana' || name === 'district') {
      setFormData((prev) => {
        const updated = { ...prev, [name]: value };
        return {
          ...updated,
          address: formatAreaThanaDistrict({
            area: updated.area,
            thana: updated.thana,
            district: updated.district,
          }),
        };
      });
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }

    if (name === 'departmentId' && !isDirectBooking) setSelectedDoctor(null);
    setSuccessMsg('');
  };

  // ✅ Helper: get Bangla chamber weekdays for any doctor from panels
  const getDoctorChamberDays = (docId) => {
    if (!docId || !Array.isArray(panels)) return [];
    const days = [];
    panels.forEach((p) => {
      if ((p.activeDoctorIds || []).includes(docId)) {
        const matchedDay = BANGLA_DAYS.find(
          (bd) =>
            (p.name || '').trim().toLowerCase() === bd.toLowerCase() ||
            (p.id || '').trim().toLowerCase() === bd.toLowerCase()
        );
        if (matchedDay && !days.includes(matchedDay)) {
          days.push(matchedDay);
        }
      }
    });
    return days;
  };

  // ==================================================
  // ✅ Handle doctor selection (auto-select nearest active chamber date!)
  // ==================================================
  const handleDoctorSelect = (doc) => {
    setSelectedDoctor(doc);

    // Auto-select nearest active chamber day if current selectedDate isn't one of this doctor's days
    const docDays = getDoctorChamberDays(doc.id);
    if (docDays.length > 0 && !doc.isOneTime) {
      const curDateObj = new Date(selectedDate + 'T00:00:00');
      const curDayName = BANGLA_DAYS[curDateObj.getDay()];
      if (!docDays.includes(curDayName)) {
        for (let i = 0; i <= MAX_DAYS_AHEAD; i++) {
          const candidateStr = getBDOffsetDateString(i);
          const dObj = new Date(candidateStr + 'T00:00:00');
          if (docDays.includes(BANGLA_DAYS[dObj.getDay()])) {
            setSelectedDate(candidateStr);
            break;
          }
        }
      }
    }

    // ✅ GA4 Step 2: Track doctor selection
    trackEvent('step_2_doctor_selected', {
      doctor_id: doc.id,
      doctor_name: doc.name,
      department: doc.deptName || 'unknown',
      is_direct_booking: isDirectBooking,
    });
  };

  // ==================================================
  // ✅ Submit
  // ==================================================
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg('');

    try {
      // Validate (minimal required fields: Bangla/English name + valid 11-digit mobile)
      if (!formData.nameEn.trim()) throw new Error('রোগীর নাম লিখুন');
      if (!formData.mobile.trim()) throw new Error('মোবাইল নম্বর লিখুন');
      if (formData.mobile.length !== 13 || !formData.mobile.startsWith('880')) {
        throw new Error('সঠিক ১১ digit মোবাইল নম্বর লিখুন (যেমন: 01889885094)');
      }
      if (!selectedDoctor) throw new Error('ডাক্তার নির্বাচন করুন');
      if (!selectedDate) throw new Error('তারিখ নির্বাচন করুন');

      // ✅ Chamber OFF guard
      if (offDoctorIds.has(selectedDoctor.id)) {
        throw new Error(
          'এই ডাক্তার এই তারিখে চেম্বার বন্ধ রেখেছেন। অনুগ্রহ করে অন্য তারিখ নির্বাচন করুন।'
        );
      }

      // ✅ Direct booking — check allowed day
      if (isDirectBooking && doctorAllowedDays.length > 0) {
        const dateObj = new Date(selectedDate + 'T00:00:00');
        const dayName = BANGLA_DAYS[dateObj.getDay()];
        if (!doctorAllowedDays.includes(dayName)) {
          throw new Error(`ডাক্তার ${dayName} দিনে চেম্বারে থাকেন না।`);
        }
      }

      if (typeof hospitalId !== 'string') {
        throw new Error('hospitalId অবশ্যই একটি স্ট্রিং হতে হবে।');
      }

      const patientName = formData.nameEn.trim();
      const bookingDateStr = selectedDate;
      const counterKey = `${selectedDoctor.id}_${bookingDateStr}`;
      const counterRef = doc(db, 'hospitals', hospitalId, 'counters', counterKey);

      // ✅ ১ ও ২ একসাথে প্যারালালে (রোগী খোঁজা + অ্যাটমিক সিরিয়াল কাউন্টার — ২ গুণ দ্রুত!)
      const [existingPatient, serialNo] = await Promise.all([
        findPatientByMobile(hospitalId, formData.mobile).catch(() => null),
        runTransaction(db, async (tx) => {
          const counterDoc = await tx.get(counterRef);
          const nowIso = new Date().toISOString();
          if (counterDoc.exists()) {
            const nextSerial = (counterDoc.data().count || 0) + 1;
            tx.set(
              counterRef,
              {
                count: nextSerial,
                doctorId: selectedDoctor.id,
                doctorName: selectedDoctor.name,
                date: bookingDateStr,
                updatedAt: nowIso,
              },
              { merge: true }
            );
            return nextSerial;
          }
          tx.set(counterRef, {
            count: 1,
            doctorId: selectedDoctor.id,
            doctorName: selectedDoctor.name,
            date: bookingDateStr,
            createdAt: nowIso,
          });
          return 1;
        }),
      ]);

      let patientId = existingPatient?.id || null;
      const isNewPatient = !existingPatient;

      if (!existingPatient) {
        try {
          const newPatient = await createPatient(hospitalId, {
            name: patientName,
            nameEn: patientName,
            mobile: formData.mobile,
            age: formData.age,
            gender: formData.gender,
            address: formData.address,
          });
          patientId = newPatient.id;
        } catch (pErr) {
          console.warn('⚠️ createPatient warning (non-blocking):', pErr.message);
        }
      }

      // 3) Referral source
      const finalReferralSource =
        formData.referralSource ||
        (isDirectBooking ? 'Doctor Link' : 'Walk-in / নিজে এসেছেন');

      // 4) Appointment doc
      const appointmentData = {
        ...formData,
        name: patientName,
        nameEn: patientName,
        age: formData.age,
        mobile: formData.mobile,
        doctorNameEn: selectedDoctor.nameEn || '',
        referralSource: finalReferralSource,
        remarks: formData.referralSource === 'Refer Doctor'
          ? formData.referredDoctorName
          : (formData.referralSource === 'অন্যান্য' ? formData.otherReferralNote : ''),
        patientId,
        doctorId: selectedDoctor.id,
        doctorName: selectedDoctor.name,
        doctorDept: selectedDoctor.deptName,
        doctorQuals: selectedDoctor.quals || '',
        doctorTime: formatTimeSlotsForDay(selectedDoctor.timeSlots, selectedDayName),
        bookingDate: selectedDate,
        bookingDay: selectedDayName,
        serialNo,
        status: 'pending',
        timestamp: new Date().toISOString(),
        isNew: isNewPatient,
        isRead: false,
        hospitalId,
        fromDoctorLink: isDirectBooking,
        isOneTimeBooking: !!selectedDoctor.isOneTime,

        // Location payload (includes area, thana/upazila, district)
        ...buildBookingLocationPayload(bookingLocation, formData.address, {
          area: formData.area,
          thana: formData.thana,
          district: formData.district,
        }),
      };

      const docRef = await addDoc(
        collection(db, 'hospitals', hospitalId, 'appointments'),
        appointmentData
      );

      // ✅ ৫. নন-ক্রিটিক্যাল কাজগুলো ব্যাকগ্রাউন্ডে (ইউজারকে বসিয়ে না রেখে তাৎক্ষণিক কনফার্ম!)
      fetch('/api/notify-booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hospitalId, appointmentId: docRef.id }),
        keepalive: true,
      }).catch(() => {});

      if (patientId) {
        addPatientVisit(hospitalId, {
          patientId,
          doctorName: selectedDoctor.name,
          visitDate: selectedDate,
        }).catch(() => {});
      }

      if (formData.address && formData.address.trim()) {
        addLocationFromBooking(hospitalId, formData.address, docRef.id).catch((locErr) =>
          console.warn('⚠️ addLocationFromBooking failed (non-critical):', locErr)
        );
      }

      generateQRCode(hospitalId, docRef.id).catch((qrErr) =>
        console.warn('QR generation failed (non-critical):', qrErr)
      );

      setSuccessMsg(
        'আপনার সিরিয়ালটি সফলভাবে কনফার্ম করা হয়েছে। চেক-ইন করতে QR কোড ব্যবহার করুন।'
      );

      // ✅ GA4 Step 3: Track booking completed
      trackEvent('step_3_booking_completed', {
        doctor_id: selectedDoctor.id,
        doctor_name: selectedDoctor.name,
        serial_no: serialNo,
        is_new_patient: isNewPatient,
      });

      // 7) GA4 event (Legacy)
      trackEvent('booking_complete', {
        doctor_id: selectedDoctor.id,
        doctor_name: selectedDoctor.name,
        hospital_id: hospitalId,
        from_doctor_link: isDirectBooking,
        referral_source: finalReferralSource,
      });

      // 8) Meta Pixel — Schedule
      trackMetaEvent(
        'Schedule',
        {
          value: 0,
          currency: 'BDT',
          content_name: 'Doctor Appointment',
          content_category: 'Healthcare',
          content_ids: [selectedDoctor.id],
          status: 'confirmed',
        },
        {
          name: formData.nameEn,
          phone: formData.mobile,
        }
      );

      // 9) Meta Pixel — CompleteRegistration (new patient)
      if (isNewPatient) {
        trackMetaEvent(
          'CompleteRegistration',
          {
            value: 0,
            currency: 'BDT',
            status: 'completed',
          },
          {
            name: formData.nameEn,
            phone: formData.mobile,
          }
        );
      }

      // 10) Instant redirect to success page
      navigate(`/booking-success/${docRef.id}`, {
        state: {
          fromDoctorLink: isDirectBooking,
          doctorId: selectedDoctor.id,
        },
      });
    } catch (error) {
      console.error('Booking error:', error);
      const isQuota =
        error?.code === 'resource-exhausted' ||
        String(error?.message || '').toLowerCase().includes('quota');
      if (isQuota) {
        alert(
          'সার্ভারে সাময়িক চাপ থাকায় এখন অনলাইনে বুকিং সম্পন্ন করা যায়নি। অনুগ্রহ করে সরাসরি হেল্পলাইনে কল করুন: 01886-776512'
        );
      } else {
        alert(error.message || 'বুকিং সম্পন্ন হয়নি। অনুগ্রহ করে আবার চেষ্টা করুন।');
      }
    } finally {
      setLoading(false);
    }
  };

  // ==================================================
  // ✅ All Hospital Doctors (Doctor-First Flow) + Effective Chamber Days
  // ==================================================
  const allHospitalDoctors = useMemo(() => {
    const list = [];
    (departments || []).forEach((dept) => {
      (dept.doctors || []).forEach((doc) => {
        const chamberDays = [];
        (panels || []).forEach((p) => {
          if ((p.activeDoctorIds || []).includes(doc.id)) {
            const matchedDay = BANGLA_DAYS.find(
              (bd) =>
                (p.name || '').trim().toLowerCase() === bd.toLowerCase() ||
                (p.id || '').trim().toLowerCase() === bd.toLowerCase()
            );
            if (matchedDay && !chamberDays.includes(matchedDay)) {
              chamberDays.push(matchedDay);
            }
          }
        });
        list.push({
          ...doc,
          deptName: dept.name,
          deptId: dept.id,
          chamberDays,
        });
      });
    });
    // Include any one-time doctors for the currently selected date
    (availableDoctors || []).forEach((doc) => {
      if (doc.isOneTime && !list.some((d) => d.id === doc.id)) {
        list.push({ ...doc, chamberDays: [selectedDayName] });
      }
    });
    return list;
  }, [departments, panels, availableDoctors, selectedDayName]);

  const effectiveAllowedDays = useMemo(() => {
    if (isDirectBooking && doctorAllowedDays.length > 0) return doctorAllowedDays;
    if (!selectedDoctor) return [];
    if (selectedDoctor.isOneTime) return [selectedDayName];
    const fromPanels = [];
    (panels || []).forEach((p) => {
      if ((p.activeDoctorIds || []).includes(selectedDoctor.id)) {
        const matchedDay = BANGLA_DAYS.find(
          (bd) =>
            (p.name || '').trim().toLowerCase() === bd.toLowerCase() ||
            (p.id || '').trim().toLowerCase() === bd.toLowerCase()
        );
        if (matchedDay && !fromPanels.includes(matchedDay)) {
          fromPanels.push(matchedDay);
        }
      }
    });
    return fromPanels;
  }, [isDirectBooking, doctorAllowedDays, selectedDoctor, panels, selectedDayName]);

  const filteredDoctors = useMemo(() => {
    const q = doctorSearch.trim().toLowerCase();
    return allHospitalDoctors.filter((doc) => {
      if (formData.departmentId && doc.deptId !== formData.departmentId) return false;
      if (q) {
        const hay = `${doc.name || ''} ${doc.deptName || ''} ${doc.specialty || ''} ${doc.quals || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allHospitalDoctors, formData.departmentId, doctorSearch]);

  const allowedDaysText = effectiveAllowedDays.join(', ');

  // ✅ 3-Step Live Visual Progress Indicator State (Doctor -> Date -> Patient Info)
  const step1Done = Boolean(selectedDoctor);
  const step2Done = Boolean(selectedDate && (!selectedDoctor || effectiveAllowedDays.length === 0 || effectiveAllowedDays.includes(selectedDayName)));
  const step3Done = Boolean(
    formData.nameEn?.trim() &&
    String(formData.mobile || '').replace(/\D/g, '').length >= 10
  );
  const currentStep = !step1Done ? 1 : !step2Done ? 2 : !step3Done ? 3 : 4;

  const scrollToStep = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  // ==================================================
  // ✅ Render
  // ==================================================
  return (
    <div className="booking-wrapper">
      <style>{BookingCSS + `
        .quick-days-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 8px;
          margin-top: 6px;
        }
        @media (min-width: 540px) {
          .quick-days-grid {
            grid-template-columns: repeat(8, minmax(0, 1fr));
          }
        }
        .quick-day-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 2px;
          padding: 9px 4px;
          border-radius: 13px;
          border: 1.5px solid #E2E8F0;
          background: #FFFFFF;
          color: #0F2942;
          cursor: pointer;
          font-family: inherit;
          transition: all 0.16s ease;
        }
        .quick-day-card.is-available:hover {
          border-color: #0D7C73;
          background: #F0FDFA;
          transform: translateY(-1px);
        }
        .quick-day-card.is-selected {
          background: linear-gradient(135deg, #0D7C73 0%, #0D9488 100%);
          border-color: #0D7C73;
          color: #FFFFFF;
          box-shadow: 0 8px 18px -8px rgba(13, 124, 115, 0.65);
        }
        .quick-day-card.is-disabled {
          background: #F8FAFC;
          border-color: #EEF2F6;
          color: #94A3B8;
          opacity: 0.52;
          cursor: not-allowed;
        }
        .qdc-tag { font-size: 10.5px; font-weight: 700; opacity: 0.85; line-height: 1.1; }
        .qdc-num { font-size: 17px; font-weight: 800; line-height: 1.2; }
        .qdc-wd { font-size: 11px; font-weight: 700; opacity: 0.9; line-height: 1.1; }
        .bk-row-2 {
          display: grid;
          grid-template-columns: 1fr 1.45fr;
          gap: 12px;
        }
        @media (max-width: 540px) {
          .bk-row-2 { grid-template-columns: 1fr; }
        }
        .gender-pills-row {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 8px;
        }
        .gender-pill-btn {
          padding: 10px 8px;
          border-radius: 11px;
          border: 1.5px solid #CBD5E1;
          background: #FFFFFF;
          color: #475569;
          font-family: inherit;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.16s ease;
        }
        .gender-pill-btn.active {
          background: #ECFDF8;
          border-color: #0D7C73;
          color: #0D7C73;
        }
        .loc-inline-btn {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 4px 11px;
          border-radius: 999px;
          border: 1px solid #99F6E4;
          background: #ECFDF8;
          color: #0D7C73;
          font-family: inherit;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.16s ease;
        }
        .loc-inline-btn:hover {
          background: #0D7C73;
          color: #FFFFFF;
        }
      `}</style>
      <div className="booking-card">
        {/* ✅ Back button (mobile) */}
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              marginBottom: 16,
              padding: '8px 14px',
              background: '#f1f5f9',
              border: 'none',
              borderRadius: 8,
              color: '#475569',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <ArrowLeft size={14} />
            ফিরে যান
          </button>
        )}

        <form onSubmit={handleSubmit}>
          <h2 className="booking-title">রোগীর ডাক্তার বুকিং ফর্ম</h2>

          {/* ✅ 3-Step Interactive Progress Stepper */}
          <div
            role="navigation"
            aria-label="বুকিং ধাপসমূহ"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: 8,
              padding: '12px 12px',
              marginBottom: 22,
              borderRadius: 16,
              background: 'rgba(248, 250, 252, 0.92)',
              border: '1px solid #E2E8F0',
              boxShadow: '0 6px 20px -12px rgba(15, 23, 42, 0.1)',
            }}
          >
            {[
              {
                num: 1,
                bn: '১',
                label: 'ডাক্তার নির্বাচন',
                done: step1Done,
                targetId: isDirectBooking ? 'bk-step-date' : 'bk-step-doctor',
              },
              { num: 2, bn: '২', label: 'তারিখ (৭ দিন)', done: step2Done, targetId: 'bk-step-date' },
              { num: 3, bn: '৩', label: 'রোগীর তথ্য', done: step3Done, targetId: 'bk-step-patient' },
            ].map((st) => {
              const isActive = currentStep === st.num;
              return (
                <button
                  key={st.num}
                  type="button"
                  onClick={() => scrollToStep(st.targetId)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '9px 10px',
                    borderRadius: 12,
                    border: isActive
                      ? '1.5px solid #0D7C73'
                      : st.done
                      ? '1px solid #A7F3D0'
                      : '1px solid #E2E8F0',
                    background: isActive
                      ? '#ECFDF5'
                      : st.done
                      ? '#FFFFFF'
                      : '#FFFFFF',
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontFamily: 'inherit',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <span
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: '50%',
                      flexShrink: 0,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 12.5,
                      fontWeight: 800,
                      background: st.done
                        ? '#0D7C73'
                        : isActive
                        ? '#12366A'
                        : '#E2E8F0',
                      color: st.done || isActive ? '#FFFFFF' : '#64748B',
                    }}
                  >
                    {st.done ? '✓' : st.bn}
                  </span>
                  <span style={{ minWidth: 0 }}>
                    <span
                      style={{
                        display: 'block',
                        fontSize: 11,
                        fontWeight: 700,
                        color: st.done ? '#0D7C73' : isActive ? '#12366A' : '#94A3B8',
                        lineHeight: 1.15,
                      }}
                    >
                      ধাপ {st.bn}
                    </span>
                    <span
                      style={{
                        display: 'block',
                        fontSize: 12.5,
                        fontWeight: 700,
                        color: '#0F172A',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        marginTop: 1,
                      }}
                    >
                      {st.label}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* ✅ Chamber OFF alert (direct booking) */}
          {selectedDoctor && offDoctorIds.has(selectedDoctor.id) && (
            <div
              style={{
                background: '#fef2f2',
                border: '2px solid #fca5a5',
                borderRadius: 12,
                padding: '16px 20px',
                marginBottom: 20,
                color: '#991b1b',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <Ban size={24} style={{ flexShrink: 0, marginTop: 2 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 16, fontWeight: 800, marginBottom: 6 }}>
                    আজকে {selectedDoctor.name} এর চেম্বার অফ রেখেছেন
                  </div>
                  <div style={{ fontSize: 13.5, lineHeight: 1.6, marginBottom: 14 }}>
                    আপনি চাইলে পরবর্তী চেম্বারে দিন সিরিয়াল নিতে পারবেন।
                  </div>

                  {chamberOffAlert?.suggestedDate && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDate(chamberOffAlert.suggestedDate);
                      }}
                      style={{
                        padding: '10px 20px',
                        background: '#1c5fa8',
                        color: '#fff',
                        border: 'none',
                        borderRadius: 8,
                        fontSize: 14,
                        fontWeight: 700,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                      }}
                    >
                      <CalendarDays size={16} />
                      {chamberOffAlert.suggestedDate} তারিখে সিরিয়াল নিন →
                    </button>
                  )}

                  {!chamberOffAlert?.suggestedDate && (
                    <div style={{ fontSize: 12.5, opacity: 0.85, fontStyle: 'italic' }}>
                      পরবর্তী উপলব্ধ তারিখ খোঁজা হচ্ছে...
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ✅ Doctor profile card (direct booking) */}
          {isDirectBooking && selectedDoctor && (
            <div className="doctor-profile-card">
              <div
                className={`doctor-profile-avatar ${
                  selectedDoctor.imageUrl ? 'clickable' : ''
                }`}
                onClick={() => {
                  if (selectedDoctor.imageUrl) setShowImageLightbox(true);
                }}
                title={selectedDoctor.imageUrl ? 'ছবিতে ক্লিক করে বড় দেখুন' : ''}
              >
                {selectedDoctor.imageUrl ? (
                  <img src={selectedDoctor.imageUrl} alt={selectedDoctor.name} />
                ) : (
                  <User size={40} strokeWidth={1.5} color="#ffffff" />
                )}
              </div>
              <div className="doctor-profile-name">{selectedDoctor.name}</div>
              {selectedDoctor.specialty && (
                <div className="doctor-profile-specialty">{selectedDoctor.specialty}</div>
              )}
              {selectedDoctor.quals && (
                <div className="doctor-profile-quals">{selectedDoctor.quals}</div>
              )}
              {selectedDoctor.workplace && (
                <div className="doctor-profile-workplace">{selectedDoctor.workplace}</div>
              )}
              {selectedDoctor.deptName && (
                <div className="doctor-profile-dept">{selectedDoctor.deptName}</div>
              )}
              {selectedDoctor.timeSlots && selectedDoctor.timeSlots.length > 0 && (
                <div className="doctor-profile-times">
                  {mergeIdenticalTimeSlots(selectedDoctor.timeSlots).map((slot, idx) => (
                    <span key={idx} className="doctor-profile-time">
                      ⏱ {formatSlotLabelBn(slot)}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ==================== STEP 1: DOCTOR SELECTION (FIRST!) ==================== */}
          {!isDirectBooking && (
            <div className="form-section" id="bk-step-doctor">
              <div className="section-title">
                <Stethoscope size={18} /> ধাপ ১: বিভাগ ও ডাক্তার নির্বাচন{' '}
                <span className="required-asterisk">*</span>
              </div>

              <div className="bk-row-2" style={{ marginBottom: 12 }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>বিভাগ</label>
                  <select
                    className="select"
                    name="departmentId"
                    value={formData.departmentId}
                    onChange={handleChange}
                  >
                    <option value="">সব বিভাগ</option>
                    {departments.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>ডাক্তার খুঁজুন</label>
                  <input
                    type="text"
                    className="input"
                    value={doctorSearch}
                    onChange={(e) => setDoctorSearch(e.target.value)}
                    placeholder="ডাক্তারের নাম বা বিশেষজ্ঞতা লিখুন..."
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>
                  পছন্দের ডাক্তার বেছে নিন <span className="required-asterisk">*</span>
                </label>
                <div className="doctor-options">
                  {filteredDoctors.length === 0 ? (
                    <div
                      style={{
                        padding: '15px',
                        textAlign: 'center',
                        color: '#64748b',
                        fontSize: '14px',
                      }}
                    >
                      <p>⚠️ এই বিভাগে বা নামে কোনো ডাক্তার পাওয়া যায়নি।</p>
                    </div>
                  ) : (
                    filteredDoctors.map((doc) => {
                      const isSelected = selectedDoctor?.id === doc.id;
                      const isOffToday = isSelected && offDoctorIds.has(doc.id);
                      const daysLabel =
                        doc.chamberDays && doc.chamberDays.length > 0
                          ? doc.chamberDays.join(', ')
                          : '';
                      return (
                        <div
                          key={doc.id}
                          className={`doctor-option ${isSelected ? 'selected' : ''} ${
                            isOffToday ? 'is-off' : ''
                          }`}
                          onClick={() => handleDoctorSelect(doc)}
                        >
                          <div>
                            <div className="doctor-name">
                              {doc.name}
                              {doc.isOneTime && (
                                <span
                                  style={{
                                    marginLeft: 8,
                                    fontSize: 10,
                                    padding: '2px 8px',
                                    background: '#dbeafe',
                                    color: '#1e40af',
                                    borderRadius: 10,
                                    fontWeight: 600,
                                  }}
                                >
                                  এই দিনে
                                </span>
                              )}
                              {isOffToday && (
                                <span
                                  style={{
                                    marginLeft: 8,
                                    fontSize: 11,
                                    padding: '2px 8px',
                                    background: '#dc2626',
                                    color: '#fff',
                                    borderRadius: 10,
                                  }}
                                >
                                  এই দিন চেম্বার অফ
                                </span>
                              )}
                            </div>
                            <div className="doctor-details">
                              {doc.deptName} · {doc.specialty || doc.quals}
                            </div>
                            <div className="slot-display" style={{ flexWrap: 'wrap', gap: 6 }}>
                              {daysLabel && (
                                <span
                                  className="slot-badge"
                                  style={{ background: '#eff6ff', color: '#1e40af', borderColor: '#bfdbfe' }}
                                >
                                  📅 {daysLabel}
                                </span>
                              )}
                              {doc.timeSlots && doc.timeSlots.length > 0 && (
                                <span className="slot-badge">
                                  ⏱ {formatDayTimeTextBn(doc.timeSlots, selectedDayName) || formatSlotLabelBn(doc.timeSlots[0])}
                                </span>
                              )}
                            </div>
                          </div>
                          {isSelected && !isOffToday && (
                            <CheckCircle2 size={18} color="#0d9488" style={{ flexShrink: 0 }} />
                          )}
                        </div>
                      );
                    })
                  )}
                </div>

                {selectedDoctor && (
                  <button
                    type="button"
                    className="clear-doctor-btn"
                    onClick={() => setSelectedDoctor(null)}
                  >
                    অন্য ডাক্তার বাছাই করুন
                  </button>
                )}
              </div>
            </div>
          )}

          {/* ==================== STEP 2: 7-DAY ACTIVE DATE SELECTION ==================== */}
          <div className="form-section" id="bk-step-date">
            <div className="section-title">
              <CalendarDays size={18} /> ধাপ ২: চেম্বারের তারিখ নির্বাচন (আগামী ৭ দিন){' '}
              <span className="required-asterisk">*</span>
            </div>

            {selectedDoctor && effectiveAllowedDays.length > 0 && (
              <div className="allowed-days-hint" style={{ marginBottom: 12 }}>
                <CalendarDays size={16} />
                <span>
                  <strong>{selectedDoctor.name} চেম্বারে বসেন:</strong> {allowedDaysText}
                  <br />
                  <span style={{ fontSize: '12px', opacity: 0.85 }}>
                    শুধুমাত্র অ্যাক্টিভ তারিখগুলোতে ক্লিক করে সিরিয়াল নেওয়া যাবে
                  </span>
                </span>
              </div>
            )}

            <div className="form-group" style={{ marginBottom: 0 }}>
              <QuickSevenDayPicker
                selectedDate={selectedDate}
                onDateChange={setSelectedDate}
                allowedDays={effectiveAllowedDays}
              />
              {selectedDayName && (
                <span className="day-badge" style={{ marginTop: 10 }}>
                  নির্বাচিত তারিখ: {toBanglaDigits(selectedDate)} ({selectedDayName})
                </span>
              )}
            </div>
          </div>

          {/* ==================== STEP 3: MINIMAL PATIENT INFO ==================== */}
          <div className="form-section" id="bk-step-patient">
            <div className="section-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <User size={18} /> ধাপ ৩: রোগীর তথ্য <span className="required-asterisk">*</span>
              </span>
              <span style={{ fontSize: 11.5, fontWeight: 700, color: '#0D7C73', background: '#f0fdfa', border: '1px solid #99f6e4', padding: '2px 9px', borderRadius: 999 }}>
                মাত্র ২টি তথ্য দিন
              </span>
            </div>

            <div className="bk-row-2">
              <div className="form-group">
                <label>
                  রোগীর নাম (বাংলা বা ইংরেজি) <span className="required-asterisk">*</span>
                </label>
                <input
                  type="text"
                  className="input"
                  name="nameEn"
                  value={formData.nameEn}
                  onChange={handleChange}
                  required
                  placeholder="যেমন: আব্দুল্লাহ মামুন বা Abdullah"
                  autoComplete="name"
                />
              </div>

              <div className="form-group">
                <BangladeshMobileInput
                  value={formData.mobile}
                  onChange={(val) => setFormData((prev) => ({ ...prev, mobile: val }))}
                  label="মোবাইল নম্বর"
                  required={true}
                  placeholder="০১XXXXXXXXX"
                  name="mobile"
                />
              </div>
            </div>

            {/* Collapsible Optional Fields (Age, Gender, Address, Referral) */}
            <div style={{ marginTop: 4 }}>
              <button
                type="button"
                onClick={() => setShowExtraInfo((prev) => !prev)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  padding: '9px 12px',
                  borderRadius: 10,
                  border: '1px dashed #cbd5e1',
                  background: showExtraInfo ? '#f8fafc' : '#ffffff',
                  color: '#475569',
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <PlusCircle size={15} color="#0D7C73" />
                  বয়স, লিঙ্গ ও ঠিকানা যোগ করুন (ঐচ্ছিক)
                </span>
                <span style={{ fontSize: 11.5, color: '#0D7C73' }}>
                  {showExtraInfo ? 'লুকান ▲' : 'খুলুন ▼'}
                </span>
              </button>

              {showExtraInfo && (
                <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #f1f5f9' }}>
                  <div className="bk-row-2">
                    <div className="form-group">
                      <label>বয়স (ঐচ্ছিক)</label>
                      <input
                        type="text"
                        className="input"
                        name="age"
                        value={formData.age}
                        onChange={handleChange}
                        placeholder="যেমন: ২৫ বা 25"
                      />
                    </div>

                    <div className="form-group">
                      <label>লিঙ্গ (ঐচ্ছিক)</label>
                      <div className="gender-pills-row">
                        {['পুরুষ', 'মহিলা', 'অন্যান্য'].map((g) => (
                          <button
                            key={g}
                            type="button"
                            className={`gender-pill-btn ${formData.gender === g ? 'active' : ''}`}
                            onClick={() => setFormData((prev) => ({ ...prev, gender: g }))}
                          >
                            {g}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Inline Location Auto-fill + Address */}
                  {locationStatus === 'loading' && (
                    <div className="loc-loading-card" role="status" aria-live="polite" style={{ marginBottom: 12 }}>
                      <Loader2 size={18} className="spin" color="#0D7C73" style={{ flexShrink: 0 }} />
                      <span>আপনার এলাকা ও আসল থানা শনাক্ত করা হচ্ছে...</span>
                    </div>
                  )}

                  {locationStatus === 'captured' ? (
                    <div className="form-group">
                      <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span>বর্তমান ঠিকানা — এলাকা, থানা ও জেলা (ঐচ্ছিক)</span>
                        <button
                          type="button"
                          className="loc-inline-btn"
                          onClick={handleEditAddressManual}
                        >
                          পরিবর্তন করুন
                        </button>
                      </label>
                      <div className="loc-fields-grid">
                        <div>
                          <label style={{ fontSize: '12px', color: '#64748b', marginBottom: 4 }}>
                            এলাকা / গ্রাম
                          </label>
                          <input
                            ref={addressInputRef}
                            type="text"
                            className="input"
                            name="area"
                            value={formData.area}
                            onChange={handleChange}
                            placeholder="যেমন: বাকলিয়া, চকবাজার"
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: '12px', color: '#64748b', marginBottom: 4 }}>
                            থানা / উপজেলা
                          </label>
                          <input
                            type="text"
                            className="input"
                            name="thana"
                            value={formData.thana}
                            onChange={handleChange}
                            placeholder="যেমন: বাকলিয়া থানা, চকবাজার থানা"
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: '12px', color: '#64748b', marginBottom: 4 }}>
                            জেলা
                          </label>
                          <input
                            type="text"
                            className="input"
                            name="district"
                            value={formData.district}
                            onChange={handleChange}
                            placeholder="যেমন: চট্টগ্রাম জেলা"
                          />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="form-group">
                      <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span>বর্তমান ঠিকানা (ঐচ্ছিক)</span>
                        <button
                          type="button"
                          className="loc-inline-btn"
                          onClick={handleRequestLocation}
                        >
                          <MapPin size={13} /> আমার এলাকা অটো-ফিল
                        </button>
                      </label>
                      <input
                        ref={addressInputRef}
                        type="text"
                        className="input"
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        placeholder="যেমন: চকবাজার, চট্টগ্রাম"
                      />
                    </div>
                  )}

                  {/* Referral Info */}
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>রেফারেল তথ্য — কীভাবে আমাদের সম্পর্কে জেনেছেন? (ঐচ্ছিক)</label>
                    <select
                      className="select"
                      name="referralSource"
                      value={formData.referralSource}
                      onChange={handleChange}
                    >
                      <option value="">-- নির্বাচন করুন --</option>
                      <option value="Walk-in / নিজে এসেছেন">Walk-in / নিজে এসেছেন</option>
                      <option value="Refer Doctor">Refer Doctor</option>
                      <option value="Facebook">Facebook</option>
                      <option value="Google">Google</option>
                      <option value="Campaign / Medical Camp">Campaign / Medical Camp</option>
                      <option value="Doctor Link">Doctor Link</option>
                      <option value="আত্মীয়/বন্ধু">আত্মীয়/বন্ধু</option>
                      <option value="অন্যান্য">অন্যান্য</option>
                    </select>
                  </div>

                  {formData.referralSource === 'Refer Doctor' && (
                    <div className="conditional-field" style={{ marginTop: 10 }}>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>রেফারিং ডাক্তারের নাম লিখুন</label>
                        <input
                          type="text"
                          className="input"
                          name="referredDoctorName"
                          value={formData.referredDoctorName}
                          onChange={handleChange}
                          placeholder="যেমনঃ ডাঃ কামরুল হাসান"
                        />
                      </div>
                    </div>
                  )}

                  {formData.referralSource === 'অন্যান্য' && (
                    <div className="conditional-field" style={{ marginTop: 10 }}>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>অন্যান্য উৎস সম্পর্কে লিখুন</label>
                        <input
                          type="text"
                          className="input"
                          name="otherReferralNote"
                          value={formData.otherReferralNote}
                          onChange={handleChange}
                          placeholder="যেমনঃ ফেসবুক গ্রুপ, মাইক্রোব্লগ..."
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* ==================== COMPACT SUMMARY (Only when Doctor or Name entered) ==================== */}
          {(selectedDoctor || formData.nameEn.trim()) && (
            <div className="summary-box">
              <div
                className="section-title"
                style={{
                  borderBottom: 'none',
                  marginBottom: '8px',
                  paddingBottom: '0',
                }}
              >
                বুকিং সামারি
              </div>
              {selectedDoctor && (
                <div className="summary-row">
                  <span className="summary-label">নির্বাচিত ডাক্তার:</span>
                  <span className="summary-value">
                    {selectedDoctor.name}
                    {offDoctorIds.has(selectedDoctor.id) && (
                      <span style={{ color: '#dc2626', marginLeft: 6 }}>(চেম্বার অফ)</span>
                    )}
                  </span>
                </div>
              )}
              <div className="summary-row">
                <span className="summary-label">তারিখ:</span>
                <span className="summary-value">
                  {toBanglaDigits(selectedDate)} ({selectedDayName})
                </span>
              </div>
              {formData.nameEn.trim() && (
                <div className="summary-row">
                  <span className="summary-label">রোগীর নাম:</span>
                  <span className="summary-value">
                    {formData.nameEn}
                    {formData.age ? ` (${formData.age} বছর, ${formData.gender})` : ''}
                  </span>
                </div>
              )}
              {formData.mobile && (
                <div className="summary-row">
                  <span className="summary-label">মোবাইল:</span>
                  <span className="summary-value">{toDisplayFormat(formData.mobile)}</span>
                </div>
              )}
              {formData.referralSource && (
                <div className="summary-row">
                  <span className="summary-label">রেফারেল:</span>
                  <span className="summary-value">{formData.referralSource}</span>
                </div>
              )}
            </div>
          )}

          {/* ==================== SUBMIT ==================== */}
          <button
            type="submit"
            className="submit-btn"
            disabled={loading || (selectedDoctor && offDoctorIds.has(selectedDoctor.id))}
          >
            {loading ? (
              <>
                <Loader2 className="spin" size={18} />
                <span>অনুগ্রহ করে অপেক্ষা করুন...</span>
              </>
            ) : selectedDoctor && offDoctorIds.has(selectedDoctor.id) ? (
              <>
                <Ban size={18} />
                চেম্বার বন্ধ — অন্য তারিখে সিরিয়াল নিন
              </>
            ) : (
              <>
                <Send size={18} />
                সিরিয়াল নিশ্চিত করুন
              </>
            )}
          </button>

          <div
            style={{
              marginTop: 10,
              textAlign: 'center',
              fontSize: 12,
              fontWeight: 600,
              color: '#0D7C73',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              flexWrap: 'wrap',
            }}
          >
            <CheckCircle2 size={14} />
            <span>কোনো অগ্রিম টাকা লাগবে না • সাথে সাথে SMS-এ সিরিয়াল নম্বর পাবেন</span>
          </div>
        </form>
      </div>

      {/* ==================== FRIENDLY BOOKING LOADING OVERLAY ==================== */}
      {loading && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.55)',
            backdropFilter: 'blur(3px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '18px',
              padding: '28px 32px',
              maxWidth: '340px',
              width: '100%',
              textAlign: 'center',
              boxShadow: '0 20px 50px rgba(15, 23, 42, 0.25)',
              fontFamily: "'Hind Siliguri', 'Noto Sans Bengali', system-ui, sans-serif",
            }}
          >
            <div
              style={{
                width: 52,
                height: 52,
                margin: '0 auto 14px',
                borderRadius: '50%',
                background: '#eff6ff',
                color: '#1c5fa8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Loader2 className="spin" size={28} />
            </div>
            <div style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a', marginBottom: '6px' }}>
              অনুগ্রহ করে অপেক্ষা করুন...
            </div>
            <div style={{ fontSize: '13.5px', color: '#475569', lineHeight: 1.5 }}>
              আপনার সিরিয়াল নিশ্চিত করা হচ্ছে
            </div>
          </div>
        </div>
      )}

      {/* ==================== DOCTOR IMAGE LIGHTBOX ==================== */}
      {showImageLightbox && selectedDoctor?.imageUrl && (
        <div
          className="lightbox-overlay"
          onClick={() => setShowImageLightbox(false)}
        >
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <button
              className="lightbox-close-btn"
              onClick={() => setShowImageLightbox(false)}
              aria-label="ছবি বন্ধ করুন"
            >
              <X size={20} strokeWidth={2.5} />
            </button>
            <img
              src={selectedDoctor.imageUrl}
              alt={selectedDoctor.name}
              className="lightbox-image"
            />
            <div className="lightbox-caption">
              {selectedDoctor.name}
              {selectedDoctor.nameEn && (
                <div className="lightbox-caption-sub">{selectedDoctor.nameEn}</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== LOCATION DETAILS POPUP ==================== */}
      {showLocationDetails && bookingLocation && (
        <div
          className="location-modal-overlay"
          onClick={() => setShowLocationDetails(false)}
        >
          <div className="location-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="location-modal-header">
              <h3>
                <MapPin size={20} />
                আপনার লোকেশন তথ্য
              </h3>
              <button
                className="location-modal-close"
                onClick={() => setShowLocationDetails(false)}
                title="বন্ধ করুন (Esc)"
              >
                <X size={18} />
              </button>
            </div>
            <div className="location-modal-body">
              <div className="location-summary-box">
                <div className="location-summary-label">🌍 আপনার লোকেশন</div>
                <div className="location-summary-value">
                  {bookingLocation.summary || 'Unknown Location'}
                </div>
              </div>

              {bookingLocation.distance?.distanceText &&
                bookingLocation.distance.distanceText !== '—' && (
                  <div className="distance-big-box">
                    <div className="distance-big-label">
                      🏥 হাসপাতাল থেকে আপনার দূরত্ব
                    </div>
                    <div className="distance-big-value">
                      {bookingLocation.distance.distanceText}
                    </div>
                    {bookingLocation.distance.categoryLabel && (
                      <div className="distance-big-category">
                        ({bookingLocation.distance.categoryLabel})
                      </div>
                    )}
                  </div>
                )}

              <div className="hospital-info-box">
                <div className="hospital-info-title">🏥 হাসপাতাল</div>
                <div>Al-Afiyah Hospital & Diagnostic Centre</div>
                <div className="hospital-info-sub">
                  Bakalia Access Road, Chattogram
                </div>
              </div>

              {bookingLocation.gps && (
                <a
                  href={`https://www.google.com/maps/dir/?api=1&origin=${bookingLocation.gps.latitude},${bookingLocation.gps.longitude}&destination=22.3508119,91.8475064&travelmode=driving`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="directions-btn"
                >
                  🗺️ রাস্তা দেখুন (Google Maps)
                </a>
              )}

              <p className="location-helper-text">
                💡 এটি আপনার বর্তমান অবস্থান থেকে হাসপাতালের দূরত্ব।
                <br />
                সঠিক দূরত্ব পেতে GPS চালু রাখুন।
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}