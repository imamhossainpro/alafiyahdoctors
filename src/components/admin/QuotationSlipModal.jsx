// src/components/admin/QuotationSlipModal.jsx
// ==================================================
// 🧾 Official Al-Afiyah Lab Quotation Slip Preview & Export Modal
// ==================================================
// ✅ 1-Click Copy Image (Ctrl+V directly into WhatsApp Web!)
// ✅ 1-Click Download PNG (2x Retina Crisp)
// ✅ 1-Click Save PDF (Direct A4 Download via jsPDF)
// ✅ 1-Click Print (Official A4 Color Letterhead)
// ==================================================
import React, { useMemo, useRef, useState } from 'react';
import {
  X,
  Image as ImageIcon,
  Download,
  FileDown,
  Printer,
  Check,
  Loader2,
  Phone,
  Mail,
  MapPin,
} from 'lucide-react';

function formatMoneyDecimal(n) {
  const num = Number(n) || 0;
  return num.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

// Deterministic vector barcode bars for crisp 600-DPI print & PNG
function getBarcodeBars(code = 'QT2612290001') {
  const text = String(code || 'AL-AFIYAH').toUpperCase();
  const bars = [];
  let x = 4;
  bars.push({ x, w: 2 }); x += 4;
  bars.push({ x, w: 1 }); x += 2.5;
  bars.push({ x, w: 2 }); x += 4;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text.charCodeAt(i);
    for (let b = 0; b < 5; b += 1) {
      const bit = (ch >> b) & 1;
      const w = bit ? 2.2 : 1.1;
      const gap = (ch + b) % 2 === 0 ? 1.4 : 2.1;
      bars.push({ x, w });
      x += w + gap;
    }
  }

  bars.push({ x, w: 2 }); x += 3.5;
  bars.push({ x, w: 1 }); x += 2.5;
  bars.push({ x, w: 2.2 }); x += 6;

  return { bars, totalWidth: Math.ceil(x) };
}

