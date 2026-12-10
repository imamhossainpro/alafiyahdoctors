// src/dpb/FacebookPosterModal.jsx
// ==================================================
// 📱 Next-Level Professional Facebook Content Poster Generator (1080×1350 · 4:5 Portrait)
// ==================================================
// ✅ Select individual or multiple departments (1-click single dept spotlight OR multi-dept)
// ✅ Adaptive 1 / 2 / 3 columns with LARGE, high-legibility Bengali typography for mobile feeds
// ✅ Manual font-size fine-tuning (A- / A+) + live scaled preview
// ✅ Prominent serial hotline numbers, website links & scannable QR code
// ✅ 1-Click HD PNG Download (2160×2700px @ 2x) + Ready-to-Paste Bengali Facebook Caption
// ==================================================
import { useState, useEffect, useRef, useMemo } from 'react';
import {
  X,
  Download,
  Copy,
  Check,
  Loader2,
  Sparkles,
  Phone,
  Globe,
  MapPin,
  Minus,
  Plus,
} from 'lucide-react';
import { distributeDepartmentsIntoColumns } from './utils';

const CANVAS_WIDTH = 1080;
const CANVAS_HEIGHT = 1350;

function getAdaptiveFacebookLayout(selectedDepts) {
  const deptCount = selectedDepts.length;
  const docCount = selectedDepts.reduce((sum, d) => sum + (d.doctors?.length || 0), 0);

  // 1–2 doctors: Ultra-large single-column spotlight card
  if (docCount <= 2) {
    return {
      colCount: 1,
      headerPad: '28px 38px 24px',
      titleSize: 40,
      bodyPad: '30px 44px',
      colGap: 24,
      cardGap: 24,
      deptFont: 28,
      deptPad: '14px 22px',
      docPad: '22px 24px',
      nameSize: 36,
      qualsSize: 19.5,
      specSize: 24,
      workSize: 18.5,
      timeSize: 21,
      timePad: '7px 18px',
      borderLeft: 7,
      centerBody: true,
    };
  }

  // 3–4 doctors: Large readable 1-col (single dept) or 2-col (multi dept)
  if (docCount <= 4) {
    const useSingle = deptCount === 1;
    return {
      colCount: useSingle ? 1 : 2,
      headerPad: '26px 36px 22px',
      titleSize: 38,
      bodyPad: useSingle ? '24px 40px' : '26px 30px',
      colGap: 22,
      cardGap: 20,
      deptFont: useSingle ? 25 : 23,
      deptPad: useSingle ? '12px 20px' : '11px 16px',
      docPad: useSingle ? '15px 20px' : '16px 16px',
      nameSize: useSingle ? 29 : 27,
      qualsSize: useSingle ? 16.5 : 15.5,
      specSize: useSingle ? 20 : 19,
      workSize: useSingle ? 16 : 15,
      timeSize: useSingle ? 18 : 17,
      timePad: '5px 15px',
      borderLeft: 6,
      centerBody: true,
    };
  }

  // 5–7 doctors: Spacious 2-column cards with big clear text
  if (docCount <= 7) {
    return {
      colCount: 2,
      headerPad: '24px 34px 20px',
      titleSize: 36,
      bodyPad: '22px 28px',
      colGap: 20,
      cardGap: 16,
      deptFont: 21,
      deptPad: '10px 16px',
      docPad: '13px 15px',
      nameSize: 24.5,
      qualsSize: 14.5,
      specSize: 17,
      workSize: 14,
      timeSize: 15.5,
      timePad: '4.5px 14px',
      borderLeft: 5,
      centerBody: false,
    };
  }

  // 8–11 doctors: Crisp 2-column layout (much bigger than 3 columns!)
  if (docCount <= 11) {
    return {
      colCount: 2,
      headerPad: '20px 32px 17px',
      titleSize: 34,
      bodyPad: '16px 24px',
      colGap: 18,
      cardGap: 12,
      deptFont: 18.5,
      deptPad: '8px 14px',
      docPad: '9.5px 13px',
      nameSize: 21.5,
      qualsSize: 13,
      specSize: 15,
      workSize: 12.5,
      timeSize: 14,
      timePad: '3.5px 12px',
      borderLeft: 5,
      centerBody: false,
    };
  }

  // 12–16 doctors: Balanced 3-column with boosted readable fonts
  if (docCount <= 16) {
    return {
      colCount: 3,
      headerPad: '18px 28px 15px',
      titleSize: 33,
      bodyPad: '16px 20px',
      colGap: 15,
      cardGap: 11,
      deptFont: 16.5,
      deptPad: '7px 12px',
      docPad: '8.5px 11px',
      nameSize: 19,
      qualsSize: 11.8,
      specSize: 13.5,
      workSize: 11.4,
      timeSize: 12.2,
      timePad: '3px 10px',
      borderLeft: 4,
      centerBody: false,
    };
  }

  // 17+ doctors: Compact 3-column
  return {
    colCount: 3,
    headerPad: '15px 24px 12px',
    titleSize: 30,
    bodyPad: '12px 16px',
    colGap: 12,
    cardGap: 8,
    deptFont: 14.5,
    deptPad: '5.5px 10px',
    docPad: '6px 9.5px',
    nameSize: 16.5,
    qualsSize: 10.4,
    specSize: 12,
    workSize: 10.2,
    timeSize: 11,
    timePad: '2.5px 9px',
    borderLeft: 4,
    centerBody: false,
  };
}

