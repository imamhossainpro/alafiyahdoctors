// src/components/diagnostics/DiagnosticLayout.jsx
// ==================================================
// 🏥 Modern Diagnostic Navigation (3-Col Mega-Menu) + Booking Modal + SEO Footer
// ==================================================
import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Menu,
  X,
  PhoneCall,
  CalendarPlus,
  FlaskConical,
  Droplets,
  TestTube2,
  Microscope,
  ShieldPlus,
  Dna,
  SearchCheck,
  ScanLine,
  Radio,
  Activity,
  HeartPulse,
  Heart,
  Stethoscope,
  Home,
  ArrowRight,
  MapPin,
  Clock,
  CheckCircle2,
  Loader2,
  MessageCircle,
} from 'lucide-react';
import { DIAGNOSTIC_SERVICES } from '../../data/diagnosticsData';
import { submitDiagnosticBooking } from '../../services/diagnosticService';
import { getBDTodayString, getBDOffsetDateString } from '../../utils/bdDate';

export const SERVICE_ICON_MAP = {
  FlaskConical,
  Droplets,
  TestTube2,
  Microscope,
  ShieldPlus,
  Dna,
  SearchCheck,
  ScanLine,
  Radio,
  Activity,
  HeartPulse,
  Heart,
  Stethoscope,
  Home,
};

export function ServiceIcon({ name, size = 20, color = 'currentColor' }) {
  const IconComp = SERVICE_ICON_MAP[name] || FlaskConical;
  return <IconComp size={size} color={color} />;
}

export function DiagnosticBookingModal(props) {
  if (!props.isOpen) return null;
  return <DiagnosticBookingModalContent {...props} />;
}