export default function QuotationSlipModal({
  open,
  onClose,
  quoteNo: propQuoteNo = '',
  computedRows = [],
  totals = {},
  patientName = '',
  patientPhone = '',
  doctorName = '',
  prepNote = '',
  preparedBy = 'Al-Afiyah Desk',
}) {
  const sheetRef = useRef(null);
  const [busyAction, setBusyAction] = useState(''); // 'copy' | 'png' | 'pdf' | ''
  const [toast, setToast] = useState(null); // { type: 'ok' | 'err', text: string }

  // Freeze quote metadata when modal opens
  const meta = useMemo(() => {
    if (!open) return null;
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, '0');
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const yyyy = now.getFullYear();
    const yy = String(yyyy).slice(-2);
    const monthsShort = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const dateDdMmYyyy = `${dd}/${mm}/${yyyy}`;
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    const stampDateTime = `${dd}-${monthsShort[now.getMonth()]}-${yy} ${timeStr}`;
    const quoteNo =
      String(propQuoteNo || '').trim() ||
      `QT${yy}${mm}${dd}${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`;
    return { dateDdMmYyyy, stampDateTime, quoteNo, barcode: getBarcodeBars(quoteNo) };
  }, [open, propQuoteNo]);

  if (!open || !meta) return null;

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  };

  const captureSheetCanvas = async () => {
    const el = sheetRef.current;
    if (!el) throw new Error('স্লিপ পাওয়া যায়নি');
    const { default: html2canvas } = await import('html2canvas');
    // Ensure fonts & images are ready
    if (document.fonts?.ready) {
      await document.fonts.ready.catch(() => {});
    }
    return html2canvas(el, {
      scale: 2,
      useCORS: true,
      allowTaint: false,
      backgroundColor: '#ffffff',
      logging: false,
      width: el.offsetWidth,
      height: el.offsetHeight,
      windowWidth: Math.max(el.offsetWidth + 40, 860),
    });
  };

  const handleCopyImage = async () => {
    setBusyAction('copy');
    try {
      const canvas = await captureSheetCanvas();
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png', 1.0));
      if (!blob) throw new Error('ইমেজ তৈরি করা যায়নি');

      if (navigator.clipboard && typeof window.ClipboardItem !== 'undefined') {
        await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blob })]);
        showToast('ok', '✅ ইমেজ কপি হয়েছে! এখন WhatsApp-এ গিয়ে Ctrl+V করে পাঠিয়ে দিন।');
      } else {
        // Fallback: auto-download PNG if browser doesn't support ClipboardItem
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Al-Afiyah-Quotation-${meta.quoteNo}.png`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast('ok', 'আপনার ব্রাউজারে সরাসরি ইমেজ কপি সাপোর্ট নেই — PNG ফাইল ডাউনলোড করা হয়েছে।');
      }
    } catch (err) {
      showToast('err', err?.message || 'ইমেজ কপি করা যায়নি। PNG ডাউনলোড চেষ্টা করুন।');
    } finally {
      setBusyAction('');
    }
  };

  const handleDownloadPng = async () => {
    setBusyAction('png');
    try {
      const canvas = await captureSheetCanvas();
      const dataUrl = canvas.toDataURL('image/png', 1.0);
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `Al-Afiyah-Quotation-${meta.quoteNo}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      showToast('ok', '✅ PNG ইমেজ ডাউনলোড হয়েছে!');
    } catch (err) {
      showToast('err', err?.message || 'PNG ডাউনলোড করা যায়নি।');
    } finally {
      setBusyAction('');
    }
  };

  const handleSavePdf = async () => {
    setBusyAction('pdf');
    try {
      const canvas = await captureSheetCanvas();
      const { jsPDF } = await import('jspdf');
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 8;
      const availW = pageW - margin * 2;
      const availH = pageH - margin * 2;

      let drawW = availW;
      let drawH = (canvas.height * drawW) / canvas.width;
      if (drawH > availH) {
        drawH = availH;
        drawW = (canvas.width * drawH) / canvas.height;
      }
      const x = (pageW - drawW) / 2;
      const y = margin;

      const imgData = canvas.toDataURL('image/png', 1.0);
      pdf.addImage(imgData, 'PNG', x, y, drawW, drawH, undefined, 'FAST');
      pdf.save(`Al-Afiyah-Quotation-${meta.quoteNo}.pdf`);
      showToast('ok', '✅ A4 PDF ফাইল সেভ হয়েছে!');
    } catch (err) {
      showToast('err', err?.message || 'PDF তৈরি করা যায়নি।');
    } finally {
      setBusyAction('');
    }
  };

  const handlePrint = () => {
    const el = sheetRef.current;
    if (!el) return;
    const win = window.open('', '_blank', 'width=860,height=980');
    if (!win) {
      showToast('err', 'পপ-আপ ব্লক করা আছে — অনুগ্রহ করে ব্রাউজারে পপ-আপ অ্যালাউ করুন।');
      return;
    }
    const origin = window.location.origin || 'https://doctors.alafiyahhospital.com';
    const clonedHtml = el.outerHTML.replace(/src="\/logo\.png"/g, `src="${origin}/logo.png"`);
    win.document.write(`<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="UTF-8" />
  <title>Al-Afiyah Lab Quotation ${meta.quoteNo}</title>
  <style>
    @page { size: A4 portrait; margin: 8mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body { margin: 0; padding: 0; background: #ffffff; font-family: 'Segoe UI', 'Noto Sans Bengali', 'Hind Siliguri', Arial, sans-serif; }
    #afiyah-quote-sheet { width: 100% !important; max-width: 100% !important; box-shadow: none !important; border: none !important; min-height: 277mm !important; }
  </style>
</head>
<body>
  ${clonedHtml}
  <script>
    window.onload = function () {
      setTimeout(function () { window.print(); }, 250);
    };
  </script>
</body>
</html>`);
    win.document.close();
  };

  const isBusy = Boolean(busyAction);

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(15, 23, 42, 0.72)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        overflowY: 'auto',
        padding: '16px 12px 32px',
      }}
    >
      {/* Sticky Top Action Bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 10,
          width: '100%',
          maxWidth: 820,
          background: '#0f2942',
          color: '#fff',
          borderRadius: 14,
          padding: '11px 14px',
          marginBottom: 14,
          boxShadow: '0 10px 28px rgba(0,0,0,0.3)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, fontWeight: 800 }}>
          <span>🧾 Al-Afiyah Official Lab Quotation</span>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: '#99f6e4',
              background: 'rgba(255,255,255,0.12)',
              padding: '2px 8px',
              borderRadius: 999,
            }}
          >
            {meta.quoteNo}
          </span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, alignItems: 'center' }}>
          <button
            type="button"
            disabled={isBusy}
            onClick={handleCopyImage}
            style={actionBtn('#16a34a', '#ffffff', isBusy)}
          >
            {busyAction === 'copy' ? <Loader2 size={14} className="spin" /> : <ImageIcon size={14} />}
            {busyAction === 'copy' ? 'কপি হচ্ছে...' : 'ইমেজ কপি'}
          </button>

          <button
            type="button"
            disabled={isBusy}
            onClick={handleDownloadPng}
            style={actionBtn('#0284c7', '#ffffff', isBusy)}
          >
            {busyAction === 'png' ? <Loader2 size={14} /> : <Download size={14} />}
            {busyAction === 'png' ? 'PNG হচ্ছে...' : 'PNG ডাউনলোড'}
          </button>

          <button
            type="button"
            disabled={isBusy}
            onClick={handleSavePdf}
            style={actionBtn('#0d7c73', '#ffffff', isBusy)}
          >
            {busyAction === 'pdf' ? <Loader2 size={14} /> : <FileDown size={14} />}
            {busyAction === 'pdf' ? 'PDF হচ্ছে...' : 'PDF সেভ'}
          </button>

          <button
            type="button"
            disabled={isBusy}
            onClick={handlePrint}
            style={actionBtn('#ffffff', '#0f2942', isBusy)}
          >
            <Printer size={14} /> প্রিন্ট
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            style={{
              width: 32,
              height: 32,
              borderRadius: 999,
              border: '1px solid rgba(255,255,255,0.25)',
              background: 'rgba(255,255,255,0.1)',
              color: '#fff',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Status Toast */}
      {toast && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            width: '100%',
            maxWidth: 820,
            marginBottom: 12,
            padding: '10px 14px',
            borderRadius: 10,
            background: toast.type === 'ok' ? '#dcfce7' : '#fee2e2',
            color: toast.type === 'ok' ? '#166534' : '#991b1b',
            border: `1px solid ${toast.type === 'ok' ? '#86efac' : '#fca5a5'}`,
            fontSize: 13,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          {toast.type === 'ok' && <Check size={16} />}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Horizontally scrollable frame so A4 sheet never squishes on small screens */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 820,
          overflowX: 'auto',
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        {/* OFFICIAL AL-AFIYAH QUOTATION SHEET (Captured 1:1 by html2canvas, jsPDF, and Print) */}
        <div
          id="afiyah-quote-sheet"
          ref={sheetRef}
          style={{
            position: 'relative',
            width: 790,
            minWidth: 790,
            minHeight: 980,
            background: '#ffffff',
            border: '1px solid #cbd5e1',
            boxShadow: '0 14px 36px rgba(15, 23, 42, 0.22)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            fontFamily: "'Segoe UI', 'Noto Sans Bengali', 'Hind Siliguri', Arial, sans-serif",
            color: '#0f172a',
          }}
        >
          {/* Top Official Dual-Tone Angled Ribbon (SVG for 100% html2canvas & print fidelity) */}
          <svg
            viewBox="0 0 800 16"
            preserveAspectRatio="none"
            style={{ width: '100%', height: 15, display: 'block', flexShrink: 0 }}
          >
            <rect x="0" y="0" width="800" height="16" fill="#0099d8" />
            <polygon points="0,0 512,0 492,16 0,16" fill="#22356b" />
          </svg>

          {/* Official Letterhead */}
          <div
            style={{
              background: 'linear-gradient(180deg, #edf5fa 0%, #f5f9fc 100%)',
              borderBottom: '1.5px solid #cbd5e1',
              padding: '15px 26px 13px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
              <img
                src="/logo.png"
                alt="Al-Afiyah Hospital Logo"
                crossOrigin="anonymous"
                style={{ width: 66, height: 66, objectFit: 'contain', flexShrink: 0 }}
              />
              <div>
                <div
                  style={{
                    fontFamily: "Georgia, 'Times New Roman', serif",
                    fontSize: 31,
                    fontWeight: 800,
                    letterSpacing: '1.2px',
                    lineHeight: 1.05,
                    color: '#22356b',
                  }}
                >
                  AL-AFIYAH
                </div>
                <div
                  style={{
                    fontSize: 11.5,
                    fontWeight: 800,
                    letterSpacing: '0.75px',
                    color: '#0284c7',
                    marginTop: 3,
                    textTransform: 'uppercase',
                  }}
                >
                  HOSPITAL &amp; DIAGNOSTIC CENTRE LIMITED
                </div>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 5,
                fontSize: 11.5,
                color: '#1e293b',
                fontWeight: 600,
                flexShrink: 0,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <span style={iconBoxStyle}>
                  <Phone size={10} color="#fff" />
                </span>
                <span>01898 792 305, 01886 776 512</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <span style={iconBoxStyle}>
                  <Mail size={10} color="#fff" />
                </span>
                <span>alafiyahhospital@gmail.com</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 7 }}>
                <span style={{ ...iconBoxStyle, marginTop: 1 }}>
                  <MapPin size={10} color="#fff" />
                </span>
                <span style={{ lineHeight: 1.35 }}>
                  Bakolia Access Road,
                  <br />
                  Bakolia, Chattogram.
                </span>
              </div>
            </div>
          </div>

          {/* Body with Official Center Logo Watermark */}
          <div
            style={{
              position: 'relative',
              flex: 1,
              padding: '14px 26px 18px',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <img
              src="/logo.png"
              alt=""
              crossOrigin="anonymous"
              style={{
                position: 'absolute',
                top: '52%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: 330,
                height: 330,
                objectFit: 'contain',
                opacity: 0.055,
                pointerEvents: 'none',
                zIndex: 0,
              }}
            />

            <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', flex: 1 }}>
              {/* Title Bar */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr auto 1fr',
                  alignItems: 'center',
                  marginBottom: 10,
                }}
              >
                <div
                  style={{
                    gridColumn: 2,
                    fontSize: 15,
                    fontWeight: 800,
                    letterSpacing: '1px',
                    color: '#0f172a',
                    textTransform: 'uppercase',
                    borderBottom: '2px solid #22356b',
                    paddingBottom: 2,
                  }}
                >
                  LAB QUOTATION / ESTIMATE
                </div>
                <div
                  style={{
                    gridColumn: 3,
                    justifySelf: 'end',
                    fontSize: 11,
                    fontWeight: 700,
                    color: '#475569',
                    background: '#f1f5f9',
                    border: '1px solid #cbd5e1',
                    padding: '2px 9px',
                    borderRadius: 999,
                  }}
                >
                  PATIENT COPY
                </div>
              </div>

              {/* Metadata & Vector Barcode */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 16,
                  paddingBottom: 10,
                  borderBottom: '1.5px solid #94a3b8',
                  marginBottom: 10,
                }}
              >
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 5, fontSize: 12.5 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18 }}>
                    <span>
                      <strong style={{ color: '#334155' }}>Quote No. :</strong>{' '}
                      <strong style={{ color: '#22356b', letterSpacing: '0.3px' }}>{meta.quoteNo}</strong>
                    </span>
                    <span>
                      <strong style={{ color: '#334155' }}>Date :</strong>{' '}
                      <strong>{meta.dateDdMmYyyy}</strong>
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18 }}>
                    <span>
                      <strong style={{ color: '#334155' }}>Name :</strong>{' '}
                      <strong>{patientName.trim() || '—'}</strong>
                    </span>
                    <span>
                      <strong style={{ color: '#334155' }}>Contact No. :</strong>{' '}
                      <strong>{patientPhone.trim() || '—'}</strong>
                    </span>
                  </div>
                  {doctorName.trim() && (
                    <div>
                      <strong style={{ color: '#334155' }}>Refd. By :</strong>{' '}
                      <strong>{doctorName.trim()}</strong>
                    </div>
                  )}
                </div>

                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <svg
                    viewBox={`0 0 ${meta.barcode.totalWidth} 30`}
                    width="175"
                    height="30"
                    preserveAspectRatio="none"
                    style={{ display: 'block', marginLeft: 'auto' }}
                  >
                    {meta.barcode.bars.map((b, idx) => (
                      <rect key={idx} x={b.x} y={0} width={b.w} height={30} fill="#0f172a" />
                    ))}
                  </svg>
                  <div style={{ fontSize: 10.5, fontWeight: 700, color: '#334155', marginTop: 3, letterSpacing: '0.3px' }}>
                    {meta.stampDateTime}
                  </div>
                </div>
              </div>

              {/* Official Tests Table */}
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5, marginBottom: 14 }}>
                <thead>
                  <tr style={{ background: 'rgba(237, 245, 250, 0.85)', borderBottom: '1.5px solid #22356b' }}>
                    <th style={{ textAlign: 'center', padding: '7px 5px', width: 38, fontSize: 12, fontWeight: 800, color: '#1e293b' }}>S.N</th>
                    <th style={{ textAlign: 'left', padding: '7px 6px', width: 78, fontSize: 12, fontWeight: 800, color: '#1e293b' }}>Code</th>
                    <th style={{ textAlign: 'left', padding: '7px 6px', fontSize: 12, fontWeight: 800, color: '#1e293b' }}>Test Name</th>
                    <th style={{ textAlign: 'center', padding: '7px 5px', width: 36, fontSize: 12, fontWeight: 800, color: '#1e293b' }}>Qty</th>
                    <th style={{ textAlign: 'right', padding: '7px 6px', width: 88, fontSize: 12, fontWeight: 800, color: '#1e293b' }}>Rate (TK.)</th>
                    <th style={{ textAlign: 'center', padding: '7px 5px', width: 58, fontSize: 12, fontWeight: 800, color: '#1e293b' }}>Disc.</th>
                    <th style={{ textAlign: 'right', padding: '7px 6px', width: 92, fontSize: 12, fontWeight: 800, color: '#1e293b' }}>Net (TK.)</th>
                  </tr>
                </thead>
                <tbody>
                  {computedRows.map((it, i) => (
                    <tr key={it.uid || i} style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={{ padding: '6.5px 5px', textAlign: 'center', fontSize: 11.5, color: '#475569', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                        {String(i + 1).padStart(2, '0')}
                      </td>
                      <td style={{ padding: '6.5px 6px', fontFamily: "Consolas, 'Courier New', monospace", fontSize: 11.5, color: '#1e293b', fontWeight: 700 }}>
                        {it.code || '—'}
                      </td>
                      <td style={{ padding: '6.5px 6px', fontWeight: 700, color: '#0f172a' }}>
                        <span>{it.name}</span>
                        {it.govtFixed && (
                          <span
                            style={{
                              display: 'inline-block',
                              marginLeft: 6,
                              padding: '1px 6px',
                              fontSize: 10,
                              fontWeight: 700,
                              color: '#475569',
                              background: '#f1f5f9',
                              border: '1px solid #cbd5e1',
                              borderRadius: 4,
                            }}
                          >
                            Govt. Fixed
                          </span>
                        )}
                        {it.fasting && (
                          <span
                            style={{
                              display: 'inline-block',
                              marginLeft: 5,
                              padding: '1px 6px',
                              fontSize: 10,
                              fontWeight: 700,
                              color: '#92400e',
                              background: '#fef3c7',
                              border: '1px solid #fde68a',
                              borderRadius: 4,
                            }}
                          >
                            Fasting
                          </span>
                        )}
                      </td>
                      <td style={{ padding: '6.5px 6px', textAlign: 'center', color: '#334155', fontWeight: 600 }}>1</td>
                      <td style={{ padding: '6.5px 6px', textAlign: 'right', fontVariantNumeric: 'tabular-nums', color: '#334155', fontWeight: 600 }}>
                        {formatMoneyDecimal(it.rate)}
                      </td>
                      <td style={{ padding: '6.5px 6px', textAlign: 'center', fontWeight: 700, color: it.govtFixed ? '#64748b' : '#b45309' }}>
                        {it.govtFixed ? 'Fixed' : `${it.rowPct}%`}
                      </td>
                      <td style={{ padding: '6.5px 6px', textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontWeight: 800, color: '#0f172a' }}>
                        {formatMoneyDecimal(it.rowNet)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Split Summary Section */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1.2fr 0.95fr',
                  gap: 22,
                  alignItems: 'start',
                  borderTop: '1.5px solid #94a3b8',
                  paddingTop: 12,
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12 }}>
                  <div>
                    <strong style={{ color: '#334155' }}>Total Tests :</strong>{' '}
                    <span style={{ fontWeight: 700 }}>{computedRows.length}টি পরীক্ষা</span>
                  </div>
                  <div>
                    <strong style={{ color: '#334155' }}>Discount Policy :</strong>{' '}
                    <span style={{ fontWeight: 700 }}>
                      {totals.effectiveDiscountLabel}
                      {totals.flatAmt > 0 ? ` + ৳${Math.round(totals.flatAmt)} অতিরিক্ত ছাড়` : ''}
                    </span>
                  </div>
                  <div>
                    <strong style={{ color: '#334155' }}>Home Sample :</strong>{' '}
                    <span style={{ fontWeight: 700 }}>01898-792305 (বাসা থেকে নমুনা সংগ্রহ)</span>
                  </div>

                  <div style={{ margin: '4px 0 2px' }}>
                    <span
                      style={{
                        display: 'inline-block',
                        padding: '5px 16px',
                        border: '2px solid #22356b',
                        background: '#eef5fa',
                        color: '#22356b',
                        fontSize: 13,
                        fontWeight: 800,
                        letterSpacing: '1.2px',
                        textTransform: 'uppercase',
                        borderRadius: 4,
                      }}
                    >
                      LAB ESTIMATE
                    </span>
                  </div>

                  {prepNote && (
                    <div
                      style={{
                        padding: '9px 11px',
                        background: '#f8fafc',
                        border: '1px solid #cbd5e1',
                        borderLeft: '3.5px solid #0284c7',
                        borderRadius: 6,
                        fontSize: 11.5,
                        lineHeight: 1.55,
                        color: '#1e293b',
                      }}
                    >
                      <strong style={{ color: '#22356b' }}>পরীক্ষার প্রস্তুতি:</strong> {prepNote}
                    </div>
                  )}
                </div>

                <div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5 }}>
                    <tbody>
                      <tr>
                        <td style={{ padding: '6px 4px', borderBottom: '1px solid #cbd5e1', fontWeight: 700, color: '#334155' }}>
                          Sub Total Tk.
                        </td>
                        <td style={{ padding: '6px 4px', borderBottom: '1px solid #cbd5e1', textAlign: 'right', fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>
                          {formatMoneyDecimal(totals.subtotal)}
                        </td>
                      </tr>
                      <tr>
                        <td style={{ padding: '6px 4px', borderBottom: '1px solid #cbd5e1', fontWeight: 700, color: '#334155' }}>
                          (-) Discount Tk.
                        </td>
                        <td style={{ padding: '6px 4px', borderBottom: '1px solid #cbd5e1', textAlign: 'right', fontWeight: 800, color: '#b45309', fontVariantNumeric: 'tabular-nums' }}>
                          {formatMoneyDecimal(totals.totalDiscount)}
                        </td>
                      </tr>
                      <tr style={{ background: '#edf5fa' }}>
                        <td
                          style={{
                            padding: '9px 6px',
                            fontSize: 15,
                            fontWeight: 800,
                            color: '#22356b',
                            borderTop: '2px solid #22356b',
                            borderBottom: '2px solid #22356b',
                          }}
                        >
                          Net Payable Tk.
                        </td>
                        <td
                          style={{
                            padding: '9px 6px',
                            textAlign: 'right',
                            fontSize: 16.5,
                            fontWeight: 800,
                            color: '#0d7c73',
                            fontVariantNumeric: 'tabular-nums',
                            borderTop: '2px solid #22356b',
                            borderBottom: '2px solid #22356b',
                          }}
                        >
                          {formatMoneyDecimal(totals.netPayable)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                  <div style={{ marginTop: 6, fontSize: 11, color: '#64748b', textAlign: 'right', fontWeight: 600 }}>
                    * এটি একটি সম্ভাব্য বিল কোটেশন (Final bill may vary if extra sample/tube is required)
                  </div>
                </div>
              </div>

              {/* Signature & Print Meta Row */}
              <div
                style={{
                  marginTop: 'auto',
                  paddingTop: 22,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-end',
                  gap: 12,
                  fontSize: 11,
                  color: '#475569',
                }}
              >
                <div>
                  <div
                    style={{
                      display: 'inline-block',
                      border: '1px solid #cbd5e1',
                      borderRadius: 5,
                      padding: '5px 10px',
                      background: '#f8fafc',
                      fontSize: 11.5,
                    }}
                  >
                    Prepared By: <strong style={{ color: '#0f172a' }}>{preparedBy}</strong>
                  </div>
                  <div style={{ marginTop: 6, fontWeight: 700, color: '#1e293b' }}>
                    Thank you for choosing Al-Afiyah Hospital
                  </div>
                  <div style={{ marginTop: 2 }}>Printed On: {meta.stampDateTime}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 700, color: '#22356b' }}>Al-Afiyah Digital Lab Desk</div>
                  <div>doctors.alafiyahhospital.com</div>
                </div>
              </div>
            </div>
          </div>

          {/* Official Bengali Delivery Notice */}
          <div
            style={{
              background: '#f8fafc',
              borderTop: '1px solid #cbd5e1',
              padding: '10px 26px 11px',
              fontSize: 10.8,
              lineHeight: 1.55,
              color: '#334155',
            }}
          >
            রিপোর্ট ডেলিভারির সময় রাত ৮টা (দুপুর ১টার মধ্যে পরীক্ষার স্যাম্পল প্রদান করলে একই দিন রাত ৮টায় রিপোর্ট পাওয়া যাবে)। বিশেষ কিছু পরীক্ষার ক্ষেত্রে সময় আরো বেশি লাগতে পারে। যান্ত্রিক গোলযোগ এবং অনাকাঙ্ক্ষিত সমস্যার জন্য রিপোর্ট ডেলিভারির সময় পরিবর্তন হতে পারে।
            <br />
            অনলাইন সিরিয়াল ও তথ্যের জন্য ভিজিট করুন: <strong style={{ color: '#22356b' }}>doctors.alafiyahhospital.com</strong> • ওয়েবসাইট: <strong style={{ color: '#22356b' }}>www.alafiyahhospital.com</strong>
          </div>

          {/* Bottom Official Dual-Tone Angled Ribbon */}
          <svg
            viewBox="0 0 800 12"
            preserveAspectRatio="none"
            style={{ width: '100%', height: 11, display: 'block', flexShrink: 0 }}
          >
            <rect x="0" y="0" width="800" height="12" fill="#22356b" />
            <polygon points="0,0 280,0 264,12 0,12" fill="#0099d8" />
          </svg>
        </div>
      </div>
    </div>
  );
}

const iconBoxStyle = {
  width: 16,
  height: 16,
  borderRadius: 3,
  background: '#22356b',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
};

function actionBtn(bg, color, disabled) {
  return {
    padding: '7px 12px',
    borderRadius: 999,
    border: 'none',
    background: bg,
    color,
    fontSize: 12,
    fontWeight: 800,
    cursor: disabled ? 'wait' : 'pointer',
    opacity: disabled ? 0.65 : 1,
    display: 'inline-flex',
    alignItems: 'center',
    gap: 5,
    fontFamily: 'inherit',
  };
}
