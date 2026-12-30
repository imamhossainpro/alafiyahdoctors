// src/components/admin/AppointmentTicketModal.jsx
// ==================================================
// 🎫 Backend-Only Creative Vertical-Spine Doctor Booking Ticket (HD PNG Export)
// ==================================================
// ✅ Admin/Staff backend only (triggered from AppointmentsTable & viewDetails modal)
// ✅ Design 4A: Ocean-Teal Vertical Spine + Calendar Mini-Block + ECG Pulse Divider + Barcode Stub
// ✅ Strictly NO serial number & NO "অ্যাপয়েন্টমেন্ট নিশ্চিত" badge
// ✅ Always includes Remarks (রিমার্কস) cleanly when available
// ✅ 3× Retina HD PNG download via html2canvas + 1-click WhatsApp message helper
// ==================================================
import React, { useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import {
  X,
  Download,
  Loader2,
  MessageCircle,
  Ticket,
  Check,
} from 'lucide-react';
import { formatDateDDMMYYYY, normalizeBookingDate } from '../../utils/bdDate';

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

function formatBdWhatsAppPhone(mobile = '') {
  const digits = String(mobile).replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('880')) return digits;
  if (digits.startsWith('0')) return `88${digits}`;
  return `880${digits}`;
}

export default function AppointmentTicketModal({
  appointment,
  patientTypeLabel,
  onClose,
}) {
  const [includeExtraStaff, setIncludeExtraStaff] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const ticketRef = useRef(null);

  if (!appointment) return null;

  const formattedDate = appointment.bookingDate
    ? `${formatDateDDMMYYYY(appointment.bookingDate)}${appointment.bookingDay ? ` (${appointment.bookingDay})` : ''}`
    : '-';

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

  const handleDownloadPng = async () => {
    if (!ticketRef.current || downloading) return;
    setDownloading(true);
    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
      const canvas = await html2canvas(ticketRef.current, {
        scale: 3,
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#eaf1f5',
        logging: false,
      });
      const safeName = sanitizeFilePart(appointment.name || 'patient');
      const safeDate = String(appointment.bookingDate || '').replace(/[^0-9-]/g, '');
      const link = document.createElement('a');
      link.download = `al-afiyah-ticket-${safeName}${safeDate ? `-${safeDate}` : ''}.png`;
      link.href = canvas.toDataURL('image/png', 1.0);
      link.click();
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 2500);
    } catch (err) {
      alert('টিকেট PNG ডাউনলোড করা যায়নি: ' + (err?.message || ''));
    } finally {
      setDownloading(false);
    }
  };

  const handleWhatsAppShare = () => {
    const waPhone = formatBdWhatsAppPhone(appointment.mobile);
    const lines = [
      'আসসালামু আলাইকুম,',
      'আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টারে আপনার ডাক্তার বুকিং তথ্য:',
      '',
      `রোগীর নাম: ${appointment.name || '-'}`,
      `ডাক্তার: ${appointment.doctorName || '-'}`,
      appointment.doctorDept ? `বিভাগ: ${appointment.doctorDept}` : null,
      `তারিখ: ${formattedDate}`,
      appointment.doctorTime ? `সাক্ষাতের সময়: ${appointment.doctorTime}` : null,
      remarksText ? `রিমার্কস: ${remarksText}` : null,
      '',
      'ঠিকানা: বাকলিয়া এক্সেস রোড, চট্টগ্রাম',
      'হটলাইন: 01886-776512',
    ].filter((l) => l !== null);
    const text = encodeURIComponent(lines.join('\n'));
    const url = waPhone
      ? `https://wa.me/${waPhone}?text=${text}`
      : `https://wa.me/?text=${text}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(3, 21, 38, 0.74)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10050,
        padding: '16px',
        overflowY: 'auto',
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: '#ffffff',
          borderRadius: '18px',
          maxWidth: '560px',
          width: '100%',
          maxHeight: '92vh',
          overflowY: 'auto',
          boxShadow: '0 24px 60px rgba(3, 21, 38, 0.36)',
          border: '1px solid #d2e1ea',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Toolbar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            padding: '14px 18px',
            borderBottom: '1px solid #e2e8f0',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Ticket size={18} color="#064e73" />
            <span
              style={{
                fontSize: '15px',
                fontWeight: 700,
                color: '#04253e',
              }}
            >
              ডাক্তার বুকিং টিকেট (PNG)
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            style={{
              background: '#f1f5f9',
              border: 'none',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#334155',
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Mode Toggle Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px',
            padding: '11px 18px',
            background: '#f8fafc',
            borderBottom: '1px solid #e2e8f0',
          }}
        >
          <span style={{ fontSize: '12.5px', color: '#475569', fontWeight: 600 }}>
            টিকেটের তথ্য:
          </span>
          <div
            style={{
              display: 'inline-flex',
              background: '#e2e8f0',
              borderRadius: '10px',
              padding: '3px',
              gap: '3px',
            }}
          >
            <button
              type="button"
              onClick={() => setIncludeExtraStaff(false)}
              style={{
                border: 'none',
                borderRadius: '8px',
                padding: '6px 12px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                background: !includeExtraStaff ? '#04253e' : 'transparent',
                color: !includeExtraStaff ? '#ffffff' : '#475569',
                transition: 'all 0.15s ease',
              }}
            >
              ক্লিন টিকেট (রিমার্কসসহ)
            </button>
            <button
              type="button"
              onClick={() => setIncludeExtraStaff(true)}
              style={{
                border: 'none',
                borderRadius: '8px',
                padding: '6px 12px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                background: includeExtraStaff ? '#04253e' : 'transparent',
                color: includeExtraStaff ? '#ffffff' : '#475569',
                transition: 'all 0.15s ease',
              }}
            >
              সম্পূর্ণ স্টাফ তথ্য
            </button>
          </div>
        </div>

        {/* ========================================================= */}
        {/* 🎫 DESIGN 4A CAPTUREABLE PNG TICKET (NO SERIAL, NO BADGE) */}
        {/* ========================================================= */}
        <div
          style={{
            padding: '14px',
            display: 'flex',
            justifyContent: 'center',
            background: '#eaf1f5',
            overflowX: 'auto',
          }}
        >
          <div
            ref={ticketRef}
            style={{
              width: '500px',
              minWidth: '460px',
              background: '#eaf1f5',
              padding: '14px',
              boxSizing: 'border-box',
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
                    'linear-gradient(180deg, #031c30 0%, #064a6f 58%, #0d9488 100%)',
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
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.22)',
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

                {/* html2canvas-safe SVG Rotated Spine Text */}
                <svg
                  width="24"
                  height="210"
                  viewBox="0 0 24 210"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  style={{ display: 'block', margin: '8px 0' }}
                >
                  <text
                    x="12"
                    y="105"
                    fill="#e0f2fe"
                    fontSize="10.5"
                    fontWeight="700"
                    letterSpacing="2.8"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform="rotate(-90 12 105)"
                    fontFamily="system-ui, -apple-system, sans-serif"
                  >
                    AL-AFIYAH · BOOKING PASS
                  </text>
                </svg>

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
                      fontSize: '10px',
                      fontWeight: 700,
                      letterSpacing: '0.06em',
                      color: '#ccfbf1',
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
                }}
              >
                {/* Top Hospital Identity + Designer Calendar Mini-Block */}
                <div
                  style={{
                    padding: '18px 20px 14px',
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: '12px',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: '16px',
                        fontWeight: 700,
                        color: '#04253e',
                        lineHeight: 1.4,
                      }}
                    >
                      আল-আফিয়াহ হসপিটাল
                    </div>
                    <div
                      style={{
                        fontSize: '12px',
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
                      borderRadius: '13px',
                      overflow: 'hidden',
                      border: '1px solid #d5e3ec',
                      textAlign: 'center',
                      minWidth: '78px',
                      boxShadow: '0 2px 6px rgba(4, 37, 62, 0.06)',
                    }}
                  >
                    <div
                      style={{
                        background: '#04253e',
                        padding: '4px 10px',
                        fontSize: '11.5px',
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
                        padding: '6px 10px 7px',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '23px',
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
                            fontSize: '11px',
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
                <div style={{ padding: '0 20px 10px' }}>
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
                      fontSize: '20px',
                      fontWeight: 700,
                      color: '#04253e',
                      lineHeight: 1.42,
                      marginTop: '2px',
                    }}
                  >
                    {appointment.doctorName || '-'}
                  </div>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      marginTop: '8px',
                      background: '#f4f9fb',
                      border: '1px solid #dfeaf0',
                      borderRadius: '9px',
                      padding: '6px 11px',
                      fontSize: '12.5px',
                      lineHeight: 1.4,
                    }}
                  >
                    <span style={{ color: '#0f766e', fontWeight: 700 }}>
                      সাক্ষাতের সময়:
                    </span>
                    <span style={{ color: '#04253e', fontWeight: 700 }}>
                      {appointment.doctorTime || '-'}
                    </span>
                  </div>
                </div>

                {/* Signature ECG Heartbeat Divider + Right Edge Notch */}
                <div
                  style={{
                    position: 'relative',
                    padding: '6px 20px',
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
                <div style={{ padding: '8px 20px 16px' }}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '12px 18px',
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: '11.5px',
                          color: '#64748b',
                          lineHeight: 1.4,
                        }}
                      >
                        রোগীর নাম
                      </div>
                      <div
                        style={{
                          fontSize: '15.5px',
                          fontWeight: 700,
                          color: '#0f172a',
                          lineHeight: 1.45,
                          marginTop: '1px',
                        }}
                      >
                        {appointment.name || '-'}
                      </div>
                    </div>

                    <div>
                      <div
                        style={{
                          fontSize: '11.5px',
                          color: '#64748b',
                          lineHeight: 1.4,
                        }}
                      >
                        বয়স ও লিঙ্গ
                      </div>
                      <div
                        style={{
                          fontSize: '14px',
                          fontWeight: 600,
                          color: '#1e293b',
                          lineHeight: 1.45,
                          marginTop: '2px',
                        }}
                      >
                        {ageGenderText}
                      </div>
                    </div>

                    <div>
                      <div
                        style={{
                          fontSize: '11.5px',
                          color: '#64748b',
                          lineHeight: 1.4,
                        }}
                      >
                        মোবাইল নম্বর
                      </div>
                      <div
                        style={{
                          fontSize: '14px',
                          fontWeight: 700,
                          color: '#0f172a',
                          lineHeight: 1.45,
                          marginTop: '2px',
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {appointment.mobile || '-'}
                      </div>
                    </div>

                    <div>
                      <div
                        style={{
                          fontSize: '11.5px',
                          color: '#64748b',
                          lineHeight: 1.4,
                        }}
                      >
                        ঠিকানা
                      </div>
                      <div
                        style={{
                          fontSize: '14px',
                          fontWeight: 600,
                          color: '#1e293b',
                          lineHeight: 1.45,
                          marginTop: '2px',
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
                        marginTop: '13px',
                        background: '#f5f9fb',
                        border: '1px solid #dfeaf0',
                        borderLeft: '3px solid #0d9488',
                        borderRadius: '8px',
                        padding: '8px 11px',
                        fontSize: '12.5px',
                        color: '#1e293b',
                        lineHeight: 1.5,
                      }}
                    >
                      <strong style={{ color: '#04253e' }}>রিমার্কস:</strong>{' '}
                      {remarksText}
                    </div>
                  )}

                  {/* Optional Extra Staff Metadata */}
                  {includeExtraStaff && (
                    <div
                      style={{
                        marginTop: '12px',
                        paddingTop: '10px',
                        borderTop: '1px solid #e2e8f0',
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: '8px 14px',
                        fontSize: '12px',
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
                </div>

                {/* Smart Barcode + Hotline Footer */}
                <div
                  style={{
                    padding: '11px 20px',
                    background: '#f6fafc',
                    borderTop: '1px solid #e3edf2',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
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
                        fontSize: '11px',
                        color: '#64748b',
                        lineHeight: 1.4,
                      }}
                    >
                      চেম্বারের ১৫ মি. পূর্বে উপস্থিত থাকুন
                    </div>
                  </div>

                  {/* Clean Decorative Ticket Barcode */}
                  <svg
                    width="112"
                    height="22"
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
        </div>

        {/* Modal Bottom Action Buttons */}
        <div
          style={{
            padding: '14px 18px',
            borderTop: '1px solid #e2e8f0',
            background: '#ffffff',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '10px',
            justifyContent: 'flex-end',
          }}
        >
          <button
            type="button"
            onClick={handleWhatsAppShare}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '10px 15px',
              borderRadius: '10px',
              border: '1px solid #bbf7d0',
              background: '#f0fdf4',
              color: '#15803d',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <MessageCircle size={16} />
            <span>WhatsApp-এ মেসেজ</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={downloading}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 18px',
              borderRadius: '10px',
              border: 'none',
              background: downloaded ? '#0f766e' : '#04253e',
              color: '#ffffff',
              fontSize: '13px',
              fontWeight: 700,
              cursor: downloading ? 'wait' : 'pointer',
              boxShadow: '0 4px 12px rgba(4, 37, 62, 0.22)',
            }}
          >
            {downloading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : downloaded ? (
              <Check size={16} />
            ) : (
              <Download size={16} />
            )}
            <span>
              {downloading
                ? 'তৈরি হচ্ছে...'
                : downloaded
                  ? 'PNG ডাউনলোড হয়েছে!'
                  : 'HD PNG ডাউনলোড'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
