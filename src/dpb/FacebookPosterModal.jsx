// src/dpb/FacebookPosterModal.jsx
// ==================================================
// 📱 Next-Level Professional Facebook Content Poster Generator (1080×1350 · 4:5 Portrait)
// ==================================================
// ✅ Agency-grade deep-navy & medical-teal poster layout designed for Facebook & Instagram Feed
// ✅ Auto-balanced 3-column department cards (zero vertical gaps) + dynamic font scaling
// ✅ Prominent serial hotline numbers, website links & scannable QR code
// ✅ 1-Click HD PNG Download (2160×2700px @ 2x) + Ready-to-Paste Bengali Facebook Caption
// ==================================================
import { useState, useEffect, useRef, useMemo } from 'react';
import { X, Download, Copy, Check, Loader2, Sparkles, Phone, Globe, MapPin } from 'lucide-react';
import { distributeDepartmentsIntoColumns, getPosterDensityClass } from './utils';

const CANVAS_WIDTH = 1080;
const CANVAS_HEIGHT = 1350;

const DENSITY_STYLES = {
  'poster-density-spacious': {
    headerPad: '26px 34px 22px',
    titleSize: 38,
    bodyPad: '22px 26px',
    colGap: 18,
    cardGap: 16,
    deptFont: 18,
    deptPad: '9px 14px',
    docPad: '11px 14px',
    nameSize: 21,
    qualsSize: 12.5,
    specSize: 14.5,
    workSize: 12.2,
    timeSize: 12.5,
    timePad: '4px 12px',
  },
  'poster-density-standard': {
    headerPad: '22px 32px 18px',
    titleSize: 35,
    bodyPad: '18px 22px',
    colGap: 15,
    cardGap: 12,
    deptFont: 16,
    deptPad: '7px 12px',
    docPad: '8.5px 12px',
    nameSize: 18.5,
    qualsSize: 11.2,
    specSize: 13,
    workSize: 11,
    timeSize: 11.5,
    timePad: '3px 10px',
  },
  'poster-density-compact': {
    headerPad: '18px 28px 15px',
    titleSize: 32,
    bodyPad: '14px 18px',
    colGap: 13,
    cardGap: 9,
    deptFont: 14.5,
    deptPad: '6px 10px',
    docPad: '6.5px 10px',
    nameSize: 16.5,
    qualsSize: 10.2,
    specSize: 11.8,
    workSize: 10,
    timeSize: 10.5,
    timePad: '2.5px 9px',
  },
  'poster-density-dense': {
    headerPad: '16px 24px 13px',
    titleSize: 29,
    bodyPad: '12px 14px',
    colGap: 10,
    cardGap: 7,
    deptFont: 13,
    deptPad: '5px 9px',
    docPad: '5px 9px',
    nameSize: 14.8,
    qualsSize: 9.2,
    specSize: 10.6,
    workSize: 9.2,
    timeSize: 9.5,
    timePad: '2px 8px',
  },
};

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
  const [previewScale, setPreviewScale] = useState(0.5);

  const columns = useMemo(
    () => distributeDepartmentsIntoColumns(visibleDepartments, 3),
    [visibleDepartments]
  );

  const densityClass = useMemo(
    () => getPosterDensityClass(visibleDepartments),
    [visibleDepartments]
  );

  const ds = DENSITY_STYLES[densityClass] || DENSITY_STYLES['poster-density-standard'];

  const totalDoctors = useMemo(
    () => visibleDepartments.reduce((sum, d) => sum + (d.doctors?.length || 0), 0),
    [visibleDepartments]
  );

  const phones = useMemo(() => {
    const raw = Array.isArray(footer?.phones)
      ? footer.phones.filter((p) => String(p || '').trim())
      : [];
    return raw.length > 0 ? raw : ['01886 776 512', '01886 776 513'];
  }, [footer]);

  // Responsive preview scaling inside modal
  useEffect(() => {
    const calcScale = () => {
      const availW = Math.min(window.innerWidth - 48, 760);
      const availH = window.innerHeight - 210;
      const scaleW = availW / CANVAS_WIDTH;
      const scaleH = availH / CANVAS_HEIGHT;
      setPreviewScale(Math.max(0.24, Math.min(scaleW, scaleH, 0.56)));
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

      const link = document.createElement('a');
      const safeTitle = (panel?.title || panel?.name || 'alafiyah-doctors')
        .replace(/[^\u0980-\u09FFA-Za-z0-9\-_\s]/g, '')
        .trim();
      link.download = `${safeTitle || 'alafiyah'}_facebook_poster.png`;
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
    const deptNames = visibleDepartments.map((d) => d.name).filter(Boolean).join(', ');
    const caption = `🏥 ${panel?.title || 'বিশেষজ্ঞ ডাক্তার তালিকা'} — আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার

👨‍⚕️ আজকের বিভাগসমূহ (${totalDoctors} জন বিশেষজ্ঞ):
${deptNames}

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

  const panelTitle = panel?.title || panel?.name || 'বিশেষজ্ঞ ডাক্তার তালিকা';

  return (
    <div
      role="dialog"
      aria-label="ফেসবুক সোশ্যাল মিডিয়া পোস্টার প্রিভিউ"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100000,
        background: 'rgba(10, 22, 42, 0.82)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 14,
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
          maxWidth: 780,
          background: '#0f172a',
          color: '#ffffff',
          borderRadius: '16px 16px 0 0',
          padding: '12px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          flexWrap: 'wrap',
          border: '1px solid rgba(255,255,255,0.12)',
          borderBottom: 'none',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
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
            <Sparkles size={13} /> Facebook 4:5 (1080×1350 HD)
          </span>
          <span style={{ fontSize: 13.5, fontWeight: 700, color: '#e2e8f0' }}>
            সোশ্যাল মিডিয়া প্রোফেশনাল পোস্টার
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={handleCopyCaption}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 13px',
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
            {copiedCaption ? 'ক্যাপশন কপি হয়েছে!' : 'ফেসবুক ক্যাপশন কপি'}
          </button>

          <button
            type="button"
            onClick={handleDownloadFacebookPNG}
            disabled={downloading}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 16px',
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

      {/* Preview Stage */}
      <div
        style={{
          width: '100%',
          maxWidth: 780,
          background: '#1e293b',
          borderRadius: '0 0 16px 16px',
          padding: 16,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'auto',
          maxHeight: 'calc(100vh - 110px)',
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
                padding: ds.headerPad,
                color: '#ffffff',
                position: 'relative',
                overflow: 'hidden',
                flexShrink: 0,
                borderBottom: '5px solid #2dd4bf',
              }}
            >
              {/* Subtle decorative geometric rings */}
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
                      width: 58,
                      height: 58,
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
                      style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 10 }}
                    />
                  </div>
                  <div style={{ textAlign: 'left' }}>
                    <div
                      style={{
                        fontSize: 23,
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
                        fontSize: 13.5,
                        fontWeight: 500,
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
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#5eead4' }}>
                    ● অনলাইন সিরিয়াল চালু
                  </div>
                  <div style={{ fontSize: 14.5, fontWeight: 800, color: '#ffffff', marginTop: 1 }}>
                    মোট {totalDoctors} জন বিশেষজ্ঞ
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
                    background: 'linear-gradient(90deg, rgba(255,255,255,0.12), rgba(255,255,255,0.22), rgba(255,255,255,0.12))',
                    border: '1px solid rgba(255,255,255,0.28)',
                    fontSize: ds.titleSize,
                    fontWeight: 800,
                    color: '#ffffff',
                    lineHeight: 1.25,
                    letterSpacing: '0.3px',
                    textShadow: '0 2px 10px rgba(0,0,0,0.22)',
                  }}
                >
                  {panelTitle}
                </div>
              </div>
            </div>

            {/* 2. BALANCED 3-COLUMN ELEVATED DEPARTMENT CARDS */}
            <div
              style={{
                flex: 1,
                padding: ds.bodyPad,
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: ds.colGap,
                alignItems: 'start',
                overflow: 'hidden',
              }}
            >
              {columns.map((colDepts, colIdx) => (
                <div
                  key={colIdx}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: ds.cardGap,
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
                          borderRadius: 14,
                          border: '1px solid #dbe7f3',
                          boxShadow: '0 4px 12px rgba(15, 23, 42, 0.05)',
                          overflow: 'hidden',
                        }}
                      >
                        {/* Department Accent Header */}
                        <div
                          style={{
                            background: `linear-gradient(120deg, ${accent}, ${accent}dd)`,
                            color: '#ffffff',
                            padding: ds.deptPad,
                            fontSize: ds.deptFont,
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
                              fontSize: Math.max(10, ds.deptFont - 4),
                              background: 'rgba(255,255,255,0.22)',
                              padding: '1px 8px',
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
                                padding: ds.docPad,
                                borderTop: dIdx === 0 ? 'none' : '1px dashed #e2e8f0',
                                borderLeft: `4px solid ${accent}`,
                                textAlign: 'left',
                              }}
                            >
                              <div
                                style={{
                                  fontSize: ds.nameSize,
                                  fontWeight: 800,
                                  color: '#0f3b72',
                                  lineHeight: 1.2,
                                }}
                              >
                                {doc.name}
                              </div>

                              {doc.quals && (
                                <div
                                  style={{
                                    fontSize: ds.qualsSize,
                                    color: '#334155',
                                    lineHeight: 1.32,
                                    marginTop: 2,
                                  }}
                                >
                                  {doc.quals}
                                </div>
                              )}

                              {(doc.specialty || doc.spec) && (
                                <div
                                  style={{
                                    fontSize: ds.specSize,
                                    fontWeight: 700,
                                    color: accent,
                                    lineHeight: 1.25,
                                    marginTop: 2,
                                  }}
                                >
                                  {doc.specialty || doc.spec}
                                </div>
                              )}

                              {(doc.workplace || doc.inst) && (
                                <div
                                  style={{
                                    fontSize: ds.workSize,
                                    color: '#475569',
                                    lineHeight: 1.28,
                                    marginTop: 1.5,
                                  }}
                                >
                                  {doc.workplace || doc.inst}
                                </div>
                              )}

                              {Array.isArray(doc.timeSlots) && doc.timeSlots.length > 0 && (
                                <div
                                  style={{
                                    marginTop: 5,
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    gap: 4,
                                  }}
                                >
                                  {doc.timeSlots.map((slot, sIdx) => (
                                    <span
                                      key={sIdx}
                                      style={{
                                        display: 'inline-block',
                                        background: '#fef3c7',
                                        border: '1px solid #fde68a',
                                        color: '#92400e',
                                        fontSize: ds.timeSize,
                                        fontWeight: 700,
                                        padding: ds.timePad,
                                        borderRadius: 999,
                                      }}
                                    >
                                      ⏱ {slot.start} - {slot.end}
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
                      fontSize: 15,
                      fontWeight: 700,
                      color: '#5eead4',
                      marginBottom: 7,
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
                          padding: '7px 16px',
                          borderRadius: 12,
                          fontSize: 21,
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

                {/* Center/Right: Website Card + Scannable QR */}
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
                        fontSize: 12.5,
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
                        fontSize: 17.5,
                        fontWeight: 800,
                        color: '#ffffff',
                      }}
                    >
                      <Globe size={16} color="#5eead4" />
                      <span>doctors.alafiyahhospital.com</span>
                    </div>
                    <div
                      style={{
                        fontSize: 12.5,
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
                        style={{ width: 66, height: 66, display: 'block' }}
                      />
                      <div
                        style={{
                          fontSize: 9,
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
                  fontSize: 12.5,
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
