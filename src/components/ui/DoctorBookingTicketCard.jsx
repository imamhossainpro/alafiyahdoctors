// src/components/ui/DoctorBookingTicketCard.jsx
// ==================================================
// 🎫 Shared Creative Vertical-Spine Doctor Booking Ticket (Design 4A)
// ==================================================
// ✅ Used in BOTH Admin Backend (AppointmentTicketModal) & BookingSuccess Page
// ✅ Strictly NO serial number & NO "অ্যাপয়েন্টমেন্ট নিশ্চিত" badge
// ✅ Includes Remarks (রিমার্কস) cleanly whenever present
// ✅ Responsive on 360px+ phones & exports exact 1500px HD PNG via onclone
// ==================================================
import React, { forwardRef } from 'react';
import { normalizeBookingDate } from '../../utils/bdDate';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const BN_MONTHS_SHORT = [
  'জানু',
  'ফেব্রু',
  'মার্চ',
  'এপ্রিল',
  'মে',
  'জুন',
  'জুলাই',
  'আগস্ট',
  'সেপ্টে',
  'অক্টো',
  'নভে',
  'ডিসে',
];
const BN_DAYS = [
  'রবিবার',
  'সোমবার',
  'মঙ্গলবার',
  'বুধবার',
  'বৃহস্পতিবার',
  'শুক্রবার',
  'শনিবার',
];

function toBnDigits(val = '') {
  return String(val).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

function parseCalendarParts(rawDate, fallbackDay) {
  const iso = normalizeBookingDate(rawDate) || String(rawDate || '');
  const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    return {
      dayNum: '—',
      monthYear: '',
      dayName: fallbackDay || 'চেম্বার',
    };
  }
  const year = Number(match[1]);
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  const dt = new Date(year, monthIdx, day);
  const derivedDay = !Number.isNaN(dt.getTime()) ? BN_DAYS[dt.getDay()] : '';
  return {
    dayNum: toBnDigits(String(day).padStart(2, '0')),
    monthYear: `${BN_MONTHS_SHORT[monthIdx] || ''} ${toBnDigits(year)}`.trim(),
    dayName: fallbackDay || derivedDay || 'চেম্বার',
  };
}

function sanitizeFilePart(str = '') {
  return String(str)
    .trim()
    .replace(/[^\u0980-\u09FFa-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 32);
}

export async function downloadTicketAsPng(element, appointment = {}) {
  if (!element) return;
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }
  const { default: html2canvas } = await import('html2canvas');
  const canvas = await html2canvas(element, {
    scale: 3,
    useCORS: true,
    allowTaint: false,
    backgroundColor: '#eaf1f5',
    logging: false,
    onclone: (clonedDoc) => {
      const target = clonedDoc.querySelector('[data-ticket-capture="true"]');
      if (target) {
        target.style.width = '500px';
        target.style.maxWidth = '500px';
        target.style.minWidth = '500px';
        target.style.padding = '14px';
      }
    },
  });

  const safeName = sanitizeFilePart(appointment.name || 'patient');
  const safeDate = String(appointment.bookingDate || '').replace(/[^0-9-]/g, '');
  const link = document.createElement('a');
  link.download = `al-afiyah-ticket-${safeName}${safeDate ? `-${safeDate}` : ''}.png`;
  link.href = canvas.toDataURL('image/png', 1.0);
  link.click();
}