export default function FacebookPosterModal({
  panel,
  visibleDepartments = [],
  footer = {},
  onClose,
}) {
  const posterRef = useRef(null);
  const [downloading, setDownloading] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [previewScale, setPreviewScale] = useState(0.46);

  // ✅ Department selection: empty array = "সব বিভাগ" (all selected), non-empty = specific department IDs
  const [selectedDeptIds, setSelectedDeptIds] = useState([]);
  // ✅ Manual font multiplier so admin can make text even larger/smaller (0.85 to 1.25)
  const [fontScale, setFontScale] = useState(1);

  const isAllSelected = selectedDeptIds.length === 0;

  const activeDepartments = useMemo(() => {
    if (selectedDeptIds.length === 0) return visibleDepartments;
    const idSet = new Set(selectedDeptIds);
    const filtered = visibleDepartments.filter((d) => idSet.has(d.id));
    return filtered.length > 0 ? filtered : visibleDepartments;
  }, [visibleDepartments, selectedDeptIds]);

  const layout = useMemo(
    () => getAdaptiveFacebookLayout(activeDepartments),
    [activeDepartments]
  );

  const columns = useMemo(
    () => distributeDepartmentsIntoColumns(activeDepartments, layout.colCount),
    [activeDepartments, layout.colCount]
  );

  const totalDoctors = useMemo(
    () => activeDepartments.reduce((sum, d) => sum + (d.doctors?.length || 0), 0),
    [activeDepartments]
  );

  const phones = useMemo(() => {
    const raw = Array.isArray(footer?.phones)
      ? footer.phones.filter((p) => String(p || '').trim())
      : [];
    return raw.length > 0 ? raw : ['01886 776 512', '01886 776 513'];
  }, [footer]);

  const sz = (px) => Number((px * fontScale).toFixed(1));

  // Toggle department cleanly:
  // - If currently "All", clicking a department selects ONLY that department (1-click single dept post!)
  // - Otherwise toggles that department in/out of selection
  const handleToggleDept = (deptId) => {
    setSelectedDeptIds((prev) => {
      if (prev.length === 0) {
        return [deptId];
      }
      if (prev.includes(deptId)) {
        const next = prev.filter((id) => id !== deptId);
        return next; // empty resets to All
      }
      const next = [...prev, deptId];
      if (next.length >= visibleDepartments.length) {
        return []; // all selected = All mode
      }
      return next;
    });
  };

  // Responsive preview scaling inside modal
  useEffect(() => {
    const calcScale = () => {
      const availW = Math.min(window.innerWidth - 44, 820);
      const availH = window.innerHeight - 250;
      const scaleW = availW / CANVAS_WIDTH;
      const scaleH = availH / CANVAS_HEIGHT;
      setPreviewScale(Math.max(0.22, Math.min(scaleW, scaleH, 0.54)));
    };
    calcScale();
    window.addEventListener('resize', calcScale);
    return () => window.removeEventListener('resize', calcScale);
  }, []);

  // Generate crisp local QR code for online serial booking
  useEffect(() => {
    let active = true;
    import('qrcode')
      .then((QRCode) =>
        QRCode.toDataURL('https://doctors.alafiyahhospital.com', {
          width: 180,
          margin: 1,
          color: { dark: '#0b2e59', light: '#ffffff' },
        })
      )
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // ESC closes modal
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const baseTitle = panel?.title || panel?.name || 'বিশেষজ্ঞ ডাক্তার তালিকা';
  const singleSelectedDept =
    !isAllSelected && activeDepartments.length === 1 ? activeDepartments[0] : null;
  const posterHeadline = singleSelectedDept
    ? `${singleSelectedDept.name} · ${baseTitle}`
    : baseTitle;

  const handleDownloadFacebookPNG = async () => {
    if (!posterRef.current || downloading) return;
    setDownloading(true);
    try {
      const { default: html2canvas } = await import('html2canvas');
      const canvas = await html2canvas(posterRef.current, {
        scale: 2,
        width: CANVAS_WIDTH,
        height: CANVAS_HEIGHT,
        windowWidth: CANVAS_WIDTH,
        windowHeight: CANVAS_HEIGHT,
        useCORS: true,
        logging: false,
        backgroundColor: '#f4f8fc',
        onclone: (clonedDoc) => {
          const clonedEl = clonedDoc.getElementById('alafiyah-fb-poster-canvas');
          if (clonedEl) {
            clonedEl.style.transform = 'none';
            if (clonedEl.parentElement) {
              clonedEl.parentElement.style.width = `${CANVAS_WIDTH}px`;
              clonedEl.parentElement.style.height = `${CANVAS_HEIGHT}px`;
              clonedEl.parentElement.style.overflow = 'visible';
              clonedEl.parentElement.style.borderRadius = '0';
              clonedEl.parentElement.style.boxShadow = 'none';
            }
          }
        },
      });

      const deptSuffix = singleSelectedDept
        ? `_${singleSelectedDept.name}`
        : !isAllSelected
          ? `_${activeDepartments.length}depts`
          : '';
      const safeName = `${baseTitle}${deptSuffix}`
        .replace(/[^\u0980-\u09FFA-Za-z0-9\-_\s]/g, '')
        .trim();

      const link = document.createElement('a');
      link.download = `${safeName || 'alafiyah'}_facebook_poster.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error('❌ Facebook poster export error:', err);
      alert('ফেসবুক পোস্টার ডাউনলোড করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyCaption = async () => {
    let doctorLines;
    if (activeDepartments.length <= 3 && totalDoctors <= 8) {
      doctorLines = activeDepartments
        .map((dept) => {
          const docs = (dept.doctors || [])
            .map((doc) => {
              const time = doc.timeSlots?.[0]
                ? ` (${doc.timeSlots[0].start} - ${doc.timeSlots[0].end})`
                : '';
              return `  • ${doc.name}${time}`;
            })
            .join('\n');
          return `🩺 ${dept.name}:\n${docs}`;
        })
        .join('\n\n');
    } else {
      const deptNames = activeDepartments.map((d) => d.name).filter(Boolean).join(', ');
      doctorLines = `👨‍⚕️ আজকের বিভাগসমূহ (${totalDoctors} জন বিশেষজ্ঞ):\n${deptNames}`;
    }

    const caption = `🏥 ${posterHeadline} — আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার

${doctorLines}

✅ ঘরে বসেই ১ মিনিটে অনলাইন সিরিয়াল নিন:
🌐 https://doctors.alafiyahhospital.com

📞 সিরিয়াল ও তথ্যের জন্য কল করুন:
${phones.map((p) => `📲 ${p}`).join('\n')}

📍 ঠিকানা: বাকলিয়া এক্সেস রোড, বাকলিয়া, চট্টগ্রাম।
🌐 ওয়েবসাইট: https://alafiyahhospital.com

#AlAfiyahHospital #ChattogramDoctors #Bakalia #DoctorSerial #HealthcareChattogram`;

    try {
      await navigator.clipboard.writeText(caption);
      setCopiedCaption(true);
      setTimeout(() => setCopiedCaption(false), 2500);
    } catch {
      window.prompt('ফেসবুক ক্যাপশন কপি করুন:', caption);
    }
  };

  return (
    <div
      role="dialog"
      aria-label="ফেসবুক সোশ্যাল মিডিয়া পোস্টার প্রিভিউ"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100000,
        background: 'rgba(10, 22, 42, 0.84)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        fontFamily: "'Hind Siliguri', 'Noto Sans Bengali', system-ui, sans-serif",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      {/* Top Action Bar */}
      <div
        style={{
          width: '100%',
          maxWidth: 860,
          background: '#0f172a',
          color: '#ffffff',
          borderRadius: '16px 16px 0 0',
          padding: '11px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          flexWrap: 'wrap',
          border: '1px solid rgba(255,255,255,0.12)',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '4px 10px',
              borderRadius: 999,
              background: 'linear-gradient(135deg, #1877f2, #0d9488)',
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            <Sparkles size={13} /> Facebook 4:5 HD
          </span>

          {/* Font Size Fine-Tuner */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.16)',
              borderRadius: 9,
              padding: '3px 6px',
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            <span style={{ color: '#94a3b8', marginRight: 2 }}>ফন্ট:</span>
            <button
              type="button"
              onClick={() => setFontScale((s) => Math.max(0.85, Number((s - 0.05).toFixed(2))))}
              aria-label="ফন্ট ছোট করুন"
              style={{
                width: 24,
                height: 24,
                borderRadius: 6,
                border: 'none',
                background: 'rgba(255,255,255,0.14)',
                color: '#fff',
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
                color: '#e2e8f0',
                fontSize: 11.5,
                fontWeight: 700,
                cursor: 'pointer',
                minWidth: 42,
                fontFamily: 'inherit',
              }}
            >
              {Math.round(fontScale * 100)}%
            </button>
            <button
              type="button"
              onClick={() => setFontScale((s) => Math.min(1.25, Number((s + 0.05).toFixed(2))))}
              aria-label="ফন্ট বড় করুন"
              style={{
                width: 24,
                height: 24,
                borderRadius: 6,
                border: 'none',
                background: 'rgba(255,255,255,0.14)',
                color: '#fff',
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

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={handleCopyCaption}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '7.5px 12px',
              borderRadius: 10,
              border: '1px solid rgba(255,255,255,0.22)',
              background: copiedCaption ? '#16a34a' : 'rgba(255,255,255,0.08)',
              color: '#fff',
              fontSize: 12.5,
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            {copiedCaption ? <Check size={14} /> : <Copy size={14} />}
            {copiedCaption ? 'ক্যাপশন কপি হয়েছে!' : 'ক্যাপশন কপি'}
          </button>

          <button
            type="button"
            onClick={handleDownloadFacebookPNG}
            disabled={downloading}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '7.5px 15px',
              borderRadius: 10,
              border: 'none',
              background: 'linear-gradient(135deg, #0d9488, #1877f2)',
              color: '#fff',
              fontSize: 13,
              fontWeight: 700,
              cursor: downloading ? 'wait' : 'pointer',
              fontFamily: 'inherit',
              boxShadow: '0 4px 14px rgba(13, 148, 136, 0.4)',
            }}
          >
            {downloading ? (
              <>
                <Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} />
                তৈরি হচ্ছে...
              </>
            ) : (
              <>
                <Download size={15} /> HD PNG ডাউনলোড
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              border: 'none',
              background: 'rgba(255,255,255,0.12)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={17} />
          </button>
        </div>
      </div>

      {/* ✅ Department Selector Strip (1-Click Single Dept OR Multi-Dept) */}
      <div
        style={{
          width: '100%',
          maxWidth: 860,
          background: '#162238',
          padding: '10px 14px',
          borderLeft: '1px solid rgba(255,255,255,0.12)',
          borderRight: '1px solid rgba(255,255,255,0.12)',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
          display: 'flex',
          flexDirection: 'column',
          gap: 7,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            flexWrap: 'wrap',
            fontSize: 12,
            color: '#94a3b8',
          }}
        >
          <span>
            <strong style={{ color: '#5eead4' }}>বিভাগ সিলেক্ট করুন:</strong> যেকোনো ১টি বা একাধিক বিভাগ বেছে নিলে ফন্ট অটোমেটিক বড় ও স্পষ্ট হবে
          </span>
          <span style={{ color: '#e2e8f0', fontWeight: 700 }}>
            নির্বাচিত: {activeDepartments.length}টি বিভাগ · {totalDoctors} জন ডাক্তার ({layout.colCount} কলাম)
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            flexWrap: 'wrap',
            maxHeight: 82,
            overflowY: 'auto',
          }}
        >
          <button
            type="button"
            onClick={() => setSelectedDeptIds([])}
            style={{
              padding: '5px 11px',
              borderRadius: 999,
              border: isAllSelected ? '1.5px solid #2dd4bf' : '1px solid rgba(255,255,255,0.2)',
              background: isAllSelected ? '#0d9488' : 'rgba(255,255,255,0.06)',
              color: '#ffffff',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            {isAllSelected ? '✓ ' : ''}সব বিভাগ ({visibleDepartments.length})
          </button>

          {visibleDepartments.map((dept) => {
            const active = !isAllSelected && selectedDeptIds.includes(dept.id);
            const accent = dept.color || '#1c5fa8';
            return (
              <button
                key={dept.id}
                type="button"
                onClick={() => handleToggleDept(dept.id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '5px 11px',
                  borderRadius: 999,
                  border: active ? `1.5px solid ${accent}` : '1px solid rgba(255,255,255,0.18)',
                  background: active ? accent : 'rgba(255,255,255,0.06)',
                  color: '#ffffff',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: active ? '#ffffff' : accent,
                    flexShrink: 0,
                  }}
                />
                <span>
                  {active ? '✓ ' : ''}
                  {dept.name} ({dept.doctors?.length || 0})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Preview Stage */}
      <div
        style={{
          width: '100%',
          maxWidth: 860,
          background: '#1e293b',
          borderRadius: '0 0 16px 16px',
          padding: 14,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'auto',
          maxHeight: 'calc(100vh - 200px)',
          border: '1px solid rgba(255,255,255,0.12)',
          borderTop: 'none',
        }}
      >
        <div
          style={{
            width: Math.round(CANVAS_WIDTH * previewScale),
            height: Math.round(CANVAS_HEIGHT * previewScale),
            position: 'relative',
            flexShrink: 0,
            boxShadow: '0 24px 60px rgba(0, 0, 0, 0.5)',
            borderRadius: 10,
            overflow: 'hidden',
          }}
        >
          {/* ==========================================================
              🎨 ACTUAL 1080 × 1350 px FACEBOOK POSTER CANVAS
              ========================================================== */}
          <div
            id="alafiyah-fb-poster-canvas"
            ref={posterRef}
            style={{
              width: CANVAS_WIDTH,
              height: CANVAS_HEIGHT,
              transform: `scale(${previewScale})`,
              transformOrigin: 'top left',
              background: '#f4f8fc',
              display: 'flex',
              flexDirection: 'column',
              fontFamily: "'Hind Siliguri', 'Noto Sans Bengali', Arial, sans-serif",
              position: 'relative',
              overflow: 'hidden',
              boxSizing: 'border-box',
            }}
          >
            {/* 1. LUXURY HERO HEADER */}
            <div
              style={{
                background: 'linear-gradient(135deg, #09264a 0%, #144e8c 54%, #0d8a80 100%)',
                padding: layout.headerPad,
                color: '#ffffff',
                position: 'relative',
                overflow: 'hidden',
                flexShrink: 0,
                borderBottom: '5px solid #2dd4bf',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: -70,
                  right: -50,
                  width: 240,
                  height: 240,
                  borderRadius: '50%',
                  background: 'rgba(45, 212, 191, 0.12)',
                  pointerEvents: 'none',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  bottom: -90,
                  left: -40,
                  width: 220,
                  height: 220,
                  borderRadius: '50%',
                  background: 'rgba(255, 255, 255, 0.06)',
                  pointerEvents: 'none',
                }}
              />

              {/* Top Brand Row */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 16,
                  position: 'relative',
                  zIndex: 2,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div
                    style={{
                      width: 60,
                      height: 60,
                      borderRadius: 14,
                      background: '#ffffff',
                      padding: 4,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 6px 18px rgba(0,0,0,0.22)',
                      flexShrink: 0,
                    }}
                  >
                    <img
                      src="/pwa-192x192.png"
                      alt="আল-আফিয়াহ হসপিটাল"
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                        borderRadius: 10,
                      }}
                    />
                  </div>
                  <div style={{ textAlign: 'left' }}>
                    <div
                      style={{
                        fontSize: 24,
                        fontWeight: 800,
                        letterSpacing: '0.2px',
                        lineHeight: 1.15,
                        color: '#ffffff',
                      }}
                    >
                      আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার
                    </div>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 600,
                        color: '#bae6fd',
                        marginTop: 2,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 5,
                      }}
                    >
                      <MapPin size={14} color="#5eead4" />
                      <span>বাকলিয়া এক্সেস রোড, বাকলিয়া, চট্টগ্রাম</span>
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    background: 'rgba(255, 255, 255, 0.14)',
                    border: '1.5px solid rgba(94, 234, 212, 0.55)',
                    borderRadius: 12,
                    padding: '7px 14px',
                    textAlign: 'right',
                    flexShrink: 0,
                  }}
                >
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: '#5eead4' }}>
                    ● অনলাইন সিরিয়াল চালু
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: '#ffffff', marginTop: 1 }}>
                    {totalDoctors} জন বিশেষজ্ঞ চিকিৎসক
                  </div>
                </div>
              </div>

              {/* Center Panel Title Banner */}
              <div
                style={{
                  marginTop: 14,
                  textAlign: 'center',
                  position: 'relative',
                  zIndex: 2,
                }}
              >
                <div
                  style={{
                    display: 'inline-block',
                    padding: '6px 32px',
                    borderRadius: 999,
                    background: singleSelectedDept
                      ? `linear-gradient(120deg, ${singleSelectedDept.color || '#0d9488'}, rgba(15, 23, 42, 0.45))`
                      : 'linear-gradient(90deg, rgba(255,255,255,0.12), rgba(255,255,255,0.22), rgba(255,255,255,0.12))',
                    border: '1.5px solid rgba(255,255,255,0.38)',
                    fontSize: sz(layout.titleSize),
                    fontWeight: 800,
                    color: '#ffffff',
                    lineHeight: 1.25,
                    letterSpacing: '0.3px',
                    textShadow: '0 2px 10px rgba(0,0,0,0.25)',
                  }}
                >
                  {posterHeadline}
                </div>
              </div>
            </div>

            {/* 2. ADAPTIVE 1 / 2 / 3 COLUMN ELEVATED DEPARTMENT CARDS (BIG READABLE FONTS) */}
            <div
              style={{
                flex: 1,
                padding: layout.bodyPad,
                display: 'grid',
                gridTemplateColumns: `repeat(${layout.colCount}, minmax(0, 1fr))`,
                gap: layout.colGap,
                alignItems: layout.centerBody ? 'center' : 'start',
                alignContent: layout.centerBody ? 'center' : 'start',
                overflow: 'hidden',
              }}
            >
              {columns.map((colDepts, colIdx) => (
                <div
                  key={colIdx}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: layout.cardGap,
                    minWidth: 0,
                  }}
                >
                  {colDepts.map((dept) => {
                    const accent = dept.color || '#1c5fa8';
                    return (
                      <div
                        key={dept.id}
                        style={{
                          background: '#ffffff',
                          borderRadius: 16,
                          border: '1.5px solid #d5e4f2',
                          boxShadow: '0 6px 18px rgba(15, 23, 42, 0.06)',
                          overflow: 'hidden',
                        }}
                      >
                        {/* Department Accent Header */}
                        <div
                          style={{
                            background: `linear-gradient(120deg, ${accent}, ${accent}dd)`,
                            color: '#ffffff',
                            padding: layout.deptPad,
                            fontSize: sz(layout.deptFont),
                            fontWeight: 800,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            letterSpacing: '0.2px',
                          }}
                        >
                          <span>{dept.name}</span>
                          <span
                            style={{
                              fontSize: Math.max(11, sz(layout.deptFont - 4.5)),
                              background: 'rgba(255,255,255,0.22)',
                              padding: '2px 10px',
                              borderRadius: 999,
                              fontWeight: 700,
                            }}
                          >
                            {dept.doctors.length} জন
                          </span>
                        </div>

                        {/* Doctors inside Department Card */}
                        <div>
                          {dept.doctors.map((doc, dIdx) => (
                            <div
                              key={doc.id}
                              style={{
                                padding: layout.docPad,
                                borderTop: dIdx === 0 ? 'none' : '1.5px dashed #dce6f1',
                                borderLeft: `${layout.borderLeft}px solid ${accent}`,
                                textAlign: 'left',
                              }}
                            >
                              <div
                                style={{
                                  fontSize: sz(layout.nameSize),
                                  fontWeight: 800,
                                  color: '#0b356b',
                                  lineHeight: 1.22,
                                }}
                              >
                                {doc.name}
                              </div>

                              {doc.quals && (
                                <div
                                  style={{
                                    fontSize: sz(layout.qualsSize),
                                    color: '#334155',
                                    lineHeight: 1.38,
                                    marginTop: 3,
                                    fontWeight: 500,
                                  }}
                                >
                                  {doc.quals}
                                </div>
                              )}

                              {(doc.specialty || doc.spec) && (
                                <div
                                  style={{
                                    fontSize: sz(layout.specSize),
                                    fontWeight: 700,
                                    color: accent,
                                    lineHeight: 1.3,
                                    marginTop: 3,
                                  }}
                                >
                                  {doc.specialty || doc.spec}
                                </div>
                              )}

                              {(doc.workplace || doc.inst) && (
                                <div
                                  style={{
                                    fontSize: sz(layout.workSize),
                                    color: '#475569',
                                    lineHeight: 1.32,
                                    marginTop: 2.5,
                                    fontWeight: 500,
                                  }}
                                >
                                  {doc.workplace || doc.inst}
                                </div>
                              )}

                              {Array.isArray(doc.timeSlots) && doc.timeSlots.length > 0 && (
                                <div
                                  style={{
                                    marginTop: 7,
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    gap: 6,
                                  }}
                                >
                                  {doc.timeSlots.map((slot, sIdx) => (
                                    <span
                                      key={sIdx}
                                      style={{
                                        display: 'inline-block',
                                        background: '#fef3c7',
                                        border: '1.5px solid #fcd34d',
                                        color: '#92400e',
                                        fontSize: sz(layout.timeSize),
                                        fontWeight: 800,
                                        padding: layout.timePad,
                                        borderRadius: 999,
                                      }}
                                    >
                                      ⏱ সাক্ষাতের সময়: {slot.start} - {slot.end}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* 3. HIGH-CONVERTING PREMIUM CTA FOOTER (Hotline + Website + QR) */}
            <div
              style={{
                background: 'linear-gradient(135deg, #09264a 0%, #0f447a 58%, #0d7a72 100%)',
                borderTop: '4px solid #2dd4bf',
                padding: '16px 28px 14px',
                color: '#ffffff',
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 18,
                }}
              >
                {/* Left: Hotline Numbers */}
                <div style={{ flex: 1.25, textAlign: 'left' }}>
                  <div
                    style={{
                      fontSize: 16,
                      fontWeight: 700,
                      color: '#5eead4',
                      marginBottom: 8,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <Phone size={16} color="#5eead4" />
                    <span>সিরিয়াল এবং তথ্যের জন্য কল করুন</span>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    {phones.slice(0, 2).map((p, idx) => (
                      <div
                        key={idx}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 8,
                          background: '#ffffff',
                          color: '#0b2e59',
                          padding: '8px 16px',
                          borderRadius: 12,
                          fontSize: 22,
                          fontWeight: 800,
                          letterSpacing: '0.4px',
                          boxShadow: '0 4px 14px rgba(0,0,0,0.2)',
                        }}
                      >
                        <Phone size={18} color="#0d9488" />
                        <span>{p}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right: Website Card + Scannable QR */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    background: 'rgba(255, 255, 255, 0.12)',
                    border: '1.5px solid rgba(255, 255, 255, 0.28)',
                    borderRadius: 16,
                    padding: '10px 14px',
                  }}
                >
                  <div style={{ textAlign: 'right' }}>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 700,
                        color: '#fef08a',
                        marginBottom: 3,
                      }}
                    >
                      অনলাইনে সিরিয়াল দিতে ভিজিট করুন
                    </div>
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: 18,
                        fontWeight: 800,
                        color: '#ffffff',
                      }}
                    >
                      <Globe size={16} color="#5eead4" />
                      <span>doctors.alafiyahhospital.com</span>
                    </div>
                    <div
                      style={{
                        fontSize: 13,
                        color: '#cbd5e1',
                        marginTop: 2,
                        fontWeight: 600,
                      }}
                    >
                      ওয়েবসাইট: alafiyahhospital.com
                    </div>
                  </div>

                  {qrDataUrl && (
                    <div
                      style={{
                        background: '#ffffff',
                        padding: 5,
                        borderRadius: 10,
                        textAlign: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <img
                        src={qrDataUrl}
                        alt="QR Code"
                        style={{ width: 68, height: 68, display: 'block' }}
                      />
                      <div
                        style={{
                          fontSize: 9.5,
                          fontWeight: 800,
                          color: '#0b2e59',
                          marginTop: 2,
                        }}
                      >
                        স্ক্যান করুন
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom Micro Strip */}
              <div
                style={{
                  marginTop: 10,
                  paddingTop: 8,
                  borderTop: '1px solid rgba(255,255,255,0.16)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: 13,
                  color: '#cbd5e1',
                  fontWeight: 600,
                }}
              >
                <span>📍 বাকলিয়া এক্সেস রোড, বাকলিয়া, চট্টগ্রাম</span>
                <span>আধুনিক প্যাথলজি, এক্স-রে, আল্ট্রাসনোগ্রাফি, ইসিজি ও ইকো সেবা</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
