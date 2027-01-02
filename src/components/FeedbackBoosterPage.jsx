// src/components/FeedbackBoosterPage.jsx
// ==================================================
// ⭐ Google Maps 5-Star Review Booster & Private Feedback Shield (/feedback & /feedback/:appointmentId)
// ==================================================
// ✅ 4-5★ -> Warm appreciation + direct redirect/button to Al-Afiyah Google Maps Review
// ✅ 1-3★ -> Private complaint form -> strictly saved for Admin/Super Admin only (NEVER Google Maps)
// ==================================================
import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  Star,
  ExternalLink,
  CheckCircle2,
  ShieldCheck,
  MessageSquareHeart,
  PhoneCall,
  Copy,
  Check,
  ArrowLeft,
  Sparkles,
  HeartHandshake,
  AlertCircle,
} from 'lucide-react';
import { db, doc, getDoc } from '../firebase';
import { DialButton, MapAddressLink } from './ui/LinkedPhoneText';
import { applyPageSEO } from '../utils/seoMeta';
import {
  DEFAULT_HOSPITAL_ID,
  DEFAULT_GOOGLE_REVIEW_URL,
  PRIVATE_COMPLAINT_CATEGORIES,
  getReviewBoosterConfig,
  submitSmartFeedback,
} from '../services/reviewBoosterService';

