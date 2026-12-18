// src/dpb/EditorialSchedulePoster.jsx
// ==================================================
// 🎨 Premium Corporate Healthcare Editorial Poster (1080 × 1350 · 4:5)
// ==================================================
// - Distinct high-contrast Gold-Yellow headline on Deep Navy (#12366A) header
// - Unique rich color + dedicated custom vector medical icon per department
// - Large, high-legibility Hind Siliguri + Noto Sans Bengali typography
// - Clean editorial doctor rows + crisp architectural footer with live QR code
// ==================================================

import { forwardRef } from 'react';
import {
  POSTER_WIDTH,
  POSTER_HEIGHT,
  POSTER_BRAND,
  resolveDepartmentTheme,
} from './posterEngine';
import { formatDayTimeTextBn, toBengaliDigits } from '../utils/timeSlots';

const HEADING_FONT = "'Hind Siliguri', 'Noto Sans Bengali', sans-serif";
const BODY_FONT = "'Noto Sans Bengali', 'Hind Siliguri', sans-serif";

function PinVectorIcon({ color = POSTER_BRAND.teal, size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={color}
      style={{ flexShrink: 0, display: 'block' }}
      aria-hidden="true"
    >
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z" />
    </svg>
  );
}

function PhoneVectorIcon({ color = POSTER_BRAND.teal, size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={color}
      style={{ flexShrink: 0, display: 'block' }}
      aria-hidden="true"
    >
      <path d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 011 1V20a1 1 0 01-1 1C10.61 21 3 13.39 3 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.46.57 3.58a1 1 0 01-.25 1.01l-2.2 2.2z" />
    </svg>
  );
}

function ClockVectorIcon({ color = POSTER_BRAND.teal, size = 14 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0, display: 'block' }}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9.5" />
      <polyline points="12 7 12 12 15.5 14" />
    </svg>
  );
}

function GlobeVectorIcon({ color = POSTER_BRAND.teal, size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0, display: 'block' }}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9.5" />
      <line x1="2.5" y1="12" x2="21.5" y2="12" />
      <path d="M12 2.5a14.5 14.5 0 010 19M12 2.5a14.5 14.5 0 000 19" />
    </svg>
  );
}

/**
 * Distinct crisp vector medical icon for every department (guaranteed sharp in PNG export).
 */
