// src/components/SmartSymptomSearch.jsx
// ==================================================
// 🔍 Smart Symptom & Doctor Search Bar (Homepage)
// ==================================================
// - Zero API cost: instant search across live Firestore departments & panels
// - Understands Bengali, Banglish, and English symptoms + doctor names
// - Shows recommended department, today's availability, visiting hours & direct SPA booking
// - Strictly hidden from print / PDF / PNG exports (.no-print + data-html2canvas-ignore)
// ==================================================

import { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Search,
  X,
  CalendarPlus,
  Clock,
  CalendarDays,
  Phone,
  Stethoscope,
  ArrowRight,
  UserRound,
} from 'lucide-react';
import { searchDoctorsBySymptomOrQuery } from '../utils/symptomSearch';
import {
  formatDayTimeTextBn,
  formatAllTimeSlotsBn,
  toBengaliDigits,
} from '../utils/timeSlots';
import { buildBookingUrl } from '../dpb/utils';
import { trackEvent } from '../firebase';
import { trackMetaEvent } from '../utils/metaPixel';

function getTodayBanglaDay() {
  const days = [
    'রবিবার',
    'সোমবার',
    'মঙ্গলবার',
    'বুধবার',
    'বৃহস্পতিবার',
    'শুক্রবার',
    'শনিবার',
  ];
  const now = new Date();
  const bd = new Date(now.getTime() + (now.getTimezoneOffset() + 360) * 60000);
  return days[bd.getDay()] || '';
}

function standardizeDoctorNameBn(rawName = '') {
  return String(rawName || '')
    .trim()
    .replace(/ডা[ঃ:.]\s*/g, 'ডা. ')
    .replace(/\s{2,}/g, ' ');
}

function DoctorCardAvatar({ imageUrl, name }) {
  const [failed, setFailed] = useState(false);
  const hasPhoto = Boolean(imageUrl && String(imageUrl).trim() && !failed);

  return (
    <div className="af-doc-avatar">
      {hasPhoto ? (
        <img
          src={imageUrl}
          alt={name || 'ডাক্তার'}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="af-doc-avatar-fallback" aria-hidden="true">
          <Stethoscope size={24} color="#0D7C73" />
        </span>
      )}
    </div>
  );
}

