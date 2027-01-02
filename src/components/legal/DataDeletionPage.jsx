// src/components/legal/DataDeletionPage.jsx
// ==================================================
// 🗑️ Google Play Store Compliant Account & Data Deletion Page
//    Route: /data-deletion & /pregnancy-care/data-deletion
// ==================================================
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, ShieldCheck, CheckCircle2, PhoneCall, MessageCircle, ArrowLeft, Loader2 } from 'lucide-react';
import DiagnosticLayout from '../diagnostics/DiagnosticLayout';
import { MapAddressLink } from '../ui/LinkedPhoneText';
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
      <style>{`
        .del-shell {
          background: #F8FAFC;
          min-height: calc(100vh - 140px);
          padding: clamp(22px, 4vw, 42px) clamp(14px, 3vw, 24px) 76px;
          font-family: "Tiro Bangla", 'Hind Siliguri', 'Noto Sans Bengali', system-ui, sans-serif;
          color: #1E293B;
        }
        .del-container {
          max-width: 820px;
          margin: 0 auto;
        }
        .del-hero {
          background: linear-gradient(135deg, #7F1D1D 0%, #B91C1C 100%);
          color: #FFFFFF;
          border-radius: 22px;
          padding: clamp(24px, 4vw, 36px) clamp(20px, 4vw, 32px);
          margin-bottom: 24px;
          box-shadow: 0 18px 40px -24px rgba(127, 29, 29, 0.45);
        }
        .del-hero h1 {
          margin: 0 0 10px !important;
          color: #FFFFFF !important;
          font-size: clamp(23px, 3.5vw, 32px) !important;
          font-weight: 800 !important;
          line-height: 1.28 !important;
        }
        .del-hero p {
          margin: 0 !important;
          color: rgba(255, 255, 255, 0.92) !important;
          font-size: clamp(15px, 2vw, 16.5px) !important;
          line-height: 1.65 !important;
        }
        .del-card {
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          border-radius: 20px;
          padding: clamp(20px, 3.2vw, 30px) clamp(18px, 3.4vw, 32px);
          box-shadow: 0 10px 28px -22px rgba(15, 41, 66, 0.18);
          margin-bottom: 20px;
        }
        .del-card h2 {
          margin: 0 0 14px !important;
          font-size: clamp(19px, 2.4vw, 22px) !important;
          font-weight: 800 !important;
          color: #0F2942 !important;
          line-height: 1.38 !important;
          display: flex;
          align-items: center;
          gap: 9px;
        }
        .del-list {
          margin: 0;
          padding-left: 22px;
          font-size: 16px;
          line-height: 1.8;
          color: #334155;
        }
        .del-list li {
          margin-bottom: 10px;
        }
        .del-list li:last-child {
          margin-bottom: 0;
        }
        .del-input {
          width: 100%;
          padding: 12px 15px;
          border-radius: 12px;
          border: 1.5px solid #CBD5E1;
          font-size: 15.5px;
          font-family: inherit;
          color: #0F172A;
          background: #FFFFFF;
          box-sizing: border-box;
        }
        .del-input:focus {
          outline: none;
          border-color: #0D7C73;
          box-shadow: 0 0 0 3px rgba(13, 124, 115, 0.12);
        }
      `}</style>

      <div className="del-shell">
        <div className="del-container">
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 18 }}>
            <Link
              to="/privacy-policy"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                padding: '9px 16px',
                borderRadius: 999,
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                color: '#0F2942',
                textDecoration: 'none',
                fontSize: 14.5,
                fontWeight: 700,
              }}
            >
              <ArrowLeft size={16} /> Privacy Policy
            </Link>
          </div>

          {/* Hero */}
          <div className="del-hero">
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                padding: '6px 14px',
                borderRadius: 999,
                background: 'rgba(255,255,255,0.16)',
                color: '#FFFFFF',
                fontSize: 13.5,
                fontWeight: 700,
                marginBottom: 12,
              }}
            >
              <Trash2 size={15} /> Account &amp; Data Deletion Portal
            </div>
            <h1>ডেটা ও প্রোফাইল মুছে ফেলার অনুরোধ (Data Deletion Request)</h1>
            <p>
              <strong style={{ color: '#FFFFFF' }}>Al-Afiyah Pregnancy Care</strong> — Al-Afiyah Hospital &amp; Diagnostic Centre Ltd.,{' '}
              <MapAddressLink variant="dark" compact>Bakalia Access Road, Chattogram</MapAddressLink>
            </p>
          </div>

          {/* Explanation Card */}
          <div className="del-card">
            <h2>
              <ShieldCheck size={20} color="#0D7C73" style={{ flexShrink: 0 }} />
              <span>কোন কোন তথ্য মুছে ফেলা হবে? (What Data Will Be Deleted)</span>
            </h2>
            <ul className="del-list">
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
          <div className="del-card" style={{ marginBottom: 0 }}>
            {receipt ? (
              <div style={{ textAlign: 'center', padding: '16px 8px' }}>
                <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#ECFDF5', color: '#059669', display: 'grid', placeItems: 'center', margin: '0 auto 14px' }}>
                  <CheckCircle2 size={34} />
                </div>
                <h2 style={{ justifyContent: 'center', color: '#065F46' }}>
                  আপনার ডেটা মুছে ফেলার অনুরোধ গৃহীত হয়েছে!
                </h2>
                <p style={{ margin: '0 0 16px', fontSize: 16, color: '#334155', lineHeight: 1.75 }}>
                  Your data deletion request has been logged securely. Our privacy team will verify your mobile number (<strong>{receipt.mobile}</strong>) and permanently delete all associated server records within 72 hours (maximum 7 working days).
                </p>
                <div style={{ display: 'inline-block', padding: '11px 18px', borderRadius: 12, background: '#F8FAFC', border: '1px solid #E2E8F0', fontSize: 14.5, color: '#0F2942', fontWeight: 700 }}>
                  Request ID: {receipt.requestId}
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <h2>অনলাইন ডেটা ডিলিট ফর্ম (Submit Deletion Request)</h2>

                {error && (
                  <div style={{ padding: '12px 15px', borderRadius: 12, background: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', fontSize: 14.5, fontWeight: 700 }}>
                    ⚠️ {error}
                  </div>
                )}

                <div>
                  <label style={{ display: 'block', fontSize: 15, fontWeight: 700, color: '#1E293B', marginBottom: 6 }}>
                    নিবন্ধিত নাম (Registered Name) <span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <input
                    type="text"
                    required
                    className="del-input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="যেমন: ফাতেমা আক্তার"
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 15, fontWeight: 700, color: '#1E293B', marginBottom: 6 }}>
                    নিবন্ধিত মোবাইল নম্বর (Registered Mobile Number) <span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    className="del-input"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="০১XXXXXXXXX"
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 15, fontWeight: 700, color: '#1E293B', marginBottom: 6 }}>
                    কারণ (ঐচ্ছিক / Optional Reason)
                  </label>
                  <textarea
                    rows={3}
                    className="del-input"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="আপনি চাইলে কারণ লিখতে পারেন..."
                    style={{ resize: 'vertical' }}
                  />
                </div>

                <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 15, lineHeight: 1.65, color: '#334155', cursor: 'pointer', padding: '12px 14px', borderRadius: 12, background: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                  <input
                    type="checkbox"
                    checked={confirmed}
                    onChange={(e) => setConfirmed(e.target.checked)}
                    style={{ width: 19, height: 19, marginTop: 3, accentColor: '#DC2626', flexShrink: 0 }}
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
                    padding: '14px 22px',
                    borderRadius: 13,
                    border: 'none',
                    background: 'linear-gradient(135deg, #B91C1C 0%, #DC2626 100%)',
                    color: '#FFFFFF',
                    fontSize: 16,
                    fontWeight: 800,
                    cursor: submitting ? 'not-allowed' : 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  {submitting ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
                  {submitting ? 'অনুরোধ পাঠানো হচ্ছে...' : 'স্থায়ীভাবে ডেটা মুছে ফেলার অনুরোধ পাঠান'}
                </button>
              </form>
            )}

            {/* Direct Support Option */}
            <div style={{ marginTop: 24, paddingTop: 18, borderTop: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              <div style={{ fontSize: 14.5, color: '#475569', fontWeight: 600 }}>
                সরাসরি ফোন বা WhatsApp-এও ডেটা ডিলিটের অনুরোধ করতে পারবেন:
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <a
                  href="tel:01886776512"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '9px 15px', borderRadius: 10, background: '#0D7C73', color: '#FFFFFF', textDecoration: 'none', fontSize: 14, fontWeight: 700 }}
                >
                  <PhoneCall size={15} /> ০১৮৮৬-৭৭৬৫১২
                </a>
                <a
                  href="https://wa.me/8801886776512?text=আসসালামু%20আলাইকুম%2C%20আমি%20প্রেগন্যান্সি%20কেয়ার%20অ্যাপ%20থেকে%20আমার%20ডেটা%20ডিলিট%20করতে%20চাই।"
                  target="_blank"
                  rel="noreferrer"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '9px 15px', borderRadius: 10, background: '#16A34A', color: '#FFFFFF', textDecoration: 'none', fontSize: 14, fontWeight: 700 }}
                >
                  <MessageCircle size={15} /> WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DiagnosticLayout>
  );
}
