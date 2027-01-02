// src/components/PublicCampaignForm.jsx
// ==================================================
// 📱 Public / Field Staff QR Registration Form (General Camp & Blood Grouping Camp)
// ==================================================
import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { DialButton, MapAddressLink } from './ui/LinkedPhoneText';
import {
  Droplets,
  HeartPulse,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Calendar,
  Phone,
  Zap,
  CreditCard,
  RotateCcw,
  ShieldCheck,
  Home,
} from 'lucide-react';
import {
  ALL_BLOOD_GROUP_OPTIONS,
  BLOOD_GROUPS,
  downloadBloodGroupCardPng,
  fetchPublicCampaignInfo,
  getCampaignStatus,
  getCampaignStatusMeta,
  normalizeBDMobile,
  submitPublicCampaignRegistration,
  toBanglaNum,
} from '../services/smsCampaignService';

export default function PublicCampaignForm({ mode = 'general' }) {
  const { campaignId } = useParams();
  const isBlood = mode === 'blood';
  const nameInputRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [campaign, setCampaign] = useState(null);
  const [loadError, setLoadError] = useState('');

  // Rapid staff mode (auto-resets form for next person in camp queue)
  const [staffRapidMode, setStaffRapidMode] = useState(false);
  const [rapidCount, setRapidCount] = useState(0);

  // Form state
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('male');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [bloodGroup, setBloodGroup] = useState('Pending');
  const [willingDonor, setWillingDonor] = useState(false);
  const [lastDonatedDate, setLastDonatedDate] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [submittedResult, setSubmittedResult] = useState(null);
  const [rapidToast, setRapidToast] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const camp = await fetchPublicCampaignInfo(campaignId);
        if (cancelled) return;
        const expectedType = isBlood ? 'blood_grouping' : 'general';
        if ((camp.type || 'general') !== expectedType) {
          setLoadError('এই লিংকটি সঠিক ক্যাম্পেইন ক্যাটাগরির নয়। অনুগ্রহ করে সঠিক QR কোড স্ক্যান করুন।');
          setCampaign(null);
          return;
        }
        setLoadError('');
        setCampaign(camp);
        document.title = `${camp.title} | আল-আফিয়াহ হসপিটাল`;
      } catch (err) {
        if (!cancelled) setLoadError(err.message || 'ক্যাম্পেইনটি খুঁজে পাওয়া যায়নি');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [campaignId, isBlood]);

  const resetFormFields = () => {
    setName('');
    setAge('');
    setMobile('');
    setAddress('');
    setBloodGroup('Pending');
    setWillingDonor(false);
    setLastDonatedDate('');
    setFormError('');
    setTimeout(() => nameInputRef.current?.focus(), 60);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (name.trim().length < 2) {
      setFormError('অনুগ্রহ করে সঠিক নাম লিখুন।');
      return;
    }
    const normMob = normalizeBDMobile(mobile);
    if (!normMob) {
      setFormError('সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 018XXXXXXXX)।');
      return;
    }
    if (address.trim().length < 2) {
      setFormError('অনুগ্রহ করে আপনার এলাকা বা ঠিকানা লিখুন।');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        age,
        mobile: normMob,
        address: address.trim(),
      };
      if (isBlood) {
        payload.gender = gender;
        payload.bloodGroup = bloodGroup;
        payload.willingDonor = willingDonor;
        payload.lastDonatedDate = lastDonatedDate;
      }

      const res = await submitPublicCampaignRegistration({
        campaignId,
        leadType: isBlood ? 'blood_grouping' : 'general',
        data: payload,
      });

      if (staffRapidMode) {
        setRapidCount((c) => c + 1);
        setRapidToast(
          `✅ ${res.record?.name} (${res.record?.bloodGroup && res.record.bloodGroup !== 'Pending' ? res.record.bloodGroup : normMob}) সফলভাবে সেভ হয়েছে${res.resultSmsSent ? ' ও SMS পাঠানো হয়েছে' : ''}!`
        );
        resetFormFields();
        setTimeout(() => setRapidToast(''), 4000);
      } else {
        setSubmittedResult(res);
      }
    } catch (err) {
      setFormError(err.message || 'সাবমিট করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
    } finally {
      setSubmitting(false);
    }
  };

  const themePrimary = isBlood ? '#BE123C' : '#0D7C73';
  const themeDark = isBlood ? '#881337' : '#0F3057';
  const themeSoftBg = isBlood ? '#FFF1F2' : '#F0FAF9';
  const themeSoftBorder = isBlood ? '#FECDD3' : '#B2E2DC';

  return (
    <div
      style={{
        minHeight: '100vh',
        background: isBlood
          ? 'linear-gradient(180deg, #FFF1F2 0%, #F8FAFC 42%)'
          : 'linear-gradient(180deg, #F0FAF9 0%, #F8FAFC 42%)',
        fontFamily: "'Tiro Bangla', 'Hind Siliguri', 'Noto Sans Bengali', system-ui, sans-serif",
        padding: '16px 14px 48px',
        color: '#0F172A',
      }}
    >
      <style>{`
        .pcf-container { max-width: 540px; margin: 0 auto; }
        .pcf-hero h1, .pcf-hero p { color: #ffffff !important; }
        .pcf-card {
          background: #fff;
          border-radius: 20px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 14px 36px rgba(15,23,42,0.06);
          overflow: hidden;
        }
        .pcf-input, .pcf-select {
          width: 100%;
          padding: 12px 14px;
          border: 1.5px solid #cbd5e1;
          border-radius: 12px;
          font-size: 15px;
          font-family: inherit;
          background: #fff;
          color: #0f172a;
          box-sizing: border-box;
          outline: none;
        }
        .pcf-input:focus, .pcf-select:focus {
          border-color: ${themePrimary};
          box-shadow: 0 0 0 3px ${isBlood ? 'rgba(190,18,60,0.14)' : 'rgba(13,124,115,0.14)'};
        }
        .pcf-label {
          display: block;
          font-size: 14px;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 6px;
        }
        .pcf-bg-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 8px;
        }
        @media (max-width: 420px) {
          .pcf-bg-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
        }
      `}</style>

      <div className="pcf-container">
        {/* Top Hospital Identity Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 14,
            padding: '0 4px',
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              color: '#0F172A',
            }}
          >
            <Link to="/" style={{ display: 'inline-flex', textDecoration: 'none' }}>
              <img
                src="/logo.png"
                alt="আল-আফিয়াহ হসপিটাল"
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 10,
                  objectFit: 'contain',
                  background: '#fff',
                  padding: 3,
                  border: '1px solid #e2e8f0',
                }}
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            </Link>
            <div>
              <Link to="/" style={{ fontWeight: 800, fontSize: 16, color: '#12366A', lineHeight: 1.2, textDecoration: 'none', display: 'block' }}>
                আল-আফিয়াহ হসপিটাল
              </Link>
              <MapAddressLink variant="subtle" compact style={{ fontSize: 12, color: '#0369a1' }}>
                বাকলিয়া এক্সেস রোড, চট্টগ্রাম
              </MapAddressLink>
            </div>
          </div>

          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              fontSize: 12.5,
              fontWeight: 700,
              color: '#334155',
              background: '#fff',
              padding: '7px 12px',
              borderRadius: 999,
              border: '1px solid #cbd5e1',
              textDecoration: 'none',
            }}
          >
            <Home size={14} /> হোম
          </Link>
        </div>

        {/* Main Card */}
        <div className="pcf-card">
          {/* Colored Header Banner */}
          <div
            className="pcf-hero"
            style={{
              background: `linear-gradient(135deg, ${themeDark} 0%, ${themePrimary} 100%)`,
              padding: '22px 20px',
              color: '#fff',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  background: 'rgba(255,255,255,0.2)',
                  color: '#ffffff',
                  padding: '4px 12px',
                  borderRadius: 999,
                  fontSize: 12.5,
                  fontWeight: 700,
                }}
              >
                {isBlood ? <Droplets size={14} /> : <HeartPulse size={14} />}
                {isBlood ? 'ব্লাড গ্রুপিং ক্যাম্পেইন রেজিস্ট্রেশন' : 'স্বাস্থ্যসেবা ক্যাম্পেইন রেজিস্ট্রেশন'}
              </div>
              {campaign && (() => {
                const stMeta = getCampaignStatusMeta(campaign);
                return (
                  <span
                    style={{
                      background: stMeta.bg,
                      color: stMeta.color,
                      padding: '3px 10px',
                      borderRadius: 999,
                      fontSize: 11.5,
                      fontWeight: 800,
                    }}
                  >
                    {stMeta.shortLabel}
                  </span>
                );
              })()}
            </div>

            {loading ? (
              <h1 style={{ margin: 0, fontSize: 21, color: '#ffffff' }}>তথ্য লোড হচ্ছে...</h1>
            ) : campaign ? (
              <>
                <h1 style={{ margin: '0 0 8px', fontSize: 22, fontWeight: 800, lineHeight: 1.3, color: '#ffffff' }}>
                  {campaign.title}
                </h1>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, fontSize: 13, color: 'rgba(255,255,255,0.95)' }}>
                  {campaign.date && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <Calendar size={14} /> {campaign.date}
                    </span>
                  )}
                  {campaign.venue && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <MapPin size={14} /> {campaign.venue}
                    </span>
                  )}
                </div>
                {campaign.description && (
                  <p style={{ margin: '10px 0 0', fontSize: 13.5, color: 'rgba(255,255,255,0.94)', lineHeight: 1.55 }}>
                    {campaign.description}
                  </p>
                )}
              </>
            ) : (
              <h1 style={{ margin: 0, fontSize: 20, color: '#ffffff' }}>ক্যাম্পেইন পাওয়া যায়নি</h1>
            )}
          </div>

          <div style={{ padding: '20px' }}>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '36px 10px', color: '#64748b' }}>
                অনুগ্রহ করে অপেক্ষা করুন...
              </div>
            ) : loadError ? (
              <div style={{ textAlign: 'center', padding: '24px 10px' }}>
                <AlertCircle size={40} color="#dc2626" style={{ marginBottom: 10 }} />
                <div style={{ fontWeight: 700, fontSize: 16, color: '#991b1b', marginBottom: 10 }}>{loadError}</div>
                <Link
                  to="/"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '10px 18px',
                    borderRadius: 10,
                    background: '#12366A',
                    color: '#fff',
                    fontWeight: 700,
                    textDecoration: 'none',
                  }}
                >
                  মূল ওয়েবসাইটে যান
                </Link>
              </div>
            ) : campaign && ['pending', 'completed'].includes(getCampaignStatus(campaign)) ? (
              <div style={{ textAlign: 'center', padding: '28px 10px', color: '#334155' }}>
                <AlertCircle size={38} color={getCampaignStatus(campaign) === 'pending' ? '#d97706' : '#0f3057'} style={{ marginBottom: 8 }} />
                <h3 style={{ margin: '0 0 6px', color: '#0f172a' }}>
                  {getCampaignStatus(campaign) === 'pending'
                    ? 'ক্যাম্পেইনটি এখনো শুরু হয়নি (পেন্ডিং)'
                    : 'ক্যাম্পেইনটি সফলভাবে সম্পন্ন হয়েছে'}
                </h3>
                <p style={{ margin: 0, fontSize: 14, lineHeight: 1.75 }}>
                  {getCampaignStatus(campaign) === 'pending'
                    ? 'অনুগ্রহ করে ক্যাম্পেইন শুরু হওয়ার পর পুনরায় চেষ্টা করুন। তথ্যের জন্য কল করুন: '
                    : 'এই ক্যাম্পেইনের অনলাইন রেজিস্ট্রেশন শেষ হয়েছে। যেকোনো তথ্যের জন্য কল করুন: '}
                  <DialButton phone="01886-776512" variant="light" />
                </p>
              </div>
            ) : submittedResult ? (
              /* Success State */
              <div style={{ textAlign: 'center', padding: '12px 4px' }}>
                <div
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: '50%',
                    background: '#DCFCE7',
                    color: '#15803D',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 12,
                  }}
                >
                  <CheckCircle2 size={36} />
                </div>

                <h2 style={{ margin: '0 0 6px', fontSize: 21, color: '#065F46' }}>
                  {submittedResult.isUpdate ? 'তথ্য সফলভাবে আপডেট হয়েছে!' : 'রেজিস্ট্রেশন সফল হয়েছে!'}
                </h2>
                <p style={{ margin: '0 0 16px', fontSize: 14, color: '#475569' }}>
                  আল-আফিয়াহ হসপিটালের ক্যাম্পেইনে অংশগ্রহণের জন্য আন্তরিক ধন্যবাদ।
                </p>

                {/* Summary Box */}
                <div
                  style={{
                    background: themeSoftBg,
                    border: `1.5px solid ${themeSoftBorder}`,
                    borderRadius: 16,
                    padding: 16,
                    textAlign: 'left',
                    marginBottom: 16,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                    <div>
                      <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>নাম</div>
                      <div style={{ fontSize: 18, fontWeight: 800, color: '#0f172a' }}>
                        {submittedResult.record?.name}
                      </div>
                    </div>
                    {isBlood && BLOOD_GROUPS.includes(submittedResult.record?.bloodGroup) && (
                      <div
                        style={{
                          background: '#BE123C',
                          color: '#fff',
                          padding: '8px 16px',
                          borderRadius: 12,
                          fontSize: 22,
                          fontWeight: 800,
                          fontFamily: 'Inter, sans-serif',
                        }}
                      >
                        {submittedResult.record.bloodGroup}
                      </div>
                    )}
                  </div>
                  <div style={{ marginTop: 10, fontSize: 13.5, color: '#334155', display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <div>মোবাইল: <strong>{submittedResult.record?.mobile}</strong></div>
                    {submittedResult.record?.age !== '' && (
                      <div>বয়স: <strong>{toBanglaNum(submittedResult.record?.age)} বছর</strong></div>
                    )}
                    <div>ঠিকানা: <strong>{submittedResult.record?.address}</strong></div>
                  </div>
                  {submittedResult.resultSmsSent && (
                    <div style={{ marginTop: 10, padding: '8px 10px', borderRadius: 10, background: '#DCFCE7', color: '#166534', fontSize: 13, fontWeight: 700 }}>
                      ✅ আপনার মোবাইলে ব্লাড গ্রুপ রেজাল্ট SMS পাঠানো হয়েছে!
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {isBlood && BLOOD_GROUPS.includes(submittedResult.record?.bloodGroup) && (
                    <button
                      type="button"
                      onClick={() => downloadBloodGroupCardPng(submittedResult.record)}
                      style={{
                        width: '100%',
                        padding: '13px 16px',
                        borderRadius: 12,
                        border: 'none',
                        background: '#BE123C',
                        color: '#fff',
                        fontSize: 15,
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                        fontFamily: 'inherit',
                      }}
                    >
                      <CreditCard size={18} /> ডিজিটাল ব্লাড গ্রুপ কার্ড ডাউনলোড করুন (PNG)
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedResult(null);
                      resetFormFields();
                    }}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      borderRadius: 12,
                      border: '1.5px solid #cbd5e1',
                      background: '#fff',
                      color: '#1e293b',
                      fontSize: 14.5,
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 7,
                      fontFamily: 'inherit',
                    }}
                  >
                    <RotateCcw size={16} /> আরেকজনকে রেজিস্ট্রেশন করুন
                  </button>
                </div>
              </div>
            ) : (
              /* Registration Form */
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {campaign && getCampaignStatus(campaign) === 'upcoming' && (
                  <div style={{ padding: '10px 12px', borderRadius: 12, background: '#DBEAFE', border: '1px solid #93C5FD', color: '#1E40AF', fontSize: 13, fontWeight: 700 }}>
                    📅 এটি একটি আপকামিং ক্যাম্পেইন — আপনি অগ্রিম রেজিস্ট্রেশন করতে পারবেন!
                  </div>
                )}

                {/* Field Staff Rapid Mode Strip */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 12px',
                    borderRadius: 12,
                    background: staffRapidMode ? '#FEF3C7' : '#F8FAFC',
                    border: `1px solid ${staffRapidMode ? '#FCD34D' : '#E2E8F0'}`,
                    fontSize: 12.5,
                  }}
                >
                  <label style={{ display: 'flex', alignItems: 'center', gap: 7, cursor: 'pointer', fontWeight: 700, color: '#334155' }}>
                    <input
                      type="checkbox"
                      checked={staffRapidMode}
                      onChange={(e) => setStaffRapidMode(e.target.checked)}
                    />
                    <Zap size={14} color="#D97706" /> স্টাফ দ্রুত এন্ট্রি মোড (অটো রিসেট)
                  </label>
                  {rapidCount > 0 && (
                    <span style={{ background: '#065F46', color: '#fff', padding: '2px 8px', borderRadius: 999, fontWeight: 700, fontSize: 11.5 }}>
                      এন্ট্রি: {toBanglaNum(rapidCount)}
                    </span>
                  )}
                </div>

                {rapidToast && (
                  <div style={{ padding: '10px 12px', borderRadius: 10, background: '#DCFCE7', color: '#166534', fontSize: 13.5, fontWeight: 700 }}>
                    {rapidToast}
                  </div>
                )}

                {formError && (
                  <div style={{ padding: '10px 12px', borderRadius: 10, background: '#FEE2E2', color: '#991B1B', fontSize: 13.5, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 7 }}>
                    <AlertCircle size={16} /> {formError}
                  </div>
                )}

                <div>
                  <label className="pcf-label">সম্পূর্ণ নাম *</label>
                  <input
                    ref={nameInputRef}
                    type="text"
                    required
                    className="pcf-input"
                    placeholder="যেমন: মোঃ রফিকুল ইসলাম"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: isBlood ? '1fr 1fr' : '1fr 1.6fr', gap: 10 }}>
                  <div>
                    <label className="pcf-label">বয়স (বছর) *</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      className="pcf-input"
                      placeholder="যেমন: ৩২"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                    />
                  </div>

                  {isBlood ? (
                    <div>
                      <label className="pcf-label">লিঙ্গ</label>
                      <select className="pcf-select" value={gender} onChange={(e) => setGender(e.target.value)}>
                        <option value="male">পুরুষ</option>
                        <option value="female">নারী</option>
                      </select>
                    </div>
                  ) : (
                    <div>
                      <label className="pcf-label">মোবাইল নম্বর *</label>
                      <input
                        type="tel"
                        inputMode="tel"
                        required
                        className="pcf-input"
                        placeholder="018XXXXXXXX"
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                      />
                    </div>
                  )}
                </div>

                {isBlood && (
                  <div>
                    <label className="pcf-label">মোবাইল নম্বর *</label>
                    <input
                      type="tel"
                      inputMode="tel"
                      required
                      className="pcf-input"
                      placeholder="018XXXXXXXX"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                    />
                  </div>
                )}

                <div>
                  <label className="pcf-label">ঠিকানা / এলাকা *</label>
                  <input
                    type="text"
                    required
                    className="pcf-input"
                    placeholder="যেমন: বাকলিয়া এক্সেস রোড, চট্টগ্রাম"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>

                {isBlood && (
                  <>
                    <div>
                      <label className="pcf-label">রক্তের গ্রুপ (জানা থাকলে বা পরীক্ষার পর সিলেক্ট করুন)</label>
                      <div className="pcf-bg-grid">
                        {ALL_BLOOD_GROUP_OPTIONS.map((bg) => {
                          const active = bloodGroup === bg;
                          const isPending = bg === 'Pending';
                          return (
                            <button
                              key={bg}
                              type="button"
                              onClick={() => setBloodGroup(bg)}
                              style={{
                                gridColumn: isPending ? 'span 4' : undefined,
                                padding: isPending ? '10px' : '11px 6px',
                                borderRadius: 11,
                                border: active ? '2px solid #BE123C' : '1.5px solid #cbd5e1',
                                background: active ? '#BE123C' : '#fff',
                                color: active ? '#fff' : '#0f172a',
                                fontWeight: 800,
                                fontSize: isPending ? 13.5 : 16,
                                cursor: 'pointer',
                                fontFamily: isPending ? 'inherit' : 'Inter, sans-serif',
                              }}
                            >
                              {isPending ? 'এখনো পরীক্ষা হয়নি (ল্যাবে পরে আপডেট হবে)' : bg}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div
                      style={{
                        background: '#FFF1F2',
                        border: '1px solid #FECDD3',
                        borderRadius: 12,
                        padding: '12px 14px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                      }}
                    >
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: '#881337' }}>
                        আপনি কি জরুরি প্রয়োজনে স্বেচ্ছায় রক্তদাতা (ডোনার) হিসেবে যুক্ত হতে চান?
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8 }}>
                        <button
                          type="button"
                          onClick={() => setWillingDonor(false)}
                          style={{
                            padding: '10px 8px',
                            borderRadius: 10,
                            border: !willingDonor ? '2px solid #12366A' : '1.5px solid #cbd5e1',
                            background: !willingDonor ? '#EFF6FF' : '#ffffff',
                            color: !willingDonor ? '#12366A' : '#334155',
                            fontWeight: 700,
                            fontSize: 13,
                            cursor: 'pointer',
                            fontFamily: 'inherit',
                          }}
                        >
                          👤 না, শুধু ব্লাড গ্রুপিং
                        </button>
                        <button
                          type="button"
                          onClick={() => setWillingDonor(true)}
                          style={{
                            padding: '10px 8px',
                            borderRadius: 10,
                            border: willingDonor ? '2px solid #15803D' : '1.5px solid #cbd5e1',
                            background: willingDonor ? '#DCFCE7' : '#ffffff',
                            color: willingDonor ? '#166534' : '#334155',
                            fontWeight: 700,
                            fontSize: 13,
                            cursor: 'pointer',
                            fontFamily: 'inherit',
                          }}
                        >
                          🩸 হ্যাঁ, ডোনার হতে চাই
                        </button>
                      </div>
                      {willingDonor && (
                        <div>
                          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: '#475569', marginBottom: 4 }}>
                            সর্বশেষ রক্তদানের তারিখ (যদি আগে দিয়ে থাকেন · ঐচ্ছিক)
                          </label>
                          <input
                            type="date"
                            className="pcf-input"
                            style={{ padding: '9px 12px', fontSize: 14 }}
                            value={lastDonatedDate}
                            onChange={(e) => setLastDonatedDate(e.target.value)}
                          />
                        </div>
                      )}
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    width: '100%',
                    padding: '14px 18px',
                    borderRadius: 13,
                    border: 'none',
                    background: submitting ? '#94a3b8' : themePrimary,
                    color: '#fff',
                    fontSize: 16,
                    fontWeight: 800,
                    cursor: submitting ? 'not-allowed' : 'pointer',
                    fontFamily: 'inherit',
                    boxShadow: isBlood
                      ? '0 8px 20px -6px rgba(190,18,60,0.45)'
                      : '0 8px 20px -6px rgba(13,124,115,0.45)',
                    marginTop: 4,
                  }}
                >
                  {submitting
                    ? 'সংরক্ষণ হচ্ছে...'
                    : isBlood
                    ? 'ব্লাড গ্রুপিং রেজিস্ট্রেশন সম্পন্ন করুন'
                    : 'রেজিস্ট্রেশন সম্পন্ন করুন'}
                </button>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 12, color: '#64748b' }}>
                  <ShieldCheck size={14} color="#0D7C73" /> আপনার তথ্য আল-আফিয়াহ হসপিটালের কাছে সম্পূর্ণ নিরাপদ।
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Contact Strip Footer */}
        <div
          style={{
            marginTop: 18,
            textAlign: 'center',
            fontSize: 13,
            color: '#475569',
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
          }}
        >
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span>ডাক্তার চেম্বার:</span>
            <DialButton phone="01886-776512" variant="light" compact />
            <DialButton phone="01886-776513" variant="light" compact />
          </div>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span>রিসিপশন, ডায়াগনস্টিক ও ল্যাব:</span>
            <DialButton phone="01898-792305" variant="light" compact />
            <span>· হোয়াটসঅ্যাপ:</span>
            <DialButton phone="01886-776512" variant="light" compact />
          </div>
        </div>
      </div>
    </div>
  );
}
