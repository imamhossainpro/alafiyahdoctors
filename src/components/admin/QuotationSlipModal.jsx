// src/components/admin/QuotationSlipModal.jsx
// ==================================================
// 🧾 Official Al-Afiyah Classic Soft Royal Lab Quotation Slip
// ==================================================
// ✅ Classic 1: Soft Royal Letterhead (Eye-comfortable palette & balanced spacing)
// ✅ Auto-height by test count (zero empty white space)
// ✅ Unclipped 2.5x Retina Offscreen Capture (PNG / Copy Image / PDF never cut off!)
// ✅ Continuous table (tubes/needles unnumbered; tests numbered 01, 02...)
// ✅ Big single-line LAB QUOTATION + single-line Patient Name & Quote ID
// ✅ Fixed & Fasting pills, zero discount %, Home Sample + Online Doctor Booking cards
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
import { isConsumableItem, isFastingTest } from '../../utils/labConsumables';

function formatMoneyDecimal(n) {
  const num = Number(n) || 0;
  return num.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

// Deterministic crisp SVG barcode for high-DPI PNG & Print
function getBarcodeBars(code = 'QT2612300001') {
  const text = String(code || 'AL-AFIYAH').toUpperCase();
  const bars = [];
  let x = 3;
  bars.push({ x, w: 2 }); x += 3.8;
  bars.push({ x, w: 1 }); x += 2.3;
  bars.push({ x, w: 2 }); x += 3.8;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text.charCodeAt(i);
    for (let b = 0; b < 5; b += 1) {
      const bit = (ch >> b) & 1;
      const w = bit ? 2.1 : 1.05;
      const gap = (ch + b) % 2 === 0 ? 1.35 : 2.0;
      bars.push({ x, w });
      x += w + gap;
    }
  }

  bars.push({ x, w: 2 }); x += 3.4;
  bars.push({ x, w: 1 }); x += 2.3;
  bars.push({ x, w: 2.1 }); x += 5;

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
    const stampDateTime = `${dd}-${monthsShort[now.getMonth()]}-${yy} • ${timeStr}`;
    const quoteNo =
      String(propQuoteNo || '').trim() ||
      `QT${yy}${mm}${dd}${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`;
    return { dateDdMmYyyy, stampDateTime, quoteNo, barcode: getBarcodeBars(quoteNo) };
  }, [open, propQuoteNo]);

  // Precompute display rows: tests numbered 01, 02...; tubes/needles/pots left unnumbered
  const displayRows = useMemo(() => {
    let sn = 0;
    return (computedRows || []).map((it) => {
      const consumable = isConsumableItem(it);
      if (!consumable) sn += 1;
      return {
        ...it,
        isConsumable: consumable,
        displaySn: consumable ? '' : String(sn).padStart(2, '0'),
        isFasting: isFastingTest(it),
      };
    });
  }, [computedRows]);

  if (!open || !meta) return null;

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  };

  // ✅ Bulletproof Offscreen Unclipped Capture (never cuts off on scrolled modal or mobile!)
  const captureSheetCanvas = async () => {
    const el = sheetRef.current;
    if (!el) throw new Error('স্লিপ পাওয়া যায়নি');
    const { default: html2canvas } = await import('html2canvas');
    if (document.fonts?.ready) {
      await document.fonts.ready.catch(() => {});
    }

    const sheetWidth = 540;
    const host = document.createElement('div');
    host.style.position = 'fixed';
    host.style.top = '0';
    host.style.left = '-12000px';
    host.style.width = `${sheetWidth}px`;
    host.style.margin = '0';
    host.style.padding = '0';
    host.style.background = '#ffffff';
    host.style.zIndex = '-1';
    host.style.pointerEvents = 'none';

    const clone = el.cloneNode(true);
    clone.style.width = `${sheetWidth}px`;
    clone.style.minWidth = `${sheetWidth}px`;
    clone.style.maxWidth = `${sheetWidth}px`;
    clone.style.height = 'auto';
    clone.style.minHeight = '0';
    clone.style.margin = '0';
    clone.style.boxShadow = 'none';
    clone.style.borderRadius = '0';
    clone.style.overflow = 'visible';
    host.appendChild(clone);
    document.body.appendChild(host);

    try {
      const imgs = Array.from(clone.querySelectorAll('img'));
      await Promise.all(
        imgs.map((img) =>
          img.complete
            ? img.decode?.().catch(() => {})
            : new Promise((resolve) => {
                img.onload = resolve;
                img.onerror = resolve;
              })
        )
      );
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

      const fullW = Math.ceil(clone.scrollWidth || sheetWidth);
      const fullH = Math.ceil(clone.scrollHeight || clone.offsetHeight);

      return await html2canvas(clone, {
        scale: 2.5,
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#ffffff',
        logging: false,
        x: 0,
        y: 0,
        scrollX: 0,
        scrollY: 0,
        width: fullW,
        height: fullH,
        windowWidth: fullW + 40,
        windowHeight: fullH + 40,
      });
    } finally {
      host.remove();
    }
  };

  const handleCopyImage = async () => {
    setBusyAction('copy');
    try {
      const canvas = await captureSheetCanvas();
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png', 1.0));
      if (!blob) throw new Error('ইমেজ তৈরি করা যায়নি');

      if (navigator.clipboard && typeof window.ClipboardItem !== 'undefined') {
        await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blob })]);
        showToast('ok', '✅ সম্পূর্ণ ইমেজ কপি হয়েছে! এখন WhatsApp-এ গিয়ে Ctrl+V করে পাঠিয়ে দিন।');
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Al-Afiyah-Quotation-${meta.quoteNo}.png`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast('ok', 'ব্রাউজারে সরাসরি ইমেজ কপি সাপোর্ট নেই — সম্পূর্ণ PNG ফাইল ডাউনলোড করা হয়েছে।');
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
      showToast('ok', '✅ সম্পূর্ণ HD PNG ইমেজ ডাউনলোড হয়েছে!');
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
      showToast('ok', '✅ ১-পেইজের সম্পূর্ণ PDF সেভ হয়েছে!');
    } catch (err) {
      showToast('err', err?.message || 'PDF তৈরি করা যায়নি।');
    } finally {
      setBusyAction('');
    }
  };

  const handlePrint = () => {
    const el = sheetRef.current;
    if (!el) return;
    const win = window.open('', '_blank', 'width=620,height=840');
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
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;600;700&family=Tiro+Bangla&display=swap" rel="stylesheet" />
  <style>
    @page { size: A5 portrait; margin: 5mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body { margin: 0; padding: 0; background: #ffffff; font-family: "Tiro Bangla", 'Noto Sans Bengali', 'Segoe UI', Arial, sans-serif; }
    #afiyah-quote-sheet { width: 100% !important; max-width: 100% !important; min-width: 0 !important; box-shadow: none !important; border: 1px solid #dbe4ee !important; border-radius: 0 !important; margin: 0 !important; }
  </style>
</head>
<body>
  ${clonedHtml}
  <script>
    window.onload = function () {
      setTimeout(function () { window.print(); }, 300);
    };
  </script>
</body>
</html>`);
    win.document.close();
  };

  const isBusy = Boolean(busyAction);
  const cleanPatient = patientName.trim();
  const cleanPhone = patientPhone.trim();
  const cleanDoctor = doctorName.trim();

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
          maxWidth: 600,
          background: '#0f2942',
          color: '#fff',
          borderRadius: 14,
          padding: '10px 14px',
          marginBottom: 14,
          boxShadow: '0 10px 28px rgba(0,0,0,0.3)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, fontWeight: 800 }}>
          <span>🧾 Al-Afiyah Lab Quotation</span>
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

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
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
              width: 31,
              height: 31,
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
            maxWidth: 600,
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

      {/* Horizontally scrollable frame (block + margin auto prevents left-edge clip on phones!) */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 600,
          overflowX: 'auto',
          paddingBottom: 6,
        }}
      >
        {/* CLASSIC 1: SOFT ROYAL LETTERHEAD PRO — AUTO-HEIGHT DIGITAL QUOTATION SLIP */}
        <div
          id="afiyah-quote-sheet"
          ref={sheetRef}
          style={{
            position: 'relative',
            width: 540,
            minWidth: 540,
            margin: '0 auto',
            background: '#ffffff',
            border: '1px solid #dbe4ee',
            borderRadius: 10,
            boxShadow: '0 14px 34px rgba(15, 23, 42, 0.16)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            fontFamily: '"Tiro Bangla", "Noto Sans Bengali", "Hind Siliguri", Georgia, serif',
            fontSynthesis: 'weight style',
            color: '#1e293b',
          }}
        >
          {/* Top Subtle Dual-Tone Royal Ribbon */}
          <svg
            viewBox="0 0 800 12"
            preserveAspectRatio="none"
            style={{ width: '100%', height: 7, display: 'block', flexShrink: 0 }}
          >
            <rect x="0" y="0" width="800" height="12" fill="#0ea5e9" />
            <polygon points="0,0 520,0 502,12 0,12" fill="#1e3a5f" />
          </svg>

          {/* Airy Soft-Royal Official Letterhead */}
          <div
            style={{
              background: 'linear-gradient(180deg, #f2f7fc 0%, #ffffff 100%)',
              borderBottom: '1px solid #e2e8f0',
              padding: '12px 20px 10px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
              <img
                src="/logo.png"
                alt="Al-Afiyah Hospital Logo"
                crossOrigin="anonymous"
                style={{ width: 44, height: 44, objectFit: 'contain', flexShrink: 0 }}
              />
              <div>
                <div
                  style={{
                    fontFamily: "Georgia, 'Times New Roman', serif",
                    fontSize: 21,
                    fontWeight: 800,
                    letterSpacing: '0.7px',
                    lineHeight: 1.05,
                    color: '#1e3a5f',
                  }}
                >
                  AL-AFIYAH
                </div>
                <div
                  style={{
                    fontSize: 8.9,
                    fontWeight: 800,
                    letterSpacing: '0.45px',
                    color: '#0284c7',
                    marginTop: 2,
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
                color: '#475569',
                fontWeight: 600,
                flexShrink: 0,
                textAlign: 'right',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 5, color: '#1e293b', fontWeight: 700 }}>
                <span style={iconBoxStyle}>
                  <Phone size={9} color="#fff" />
                </span>
                <span>01898-792305, 01886-776512</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 5 }}>
                <span style={iconBoxStyle}>
                  <MapPin size={9} color="#fff" />
                </span>
                <span>Bakalia Access Road, Chattogram</span>
              </div>
            </div>
          </div>

          {/* Body with Subtle Official Center Logo Watermark */}
          <div
            style={{
              position: 'relative',
              padding: '11px 20px 14px',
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
                opacity: 0.04,
                pointerEvents: 'none',
                zIndex: 0,
              }}
            />

            <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column' }}>
              {/* Big Prominent Single-Line LAB QUOTATION Title */}
              <div style={{ textAlign: 'center', marginBottom: 9 }}>
                <span
                  style={{
                    display: 'inline-block',
                    fontFamily: 'var(--heading, "Tiro Bangla", Georgia, serif)',
                    fontSize: 19.5,
                    fontWeight: 700,
                    letterSpacing: '0.4px',
                    color: '#1e3a5f',
                    borderBottom: '2px solid #0d7c73',
                    paddingBottom: 2,
                    lineHeight: 1.25,
                  }}
                >
                  ল্যাব কোটেশন (LAB QUOTATION)
                </span>
              </div>

              {/* Single-Line Patient Name & ID + Compact Barcode */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                  padding: '6px 10px',
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: 7,
                  marginBottom: 10,
                }}
              >
                <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                  {/* Patient Name & Quote ID on ONE crisp line */}
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      gap: '4px 12px',
                      fontSize: 11.8,
                      color: '#334155',
                      lineHeight: 1.35,
                    }}
                  >
                    <span>
                      <strong style={{ color: '#475569' }}>Name:</strong>{' '}
                      <strong style={{ color: '#0f172a' }}>{cleanPatient || 'Walk-in Patient'}</strong>
                    </span>
                    <span style={{ color: '#cbd5e1' }}>|</span>
                    <span>
                      <strong style={{ color: '#475569' }}>ID:</strong>{' '}
                      <strong style={{ color: '#1e3a5f' }}>{meta.quoteNo}</strong>
                    </span>
                  </div>

                  {/* Secondary compact line (Date + optional Mobile / Refd. By) */}
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      gap: '2px 10px',
                      fontSize: 10.6,
                      color: '#64748b',
                      fontWeight: 600,
                    }}
                  >
                    <span>Date: <strong style={{ color: '#334155' }}>{meta.dateDdMmYyyy}</strong></span>
                    {cleanPhone && (
                      <span>• Mobile: <strong style={{ color: '#334155' }}>{cleanPhone}</strong></span>
                    )}
                    {cleanDoctor && (
                      <span>• Refd: <strong style={{ color: '#334155' }}>{cleanDoctor}</strong></span>
                    )}
                  </div>
                </div>

                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <svg
                    viewBox={`0 0 ${meta.barcode.totalWidth} 22`}
                    width="102"
                    height="19"
                    preserveAspectRatio="none"
                    style={{ display: 'block', marginLeft: 'auto' }}
                  >
                    {meta.barcode.bars.map((b, idx) => (
                      <rect key={idx} x={b.x} y={0} width={b.w} height={22} fill="#334155" />
                    ))}
                  </svg>
                  <div style={{ fontSize: 8.8, fontWeight: 600, color: '#64748b', marginTop: 1.5 }}>
                    {meta.stampDateTime}
                  </div>
                </div>
              </div>

              {/* Continuous Eye-Comfortable Table (Tests numbered 01..N; Tubes/Needles/Pots unnumbered, no divider!) */}
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f1f6fb', borderTop: '1px solid #d8e3ee', borderBottom: '1.5px solid #1e3a5f' }}>
                    <th style={{ textAlign: 'center', padding: '6.5px 5px', width: 34, fontSize: 10.8, fontWeight: 800, color: '#1e3a5f' }}>S.N</th>
                    <th style={{ textAlign: 'left', padding: '6.5px 6px', width: 66, fontSize: 10.8, fontWeight: 800, color: '#1e3a5f' }}>Code</th>
                    <th style={{ textAlign: 'left', padding: '6.5px 6px', fontSize: 10.8, fontWeight: 800, color: '#1e3a5f' }}>Test Name</th>
                    <th style={{ textAlign: 'right', padding: '6.5px 6px', width: 84, fontSize: 10.8, fontWeight: 800, color: '#1e3a5f' }}>Price (৳)</th>
                  </tr>
                </thead>
                <tbody>
                  {displayRows.map((it, idx) => (
                    <tr
                      key={it.uid || idx}
                      style={{
                        borderBottom: '1px solid #edf2f7',
                        background: idx % 2 === 1 ? '#fafcfe' : '#ffffff',
                      }}
                    >
                      <td
                        style={{
                          padding: it.isConsumable ? '5px 5px' : '6px 5px',
                          textAlign: 'center',
                          fontSize: 11.2,
                          color: '#64748b',
                          fontWeight: 600,
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {it.displaySn}
                      </td>
                      <td
                        style={{
                          padding: it.isConsumable ? '5px 6px' : '6px 6px',
                          fontFamily: "Consolas, 'Courier New', monospace",
                          fontSize: it.isConsumable ? 10.8 : 11.2,
                          color: it.isConsumable ? '#64748b' : '#334155',
                          fontWeight: it.isConsumable ? 600 : 700,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {it.code || '—'}
                      </td>
                      <td
                        style={{
                          padding: it.isConsumable ? '5.5px 6px' : '6.5px 6px',
                          fontSize: it.isConsumable ? 12.2 : 13,
                          fontWeight: it.isConsumable ? 600 : 700,
                          color: it.isConsumable ? '#475569' : '#1e293b',
                          lineHeight: 1.32,
                        }}
                      >
                        <span>{it.name}</span>
                        {it.govtFixed && !it.isConsumable && (
                          <span
                            style={{
                              display: 'inline-block',
                              marginLeft: 6,
                              padding: '1px 6px',
                              fontSize: 9.5,
                              fontWeight: 700,
                              color: '#475569',
                              background: '#f1f5f9',
                              border: '1px solid #cbd5e1',
                              borderRadius: 4,
                              verticalAlign: 'middle',
                            }}
                          >
                            Fixed
                          </span>
                        )}
                        {it.isFasting && (
                          <span
                            style={{
                              display: 'inline-block',
                              marginLeft: 6,
                              padding: '1px 6px',
                              fontSize: 9.5,
                              fontWeight: 700,
                              color: '#b45309',
                              background: '#fffbeb',
                              border: '1px solid #fde68a',
                              borderRadius: 4,
                              verticalAlign: 'middle',
                            }}
                          >
                            Fasting
                          </span>
                        )}
                      </td>
                      <td
                        style={{
                          padding: it.isConsumable ? '5.5px 6px' : '6.5px 6px',
                          textAlign: 'right',
                          fontSize: it.isConsumable ? 12.2 : 13,
                          fontVariantNumeric: 'tabular-nums',
                          color: it.isConsumable ? '#475569' : '#1e293b',
                          fontWeight: it.isConsumable ? 600 : 700,
                        }}
                      >
                        {formatMoneyDecimal(it.rate)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Prep Note + Balanced Totals Block (Zero % Shown) */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: prepNote ? '1fr 228px' : '1fr',
                  gap: 14,
                  alignItems: 'start',
                  marginTop: 11,
                  paddingTop: 10,
                  borderTop: '1px solid #cbd5e1',
                }}
              >
                {prepNote && (
                  <div
                    style={{
                      padding: '8px 10px',
                      background: '#fffdf5',
                      border: '1px solid #f3e4b8',
                      borderLeft: '3px solid #d97706',
                      borderRadius: 7,
                      fontSize: 10.8,
                      lineHeight: 1.5,
                      color: '#475569',
                    }}
                  >
                    <strong style={{ color: '#92400e' }}>প্রস্তুতি:</strong> {prepNote}
                  </div>
                )}

                <div style={{ width: prepNote ? '100%' : 240, marginLeft: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                    <tbody>
                      {Number(totals.totalDiscount) > 0 && (
                        <>
                          <tr>
                            <td style={{ padding: '4.5px 6px', color: '#475569', fontWeight: 600, borderBottom: '1px solid #e2e8f0' }}>
                              Sub Total Tk.
                            </td>
                            <td style={{ padding: '4.5px 6px', textAlign: 'right', fontWeight: 700, color: '#1e293b', fontVariantNumeric: 'tabular-nums', borderBottom: '1px solid #e2e8f0' }}>
                              {formatMoneyDecimal(totals.subtotal)}
                            </td>
                          </tr>
                          <tr>
                            <td style={{ padding: '4.5px 6px', color: '#475569', fontWeight: 600, borderBottom: '1px solid #e2e8f0' }}>
                              (-) Discount Tk.
                            </td>
                            <td style={{ padding: '4.5px 6px', textAlign: 'right', fontWeight: 700, color: '#b45309', fontVariantNumeric: 'tabular-nums', borderBottom: '1px solid #e2e8f0' }}>
                              {formatMoneyDecimal(totals.totalDiscount)}
                            </td>
                          </tr>
                        </>
                      )}
                      <tr style={{ background: '#eef7f6' }}>
                        <td
                          style={{
                            padding: '8px 6px',
                            fontSize: 15,
                            fontWeight: 700,
                            color: '#1e3a5f',
                            borderTop: '1.5px solid #0d7c73',
                            borderBottom: '1.5px solid #0d7c73',
                          }}
                        >
                          সর্বমোট মূল্য (৳)
                        </td>
                        <td
                          style={{
                            padding: '8px 6px',
                            textAlign: 'right',
                            fontSize: 16.5,
                            fontWeight: 700,
                            color: '#0d7c73',
                            fontVariantNumeric: 'tabular-nums',
                            borderTop: '1.5px solid #0d7c73',
                            borderBottom: '1.5px solid #0d7c73',
                          }}
                        >
                          {formatMoneyDecimal(totals.netPayable)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Soothing 2-Column Service Highlight Cards */}
              <div
                style={{
                  marginTop: 12,
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 10,
                }}
              >
                {/* Home Sample Collection Card */}
                <div
                  style={{
                    background: '#f4fbfa',
                    border: '1px solid #ccebe7',
                    borderLeft: '3.5px solid #0d7c73',
                    borderRadius: 8,
                    padding: '8px 10px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: 11.8,
                      fontWeight: 800,
                      color: '#0f766e',
                      fontFamily: "var(--heading, 'Tiro Bangla', 'Hind Siliguri', Georgia, serif)",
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
                  <div style={{ fontSize: 10.2, color: '#475569', lineHeight: 1.4, fontWeight: 600 }}>
                    বাসা থেকেই রক্ত ও ল্যাব পরীক্ষার স্যাম্পল কালেকশন সেবা।
                  </div>
                  <div style={{ marginTop: 3, fontSize: 11, fontWeight: 800, color: '#1e293b' }}>
                    📞 ০১৮৯৮-৭৯২৩০৫
                  </div>
                  <div style={{ fontSize: 9.5, fontWeight: 700, color: '#0d7c73', marginTop: 0.5 }}>
                    doctors.alafiyahhospital.com/home-sample
                  </div>
                </div>

                {/* Online Doctor Booking Card */}
                <div
                  style={{
                    background: '#f5f9fe',
                    border: '1px solid #d4e3f8',
                    borderLeft: '3.5px solid #1e3a5f',
                    borderRadius: 8,
                    padding: '8px 10px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: 11.8,
                      fontWeight: 800,
                      color: '#1e3a5f',
                      fontFamily: "var(--heading, 'Tiro Bangla', 'Hind Siliguri', Georgia, serif)",
                      marginBottom: 2,
                    }}
                  >
                    <span
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: 5,
                        background: '#1e3a5f',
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
                  <div style={{ fontSize: 10.2, color: '#475569', lineHeight: 1.4, fontWeight: 600 }}>
                    ঘরে বসেই পছন্দের বিশেষজ্ঞ ডাক্তারের চেম্বার সিরিয়াল নিন।
                  </div>
                  <div style={{ marginTop: 3, fontSize: 11, fontWeight: 800, color: '#1e293b' }}>
                    📞 ০১৮৮৬-৭৭৬৫১২
                  </div>
                  <div style={{ fontSize: 9.5, fontWeight: 700, color: '#0284c7', marginTop: 0.5 }}>
                    doctors.alafiyahhospital.com
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Calm Bottom Footer */}
          <div
            style={{
              background: '#f8fafc',
              borderTop: '1px solid #e2e8f0',
              padding: '7px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 8,
              fontSize: 10,
              color: '#64748b',
              fontWeight: 600,
            }}
          >
            <span>দুপুর ১টার মধ্যে স্যাম্পল দিলে একই দিন রাত ৮টায় রিপোর্ট</span>
            <span>
              Prepared By: <strong style={{ color: '#334155' }}>{preparedBy}</strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

const iconBoxStyle = {
  width: 15,
  height: 15,
  borderRadius: 3,
  background: '#1e3a5f',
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
