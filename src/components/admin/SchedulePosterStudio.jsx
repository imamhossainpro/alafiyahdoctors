// src/components/admin/SchedulePosterStudio.jsx
// ==================================================
// 🎨 Admin Doctor Schedule Poster Generator Studio (1080 × 1350 · 4:5)
// ==================================================
// Uses live Firestore departments, panels, footer & today overrides.
// Features:
//  - Weekday selector (live synced with panels)
//  - Department filter (all or specific departments)
//  - Multi-page automatic pagination + Page switcher + Download All Pages
//  - Responsive live preview (desktop & mobile friendly)
//  - Regenerate Poster, Refresh Data, Download PNG (1080×1350), Copy Caption
// ==================================================

import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Download,
  RefreshCw,
  RotateCcw,
  Copy,
  Check,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Layers,
  Minus,
  Plus,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { db, collection, getDocs, getDoc, doc, query, where } from '../../firebase';
import EditorialSchedulePoster from '../../dpb/EditorialSchedulePoster';
import {
  POSTER_WIDTH,
  POSTER_HEIGHT,
  POSTER_BRAND,
  buildWeekdayPosterTitle,
  getTodayWeekdayBn,
  getSortedWeekdayPanels,
  getDepartmentsForPanel,
  paginateScheduleForPoster,
  buildSocialCaption,
} from '../../dpb/posterEngine';
import {
  exportPosterToPNG,
  generateAppointmentQR,
  buildPosterFilename,
} from '../../dpb/posterExporter';
import { getBDTodayString } from '../../utils/bdDate';
import { toBengaliDigits } from '../../utils/timeSlots';

