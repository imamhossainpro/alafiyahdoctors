// src/dpb/DoctorEntry.jsx
// ==================================================
// 🏥 Doctor Entry — Modern Medical Card (Web/Mobile) + Clean A4 Print/Poster
// ==================================================
// ✅ Harmonious Medical Blue + Teal + Soft Amber palette
// ✅ Doctor avatar/monogram + 1-tap share + scannable icons (hidden in A4 Print/PNG)
// ✅ Balanced side-by-side "প্রোফাইল ও রিভিউ" + "সিরিয়াল দিন" buttons
// ✅ Single clean Bengali time badge (e.g. "রাত ৮ - ১০টা")
// ==================================================
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  CalendarPlus,
  ChevronRight,
  Ban,
  CalendarDays,
  Loader2,
  Share2,
  Check,
  Clock,
  Building2,
  Stethoscope,
  UserRound,
} from 'lucide-react';
import { buildBookingUrl } from './utils';
import { trackEvent } from '../firebase';
import { trackMetaEvent } from '../utils/metaPixel';
import { formatDayTimeTextBn } from '../utils/timeSlots';

const PUBLIC_ORIGIN = 'https://doctors.alafiyahhospital.com';

export default function DoctorEntry({ doc, accentColor, isOffToday = false, dayName = '' }) {
  const navigate = useNavigate();
  const [navigating, setNavigating] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [copied, setCopied] = useState(false);

  const hasValidId =
    doc.id && typeof doc.id === 'string' && doc.id.trim() !== '';

  const hasImage = Boolean(
    doc.imageUrl &&
      !String(doc.imageUrl).startsWith('data:') &&
      !imgError
  );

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

  const handleShareDoctor = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!hasValidId) return;

    const shareUrl = `${PUBLIC_ORIGIN}/dr/${encodeURIComponent(doc.id)}`;
    const shareTitle = `${doc.name} — আল-আফিয়াহ হসপিটাল`;
    const shareText = `${doc.name}${doc.specialty ? ` (${doc.specialty})` : ''} — অনলাইনে সিরিয়াল নিন:`;

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title: shareTitle, text: shareText, url: shareUrl });
        return;
      } catch {
        // User cancelled or share unavailable — fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const dayTimeBn = formatDayTimeTextBn(doc.timeSlots, dayName);

  return (
    <div
      className="doctor-entry"
      style={{ borderLeftColor: accentColor || '#1c5fa8' }}
    >
      {/* ✅ Header Row: Avatar (web only) + Name & Specialty + 1-Tap Share (web only) */}
      <div className="doctor-entry-head">
        <div
          className="doctor-entry-avatar no-print"
          data-html2canvas-ignore="true"
          aria-hidden="true"
        >
          {hasImage ? (
            <img
              src={doc.imageUrl}
              alt={doc.name || 'ডাক্তার'}
              loading="lazy"
              onError={() => setImgError(true)}
            />
          ) : (
            <Stethoscope size={22} strokeWidth={2} />
          )}
        </div>

        <div className="doctor-entry-identity">
          <div className="doctor-name">
            {hasValidId ? (
              <Link to={`/dr/${doc.id}`} className="doctor-name-link">
                {doc.name}
              </Link>
            ) : (
              doc.name
            )}
          </div>

          {doc.specialty ? (
            <div className="doctor-specialty">{doc.specialty}</div>
          ) : null}
        </div>

        {hasValidId && (
          <button
            type="button"
            className={`doctor-entry-share-btn no-print ${copied ? 'copied' : ''}`}
            data-html2canvas-ignore="true"
            onClick={handleShareDoctor}
            title={copied ? 'লিংক কপি হয়েছে!' : 'প্রোফাইল লিংক শেয়ার করুন'}
            aria-label="প্রোফাইল লিংক শেয়ার করুন"
          >
            {copied ? <Check size={14} /> : <Share2 size={14} />}
          </button>
        )}
      </div>

      {/* Qualifications */}
      {doc.quals ? <div className="doctor-quals">{doc.quals}</div> : null}

      {/* Workplace */}
      {doc.workplace ? (
        <div className="doctor-workplace">
          <Building2
            size={13}
            className="doctor-meta-icon no-print"
            data-html2canvas-ignore="true"
          />
          <span>{doc.workplace}</span>
        </div>
      ) : null}

      {/* Single Clean Bengali Time Badge */}
      {dayTimeBn && (
        <div className="doctor-time-slots">
          <span className="doctor-time-slot-item">
            <Clock size={13} className="doctor-time-icon" />
            <span className="doctor-time-label">সাক্ষাতের সময়ঃ</span>{' '}
            <span>{dayTimeBn}</span>
          </span>
        </div>
      )}

      {/* ✅ Chamber OFF Alert Box */}
      {isOffToday && (
        <div
          className="doctor-off-alert no-print"
          data-html2canvas-ignore="true"
        >
          <Ban size={16} style={{ flexShrink: 0, marginTop: 2 }} />
          <div style={{ flex: 1, minWidth: 0, lineHeight: 1.45 }}>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 1 }}>
              আজকের চেম্বার বন্ধ আছে
            </div>
            <div style={{ fontSize: 11.8, opacity: 0.9 }}>
              আপনি চাইলে পরবর্তী চেম্বারের দিন সিরিয়াল নিতে পারবেন।
            </div>
          </div>
        </div>
      )}

      {/* ✅ Balanced Side-by-Side Actions (hidden in print / PNG poster) */}
      {hasValidId && (
        <div
          className="doctor-entry-actions no-print"
          data-html2canvas-ignore="true"
        >
          <Link
            to={`/dr/${doc.id}`}
            className="doctor-profile-btn"
            aria-label={`${doc.name} এর প্রোফাইল ও রিভিউ দেখুন`}
          >
            <UserRound size={15} />
            <span>প্রোফাইল ও রিভিউ</span>
          </Link>

          <a
            href={bookingUrl}
            className={`serial-booking-button ${isOffToday ? 'is-off' : ''}`}
            aria-label={`${doc.name} এর সিরিয়াল দিন`}
            onClick={handleBookClick}
          >
            {navigating ? (
              <>
                <Loader2 size={16} className="spin" />
                <span>অপেক্ষা করুন...</span>
              </>
            ) : isOffToday ? (
              <>
                <CalendarDays size={16} className="btn-icon-left" />
                <span>পরবর্তী সিরিয়াল</span>
                <ChevronRight size={16} className="btn-icon-right" />
              </>
            ) : (
              <>
                <CalendarPlus size={16} className="btn-icon-left" />
                <span>সিরিয়াল দিন</span>
                <ChevronRight size={16} className="btn-icon-right" />
              </>
            )}
          </a>
        </div>
      )}
    </div>
  );
}
