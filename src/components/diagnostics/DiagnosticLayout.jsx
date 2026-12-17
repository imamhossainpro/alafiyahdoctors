// src/components/diagnostics/DiagnosticLayout.jsx
// ==================================================
// 🏥 Modern Diagnostic Suite Shared Layout, HeroWave & Booking Modal
// ==================================================
import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  FlaskConical,
  Droplets,
  TestTube,
  Microscope,
  ShieldCheck,
  Activity,
  FileSearch,
  ScanLine,
  Radio,
  Waves,
  HeartPulse,
  Heart,
  Stethoscope,
  Home,
  PhoneCall,
  Clock,
  MapPin,
  ChevronDown,
  Menu,
  X,
  ArrowRight,
  CalendarPlus,
  MessageCircle,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { DIAGNOSTIC_SERVICES } from '../../data/diagnosticsData';
import { submitDiagnosticBooking } from '../../services/diagnosticService';
import { getBDTodayString, getBDOffsetDateString } from '../../utils/bdDate';
import './diagnostics.css';

const SERVICE_ICON_MAP = {
  FlaskConical,
  Droplets,
  TestTube,
  Microscope,
  ShieldCheck,
  Activity,
  FileSearch,
  ScanLine,
  Radio,
  Waves,
  HeartPulse,
  Heart,
  Stethoscope,
  Home,
};

export function ServiceIcon({ name, size = 20, color = 'currentColor' }) {
  const IconComp = SERVICE_ICON_MAP[name] || FlaskConical;
  return <IconComp size={size} color={color} />;
}

