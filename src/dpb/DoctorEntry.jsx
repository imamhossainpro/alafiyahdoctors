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
import { CalendarPlus, ChevronRight, Ban, CalendarDays, Loader2, Share2 } from 'lucide-react';
import { buildBookingUrl } from './utils';
import { trackEvent } from '../firebase';
import { trackMetaEvent } from '../utils/metaPixel';
import { getSlotsForDay, formatSlotLabel } from '../utils/timeSlots';

export default function DoctorEntry({ doc, accentColor, isOffToday = false, dayName = '' }) {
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
      <div className="doctor-name">{doc.name}</div>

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

      {/* Time Slots */}
      {(() => {
        const displaySlots = dayName
          ? getSlotsForDay(doc.timeSlots, dayName)
          : Array.isArray(doc.timeSlots)
            ? doc.timeSlots
            : [];
        const slotsToRender =
          displaySlots.length > 0
            ? displaySlots
            : Array.isArray(doc.timeSlots)
              ? doc.timeSlots
              : [];
        if (slotsToRender.length === 0) return null;
        return (
          <div className="doctor-time-slots">
            {slotsToRender.map((slot, idx) => (
              <span key={idx} className="doctor-time-slot-item">
                <span className="doctor-time-label">⏱ সাক্ষাতের সময়ঃ</span>{' '}
                {formatSlotLabel(slot, { showDays: !dayName || displaySlots.length === 0 })}
              </span>
            ))}
          </div>
        );
      })()}

      {/* ✅ Chamber OFF Alert Box */}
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
            <div style={{ fontSize: 12.5, opacity: 0.9 }}>
              আপনি চাইলে পরবর্তী চেম্বারের দিন সিরিয়াল নিতে পারবেন।
            </div>
          </div>
        </div>
      )}

      {/* ✅ Booking button + subtle profile/share link (hidden in poster print/PNG) */}
      {hasValidId && (
        <>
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
                <Loader2 size={18} className="spin" />
                <span>অনুগ্রহ করে অপেক্ষা করুন...</span>
              </>
            ) : isOffToday ? (
              <>
                <CalendarDays size={18} className="btn-icon-left" />
                <span>পরবর্তী চেম্বারে সিরিয়াল দিন</span>
                <ChevronRight size={18} className="btn-icon-right" />
              </>
            ) : (
              <>
                <CalendarPlus size={18} className="btn-icon-left" />
                <span>সিরিয়াল দিন</span>
                <ChevronRight size={18} className="btn-icon-right" />
              </>
            )}
          </a>
          <div
            className="doctor-profile-link-wrap no-print"
            data-html2canvas-ignore="true"
            style={{ marginTop: 6, display: 'flex', justifyContent: 'flex-end' }}
          >
            <Link
              to={`/dr/${doc.id}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                fontSize: 12.5,
                fontWeight: 600,
                color: '#1c5fa8',
                textDecoration: 'none',
                padding: '3px 8px',
                borderRadius: 6,
                background: '#eff6ff',
              }}
            >
              <Share2 size={12} /> প্রোফাইল ও রিভিউ দেখুন
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
