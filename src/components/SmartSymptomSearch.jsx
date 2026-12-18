// src/components/SmartSymptomSearch.jsx
// ==================================================
// 🔍 Smart Symptom & Doctor Search Bar (Homepage)
// ==================================================
// - Zero API cost: instant search across live Firestore departments & panels
// - Understands Bengali, Banglish, and English symptoms + doctor names
// - Shows recommended department, today's availability, visiting hours & direct SPA booking
// - Strictly hidden from print / PDF / PNG exports (.no-print + data-html2canvas-ignore)
// ==================================================

import { useState, useMemo } from 'react';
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
  Sparkles,
  UserRound,
} from 'lucide-react';
import {
  QUICK_SYMPTOM_CHIPS,
  searchDoctorsBySymptomOrQuery,
} from '../utils/symptomSearch';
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

export default function SmartSymptomSearch({
  departments = [],
  panels = [],
  activeDayName = '',
  offDoctorIds = null,
}) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeChipId, setActiveChipId] = useState(null);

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

  const hasQuery = query.trim().length > 0;

  const handleChipClick = (chip) => {
    if (activeChipId === chip.id && query.trim() === chip.query) {
      setQuery('');
      setActiveChipId(null);
      return;
    }
    setActiveChipId(chip.id);
    setQuery(chip.query);
    trackEvent('symptom_chip_click', { symptom: chip.label });
  };

  const handleClear = () => {
    setQuery('');
    setActiveChipId(null);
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
      className="no-print af-symptom-search-wrap"
      data-html2canvas-ignore="true"
      aria-label="লক্ষণ ও ডাক্তার খুঁজুন"
    >
      <div className="af-symptom-card">
        {/* Top Row: Compact Title + Search Input */}
        <div className="af-symptom-header">
          <div className="af-symptom-title-row">
            <span className="af-symptom-badge">
              <Sparkles size={13} aria-hidden="true" /> স্মার্ট ডাক্তার খোঁজা
            </span>
            <span className="af-symptom-sub">
              সমস্যা বা ডাক্তারের নাম লিখুন — সাথে সাথে সঠিক বিশেষজ্ঞ পাবেন
            </span>
          </div>

          <div className="af-symptom-input-box">
            <Search size={18} className="af-symptom-search-icon" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveChipId(null);
              }}
              placeholder="লক্ষণ লিখুন (যেমন: জ্বর, দাঁতে ব্যথা, গাইনী, কোমর ব্যথা) বা ডাক্তারের নাম..."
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
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Popular 1-Tap Quick Symptom Chips */}
        <div className="af-symptom-chips-row" role="list" aria-label="জনপ্রিয় লক্ষণসমূহ">
          {QUICK_SYMPTOM_CHIPS.map((chip) => {
            const isActive = activeChipId === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => handleChipClick(chip)}
                className={`af-symptom-chip ${isActive ? 'active' : ''}`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        {/* Instant Search Results Drawer */}
        {hasQuery && (
          <div className="af-symptom-results">
            {result.doctors.length === 0 ? (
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
                    <Stethoscope size={15} color="#16A6A6" aria-hidden="true" />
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
                    <span>{toBengaliDigits(result.doctors.length)} জন বিশেষজ্ঞ</span>
                    <button
                      type="button"
                      onClick={handleClear}
                      className="af-symptom-close-results"
                    >
                      বন্ধ করুন
                    </button>
                  </div>
                </div>

                {/* Doctor Match Grid */}
                <div className="af-symptom-grid">
                  {result.doctors.map((doc) => {
                    const dayForTime = doc.sitsToday
                      ? todayWeekday
                      : activeDayName || doc.days?.[0] || '';
                    const timeText =
                      formatDayTimeTextBn(doc.timeSlots, dayForTime) ||
                      formatAllTimeSlotsBn(doc.timeSlots);
                    const bookingHref =
                      buildBookingUrl(doc.id, doc.nameEn || doc.name || '', 'direct') ||
                      `/booking/${doc.id}`;

                    return (
                      <article
                        key={doc.id}
                        className="af-symptom-doc-card"
                        style={{ borderLeftColor: doc.deptColor || '#12366A' }}
                      >
                        <div className="af-symptom-doc-top">
                          <span
                            className="af-symptom-dept-pill"
                            style={{
                              backgroundColor: `${doc.deptColor || '#12366A'}14`,
                              color: doc.deptColor || '#12366A',
                            }}
                          >
                            {doc.deptName}
                          </span>

                          {doc.sitsToday && !doc.isOffToday ? (
                            <span className="af-symptom-today-pill">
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

                        <h4 className="af-symptom-doc-name">{doc.name}</h4>
                        {doc.quals && (
                          <div className="af-symptom-doc-quals">{doc.quals}</div>
                        )}
                        {(doc.specialty || doc.spec) && (
                          <div className="af-symptom-doc-spec">
                            {doc.specialty || doc.spec}
                          </div>
                        )}

                        {timeText && (
                          <div className="af-symptom-doc-time">
                            <Clock size={12} color="#16A6A6" />
                            <span>সময়: {timeText}</span>
                          </div>
                        )}

                        <div className="af-symptom-doc-actions">
                          <a
                            href={bookingHref}
                            onClick={(e) => handleBookClick(e, doc)}
                            className="af-symptom-book-btn"
                          >
                            <CalendarPlus size={14} /> সিরিয়াল নিন
                          </a>
                          <Link
                            to={`/dr/${doc.id}`}
                            className="af-symptom-profile-btn"
                          >
                            <UserRound size={13} /> প্রোফাইল
                          </Link>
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
          max-width: 1180px;
          margin: 0 auto 14px;
          padding: 0 14px;
          font-family: 'Hind Siliguri', 'Noto Sans Bengali', system-ui, sans-serif;
        }
        .af-symptom-card {
          background: #ffffff;
          border: 1px solid #d6e6ee;
          border-radius: 16px;
          padding: 13px 16px;
          box-shadow: 0 6px 20px rgba(18, 54, 106, 0.06);
        }
        .af-symptom-header {
          display: flex;
          flex-direction: column;
          gap: 9px;
        }
        .af-symptom-title-row {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }
        .af-symptom-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 3px 10px;
          border-radius: 999px;
          background: #e6f2f6;
          color: #12366a;
          font-size: 12px;
          font-weight: 700;
        }
        .af-symptom-sub {
          font-size: 12.5px;
          color: #4a5d73;
          font-weight: 500;
        }
        .af-symptom-input-box {
          position: relative;
          display: flex;
          align-items: center;
          background: #f5fafa;
          border: 1.5px solid #c5dde8;
          border-radius: 12px;
          transition: border-color 0.18s ease, box-shadow 0.18s ease;
        }
        .af-symptom-input-box:focus-within {
          border-color: #16a6a6;
          background: #ffffff;
          box-shadow: 0 0 0 3px rgba(22, 166, 166, 0.14);
        }
        .af-symptom-search-icon {
          position: absolute;
          left: 13px;
          color: #12366a;
          pointer-events: none;
        }
        .af-symptom-input {
          width: 100%;
          border: none;
          background: transparent;
          outline: none;
          padding: 11px 40px 11px 40px;
          font-size: 14.5px;
          font-weight: 600;
          color: #12366a;
          font-family: inherit;
        }
        .af-symptom-input::placeholder {
          color: #64748b;
          font-weight: 500;
        }
        .af-symptom-clear-btn {
          position: absolute;
          right: 10px;
          width: 28px;
          height: 28px;
          border-radius: 50%;
          border: none;
          background: #e2e8f0;
          color: #1e293b;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }
        .af-symptom-chips-row {
          display: flex;
          align-items: center;
          gap: 7px;
          margin-top: 10px;
          overflow-x: auto;
          padding-bottom: 2px;
          scrollbar-width: none;
          -webkit-overflow-scrolling: touch;
        }
        .af-symptom-chips-row::-webkit-scrollbar {
          display: none;
        }
        .af-symptom-chip {
          flex-shrink: 0;
          padding: 5.5px 12px;
          border-radius: 999px;
          border: 1px solid #d6e6ee;
          background: #f5fafa;
          color: #12366a;
          font-size: 12.5px;
          font-weight: 600;
          cursor: pointer;
          font-family: inherit;
          white-space: nowrap;
          transition: all 0.15s ease;
        }
        .af-symptom-chip:hover {
          border-color: #16a6a6;
          background: #e6f2f6;
        }
        .af-symptom-chip.active {
          background: #12366a;
          border-color: #12366a;
          color: #ffffff;
        }
        .af-symptom-results {
          margin-top: 12px;
          padding-top: 12px;
          border-top: 1.5px solid #e6f2f6;
        }
        .af-symptom-meta-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
          margin-bottom: 10px;
          font-size: 13px;
          color: #12366a;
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
          color: #4a5d73;
          font-weight: 600;
        }
        .af-symptom-close-results {
          padding: 3px 9px;
          border-radius: 6px;
          border: 1px solid #cbd5e1;
          background: #f8fafc;
          color: #334155;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
        }
        .af-symptom-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
          gap: 10px;
        }
        .af-symptom-doc-card {
          background: #f5fafa;
          border: 1px solid #d6e6ee;
          border-left: 4px solid #12366a;
          border-radius: 10px;
          padding: 11px 12px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .af-symptom-doc-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
          flex-wrap: wrap;
          margin-bottom: 2px;
        }
        .af-symptom-dept-pill {
          font-size: 11.5px;
          font-weight: 700;
          padding: 2px 8px;
          border-radius: 999px;
        }
        .af-symptom-today-pill {
          font-size: 11px;
          font-weight: 700;
          padding: 2px 8px;
          border-radius: 999px;
          background: #dcfce7;
          color: #166534;
        }
        .af-symptom-off-pill {
          font-size: 11px;
          font-weight: 700;
          padding: 2px 8px;
          border-radius: 999px;
          background: #fee2e2;
          color: #991b1b;
        }
        .af-symptom-days-pill {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 11px;
          font-weight: 600;
          padding: 2px 7px;
          border-radius: 999px;
          background: #e6f2f6;
          color: #12366a;
        }
        .af-symptom-doc-name {
          margin: 0;
          font-size: 15.5px;
          font-weight: 700;
          color: #12366a;
          line-height: 1.25;
        }
        .af-symptom-doc-quals {
          font-size: 12px;
          color: #334155;
          line-height: 1.38;
        }
        .af-symptom-doc-spec {
          font-size: 12.5px;
          font-weight: 700;
          color: #0e8585;
          line-height: 1.3;
        }
        .af-symptom-doc-time {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 12px;
          font-weight: 700;
          color: #12366a;
          background: #ffffff;
          border: 1px solid #d6e6ee;
          border-radius: 6px;
          padding: 3px 8px;
          margin-top: 3px;
          align-self: flex-start;
        }
        .af-symptom-doc-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 8px;
          padding-top: 8px;
          border-top: 1px solid #e2eef4;
        }
        .af-symptom-book-btn {
          flex: 1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          padding: 7px 10px;
          border-radius: 8px;
          background: #12366a;
          color: #ffffff;
          font-size: 12.5px;
          font-weight: 700;
          text-decoration: none;
        }
        .af-symptom-book-btn:hover {
          background: #0d2850;
        }
        .af-symptom-profile-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
          padding: 7px 10px;
          border-radius: 8px;
          background: #ffffff;
          border: 1px solid #cbd5e1;
          color: #12366a;
          font-size: 12px;
          font-weight: 700;
          text-decoration: none;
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
            padding: 0 10px;
            margin-bottom: 10px;
          }
          .af-symptom-card {
            padding: 11px 12px;
            border-radius: 14px;
          }
          .af-symptom-sub {
            display: none;
          }
          .af-symptom-input {
            font-size: 13.5px;
            padding: 10px 36px 10px 36px;
          }
          .af-symptom-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </section>
  );
}
