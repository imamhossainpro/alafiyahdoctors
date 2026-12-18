// src/dpb/EditorialSchedulePoster.jsx
// ==================================================
// 🎨 Premium Corporate Healthcare Editorial Poster (1080 × 1350 · 4:5)
// ==================================================
// Brand System:
//   Primary Navy: #12366A
//   Teal:         #16A6A6
//   Warm White:   #F5FAFA
//   Soft Blue:    #E6F2F6
//   Pure White:   #FFFFFF
// Typography:
//   Hind Siliguri (headings & doctor names)
//   Noto Sans Bengali (qualifications, specialization, workplace, time & footer)
// ==================================================

import { forwardRef } from 'react';
import { POSTER_WIDTH, POSTER_HEIGHT, POSTER_BRAND } from './posterEngine';
import { formatDayTimeTextBn, toBengaliDigits } from '../utils/timeSlots';

const HEADING_FONT = "'Hind Siliguri', 'Noto Sans Bengali', sans-serif";
const BODY_FONT = "'Noto Sans Bengali', 'Hind Siliguri', sans-serif";

function PinVectorIcon({ color = POSTER_BRAND.teal, size = 17 }) {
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

function PhoneVectorIcon({ color = POSTER_BRAND.teal, size = 18 }) {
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

function ClockVectorIcon({ color = POSTER_BRAND.teal, size = 13 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2.3"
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

function GlobeVectorIcon({ color = POSTER_BRAND.teal, size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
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
          1. ARCHITECTURAL EDITORIAL HEADER (232px)
          ============================================================ */}
      <header
        style={{
          height: 232,
          flexShrink: 0,
          backgroundColor: POSTER_BRAND.navy,
          color: POSTER_BRAND.pureWhite,
          position: 'relative',
          overflow: 'hidden',
          padding: '24px 40px 30px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxSizing: 'border-box',
        }}
      >
        {/* Subtle editorial geometric hairlines (restrained print accent, zero neon) */}
        <svg
          viewBox="0 0 1080 232"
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
            cx="1015"
            cy="36"
            r="148"
            fill="none"
            stroke="#16A6A6"
            strokeWidth="1.5"
            opacity="0.22"
          />
          <circle
            cx="1015"
            cy="36"
            r="102"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1"
            opacity="0.1"
          />
          {/* Organic Teal Wave Transition into Warm White Body */}
          <path
            d="M0,206 Q320,236 690,210 T1080,214 L1080,232 L0,232 Z"
            fill={POSTER_BRAND.warmWhite}
          />
          <path
            d="M0,206 Q320,236 690,210 T1080,214"
            fill="none"
            stroke={POSTER_BRAND.teal}
            strokeWidth="5"
          />
        </svg>

        {/* Top Identity Row: Real Hospital Logo + Name + Location */}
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
              width: 86,
              height: 86,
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
                fontSize: 27,
                fontWeight: 700,
                color: POSTER_BRAND.pureWhite,
                lineHeight: 1.2,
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
                fontSize: 16.5,
                fontWeight: 500,
                color: POSTER_BRAND.softBlue,
                lineHeight: 1.3,
              }}
            >
              <PinVectorIcon color={POSTER_BRAND.teal} size={17} />
              <span>{POSTER_BRAND.location}</span>
            </div>
          </div>
        </div>

        {/* Bottom Editorial Main Title Band */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            position: 'relative',
            zIndex: 2,
            marginBottom: 8,
            paddingTop: 10,
            borderTop: '1px solid rgba(230, 242, 246, 0.18)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
            <span
              style={{
                width: 6,
                height: 40,
                borderRadius: 3,
                backgroundColor: POSTER_BRAND.teal,
                flexShrink: 0,
              }}
            />
            <div style={{ minWidth: 0, textAlign: 'left' }}>
              <div
                style={{
                  fontFamily: HEADING_FONT,
                  fontSize: headline && headline.length > 42 ? 29 : 34,
                  fontWeight: 700,
                  color: POSTER_BRAND.pureWhite,
                  lineHeight: 1.2,
                  letterSpacing: '0.2px',
                }}
              >
                {headline}
              </div>
              {subtitle && (
                <div
                  style={{
                    fontFamily: BODY_FONT,
                    fontSize: 15,
                    fontWeight: 600,
                    color: '#A7E8E8',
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
                padding: '6px 16px',
                borderRadius: 999,
                backgroundColor: 'rgba(22, 166, 166, 0.2)',
                border: '1.5px solid rgba(22, 166, 166, 0.75)',
                color: POSTER_BRAND.pureWhite,
                fontFamily: HEADING_FONT,
                fontSize: 16,
                fontWeight: 700,
                whiteSpace: 'nowrap',
              }}
            >
              পৃষ্ঠা {toBengaliDigits(pageNumber)} / {toBengaliDigits(totalPages)}
            </div>
          )}
        </div>
      </header>

      {/* ============================================================
          2. CLEAN EDITORIAL DOCTOR SCHEDULE BODY (940px)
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
              fontSize: 24,
              fontWeight: 600,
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
              {colDepts.map((dept, deptIdx) => (
                <section
                  key={`${dept.id}-${deptIdx}`}
                  style={{
                    minWidth: 0,
                    backgroundColor: POSTER_BRAND.pureWhite,
                    border: `1px solid ${POSTER_BRAND.divider}`,
                    borderRadius: 8,
                    overflow: 'hidden',
                  }}
                >
                  {/* Editorial Department Heading Band */}
                  <div
                    style={{
                      backgroundColor: POSTER_BRAND.softBlue,
                      borderBottom: `2px solid ${POSTER_BRAND.teal}`,
                      padding: `${tier.deptPadY}px ${tier.docPadX}px`,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <span
                      style={{
                        width: 4,
                        height: Math.round(tier.deptFont * 1.05),
                        borderRadius: 2,
                        backgroundColor: POSTER_BRAND.navy,
                        flexShrink: 0,
                      }}
                    />
                    <h2
                      style={{
                        margin: 0,
                        fontFamily: HEADING_FONT,
                        fontSize: tier.deptFont,
                        fontWeight: 700,
                        color: POSTER_BRAND.navy,
                        lineHeight: 1.25,
                        overflowWrap: 'break-word',
                        wordBreak: 'normal',
                        textAlign: 'left',
                      }}
                    >
                      {dept.displayName || dept.name}
                    </h2>
                  </div>

                  {/* Clean Editorial Doctor Rows (Minimal Hairlines, Zero Heavy Nested Boxes) */}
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
                                : `1px solid ${POSTER_BRAND.softBlue}`,
                            textAlign: 'left',
                            boxSizing: 'border-box',
                          }}
                        >
                          {/* Doctor Name — Hind Siliguri Bold in Primary Navy */}
                          <div
                            style={{
                              fontFamily: HEADING_FONT,
                              fontSize: tier.nameSize,
                              fontWeight: 700,
                              color: POSTER_BRAND.navy,
                              lineHeight: 1.26,
                              overflowWrap: 'break-word',
                              wordBreak: 'normal',
                            }}
                          >
                            {doc.name}
                          </div>

                          {/* Qualifications — Noto Sans Bengali */}
                          {doc.quals && (
                            <div
                              style={{
                                fontFamily: BODY_FONT,
                                fontSize: tier.qualsSize,
                                fontWeight: 500,
                                color: '#2F4156',
                                lineHeight: 1.42,
                                marginTop: 3,
                                overflowWrap: 'break-word',
                                wordBreak: 'normal',
                              }}
                            >
                              {doc.quals}
                            </div>
                          )}

                          {/* Specialization — Brand Teal */}
                          {specText && (
                            <div
                              style={{
                                fontFamily: BODY_FONT,
                                fontSize: tier.specSize,
                                fontWeight: 700,
                                color: POSTER_BRAND.tealDark,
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
                                lineHeight: 1.35,
                                marginTop: 2.5,
                                overflowWrap: 'break-word',
                                wordBreak: 'normal',
                              }}
                            >
                              {workText}
                            </div>
                          )}

                          {/* Visiting Hours — Minimal Editorial Time Block */}
                          {dayTimeBn && (
                            <div
                              style={{
                                marginTop: 7,
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 7,
                                backgroundColor: POSTER_BRAND.softBlue,
                                borderLeft: `3.5px solid ${POSTER_BRAND.teal}`,
                                borderRadius: '0 6px 6px 0',
                                padding: `${tier.timePadY}px ${tier.timePadX}px`,
                                maxWidth: '100%',
                                boxSizing: 'border-box',
                              }}
                            >
                              <ClockVectorIcon
                                color={POSTER_BRAND.tealDark}
                                size={Math.max(12, Math.round(tier.timeSize * 0.92))}
                              />
                              <span
                                style={{
                                  fontFamily: BODY_FONT,
                                  fontSize: tier.timeSize,
                                  fontWeight: 700,
                                  color: POSTER_BRAND.navy,
                                  lineHeight: 1.28,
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
              ))}
            </div>
          ))
        )}
      </main>

      {/* ============================================================
          3. ARCHITECTURAL EDITORIAL FOOTER (178px)
          ============================================================ */}
      <footer
        style={{
          height: 178,
          flexShrink: 0,
          backgroundColor: POSTER_BRAND.navy,
          borderTop: `5px solid ${POSTER_BRAND.teal}`,
          padding: '18px 36px 16px',
          color: POSTER_BRAND.pureWhite,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 22,
          boxSizing: 'border-box',
        }}
      >
        {/* Left: Hotlines + Address */}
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
              fontSize: 16.5,
              fontWeight: 700,
              color: '#8CE5E5',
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
                  padding: '8px 15px',
                  borderRadius: 9,
                  fontFamily: HEADING_FONT,
                  fontSize: 22,
                  fontWeight: 700,
                  letterSpacing: '0.3px',
                  whiteSpace: 'nowrap',
                }}
              >
                <PhoneVectorIcon color={POSTER_BRAND.teal} size={18} />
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
              fontSize: 15,
              fontWeight: 500,
              color: POSTER_BRAND.softBlue,
            }}
          >
            <PinVectorIcon color={POSTER_BRAND.teal} size={16} />
            <span>{POSTER_BRAND.fullAddress}</span>
          </div>
        </div>

        {/* Right: Online Appointment + Scannable QR Code */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
            border: '1.5px solid rgba(22, 166, 166, 0.55)',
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
                fontSize: 14.5,
                fontWeight: 700,
                color: '#8CE5E5',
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
                fontSize: 21,
                fontWeight: 700,
                color: POSTER_BRAND.pureWhite,
                whiteSpace: 'nowrap',
              }}
            >
              <GlobeVectorIcon color={POSTER_BRAND.teal} size={18} />
              <span>{POSTER_BRAND.bookingDomain}</span>
            </div>
            <div
              style={{
                fontFamily: BODY_FONT,
                fontSize: 13.5,
                fontWeight: 500,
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
                  width: 92,
                  height: 92,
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