function DepartmentVectorIcon({ iconKey, size = 19, color = '#FFFFFF' }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: color,
    strokeWidth: 2.1,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    style: { flexShrink: 0, display: 'block' },
    'aria-hidden': true,
  };

  switch (iconKey) {
    case 'gynae':
      return (
        <svg {...common}>
          <path d="M12 20.5s-7-4.4-8.8-8.6C1.8 8.6 3.7 5 7.2 5c2.1 0 3.7 1.1 4.8 2.8C13.1 6.1 14.7 5 16.8 5c3.5 0 5.4 3.6 4 6.9-1.8 4.2-8.8 8.6-8.8 8.6z" />
          <path d="M12 9.5v5M9.5 12h5" />
        </svg>
      );
    case 'medicine':
      return (
        <svg {...common}>
          <path d="M4.8 2.6A2 2 0 003 4.6v4.6a6 6 0 0012 0V4.6a2 2 0 00-1.8-2" />
          <path d="M9 15.2V17a4.5 4.5 0 009 0v-3.5" />
          <circle cx="18" cy="11.5" r="2" />
        </svg>
      );
    case 'pediatrics':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M9 10.5h.01M15 10.5h.01" strokeWidth="2.8" />
          <path d="M9.2 14.8a3.8 3.8 0 005.6 0" />
          <path d="M12 3.5c-1 1.6-.6 3 1 3.3" />
        </svg>
      );
    case 'surgery':
      return (
        <svg {...common}>
          <circle cx="6.5" cy="6.5" r="2.5" />
          <circle cx="6.5" cy="17.5" r="2.5" />
          <line x1="20" y1="4.5" x2="8.6" y2="15.4" />
          <line x1="14.5" y1="14.2" x2="20" y2="19.5" />
          <line x1="8.6" y1="8.6" x2="12" y2="12" />
        </svg>
      );
    case 'cardiology':
      return (
        <svg {...common}>
          <path d="M3 12h4l2.2-5.5L13 18l2.5-6H21" />
        </svg>
      );
    case 'dental':
      return (
        <svg {...common}>
          <path d="M7.5 3.5c-2.6 0-4.2 2-4 4.8.2 2.7 1.3 4.7 2 8.2.4 2.1 1.4 4 2.7 4 1.1 0 1.6-1.4 2.1-3.3.4-1.4 1-2.2 1.7-2.2s1.3.8 1.7 2.2c.5 1.9 1 3.3 2.1 3.3 1.3 0 2.3-1.9 2.7-4 .7-3.5 1.8-5.5 2-8.2.2-2.8-1.4-4.8-4-4.8-1.8 0-3 .9-4.5.9s-2.7-.9-4.5-.9z" />
        </svg>
      );
    case 'orthopedic':
      return (
        <svg {...common}>
          <path d="M17.5 4a2.5 2.5 0 012.2 3.6 2.5 2.5 0 01-2.5 3.7l-5.9 5.9a2.5 2.5 0 01-3.7 2.5 2.5 2.5 0 01-3.6-2.2 2.5 2.5 0 012.8-2.8l5.9-5.9a2.5 2.5 0 012.5-3.7A2.5 2.5 0 0117.5 4z" />
        </svg>
      );
    case 'diabetes':
      return (
        <svg {...common}>
          <path d="M12 2.8C12 2.8 5.5 10 5.5 14.5a6.5 6.5 0 0013 0C18.5 10 12 2.8 12 2.8z" />
          <path d="M9.5 15h5M12 12.5v5" />
        </svg>
      );
    case 'dermatology':
      return (
        <svg {...common}>
          <path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3z" />
          <path d="M19 3v3M20.5 4.5h-3" />
        </svg>
      );
    case 'ent':
      return (
        <svg {...common}>
          <path d="M6.5 9.5a6 6 0 1111 3.3c-.9 1.3-2 2.2-2.3 3.7-.3 1.8-1.4 3.5-3.4 3.5-1.6 0-2.8-1-3-2.5" />
          <path d="M10.5 9.5a2.5 2.5 0 014.5 1.5c0 1.4-1.2 2-1.8 3" />
        </svg>
      );
    case 'nutrition':
      return (
        <svg {...common}>
          <path d="M11 20A7 7 0 014 13c0-5 5-9 14-9 0 9-4 16-7 16z" />
          <path d="M4 20c2.5-3.5 6-6.5 11-9" />
        </svg>
      );
    case 'general':
      return (
        <svg {...common}>
          <rect x="4" y="6" width="16" height="14" rx="2.5" />
          <path d="M9 6V4.5A1.5 1.5 0 0110.5 3h3A1.5 1.5 0 0115 4.5V6" />
          <path d="M12 10v6M9 13h6" />
        </svg>
      );
    case 'eye':
      return (
        <svg {...common}>
          <path d="M2.5 12s3.8-6.5 9.5-6.5S21.5 12 21.5 12s-3.8 6.5-9.5 6.5S2.5 12 2.5 12z" />
          <circle cx="12" cy="12" r="2.8" />
        </svg>
      );
    case 'neuro':
      return (
        <svg {...common}>
          <path d="M9.5 4.5a3 3 0 00-5 2.2 3 3 0 00-1.5 5.1 3 3 0 002.2 5 3 3 0 004.8 1.7V4.5z" />
          <path d="M14.5 4.5a3 3 0 015 2.2 3 3 0 011.5 5.1 3 3 0 01-2.2 5 3 3 0 01-4.8 1.7V4.5z" />
        </svg>
      );
    case 'kidney':
      return (
        <svg {...common}>
          <path d="M9.5 6.5C7 4.5 3.5 6.5 3.5 11c0 4 2.8 7 5.5 6.5 1.5-.3 2-1.8 1.5-3.5-.3-1 .2-2 1-2.5" />
          <path d="M14.5 6.5c2.5-2 6 0 6 4.5 0 4-2.8 7-5.5 6.5-1.5-.3-2-1.8-1.5-3.5.3-1-.2-2-1-2.5" />
        </svg>
      );
    case 'lungs':
      return (
        <svg {...common}>
          <path d="M12 4v8M12 9l-3 2M12 9l3 2" />
          <path d="M9 11c-3 0-5.5 3-5.5 7 0 1.5 1 2.5 2.5 2.5 2 0 3.5-1.5 3.5-4V11z" />
          <path d="M15 11c3 0 5.5 3 5.5 7 0 1.5-1 2.5-2.5 2.5-2 0-3.5-1.5-3.5-4V11z" />
        </svg>
      );
    case 'gastro':
      return (
        <svg {...common}>
          <path d="M10 4v3c0 2-4 2.5-4 6.5 0 3.2 2.4 5.5 5.8 5.5 3.6 0 6.2-2.8 6.2-6.5 0-3-1.8-5.5-4.5-6" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
          <path d="M12 8v8M8 12h8" />
        </svg>
      );
  }
}