export function HeroWave({ fill = '#f6f9fa' }) {
  return (
    <svg
      className="diag-hero-wave"
      viewBox="0 0 1440 56"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d="M0,28 C360,64 1080,64 1440,28 L1440,56 L0,56 Z" fill={fill} />
    </svg>
  );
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

  const inputStyle = {
    width: '100%',
    padding: '11px 14px',
    border: '1.5px solid #cbd9df',
    borderRadius: 11,
    fontSize: 14.5,
    color: '#0f2433',
    background: '#ffffff',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
    outline: 'none',
  };

  const labelStyle = {
    display: 'block',
    fontSize: 13.5,
    fontWeight: 600,
    color: '#334155',
    marginBottom: 6,
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="ডায়াগনস্টিক টেস্ট বুকিং"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(8, 36, 48, 0.62)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        overflowY: 'auto',
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 500,
          background: '#ffffff',
          borderRadius: 22,
          overflow: 'hidden',
          boxShadow: '0 28px 64px -16px rgba(8, 36, 48, 0.45)',
          fontFamily: "'Hind Siliguri', 'Noto Sans Bengali', sans-serif",
        }}
      >
        <div
          style={{
            background: 'linear-gradient(135deg, #082836 0%, #0e5260 100%)',
            color: '#ffffff',
            padding: '20px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div>
            <div style={{ fontSize: 18.5, fontWeight: 700, lineHeight: 1.25 }}>
              {bookingType === 'home_sample'
                ? 'হোম স্যাম্পল কালেকশন বুকিং'
                : bookingType === 'package'
                ? 'হেলথ চেকআপ প্যাকেজ বুকিং'
                : 'ডায়াগনস্টিক টেস্ট বুকিং'}
            </div>
            <div style={{ fontSize: 13, color: 'rgba(204, 251, 241, 0.9)', marginTop: 3 }}>
              আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              border: 'none',
              background: 'rgba(255,255,255,0.14)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: 24, maxHeight: '78vh', overflowY: 'auto' }}>
          {success ? (
            <div style={{ textAlign: 'center', padding: '16px 8px' }}>
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  background: '#ecf8f7',
                  color: '#0d7c7b',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 14px',
                }}
              >
                <CheckCircle2 size={34} />
              </div>
              <h3 style={{ margin: '0 0 8px', fontSize: 21, fontWeight: 700, color: '#0f2433' }}>
                আপনার রিকোয়েস্ট গৃহীত হয়েছে!
              </h3>
              <p style={{ margin: '0 0 20px', fontSize: 14.5, color: '#475569', lineHeight: 1.7 }}>
                ধন্যবাদ! আমাদের ল্যাব প্রতিনিধি খুব শীঘ্রই আপনার মোবাইল নম্বরে কল করে সময় ও ডিসকাউন্টেড মূল্য নিশ্চিত করবেন।
              </p>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                <a
                  href={`https://wa.me/8801886776512?text=${whatsappText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 7,
                    padding: '10px 18px',
                    borderRadius: 11,
                    background: '#15803d',
                    color: '#ffffff',
                    textDecoration: 'none',
                    fontWeight: 700,
                    fontSize: 14,
                  }}
                >
                  <MessageCircle size={16} /> প্রেসক্রিপশন পাঠান
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  style={{
                    padding: '10px 22px',
                    borderRadius: 11,
                    border: '1.5px solid #cbd9df',
                    background: '#ffffff',
                    color: '#0f2433',
                    fontWeight: 700,
                    fontSize: 14,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Booking Type Segmented Toggle */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 6,
                  padding: 4,
                  borderRadius: 12,
                  background: '#f1f6f7',
                }}
              >
                {[
                  { id: 'hospital_visit', label: 'ল্যাবে এসে পরীক্ষা' },
                  { id: 'home_sample', label: 'হোম স্যাম্পল কালেকশন' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setBookingType(opt.id)}
                    style={{
                      padding: '9px 10px',
                      borderRadius: 9,
                      border: 'none',
                      background: bookingType === opt.id ? '#ffffff' : 'transparent',
                      color: bookingType === opt.id ? '#0d7c7b' : '#475569',
                      fontWeight: 700,
                      fontSize: 13.5,
                      boxShadow: bookingType === opt.id ? '0 2px 8px rgba(10,46,61,0.08)' : 'none',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {(initialPackageTitle || initialServiceName || initialTests.length > 0) && (
                <div
                  style={{
                    padding: '12px 14px',
                    borderRadius: 12,
                    background: '#ecf8f7',
                    border: '1px solid #bfe5e2',
                    fontSize: 13.5,
                    color: '#0f2433',
                    lineHeight: 1.55,
                  }}
                >
                  {initialPackageTitle && (
                    <div>
                      <strong>নির্বাচিত প্যাকেজ:</strong> {initialPackageTitle}
                    </div>
                  )}
                  {initialServiceName && !initialPackageTitle && (
                    <div>
                      <strong>নির্বাচিত বিভাগ:</strong> {initialServiceName}
                    </div>
                  )}
                  {initialTests.length > 0 && (
                    <div style={{ marginTop: 4 }}>
                      <strong>পরীক্ষাসমূহ ({initialTests.length}):</strong> {initialTests.join(', ')}
                    </div>
                  )}
                </div>
              )}

              <div>
                <label style={labelStyle}>রোগীর নাম *</label>
                <input
                  type="text"
                  required
                  placeholder="পূর্ণ নাম লিখুন"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>মোবাইল নম্বর *</label>
                <input
                  type="tel"
                  required
                  placeholder="যেমন: 018XXXXXXXX"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  style={inputStyle}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={labelStyle}>পছন্দের তারিখ</label>
                  <input
                    type="date"
                    min={getBDTodayString()}
                    max={getBDOffsetDateString(30)}
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>সময়ের স্লট</label>
                  <select
                    value={preferredTime}
                    onChange={(e) => setPreferredTime(e.target.value)}
                    style={inputStyle}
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
                  <label style={labelStyle}>বাসার পূর্ণ ঠিকানা (চট্টগ্রাম) *</label>
                  <input
                    type="text"
                    required
                    placeholder="বাসা/ফ্ল্যাট নং, রোড, এলাকা (যেমন: বাকলিয়া, চকবাজার)"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    style={inputStyle}
                  />
                </div>
              )}

              <div>
                <label style={labelStyle}>অন্য কোনো পরীক্ষার নাম বা নোট (ঐচ্ছিক)</label>
                <textarea
                  rows={2}
                  placeholder="যেমন: ডাক্তারের লেখা টেস্ট বা বিশেষ কোনো জিজ্ঞাসা..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  style={inputStyle}
                />
              </div>

              {error && (
                <div
                  style={{
                    padding: '10px 14px',
                    borderRadius: 10,
                    background: '#fef2f2',
                    border: '1px solid #fecaca',
                    color: '#991b1b',
                    fontSize: 13.5,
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
                  padding: '13px',
                  borderRadius: 12,
                  border: 'none',
                  background: '#c95b3c',
                  color: '#ffffff',
                  fontSize: 15,
                  fontWeight: 700,
                  cursor: submitting ? 'wait' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  fontFamily: 'inherit',
                  boxShadow: '0 8px 20px -6px rgba(201, 91, 60, 0.5)',
                }}
              >
                {submitting ? (
                  <>
                    <Loader2 size={17} style={{ animation: 'diagSpin 1s linear infinite' }} />
                    অনুগ্রহ করে অপেক্ষা করুন...
                  </>
                ) : (
                  'বুকিং রিকোয়েস্ট নিশ্চিত করুন'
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
                  padding: '11px',
                  borderRadius: 11,
                  background: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  color: '#15803d',
                  textDecoration: 'none',
                  fontSize: 14,
                  fontWeight: 700,
                }}
              >
                <MessageCircle size={16} /> প্রেসক্রিপশনের ছবি WhatsApp-এ পাঠান
              </a>
            </form>
          )}
        </div>
      </div>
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

  const isDiagActive = pathname.startsWith('/diagnostics');

  return (
    <div className="diag-shell">
      {/* Slim Top Utility Strip */}
      <div className="diag-topstrip">
        <div className="diag-topstrip-inner">
          <div className="diag-topstrip-group">
            <span className="diag-topstrip-item">
              <PhoneCall size={13} color="#5eead4" /> হটলাইন:{' '}
              <a href="tel:01886776512">০১৮৮৬-৭৭৬৫১২</a> · <a href="tel:01886776513">০১৮৮৬-৭৭৬৫১৩</a>
            </span>
            <span className="diag-topstrip-item">
              <Clock size={13} color="#5eead4" /> প্রতিদিন সকাল ৮:০০ – রাত ১০:০০
            </span>
          </div>
          <span className="diag-topstrip-item">
            <MapPin size={13} color="#5eead4" /> বাকলিয়া এক্সেস রোড, বাকলিয়া, চট্টগ্রাম
          </span>
        </div>
      </div>

      {/* Main Sticky Glass Header */}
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
                className={`diag-link ${isDiagActive || megaOpen ? 'active' : ''}`}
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
                        <div className="diag-mega-icon">
                          <ServiceIcon name={svc.icon} size={17} color="#0d7c7b" />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div className="diag-mega-en">{svc.nameEn}</div>
                          <div className="diag-mega-bn">{svc.nameBn}</div>
                        </div>
                      </Link>
                    ))}
                  </div>

                  <div className="diag-mega-footer">
                    <div style={{ display: 'flex', gap: 22, flexWrap: 'wrap' }}>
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
                        পরীক্ষার তালিকা ও সার্চ <ArrowRight size={15} />
                      </Link>
                    </div>
                    <Link
                      to="/packages"
                      className="diag-mega-footlink"
                      style={{ color: '#c95b3c' }}
                      onClick={() => setMegaOpen(false)}
                    >
                      হেলথ চেকআপ প্যাকেজ <ArrowRight size={15} />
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
              style={{ marginLeft: 10 }}
            >
              <CalendarPlus size={16} /> অ্যাপয়েন্টমেন্ট নিন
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
              হোমপেজ (ডক্টরস প্যানেল)
            </Link>
            <Link to="/all-doctors" className="diag-link" onClick={() => setMobileMenuOpen(false)}>
              আমাদের ডাক্তার তালিকা
            </Link>
            <Link to="/diagnostics" className={`diag-link ${pathname === '/diagnostics' ? 'active' : ''}`} onClick={() => setMobileMenuOpen(false)}>
              সকল ডায়াগনস্টিক সেবা
            </Link>
            <Link to="/tests" className={`diag-link ${pathname === '/tests' ? 'active' : ''}`} onClick={() => setMobileMenuOpen(false)}>
              ৬৫+ পরীক্ষার তালিকা ও সার্চ
            </Link>
            <Link to="/packages" className={`diag-link ${pathname === '/packages' ? 'active' : ''}`} onClick={() => setMobileMenuOpen(false)}>
              হেলথ চেকআপ প্যাকেজ
            </Link>
            <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
              <Link
                to="/booking"
                className="diag-cta"
                style={{ flex: 1 }}
                onClick={() => setMobileMenuOpen(false)}
              >
                <CalendarPlus size={16} /> ডাক্তার সিরিয়াল
              </Link>
              <a
                href="tel:01886776512"
                className="diag-cta"
                style={{ background: '#0d7c7b', boxShadow: 'none' }}
              >
                <PhoneCall size={15} /> কল করুন
              </a>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main style={{ flex: 1 }}>{children}</main>

      {/* Modern Clinical Footer */}
      <footer className="diag-footer">
        <div className="diag-container">
          <div className="diag-footer-grid">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <img
                  src="/pwa-192x192.png"
                  alt="আল-আফিয়াহ হসপিটাল"
                  style={{ width: 44, height: 44, borderRadius: 12, background: '#ffffff', padding: 3 }}
                />
                <div>
                  <div style={{ color: '#ffffff', fontWeight: 700, fontSize: 16.5 }}>আল-আফিয়াহ হসপিটাল</div>
                  <div style={{ color: '#5eead4', fontSize: 12.5, fontWeight: 600 }}>অ্যান্ড ডায়াগনস্টিক সেন্টার</div>
                </div>
              </div>
              <p style={{ fontSize: 14, lineHeight: 1.75, color: 'rgba(226, 232, 240, 0.78)' }}>
                চট্টগ্রামের বাকলিয়ায় অভিজ্ঞ বিশেষজ্ঞ চিকিৎসক ও আধুনিক মান-নিয়ন্ত্রিত ডায়াগনস্টিক সেবা—সব এক ছাদের নিচে সাশ্রয়ী মূল্যে।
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
              <h4>ডায়াগনস্টিক বিভাগ</h4>
              <ul>
                {DIAGNOSTIC_SERVICES.slice(0, 7).map((s) => (
                  <li key={s.slug}>
                    <Link to={`/diagnostics/${s.slug}`}>{s.nameEn}</Link>
                  </li>
                ))}
                <li>
                  <Link to="/diagnostics" style={{ color: '#f59e0b', fontWeight: 700 }}>
                    সব সেবা দেখুন →
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4>যোগাযোগ</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 11, fontSize: 14, lineHeight: 1.6 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  <MapPin size={16} color="#5eead4" style={{ flexShrink: 0, marginTop: 3 }} />
                  <span>বাকলিয়া এক্সেস রোড, বাকলিয়া, চট্টগ্রাম।</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <PhoneCall size={15} color="#5eead4" style={{ flexShrink: 0 }} />
                  <span>
                    <a href="tel:01886776512" style={{ color: '#ffffff', fontWeight: 700 }}>০১৮৮৬-৭৭৬৫১২</a> ·{' '}
                    <a href="tel:01886776513" style={{ color: '#ffffff', fontWeight: 700 }}>০১৮৮৬-৭৭৬৫১৩</a>
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Clock size={15} color="#5eead4" style={{ flexShrink: 0 }} />
                  <span>প্রতিদিন সকাল ৮:০০ – রাত ১০:০০</span>
                </div>
                <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
                  <a
                    href="https://www.facebook.com/profile.php?id=61575751396330"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="diag-footer-social"
                  >
                    Facebook
                  </a>
                  <a
                    href="https://www.youtube.com/@AL-AFIYAH-HOSPITAL"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="diag-footer-social"
                  >
                    YouTube
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="diag-footer-bottom">
            <span>© AlafiyahHospital. All rights reserved.</span>
            <span>চট্টগ্রাম বাকলিয়ায় আপনার বিশ্বস্ত স্বাস্থ্যসেবা সঙ্গী</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