function DiagnosticBookingModalContent({
  onClose,
  initialType = 'hospital_visit',
  initialServiceName = '',
  initialTests = [],
  initialPackageTitle = '',
  hospitalId = 'alafiyah_main',
}) {
  const [bookingType, setBookingType] = useState(initialType || 'hospital_visit');
  const [patientName, setPatientName] = useState('');
  const [mobile, setMobile] = useState('');
  const [preferredDate, setPreferredDate] = useState(() => getBDTodayString());
  const [preferredTime, setPreferredTime] = useState('সকাল (৮:০০ - ১১:০০)');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError('');
    try {
      await submitDiagnosticBooking(hospitalId, {
        patientName,
        mobile,
        bookingType,
        preferredDate,
        preferredTime,
        address,
        serviceName: initialServiceName,
        selectedTests: initialTests,
        packageTitle: initialPackageTitle,
        notes,
      });
      setSuccess(true);
    } catch (err) {
      setError(err?.message || 'বুকিং রিকোয়েস্ট পাঠাতে সমস্যা হয়েছে।');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappText = encodeURIComponent(
    `আসসালামু আলাইকুম! আমি আল-আফিয়াহ হসপিটালে ডায়াগনস্টিক পরীক্ষার তথ্য/মূল্য জানতে চাই।${
      initialPackageTitle ? `\nপ্যাকেজ: ${initialPackageTitle}` : ''
    }${initialServiceName ? `\nবিভাগ: ${initialServiceName}` : ''}${
      initialTests.length > 0 ? `\nপরীক্ষা: ${initialTests.join(', ')}` : ''
    }\nআমার প্রেসক্রিপশনের ছবি পাঠাচ্ছি:`
  );

  return (
    <div
      role="dialog"
      aria-label="ডায়াগনস্টিক টেস্ট বুকিং"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100000,
        background: 'rgba(9, 38, 74, 0.65)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 14,
        fontFamily: "'Hind Siliguri', 'Noto Sans Bengali', system-ui, sans-serif",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        style={{
          background: '#ffffff',
          width: '100%',
          maxWidth: 480,
          maxHeight: '92vh',
          overflowY: 'auto',
          borderRadius: 20,
          boxShadow: '0 24px 60px rgba(9, 38, 74, 0.28)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            background: 'linear-gradient(135deg, #09264a 0%, #155196 55%, #0d9488 100%)',
            color: '#fff',
            padding: '16px 20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: 17.5, fontWeight: 800 }}>
              {initialPackageTitle
                ? 'হেলথ প্যাকেজ বুকিং'
                : bookingType === 'home_sample'
                  ? 'হোম স্যাম্পল কালেকশন বুকিং'
                  : 'ডায়াগনস্টিক টেস্ট বুকিং'}
            </h3>
            <p style={{ margin: '2px 0 0', fontSize: 12.5, opacity: 0.9 }}>
              আমাদের ল্যাব প্রতিনিধি শীঘ্রই কল করে ডিসকাউন্ট ও সময় নিশ্চিত করবেন
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              border: 'none',
              background: 'rgba(255,255,255,0.2)',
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

        <div style={{ padding: 20 }}>
          {success ? (
            <div style={{ textAlign: 'center', padding: '16px 8px' }}>
              <CheckCircle2 size={50} color="#16a34a" style={{ marginBottom: 10 }} />
              <h4 style={{ margin: '0 0 8px', fontSize: 19, color: '#15803d' }}>
                রিকোয়েস্ট সফলভাবে জমা হয়েছে!
              </h4>
              <p style={{ margin: '0 0 18px', fontSize: 14, color: '#475569', lineHeight: 1.6 }}>
                ধন্যবাদ স্যার/ম্যাডাম! আল-আফিয়াহ ডায়াগনস্টিক ডেস্ক থেকে অল্প সময়ের মধ্যেই আপনার মোবাইলে কল করে ডিসকাউন্টেড মূল্য ও পরীক্ষার সময় নিশ্চিত করা হবে।
              </p>
              <button
                type="button"
                onClick={onClose}
                style={{
                  padding: '10px 24px',
                  borderRadius: 10,
                  border: 'none',
                  background: '#1c5fa8',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: 14,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                ঠিক আছে
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {/* Booking Type Switcher */}
              {!initialPackageTitle && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  {[
                    { id: 'hospital_visit', label: '🏥 হাসপাতালে পরীক্ষা' },
                    { id: 'home_sample', label: '🏠 হোম স্যাম্পল কালেকশন' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setBookingType(opt.id)}
                      style={{
                        padding: '9px 10px',
                        borderRadius: 10,
                        border:
                          bookingType === opt.id
                            ? '2px solid #0d9488'
                            : '1.5px solid #e2e8f0',
                        background: bookingType === opt.id ? '#f0fdfa' : '#fff',
                        color: bookingType === opt.id ? '#0f766e' : '#475569',
                        fontWeight: 700,
                        fontSize: 13,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}

              {(initialPackageTitle || initialServiceName || initialTests.length > 0) && (
                <div
                  style={{
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: 10,
                    padding: '10px 12px',
                    fontSize: 13,
                    color: '#1e293b',
                  }}
                >
                  {initialPackageTitle && (
                    <div>
                      <strong>নির্বাচিত প্যাকেজ:</strong> {initialPackageTitle}
                    </div>
                  )}
                  {initialServiceName && !initialPackageTitle && (
                    <div>
                      <strong>বিভাগ:</strong> {initialServiceName}
                    </div>
                  )}
                  {initialTests.length > 0 && (
                    <div style={{ marginTop: 4 }}>
                      <strong>নির্বাচিত পরীক্ষা ({initialTests.length}):</strong>{' '}
                      <span style={{ color: '#0f766e', fontWeight: 600 }}>
                        {initialTests.join(', ')}
                      </span>
                    </div>
                  )}
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                  রোগীর নাম *
                </label>
                <input
                  type="text"
                  required
                  placeholder="রোগীর পূর্ণ নাম লিখুন"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1.5px solid #cbd5e1',
                    borderRadius: 10,
                    fontSize: 14,
                    fontFamily: 'inherit',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                  মোবাইল নম্বর *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="যেমন: 018XXXXXXXX"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1.5px solid #cbd5e1',
                    borderRadius: 10,
                    fontSize: 14,
                    fontFamily: 'inherit',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                    পছন্দের তারিখ
                  </label>
                  <input
                    type="date"
                    min={getBDTodayString()}
                    max={getBDOffsetDateString(30)}
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '9px 10px',
                      border: '1.5px solid #cbd5e1',
                      borderRadius: 10,
                      fontSize: 13.5,
                      fontFamily: 'inherit',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                    সময়ের স্লট
                  </label>
                  <select
                    value={preferredTime}
                    onChange={(e) => setPreferredTime(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '9.5px 10px',
                      border: '1.5px solid #cbd5e1',
                      borderRadius: 10,
                      fontSize: 13.5,
                      fontFamily: 'inherit',
                      boxSizing: 'border-box',
                    }}
                  >
                    <option value="সকাল (৮:০০ - ১১:০০)">সকাল (৮:০০ - ১১:০০)</option>
                    <option value="দুপুর (১১:০০ - ২:০০)">দুপুর (১১:০০ - ২:০০)</option>
                    <option value="বিকাল (৪:০০ - ৭:০০)">বিকাল (৪:০০ - ৭:০০)</option>
                    <option value="রাত (৭:০০ - ১০:০০)">রাত (৭:০০ - ১০:০০)</option>
                  </select>
                </div>
              </div>

              {bookingType === 'home_sample' && (
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                    বাসার পূর্ণ ঠিকানা (চট্টগ্রাম) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="বাসা/ফ্ল্যাট নং, রোড, এলাকা (যেমন: বাকলিয়া, চকবাজার)"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      border: '1.5px solid #cbd5e1',
                      borderRadius: 10,
                      fontSize: 14,
                      fontFamily: 'inherit',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                  অন্য কোনো পরীক্ষার নাম বা নোট (ঐচ্ছিক)
                </label>
                <textarea
                  rows={2}
                  placeholder="যেমন: ডাক্তারের লেখা টেস্ট বা বিশেষ কোনো জিজ্ঞাসা..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    border: '1.5px solid #cbd5e1',
                    borderRadius: 10,
                    fontSize: 13.5,
                    fontFamily: 'inherit',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              {error && (
                <div
                  style={{
                    padding: '9px 12px',
                    borderRadius: 9,
                    background: '#fef2f2',
                    border: '1px solid #fecaca',
                    color: '#991b1b',
                    fontSize: 13,
                  }}
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: 12,
                  border: 'none',
                  background: 'linear-gradient(135deg, #1c5fa8, #0d9488)',
                  color: '#fff',
                  fontSize: 15,
                  fontWeight: 700,
                  cursor: submitting ? 'wait' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 7,
                  fontFamily: 'inherit',
                }}
              >
                {submitting ? (
                  <>
                    <Loader2 size={17} style={{ animation: 'spin 1s linear infinite' }} />
                    অনুগ্রহ করে অপেক্ষা করুন...
                  </>
                ) : (
                  'রিকোয়েস্ট নিশ্চিত করুন'
                )}
              </button>

              <a
                href={`https://wa.me/8801886776512?text=${whatsappText}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 7,
                  padding: '10px',
                  borderRadius: 10,
                  background: '#dcfce7',
                  color: '#15803d',
                  textDecoration: 'none',
                  fontSize: 13.5,
                  fontWeight: 700,
                }}
              >
                <MessageCircle size={16} /> প্রেসক্রিপশনের ছবি WhatsApp-এ পাঠান
              </a>
            </form>
          )}
        </div>
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export default function DiagnosticLayout({ children }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const megaRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (megaRef.current && !megaRef.current.contains(e.target)) {
        setMegaOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const isDiagActive = pathname.startsWith('/diagnostics') || pathname.startsWith('/tests');

  return (
    <div className="diag-shell">
      <style>{`
        .diag-shell { min-height: 100vh; display: flex; flex-direction: column; background: #f5f9fc; color: #0f172a; font-family: 'Hind Siliguri', 'Noto Sans Bengali', system-ui, sans-serif; }
        .diag-topstrip { background: #09264a; color: #e2e8f0; font-size: 12.5px; padding: 7px 16px; }
        .diag-topstrip-inner { max-width: 1180px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
        .diag-topstrip a { color: #5eead4; text-decoration: none; font-weight: 700; }
        .diag-nav { position: sticky; top: 0; z-index: 60; background: rgba(255,255,255,0.96); backdrop-filter: blur(12px); border-bottom: 1px solid #e2e8f0; box-shadow: 0 2px 14px rgba(15, 23, 42, 0.04); }
        .diag-nav-inner { max-width: 1180px; margin: 0 auto; padding: 11px 16px; display: flex; align-items: center; justify-content: space-between; gap: 14px; }
        .diag-brand { display: flex; align-items: center; gap: 10px; text-decoration: none; color: #0b2e59; }
        .diag-brand img { width: 40px; height: 40px; border-radius: 10px; border: 1px solid #e2e8f0; object-fit: contain; background: #fff; }
        .diag-brand-title { font-size: 16.5px; font-weight: 800; line-height: 1.15; }
        .diag-brand-sub { font-size: 11px; color: #64748b; font-weight: 600; }
        .diag-links { display: flex; align-items: center; gap: 6px; }
        .diag-link { padding: 8px 13px; border-radius: 10px; font-size: 14px; font-weight: 700; color: #334155; text-decoration: none; border: none; background: transparent; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; font-family: inherit; transition: all 0.15s; }
        .diag-link:hover, .diag-link.active { color: #0d9488; background: #f0fdfa; }
        .diag-cta { padding: 9px 16px; border-radius: 11px; background: linear-gradient(135deg, #1c5fa8, #0d9488); color: #fff; font-size: 13.5px; font-weight: 700; border: none; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; font-family: inherit; box-shadow: 0 4px 12px rgba(13, 148, 136, 0.25); text-decoration: none; }
        .diag-cta:hover { opacity: 0.94; transform: translateY(-1px); }
        .diag-mega { position: absolute; top: calc(100% + 10px); left: 50%; transform: translateX(-50%); width: min(860px, calc(100vw - 32px)); background: #ffffff; border: 1px solid #dbe7f3; border-radius: 20px; box-shadow: 0 22px 54px rgba(9, 38, 74, 0.16); padding: 20px; z-index: 80; }
        .diag-mega-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
        .diag-mega-item { display: flex; align-items: flex-start; gap: 10px; padding: 9px 10px; border-radius: 12px; text-decoration: none; color: #0f172a; transition: background 0.15s; }
        .diag-mega-item:hover { background: #f0fdfa; }
        .diag-mega-icon { width: 34px; height: 34px; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .diag-mega-footer { margin-top: 14px; padding-top: 12px; border-top: 1px solid #e2e8f0; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
        .diag-mega-footlink { display: inline-flex; align-items: center; gap: 6px; color: #0f766e; font-size: 13.5px; font-weight: 800; text-decoration: none; }
        .diag-mega-footlink:hover { text-decoration: underline; }
        .diag-mobile-btn { display: none; width: 40px; height: 40px; border-radius: 10px; border: 1px solid #e2e8f0; background: #fff; color: #0f172a; align-items: center; justify-content: center; cursor: pointer; }
        .diag-mobile-panel { background: #fff; border-bottom: 1px solid #e2e8f0; padding: 14px 16px 18px; display: flex; flex-direction: column; gap: 6px; }
        .diag-footer { margin-top: auto; background: linear-gradient(160deg, #071e3d 0%, #0b335c 60%, #0c4d5e 100%); color: #cbd5e1; padding: 44px 16px 24px; }
        .diag-footer-grid { max-width: 1180px; margin: 0 auto; display: grid; grid-template-columns: 1.3fr 1fr 1.2fr 1.1fr; gap: 28px; }
        .diag-footer h4 { margin: 0 0 12px; color: #ffffff; font-size: 15.5px; font-weight: 800; }
        .diag-footer ul { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 7px; }
        .diag-footer a { color: #cbd5e1; text-decoration: none; font-size: 13.5px; transition: color 0.15s; }
        .diag-footer a:hover { color: #5eead4; }
        @media (max-width: 900px) {
          .diag-links { display: none; }
          .diag-mobile-btn { display: flex; }
          .diag-footer-grid { grid-template-columns: 1fr 1fr; }
        }
        @media (max-width: 560px) {
          .diag-topstrip { display: none; }
          .diag-footer-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      {/* Top Info Strip */}
      <div className="diag-topstrip">
        <div className="diag-topstrip-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <PhoneCall size={13} color="#5eead4" /> হটলাইন:{' '}
              <a href="tel:01886776512">০১৮৮৬-৭৭৬৫১২</a> · <a href="tel:01886776513">০১৮৮৬-৭৭৬৫১৩</a>
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Clock size={13} color="#5eead4" /> প্রতিদিন সকাল ৮:০০ – রাত ১০:০০
            </span>
          </div>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <MapPin size={13} color="#5eead4" /> বাকলিয়া এক্সেস রোড, বাকলিয়া, চট্টগ্রাম
          </span>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="diag-nav">
        <div className="diag-nav-inner">
          <Link to="/" className="diag-brand">
            <img src="/pwa-192x192.png" alt="আল-আফিয়াহ হসপিটাল" />
            <div>
              <div className="diag-brand-title">আল-আফিয়াহ হসপিটাল</div>
              <div className="diag-brand-sub">অ্যান্ড ডায়াগনস্টিক সেন্টার</div>
            </div>
          </Link>

          <nav className="diag-links" aria-label="প্রধান নেভিগেশন">
            <Link to="/" className={`diag-link ${pathname === '/' ? 'active' : ''}`}>
              হোম
            </Link>
            <Link to="/all-doctors" className={`diag-link ${pathname === '/all-doctors' ? 'active' : ''}`}>
              আমাদের ডাক্তার
            </Link>

            {/* 3-Column Mega Menu */}
            <div ref={megaRef} style={{ position: 'relative' }}>
              <button
                type="button"
                className={`diag-link ${isDiagActive ? 'active' : ''}`}
                onClick={() => setMegaOpen((o) => !o)}
                aria-expanded={megaOpen}
              >
                ডায়াগনস্টিক সেবা <ChevronDown size={15} />
              </button>

              {megaOpen && (
                <div className="diag-mega">
                  <div className="diag-mega-grid">
                    {DIAGNOSTIC_SERVICES.map((svc) => (
                      <Link
                        key={svc.slug}
                        to={`/diagnostics/${svc.slug}`}
                        className="diag-mega-item"
                        onClick={() => setMegaOpen(false)}
                      >
                        <div
                          className="diag-mega-icon"
                          style={{ background: `${svc.color}16`, color: svc.color }}
                        >
                          <ServiceIcon name={svc.icon} size={17} color={svc.color} />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 13.5, fontWeight: 800, color: '#0f172a', lineHeight: 1.2 }}>
                            {svc.nameEn}
                          </div>
                          <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 2, lineHeight: 1.25 }}>
                            {svc.nameBn}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>

                  <div className="diag-mega-footer">
                    <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
                      <Link
                        to="/diagnostics"
                        className="diag-mega-footlink"
                        onClick={() => setMegaOpen(false)}
                      >
                        সকল ডায়াগনস্টিক সেবা <ArrowRight size={15} />
                      </Link>
                      <Link
                        to="/tests"
                        className="diag-mega-footlink"
                        onClick={() => setMegaOpen(false)}
                      >
                        ৬৫+ পরীক্ষার তালিকা ও সার্চ <ArrowRight size={15} />
                      </Link>
                    </div>
                    <Link
                      to="/packages"
                      className="diag-mega-footlink"
                      style={{ color: '#1c5fa8' }}
                      onClick={() => setMegaOpen(false)}
                    >
                      🎁 হেলথ চেকআপ প্যাকেজ <ArrowRight size={15} />
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link to="/tests" className={`diag-link ${pathname === '/tests' ? 'active' : ''}`}>
              পরীক্ষার তালিকা
            </Link>
            <Link to="/packages" className={`diag-link ${pathname === '/packages' ? 'active' : ''}`}>
              হেলথ প্যাকেজ
            </Link>

            <button
              type="button"
              className="diag-cta"
              onClick={() => navigate('/booking')}
              style={{ marginLeft: 6 }}
            >
              <CalendarPlus size={16} /> সিরিয়াল দিন
            </button>
          </nav>

          <button
            type="button"
            className="diag-mobile-btn"
            onClick={() => setMobileMenuOpen((o) => !o)}
            aria-label="মেনু খুলুন"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="diag-mobile-panel">
            <Link to="/" className="diag-link" onClick={() => setMobileMenuOpen(false)}>
              🏠 হোমপেজ (ডক্টরস প্যানেল)
            </Link>
            <Link to="/all-doctors" className="diag-link" onClick={() => setMobileMenuOpen(false)}>
              👨‍⚕️ আমাদের ডাক্তার তালিকা
            </Link>
            <Link to="/diagnostics" className="diag-link" onClick={() => setMobileMenuOpen(false)}>
              🧪 সকল ডায়াগনস্টিক সেবা
            </Link>
            <Link to="/tests" className="diag-link" onClick={() => setMobileMenuOpen(false)}>
              📋 ৬৫+ পরীক্ষার তালিকা ও সার্চ
            </Link>
            <Link to="/packages" className="diag-link" onClick={() => setMobileMenuOpen(false)}>
              🎁 হেলথ চেকআপ প্যাকেজ
            </Link>
            <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
              <Link
                to="/booking"
                className="diag-cta"
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={() => setMobileMenuOpen(false)}
              >
                <CalendarPlus size={16} /> ডাক্তার সিরিয়াল
              </Link>
              <a
                href="tel:01886776512"
                className="diag-cta"
                style={{ background: '#0f766e', justifyContent: 'center' }}
              >
                <PhoneCall size={15} /> কল করুন
              </a>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main style={{ flex: 1 }}>{children}</main>

      {/* SEO-Rich Modern Footer */}
      <footer className="diag-footer">
        <div className="diag-footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <img
                src="/pwa-192x192.png"
                alt="আল-আফিয়াহ হসপিটাল"
                style={{ width: 42, height: 42, borderRadius: 10, background: '#fff', padding: 2 }}
              />
              <div>
                <div style={{ color: '#fff', fontWeight: 800, fontSize: 16 }}>আল-আফিয়াহ হসপিটাল</div>
                <div style={{ color: '#5eead4', fontSize: 12, fontWeight: 600 }}>অ্যান্ড ডায়াগনস্টিক সেন্টার</div>
              </div>
            </div>
            <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.65, color: '#94a3b8' }}>
              চট্টগ্রামের বাকলিয়ায় বিশেষজ্ঞ ডাক্তারদের নিয়মিত চেম্বার ও আন্তর্জাতিক মানের আধুনিক ডায়াগনস্টিক সেবা—সব এক ছাদের নিচে সাশ্রয়ী মূল্যে।
            </p>
          </div>

          <div>
            <h4>দ্রুত লিংক</h4>
            <ul>
              <li><Link to="/">আজকের ডক্টরস প্যানেল</Link></li>
              <li><Link to="/all-doctors">সকল বিশেষজ্ঞ ডাক্তার</Link></li>
              <li><Link to="/booking">অনলাইন সিরিয়াল বুকিং</Link></li>
              <li><Link to="/diagnostics">সকল ডায়াগনস্টিক সেবা</Link></li>
              <li><Link to="/tests">পরীক্ষার তালিকা ও সার্চ</Link></li>
              <li><Link to="/packages">হেলথ চেকআপ প্যাকেজ</Link></li>
            </ul>
          </div>

          <div>
            <h4>জনপ্রিয় ডায়াগনস্টিক সেবা</h4>
            <ul>
              {DIAGNOSTIC_SERVICES.slice(0, 8).map((s) => (
                <li key={s.slug}>
                  <Link to={`/diagnostics/${s.slug}`}>
                    {s.nameEn} ({s.nameBn})
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4>যোগাযোগ ও ঠিকানা</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9, fontSize: 13.5 }}>
              <div>📍 বাকলিয়া এক্সেস রোড, বাকলিয়া, চট্টগ্রাম।</div>
              <div>
                📞 <a href="tel:01886776512" style={{ color: '#5eead4', fontWeight: 700 }}>০১৮৮৬-৭৭৬৫১২</a> ·{' '}
                <a href="tel:01886776513" style={{ color: '#5eead4', fontWeight: 700 }}>০১৮৮৬-৭৭৬৫১৩</a>
              </div>
              <div>🕒 প্রতিদিন সকাল ৮:০০ – রাত ১০:০০</div>
              <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                <a
                  href="https://www.facebook.com/profile.php?id=61575751396330"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ padding: '6px 12px', borderRadius: 8, background: '#1877f2', color: '#fff', fontWeight: 700, fontSize: 12.5 }}
                >
                  Facebook
                </a>
                <a
                  href="https://www.youtube.com/@AL-AFIYAH-HOSPITAL"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ padding: '6px 12px', borderRadius: 8, background: '#dc2626', color: '#fff', fontWeight: 700, fontSize: 12.5 }}
                >
                  YouTube
                </a>
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            maxWidth: 1180,
            margin: '28px auto 0',
            paddingTop: 18,
            borderTop: '1px solid rgba(255,255,255,0.12)',
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
            fontSize: 12.5,
            color: '#94a3b8',
          }}
        >
          <span>© AlafiyahHospital. All rights reserved.</span>
          <span>চট্টগ্রাম বাকলিয়ায় আপনার বিশ্বস্ত স্বাস্থ্যসেবা সঙ্গী</span>
        </div>
      </footer>
    </div>
  );
}