const DoctorBookingTicketCard = forwardRef(function DoctorBookingTicketCard(
  { appointment, includeExtraStaff = false, patientTypeLabel = '' },
  ref
) {
  if (!appointment) return null;

  const cal = parseCalendarParts(appointment.bookingDate, appointment.bookingDay);

  const ageGenderText =
    [
      appointment.age ? `${appointment.age} বছর` : null,
      appointment.gender || null,
    ]
      .filter(Boolean)
      .join(' · ') || '-';

  const locationSummary =
    appointment.bookingLocationSummary &&
    appointment.bookingLocationSummary !== 'Location not captured'
      ? appointment.bookingLocationSummary
      : '';

  const remarksText = String(appointment.remarks || '').trim();

  return (
    <div
      ref={ref}
      data-ticket-capture="true"
      style={{
        width: '100%',
        maxWidth: '500px',
        margin: '0 auto',
        background: '#eaf1f5',
        padding: '12px',
        borderRadius: '22px',
        boxSizing: 'border-box',
        textAlign: 'left',
        fontFamily:
          '"Tiro Bangla", "Noto Sans Bengali", "Hind Siliguri", system-ui, sans-serif',
      }}
    >
      <div
        style={{
          borderRadius: '18px',
          background: '#ffffff',
          color: '#0f172a',
          border: '1px solid #d2e1ea',
          boxShadow: '0 14px 34px rgba(4, 37, 62, 0.11)',
          overflow: 'hidden',
          display: 'grid',
          gridTemplateColumns: '54px 1fr',
          position: 'relative',
        }}
      >
        {/* Left Vertical Ocean-Teal Spine */}
        <div
          style={{
            background:
              'linear-gradient(180deg, #031728 0%, #053b5e 58%, #076674 100%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 4px',
            color: '#ffffff',
          }}
        >
          {/* Al-Afiyah Brand Crest */}
          <div
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              background: '#ffffff',
              padding: '2.5px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.24)',
              flexShrink: 0,
            }}
          >
            <img
              src="/pwa-192x192.png"
              alt="Al-Afiyah"
              crossOrigin="anonymous"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                borderRadius: '50%',
                display: 'block',
              }}
            />
          </div>

          {/* High-Contrast Crisp Vertical Spine Label (html2canvas-safe) */}
          <div
            style={{
              position: 'relative',
              width: '46px',
              height: '240px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <span
              style={{
                display: 'inline-block',
                transform: 'rotate(-90deg)',
                whiteSpace: 'nowrap',
                fontSize: '12px',
                fontWeight: 800,
                letterSpacing: '2px',
                color: '#ffffff',
                fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
                textShadow: '0 1px 2px rgba(0, 0, 0, 0.35)',
                lineHeight: 1,
              }}
            >
              AL-AFIYAH · BOOKING PASS
            </span>
          </div>

          {/* 24/7 Indicator */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <span
              style={{
                width: '9px',
                height: '9px',
                borderRadius: '50%',
                background: '#d3f498',
                boxShadow: '0 0 8px #d3f498',
                display: 'block',
              }}
            />
            <span
              style={{
                fontSize: '10.5px',
                fontWeight: 800,
                letterSpacing: '0.06em',
                color: '#ffffff',
                fontFamily: 'system-ui, sans-serif',
              }}
            >
              24/7
            </span>
          </div>
        </div>

        {/* Right Crisp Ticket Canvas */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            position: 'relative',
            minWidth: 0,
          }}
        >
          {/* Top Hospital Identity + Designer Calendar Mini-Block */}
          <div
            style={{
              padding: '16px 18px 12px',
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: '10px',
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: '15.5px',
                  fontWeight: 700,
                  color: '#04253e',
                  lineHeight: 1.4,
                }}
              >
                আল-আফিয়াহ হসপিটাল
              </div>
              <div
                style={{
                  fontSize: '11.5px',
                  color: '#64748b',
                  lineHeight: 1.45,
                  marginTop: '2px',
                }}
              >
                বাকলিয়া এক্সেস রোড, চট্টগ্রাম
              </div>
            </div>

            {/* Calendar Tear-off Mini-Block */}
            <div
              style={{
                flexShrink: 0,
                borderRadius: '12px',
                overflow: 'hidden',
                border: '1px solid #d5e3ec',
                textAlign: 'center',
                minWidth: '72px',
                boxShadow: '0 2px 6px rgba(4, 37, 62, 0.06)',
              }}
            >
              <div
                style={{
                  background: '#04253e',
                  padding: '4px 8px',
                  fontSize: '11px',
                  fontWeight: 700,
                  color: '#d3f498',
                  lineHeight: 1.35,
                }}
              >
                {cal.dayName}
              </div>
              <div
                style={{
                  background: '#ffffff',
                  padding: '5px 8px 6px',
                }}
              >
                <div
                  style={{
                    fontSize: '22px',
                    fontWeight: 800,
                    color: '#04253e',
                    lineHeight: 1.05,
                  }}
                >
                  {cal.dayNum}
                </div>
                {cal.monthYear && (
                  <div
                    style={{
                      fontSize: '10.5px',
                      fontWeight: 700,
                      color: '#0f766e',
                      lineHeight: 1.35,
                      marginTop: '2px',
                    }}
                  >
                    {cal.monthYear}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Doctor Hero Block */}
          <div style={{ padding: '0 18px 10px' }}>
            <div
              style={{
                fontSize: '12px',
                fontWeight: 700,
                color: '#0f766e',
                lineHeight: 1.4,
              }}
            >
              {appointment.doctorDept || 'বিশেষজ্ঞ চেম্বার'}
            </div>
            <div
              style={{
                fontSize: '19px',
                fontWeight: 700,
                color: '#04253e',
                lineHeight: 1.42,
                marginTop: '2px',
                wordBreak: 'break-word',
              }}
            >
              {appointment.doctorName || '-'}
            </div>
            <div
              style={{
                display: 'inline-block',
                marginTop: '8px',
                background: '#f4f9fb',
                border: '1px solid #dfeaf0',
                borderRadius: '9px',
                padding: '6px 11px',
                fontSize: '12.5px',
                lineHeight: 1.45,
                color: '#04253e',
                fontWeight: 700,
              }}
            >
              <strong style={{ color: '#0f766e', fontWeight: 700 }}>
                শিডিউল টাইম:
              </strong>{' '}
              {appointment.doctorTime || '-'}
            </div>
          </div>

          {/* Signature ECG Heartbeat Divider + Right Edge Notch */}
          <div
            style={{
              position: 'relative',
              padding: '6px 18px',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <svg
              width="100%"
              height="20"
              viewBox="0 0 360 20"
              fill="none"
              preserveAspectRatio="none"
              style={{ display: 'block' }}
            >
              <line
                x1="0"
                y1="10"
                x2="128"
                y2="10"
                stroke="#cbd5e1"
                strokeWidth="1.4"
                strokeDasharray="3 4"
              />
              <path
                d="M132 10 L140 10 L145 4 L151 17 L157 2 L163 18 L169 8 L174 10 L182 10"
                stroke="#0d9488"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <line
                x1="186"
                y1="10"
                x2="360"
                y2="10"
                stroke="#cbd5e1"
                strokeWidth="1.4"
                strokeDasharray="3 4"
              />
            </svg>
            <div
              style={{
                position: 'absolute',
                right: '-10px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                background: '#eaf1f5',
                border: '1px solid #d2e1ea',
              }}
            />
          </div>

          {/* Clean 2-Column Patient Details + Always-Shown Remarks */}
          <div style={{ padding: '8px 18px 15px' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '11px 14px',
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: '11px',
                    color: '#64748b',
                    lineHeight: 1.4,
                  }}
                >
                  রোগীর নাম
                </div>
                <div
                  style={{
                    fontSize: '15px',
                    fontWeight: 700,
                    color: '#0f172a',
                    lineHeight: 1.45,
                    marginTop: '1px',
                    wordBreak: 'break-word',
                  }}
                >
                  {appointment.name || '-'}
                </div>
              </div>

              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: '11px',
                    color: '#64748b',
                    lineHeight: 1.4,
                  }}
                >
                  বয়স ও লিঙ্গ
                </div>
                <div
                  style={{
                    fontSize: '13.5px',
                    fontWeight: 600,
                    color: '#1e293b',
                    lineHeight: 1.45,
                    marginTop: '2px',
                  }}
                >
                  {ageGenderText}
                </div>
              </div>

              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: '11px',
                    color: '#64748b',
                    lineHeight: 1.4,
                  }}
                >
                  মোবাইল নম্বর
                </div>
                <div
                  style={{
                    fontSize: '13.5px',
                    fontWeight: 700,
                    color: '#0f172a',
                    lineHeight: 1.45,
                    marginTop: '2px',
                    fontVariantNumeric: 'tabular-nums',
                    wordBreak: 'break-all',
                  }}
                >
                  {appointment.mobile || '-'}
                </div>
              </div>

              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: '11px',
                    color: '#64748b',
                    lineHeight: 1.4,
                  }}
                >
                  ঠিকানা
                </div>
                <div
                  style={{
                    fontSize: '13.5px',
                    fontWeight: 600,
                    color: '#1e293b',
                    lineHeight: 1.45,
                    marginTop: '2px',
                    wordBreak: 'break-word',
                  }}
                >
                  {appointment.address || '-'}
                </div>
              </div>
            </div>

            {/* Always-Included Clean Remarks Box */}
            {remarksText && (
              <div
                style={{
                  position: 'relative',
                  overflow: 'hidden',
                  marginTop: '12px',
                  background: '#f5f9fb',
                  border: '1px solid #dfeaf0',
                  borderRadius: '8px',
                  padding: '8px 11px 8px 14px',
                  fontSize: '12px',
                  color: '#1e293b',
                  lineHeight: 1.5,
                  wordBreak: 'break-word',
                }}
              >
                <span
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: '3.5px',
                    background: '#0d9488',
                  }}
                />
                <strong style={{ color: '#04253e' }}>রিমার্কস:</strong>{' '}
                {remarksText}
              </div>
            )}

            {/* Optional Extra Staff Metadata (Backend Only) */}
            {includeExtraStaff && (
              <div
                style={{
                  marginTop: '12px',
                  paddingTop: '10px',
                  borderTop: '1px solid #e2e8f0',
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '8px 12px',
                  fontSize: '11.5px',
                }}
              >
                <div>
                  <span style={{ color: '#64748b' }}>রোগীর টাইপ: </span>
                  <strong style={{ color: '#0f172a' }}>
                    {patientTypeLabel || 'অজানা'}
                  </strong>
                </div>
                <div>
                  <span style={{ color: '#64748b' }}>রেফারেল: </span>
                  <strong style={{ color: '#0f172a' }}>
                    {appointment.referralSource || '-'}
                  </strong>
                </div>
                {appointment.referredDoctorName && (
                  <div style={{ gridColumn: '1 / -1' }}>
                    <span style={{ color: '#64748b' }}>রেফারিং ডাক্তার: </span>
                    <strong style={{ color: '#0f172a' }}>
                      {appointment.referredDoctorName}
                    </strong>
                  </div>
                )}
                <div>
                  <span style={{ color: '#64748b' }}>মার্কেটিং অফিসার: </span>
                  <strong style={{ color: '#0f172a' }}>
                    {appointment.marketingOfficer || '-'}
                  </strong>
                </div>
                <div>
                  <span style={{ color: '#64748b' }}>লোকেশন: </span>
                  <strong style={{ color: '#0f766e' }}>
                    {locationSummary || appointment.address || '-'}
                  </strong>
                </div>
              </div>
            )}

            {/* SMS / Phone Call Notice (Always visible in Card, Print & HD PNG) */}
            <div
              style={{
                marginTop: '12px',
                background: '#f0fdfa',
                border: '1px solid #ccfbf1',
                borderRadius: '8px',
                padding: '8px 11px',
                fontSize: '12px',
                fontWeight: 700,
                color: '#0f766e',
                lineHeight: 1.5,
                textAlign: 'center',
              }}
            >
              সাক্ষাতের সময় SMS/ ফোন Call এর মাধ্যমে জানিয়ে দেয়া হবে।
            </div>
          </div>

          {/* Smart Barcode + Hotline Footer */}
          <div
            style={{
              padding: '10px 18px',
              background: '#f6fafc',
              borderTop: '1px solid #e3edf2',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              flexWrap: 'wrap',
            }}
          >
            <div>
              <div
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#04253e',
                  lineHeight: 1.4,
                }}
              >
                হটলাইন: 01886-776512
              </div>
              <div
                style={{
                  fontSize: '10.5px',
                  color: '#64748b',
                  lineHeight: 1.4,
                }}
              >
                চেম্বারের ১৫ মি. পূর্বে উপস্থিত থাকুন
              </div>
            </div>

            {/* Clean Decorative Ticket Barcode */}
            <svg
              width="104"
              height="20"
              viewBox="0 0 118 22"
              fill="none"
              style={{ flexShrink: 0, opacity: 0.85, display: 'block' }}
            >
              <rect x="0" y="0" width="2" height="22" fill="#04253e" />
              <rect x="4" y="0" width="3.5" height="22" fill="#04253e" />
              <rect x="10" y="0" width="1.5" height="22" fill="#04253e" />
              <rect x="14" y="0" width="2.5" height="22" fill="#04253e" />
              <rect x="19" y="0" width="1.5" height="22" fill="#04253e" />
              <rect x="23" y="0" width="4" height="22" fill="#04253e" />
              <rect x="30" y="0" width="2" height="22" fill="#04253e" />
              <rect x="34" y="0" width="1.5" height="22" fill="#04253e" />
              <rect x="38" y="0" width="3" height="22" fill="#04253e" />
              <rect x="44" y="0" width="2" height="22" fill="#04253e" />
              <rect x="48" y="0" width="4" height="22" fill="#04253e" />
              <rect x="55" y="0" width="1.5" height="22" fill="#04253e" />
              <rect x="59" y="0" width="2.5" height="22" fill="#04253e" />
              <rect x="64" y="0" width="2" height="22" fill="#04253e" />
              <rect x="69" y="0" width="3.5" height="22" fill="#04253e" />
              <rect x="75" y="0" width="1.5" height="22" fill="#04253e" />
              <rect x="79" y="0" width="3" height="22" fill="#04253e" />
              <rect x="85" y="0" width="2" height="22" fill="#04253e" />
              <rect x="89" y="0" width="4" height="22" fill="#04253e" />
              <rect x="96" y="0" width="1.5" height="22" fill="#04253e" />
              <rect x="100" y="0" width="3" height="22" fill="#04253e" />
              <rect x="106" y="0" width="2" height="22" fill="#04253e" />
              <rect x="110" y="0" width="3.5" height="22" fill="#04253e" />
              <rect x="116" y="0" width="2" height="22" fill="#04253e" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
});

export default DoctorBookingTicketCard;