const EditorialSchedulePoster = forwardRef(function EditorialSchedulePoster(
  {
    id = 'alafiyah-editorial-poster-canvas',
    headline,
    subtitle = '',
    weekdayName = '',
    pageData,
    tier,
    phones = POSTER_BRAND.defaultPhones,
    logoSrc = '/logo.png',
    qrDataUrl = '',
    previewScale = 1,
  },
  ref
) {
  const columns = pageData?.columns || [[]];
  const colCount = pageData?.colCount || 1;
  const pageNumber = pageData?.pageNumber || 1;
  const totalPages = pageData?.totalPages || 1;
  const hasDoctors = (pageData?.doctorCount || 0) > 0;

  return (
    <div
      id={id}
      ref={ref}
      style={{
        width: POSTER_WIDTH,
        height: POSTER_HEIGHT,
        transform: previewScale !== 1 ? `scale(${previewScale})` : 'none',
        transformOrigin: 'top left',
        backgroundColor: POSTER_BRAND.warmWhite,
        color: POSTER_BRAND.ink,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
        boxSizing: 'border-box',
        fontFamily: BODY_FONT,
        WebkitFontSmoothing: 'antialiased',
        textRendering: 'optimizeLegibility',
      }}
    >
      {/* ============================================================
          1. ARCHITECTURAL EDITORIAL HEADER (252px)
          ============================================================ */}
      <header
        style={{
          height: 252,
          flexShrink: 0,
          backgroundColor: POSTER_BRAND.navy,
          color: POSTER_BRAND.pureWhite,
          position: 'relative',
          overflow: 'hidden',
          padding: '22px 38px 32px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxSizing: 'border-box',
        }}
      >
        {/* Organic Teal Wave + Minimalist Print Accent Rings */}
        <svg
          viewBox="0 0 1080 252"
          preserveAspectRatio="none"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
          }}
          aria-hidden="true"
        >
          <circle
            cx="1020"
            cy="34"
            r="150"
            fill="none"
            stroke="#16A6A6"
            strokeWidth="1.6"
            opacity="0.22"
          />
          <circle
            cx="1020"
            cy="34"
            r="102"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1"
            opacity="0.1"
          />
          <path
            d="M0,226 Q320,256 690,230 T1080,234 L1080,252 L0,252 Z"
            fill={POSTER_BRAND.warmWhite}
          />
          <path
            d="M0,226 Q320,256 690,230 T1080,234"
            fill="none"
            stroke={POSTER_BRAND.teal}
            strokeWidth="5.5"
          />
        </svg>

        {/* Top Identity Row: Real Hospital Logo + Large Hospital Name + Location */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 20,
            position: 'relative',
            zIndex: 2,
          }}
        >
          <div
            style={{
              width: 90,
              height: 90,
              borderRadius: 16,
              backgroundColor: POSTER_BRAND.pureWhite,
              padding: 7,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              boxShadow: '0 8px 20px rgba(7, 23, 46, 0.28)',
              border: `2px solid ${POSTER_BRAND.softBlue}`,
              boxSizing: 'border-box',
            }}
          >
            <img
              src={logoSrc}
              alt="আল-আফিয়াহ হসপিটাল"
              crossOrigin="anonymous"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                display: 'block',
              }}
            />
          </div>

          <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
            <div
              style={{
                fontFamily: HEADING_FONT,
                fontSize: 30,
                fontWeight: 700,
                color: POSTER_BRAND.pureWhite,
                lineHeight: 1.18,
                letterSpacing: '0.1px',
              }}
            >
              {POSTER_BRAND.hospitalName}
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                marginTop: 5,
                fontFamily: BODY_FONT,
                fontSize: 18.5,
                fontWeight: 600,
                color: POSTER_BRAND.softBlue,
                lineHeight: 1.28,
              }}
            >
              <PinVectorIcon color={POSTER_BRAND.teal} size={19} />
              <span>{POSTER_BRAND.location}</span>
            </div>
          </div>
        </div>

        {/* Distinct Main Weekday Headline Row (Warm Gold #FFE066 — Distinct from Hospital Title & Departments!) */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            position: 'relative',
            zIndex: 2,
            marginBottom: 8,
            paddingTop: 11,
            borderTop: '1px solid rgba(230, 242, 246, 0.2)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
            <span
              style={{
                width: 7,
                height: 46,
                borderRadius: 4,
                backgroundColor: '#FFE066',
                flexShrink: 0,
              }}
            />
            <div style={{ minWidth: 0, textAlign: 'left' }}>
              <div
                style={{
                  fontFamily: HEADING_FONT,
                  fontSize: headline && headline.length > 38 ? 35 : 42,
                  fontWeight: 700,
                  color: '#FFE066',
                  lineHeight: 1.16,
                  letterSpacing: '0.2px',
                  textShadow: '0 2px 10px rgba(7, 23, 46, 0.35)',
                }}
              >
                {headline}
              </div>
              {subtitle && (
                <div
                  style={{
                    fontFamily: BODY_FONT,
                    fontSize: 17,
                    fontWeight: 700,
                    color: '#A7F3F0',
                    marginTop: 2,
                  }}
                >
                  {subtitle}
                </div>
              )}
            </div>
          </div>

          {totalPages > 1 && (
            <div
              style={{
                flexShrink: 0,
                padding: '7px 18px',
                borderRadius: 999,
                backgroundColor: POSTER_BRAND.teal,
                color: POSTER_BRAND.pureWhite,
                fontFamily: HEADING_FONT,
                fontSize: 18,
                fontWeight: 700,
                whiteSpace: 'nowrap',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
              }}
            >
              পৃষ্ঠা {toBengaliDigits(pageNumber)} / {toBengaliDigits(totalPages)}
            </div>
          )}
        </div>
      </header>

      {/* ============================================================
          2. CLEAN EDITORIAL DOCTOR SCHEDULE BODY (912px)
          ============================================================ */}
      <main
        style={{
          flex: 1,
          backgroundColor: POSTER_BRAND.warmWhite,
          padding: `${tier.bodyPadTop}px ${tier.bodyPadX}px ${tier.bodyPadBottom}px`,
          display: 'grid',
          gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))`,
          gap: tier.colGap,
          alignItems: tier.centerVertically && totalPages === 1 ? 'center' : 'start',
          alignContent: tier.centerVertically && totalPages === 1 ? 'center' : 'start',
          overflow: 'hidden',
          boxSizing: 'border-box',
        }}
      >
        {!hasDoctors ? (
          <div
            style={{
              gridColumn: '1 / -1',
              textAlign: 'center',
              padding: '80px 40px',
              backgroundColor: POSTER_BRAND.pureWhite,
              border: `1.5px solid ${POSTER_BRAND.divider}`,
              borderRadius: 12,
              color: POSTER_BRAND.muted,
              fontFamily: HEADING_FONT,
              fontSize: 26,
              fontWeight: 700,
            }}
          >
            নির্বাচিত দিনে কোনো ডাক্তারের সময়সূচি পাওয়া যায়নি।
          </div>
        ) : (
          columns.map((colDepts, colIdx) => (
            <div
              key={colIdx}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: tier.deptGap,
                minWidth: 0,
              }}
            >
              {colDepts.map((dept, deptIdx) => {
                const deptTheme = resolveDepartmentTheme(dept, colIdx * 4 + deptIdx);
                const iconBoxSize = Math.round(tier.deptFont * 1.48);
                const iconSize = Math.round(tier.deptFont * 0.92);

                return (
                  <section
                    key={`${dept.id}-${deptIdx}`}
                    style={{
                      minWidth: 0,
                      backgroundColor: POSTER_BRAND.pureWhite,
                      border: `1.5px solid ${deptTheme.border}`,
                      borderRadius: 10,
                      overflow: 'hidden',
                    }}
                  >
                    {/* Distinct Colored Editorial Department Heading Bar + Dedicated Medical Icon */}
                    <div
                      style={{
                        backgroundColor: deptTheme.color,
                        padding: `${tier.deptPadY}px ${tier.docPadX}px`,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                      }}
                    >
                      <span
                        style={{
                          width: iconBoxSize,
                          height: iconBoxSize,
                          borderRadius: 8,
                          backgroundColor: 'rgba(255, 255, 255, 0.18)',
                          border: '1px solid rgba(255, 255, 255, 0.28)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <DepartmentVectorIcon
                          iconKey={deptTheme.icon}
                          size={iconSize}
                          color="#FFFFFF"
                        />
                      </span>

                      <h2
                        style={{
                          margin: 0,
                          fontFamily: HEADING_FONT,
                          fontSize: tier.deptFont,
                          fontWeight: 700,
                          color: POSTER_BRAND.pureWhite,
                          lineHeight: 1.24,
                          overflowWrap: 'break-word',
                          wordBreak: 'normal',
                          textAlign: 'left',
                          letterSpacing: '0.15px',
                        }}
                      >
                        {dept.displayName || dept.name}
                      </h2>
                    </div>

                    {/* Clean Editorial Doctor Entries (Large Readable Fonts, Subtle Dept Accent Border) */}
                    <div>
                      {(dept.doctors || []).map((doc, docIdx) => {
                        const specText = doc.specialty || doc.spec || '';
                        const workText = doc.workplace || doc.inst || '';
                        const dayTimeBn = formatDayTimeTextBn(doc.timeSlots, weekdayName);

                        return (
                          <article
                            key={doc.id || docIdx}
                            style={{
                              padding: `${tier.docPadY}px ${tier.docPadX}px`,
                              borderTop:
                                docIdx === 0
                                  ? 'none'
                                  : `1.5px solid ${deptTheme.softBg}`,
                              borderLeft: `4px solid ${deptTheme.color}`,
                              textAlign: 'left',
                              boxSizing: 'border-box',
                            }}
                          >
                            {/* Doctor Name — Large Hind Siliguri Bold */}
                            <div
                              style={{
                                fontFamily: HEADING_FONT,
                                fontSize: tier.nameSize,
                                fontWeight: 700,
                                color: POSTER_BRAND.navy,
                                lineHeight: 1.24,
                                overflowWrap: 'break-word',
                                wordBreak: 'normal',
                              }}
                            >
                              {doc.name}
                            </div>

                            {/* Qualifications — Large Readable Noto Sans Bengali */}
                            {doc.quals && (
                              <div
                                style={{
                                  fontFamily: BODY_FONT,
                                  fontSize: tier.qualsSize,
                                  fontWeight: 500,
                                  color: '#25364A',
                                  lineHeight: 1.4,
                                  marginTop: 3.5,
                                  overflowWrap: 'break-word',
                                  wordBreak: 'normal',
                                }}
                              >
                                {doc.quals}
                              </div>
                            )}

                            {/* Specialization — Distinct Department Accent / Teal */}
                            {specText && (
                              <div
                                style={{
                                  fontFamily: BODY_FONT,
                                  fontSize: tier.specSize,
                                  fontWeight: 700,
                                  color: deptTheme.color,
                                  lineHeight: 1.32,
                                  marginTop: 3.5,
                                  overflowWrap: 'break-word',
                                  wordBreak: 'normal',
                                }}
                              >
                                {specText}
                              </div>
                            )}

                            {/* Workplace / Institution */}
                            {workText && (
                              <div
                                style={{
                                  fontFamily: BODY_FONT,
                                  fontSize: tier.workSize,
                                  fontWeight: 500,
                                  color: POSTER_BRAND.muted,
                                  lineHeight: 1.34,
                                  marginTop: 2.5,
                                  overflowWrap: 'break-word',
                                  wordBreak: 'normal',
                                }}
                              >
                                {workText}
                              </div>
                            )}

                            {/* Visiting Hours — Crisp Minimal Editorial Time Block */}
                            {dayTimeBn && (
                              <div
                                style={{
                                  marginTop: 8,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 7,
                                  backgroundColor: deptTheme.softBg,
                                  borderLeft: `3.5px solid ${deptTheme.color}`,
                                  borderRadius: '0 6px 6px 0',
                                  padding: `${tier.timePadY}px ${tier.timePadX}px`,
                                  maxWidth: '100%',
                                  boxSizing: 'border-box',
                                }}
                              >
                                <ClockVectorIcon
                                  color={deptTheme.color}
                                  size={Math.max(13, Math.round(tier.timeSize * 0.92))}
                                />
                                <span
                                  style={{
                                    fontFamily: BODY_FONT,
                                    fontSize: tier.timeSize,
                                    fontWeight: 700,
                                    color: POSTER_BRAND.navy,
                                    lineHeight: 1.26,
                                    overflowWrap: 'break-word',
                                  }}
                                >
                                  সময়: {dayTimeBn}
                                </span>
                              </div>
                            )}
                          </article>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          ))
        )}
      </main>

      {/* ============================================================
          3. ARCHITECTURAL EDITORIAL FOOTER (186px)
          ============================================================ */}
      <footer
        style={{
          height: 186,
          flexShrink: 0,
          backgroundColor: POSTER_BRAND.navy,
          borderTop: `5.5px solid ${POSTER_BRAND.teal}`,
          padding: '16px 34px 16px',
          color: POSTER_BRAND.pureWhite,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 20,
          boxSizing: 'border-box',
        }}
      >
        {/* Left: Larger Hotlines + Address */}
        <div
          style={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: 10,
            textAlign: 'left',
          }}
        >
          <div
            style={{
              fontFamily: HEADING_FONT,
              fontSize: 18.5,
              fontWeight: 700,
              color: '#FFE066',
              letterSpacing: '0.2px',
            }}
          >
            সিরিয়াল ও তথ্যের জন্য যোগাযোগ করুন
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            {phones.slice(0, 2).map((phone, idx) => (
              <div
                key={idx}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 9,
                  backgroundColor: POSTER_BRAND.pureWhite,
                  color: POSTER_BRAND.navy,
                  padding: '8px 16px',
                  borderRadius: 10,
                  fontFamily: HEADING_FONT,
                  fontSize: 24.5,
                  fontWeight: 700,
                  letterSpacing: '0.3px',
                  whiteSpace: 'nowrap',
                }}
              >
                <PhoneVectorIcon color={POSTER_BRAND.teal} size={20} />
                <span>{phone}</span>
              </div>
            ))}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 7,
              fontFamily: BODY_FONT,
              fontSize: 16.5,
              fontWeight: 600,
              color: POSTER_BRAND.softBlue,
            }}
          >
            <PinVectorIcon color={POSTER_BRAND.teal} size={17} />
            <span>{POSTER_BRAND.fullAddress}</span>
          </div>
        </div>

        {/* Right: Larger Online Appointment Block + Scannable QR Code */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 15,
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
            border: '1.5px solid rgba(22, 166, 166, 0.6)',
            borderRadius: 14,
            padding: '12px 16px',
            flexShrink: 0,
            boxSizing: 'border-box',
          }}
        >
          <div style={{ textAlign: 'right' }}>
            <div
              style={{
                fontFamily: BODY_FONT,
                fontSize: 15.5,
                fontWeight: 700,
                color: '#FFE066',
                marginBottom: 4,
              }}
            >
              অনলাইন অ্যাপয়েন্টমেন্ট
            </div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                fontFamily: HEADING_FONT,
                fontSize: 22.5,
                fontWeight: 700,
                color: POSTER_BRAND.pureWhite,
                whiteSpace: 'nowrap',
              }}
            >
              <GlobeVectorIcon color={POSTER_BRAND.teal} size={20} />
              <span>{POSTER_BRAND.bookingDomain}</span>
            </div>
            <div
              style={{
                fontFamily: BODY_FONT,
                fontSize: 14.5,
                fontWeight: 600,
                color: POSTER_BRAND.softBlue,
                marginTop: 4,
              }}
            >
              কিউআর কোড স্ক্যান করে সিরিয়াল নিন
            </div>
          </div>

          {qrDataUrl && (
            <div
              style={{
                backgroundColor: POSTER_BRAND.pureWhite,
                padding: 7,
                borderRadius: 10,
                textAlign: 'center',
                flexShrink: 0,
                boxSizing: 'border-box',
              }}
            >
              <img
                src={qrDataUrl}
                alt="অনলাইন সিরিয়াল QR কোড"
                style={{
                  width: 96,
                  height: 96,
                  display: 'block',
                }}
              />
            </div>
          )}
        </div>
      </footer>
    </div>
  );
});

export default EditorialSchedulePoster;