export default function SchedulePosterStudio({
  hospitalId = 'alafiyah_main',
  initialDepartments = null,
  initialPanels = null,
  initialFooter = null,
  initialWeekday = '',
  compactMode = false,
}) {
  const posterRef = useRef(null);
  const stageRef = useRef(null);

  const [fetchedDepartments, setFetchedDepartments] = useState(null);
  const [fetchedPanels, setFetchedPanels] = useState(null);
  const [fetchedFooter, setFetchedFooter] = useState(null);
  const [offDoctorIds, setOffDoctorIds] = useState(() => new Set());
  const [oneTimeDoctors, setOneTimeDoctors] = useState([]);

  const departments = useMemo(
    () =>
      fetchedDepartments ??
      (Array.isArray(initialDepartments) ? initialDepartments : []),
    [fetchedDepartments, initialDepartments]
  );

  const panels = useMemo(
    () =>
      getSortedWeekdayPanels(
        fetchedPanels ?? (Array.isArray(initialPanels) ? initialPanels : [])
      ),
    [fetchedPanels, initialPanels]
  );

  const footer = fetchedFooter ?? initialFooter ?? null;

  const [loadingData, setLoadingData] = useState(
    !Array.isArray(initialDepartments) || initialDepartments.length === 0
  );
  const [refreshing, setRefreshing] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadingAll, setDownloadingAll] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [renderVersion, setRenderVersion] = useState(0);

  const [selectedWeekday, setSelectedWeekday] = useState(
    () => initialWeekday || getTodayWeekdayBn()
  );
  const [selectedDeptIds, setSelectedDeptIds] = useState([]);
  const [fontScale, setFontScale] = useState(1);
  const [activePageIndex, setActivePageIndex] = useState(0);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [previewScale, setPreviewScale] = useState(0.42);

  const todayWeekday = useMemo(() => getTodayWeekdayBn(), []);

  // Fetch live schedule data directly from Firestore (single source of truth)
  const loadScheduleFromFirestore = useCallback(async () => {
    if (!hospitalId) return null;
    const todayStr = getBDTodayString();
    const [deptSnap, panelSnap, footerSnap, overrideSnap] = await Promise.all([
      getDocs(collection(db, 'hospitals', hospitalId, 'departments')),
      getDocs(collection(db, 'hospitals', hospitalId, 'panels')),
      getDoc(doc(db, 'hospitals', hospitalId, 'footer', 'data')).catch(() => null),
      getDocs(
        query(
          collection(db, 'hospitals', hospitalId, 'doctorOverrides'),
          where('date', '==', todayStr)
        )
      ).catch(() => null),
    ]);

    const freshDepts = deptSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    const freshPanels = getSortedWeekdayPanels(
      panelSnap.docs.map((d) => ({ id: d.id, ...d.data() }))
    );

    const nextOff = new Set();
    const nextOneTime = [];
    if (overrideSnap) {
      overrideSnap.docs.forEach((docSnap) => {
        const data = { id: docSnap.id, ...docSnap.data() };
        if (data.type === 'off' && data.doctorId) nextOff.add(data.doctorId);
        if (data.type === 'add') nextOneTime.push(data);
      });
    }

    return {
      freshDepts,
      freshPanels,
      freshFooter: footerSnap?.exists() ? footerSnap.data() : null,
      nextOff,
      nextOneTime,
    };
  }, [hospitalId]);

  const applySchedulePayload = useCallback((payload) => {
    if (!payload) return;
    setFetchedDepartments(payload.freshDepts);
    setFetchedPanels(payload.freshPanels);
    if (payload.freshFooter) {
      setFetchedFooter(payload.freshFooter);
    }
    setOffDoctorIds(payload.nextOff);
    setOneTimeDoctors(payload.nextOneTime);
    setSelectedWeekday((prev) => {
      if (payload.freshPanels.some((p) => p.name === prev)) return prev;
      return (
        payload.freshPanels.find((p) => p.name === getTodayWeekdayBn())?.name ||
        payload.freshPanels[0]?.name ||
        prev
      );
    });
    setLastSyncedAt(new Date());
  }, []);

  const fetchLiveScheduleData = useCallback(
    async ({ isManualRefresh = false } = {}) => {
      if (!hospitalId) return;
      if (isManualRefresh) setRefreshing(true);
      try {
        const payload = await loadScheduleFromFirestore();
        applySchedulePayload(payload);
        if (isManualRefresh) {
          setStatusMessage({
            type: 'success',
            text: 'লাইভ ডাক্তার ডেটা সফলভাবে রিফ্রেশ হয়েছে।',
          });
        }
      } catch (err) {
        console.error('❌ Poster studio Firestore sync error:', err);
        setStatusMessage({
          type: 'error',
          text: 'ডেটা লোড করতে সমস্যা হয়েছে। ইন্টারনেট সংযোগ যাচাই করে আবার চেষ্টা করুন।',
        });
      } finally {
        setLoadingData(false);
        setRefreshing(false);
      }
    },
    [hospitalId, loadScheduleFromFirestore, applySchedulePayload]
  );

  // Initial background sync from Firestore (async promise callback only)
  useEffect(() => {
    let active = true;
    loadScheduleFromFirestore()
      .then((payload) => {
        if (!active) return;
        applySchedulePayload(payload);
      })
      .catch((err) => {
        console.error('❌ Initial poster studio Firestore sync error:', err);
      })
      .finally(() => {
        if (active) setLoadingData(false);
      });
    return () => {
      active = false;
    };
  }, [loadScheduleFromFirestore, applySchedulePayload]);

  // Generate QR code linking directly to online appointment portal
  const refreshQR = useCallback(async () => {
    try {
      const url = await generateAppointmentQR(POSTER_BRAND.bookingUrl);
      setQrDataUrl(url);
    } catch (err) {
      console.error('❌ QR generation error:', err);
    }
  }, []);

  useEffect(() => {
    let active = true;
    generateAppointmentQR(POSTER_BRAND.bookingUrl)
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch((err) => console.error('❌ QR generation error:', err));
    return () => {
      active = false;
    };
  }, []);

  // Clear toast status automatically
  useEffect(() => {
    if (!statusMessage) return;
    const t = setTimeout(() => setStatusMessage(null), 4000);
    return () => clearTimeout(t);
  }, [statusMessage]);

  // Responsive preview scaling inside preview stage (works cleanly on mobile & desktop)
  useEffect(() => {
    const updateScale = () => {
      const containerW = stageRef.current?.clientWidth || window.innerWidth - 48;
      const maxH = compactMode
        ? Math.max(360, window.innerHeight - 280)
        : Math.max(440, window.innerHeight - 230);
      const availW = Math.max(240, containerW - 24);
      const scaleW = availW / POSTER_WIDTH;
      const scaleH = maxH / POSTER_HEIGHT;
      setPreviewScale(Math.max(0.22, Math.min(scaleW, scaleH, 0.56)));
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    let observer = null;
    if (typeof ResizeObserver !== 'undefined' && stageRef.current) {
      observer = new ResizeObserver(updateScale);
      observer.observe(stageRef.current);
    }
    return () => {
      window.removeEventListener('resize', updateScale);
      if (observer) observer.disconnect();
    };
  }, [compactMode]);

  // Resolve active weekday panel & live filtered departments
  const activePanel = useMemo(
    () => panels.find((p) => p.name === selectedWeekday) || panels[0] || null,
    [panels, selectedWeekday]
  );

  const weekdayDepartments = useMemo(
    () =>
      getDepartmentsForPanel({
        departments,
        panel: activePanel,
        offDoctorIds,
        oneTimeDoctors,
        isToday: activePanel?.name === todayWeekday,
      }),
    [departments, activePanel, offDoctorIds, oneTimeDoctors, todayWeekday]
  );

  const isAllDeptsSelected = selectedDeptIds.length === 0;

  const activeDepartments = useMemo(() => {
    if (selectedDeptIds.length === 0) return weekdayDepartments;
    const idSet = new Set(selectedDeptIds);
    const filtered = weekdayDepartments.filter((d) => idSet.has(d.id));
    return filtered.length > 0 ? filtered : weekdayDepartments;
  }, [weekdayDepartments, selectedDeptIds]);

  // Automated editorial pagination & typography calculation
  const posterModel = useMemo(
    () =>
      paginateScheduleForPoster(
        activeDepartments,
        activePanel?.name || selectedWeekday,
        fontScale
      ),
    [activeDepartments, activePanel, selectedWeekday, fontScale]
  );

  // Keep page index valid when switching weekdays or filtering departments
  const safePageIndex = Math.min(
    activePageIndex,
    Math.max(0, posterModel.pages.length - 1)
  );
  const currentPageData = posterModel.pages[safePageIndex] || posterModel.pages[0];

  const singleSelectedDept =
    !isAllDeptsSelected && activeDepartments.length === 1
      ? activeDepartments[0]
      : null;

  const weekdayHeadline = buildWeekdayPosterTitle(
    activePanel?.name || selectedWeekday,
    activePanel?.title
  );
  const posterHeadline = singleSelectedDept
    ? `${singleSelectedDept.name}`
    : weekdayHeadline;
  const posterSubtitle = singleSelectedDept ? weekdayHeadline : '';

  const phones = useMemo(() => {
    const raw = Array.isArray(footer?.phones)
      ? footer.phones.filter((p) => String(p || '').trim())
      : [];
    return raw.length > 0 ? raw : POSTER_BRAND.defaultPhones;
  }, [footer]);

  const handleSelectWeekday = (dayName) => {
    setSelectedWeekday(dayName);
    setSelectedDeptIds([]);
    setActivePageIndex(0);
  };

  const handleToggleDept = (deptId) => {
    setActivePageIndex(0);
    setSelectedDeptIds((prev) => {
      if (prev.length === 0) return [deptId];
      if (prev.includes(deptId)) {
        return prev.filter((id) => id !== deptId);
      }
      const next = [...prev, deptId];
      return next.length >= weekdayDepartments.length ? [] : next;
    });
  };

  const handleRegeneratePoster = async () => {
    setRegenerating(true);
    try {
      await refreshQR();
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      setRenderVersion((v) => v + 1);
      setStatusMessage({
        type: 'success',
        text: 'পোস্টার লেআউট ও QR কোড পুনরায় তৈরি হয়েছে।',
      });
    } finally {
      setTimeout(() => setRegenerating(false), 260);
    }
  };

  const handleDownloadCurrentPNG = async () => {
    if (!posterRef.current || downloading || downloadingAll) return;
    setDownloading(true);
    try {
      const filename = buildPosterFilename(
        singleSelectedDept ? `${weekdayHeadline}_${singleSelectedDept.name}` : weekdayHeadline,
        currentPageData.pageNumber,
        currentPageData.totalPages
      );
      const result = await exportPosterToPNG(posterRef.current, {
        filename,
        elementId: 'alafiyah-editorial-poster-canvas',
        outputScale: 1, // Exact 1080 × 1350 px (2x supersampled internally)
      });
      setStatusMessage({
        type: 'success',
        text: `PNG ডাউনলোড সম্পন্ন (${result.width}×${result.height} px)।`,
      });
    } catch (err) {
      console.error('❌ PNG export error:', err);
      setStatusMessage({
        type: 'error',
        text: 'PNG ডাউনলোড করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।',
      });
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadAllPages = async () => {
    if (posterModel.pages.length <= 1 || downloadingAll || downloading) return;
    setDownloadingAll(true);
    const originalIndex = safePageIndex;
    try {
      for (let idx = 0; idx < posterModel.pages.length; idx++) {
        setActivePageIndex(idx);
        await new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 120)))
        );
        if (!posterRef.current) continue;
        const page = posterModel.pages[idx];
        const filename = buildPosterFilename(
          singleSelectedDept ? `${weekdayHeadline}_${singleSelectedDept.name}` : weekdayHeadline,
          page.pageNumber,
          page.totalPages
        );
        await exportPosterToPNG(posterRef.current, {
          filename,
          elementId: 'alafiyah-editorial-poster-canvas',
          outputScale: 1,
        });
      }
      setActivePageIndex(originalIndex);
      setStatusMessage({
        type: 'success',
        text: `মোট ${toBengaliDigits(posterModel.pages.length)}টি পোস্টার (1080×1350 px) ডাউনলোড হয়েছে।`,
      });
    } catch (err) {
      console.error('❌ Batch PNG export error:', err);
      setStatusMessage({
        type: 'error',
        text: 'সব পৃষ্ঠা ডাউনলোড করতে সমস্যা হয়েছে।',
      });
    } finally {
      setDownloadingAll(false);
    }
  };

  const handleCopyCaption = async () => {
    const caption = buildSocialCaption({
      posterHeadline: singleSelectedDept
        ? `${singleSelectedDept.name} — ${weekdayHeadline}`
        : weekdayHeadline,
      departments: activeDepartments,
      weekdayName: activePanel?.name || selectedWeekday,
      phones,
    });
    try {
      await navigator.clipboard.writeText(caption);
      setCopiedCaption(true);
      setTimeout(() => setCopiedCaption(false), 2500);
    } catch {
      window.prompt('ফেসবুক ক্যাপশন কপি করুন:', caption);
    }
  };

  const tierLabelBn = {
    spotlight: 'স্পটলাইট (১ কলাম)',
    spacious: 'প্রশস্ত (২ কলাম)',
    balanced: 'ব্যালান্সড (২ কলাম)',
    compact: 'কম্প্যাক্ট (৩ কলাম)',
  }[posterModel.tier.id] || 'অটো এডিটোরিয়াল';

  return (
    <div
      style={{
        fontFamily: "'Hind Siliguri', 'Noto Sans Bengali', system-ui, sans-serif",
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
      }}
    >
      {/* Top Admin Control Header */}
      <div
        style={{
          background: '#FFFFFF',
          border: '1px solid #D6E6EE',
          borderRadius: 14,
          padding: compactMode ? '12px 14px' : '16px 20px',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <h3
                style={{
                  margin: 0,
                  fontSize: compactMode ? 16 : 18,
                  fontWeight: 700,
                  color: POSTER_BRAND.navy,
                }}
              >
                অটোমেটেড ডাক্তার শিডিউল পোস্টার জেনারেটর
              </h3>
              <span
                style={{
                  fontSize: 11.5,
                  fontWeight: 700,
                  padding: '3px 10px',
                  borderRadius: 999,
                  background: POSTER_BRAND.softBlue,
                  color: POSTER_BRAND.navy,
                  border: `1px solid ${POSTER_BRAND.divider}`,
                }}
              >
                1080 × 1350 · 4:5 PNG
              </span>
            </div>
            <p style={{ margin: '3px 0 0', fontSize: 12.5, color: '#4A5D73' }}>
              ওয়েবসাইটের লাইভ ডাক্তার সময়সূচি থেকে স্বয়ংক্রিয়ভাবে ফেসবুক ও ইনস্টাগ্রাম পোস্টার তৈরি করুন
              {lastSyncedAt
                ? ` · সর্বশেষ সিঙ্ক: ${lastSyncedAt.toLocaleTimeString('bn-BD', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}`
                : ''}
            </p>
          </div>

          {/* Primary Action Toolbar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => fetchLiveScheduleData({ isManualRefresh: true })}
              disabled={refreshing || loadingData}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 12px',
                borderRadius: 9,
                border: '1px solid #CBD5E1',
                background: '#F8FAFC',
                color: '#1E293B',
                fontSize: 12.5,
                fontWeight: 700,
                cursor: refreshing ? 'wait' : 'pointer',
                fontFamily: 'inherit',
              }}
            >
              <RefreshCw
                size={14}
                style={refreshing ? { animation: 'afSpin 1s linear infinite' } : undefined}
              />
              {refreshing ? 'রিফ্রেশ হচ্ছে...' : 'ডেটা রিফ্রেশ'}
            </button>

            <button
              type="button"
              onClick={handleRegeneratePoster}
              disabled={regenerating}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 12px',
                borderRadius: 9,
                border: `1px solid ${POSTER_BRAND.teal}`,
                background: '#F0FBF9',
                color: POSTER_BRAND.navy,
                fontSize: 12.5,
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              <RotateCcw
                size={14}
                style={regenerating ? { animation: 'afSpin 0.8s linear infinite' } : undefined}
              />
              পোস্টার রিজেনারেট
            </button>

            <button
              type="button"
              onClick={handleCopyCaption}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 12px',
                borderRadius: 9,
                border: '1px solid #CBD5E1',
                background: copiedCaption ? '#15803D' : '#FFFFFF',
                color: copiedCaption ? '#FFFFFF' : '#1E293B',
                fontSize: 12.5,
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              {copiedCaption ? <Check size={14} /> : <Copy size={14} />}
              {copiedCaption ? 'ক্যাপশন কপি হয়েছে' : 'ক্যাপশন কপি'}
            </button>

            <button
              type="button"
              onClick={handleDownloadCurrentPNG}
              disabled={downloading || downloadingAll || posterModel.totalDoctors === 0}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                padding: '8.5px 16px',
                borderRadius: 9,
                border: 'none',
                background: POSTER_BRAND.navy,
                color: '#FFFFFF',
                fontSize: 13,
                fontWeight: 700,
                cursor:
                  downloading || posterModel.totalDoctors === 0 ? 'not-allowed' : 'pointer',
                opacity: posterModel.totalDoctors === 0 ? 0.55 : 1,
                fontFamily: 'inherit',
                boxShadow: '0 4px 12px rgba(18, 54, 106, 0.24)',
              }}
            >
              {downloading ? (
                <>
                  <Loader2 size={15} style={{ animation: 'afSpin 1s linear infinite' }} />
                  তৈরি হচ্ছে...
                </>
              ) : (
                <>
                  <Download size={15} />
                  {posterModel.pages.length > 1
                    ? `PNG ডাউনলোড (পৃষ্ঠা ${toBengaliDigits(currentPageData.pageNumber)})`
                    : 'PNG ডাউনলোড (1080×1350)'}
                </>
              )}
            </button>

            {posterModel.pages.length > 1 && (
              <button
                type="button"
                onClick={handleDownloadAllPages}
                disabled={downloadingAll || downloading}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '8.5px 14px',
                  borderRadius: 9,
                  border: 'none',
                  background: POSTER_BRAND.teal,
                  color: '#FFFFFF',
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: downloadingAll ? 'wait' : 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                {downloadingAll ? (
                  <>
                    <Loader2 size={14} style={{ animation: 'afSpin 1s linear infinite' }} />
                    সব পৃষ্ঠা তৈরি হচ্ছে...
                  </>
                ) : (
                  <>
                    <Layers size={14} /> সব পৃষ্ঠা ডাউনলোড (
                    {toBengaliDigits(posterModel.pages.length)})
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Status Feedback Toast */}
        {statusMessage && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 12px',
              borderRadius: 8,
              fontSize: 12.5,
              fontWeight: 600,
              background: statusMessage.type === 'error' ? '#FEF2F2' : '#ECFDF5',
              color: statusMessage.type === 'error' ? '#B91C1C' : '#065F46',
              border: `1px solid ${statusMessage.type === 'error' ? '#FECACA' : '#A7F3D0'}`,
            }}
          >
            {statusMessage.type === 'error' ? (
              <AlertCircle size={15} />
            ) : (
              <CheckCircle2 size={15} />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}

        {/* Weekday Selector Row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            flexWrap: 'wrap',
            paddingTop: 8,
            borderTop: '1px solid #E6F2F6',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                fontSize: 12.5,
                fontWeight: 700,
                color: POSTER_BRAND.navy,
                marginRight: 4,
              }}
            >
              <Calendar size={14} color={POSTER_BRAND.teal} /> বার নির্বাচন করুন:
            </span>
            {panels.map((p) => {
              const active = p.name === (activePanel?.name || selectedWeekday);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectWeekday(p.name)}
                  style={{
                    padding: '6px 13px',
                    borderRadius: 999,
                    border: active
                      ? `1.5px solid ${POSTER_BRAND.navy}`
                      : '1px solid #CBD5E1',
                    background: active ? POSTER_BRAND.navy : '#F8FAFC',
                    color: active ? '#FFFFFF' : '#1E293B',
                    fontSize: 12.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  {p.name}
                </button>
              );
            })}
          </div>

          {/* Font Fine-Tuner */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              background: '#F5FAFA',
              border: '1px solid #D6E6EE',
              borderRadius: 9,
              padding: '4px 8px',
              fontSize: 12,
              fontWeight: 700,
              color: POSTER_BRAND.navy,
            }}
          >
            <span>ফন্ট:</span>
            <button
              type="button"
              onClick={() =>
                setFontScale((s) => Math.max(0.85, Number((s - 0.05).toFixed(2))))
              }
              aria-label="ফন্ট ছোট করুন"
              style={{
                width: 24,
                height: 24,
                borderRadius: 6,
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                color: POSTER_BRAND.navy,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <Minus size={13} />
            </button>
            <button
              type="button"
              onClick={() => setFontScale(1)}
              title="ডিফল্ট ফন্ট সাইজ"
              style={{
                background: 'transparent',
                border: 'none',
                color: POSTER_BRAND.navy,
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                minWidth: 40,
                fontFamily: 'inherit',
              }}
            >
              {Math.round(fontScale * 100)}%
            </button>
            <button
              type="button"
              onClick={() =>
                setFontScale((s) => Math.min(1.15, Number((s + 0.05).toFixed(2))))
              }
              aria-label="ফন্ট বড় করুন"
              style={{
                width: 24,
                height: 24,
                borderRadius: 6,
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                color: POSTER_BRAND.navy,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <Plus size={13} />
            </button>
          </div>
        </div>

        {/* Department Filter Chips */}
        {weekdayDepartments.length > 0 && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              flexWrap: 'wrap',
              paddingTop: 8,
              borderTop: '1px solid #E6F2F6',
            }}
          >
            <span style={{ fontSize: 12, fontWeight: 700, color: '#4A5D73', marginRight: 2 }}>
              বিভাগ ফিল্টার:
            </span>
            <button
              type="button"
              onClick={() => {
                setSelectedDeptIds([]);
                setActivePageIndex(0);
              }}
              style={{
                padding: '4.5px 11px',
                borderRadius: 999,
                border: isAllDeptsSelected
                  ? `1.5px solid ${POSTER_BRAND.teal}`
                  : '1px solid #CBD5E1',
                background: isAllDeptsSelected ? POSTER_BRAND.teal : '#FFFFFF',
                color: isAllDeptsSelected ? '#FFFFFF' : '#334155',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              সব বিভাগ ({toBengaliDigits(weekdayDepartments.length)})
            </button>

            {weekdayDepartments.map((dept) => {
              const active = !isAllDeptsSelected && selectedDeptIds.includes(dept.id);
              return (
                <button
                  key={dept.id}
                  type="button"
                  onClick={() => handleToggleDept(dept.id)}
                  style={{
                    padding: '4.5px 11px',
                    borderRadius: 999,
                    border: active
                      ? `1.5px solid ${POSTER_BRAND.navy}`
                      : '1px solid #CBD5E1',
                    background: active ? POSTER_BRAND.softBlue : '#FFFFFF',
                    color: active ? POSTER_BRAND.navy : '#334155',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  {dept.name} ({toBengaliDigits(dept.doctors?.length || 0)})
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Live Preview Stage */}
      <div
        ref={stageRef}
        style={{
          background: '#1E293B',
          borderRadius: 14,
          padding: '16px 14px 20px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 12,
          border: '1px solid #334155',
        }}
      >
        {/* Stage Meta Bar + Pagination Switcher */}
        <div
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            flexWrap: 'wrap',
            color: '#E2E8F0',
            fontSize: 12.5,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 700, color: '#FFFFFF' }}>
              লাইভ প্রিভিউ: {activePanel?.name || selectedWeekday}
            </span>
            <span style={{ color: '#94A3B8' }}>
              {toBengaliDigits(activeDepartments.length)}টি বিভাগ ·{' '}
              {toBengaliDigits(posterModel.totalDoctors)} জন ডাক্তার · {tierLabelBn}
            </span>
          </div>

          {posterModel.pages.length > 1 && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <button
                type="button"
                onClick={() => setActivePageIndex((i) => Math.max(0, i - 1))}
                disabled={safePageIndex === 0}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '5px 10px',
                  borderRadius: 7,
                  border: '1px solid rgba(255,255,255,0.2)',
                  background: 'rgba(255,255,255,0.08)',
                  color: '#FFFFFF',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: safePageIndex === 0 ? 'not-allowed' : 'pointer',
                  opacity: safePageIndex === 0 ? 0.45 : 1,
                  fontFamily: 'inherit',
                }}
              >
                <ChevronLeft size={14} /> পূর্ববর্তী
              </button>
              <span
                style={{
                  padding: '4px 10px',
                  borderRadius: 7,
                  background: POSTER_BRAND.teal,
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: 12,
                }}
              >
                পৃষ্ঠা {toBengaliDigits(currentPageData.pageNumber)} /{' '}
                {toBengaliDigits(currentPageData.totalPages)}
              </span>
              <button
                type="button"
                onClick={() =>
                  setActivePageIndex((i) =>
                    Math.min(posterModel.pages.length - 1, i + 1)
                  )
                }
                disabled={safePageIndex >= posterModel.pages.length - 1}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '5px 10px',
                  borderRadius: 7,
                  border: '1px solid rgba(255,255,255,0.2)',
                  background: 'rgba(255,255,255,0.08)',
                  color: '#FFFFFF',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor:
                    safePageIndex >= posterModel.pages.length - 1
                      ? 'not-allowed'
                      : 'pointer',
                  opacity: safePageIndex >= posterModel.pages.length - 1 ? 0.45 : 1,
                  fontFamily: 'inherit',
                }}
              >
                পরবর্তী <ChevronRight size={14} />
              </button>
            </div>
          )}
        </div>

        {/* Scaled 1080×1350 Canvas Viewport */}
        {loadingData ? (
          <div style={{ padding: '70px 20px', color: '#CBD5E1', textAlign: 'center' }}>
            <Loader2
              size={28}
              style={{ animation: 'afSpin 1s linear infinite', marginBottom: 10 }}
            />
            <div style={{ fontSize: 14, fontWeight: 600 }}>
              লাইভ ডাক্তার সময়সূচি লোড হচ্ছে...
            </div>
          </div>
        ) : (
          <div
            style={{
              width: Math.round(POSTER_WIDTH * previewScale),
              height: Math.round(POSTER_HEIGHT * previewScale),
              position: 'relative',
              flexShrink: 0,
              borderRadius: 10,
              overflow: 'hidden',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.48)',
            }}
          >
            <EditorialSchedulePoster
              key={`${activePanel?.id || selectedWeekday}-${safePageIndex}-${renderVersion}`}
              ref={posterRef}
              id="alafiyah-editorial-poster-canvas"
              headline={posterHeadline}
              subtitle={posterSubtitle}
              weekdayName={activePanel?.name || selectedWeekday}
              pageData={currentPageData}
              tier={posterModel.tier}
              phones={phones}
              logoSrc={footer?.logo || '/logo.png'}
              qrDataUrl={qrDataUrl}
              previewScale={previewScale}
            />
          </div>
        )}
      </div>

      <style>{`@keyframes afSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
