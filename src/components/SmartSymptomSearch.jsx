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
  buildDoctorDaysMap,
  formatDoctorDaysCompactBn,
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
  visibleDepartments = [],
  panels = [],
  activeDayName = '',
  offDoctorIds = null,
}) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeChipId, setActiveChipId] = useState(null);
  const [selectedDeptId, setSelectedDeptId] = useState(null);

  const todayWeekday = useMemo(() => getTodayBanglaDay(), []);
  const doctorDaysMap = useMemo(() => buildDoctorDaysMap(panels), [panels]);

  // Active day's department chips with live doctor counts (falls back to all departments)
  const deptChips = useMemo(() => {
    const source =
      Array.isArray(visibleDepartments) && visibleDepartments.length > 0
        ? visibleDepartments
        : departments;
    return (source || [])
      .filter((d) => Array.isArray(d?.doctors) && d.doctors.length > 0)
      .map((d) => ({
        id: d.id,
        name: d.name,
        color: d.color || '#0D7C73',
        count: d.doctors.length,
        doctors: d.doctors,
      }));
  }, [visibleDepartments, departments]);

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

  // Selected department chip doctors (formatted identically to search results)
  const selectedDeptObj = useMemo(
    () => (selectedDeptId ? deptChips.find((d) => d.id === selectedDeptId) || null : null),
    [selectedDeptId, deptChips]
  );

  const displayedDoctors = useMemo(() => {
    if (query.trim().length > 0) return result.doctors;
    if (!selectedDeptObj) return [];
    return selectedDeptObj.doctors.map((doc) => {
      const days = doctorDaysMap.get(doc.id) || [];
      const sitsToday = Boolean(
        (todayWeekday && days.includes(todayWeekday)) ||
          (activeDayName && todayWeekday && activeDayName.includes(todayWeekday))
      );
      return {
        ...doc,
        deptName: selectedDeptObj.name,
        deptColor: selectedDeptObj.color,
        days,
        daysCompactBn: formatDoctorDaysCompactBn(days),
        sitsToday,
        isOffToday: sitsToday && offDoctorIds ? offDoctorIds.has(doc.id) : false,
      };
    });
  }, [query, result.doctors, selectedDeptObj, doctorDaysMap, activeDayName, todayWeekday, offDoctorIds]);

  const hasQuery = query.trim().length > 0;
  const showResults = hasQuery || Boolean(selectedDeptObj);

  const handleChipClick = (chip) => {
    setSelectedDeptId(null);
    if (activeChipId === chip.id && query.trim() === chip.query) {
      setQuery('');
      setActiveChipId(null);
      return;
    }
    setActiveChipId(chip.id);
    setQuery(chip.query);
    trackEvent('symptom_chip_click', { symptom: chip.label });
  };

  const handleDeptChipClick = (deptId) => {
    setQuery('');
    setActiveChipId(null);
    setSelectedDeptId((prev) => (prev === deptId ? null : deptId));
  };

  const handleClear = () => {
    setQuery('');
    setActiveChipId(null);
    setSelectedDeptId(null);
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
                setSelectedDeptId(null);
              }}
              placeholder="লক্ষণ লিখুন (যেমন: জ্বর, দাঁতে ব্যথা, গাইনী, কোমর ব্যথা) বা ডাক্তারের নাম..."
              aria-label="রোগের লক্ষণ বা ডাক্তারের নাম লিখুন"
              className="af-symptom-input"
            />
            {showResults && (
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

        {/* Department Filter Chips with Dynamic Doctor Count Badges */}
        {deptChips.length > 0 && (
          <div className="af-dept-filter-row" role="list" aria-label="বিভাগ অনুযায়ী ফিল্টার">
            <button
              type="button"
              onClick={handleClear}
              className={`af-dept-chip ${!showResults ? 'active' : ''}`}
            >
              <span>সব বিভাগ</span>
              <span className="af-dept-chip-count">
                {toBengaliDigits(deptChips.reduce((sum, d) => sum + d.count, 0))}
              </span>
            </button>
            {deptChips.map((dept) => {
              const isActive = selectedDeptId === dept.id && !hasQuery;
              return (
                <button
                  key={dept.id}
                  type="button"
                  onClick={() => handleDeptChipClick(dept.id)}
                  className={`af-dept-chip ${isActive ? 'active' : ''}`}
                >
                  <span>{dept.name}</span>
                  <span className="af-dept-chip-count">{toBengaliDigits(dept.count)}</span>
                </button>
              );
            })}
          </div>
        )}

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

        {/* Instant Search / Department Filter Results Drawer */}
        {showResults && (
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
                      {selectedDeptObj && !hasQuery ? (
                        <>
                          নির্বাচিত বিভাগ: <strong>{selectedDeptObj.name}</strong>
                        </>
                      ) : result.matchedDepts.length > 0 ? (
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
          font-family: 'Hind Siliguri', 'Noto Sans Bengali', 'Inter', system-ui, sans-serif;
        }
        .af-symptom-card {
          background: #ffffff;
          border: 1px solid #E2E8F0;
          border-radius: 16px;
          padding: 16px 18px;
          box-shadow: 0 6px 24px rgba(15, 23, 42, 0.05);
        }
        .af-symptom-header {
          display: flex;
          flex-direction: column;
          gap: 10px;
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
          padding: 4px 11px;
          border-radius: 999px;
          background: #F0FAF9;
          border: 1px solid #B8ECE0;
          color: #0D7C73;
          font-size: 12px;
          font-weight: 700;
        }
        .af-symptom-sub {
          font-size: 13px;
          color: #475569;
          font-weight: 500;
        }
        .af-symptom-input-box {
          position: relative;
          display: flex;
          align-items: center;
          background: #F8FAFC;
          border: 1.5px solid #CBD5E1;
          border-radius: 12px;
          transition: border-color 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
        }
        .af-symptom-input-box:focus-within {
          border-color: #0D7C73;
          background: #ffffff;
          box-shadow: 0 0 0 3px rgba(13, 124, 115, 0.14);
        }
        .af-symptom-search-icon {
          position: absolute;
          left: 14px;
          color: #0D7C73;
          pointer-events: none;
        }
        .af-symptom-input {
          width: 100%;
          border: none;
          background: transparent;
          outline: none;
          padding: 12px 42px 12px 42px;
          font-size: 14.5px;
          font-weight: 600;
          color: #0F172A;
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
        /* Dynamic Department Filter Chips Row (Primary — Larger & Bolder) */
        .af-dept-filter-row {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-top: 14px;
          flex-wrap: wrap;
        }
        .af-dept-chip {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 7px 14px;
          border-radius: 9999px;
          border: 1px solid #CBD5E1;
          background: #FFFFFF;
          color: #1E293B;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          font-family: 'Hind Siliguri', 'Noto Sans Bengali', sans-serif;
          white-space: nowrap;
          box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
          transition: all 0.16s ease;
        }
        .af-dept-chip:hover {
          border-color: #0D7C73;
          color: #0D7C73;
          background: #F0FAF9;
        }
        .af-dept-chip.active {
          background: #0D7C73;
          border-color: #0D7C73;
          color: #ffffff;
          box-shadow: 0 4px 12px -3px rgba(13, 124, 115, 0.45);
        }
        .af-dept-chip-count {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 22px;
          height: 22px;
          padding: 0 6px;
          border-radius: 9999px;
          background: #EDF2F7;
          color: #334155;
          font-size: 11.5px;
          font-weight: 700;
          font-family: 'Inter', 'Hind Siliguri', sans-serif;
        }
        .af-dept-chip.active .af-dept-chip-count {
          background: rgba(255, 255, 255, 0.22);
          color: #ffffff;
        }

        /* Secondary Symptom Filter Row (Lighter & Clearly Separated) */
        .af-symptom-chips-row {
          display: flex;
          align-items: center;
          gap: 7px;
          margin-top: 12px;
          padding-top: 12px;
          border-top: 1px solid #EDF2F7;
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
          padding: 4.5px 11px;
          border-radius: 999px;
          border: 1px solid #E2E8F0;
          background: #F8FAFC;
          color: #64748B;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          font-family: inherit;
          white-space: nowrap;
          transition: all 0.15s ease;
        }
        .af-symptom-chip:hover {
          border-color: #99D5CE;
          color: #0D7C73;
          background: #F0FAF9;
        }
        .af-symptom-chip.active {
          background: #0D7C73;
          border-color: #0D7C73;
          color: #ffffff;
        }
        @media (max-width: 640px) {
          .af-dept-filter-row {
            flex-wrap: nowrap;
            overflow-x: auto;
            scrollbar-width: none;
            -webkit-overflow-scrolling: touch;
            padding-bottom: 2px;
          }
          .af-dept-filter-row::-webkit-scrollbar {
            display: none;
          }
        }
        .af-symptom-results {
          margin-top: 14px;
          padding-top: 14px;
          border-top: 1px solid #EDF2F7;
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
          background: #ECFDF5;
          border: 1px solid #A7F3D0;
          color: #047857;
          line-height: 1.2;
          box-shadow: 0 1px 3px rgba(4, 120, 87, 0.08);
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
          background: #FEF2F2;
          border: 1px solid #FECACA;
          color: #B91C1C;
          line-height: 1.2;
        }
        .af-symptom-days-pill {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 11.5px;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: 9999px;
          background: rgba(255, 255, 255, 0.9);
          border: 1px solid #CBD5E1;
          color: #1B365D;
          line-height: 1.2;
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
          font-family: 'Hind Siliguri', 'Noto Sans Bengali', sans-serif;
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
          font-family: 'Hind Siliguri', 'Noto Sans Bengali', sans-serif;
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
          font-family: 'Hind Siliguri', 'Noto Sans Bengali', sans-serif;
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
