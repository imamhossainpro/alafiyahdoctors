// src/components/admin/MoUPrivilegeCardModal.jsx
// ==================================================
// 🪪 Corporate / Institutional Digital Health Privilege Card + Tracked QR
// ==================================================
// ✅ 1-click Retina PNG download for partner employees/students/members
// ✅ Live tracked booking QR (?utm_source=mou&utm_campaign=<slug>)
// ✅ 1-click WhatsApp share directly to partner contact person
// ==================================================
import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import html2canvas from 'html2canvas';
import {
  X,
  Download,
  Copy,
  Check,
  Share2,
  Loader2,
  ShieldCheck,
  Calendar,
  Phone,
} from 'lucide-react';
import { getClientTypeInfo, formatDateLong } from '../../utils/mouDefaults';

export function buildMouSlug(client = {}) {
  const base = String(client.org2_name || client.id || 'partner')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 36);
  return base || String(client.id || 'mou_partner').slice(0, 20);
}

export function buildMouBookingUrl(client = {}) {
  const slug = buildMouSlug(client);
  return `https://doctors.alafiyahhospital.com/booking?utm_source=mou&utm_medium=privilege_card&utm_campaign=${encodeURIComponent(slug)}`;
}

export function computeMouExpiryInfo(client = {}) {
  const rawDate = client.expiry_date || client.agreement_date;
  if (!rawDate) return { expiryDateStr: '', daysLeft: null, state: 'unknown' };

  const d = new Date(`${String(rawDate).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(d.getTime())) return { expiryDateStr: '', daysLeft: null, state: 'unknown' };

  // If explicit expiry_date isn't set, default validity is 1 year from agreement_date
  if (!client.expiry_date) {
    const years = Number(client.validity_years) > 0 ? Number(client.validity_years) : 1;
    d.setFullYear(d.getFullYear() + years);
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.ceil((d.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const iso = `${yyyy}-${mm}-${dd}`;

  let state = 'valid';
  if (diffDays < 0) state = 'expired';
  else if (diffDays <= 45) state = 'expiring';

  return {
    expiryIso: iso,
    expiryDateStr: formatDateLong(iso),
    daysLeft: diffDays,
    state,
  };
}

export default function MoUPrivilegeCardModal({ client, onClose }) {
  const [qrUrl, setQrUrl] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);
  const cardRef = useRef(null);

  const typeInfo = getClientTypeInfo(client?.clientType);
  const expiry = computeMouExpiryInfo(client);
  const bookingUrl = buildMouBookingUrl(client);

  useEffect(() => {
    QRCode.toDataURL(bookingUrl, {
      width: 240,
      margin: 1,
      color: { dark: '#06202f', light: '#ffffff' },
    })
      .then(setQrUrl)
      .catch((err) => console.warn('MoU QR error:', err));
  }, [bookingUrl]);

  const handleDownloadPng = async () => {
    if (!cardRef.current || downloading) return;
    setDownloading(true);
    try {
      const canvas = await html2canvas(cardRef.current, {
        scale: 3,
        useCORS: true,
        backgroundColor: null,
      });
      const link = document.createElement('a');
      link.download = `al-afiyah-privilege-card-${buildMouSlug(client)}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      alert('কার্ড ডাউনলোড করা যায়নি: ' + (err?.message || ''));
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(bookingUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('লিংক কপি করুন:', bookingUrl);
    }
  };

  const handleShareWhatsApp = () => {
    const rawPhone = String(client?.org2_contact_phone || '').replace(/\D/g, '');
    const waPhone =
      rawPhone.length >= 10
        ? rawPhone.startsWith('880')
          ? rawPhone
          : rawPhone.startsWith('0')
            ? `88${rawPhone}`
            : `880${rawPhone}`
        : '';

    const msg = encodeURIComponent(
      `আসসালামু আলাইকুম ${client?.org2_contact_name || ''},\n\n` +
        `*${client?.org2_name || 'আপনার প্রতিষ্ঠান'}* ও *আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার*-এর কর্পোরেট স্বাস্থ্যসেবা চুক্তির আওতায় আপনাদের সদস্যদের বিশেষ ডিসকাউন্ট সুবিধা:\n` +
        `${client?.discount_pathology ? `• প্যাথলজি টেস্ট: ${client.discount_pathology}% ছাড়\n` : ''}` +
        `${client?.discount_radiology ? `• রেডিওলজি ও ইমেজিং (X-Ray/USG/ECG/Echo): ${client.discount_radiology}% ছাড়\n` : ''}` +
        `${client?.discount_bed ? `• ভর্তি ও বেড চার্জ: ${client.discount_bed}% ছাড়\n` : ''}` +
        `\nঅনলাইনে অগ্রাধিকার সিরিয়াল বুক করতে লিংক:\n${bookingUrl}\n\n` +
        `জরুরি হটলাইন: ০১৮৮৬-৭৭৬৫১২ | ল্যাব: ০১৮৯৮-৭৯২৩০৫\n— আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রাম`
    );
    const url = waPhone ? `https://wa.me/${waPhone}?text=${msg}` : `https://wa.me/?text=${msg}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(3, 21, 38, 0.65)',
        backdropFilter: 'blur(6px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        overflowY: 'auto',
        fontFamily: '"Tiro Bangla", "Hind Siliguri", sans-serif',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#ffffff',
          borderRadius: 22,
          width: '100%',
          maxWidth: 680,
          padding: '22px 24px 24px',
          boxShadow: '0 26px 64px rgba(3, 21, 38, 0.38)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 19, color: '#06202f' }}>
              🪪 ডিজিটাল হেলথ প্রিভিলেজ কার্ড
            </h3>
            <p style={{ margin: '3px 0 0', fontSize: 13, color: '#527180' }}>
              প্রতিষ্ঠানের স্টাফ/শিক্ষার্থী/সদস্যদের মোবাইলে শেয়ার বা প্রিন্ট করার জন্য রেডি কার্ড
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              border: '1px solid #e2e8f0',
              background: '#f8fafc',
              color: '#475569',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Shareable Ocean-Depth Privilege Health Card */}
        <div
          ref={cardRef}
          style={{
            position: 'relative',
            borderRadius: 22,
            padding: '24px 26px',
            background:
              'radial-gradient(circle at 85% 15%, rgba(88, 189, 209, 0.28), transparent 45%), linear-gradient(135deg, #031526 0%, #052e47 52%, #07547b 100%)',
            color: '#ffffff',
            border: '1.5px solid rgba(211, 244, 152, 0.38)',
            boxShadow: '0 18px 42px rgba(3, 21, 38, 0.32)',
            overflow: 'hidden',
          }}
        >
          {/* Top Row: Official Logo + Corporate Badge */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 18 }}>
            <img
              src="/logo-horizontal-light.webp"
              alt="Al-Afiyah Hospital"
              style={{ height: 36, width: 'auto', display: 'block' }}
            />
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 12px',
                borderRadius: 999,
                background: 'rgba(211, 244, 152, 0.16)',
                border: '1px solid rgba(211, 244, 152, 0.5)',
                color: '#d3f498',
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: '0.03em',
              }}
            >
              <ShieldCheck size={13} /> CORPORATE PRIVILEGE CARD
            </span>
          </div>

          {/* Middle Body: Organization + Discount Boxes + Live QR */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 300px', minWidth: 0 }}>
              <div style={{ fontSize: 11.5, color: '#8edae8', fontWeight: 700, letterSpacing: '0.05em', marginBottom: 3 }}>
                OFFICIAL HEALTHCARE PARTNER · {typeInfo.label}
              </div>
              <div style={{ fontSize: 22, fontWeight: 700, color: '#ffffff', lineHeight: 1.25, marginBottom: 6 }}>
                {client?.org2_name || 'Partner Organization'}
              </div>
              <div style={{ fontSize: 13, color: '#cfe6ea', marginBottom: 14 }}>
                সকল কর্মকর্তা, শিক্ষার্থী ও পরিবারের সদস্যদের জন্য বিশেষ ছাড়
              </div>

              {/* Discount Tiles */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
                <div style={{ background: 'rgba(255,255,255,0.09)', border: '1px solid rgba(255,255,255,0.16)', borderRadius: 12, padding: '9px 10px', textAlign: 'center' }}>
                  <div style={{ fontSize: 20, fontWeight: 800, color: '#d3f498', lineHeight: 1.1 }}>
                    {client?.discount_pathology || '25'}%
                  </div>
                  <div style={{ fontSize: 11, color: '#cfe6ea', marginTop: 2 }}>প্যাথলজি</div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.09)', border: '1px solid rgba(255,255,255,0.16)', borderRadius: 12, padding: '9px 10px', textAlign: 'center' }}>
                  <div style={{ fontSize: 20, fontWeight: 800, color: '#d3f498', lineHeight: 1.1 }}>
                    {client?.discount_radiology || '20'}%
                  </div>
                  <div style={{ fontSize: 11, color: '#cfe6ea', marginTop: 2 }}>রেডিওলজি/USG</div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.09)', border: '1px solid rgba(255,255,255,0.16)', borderRadius: 12, padding: '9px 10px', textAlign: 'center' }}>
                  <div style={{ fontSize: 20, fontWeight: 800, color: '#d3f498', lineHeight: 1.1 }}>
                    {client?.discount_bed || '15'}%
                  </div>
                  <div style={{ fontSize: 11, color: '#cfe6ea', marginTop: 2 }}>বেড / IPD</div>
                </div>
              </div>
            </div>

            {/* Right QR Box */}
            <div style={{ background: '#ffffff', borderRadius: 15, padding: 10, textAlign: 'center', flexShrink: 0, boxShadow: '0 8px 22px rgba(0,0,0,0.28)' }}>
              {qrUrl ? (
                <img src={qrUrl} alt="MoU QR" style={{ width: 116, height: 116, display: 'block' }} />
              ) : (
                <div style={{ width: 116, height: 116 }} />
              )}
              <div style={{ fontSize: 10.5, fontWeight: 800, color: '#06202f', marginTop: 4 }}>
                স্ক্যান করে সিরিয়াল নিন
              </div>
            </div>
          </div>

          {/* Bottom Strip */}
          <div
            style={{
              marginTop: 18,
              paddingTop: 12,
              borderTop: '1px solid rgba(255,255,255,0.14)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              flexWrap: 'wrap',
              fontSize: 12,
              color: '#cfe6ea',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Phone size={12} color="#d3f498" /> হটলাইন: ০১৮৮৬-৭৭৬৫১২ · ল্যাব: ০১৮৯৮-৭৯২৩০৫
            </span>
            {expiry.expiryDateStr && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#d3f498', fontWeight: 700 }}>
                <Calendar size={12} /> মেয়াদ: {expiry.expiryDateStr}
              </span>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 18 }}>
          <button
            type="button"
            disabled={downloading}
            onClick={handleDownloadPng}
            style={{
              flex: '1 1 180px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 7,
              padding: '11px 16px',
              borderRadius: 12,
              border: '1px solid #b7e26e',
              background: 'linear-gradient(180deg, #e4fbbd 0%, #d3f498 100%)',
              color: '#06202f',
              fontSize: 14,
              fontWeight: 700,
              cursor: downloading ? 'not-allowed' : 'pointer',
              fontFamily: 'inherit',
            }}
          >
            {downloading ? <Loader2 size={15} className="spin" /> : <Download size={15} />}
            কার্ড PNG ডাউনলোড
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            style={{
              flex: '1 1 160px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 7,
              padding: '11px 15px',
              borderRadius: 12,
              border: '1px solid #cbd5e1',
              background: '#ffffff',
              color: '#06202f',
              fontSize: 14,
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            {copied ? <Check size={15} color="#16a34a" /> : <Copy size={15} />}
            {copied ? 'লিংক কপি হয়েছে!' : 'বুকিং লিংক কপি'}
          </button>

          <button
            type="button"
            onClick={handleShareWhatsApp}
            style={{
              flex: '1 1 180px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 7,
              padding: '11px 16px',
              borderRadius: 12,
              border: 'none',
              background: '#16a34a',
              color: '#ffffff',
              fontSize: 14,
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <Share2 size={15} /> WhatsApp-এ পাঠান
          </button>
        </div>
      </div>
    </div>
  );
}