const RATING_META = {
  1: { emoji: '😞', label: 'খুবই অসন্তুষ্ট', color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
  2: { emoji: '😕', label: 'অসন্তুষ্ট', color: '#ea580c', bg: '#fff7ed', border: '#fed7aa' },
  3: { emoji: '😐', label: 'মোটামুটি', color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
  4: { emoji: '😊', label: 'খুব ভালো লেগেছে', color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4' },
  5: { emoji: '🤩', label: 'অসাধারণ সেবা!', color: '#059669', bg: '#ecfdf5', border: '#a7f3d0' },
};

export default function FeedbackBoosterPage() {
  const { appointmentId } = useParams();
  const [searchParams] = useSearchParams();

  const [loadingAppt, setLoadingAppt] = useState(Boolean(appointmentId));
  const [googleReviewUrl, setGoogleReviewUrl] = useState(DEFAULT_GOOGLE_REVIEW_URL);
  const [appointment, setAppointment] = useState(null);

  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [patientName, setPatientName] = useState(() => searchParams.get('name') || '');
  const [patientMobile, setPatientMobile] = useState(() => searchParams.get('mobile') || '');
  const [doctorName, setDoctorName] = useState(() => searchParams.get('doctor') || '');
  const [deptName, setDeptName] = useState(() => searchParams.get('dept') || '');
  const [comment, setComment] = useState('');
  const [complaintCategory, setComplaintCategory] = useState('');
  const [wantsCallback, setWantsCallback] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedResult, setSubmittedResult] = useState(null); // { isHappy, comment }
  const [copiedComment, setCopiedComment] = useState(false);

  useEffect(() => {
    applyPageSEO({
      title: 'আপনার মতামত দিন | আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার, চট্টগ্রাম',
      description:
        'আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রামে আপনার অভিজ্ঞতা শেয়ার করুন। আপনার মতামত আমাদের সেবার মান আরও উন্নত করতে সাহায্য করে।',
      path: appointmentId ? `/feedback/${appointmentId}` : '/feedback',
    });
  }, [appointmentId]);

  useEffect(() => {
    let active = true;

    getReviewBoosterConfig(DEFAULT_HOSPITAL_ID).then((cfg) => {
      if (active && cfg?.googleReviewUrl) {
        setGoogleReviewUrl(cfg.googleReviewUrl);
      }
    });

    if (!appointmentId) {
      setLoadingAppt(false);
      return () => {
        active = false;
      };
    }

    getDoc(doc(db, 'hospitals', DEFAULT_HOSPITAL_ID, 'appointments', appointmentId))
      .then((snap) => {
        if (!active) return;
        if (snap.exists()) {
          const data = { id: snap.id, ...snap.data() };
          setAppointment(data);
          setPatientName((prev) => prev || data.name || data.nameEn || '');
          setPatientMobile((prev) => prev || data.mobile || '');
          setDoctorName((prev) => prev || data.doctorName || '');
          setDeptName((prev) => prev || data.doctorDept || '');
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingAppt(false);
      });

    return () => {
      active = false;
    };
  }, [appointmentId]);

  const activeRating = hoverRating || rating;
  const ratingInfo = RATING_META[activeRating] || null;
  const isHappy = rating >= 4;
  const isUnhappy = rating >= 1 && rating <= 3;

  const visitLabel = useMemo(() => {
    if (doctorName) return `${doctorName}${deptName ? ` (${deptName})` : ''}`;
    return 'আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার';
  }, [doctorName, deptName]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!rating) {
      setErrorMsg('অনুগ্রহ করে প্রথমে স্টার রেটিং নির্বাচন করুন।');
      return;
    }
    if (!patientName.trim() || patientName.trim().length < 2) {
      setErrorMsg('অনুগ্রহ করে আপনার নাম লিখুন।');
      return;
    }
    if (isUnhappy && !comment.trim() && !complaintCategory) {
      setErrorMsg('অনুগ্রহ করে আপনার অসুবিধার ধরন বা সংক্ষিপ্ত বিবরণ দিন যাতে আমরা সমাধান করতে পারি।');
      return;
    }

    setSubmitting(true);
    try {
      const saved = await submitSmartFeedback(DEFAULT_HOSPITAL_ID, {
        appointmentId: appointment?.id || '',
        doctorId: appointment?.doctorId || 'hospital_general',
        doctorName: doctorName || appointment?.doctorName || 'আল-আফিয়াহ হসপিটাল',
        deptName: deptName || appointment?.doctorDept || '',
        patientName: patientName.trim(),
        patientMobile: patientMobile.trim(),
        visitDate: appointment?.bookingDate || new Date().toISOString().slice(0, 10),
        rating,
        comment: comment.trim(),
        complaintCategory: isUnhappy ? complaintCategory || 'অন্যান্য' : '',
        wantsCallback: isUnhappy ? wantsCallback : false,
      });

      setSubmittedResult({
        isHappy: saved.isHappy,
        rating: saved.rating,
        comment: saved.comment,
      });
    } catch (err) {
      setErrorMsg(err?.message || 'মতামত পাঠানো যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyAndOpenGoogle = async () => {
    if (submittedResult?.comment) {
      try {
        await navigator.clipboard.writeText(submittedResult.comment);
        setCopiedComment(true);
        setTimeout(() => setCopiedComment(false), 3000);
      } catch {
        // ignore clipboard error on restricted browser
      }
    }
    window.open(googleReviewUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(160deg, #f0fdfa 0%, #f8fafc 45%, #eff6ff 100%)',
        padding: '24px 16px 48px',
        fontFamily: "'Tiro Bangla', 'Hind Siliguri', 'Noto Sans Bengali', system-ui, sans-serif",
      }}
    >
      <div style={{ maxWidth: 560, margin: '0 auto' }}>
        {/* Top Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              background: '#ffffff',
              padding: '8px 16px',
              borderRadius: 999,
              border: '1px solid #e2e8f0',
              boxShadow: '0 4px 14px rgba(15,41,66,0.06)',
            }}
          >
            <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
              <img
                src="/pwa-192x192.png"
                alt="আল-আফিয়াহ হসপিটাল"
                style={{ width: 32, height: 32, borderRadius: 8 }}
              />
            </Link>
            <div style={{ textAlign: 'left' }}>
              <Link to="/" style={{ fontWeight: 800, fontSize: 14.5, color: '#0F2942', lineHeight: 1.2, textDecoration: 'none', display: 'block' }}>
                আল-আফিয়াহ হসপিটাল
              </Link>
              <MapAddressLink variant="subtle" compact style={{ fontSize: 11.5, color: '#0D7C73', fontWeight: 600 }}>
                বাকলিয়া এক্সেস রোড, চট্টগ্রাম
              </MapAddressLink>
            </div>
          </div>
        </div>

        {/* Main Card */}
        <div
          style={{
            background: '#ffffff',
            borderRadius: 22,
            border: '1px solid #e2e8f0',
            boxShadow: '0 16px 42px rgba(15,41,66,0.08)',
            overflow: 'hidden',
          }}
        >
          {/* Accent Header Bar */}
          <div
            style={{
              background: 'linear-gradient(135deg, #0F2942 0%, #0D7C73 100%)',
              padding: '22px 22px 20px',
              color: '#ffffff',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: 'rgba(255,255,255,0.16)',
                padding: '4px 12px',
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 700,
                marginBottom: 8,
              }}
            >
              <MessageSquareHeart size={14} /> রোগীর অভিজ্ঞতা ও মতামত
            </div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, lineHeight: 1.35, color: '#ffffff' }}>
              আমাদের সেবা আপনার কেমন লেগেছে?
            </h1>
            <p style={{ margin: '6px 0 0', fontSize: 13.5, color: '#ccfbf1' }}>
              {loadingAppt ? 'আপনার ভিজিটের তথ্য লোড হচ্ছে...' : visitLabel}
            </p>
          </div>

          <div style={{ padding: '24px 22px' }}>
            {/* ==================================================
                STATE A: 4-5★ HAPPY PATIENT -> GOOGLE MAPS REVIEW CTA
               ================================================== */}
            {submittedResult && submittedResult.isHappy ? (
              <div style={{ textAlign: 'center' }}>
                <div
                  style={{
                    width: 68,
                    height: 68,
                    borderRadius: '50%',
                    background: '#ecfdf5',
                    border: '2px solid #86efac',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 14,
                  }}
                >
                  <Sparkles size={32} color="#059669" />
                </div>
                <h2 style={{ margin: '0 0 8px', fontSize: 21, color: '#065f46', fontWeight: 800 }}>
                  অসংখ্য ধন্যবাদ, {patientName}! 🎉
                </h2>
                <p style={{ margin: '0 0 18px', fontSize: 14.5, color: '#334155', lineHeight: 1.65 }}>
                  আপনার <strong>{submittedResult.rating} স্টার</strong> ভালোবাসা আমাদের পুরো টিমকে অনুপ্রাণিত করলো।
                  অনুগ্রহ করে মাত্র ১০ সেকেন্ড সময় দিয়ে <strong>Google Maps</strong>-এ একটি রিভিউ দিলে চট্টগ্রামের অন্যান্য রোগীরাও সঠিক হাসপাতাল খুঁজে পেতে উপকৃত হবেন।
                </p>

                {submittedResult.comment && (
                  <div
                    style={{
                      background: '#f8fafc',
                      border: '1px dashed #cbd5e1',
                      borderRadius: 12,
                      padding: '12px 14px',
                      marginBottom: 16,
                      textAlign: 'left',
                    }}
                  >
                    <div style={{ fontSize: 11.5, fontWeight: 700, color: '#64748b', marginBottom: 4 }}>
                      আপনার লেখা মতামত (নিচের বাটনে চাপলে অটো কপি হয়ে যাবে):
                    </div>
                    <div style={{ fontSize: 13.5, color: '#0f172a', whiteSpace: 'pre-wrap' }}>
                      “{submittedResult.comment}”
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleCopyAndOpenGoogle}
                  style={{
                    width: '100%',
                    padding: '14px 18px',
                    borderRadius: 14,
                    border: 'none',
                    background: 'linear-gradient(135deg, #0D7C73 0%, #059669 100%)',
                    color: '#ffffff',
                    fontSize: 16,
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    boxShadow: '0 10px 24px rgba(5,150,105,0.28)',
                    fontFamily: 'inherit',
                  }}
                >
                  <Star size={19} fill="#fde047" color="#fde047" />
                  Google Maps-এ ৫-স্টার রিভিউ দিন
                  <ExternalLink size={16} />
                </button>

                {copiedComment && (
                  <div
                    style={{
                      marginTop: 10,
                      fontSize: 12.5,
                      color: '#059669',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                    }}
                  >
                    <Check size={14} /> আপনার লেখাটি কপি হয়েছে — Google Maps-এ সরাসরি Paste করতে পারবেন!
                  </div>
                )}

                <div style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid #f1f5f9' }}>
                  <Link
                    to="/"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      color: '#475569',
                      fontSize: 13.5,
                      fontWeight: 700,
                      textDecoration: 'none',
                    }}
                  >
                    <ArrowLeft size={15} /> হোম পেজে ফিরে যান
                  </Link>
                </div>
              </div>
            ) : submittedResult && !submittedResult.isHappy ? (
              /* ==================================================
                 STATE B: 1-3★ UNHAPPY PATIENT -> PRIVATE ASSURANCE (NO GOOGLE LINK)
                 ================================================== */
              <div style={{ textAlign: 'center' }}>
                <div
                  style={{
                    width: 68,
                    height: 68,
                    borderRadius: '50%',
                    background: '#eff6ff',
                    border: '2px solid #93c5fd',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 14,
                  }}
                >
                  <HeartHandshake size={32} color="#1d4ed8" />
                </div>
                <h2 style={{ margin: '0 0 8px', fontSize: 20, color: '#0F2942', fontWeight: 800 }}>
                  আপনার মতামত আমাদের ম্যানেজমেন্টের কাছে পৌঁছেছে
                </h2>
                <p style={{ margin: '0 0 18px', fontSize: 14.5, color: '#334155', lineHeight: 1.7 }}>
                  আপনার সাময়িক অসুবিধার জন্য আমরা আন্তরিকভাবে দুঃখিত। আপনার অভিযোগটি{' '}
                  <strong>সম্পূর্ণ গোপনভাবে</strong> সরাসরি হাসপাতালের পরিচালনা পর্ষদের কাছে পাঠানো হয়েছে। আমরা দ্রুত বিষয়টি খতিয়ে দেখে ব্যবস্থা নেবো এবং প্রয়োজনে আপনার সাথে যোগাযোগ করবো।
                </p>

                <div
                  style={{
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: 12,
                    padding: '12px 14px',
                    marginBottom: 18,
                    fontSize: 13.5,
                    color: '#334155',
                  }}
                >
                  জরুরি প্রয়োজনে সরাসরি হেল্পলাইনে কথা বলুন:{' '}
                  <DialButton phone="০১৮৮৬-৭৭৬৫১২" variant="light" />
                </div>

                <Link
                  to="/"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '10px 18px',
                    borderRadius: 10,
                    background: '#0F2942',
                    color: '#ffffff',
                    fontSize: 14,
                    fontWeight: 700,
                    textDecoration: 'none',
                  }}
                >
                  <ArrowLeft size={15} /> হোম পেজে ফিরে যান
                </Link>
              </div>
            ) : (
              /* ==================================================
                 STATE C: INTERACTIVE STAR SELECTOR & SMART FORM
                 ================================================== */
              <form onSubmit={handleSubmit}>
                {/* Star Picker */}
                <div style={{ textAlign: 'center', marginBottom: 18 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#334155', marginBottom: 10 }}>
                    নিচের স্টারে ট্যাপ করে আপনার অভিজ্ঞতা রেট করুন:
                  </div>
                  <div style={{ display: 'inline-flex', gap: 10, alignItems: 'center' }}>
                    {[1, 2, 3, 4, 5].map((starNum) => {
                      const filled = starNum <= activeRating;
                      return (
                        <button
                          key={starNum}
                          type="button"
                          onMouseEnter={() => setHoverRating(starNum)}
                          onMouseLeave={() => setHoverRating(0)}
                          onClick={() => {
                            setRating(starNum);
                            setErrorMsg('');
                          }}
                          aria-label={`${starNum} স্টার`}
                          style={{
                            border: 'none',
                            background: 'transparent',
                            cursor: 'pointer',
                            padding: 4,
                            transform: filled ? 'scale(1.14)' : 'scale(1)',
                            transition: 'transform 0.15s ease',
                          }}
                        >
                          <Star
                            size={40}
                            fill={filled ? '#f59e0b' : '#f1f5f9'}
                            color={filled ? '#f59e0b' : '#cbd5e1'}
                            strokeWidth={1.8}
                          />
                        </button>
                      );
                    })}
                  </div>

                  {ratingInfo && (
                    <div
                      style={{
                        marginTop: 12,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '6px 14px',
                        borderRadius: 999,
                        background: ratingInfo.bg,
                        border: `1px solid ${ratingInfo.border}`,
                        color: ratingInfo.color,
                        fontWeight: 800,
                        fontSize: 14,
                      }}
                    >
                      <span style={{ fontSize: 18 }}>{ratingInfo.emoji}</span>
                      <span>
                        {activeRating}/5 — {ratingInfo.label}
                      </span>
                    </div>
                  )}
                </div>

                {/* Branch-specific guidance banner */}
                {isUnhappy && (
                  <div
                    style={{
                      background: '#fffbeb',
                      border: '1px solid #fde68a',
                      borderRadius: 12,
                      padding: '12px 14px',
                      marginBottom: 16,
                      fontSize: 13,
                      color: '#92400e',
                      lineHeight: 1.6,
                    }}
                  >
                    <strong>আমরা দুঃখিত!</strong> কোথায় আমাদের ঘাটতি ছিল তা নিচে জানান — এটি পাবলিক হবে না, সরাসরি আমাদের সুপার এডমিন/ম্যানেজমেন্টের কাছে প্রাইভেটভাবে যাবে।
                  </div>
                )}

                {isHappy && (
                  <div
                    style={{
                      background: '#f0fdfa',
                      border: '1px solid #99f6e4',
                      borderRadius: 12,
                      padding: '12px 14px',
                      marginBottom: 16,
                      fontSize: 13,
                      color: '#115e59',
                      lineHeight: 1.6,
                    }}
                  >
                    <strong>ধন্যবাদ!</strong> আপনার সুন্দর অভিজ্ঞতা সংক্ষেপে লিখে সাবমিট করলে পরবর্তী ধাপে ১-ক্লিকে Google Maps-এ শেয়ার করতে পারবেন।
                  </div>
                )}

                {/* Patient Name */}
                <div style={{ marginBottom: 12 }}>
                  <label style={labelStyle}>আপনার নাম *</label>
                  <input
                    type="text"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="আপনার পূর্ণ নাম লিখুন"
                    required
                    style={fieldStyle}
                  />
                </div>

                {/* Private Complaint Extras (1-3★ only) */}
                {isUnhappy && (
                  <>
                    <div style={{ marginBottom: 12 }}>
                      <label style={labelStyle}>অসুবিধার বিষয় নির্বাচন করুন</label>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                        {PRIVATE_COMPLAINT_CATEGORIES.map((cat) => {
                          const selected = complaintCategory === cat;
                          return (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => setComplaintCategory(cat)}
                              style={{
                                padding: '6px 11px',
                                borderRadius: 999,
                                border: `1.5px solid ${selected ? '#dc2626' : '#cbd5e1'}`,
                                background: selected ? '#fef2f2' : '#ffffff',
                                color: selected ? '#b91c1c' : '#334155',
                                fontSize: 12.5,
                                fontWeight: 700,
                                cursor: 'pointer',
                                fontFamily: 'inherit',
                              }}
                            >
                              {cat}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div style={{ marginBottom: 12 }}>
                      <label style={labelStyle}>মোবাইল নম্বর (সমাধানের জন্য যোগাযোগ করতে)</label>
                      <input
                        type="tel"
                        value={patientMobile}
                        onChange={(e) => setPatientMobile(e.target.value)}
                        placeholder="01XXXXXXXXX"
                        style={fieldStyle}
                      />
                    </div>
                  </>
                )}

                {/* Comment / Experience */}
                {rating > 0 && (
                  <div style={{ marginBottom: 14 }}>
                    <label style={labelStyle}>
                      {isUnhappy
                        ? 'আপনার অসুবিধা বা পরামর্শ বিস্তারিত লিখুন *'
                        : 'আপনার ভালো লাগার অভিজ্ঞতা লিখুন (ঐচ্ছিক)'}
                    </label>
                    <textarea
                      rows={3}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder={
                        isUnhappy
                          ? 'কী সমস্যা হয়েছিল লিখুন, আমরা দ্রুত সমাধান করবো...'
                          : 'যেমন: ডাক্তার সাহেব খুব আন্তরিক ছিলেন এবং রিসিপশনের ব্যবহার ভালো ছিল...'
                      }
                      style={{ ...fieldStyle, resize: 'vertical', minHeight: 86 }}
                    />
                  </div>
                )}

                {isUnhappy && (
                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      fontSize: 13,
                      color: '#334155',
                      fontWeight: 600,
                      marginBottom: 14,
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={wantsCallback}
                      onChange={(e) => setWantsCallback(e.target.checked)}
                    />
                    হাসপাতাল ম্যানেজমেন্টের পক্ষ থেকে আমাকে কল করে সমাধান জানানো হোক
                  </label>
                )}

                {errorMsg && (
                  <div
                    style={{
                      background: '#fef2f2',
                      border: '1px solid #fecaca',
                      color: '#b91c1c',
                      padding: '10px 12px',
                      borderRadius: 10,
                      fontSize: 13,
                      fontWeight: 700,
                      marginBottom: 12,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 7,
                    }}
                  >
                    <AlertCircle size={16} /> {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting || !rating}
                  style={{
                    width: '100%',
                    padding: '13px 18px',
                    borderRadius: 13,
                    border: 'none',
                    background: !rating
                      ? '#cbd5e1'
                      : isHappy
                      ? 'linear-gradient(135deg, #0D7C73 0%, #059669 100%)'
                      : 'linear-gradient(135deg, #0F2942 0%, #1d4ed8 100%)',
                    color: '#ffffff',
                    fontSize: 15.5,
                    fontWeight: 800,
                    cursor: !rating || submitting ? 'not-allowed' : 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    fontFamily: 'inherit',
                  }}
                >
                  {submitting
                    ? 'সাবমিট হচ্ছে...'
                    : isHappy
                    ? 'সাবমিট করুন ও Google Maps-এ যান'
                    : isUnhappy
                    ? 'প্রাইভেট ফিডব্যাক ম্যানেজমেন্টে পাঠান'
                    : 'প্রথমে স্টার রেটিং নির্বাচন করুন'}
                </button>

                <div
                  style={{
                    marginTop: 14,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    fontSize: 12,
                    color: '#64748b',
                  }}
                >
                  <ShieldCheck size={14} color="#0D7C73" />
                  আপনার তথ্য ও গোপনীয়তা সম্পূর্ণ নিরাপদ
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const labelStyle = {
  display: 'block',
  fontSize: 13,
  fontWeight: 700,
  color: '#334155',
  marginBottom: 5,
};

const fieldStyle = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: 10,
  border: '1.5px solid #cbd5e1',
  fontSize: 14,
  color: '#0f172a',
  background: '#ffffff',
  boxSizing: 'border-box',
  outline: 'none',
  fontFamily: 'inherit',
};
