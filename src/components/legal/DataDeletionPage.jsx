// src/components/legal/DataDeletionPage.jsx
// ==================================================
// 🗑️ Google Play Store Compliant Account & Data Deletion Page
//    Route: /data-deletion & /pregnancy-care/data-deletion
// ==================================================
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, ShieldCheck, CheckCircle2, PhoneCall, MessageCircle, ArrowLeft, Loader2 } from 'lucide-react';
import DiagnosticLayout from '../diagnostics/DiagnosticLayout';
import { applyPageSEO } from '../../utils/seoMeta';

export default function DataDeletionPage() {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [reason, setReason] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    applyPageSEO({
      title: 'Account & Data Deletion Request | Al-Afiyah Pregnancy Care',
      description:
        'Request permanent deletion of your Al-Afiyah Pregnancy Care app profile and associated personal data from Al-Afiyah Hospital & Diagnostic Centre Ltd.',
      path: '/data-deletion',
      keywords:
        'al afiyah data deletion, delete pregnancy care account, remove personal data al afiyah hospital',
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const cleanName = name.trim();
    const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
    const enMobile = mobile.replace(/[০-৯]/g, (c) => String(bn.indexOf(c))).replace(/\D/g, '');
    const normalizedPhone = enMobile.length === 13 && enMobile.startsWith('8801') ? enMobile.slice(2) : enMobile;

    if (cleanName.length < 2) {
      setError('অনুগ্রহ করে আপনার নাম লিখুন (Please enter your full name).');
      return;
    }
    if (!/^01\d{9}$/.test(normalizedPhone)) {
      setError('অনুগ্রহ করে সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন (Please enter a valid 11-digit BD mobile number).');
      return;
    }
    if (!confirmed) {
      setError('অনুগ্রহ করে স্থায়ীভাবে ডেটা মুছে ফেলার সম্মতি বক্সে টিক দিন।');
      return;
    }

    setSubmitting(true);
    try {
      const resp = await fetch('/api/notify-booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'pregnancy_data_deletion_request',
          hospitalId: 'alafiyah_main',
          name: cleanName,
          mobile: normalizedPhone,
          reason: reason.trim(),
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data?.success) {
        throw new Error(data?.error || 'অনুরোধ পাঠাতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
      }
      setReceipt({
        requestId: data.requestId || `DEL-${Date.now()}`,
        mobile: normalizedPhone,
        submittedAt: new Date().toLocaleString('bn-BD'),
      });
    } catch (err) {
      setError(err?.message || 'অনুরোধ পাঠাতে সমস্যা হয়েছে। সরাসরি ০১৮৮৬-৭৭৬৫১২ নম্বরে যোগাযোগ করুন।');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DiagnosticLayout>
      <div
        style={{
          maxWidth: 780,
          margin: '0 auto',
          padding: '28px 16px 64px',
          fontFamily: "'Hind Siliguri', 'Noto Sans Bengali', system-ui, sans-serif",
          color: '#0F172A',
        }}
      >
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
          <Link
            to="/privacy-policy"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '7px 14px',
              borderRadius: 999,
              border: '1px solid #CBD5E1',
              background: '#FFFFFF',
              color: '#0F2942',
              textDecoration: 'none',
              fontSize: 13.5,
              fontWeight: 700,
            }}
          >
            <ArrowLeft size={15} /> Privacy Policy
          </Link>
        </div>

        {/* Hero */}
        <div
          style={{
            background: 'linear-gradient(135deg, #7F1D1D 0%, #B91C1C 100%)',
            color: '#FFFFFF',
            borderRadius: 22,
            padding: '26px 24px',
            marginBottom: 20,
          }}
        >
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '4px 12px', borderRadius: 999, background: 'rgba(255,255,255,0.16)', fontSize: 12.5, fontWeight: 700, marginBottom: 10 }}>
            <Trash2 size={14} /> Account &amp; Data Deletion Portal
          </div>
          <h1 style={{ margin: 0, fontSize: 'clamp(21px, 4vw, 28px)', fontWeight: 800, lineHeight: 1.25 }}>
            ডেটা ও প্রোফাইল মুছে ফেলার অনুরোধ (Data Deletion Request)
          </h1>
          <p style={{ margin: '8px 0 0', fontSize: 14, color: 'rgba(255,255,255,0.9)', lineHeight: 1.6 }}>
            <strong>Al-Afiyah Pregnancy Care</strong> — Al-Afiyah Hospital &amp; Diagnostic Centre Ltd., Bakalia Access Road, Chattogram
          </p>
        </div>

        {/* Explanation Card */}
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: 18,
            padding: '20px 22px',
            marginBottom: 18,
          }}
        >
          <h2 style={{ margin: '0 0 10px', fontSize: 17, fontWeight: 800, color: '#0F2942', display: 'flex', alignItems: 'center', gap: 7 }}>
            <ShieldCheck size={18} color="#0D7C73" /> কোন কোন তথ্য মুছে ফেলা হবে? (What Data Will Be Deleted)
          </h2>
          <ul style={{ margin: '0 0 12px', paddingLeft: 20, fontSize: 14, lineHeight: 1.7, color: '#334155' }}>
            <li>
              <strong>সার্ভারের ডেটা (Server Data — Permanently Deleted):</strong> আপনার নিবন্ধিত নাম, মোবাইল নম্বর, ঠিকানা, LMP/EDD তারিখ, গর্ভকালের প্রোফাইল এবং যেকোনো ঝুঁকি/ফলো-আপ নোট আমাদের Firebase সার্ভার থেকে স্থায়ীভাবে মুছে ফেলা হবে।
            </li>
            <li>
              <strong>ফোনের ডেটা (On-Device Local Data):</strong> ওষুধের রিমাইন্ডার, বেবি কিক, রিপোর্ট ছবি ও টিকা লগ শুধুমাত্র আপনার ফোনেই থাকে — অ্যাপ থেকে <strong>লগআউট</strong> অথবা অ্যাপটি <strong>আনইনস্টল</strong> করলেই সাথে সাথে মুছে যাবে।
            </li>
            <li>
              <strong>সময়সীমা (Processing Time):</strong> অনুরোধ পাঠানোর পর যাচাই সাপেক্ষে সর্বোচ্চ <strong>৭ কর্মদিবসের (সাধারণত ৭২ ঘণ্টার)</strong> মধ্যে সকল ডেটা স্থায়ীভাবে মুছে ফেলা হয়।
            </li>
          </ul>
        </div>

        {/* Form or Confirmation Receipt */}
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: 18,
            padding: '22px 24px',
          }}
        >
          {receipt ? (
            <div style={{ textAlign: 'center', padding: '12px 6px' }}>
              <div style={{ width: 58, height: 58, borderRadius: '50%', background: '#ECFDF5', color: '#059669', display: 'grid', placeItems: 'center', margin: '0 auto 12px' }}>
                <CheckCircle2 size={32} />
              </div>
              <h2 style={{ margin: '0 0 8px', fontSize: 20, fontWeight: 800, color: '#065F46' }}>
                আপনার ডেটা মুছে ফেলার অনুরোধ গৃহীত হয়েছে!
              </h2>
              <p style={{ margin: '0 0 14px', fontSize: 14.5, color: '#334155', lineHeight: 1.65 }}>
                Your data deletion request has been logged securely. Our privacy team will verify your mobile number (<strong>{receipt.mobile}</strong>) and permanently delete all associated server records within 72 hours (maximum 7 working days).
              </p>
              <div style={{ display: 'inline-block', padding: '10px 16px', borderRadius: 12, background: '#F8FAFC', border: '1px solid #E2E8F0', fontSize: 13, color: '#0F2942', fontWeight: 700 }}>
                Request ID: {receipt.requestId}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#0F2942' }}>
                অনলাইন ডেটা ডিলিট ফর্ম (Submit Deletion Request)
              </h2>

              {error && (
                <div style={{ padding: '10px 13px', borderRadius: 11, background: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', fontSize: 13.5, fontWeight: 700 }}>
                  ⚠️ {error}
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: 13.5, fontWeight: 700, color: '#334155', marginBottom: 5 }}>
                  নিবন্ধিত নাম (Registered Name) <span style={{ color: '#DC2626' }}>*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="যেমন: ফাতেমা আক্তার"
                  style={{ width: '100%', padding: '10px 13px', borderRadius: 11, border: '1.5px solid #CBD5E1', fontSize: 14.5, fontFamily: 'inherit', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 13.5, fontWeight: 700, color: '#334155', marginBottom: 5 }}>
                  নিবন্ধিত মোবাইল নম্বর (Registered Mobile Number) <span style={{ color: '#DC2626' }}>*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="০১XXXXXXXXX"
                  style={{ width: '100%', padding: '10px 13px', borderRadius: 11, border: '1.5px solid #CBD5E1', fontSize: 14.5, fontFamily: 'inherit', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 13.5, fontWeight: 700, color: '#334155', marginBottom: 5 }}>
                  কারণ (ঐচ্ছিক / Optional Reason)
                </label>
                <textarea
                  rows={2}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="আপনি চাইলে কারণ লিখতে পারেন..."
                  style={{ width: '100%', padding: '10px 13px', borderRadius: 11, border: '1.5px solid #CBD5E1', fontSize: 14, fontFamily: 'inherit', boxSizing: 'border-box', resize: 'vertical' }}
                />
              </div>

              <label style={{ display: 'flex', alignItems: 'flex-start', gap: 9, fontSize: 13.5, color: '#334155', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                  style={{ width: 18, height: 18, marginTop: 2, accentColor: '#DC2626', flexShrink: 0 }}
                />
                <span>
                  আমি নিশ্চিত করছি যে, আমার নিবন্ধিত প্রেগন্যান্সি কেয়ার প্রোফাইল ও সার্ভারের সকল ব্যক্তিগত তথ্য স্থায়ীভাবে মুছে ফেলা হোক। (I confirm that I want my profile and associated data permanently deleted.)
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  padding: '12px 20px',
                  borderRadius: 12,
                  border: 'none',
                  background: 'linear-gradient(135deg, #B91C1C 0%, #DC2626 100%)',
                  color: '#FFFFFF',
                  fontSize: 15,
                  fontWeight: 800,
                  cursor: submitting ? 'not-allowed' : 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                {submitting ? <Loader2 size={17} className="animate-spin" /> : <Trash2 size={17} />}
                {submitting ? 'অনুরোধ পাঠানো হচ্ছে...' : 'স্থায়ীভাবে ডেটা মুছে ফেলার অনুরোধ পাঠান'}
              </button>
            </form>
          )}

          {/* Direct Support Option */}
          <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div style={{ fontSize: 13, color: '#475569' }}>
              সরাসরি ফোন বা WhatsApp-এও ডেটা ডিলিটের অনুরোধ করতে পারবেন:
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <a
                href="tel:01886776512"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 13px', borderRadius: 9, background: '#0D7C73', color: '#FFFFFF', textDecoration: 'none', fontSize: 13, fontWeight: 700 }}
              >
                <PhoneCall size={14} /> ০১৮৮৬-৭৭৬৫১২
              </a>
              <a
                href="https://wa.me/8801886776512?text=আসসালামু%20আলাইকুম%2C%20আমি%20প্রেগন্যান্সি%20কেয়ার%20অ্যাপ%20থেকে%20আমার%20ডেটা%20ডিলিট%20করতে%20চাই।"
                target="_blank"
                rel="noreferrer"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 13px', borderRadius: 9, background: '#16A34A', color: '#FFFFFF', textDecoration: 'none', fontSize: 13, fontWeight: 700 }}
              >
                <MessageCircle size={14} /> WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </DiagnosticLayout>
  );
}
