// src/components/doctor/DoctorToolsPanel.jsx
// ==================================================
// 🏥 Doctor Pro Tools:
// 1. Self Leave / Delay / Chamber Override Request (Doctor -> Admin 1-Click Approval)
// 2. Luxury Ocean-Depth Digital Visiting Card + Live Booking QR Code (PNG Download / Share)
// 3. Verified Patient Reviews & Star Rating
// ==================================================
import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import html2canvas from 'html2canvas';
import {
  CalendarOff,
  Clock,
  Send,
  Download,
  Copy,
  Check,
  Share2,
  Star,
  QrCode,
  Loader2,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { db, collection, query, where, getDocs } from '../../firebase';
import { submitChamberOverrideRequest } from '../../services/doctorProfileRequestService';
import { getBDTodayString } from '../../utils/bdDate';
import { formatSlotLabelBn, mergeIdenticalTimeSlots } from '../../utils/timeSlots';

export default function DoctorToolsPanel({ hospitalId = 'alafiyah_main', doctor, user, onRequestSent }) {
  const doctorId = user?.doctorId || doctor?.id || '';
  const doctorName = doctor?.name || user?.doctorName || user?.name || 'ডাক্তার';
  const bookingUrl = doctorId
    ? `https://doctors.alafiyahhospital.com/booking/${doctorId}`
    : 'https://doctors.alafiyahhospital.com/booking';

  // ---- 1. Chamber Leave / Delay Request State ----
  const [mode, setMode] = useState('off'); // 'off' | 'delay' | 'custom_time'
  const [startDate, setStartDate] = useState(() => getBDTodayString());
  const [endDate, setEndDate] = useState('');
  const [customTimeLabel, setCustomTimeLabel] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reqFeedback, setReqFeedback] = useState({ type: '', text: '' });

  // ---- 2. Digital Visiting Card + QR State ----
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const cardRef = useRef(null);

  // ---- 3. Verified Patient Reviews State ----
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  useEffect(() => {
    if (!bookingUrl) return;
    QRCode.toDataURL(bookingUrl, {
      width: 240,
      margin: 1,
      color: { dark: '#06202f', light: '#ffffff' },
    })
      .then((url) => setQrDataUrl(url))
      .catch((err) => console.warn('QR generate failed:', err));
  }, [bookingUrl]);

  useEffect(() => {
    if (!hospitalId || !doctorId) {
      setReviewsLoading(false);
      return;
    }
    let mounted = true;
    (async () => {
      try {
        const q = query(
          collection(db, 'hospitals', hospitalId, 'doctorReviews'),
          where('doctorId', '==', doctorId),
          where('status', '==', 'approved')
        );
        const snap = await getDocs(q);
        if (!mounted) return;
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => {
            const ta = a.createdAt?.seconds ? a.createdAt.seconds * 1000 : new Date(a.createdAt || 0).getTime();
            const tb = b.createdAt?.seconds ? b.createdAt.seconds * 1000 : new Date(b.createdAt || 0).getTime();
            return tb - ta;
          });
        setReviews(list);
      } catch (err) {
        console.warn('Doctor reviews load failed:', err.message);
      } finally {
        if (mounted) setReviewsLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [hospitalId, doctorId]);

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) / reviews.length).toFixed(1)
      : null;

  const handleSubmitOverride = async (e) => {
    e.preventDefault();
    if (!doctorId || submitting) return;
    setSubmitting(true);
    setReqFeedback({ type: '', text: '' });
    try {
      await submitChamberOverrideRequest(
        hospitalId,
        doctorId,
        {
          mode,
          startDate,
          endDate: mode === 'off' ? endDate || startDate : startDate,
          customTimeLabel,
          note,
          currentTimeSlots: doctor?.timeSlots || [],
          doctorName,
        },
        user
      );
      setReqFeedback({
        type: 'success',
        text: '✓ আপনার চেম্বার রিকোয়েস্ট অ্যাডমিন প্যানেলে পাঠানো হয়েছে। অ্যাপ্রুভ হলেই ওয়েবসাইটে লাইভ আপডেট হবে।',
      });
      setNote('');
      setCustomTimeLabel('');
      onRequestSent?.();
    } catch (err) {
      setReqFeedback({
        type: 'error',
        text: '⚠️ রিকোয়েস্ট পাঠানো যায়নি: ' + (err?.message || 'Permission error'),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleUrgentWhatsAppReception = () => {
    const modeLabel =
      mode === 'off' ? 'চেম্বার বন্ধ (ছুটি)' : mode === 'delay' ? 'চেম্বারে দেরি হবে' : 'চেম্বার সময় পরিবর্তন';
    const text = encodeURIComponent(
      `আসসালামু আলাইকুম রিসিপশন,\nআমি ${doctorName}।\nবিষয়: ${modeLabel}\nতারিখ: ${startDate}${
        mode === 'off' && endDate && endDate !== startDate ? ` থেকে ${endDate}` : ''
      }${customTimeLabel ? `\nনতুন সময়: ${customTimeLabel}` : ''}${note ? `\nনোট: ${note}` : ''}\nঅনুগ্রহ করে রোগীদের জানিয়ে দিন।`
    );
    window.open(`https://wa.me/8801886776512?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(bookingUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('বুকিং লিংক কপি করুন:', bookingUrl);
    }
  };

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(
      `${doctorName}\n${doctor?.specialty ? `${doctor.specialty}\n` : ''}আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রাম।\n\nঅনলাইনে সরাসরি সিরিয়াল বুক করতে ক্লিক করুন:\n${bookingUrl}`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  const handleDownloadCard = async () => {
    if (!cardRef.current || downloading) return;
    setDownloading(true);
    try {
      const canvas = await html2canvas(cardRef.current, {
        scale: 2.5,
        useCORS: true,
        backgroundColor: '#031526',
      });
      const link = document.createElement('a');
      link.download = `al-afiyah-doctor-card-${doctorId || 'profile'}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      alert('কার্ড ডাউনলোড করা যায়নি: ' + (err?.message || ''));
    } finally {
      setDownloading(false);
    }
  };

  const mergedSlots = Array.isArray(doctor?.timeSlots) && doctor.timeSlots.length > 0
    ? mergeIdenticalTimeSlots(doctor.timeSlots).slice(0, 2)
    : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* ============ 1. Self Chamber Leave / Delay / Time Change Request ============ */}
      <section className="dp-section" style={{ borderTop: '3.5px solid #07547b' }}>
        <div className="dp-section-title" style={{ color: '#06202f', fontSize: 15.5 }}>
          <CalendarOff size={17} color="#07547b" /> চেম্বার ছুটি / দেরি / সময় পরিবর্তনের রিকোয়েস্ট
        </div>

        <form onSubmit={handleSubmitOverride} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {[
              { id: 'off', label: '🚫 চেম্বার বন্ধ (ছুটি)' },
              { id: 'delay', label: '⏳ আজ কিছুটা দেরি হবে' },
              { id: 'custom_time', label: '🕒 নির্দিষ্ট দিনে পরিবর্তিত সময়' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setMode(item.id)}
                style={{
                  padding: '8px 14px',
                  borderRadius: 11,
                  border: mode === item.id ? '1.5px solid #07547b' : '1px solid #cbd5e1',
                  background: mode === item.id ? '#d3f498' : '#f8fafc',
                  color: '#06202f',
                  fontSize: 13.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: '#475569', marginBottom: 4 }}>
                {mode === 'off' ? 'শুরুর তারিখ' : 'তারিখ'}
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '9px 11px',
                  borderRadius: 10,
                  border: '1px solid #cbd5e1',
                  fontSize: 13.5,
                  fontFamily: 'inherit',
                }}
              />
            </div>

            {mode === 'off' ? (
              <div>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: '#475569', marginBottom: 4 }}>
                  শেষ তারিখ (একাধিক দিন হলে)
                </label>
                <input
                  type="date"
                  value={endDate}
                  min={startDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 11px',
                    borderRadius: 10,
                    border: '1px solid #cbd5e1',
                    fontSize: 13.5,
                    fontFamily: 'inherit',
                  }}
                />
              </div>
            ) : (
              <div>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: '#475569', marginBottom: 4 }}>
                  পরিবর্তিত সময় (যেমন: বিকাল ৫:৩০ – রাত ৮:৩০)
                </label>
                <input
                  type="text"
                  value={customTimeLabel}
                  onChange={(e) => setCustomTimeLabel(e.target.value)}
                  placeholder="যেমন: সন্ধ্যা ৬টা – রাত ৯টা"
                  style={{
                    width: '100%',
                    padding: '9px 11px',
                    borderRadius: 10,
                    border: '1px solid #cbd5e1',
                    fontSize: 13.5,
                    fontFamily: 'inherit',
                  }}
                />
              </div>
            )}
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: '#475569', marginBottom: 4 }}>
              কারণ / রোগীদের জন্য সংক্ষিপ্ত বার্তা (ঐচ্ছিক)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={
                mode === 'off'
                  ? 'যেমন: পারিবারিক কারণে চেম্বার বন্ধ থাকবে'
                  : 'যেমন: ওটি-এর কারণে ৩০ মিনিট দেরিতে চেম্বার শুরু হবে'
              }
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: 10,
                border: '1px solid #cbd5e1',
                fontSize: 13.5,
                fontFamily: 'inherit',
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="submit"
              disabled={submitting}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                padding: '10px 18px',
                borderRadius: 11,
                border: 'none',
                background: '#06202f',
                color: '#d3f498',
                fontSize: 14,
                fontWeight: 700,
                cursor: submitting ? 'not-allowed' : 'pointer',
                fontFamily: 'inherit',
              }}
            >
              {submitting ? <Loader2 size={15} className="spin" /> : <Send size={15} />}
              অ্যাডমিন অ্যাপ্রুভালের জন্য পাঠান
            </button>

            <button
              type="button"
              onClick={handleUrgentWhatsAppReception}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                padding: '10px 16px',
                borderRadius: 11,
                border: '1px solid #bbf7d0',
                background: '#ecfdf5',
                color: '#065f46',
                fontSize: 13.5,
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              <MessageCircle size={15} /> রিসিপশনে জরুরি WhatsApp
            </button>
          </div>

          {reqFeedback.text && (
            <div
              style={{
                padding: '10px 13px',
                borderRadius: 10,
                fontSize: 13,
                fontWeight: 700,
                background: reqFeedback.type === 'success' ? '#ecfdf5' : '#fef2f2',
                color: reqFeedback.type === 'success' ? '#065f46' : '#991b1b',
                border: `1px solid ${reqFeedback.type === 'success' ? '#a7f3d0' : '#fecaca'}`,
              }}
            >
              {reqFeedback.text}
            </div>
          )}
        </form>
      </section>

      {/* ============ 2. Digital Visiting Card + Live Booking QR Code ============ */}
      <section className="dp-section" style={{ borderTop: '3.5px solid #0f766e' }}>
        <div className="dp-section-title" style={{ color: '#06202f', fontSize: 15.5 }}>
          <QrCode size={17} color="#0f766e" /> আপনার ডিজিটাল ভিজিটিং কার্ড ও অনলাইন বুকিং QR কোড
        </div>

        {/* Shareable Ocean-Depth Card */}
        <div
          ref={cardRef}
          style={{
            background: 'linear-gradient(135deg, #031526 0%, #052e47 52%, #07547b 100%)',
            borderRadius: 20,
            padding: '22px 24px',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 20,
            flexWrap: 'wrap',
            boxShadow: '0 16px 36px rgba(3, 21, 38, 0.24)',
            border: '1px solid rgba(211, 244, 152, 0.24)',
          }}
        >
          <div style={{ flex: '1 1 260px', minWidth: 0 }}>
            <img
              src="/logo-horizontal-light.webp"
              alt="আল-আফিয়াহ হসপিটাল"
              style={{ height: 34, width: 'auto', display: 'block', marginBottom: 14 }}
            />
            <div style={{ fontSize: 22, fontWeight: 700, color: '#ffffff', lineHeight: 1.25 }}>
              {doctorName}
            </div>
            {doctor?.quals && (
              <div style={{ fontSize: 13, color: '#cfe6ea', marginTop: 4, lineHeight: 1.5 }}>
                {doctor.quals}
              </div>
            )}
            {doctor?.specialty && (
              <div style={{ fontSize: 14.5, fontWeight: 700, color: '#d3f498', marginTop: 6 }}>
                {doctor.specialty}
              </div>
            )}
            {mergedSlots.length > 0 && (
              <div style={{ marginTop: 10, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {mergedSlots.map((s, idx) => (
                  <span
                    key={idx}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      fontSize: 12.5,
                      fontWeight: 700,
                      color: '#eef8f7',
                      background: 'rgba(255,255,255,0.12)',
                      border: '1px solid rgba(255,255,255,0.2)',
                      padding: '4px 10px',
                      borderRadius: 999,
                    }}
                  >
                    <Clock size={12} color="#d3f498" /> {formatSlotLabelBn(s)}
                  </span>
                ))}
              </div>
            )}
            <div style={{ marginTop: 12, fontSize: 12.5, color: '#8edae8', fontWeight: 600 }}>
              সিরিয়াল হটলাইন: ০১৮৮৬-৭৭৬৫১২ · বাকলিয়া এক্সেস রোড, চট্টগ্রাম
            </div>
          </div>

          <div
            style={{
              background: '#ffffff',
              borderRadius: 16,
              padding: 10,
              textAlign: 'center',
              flexShrink: 0,
              boxShadow: '0 8px 20px rgba(0,0,0,0.24)',
            }}
          >
            {qrDataUrl ? (
              <img src={qrDataUrl} alt="ডাক্তার বুকিং QR" style={{ width: 118, height: 118, display: 'block' }} />
            ) : (
              <div style={{ width: 118, height: 118, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', fontSize: 12 }}>
                QR তৈরি হচ্ছে...
              </div>
            )}
            <div style={{ fontSize: 11, fontWeight: 700, color: '#06202f', marginTop: 4 }}>
              স্ক্যান করে সিরিয়াল নিন
            </div>
          </div>
        </div>

        {/* Share & Download Buttons */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
          <button
            type="button"
            disabled={downloading}
            onClick={handleDownloadCard}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '9px 16px',
              borderRadius: 11,
              border: '1px solid #b7e26e',
              background: 'linear-gradient(180deg, #e4fbbd 0%, #d3f498 100%)',
              color: '#06202f',
              fontSize: 13.5,
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            {downloading ? <Loader2 size={14} className="spin" /> : <Download size={14} />}
            কার্ড PNG ডাউনলোড
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '9px 15px',
              borderRadius: 11,
              border: '1px solid #cbd5e1',
              background: '#ffffff',
              color: '#06202f',
              fontSize: 13.5,
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            {copied ? <Check size={14} color="#16a34a" /> : <Copy size={14} />}
            {copied ? 'লিংক কপি হয়েছে!' : 'বুকিং লিংক কপি'}
          </button>

          <button
            type="button"
            onClick={handleShareWhatsApp}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '9px 15px',
              borderRadius: 11,
              border: 'none',
              background: '#16a34a',
              color: '#ffffff',
              fontSize: 13.5,
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <Share2 size={14} /> WhatsApp-এ শেয়ার
          </button>
        </div>
      </section>

      {/* ============ 3. Verified Patient Reviews ============ */}
      <section className="dp-section" style={{ borderTop: '3.5px solid #d97706' }}>
        <div className="dp-section-title" style={{ color: '#06202f', fontSize: 15.5, justifyContent: 'space-between' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Star size={17} color="#d97706" fill="#d97706" /> রোগীদের ভেরিফায়েড রিভিউ
          </span>
          {avgRating && (
            <span
              style={{
                background: '#fffbeb',
                color: '#b45309',
                border: '1px solid #fde68a',
                padding: '3px 11px',
                borderRadius: 999,
                fontSize: 13,
                fontWeight: 700,
              }}
            >
              ★ {avgRating} / 5 ({reviews.length}টি রিভিউ)
            </span>
          )}
        </div>

        {reviewsLoading ? (
          <div style={{ fontSize: 13.5, color: '#64748b', padding: '12px 0' }}>রিভিউ লোড হচ্ছে...</div>
        ) : reviews.length === 0 ? (
          <div style={{ fontSize: 13.5, color: '#64748b', padding: '10px 0' }}>
            এখনো কোনো ভেরিফায়েড রিভিউ প্রকাশিত হয়নি। রোগীদের ফিডব্যাক অ্যাপ্রুভ হলেই এখানে দেখা যাবে।
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
            {reviews.slice(0, 6).map((rev) => (
              <div
                key={rev.id}
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: 12,
                  padding: '13px 15px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontWeight: 700, fontSize: 14, color: '#06202f' }}>
                    {rev.patientName || 'রোগী'}
                  </span>
                  <span style={{ color: '#d97706', fontWeight: 800, fontSize: 13 }}>
                    {'★'.repeat(Math.max(1, Math.min(5, Number(rev.rating || 5))))}
                  </span>
                </div>
                {rev.comment && (
                  <p style={{ margin: 0, fontSize: 13.5, color: '#3f6271', lineHeight: 1.55 }}>
                    “{rev.comment}”
                  </p>
                )}
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11.5, color: '#0f766e', fontWeight: 700, marginTop: 7 }}>
                  <ShieldCheck size={12} /> ভেরিফায়েড রোগী
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