export default function SmartSymptomSearch({
  departments = [],
  panels = [],
  activeDayName = '',
  offDoctorIds = null,
  embedded = false,
}) {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [query, setQuery] = useState('');
  const [typedPlaceholder, setTypedPlaceholder] = useState(
    'লক্ষণ বা ডাক্তারের নাম লিখুন (যেমন: জ্বর, গাইনী, মেডিসিন)...'
  );

  // ✅ Dynamic typing placeholder hint (pauses when user types or prefers-reduced-motion)
  useEffect(() => {
    if (query) return undefined;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined;
    }

    const phrases = [
      'লক্ষণ বা ডাক্তারের নাম লিখুন (যেমন: জ্বর, গাইনী)...',
      'গাইনী ও প্রসূতি বিশেষজ্ঞ খুঁজুন...',
      'জ্বর, সর্দি, কাশি বা গ্যাস্ট্রিক...',
      'ডাঃ সুলতানা রওশন বা মেডিসিন ডাক্তার...',
      'আল্ট্রাসনোগ্রাফি, ECG বা ডায়াগনস্টিক...',
    ];

    let pIdx = 0;
    let cIdx = phrases[0].length;
    let deleting = true;
    let timer = null;

    const step = () => {
      const current = phrases[pIdx];
      if (!deleting) {
        cIdx += 1;
        setTypedPlaceholder(current.slice(0, cIdx));
        if (cIdx >= current.length) {
          deleting = true;
          timer = window.setTimeout(step, 1800);
          return;
        }
        timer = window.setTimeout(step, 55);
      } else {
        cIdx -= 1;
        setTypedPlaceholder(current.slice(0, Math.max(0, cIdx)) || 'খুঁজুন...');
        if (cIdx <= 0) {
          deleting = false;
          pIdx = (pIdx + 1) % phrases.length;
          timer = window.setTimeout(step, 260);
          return;
        }
        timer = window.setTimeout(step, 24);
      }
    };

    timer = window.setTimeout(step, 2200);
    return () => window.clearTimeout(timer);
  }, [query]);

  const todayWeekday = useMemo(() => getTodayBanglaDay(), []);

  const result = useMemo(
    () =>
      searchDoctorsBySymptomOrQuery({
        query,
        departments,
        panels,
        todayWeekday,
        offDoctorIds,
      }),
    [query, departments, panels, todayWeekday, offDoctorIds]
  );

  const displayedDoctors = result.doctors;
  const hasQuery = query.trim().length > 0;

  const handleClear = () => {
    setQuery('');
    inputRef.current?.focus();
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) {
      inputRef.current?.focus();
      return;
    }
    trackEvent('symptom_search_submit', { query: query.trim() });
  };

  const handleBookClick = (e, doc) => {
    if (!doc?.id) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
    e.preventDefault();

    trackEvent('booking_button_click', {
      doctor_id: doc.id,
      doctor_name: doc.name,
      department: doc.deptName || 'unknown',
      source: 'symptom_search',
    });

    trackMetaEvent('InitiateCheckout', {
      content_ids: [doc.id],
      content_name: doc.name,
      content_category: 'Doctor',
      content_type: 'product',
      currency: 'BDT',
      value: 0,
    });

    const bookingUrl = buildBookingUrl(doc.id, doc.nameEn || doc.name || '', 'direct');
    try {
      const parsed = new URL(bookingUrl);
      navigate(`${parsed.pathname}${parsed.search}`);
    } catch {
      navigate(`/booking/${doc.id}`);
    }
  };

  return (
    <section
      className={`no-print af-symptom-search-wrap ${embedded ? 'af-symptom-search-wrap--embedded' : ''}`}
      data-html2canvas-ignore="true"
      aria-label="লক্ষণ ও ডাক্তার খুঁজুন"
    >
      {embedded && (
        <style>{`
          .af-symptom-search-wrap--embedded {
            margin: 0 auto !important;
            padding: 0 !important;
            max-width: 920px !important;
            width: 100%;
          }
          .af-symptom-search-wrap--embedded .af-symptom-card {
            background: transparent !important;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            backdrop-filter: none !important;
          }
          .af-symptom-search-wrap--embedded .af-symptom-input-box {
            max-width: 660px !important;
            margin: 0 auto !important;
            background: #FFFFFF !important;
            border: 1.5px solid rgba(94, 234, 212, 0.42) !important;
            border-radius: 18px !important;
            padding: 6px 6px 6px 16px !important;
            box-shadow: 0 0 0 4px rgba(13, 148, 136, 0.14), 0 22px 48px -16px rgba(0, 0, 0, 0.62) !important;
          }
          .af-symptom-search-wrap--embedded .af-symptom-input-box:focus-within {
            border-color: #5EEAD4 !important;
            box-shadow: 0 0 0 5px rgba(94, 234, 212, 0.24), 0 26px 54px -16px rgba(0, 0, 0, 0.72) !important;
          }
          .af-symptom-search-wrap--embedded .af-symptom-results {
            margin-top: 16px !important;
            background: rgba(255, 255, 255, 0.98) !important;
            border-radius: 20px !important;
            padding: 18px !important;
            box-shadow: 0 24px 56px -16px rgba(0, 0, 0, 0.48) !important;
            text-align: left !important;
            color: #0F172A !important;
            width: 100%;
            box-sizing: border-box;
          }
          .af-symptom-search-wrap--embedded .af-symptom-grid {
            display: grid !important;
            grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
            gap: 14px !important;
          }
          .af-symptom-search-wrap--embedded .af-symptom-doc-card {
            min-width: 0 !important;
            overflow: hidden !important;
          }
          .af-symptom-search-wrap--embedded .af-symptom-dept-pill {
            white-space: nowrap !important;
            font-size: 11.5px !important;
            padding: 3px 9px !important;
          }
          .af-symptom-search-wrap--embedded .af-symptom-doc-actions {
            display: flex !important;
            align-items: center !important;
            gap: 8px !important;
            width: 100% !important;
          }
          .af-symptom-search-wrap--embedded .af-symptom-book-btn {
            flex: 1 1 auto !important;
            min-width: 0 !important;
            padding: 9px 10px !important;
            font-size: 13px !important;
            white-space: nowrap !important;
          }
          .af-symptom-search-wrap--embedded .af-symptom-profile-btn {
            flex: 0 0 auto !important;
            padding: 9px 11px !important;
            font-size: 13px !important;
            white-space: nowrap !important;
          }
          @media (max-width: 900px) {
            .af-symptom-search-wrap--embedded .af-symptom-grid {
              grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            }
          }
          @media (max-width: 600px) {
            .af-symptom-search-wrap--embedded .af-symptom-results {
              padding: 12px !important;
              border-radius: 16px !important;
            }
            .af-symptom-search-wrap--embedded .af-symptom-grid {
              grid-template-columns: 1fr !important;
              gap: 12px !important;
            }
          }
        `}</style>
      )}
      <div className="af-symptom-card">
        {/* Clean Minimal Search Bar Only — Search Button Inside Input */}
        <form onSubmit={handleSearchSubmit} className="af-symptom-input-box" role="search">
          <Search size={18} className="af-symptom-search-icon" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={typedPlaceholder}
            aria-label="রোগের লক্ষণ বা ডাক্তারের নাম লিখুন"
            className="af-symptom-input"
          />
          {hasQuery && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="সার্চ মুছুন"
              className="af-symptom-clear-btn"
            >
              <X size={15} />
            </button>
          )}
          <button type="submit" className="af-symptom-submit-btn">
            <Search size={15} aria-hidden="true" />
            <span>খুঁজুন</span>
          </button>
        </form>

        {/* Instant Search Results Drawer */}
        {hasQuery && (
          <div className="af-symptom-results">
            {displayedDoctors.length === 0 ? (
              <div className="af-symptom-empty">
                <div className="af-symptom-empty-title">
                  “{query.trim()}” এর জন্য সরাসরি কোনো ডাক্তার পাওয়া যায়নি
                </div>
                <p className="af-symptom-empty-sub">
                  সঠিক বিশেষজ্ঞ জানতে আমাদের হটলাইনে কল করুন অথবা সকল ডাক্তারের তালিকা দেখুন।
                </p>
                <div className="af-symptom-empty-actions">
                  <a href="tel:01886776512" className="af-symptom-call-btn">
                    <Phone size={15} /> ০১৮৮৬-৭৭৬৫১২ (কল করুন)
                  </a>
                  <Link to="/all-doctors" className="af-symptom-all-btn">
                    সকল ডাক্তার দেখুন <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            ) : (
              <>
                {/* Recommended Department Banner */}
                <div className="af-symptom-meta-bar">
                  <div className="af-symptom-meta-left">
                    <Stethoscope size={15} color="#0D7C73" aria-hidden="true" />
                    <span>
                      {result.matchedDepts.length > 0 ? (
                        <>
                          প্রস্তাবিত বিভাগ:{' '}
                          <strong>
                            {result.matchedDepts
                              .slice(0, 2)
                              .map((d) => d.name)
                              .join(', ')}
                          </strong>
                        </>
                      ) : (
                        <>সার্চ ফলাফল</>
                      )}
                    </span>
                  </div>
                  <div className="af-symptom-meta-right">
                    <span>{toBengaliDigits(displayedDoctors.length)} জন বিশেষজ্ঞ</span>
                    <button
                      type="button"
                      onClick={handleClear}
                      className="af-symptom-close-results"
                    >
                      বন্ধ করুন
                    </button>
                  </div>
                </div>

                {/* Equal-Height 3-Column Modern SaaS Doctor Cards Grid */}
                <div className="af-symptom-grid">
                  {displayedDoctors.map((doc) => {
                    const dayForTime = doc.sitsToday
                      ? todayWeekday
                      : activeDayName || doc.days?.[0] || '';
                    const timeText =
                      formatDayTimeTextBn(doc.timeSlots, dayForTime) ||
                      formatAllTimeSlotsBn(doc.timeSlots);
                    const bookingHref =
                      buildBookingUrl(doc.id, doc.nameEn || doc.name || '', 'direct') ||
                      `/booking/${doc.id}`;
                    const displayName = standardizeDoctorNameBn(doc.name);

                    return (
                      <article key={doc.id} className="af-symptom-doc-card">
                        {/* Top Soft Ice-Blue Gradient Strip + Top-Right Status Pill */}
                        <div className="af-doc-strip">
                          {doc.sitsToday && !doc.isOffToday ? (
                            <span className="af-symptom-today-pill">
                              <span className="af-status-dot" aria-hidden="true" />
                              আজ চেম্বার আছে
                            </span>
                          ) : doc.isOffToday ? (
                            <span className="af-symptom-off-pill">আজ চেম্বার বন্ধ</span>
                          ) : doc.daysCompactBn ? (
                            <span className="af-symptom-days-pill">
                              <CalendarDays size={11} /> {doc.daysCompactBn}
                            </span>
                          ) : null}
                        </div>

                        {/* Card Body: Overlapping Circular Photo + Dept Pill + Typography */}
                        <div className="af-doc-body">
                          <div className="af-doc-avatar-row">
                            <DoctorCardAvatar imageUrl={doc.imageUrl} name={displayName} />
                            {doc.deptName && (
                              <span className="af-symptom-dept-pill">{doc.deptName}</span>
                            )}
                          </div>

                          <h4 className="af-symptom-doc-name">{displayName}</h4>

                          {doc.quals && (
                            <div className="af-symptom-doc-quals">{doc.quals}</div>
                          )}

                          {(doc.specialty || doc.spec) && (
                            <div className="af-symptom-doc-spec">
                              {doc.specialty || doc.spec}
                            </div>
                          )}
                        </div>

                        {/* Unified Soft-Tinted Footer Strip (Time + Aligned Buttons) */}
                        <div className="af-doc-footer">
                          {timeText && (
                            <div className="af-symptom-doc-time">
                              <Clock size={14} color="#0D7C73" style={{ flexShrink: 0 }} />
                              <span>সময়: {timeText}</span>
                            </div>
                          )}

                          <div className="af-symptom-doc-actions">
                            <a
                              href={bookingHref}
                              onClick={(e) => handleBookClick(e, doc)}
                              className="af-symptom-book-btn"
                            >
                              <CalendarPlus size={15} /> সিরিয়াল নিন
                            </a>
                            <Link
                              to={`/dr/${doc.id}`}
                              className="af-symptom-profile-btn"
                            >
                              <UserRound size={14} /> প্রোফাইল
                            </Link>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      <style>{`
        .af-symptom-search-wrap {
          max-width: 100%;
          margin: 0 auto 18px;
          padding: 0;
          font-family: "Tiro Bangla", 'Hind Siliguri', 'Noto Sans Bengali', 'Inter', system-ui, sans-serif;
        }
        .af-symptom-card {
          background: transparent;
          border: none;
          padding: 0;
          box-shadow: none;
        }
        .af-symptom-input-box {
          position: relative;
          display: flex;
          align-items: center;
          gap: 6px;
          background: #FFFFFF;
          border: 1.5px solid #CBD5E1;
          border-radius: 9999px;
          padding: 5px 5px 5px 16px;
          box-shadow: 0 6px 20px rgba(15, 23, 42, 0.05);
          transition: border-color 0.18s ease, box-shadow 0.18s ease;
        }
        .af-symptom-input-box:focus-within {
          border-color: #0D7C73;
          box-shadow: 0 0 0 3px rgba(13, 124, 115, 0.14), 0 8px 24px rgba(15, 23, 42, 0.07);
        }
        .af-symptom-search-icon {
          color: #0D7C73;
          pointer-events: none;
          flex-shrink: 0;
        }
        .af-symptom-input {
          flex: 1;
          min-width: 0;
          width: 100%;
          border: none;
          background: transparent;
          outline: none;
          padding: 9px 6px;
          font-size: 15px;
          font-weight: 600;
          color: #0F172A;
          font-family: inherit;
        }
        .af-symptom-input::-webkit-search-cancel-button {
          -webkit-appearance: none;
          appearance: none;
        }
        .af-symptom-input::placeholder {
          color: #64748b;
          font-weight: 500;
        }
        .af-symptom-clear-btn {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          border: none;
          background: #F1F5F9;
          color: #475569;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          flex-shrink: 0;
          transition: background 0.15s ease, color 0.15s ease;
        }
        .af-symptom-clear-btn:hover {
          background: #E2E8F0;
          color: #0F172A;
        }
        .af-symptom-submit-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 9px 18px;
          border-radius: 9999px;
          border: none;
          background: #0D7C73;
          color: #FFFFFF;
          font-size: 14px;
          font-weight: 700;
          font-family: "Tiro Bangla", 'Hind Siliguri', 'Noto Sans Bengali', sans-serif;
          cursor: pointer;
          flex-shrink: 0;
          white-space: nowrap;
          box-shadow: 0 4px 12px -3px rgba(13, 124, 115, 0.45);
          transition: background 0.16s ease, transform 0.16s ease;
        }
        .af-symptom-submit-btn:hover {
          background: #0A635C;
          transform: translateY(-1px);
        }
        .af-symptom-results {
          margin-top: 14px;
          padding: 16px;
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          border-radius: 16px;
          box-shadow: 0 8px 24px rgba(15, 23, 42, 0.05);
        }
        .af-symptom-meta-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
          margin-bottom: 14px;
          font-size: 13.5px;
          color: #1B365D;
        }
        .af-symptom-meta-left {
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .af-symptom-meta-right {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          font-size: 12.5px;
          color: #475569;
          font-weight: 600;
        }
        .af-symptom-close-results {
          padding: 4px 10px;
          border-radius: 7px;
          border: 1px solid #CBD5E1;
          background: #FFFFFF;
          color: #334155;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
        }
        .af-symptom-close-results:hover {
          background: #F1F5F9;
        }

        /* 1. Equal-Height Grid (3-Col Desktop, 2-Col Tablet, 1-Col Mobile) */
        .af-symptom-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 18px;
          align-items: stretch;
        }
        .af-symptom-doc-card {
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          border-radius: 16px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          height: 100%;
          box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04);
          transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
        }
        .af-symptom-doc-card:hover {
          transform: translateY(-3px);
          border-color: #0D7C73;
          box-shadow: 0 14px 30px -10px rgba(15, 23, 42, 0.14);
        }

        /* 2. Top Header Strip & Overlapping Portrait Avatar */
        .af-doc-strip {
          height: 56px;
          background: linear-gradient(135deg, #E6F4F7 0%, #D4EEF2 100%);
          padding: 12px 14px;
          display: flex;
          align-items: flex-start;
          justify-content: flex-end;
          flex-shrink: 0;
        }
        .af-symptom-today-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 11.5px;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: 9999px;
          background: rgba(236, 253, 245, 0.82);
          backdrop-filter: blur(12px) saturate(165%);
          -webkit-backdrop-filter: blur(12px) saturate(165%);
          border: 1px solid rgba(167, 243, 208, 0.92);
          color: #047857;
          line-height: 1.2;
          box-shadow: 0 2px 8px rgba(4, 120, 87, 0.10), inset 0 1px 0 rgba(255, 255, 255, 0.85);
        }
        .af-status-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #10B981;
          flex-shrink: 0;
        }
        .af-symptom-off-pill {
          font-size: 11.5px;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: 9999px;
          background: rgba(254, 242, 242, 0.84);
          backdrop-filter: blur(12px) saturate(165%);
          -webkit-backdrop-filter: blur(12px) saturate(165%);
          border: 1px solid rgba(254, 202, 202, 0.92);
          color: #B91C1C;
          line-height: 1.2;
          box-shadow: 0 2px 8px rgba(185, 28, 28, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.85);
        }
        .af-symptom-days-pill {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 11.5px;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: 9999px;
          background: rgba(255, 255, 255, 0.80);
          backdrop-filter: blur(12px) saturate(165%);
          -webkit-backdrop-filter: blur(12px) saturate(165%);
          border: 1px solid rgba(255, 255, 255, 0.92);
          color: #1B365D;
          line-height: 1.2;
          box-shadow: 0 2px 8px rgba(15, 23, 42, 0.08), inset 0 1px 0 #ffffff;
        }

        .af-doc-body {
          padding: 0 18px 16px;
          display: flex;
          flex-direction: column;
          flex: 1;
        }
        .af-doc-avatar-row {
          display: flex;
          align-items: flex-end;
          gap: 10px;
          margin-top: -34px;
          margin-bottom: 12px;
        }
        .af-doc-avatar {
          width: 64px;
          height: 64px;
          border-radius: 50%;
          border: 3px solid #FFFFFF;
          background: #E6F4F7;
          overflow: hidden;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 6px 16px rgba(15, 23, 42, 0.12);
        }
        .af-doc-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .af-doc-avatar-fallback {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          height: 100%;
          background: linear-gradient(135deg, #E6F4F7 0%, #D4EEF2 100%);
        }
        .af-symptom-dept-pill {
          display: inline-flex;
          align-items: center;
          font-size: 12px;
          font-weight: 700;
          padding: 4px 11px;
          border-radius: 9999px;
          background: #E0F2FE;
          color: #0369A1;
          margin-bottom: 4px;
          line-height: 1.25;
        }

        /* 3. Card Body Typography Hierarchy */
        .af-symptom-doc-name {
          margin: 0 0 6px;
          font-family: "Tiro Bangla", 'Hind Siliguri', 'Noto Sans Bengali', sans-serif;
          font-size: 18.5px;
          font-weight: 700;
          color: #1B365D;
          line-height: 1.3;
        }
        .af-symptom-doc-quals {
          font-size: 13.5px;
          color: #475569;
          line-height: 1.5;
          margin-bottom: 8px;
        }
        .af-symptom-doc-spec {
          font-size: 14px;
          font-weight: 600;
          color: #0D7C73;
          line-height: 1.45;
        }

        /* 4. Unified Soft-Tinted Card Footer Strip */
        .af-doc-footer {
          margin-top: auto;
          background: #F8FAFC;
          border-top: 1px solid #E2E8F0;
          padding: 14px 18px;
          display: flex;
          flex-direction: column;
          gap: 11px;
        }
        .af-symptom-doc-time {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          font-weight: 600;
          color: #334155;
          line-height: 1.35;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .af-symptom-doc-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .af-symptom-book-btn {
          flex: 1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          padding: 10px 14px;
          border-radius: 10px;
          background: #1B365D;
          color: #FFFFFF;
          font-family: "Tiro Bangla", 'Hind Siliguri', 'Noto Sans Bengali', sans-serif;
          font-size: 14px;
          font-weight: 700;
          text-decoration: none;
          transition: background 0.16s ease, transform 0.16s ease;
          white-space: nowrap;
        }
        .af-symptom-book-btn:hover {
          background: #122645;
          transform: translateY(-1px);
        }
        .af-symptom-profile-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 10px 14px;
          border-radius: 10px;
          background: #FFFFFF;
          border: 1px solid #CBD5E1;
          color: #1E293B;
          font-family: "Tiro Bangla", 'Hind Siliguri', 'Noto Sans Bengali', sans-serif;
          font-size: 13.5px;
          font-weight: 700;
          text-decoration: none;
          transition: background 0.16s ease, border-color 0.16s ease;
          white-space: nowrap;
        }
        .af-symptom-profile-btn:hover {
          background: #F1F5F9;
          border-color: #94A3B8;
        }
        @media (max-width: 960px) {
          .af-symptom-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 14px;
          }
        }
        .af-symptom-empty {
          text-align: center;
          padding: 18px 12px;
          background: #f5fafa;
          border-radius: 10px;
          border: 1px dashed #cbd5e1;
        }
        .af-symptom-empty-title {
          font-size: 14.5px;
          font-weight: 700;
          color: #12366a;
        }
        .af-symptom-empty-sub {
          font-size: 12.5px;
          color: #4a5d73;
          margin: 4px 0 12px;
        }
        .af-symptom-empty-actions {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .af-symptom-call-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 14px;
          border-radius: 9px;
          background: #16a6a6;
          color: #ffffff;
          font-size: 13px;
          font-weight: 700;
          text-decoration: none;
        }
        .af-symptom-all-btn {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 8px 14px;
          border-radius: 9px;
          background: #ffffff;
          border: 1px solid #12366a;
          color: #12366a;
          font-size: 13px;
          font-weight: 700;
          text-decoration: none;
        }
        @media (max-width: 640px) {
          .af-symptom-search-wrap {
            padding: 0;
            margin-bottom: 12px;
          }
          .af-symptom-input-box {
            padding: 4px 4px 4px 12px;
          }
          .af-symptom-input {
            font-size: 14.5px;
            padding: 8px 4px;
          }
          .af-symptom-submit-btn {
            padding: 8px 14px;
            font-size: 13.5px;
          }
          .af-symptom-results {
            padding: 12px;
          }
          .af-symptom-grid {
            grid-template-columns: 1fr;
          }
          .af-symptom-dept-pill {
            font-size: 13px;
            padding: 5px 12px;
          }
          .af-symptom-doc-name {
            font-size: 20.5px;
          }
          .af-symptom-doc-quals {
            font-size: 14.5px;
            line-height: 1.55;
          }
          .af-symptom-doc-spec {
            font-size: 15px;
          }
          .af-symptom-doc-time {
            font-size: 14px;
          }
        }
      `}</style>
    </section>
  );
}
