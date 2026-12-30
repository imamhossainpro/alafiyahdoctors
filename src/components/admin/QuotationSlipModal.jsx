// src/components/admin/QuotationSlipModal.jsx
// ==================================================
// 🧾 Official Al-Afiyah Lab Quotation Slip Preview & Export Modal
// ==================================================
// ✅ 1-Click Copy Image (Ctrl+V directly into WhatsApp Web!)
// ✅ 1-Click Download PNG (2x Retina Crisp)
// ✅ 1-Click Save PDF (Direct A5 Download via jsPDF)
// ✅ 1-Click Print (Official A5 Color Letterhead)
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
  MapPin,
  Home,
  Stethoscope,
} from 'lucide-react';
import { isFastingTest } from '../../utils/labConsumables';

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
      windowWidth: Math.max(el.offsetWidth + 40, 640),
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
      const targetW = 148; // A5 width (mm)
      const margin = 4;
      const drawW = targetW - margin * 2;
      const drawH = (canvas.height * drawW) / canvas.width;
      const pageH = Math.max(95, drawH + margin * 2);
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: [targetW, pageH] });

      const imgData = canvas.toDataURL('image/png', 1.0);
      pdf.addImage(imgData, 'PNG', margin, margin, drawW, drawH, undefined, 'FAST');
      pdf.save(`Al-Afiyah-Quotation-${meta.quoteNo}.pdf`);
      showToast('ok', '✅ PDF ফাইল সেভ হয়েছে!');
    } catch (err) {
      showToast('err', err?.message || 'PDF তৈরি করা যায়নি।');
    } finally {
      setBusyAction('');
    }
  };

  const handlePrint = () => {
    const el = sheetRef.current;
    if (!el) return;
    const win = window.open('', '_blank', 'width=640,height=880');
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
  <title>Al-Afiyah Lab Quotation (A5) ${meta.quoteNo}</title>
  <style>
    @page { size: A5 portrait; margin: 5mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body { margin: 0; padding: 0; background: #ffffff; font-family: 'Segoe UI', 'Noto Sans Bengali', 'Hind Siliguri', Arial, sans-serif; }
    #afiyah-quote-sheet { width: 100% !important; max-width: 100% !important; min-width: 0 !important; box-shadow: none !important; border: none !important; }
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
          maxWidth: 640,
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
            maxWidth: 640,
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

      {/* Horizontally scrollable frame so A5 sheet stays crisp on all screens */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 640,
          overflowX: 'auto',
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        {/* OFFICIAL AL-AFIYAH COMPACT AUTO-HEIGHT QUOTATION SHEET (A5 width 560px, dynamic height by test count) */}
        <div
          id="afiyah-quote-sheet"
          ref={sheetRef}
          style={{
            position: 'relative',
            width: 560,
            minWidth: 560,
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
          {/* Top Official Dual-Tone Angled Ribbon */}
          <svg
            viewBox="0 0 800 16"
            preserveAspectRatio="none"
            style={{ width: '100%', height: 9, display: 'block', flexShrink: 0 }}
          >
            <rect x="0" y="0" width="800" height="16" fill="#0099d8" />
            <polygon points="0,0 512,0 492,16 0,16" fill="#22356b" />
          </svg>

          {/* Compact High-Contrast Official Letterhead */}
          <div
            style={{
              background: 'linear-gradient(180deg, #edf5fa 0%, #f5f9fc 100%)',
              borderBottom: '1.5px solid #cbd5e1',
              padding: '9px 16px 8px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
              <img
                src="/logo.png"
                alt="Al-Afiyah Hospital Logo"
                crossOrigin="anonymous"
                style={{ width: 46, height: 46, objectFit: 'contain', flexShrink: 0 }}
              />
              <div>
                <div
                  style={{
                    fontFamily: "Georgia, 'Times New Roman', serif",
                    fontSize: 22,
                    fontWeight: 800,
                    letterSpacing: '0.7px',
                    lineHeight: 1.05,
                    color: '#22356b',
                  }}
                >
                  AL-AFIYAH
                </div>
                <div
                  style={{
                    fontSize: 9.2,
                    fontWeight: 800,
                    letterSpacing: '0.35px',
                    color: '#0284c7',
                    marginTop: 1.5,
                    textTransform: 'uppercase',
                  }}
                >
                  HOSPITAL &amp; DIAGNOSTIC CENTRE LTD.
                </div>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 3,
                fontSize: 10.8,
                color: '#0f172a',
                fontWeight: 700,
                flexShrink: 0,
                textAlign: 'right',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 4 }}>
                <span style={iconBoxStyle}>
                  <Phone size={9} color="#fff" />
                </span>
                <span>01898-792305, 01886-776512</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 4 }}>
                <span style={iconBoxStyle}>
                  <MapPin size={9} color="#fff" />
                </span>
                <span>Bakalia Access Road, Chattogram</span>
              </div>
            </div>
          </div>

          {/* Body with Official Center Logo Watermark */}
          <div
            style={{
              position: 'relative',
              padding: '9px 16px 10px',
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
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: 210,
                height: 210,
                objectFit: 'contain',
                opacity: 0.045,
                pointerEvents: 'none',
                zIndex: 0,
              }}
            />

            <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column' }}>
              {/* Clean Centered Title */}
              <div style={{ textAlign: 'center', marginBottom: 7 }}>
                <span
                  style={{
                    display: 'inline-block',
                    fontSize: 14,
                    fontWeight: 800,
                    letterSpacing: '0.9px',
                    color: '#0f172a',
                    textTransform: 'uppercase',
                    borderBottom: '2px solid #22356b',
                    paddingBottom: 1.5,
                  }}
                >
                  LAB QUOTATION
                </span>
              </div>

              {/* Clean Essential Metadata & Barcode */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 10,
                  paddingBottom: 6,
                  borderBottom: '1.5px solid #94a3b8',
                  marginBottom: 7,
                }}
              >
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2.5, fontSize: 12 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                    <span>
                      <strong style={{ color: '#334155' }}>Quote No:</strong>{' '}
                      <strong style={{ color: '#22356b' }}>{meta.quoteNo}</strong>
                    </span>
                    <span>
                      <strong style={{ color: '#334155' }}>Date:</strong>{' '}
                      <strong>{meta.dateDdMmYyyy}</strong>
                    </span>
                  </div>
                  {(patientName.trim() || patientPhone.trim()) && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                      {patientName.trim() && (
                        <span>
                          <strong style={{ color: '#334155' }}>Name:</strong>{' '}
                          <strong>{patientName.trim()}</strong>
                        </span>
                      )}
                      {patientPhone.trim() && (
                        <span>
                          <strong style={{ color: '#334155' }}>Mobile:</strong>{' '}
                          <strong>{patientPhone.trim()}</strong>
                        </span>
                      )}
                    </div>
                  )}
                  {doctorName.trim() && (
                    <div>
                      <strong style={{ color: '#334155' }}>Refd. By:</strong>{' '}
                      <strong>{doctorName.trim()}</strong>
                    </div>
                  )}
                </div>

                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <svg
                    viewBox={`0 0 ${meta.barcode.totalWidth} 28`}
                    width="120"
                    height="22"
                    preserveAspectRatio="none"
                    style={{ display: 'block', marginLeft: 'auto' }}
                  >
                    {meta.barcode.bars.map((b, idx) => (
                      <rect key={idx} x={b.x} y={0} width={b.w} height={28} fill="#0f172a" />
                    ))}
                  </svg>
                  <div style={{ fontSize: 9.5, fontWeight: 700, color: '#334155', marginTop: 1.5 }}>
                    {meta.stampDateTime}
                  </div>
                </div>
              </div>

              {/* Compact Crisp Single-Page Tests Table (No Discount % Column) */}
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5, marginBottom: 9 }}>
                <thead>
                  <tr style={{ background: '#edf5fa', borderBottom: '1.5px solid #22356b' }}>
                    <th style={{ textAlign: 'center', padding: '5.5px 4px', width: 34, fontSize: 11.5, fontWeight: 800, color: '#0f172a' }}>S.N</th>
                    <th style={{ textAlign: 'left', padding: '5.5px 5px', width: 70, fontSize: 11.5, fontWeight: 800, color: '#0f172a' }}>Code</th>
                    <th style={{ textAlign: 'left', padding: '5.5px 5px', fontSize: 11.5, fontWeight: 800, color: '#0f172a' }}>Test Name</th>
                    <th style={{ textAlign: 'right', padding: '5.5px 5px', width: 84, fontSize: 11.5, fontWeight: 800, color: '#0f172a' }}>Price (৳)</th>
                  </tr>
                </thead>
                <tbody>
                  {computedRows.map((it, i) => (
                    <tr key={it.uid || i} style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={{ padding: '4.8px 4px', textAlign: 'center', fontSize: 12, color: '#334155', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                        {String(i + 1).padStart(2, '0')}
                      </td>
                      <td style={{ padding: '4.8px 5px', fontFamily: "Consolas, 'Courier New', monospace", fontSize: 11.5, color: '#0f172a', fontWeight: 700, whiteSpace: 'nowrap' }}>
                        {it.code || '—'}
                      </td>
                      <td style={{ padding: '4.8px 5px', fontSize: 12.5, fontWeight: 700, color: '#0f172a', lineHeight: 1.25 }}>
                        <span>{it.name}</span>
                        {it.govtFixed && !it.isAutoConsumable && (
                          <span
                            style={{
                              display: 'inline-block',
                              marginLeft: 5,
                              padding: '0.5px 5px',
                              fontSize: 9.5,
                              fontWeight: 800,
                              color: '#334155',
                              background: '#f1f5f9',
                              border: '1px solid #cbd5e1',
                              borderRadius: 4,
                            }}
                          >
                            Fixed
                          </span>
                        )}
                        {isFastingTest(it) && (
                          <span
                            style={{
                              display: 'inline-block',
                              marginLeft: 5,
                              padding: '0.5px 5px',
                              fontSize: 9.5,
                              fontWeight: 800,
                              color: '#b45309',
                              background: '#fffbeb',
                              border: '1px solid #fcd34d',
                              borderRadius: 4,
                            }}
                          >
                            Fasting
                          </span>
                        )}
                      </td>
                      <td style={{ padding: '4.8px 5px', textAlign: 'right', fontSize: 12.5, fontVariantNumeric: 'tabular-nums', color: '#0f172a', fontWeight: 800 }}>
                        {formatMoneyDecimal(it.rate)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Clean Essential Summary (No % Shown Anywhere) */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: prepNote ? '1fr 0.95fr' : '1fr',
                  gap: 10,
                  alignItems: 'start',
                  borderTop: '1.5px solid #94a3b8',
                  paddingTop: 8,
                }}
              >
                {prepNote && (
                  <div
                    style={{
                      padding: '7px 10px',
                      background: '#f8fafc',
                      border: '1px solid #cbd5e1',
                      borderLeft: '3px solid #0284c7',
                      borderRadius: 6,
                      fontSize: 11,
                      lineHeight: 1.45,
                      color: '#0f172a',
                    }}
                  >
                    <strong style={{ color: '#22356b' }}>প্রস্তুতি:</strong> {prepNote}
                  </div>
                )}

                <div style={{ width: prepNote ? '100%' : 245, marginLeft: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5 }}>
                    <tbody>
                      {Number(totals.totalDiscount) > 0 && (
                        <>
                          <tr>
                            <td style={{ padding: '4.5px 5px', borderBottom: '1px solid #cbd5e1', fontWeight: 700, color: '#334155' }}>
                              Sub Total Tk.
                            </td>
                            <td style={{ padding: '4.5px 5px', borderBottom: '1px solid #cbd5e1', textAlign: 'right', fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>
                              {formatMoneyDecimal(totals.subtotal)}
                            </td>
                          </tr>
                          <tr>
                            <td style={{ padding: '4.5px 5px', borderBottom: '1px solid #cbd5e1', fontWeight: 700, color: '#334155' }}>
                              (-) Discount Tk.
                            </td>
                            <td style={{ padding: '4.5px 5px', borderBottom: '1px solid #cbd5e1', textAlign: 'right', fontWeight: 800, color: '#b45309', fontVariantNumeric: 'tabular-nums' }}>
                              {formatMoneyDecimal(totals.totalDiscount)}
                            </td>
                          </tr>
                        </>
                      )}
                      <tr style={{ background: '#edf5fa' }}>
                        <td
                          style={{
                            padding: '6.5px 6px',
                            fontSize: 14.5,
                            fontWeight: 800,
                            color: '#22356b',
                            borderTop: '2px solid #22356b',
                            borderBottom: '2px solid #22356b',
                          }}
                        >
                          সর্বমোট মূল্য (৳)
                        </td>
                        <td
                          style={{
                            padding: '6.5px 6px',
                            textAlign: 'right',
                            fontSize: 16,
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
                </div>
              </div>

              {/* 2-Column Highlight Cards: Home Sample Collection + Online Doctor Booking */}
              <div
                style={{
                  marginTop: 11,
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 8,
                }}
              >
                {/* Home Sample Collection Card */}
                <div
                  style={{
                    background: 'linear-gradient(135deg, #f0fdfa 0%, #e6f7f5 100%)',
                    border: '1px solid #99f6e4',
                    borderLeft: '3.5px solid #0d7c73',
                    borderRadius: 8,
                    padding: '7px 9px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 5,
                      fontSize: 11.8,
                      fontWeight: 800,
                      color: '#0f766e',
                      marginBottom: 2,
                    }}
                  >
                    <span
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: 5,
                        background: '#0d7c73',
                        color: '#fff',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Home size={10.5} color="#fff" />
                    </span>
                    <span>ঘরে বসেই হোম স্যাম্পল কালেকশন</span>
                  </div>
                  <div style={{ fontSize: 10.5, color: '#1e293b', lineHeight: 1.35, fontWeight: 600 }}>
                    বাসা থেকেই রক্ত ও ল্যাব পরীক্ষার স্যাম্পল কালেকশন সেবা।
                  </div>
                  <div style={{ marginTop: 3, fontSize: 11.2, fontWeight: 800, color: '#0f2942' }}>
                    📞 ০১৮৯৮-৭৯২৩০৫
                  </div>
                  <div style={{ fontSize: 9.8, fontWeight: 700, color: '#0d7c73', marginTop: 0.5 }}>
                    doctors.alafiyahhospital.com/home-sample
                  </div>
                </div>

                {/* Online Doctor Booking Card */}
                <div
                  style={{
                    background: 'linear-gradient(135deg, #eff6ff 0%, #e8f1fb 100%)',
                    border: '1px solid #bfdbfe',
                    borderLeft: '3.5px solid #22356b',
                    borderRadius: 8,
                    padding: '7px 9px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 5,
                      fontSize: 11.8,
                      fontWeight: 800,
                      color: '#22356b',
                      marginBottom: 2,
                    }}
                  >
                    <span
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: 5,
                        background: '#22356b',
                        color: '#fff',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Stethoscope size={10.5} color="#fff" />
                    </span>
                    <span>অনলাইনে ডাক্তার সিরিয়াল বুকিং</span>
                  </div>
                  <div style={{ fontSize: 10.5, color: '#1e293b', lineHeight: 1.35, fontWeight: 600 }}>
                    ঘরে বসেই পছন্দের বিশেষজ্ঞ ডাক্তারের চেম্বার সিরিয়াল নিন।
                  </div>
                  <div style={{ marginTop: 3, fontSize: 11.2, fontWeight: 800, color: '#0f2942' }}>
                    📞 ০১৮৮৬-৭৭৬৫১২
                  </div>
                  <div style={{ fontSize: 9.8, fontWeight: 700, color: '#0284c7', marginTop: 0.5 }}>
                    doctors.alafiyahhospital.com
                  </div>
                </div>
              </div>

              {/* Minimal Prepared By Row */}
              <div
                style={{
                  paddingTop: 7,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: 10.5,
                  color: '#334155',
                  fontWeight: 600,
                }}
              >
                <span>
                  Prepared By: <strong style={{ color: '#0f172a' }}>{preparedBy}</strong>
                </span>
                <span>Printed: {meta.stampDateTime}</span>
              </div>
            </div>
          </div>

          {/* Crisp Short Delivery Footer */}
          <div
            style={{
              background: '#f8fafc',
              borderTop: '1px solid #cbd5e1',
              padding: '6px 14px',
              fontSize: 10.5,
              lineHeight: 1.4,
              color: '#1e293b',
              fontWeight: 700,
              textAlign: 'center',
            }}
          >
            দুপুর ১টার মধ্যে স্যাম্পল দিলে একই দিন রাত ৮টায় রিপোর্ট পাওয়া যাবে • doctors.alafiyahhospital.com
          </div>

          {/* Bottom Official Dual-Tone Angled Ribbon */}
          <svg
            viewBox="0 0 800 12"
            preserveAspectRatio="none"
            style={{ width: '100%', height: 8, display: 'block', flexShrink: 0 }}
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
