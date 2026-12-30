// src/dpb/DoctorEntry.jsx
// ==================================================
// 🏥 Doctor Entry — Preview Panel Item (Fast SPA Navigation)
// ==================================================
// ✅ Instant SPA navigation (no slow new-tab reload / duplicate Firestore reads)
// ✅ Shows user-friendly "অনুগ্রহ করে অপেক্ষা করুন..." feedback on click
// ✅ Chamber OFF হলে "পরবর্তী চেম্বারে সিরিয়াল দিন" বাটন দেখাবে
// ==================================================
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CalendarPlus, ChevronRight, Ban, CalendarDays, Loader2, FileText, Clock } from 'lucide-react';
import { buildBookingUrl } from './utils';
import { trackEvent } from '../firebase';
import { trackMetaEvent } from '../utils/metaPixel';
import { formatDayTimeTextBn, formatSlotLabelBn } from '../utils/timeSlots';

export default function DoctorEntry({ doc, accentColor, isOffToday = false, override = null, dayName = '' }) {
  const navigate = useNavigate();
  const [navigating, setNavigating] = useState(false);

  const hasValidId =
    doc.id && typeof doc.id === 'string' && doc.id.trim() !== '';

  const bookingUrl = hasValidId
    ? buildBookingUrl(doc.id, doc.nameEn || doc.name || '', 'direct')
    : null;

  const getSpaPath = () => {
    if (!bookingUrl) return null;
    try {
      const parsed = new URL(bookingUrl);
      return `${parsed.pathname}${parsed.search}`;
    } catch {
      return `/booking/${doc.id}`;
    }
  };

  const handleBookClick = (e) => {
    if (!hasValidId || navigating) return;
    // Allow Ctrl/Cmd/middle-click to open in new tab normally
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;

    e.preventDefault();
    setNavigating(true);

    trackEvent('booking_button_click', {
      doctor_id: doc.id,
      doctor_name: doc.name,
      department: doc.deptName || 'unknown',
      source: 'website_button',
      is_chamber_off: isOffToday,
    });

    trackMetaEvent('InitiateCheckout', {
      content_ids: [doc.id],
      content_name: doc.name,
      content_category: 'Doctor',
      content_type: 'product',
      currency: 'BDT',
      value: 0,
    });

    const spaPath = getSpaPath();
    if (spaPath) {
      navigate(spaPath);
    }
  };

  return (
    <div
      className="doctor-entry"
      style={{ borderLeftColor: accentColor }}
    >
      {/* Doctor Name */}
      <h3 className="doctor-name">{doc.name}</h3>

      {/* Qualifications */}
      {doc.quals ? <div className="doctor-quals">{doc.quals}</div> : null}

      {/* Specialty */}
      {doc.specialty ? (
        <div className="doctor-specialty">{doc.specialty}</div>
      ) : null}

      {/* Workplace */}
      {doc.workplace ? (
        <div className="doctor-workplace">{doc.workplace}</div>
      ) : null}

      {/* Time Slots (prefers live today override time if changed!) */}
      {(() => {
        const hasOverrideTime =
          override &&
          override.type !== 'off' &&
          Array.isArray(override.timeSlots) &&
          override.timeSlots.length > 0;
        const effectiveTimeBn = hasOverrideTime
          ? formatSlotLabelBn(override.timeSlots[0])
          : formatDayTimeTextBn(doc.timeSlots, dayName);
        if (!effectiveTimeBn && !override?.maxPatients) return null;
        return (
          <div className="doctor-time-slots" style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-start', alignItems: 'center', gap: 6 }}>
            {effectiveTimeBn && (
              <span
                className="doctor-time-slot-item"
                style={
                  hasOverrideTime
                    ? { background: '#fef3c7', borderColor: '#f59e0b', color: '#92400e' }
                    : undefined
                }
              >
                <span className="doctor-time-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Clock size={13} aria-hidden="true" />
                  <span>{hasOverrideTime ? 'আজকের পরিবর্তিত সময়ঃ' : 'সাক্ষাতের সময়ঃ'}</span>
                </span>{' '}
                {effectiveTimeBn}
              </span>
            )}
            {override && override.type !== 'off' && override.maxPatients && (
              <span
                className="no-print"
                data-html2canvas-ignore="true"
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: 999,
                  background: '#e0f2fe',
                  color: '#0369a1',
                  border: '1px solid #bae6fd',
                }}
              >
                সর্বোচ্চ {override.maxPatients} সিরিয়াল
              </span>
            )}
          </div>
        );
      })()}

      {/* ✅ Custom Chamber Notice (Delay / Report-only / Special Note) */}
      {!isOffToday && override?.note && (
        <div
          className="no-print"
          data-html2canvas-ignore="true"
          style={{
            marginTop: 8,
            padding: '7px 11px',
            background: '#fffbeb',
            border: '1px solid #fde68a',
            borderRadius: 8,
            color: '#92400e',
            fontSize: 12,
            fontWeight: 700,
            lineHeight: 1.45,
          }}
        >
          📢 {override.note}
        </div>
      )}

      {/* ✅ Chamber OFF Alert Box (with optional Reason & Substitute Doctor link) */}
      {isOffToday && (
        <div
          style={{
            marginTop: 14,
            padding: '12px 16px',
            background: '#fef2f2',
            border: '1px solid #fca5a5',
            borderRadius: 10,
            color: '#991b1b',
            display: 'flex',
            alignItems: 'flex-start',
            gap: 10,
          }}
        >
          <Ban size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div style={{ flex: 1, minWidth: 0, lineHeight: 1.5 }}>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 2 }}>
              আজকের চেম্বার বন্ধ আছে
            </div>
            <div style={{ fontSize: 12.5, opacity: 0.92 }}>
              {override?.note || 'আপনি চাইলে পরবর্তী চেম্বারের দিন সিরিয়াল নিতে পারবেন।'}
            </div>
            {override?.substituteDoctorId && override?.substituteDoctorName && (
              <Link
                to={`/booking/${override.substituteDoctorId}`}
                className="no-print"
                data-html2canvas-ignore="true"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  marginTop: 7,
                  padding: '4px 10px',
                  borderRadius: 7,
                  background: '#166534',
                  color: '#ffffff',
                  fontSize: 12,
                  fontWeight: 700,
                  textDecoration: 'none',
                }}
              >
                <span>বিকল্প ডাক্তার: {override.substituteDoctorName}</span>
                <ChevronRight size={13} aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      )}

      {/* ✅ Booking button (wider) + side-by-side Profile button (hidden in poster print/PNG) */}
      {hasValidId && (
        <div
          className="doctor-entry-actions no-print"
          data-html2canvas-ignore="true"
        >
          <a
            href={bookingUrl}
            className="serial-booking-button no-print"
            data-html2canvas-ignore="true"
            aria-label={`${doc.name} এর সিরিয়াল দিন`}
            onClick={handleBookClick}
            style={
              isOffToday
                ? {
                    background: 'linear-gradient(135deg, #64748b 0%, #475569 100%)',
                    boxShadow: '0 4px 14px rgba(71, 85, 105, 0.3)',
                  }
                : {}
            }
          >
            {navigating ? (
              <>
                <Loader2 size={16} className="spin" aria-hidden="true" />
                <span>অপেক্ষা করুন...</span>
              </>
            ) : isOffToday ? (
              <>
                <CalendarDays size={16} className="btn-icon-left" aria-hidden="true" />
                <span>পরবর্তী সিরিয়াল</span>
                <ChevronRight size={16} className="btn-icon-right" aria-hidden="true" />
              </>
            ) : (
              <>
                <CalendarPlus size={16} className="btn-icon-left" aria-hidden="true" />
                <span>সিরিয়াল নিন</span>
                <ChevronRight size={16} className="btn-icon-right" aria-hidden="true" />
              </>
            )}
          </a>
          <Link
            to={`/dr/${doc.id}`}
            className="doctor-profile-btn no-print"
            data-html2canvas-ignore="true"
            aria-label={`${doc.name} এর প্রোফাইল ও রিভিউ দেখুন`}
          >
            <FileText size={14} aria-hidden="true" />
            <span>প্রোফাইল</span>
          </Link>
        </div>
      )}
    </div>
  );
}
