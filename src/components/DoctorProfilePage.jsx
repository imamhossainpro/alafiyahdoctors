// src/components/DoctorProfilePage.jsx
// ==================================================
// 👨‍⚕️ Shareable SEO Doctor Profile Page + Verified Patient Reviews
// ==================================================
// ✅ Route: /dr/:doctorId (social crawlers get rich OG preview via /api/doctor-preview)
// ✅ Displays live schedule, chamber-off notices, 1-tap booking & WhatsApp/Facebook share
// ✅ Verified Patient Reviews (verified by booking mobile or ?appt=appointmentId)
// ==================================================
import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarPlus,
  Share2,
  Star,
  Clock,
  CalendarDays,
  Building2,
  Stethoscope,
  Award,
  CheckCircle2,
  Copy,
  Check,
  PhoneCall,
  MapPin,
  Ban,
  MessageSquarePlus,
  ShieldCheck,
  X,
  Loader2,
  Users,
} from 'lucide-react';
import DiagnosticLayout from './diagnostics/DiagnosticLayout';
import {
  db,
  collection,
  getDocs,
  query,
  where,
  trackEvent,
} from '../firebase';
import { useHospital } from '../context/HospitalContext';
import { useAuth } from '../context/AuthContext';
import AuthPage from './AuthPage';
import { getBDTodayString } from '../utils/bdDate';
import { applyPageSEO } from '../utils/seoMeta';
import { formatAllTimeSlotsText } from '../utils/timeSlots';
import {
  getApprovedReviewsForDoctor,
  verifyAppointmentById,
  submitVerifiedReview,
  submitLoggedInReview,
  getMyDoctorReviews,
} from '../services/reviewService';

const DEFAULT_HOSPITAL_ID = 'alafiyah_main';
const PUBLIC_ORIGIN = 'https://doctors.alafiyahhospital.com';
const RATING_LABELS = {
  1: 'অসন্তুষ্ট',
  2: 'মোটামুটি',
  3: 'ভালো',
  4: 'খুব ভালো',
  5: 'অসাধারণ সেবা!',
};

function formatDateBn(dateStr) {
  if (!dateStr) return '';
  const parts = String(dateStr).split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function StarRow({ rating = 0, size = 16 }) {
  const rounded = Math.round(Number(rating) || 0);
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={size}
          fill={n <= rounded ? '#f59e0b' : 'none'}
          color={n <= rounded ? '#f59e0b' : '#cbd5e1'}
        />
      ))}
    </span>
  );
}

export default function DoctorProfilePage() {
  const { doctorId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { currentHospital } = useHospital();
  const { user } = useAuth();
  const hospitalId = currentHospital?.id || DEFAULT_HOSPITAL_ID;

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [offDates, setOffDates] = useState([]);
  const [customOverrides, setCustomOverrides] = useState([]);

  // Reviews
  const [reviews, setReviews] = useState([]);
  const [avgRating, setAvgRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [myDoctorReview, setMyDoctorReview] = useState(null);

  // Share UI
  const [copied, setCopied] = useState(false);
  const [showShareSheet, setShowShareSheet] = useState(false);

  // Login-Gated Review Modal
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [pendingOpenReview, setPendingOpenReview] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [verifyError, setVerifyError] = useState('');
  const [verifiedAppt, setVerifiedAppt] = useState(null);

  const [ratingValue, setRatingValue] = useState(5);
  const [reviewerName, setReviewerName] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // ==================================================
  // 📦 Load Doctor Profile + Schedule + Approved Reviews
  // ==================================================
  useEffect(() => {
    if (!doctorId) return undefined;
    let active = true;

    const load = async () => {
      try {
        let depts = [];
        let panels = [];

        // Try localStorage cache first (0 Firestore reads if fresh)
        try {
          const raw = localStorage.getItem(`alafiyah_panel_cache_${hospitalId}`);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed?.depts) && Array.isArray(parsed?.panels)) {
              depts = parsed.depts;
              panels = parsed.panels;
            }
          }
        } catch {
          // ignore
        }

        const todayStr = getBDTodayString();
        const tasks = [];

        if (depts.length === 0) {
          tasks.push(
            getDocs(collection(db, 'hospitals', hospitalId, 'departments')).then((snap) => {
              depts = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            })
          );
        }
        if (panels.length === 0) {
          tasks.push(
            getDocs(collection(db, 'hospitals', hospitalId, 'panels')).then((snap) => {
              panels = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            })
          );
        }

        let foundOffDates = [];
        let foundCustomOverrides = [];
        tasks.push(
          getDocs(
            query(
              collection(db, 'hospitals', hospitalId, 'doctorOverrides'),
              where('doctorId', '==', doctorId),
              where('date', '>=', todayStr)
            )
          )
            .then((snap) => {
              const allOv = snap.docs.map((d) => d.data()).filter((o) => o?.date);
              foundOffDates = allOv
                .filter((o) => o?.type === 'off')
                .map((o) => o.date)
                .sort();
              foundCustomOverrides = allOv
                .filter((o) => o?.type === 'custom' || (o?.type === 'off' && (o.note || o.substituteDoctorName)))
                .sort((a, b) => (a.date || '').localeCompare(b.date || ''));
            })
            .catch(() => {})
        );

        let reviewData = { reviews: [], averageRating: 0, totalCount: 0 };
        tasks.push(
          getApprovedReviewsForDoctor(hospitalId, doctorId)
            .then((res) => {
              reviewData = res;
            })
            .catch(() => {})
        );

        await Promise.all(tasks);
        if (!active) return;

        // Find doctor inside departments
        let matchedDoc = null;
        for (const dept of depts) {
          const found = (dept.doctors || []).find((d) => d.id === doctorId);
          if (found) {
            matchedDoc = {
              ...found,
              deptId: dept.id,
              deptName: dept.name || '',
              specialty: found.specialty || found.spec || '',
              workplace: found.workplace || found.inst || '',
            };
            break;
          }
        }

        if (!matchedDoc) {
          setNotFound(true);
          setLoading(false);
          return;
        }

        // Match sitting days from panels
        const days = [];
        panels.forEach((p) => {
          if (Array.isArray(p.activeDoctorIds) && p.activeDoctorIds.includes(doctorId)) {
            const dayName = (p.name || p.id || '').trim();
            if (dayName && !days.includes(dayName)) days.push(dayName);
          }
        });

        const fullDoctor = { ...matchedDoc, days };
        setDoctor(fullDoctor);
        setNotFound(false);
        setOffDates(foundOffDates);
        setCustomOverrides(foundCustomOverrides);
        setReviews(reviewData.reviews);
        setAvgRating(reviewData.averageRating);
        setReviewCount(reviewData.totalCount);

        const englishPart =
          fullDoctor.nameEn && fullDoctor.nameEn.toLowerCase() !== String(fullDoctor.name || '').toLowerCase()
            ? ` (${fullDoctor.nameEn})`
            : '';
        const seoTitle = `${fullDoctor.name}${englishPart}${fullDoctor.specialty ? ` — ${fullDoctor.specialty}` : ''} | Chamber in Bakalia, Chattogram — আল-আফিয়াহ হসপিটাল`;
        const seoDesc = [
          fullDoctor.quals,
          fullDoctor.deptName,
          fullDoctor.days?.length ? `চেম্বার: ${fullDoctor.days.join(', ')}` : '',
          reviewData.totalCount > 0 ? `⭐ ${reviewData.averageRating}/5 (${reviewData.totalCount} রিভিউ)` : '',
          'অনলাইনে ফ্রি সিরিয়াল নিন — আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রাম। কল: ০১৮৮৬-৭৭৬৫১২।',
        ]
          .filter(Boolean)
          .join(' • ')
          .slice(0, 290);

        applyPageSEO({
          title: seoTitle,
          description: seoDesc,
          path: `/dr/${encodeURIComponent(fullDoctor.id)}`,
          keywords: [
            fullDoctor.name,
            fullDoctor.nameEn,
            `${fullDoctor.name} chamber Chattogram`,
            fullDoctor.nameEn ? `${fullDoctor.nameEn} chamber Chittagong` : '',
            fullDoctor.deptName ? `${fullDoctor.deptName} Bakalia Chattogram` : '',
            'Al-Afiyah Hospital doctor serial Chattogram',
          ]
            .filter(Boolean)
            .join(', '),
          jsonLd: [
            {
              '@context': 'https://schema.org',
              '@type': 'Physician',
              name: fullDoctor.nameEn || fullDoctor.name,
              alternateName: fullDoctor.name,
              description: seoDesc,
              url: `${PUBLIC_ORIGIN}/dr/${encodeURIComponent(fullDoctor.id)}`,
              medicalSpecialty: fullDoctor.specialty || fullDoctor.deptName || 'Healthcare',
              telephone: '+8801886776512',
              worksFor: {
                '@type': 'Hospital',
                name: 'Al-Afiyah Hospital & Diagnostic Centre',
                url: PUBLIC_ORIGIN,
                address: {
                  '@type': 'PostalAddress',
                  streetAddress: 'Bakalia Access Road, Bakalia',
                  addressLocality: 'Chattogram',
                  addressCountry: 'BD',
                },
              },
              ...(reviewData.totalCount > 0
                ? {
                    aggregateRating: {
                      '@type': 'AggregateRating',
                      ratingValue: reviewData.averageRating,
                      reviewCount: reviewData.totalCount,
                      bestRating: 5,
                      worstRating: 1,
                    },
                  }
                : {}),
            },
            {
              '@context': 'https://schema.org',
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'হোম', item: `${PUBLIC_ORIGIN}/` },
                { '@type': 'ListItem', position: 2, name: 'সকল বিশেষজ্ঞ ডাক্তার', item: `${PUBLIC_ORIGIN}/all-doctors` },
                { '@type': 'ListItem', position: 3, name: fullDoctor.name, item: `${PUBLIC_ORIGIN}/dr/${encodeURIComponent(fullDoctor.id)}` },
              ],
            },
          ],
        });
        trackEvent('doctor_profile_view', {
          doctor_id: fullDoctor.id,
          doctor_name: fullDoctor.name,
          department: fullDoctor.deptName,
        });
      } catch (err) {
        console.error('❌ DoctorProfilePage load error:', err);
        if (active) setNotFound(true);
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [doctorId, hospitalId]);

  // Auto-open verified review modal when linked from BookingSuccess (?appt=...&review=1)
  useEffect(() => {
    const apptParam = searchParams.get('appt');
    const wantReview = searchParams.get('review') === '1';
    if (!doctor || !apptParam || !wantReview) return;

    let active = true;
    const autoVerify = async () => {
      setShowReviewModal(true);
      setVerifying(true);
      setVerifyError('');
      try {
        const res = await verifyAppointmentById(hospitalId, doctor.id, apptParam);
        if (!active) return;
        if (res.valid) {
          setVerifiedAppt(res.appointment);
          setReviewerName(res.appointment.patientName || '');
        } else {
          setVerifyError(res.reason || 'ভেরিফিকেশন ব্যর্থ হয়েছে।');
        }
      } catch {
        if (active) setVerifyError('ভেরিফিকেশন করতে সমস্যা হয়েছে।');
      } finally {
        if (active) setVerifying(false);
      }
    };
    autoVerify();

    return () => {
      active = false;
    };
  }, [doctor, searchParams, hospitalId]);

  const shareUrl = `${PUBLIC_ORIGIN}/dr/${encodeURIComponent(doctorId || '')}`;
  const shareText = doctor
    ? `${doctor.name}${doctor.specialty ? ` (${doctor.specialty})` : ''} — আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রাম। অনলাইনে সিরিয়াল নিন:`
    : 'আল-আফিয়াহ হসপিটাল বিশেষজ্ঞ ডাক্তার প্রোফাইল';

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: doctor?.name || 'আল-আফিয়াহ হসপিটাল',
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or unsupported — fall through to inline share sheet
      }
    }
    setShowShareSheet((prev) => !prev);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt('লিংকটি কপি করুন:', shareUrl);
    }
  };

  // Fetch logged-in user's own review for this doctor (shows pending/verified status!)
  useEffect(() => {
    if (!user?.uid || !doctorId) {
      setMyDoctorReview(null);
      return undefined;
    }
    let active = true;
    getMyDoctorReviews(hospitalId, doctorId)
      .then((list) => {
        if (active) setMyDoctorReview(list[0] || null);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user?.uid, hospitalId, doctorId]);

  // Auto-open review modal right after guest completes Mobile OTP / Gmail login
  useEffect(() => {
    if (user?.uid && pendingOpenReview) {
      setPendingOpenReview(false);
      setShowAuthModal(false);
      setReviewerName(user.name || user.displayName || '');
      setShowReviewModal(true);
      setVerifyError('');
      setReviewSubmitted(false);
    }
  }, [user, pendingOpenReview]);

  const openReviewModal = () => {
    if (!user?.uid) {
      setPendingOpenReview(true);
      setShowAuthModal(true);
      return;
    }
    setShowReviewModal(true);
    setVerifyError('');
    setReviewSubmitted(false);
    setVerifiedAppt(null);
    setReviewerName(user.name || user.displayName || '');
    setRatingValue(5);
    setReviewComment('');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!doctor || submittingReview) return;
    setSubmittingReview(true);
    setVerifyError('');
    try {
      let created = null;
      if (verifiedAppt?.id) {
        created = await submitVerifiedReview(hospitalId, {
          appointmentId: verifiedAppt.id,
          doctorId: doctor.id,
          doctorName: doctor.name,
          deptName: doctor.deptName,
          patientName: reviewerName || verifiedAppt.patientName,
          rating: ratingValue,
          comment: reviewComment,
          visitDate: verifiedAppt.visitDate,
        });
      } else {
        created = await submitLoggedInReview(hospitalId, {
          doctorId: doctor.id,
          doctorName: doctor.name,
          deptName: doctor.deptName,
          patientName: reviewerName || user?.name || user?.displayName || 'রোগী',
          rating: ratingValue,
          comment: reviewComment,
        });
      }
      if (created) setMyDoctorReview(created);
      setReviewSubmitted(true);
      trackEvent('doctor_review_submitted', {
        doctor_id: doctor.id,
        rating: ratingValue,
      });
    } catch (err) {
      setVerifyError(err?.message || 'রিভিউ জমা দিতে সমস্যা হয়েছে।');
    } finally {
      setSubmittingReview(false);
    }
  };

  const timeText = formatAllTimeSlotsText(doctor?.timeSlots);

  // Rating breakdown counts
  const starDistribution = [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.filter((r) => Math.round(Number(r.rating)) === star).length;
    const pct = reviewCount > 0 ? Math.round((count / reviewCount) * 100) : 0;
    return { star, count, pct };
  });

  if (loading) {
    return (
      <DiagnosticLayout>
        <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', fontFamily: "'Tiro Bangla', 'Hind Siliguri', sans-serif", color: '#475569', gap: 10 }}>
          <Loader2 size={22} style={{ animation: 'spin 1s linear infinite' }} />
          <span>ডাক্তারের প্রোফাইল লোড হচ্ছে...</span>
          <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
        </div>
      </DiagnosticLayout>
    );
  }

  if (notFound || !doctor) {
    return (
      <DiagnosticLayout>
        <div style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, background: '#f8fafc', fontFamily: "'Tiro Bangla', 'Hind Siliguri', sans-serif", textAlign: 'center' }}>
          <h2 style={{ color: '#0f172a', marginBottom: 8 }}>ডাক্তারের প্রোফাইল পাওয়া যায়নি</h2>
          <p style={{ color: '#64748b', marginBottom: 20 }}>লিংকটি সঠিক কি না যাচাই করুন অথবা সকল ডাক্তারের তালিকা দেখুন।</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button onClick={() => navigate('/')} style={{ padding: '10px 18px', borderRadius: 10, border: 'none', background: '#1c5fa8', color: '#fff', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>হোমপেজে যান</button>
            <button onClick={() => navigate('/all-doctors')} style={{ padding: '10px 18px', borderRadius: 10, border: '1px solid #cbd5e1', background: '#fff', color: '#0f172a', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>সকল ডাক্তার দেখুন</button>
          </div>
        </div>
      </DiagnosticLayout>
    );
  }

  return (
    <DiagnosticLayout hideMobileBottomNav>
    <div className="dp-page">
      <style>{`
        .dp-page { min-height: auto; background: linear-gradient(180deg, #eff6ff 0%, #f8fafc 260px); font-family: "Tiro Bangla", 'Hind Siliguri', 'Noto Sans Bengali', system-ui, sans-serif; color: #0f172a; padding-bottom: 64px; }
        .dp-subbar { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
        .dp-nav-btn { display: inline-flex; align-items: center; gap: 6px; padding: 7px 12px; border-radius: 10px; border: 1px solid #e2e8f0; background: #fff; color: #1e293b; font-size: 13.5px; font-weight: 700; cursor: pointer; font-family: inherit; }
        .dp-nav-btn:hover { background: #f1f5f9; }
        .dp-container { max-width: 820px; margin: 0 auto; padding: 20px 14px 0; display: flex; flex-direction: column; gap: 16px; }
        .dp-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 18px; padding: 22px; box-shadow: 0 4px 20px rgba(15, 23, 42, 0.05); }
        .dp-hero { display: flex; gap: 20px; align-items: flex-start; }
        .dp-photo { width: 112px; height: 112px; border-radius: 20px; object-fit: cover; border: 3px solid #dbeafe; box-shadow: 0 6px 18px rgba(28, 95, 168, 0.14); flex-shrink: 0; background: #f1f5f9; }
        .dp-photo-placeholder { width: 112px; height: 112px; border-radius: 20px; background: linear-gradient(135deg, #1c5fa8, #0d9488); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 36px; font-weight: 800; flex-shrink: 0; box-shadow: 0 6px 18px rgba(13, 148, 136, 0.2); }
        .dp-badges { display: flex; flex-wrap: wrap; gap: 7px; margin-bottom: 8px; }
        .dp-badge { display: inline-flex; align-items: center; gap: 4px; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; }
        .dp-badge.dept { background: #e0f2fe; color: #0369a1; }
        .dp-badge.rating { background: #fef3c7; color: #b45309; }
        .dp-name { margin: 0; font-size: 24px; font-weight: 800; color: #0f172a; line-height: 1.35; letter-spacing: 0; }
        .dp-name-en { margin: 2px 0 6px; font-size: 13.5px; color: #64748b; font-weight: 600; }
        .dp-quals { margin: 6px 0; font-size: 14px; color: #334155; line-height: 1.58; display: flex; gap: 7px; align-items: flex-start; }
        .dp-spec { margin: 4px 0; font-size: 15px; font-weight: 700; color: #0f766e; line-height: 1.45; display: flex; gap: 7px; align-items: flex-start; }
        .dp-work { margin: 4px 0 0; font-size: 13.5px; color: #475569; line-height: 1.55; display: flex; gap: 7px; align-items: flex-start; }
        .dp-actions { display: flex; gap: 10px; margin-top: 18px; flex-wrap: wrap; }
        .dp-btn-book { flex: 1.6; min-width: 190px; display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 13px 20px; border-radius: 12px; border: none; background: linear-gradient(135deg, #1c5fa8, #0d9488); color: #fff; font-size: 15.5px; font-weight: 700; cursor: pointer; font-family: inherit; box-shadow: 0 6px 18px rgba(13, 148, 136, 0.3); }
        .dp-btn-book:hover { opacity: 0.94; transform: translateY(-1px); }
        .dp-btn-share { flex: 1; min-width: 140px; display: inline-flex; align-items: center; justify-content: center; gap: 7px; padding: 13px 16px; border-radius: 12px; border: 1.5px solid #cbd5e1; background: #fff; color: #1e293b; font-size: 14.5px; font-weight: 700; cursor: pointer; font-family: inherit; }
        .dp-btn-share:hover { background: #f8fafc; border-color: #94a3b8; }
        .dp-share-bar { margin-top: 12px; padding: 12px; border-radius: 12px; background: #f8fafc; border: 1px solid #e2e8f0; display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
        .dp-share-chip { display: inline-flex; align-items: center; gap: 6px; padding: 8px 13px; border-radius: 10px; font-size: 13px; font-weight: 700; text-decoration: none; border: none; cursor: pointer; font-family: inherit; }
        .dp-share-chip.wa { background: #16a34a; color: #fff; }
        .dp-share-chip.fb { background: #1877f2; color: #fff; }
        .dp-share-chip.cp { background: #e2e8f0; color: #0f172a; }
        .dp-section-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 14px; flex-wrap: wrap; }
        .dp-section-head h2 { margin: 0; font-size: 17.5px; font-weight: 800; color: #0f172a; display: flex; align-items: center; gap: 8px; }
        .dp-days { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
        .dp-day-pill { padding: 6px 13px; border-radius: 10px; background: #eff6ff; color: #1c5fa8; font-size: 13.5px; font-weight: 700; border: 1px solid #bfdbfe; }
        .dp-time-box { display: inline-flex; align-items: center; gap: 8px; padding: 9px 14px; border-radius: 10px; background: #fefce8; border: 1px solid #fde68a; color: #854d0e; font-size: 14px; font-weight: 700; }
        .dp-off-alert { margin-top: 12px; padding: 11px 14px; border-radius: 10px; background: #fef2f2; border: 1px solid #fecaca; color: #991b1b; font-size: 13.5px; display: flex; align-items: flex-start; gap: 8px; font-weight: 600; }
        .dp-review-summary { display: grid; grid-template-columns: 160px 1fr; gap: 18px; padding: 16px; border-radius: 14px; background: #f8fafc; border: 1px solid #e2e8f0; margin-bottom: 16px; align-items: center; }
        .dp-big-score { text-align: center; }
        .dp-big-score .num { font-size: 38px; font-weight: 800; color: #0f172a; line-height: 1; }
        .dp-bar-row { display: flex; align-items: center; gap: 8px; font-size: 12.5px; color: #475569; margin-bottom: 4px; }
        .dp-bar-track { flex: 1; height: 8px; border-radius: 999px; background: #e2e8f0; overflow: hidden; }
        .dp-bar-fill { height: 100%; background: #f59e0b; border-radius: 999px; }
        .dp-review-list { display: flex; flex-direction: column; gap: 12px; }
        .dp-review-item { padding: 14px; border-radius: 13px; border: 1px solid #e2e8f0; background: #ffffff; }
        .dp-review-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; flex-wrap: wrap; }
        .dp-verified-tag { display: inline-flex; align-items: center; gap: 4px; font-size: 11.5px; font-weight: 700; color: #15803d; background: #dcfce7; padding: 2px 8px; border-radius: 999px; }
        .dp-modal-overlay { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.62); z-index: 100000; display: flex; align-items: center; justify-content: center; padding: 14px; }
        .dp-modal { background: #fff; width: 100%; max-width: 440px; border-radius: 18px; padding: 22px; box-shadow: 0 18px 50px rgba(15, 23, 42, 0.28); max-height: 92vh; overflow-y: auto; }
        .dp-input { width: 100%; padding: 10px 12px; border: 1.5px solid #cbd5e1; border-radius: 10px; font-size: 14.5px; font-family: inherit; box-sizing: border-box; outline: none; }
        .dp-input:focus { border-color: #1c5fa8; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .dp-mobile-cta { display: none; }
        @media (max-width: 600px) {
          .dp-page { padding-bottom: 104px; }
          .dp-subbar { flex-wrap: wrap; gap: 8px; }
          .dp-topbar { padding: 10px 12px; gap: 6px; }
          .dp-nav-btn { padding: 7px 11px; font-size: 13px; gap: 5px; white-space: nowrap; }
          .dp-container { padding: 14px 12px 0; gap: 14px; }
          .dp-card { padding: 18px 16px; border-radius: 16px; }
          .dp-hero { flex-direction: column; align-items: center; text-align: center; gap: 14px; }
          .dp-photo, .dp-photo-placeholder { width: 96px; height: 96px; }
          .dp-badges, .dp-quals, .dp-spec, .dp-work { justify-content: center; }
          .dp-name { font-size: 21px; line-height: 1.35; }
          .dp-quals { font-size: 14.5px; line-height: 1.6; }
          .dp-spec { font-size: 15.5px; }
          .dp-work { font-size: 14px; }
          .dp-actions { flex-direction: column; }
          .dp-btn-book, .dp-btn-share { width: 100%; min-width: 0; flex: none; }
          .dp-time-box { width: 100%; justify-content: center; flex-wrap: wrap; text-align: center; }
          .dp-review-summary { grid-template-columns: 1fr; }
          .dp-modal { padding: 18px 16px; }
          .dp-mobile-cta {
            position: fixed;
            left: 0;
            right: 0;
            bottom: 0;
            z-index: 80;
            display: grid;
            grid-template-columns: 1fr 1.6fr;
            gap: 8px;
            padding: 10px 12px calc(10px + env(safe-area-inset-bottom, 0px));
            background: rgba(255, 255, 255, 0.92);
            backdrop-filter: blur(20px) saturate(185%);
            -webkit-backdrop-filter: blur(20px) saturate(185%);
            border-top: 1px solid rgba(226, 232, 240, 0.9);
            box-shadow: 0 -8px 24px rgba(15, 23, 42, 0.1), inset 0 1px 0 #ffffff;
          }
          .dp-mcta-call {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            padding: 11px 10px;
            border-radius: 11px;
            background: #ecfdf8;
            border: 1px solid #b8ece0;
            color: #0f766e;
            font-size: 13.5px;
            font-weight: 700;
            text-decoration: none;
          }
          .dp-mcta-book {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            padding: 11px 14px;
            border-radius: 11px;
            border: none;
            background: linear-gradient(135deg, #1c5fa8, #0d9488);
            color: #ffffff;
            font-size: 14px;
            font-weight: 700;
            font-family: inherit;
            cursor: pointer;
            box-shadow: 0 6px 14px -4px rgba(13, 148, 136, 0.45);
          }
        }
      `}</style>

      <div className="dp-container">
        {/* Inline Quick Navigation & Share */}
        <div className="dp-subbar">
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="dp-nav-btn" onClick={() => navigate('/')}>
              <ArrowLeft size={16} /> হোম
            </button>
            <button type="button" className="dp-nav-btn" onClick={() => navigate('/all-doctors')}>
              <Users size={15} /> সকল ডাক্তার
            </button>
          </div>
          <button type="button" className="dp-nav-btn" onClick={handleNativeShare}>
            <Share2 size={15} /> শেয়ার
          </button>
        </div>

        {/* Hero Card */}
        <div className="dp-card">
          <div className="dp-hero">
            {doctor.imageUrl ? (
              <img src={doctor.imageUrl} alt={doctor.name} className="dp-photo" />
            ) : (
              <div className="dp-photo-placeholder">
                {(doctor.name || 'ডা').slice(0, 2)}
              </div>
            )}

            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="dp-badges">
                {doctor.deptName && (
                  <span className="dp-badge dept">
                    <Stethoscope size={13} /> {doctor.deptName}
                  </span>
                )}
                {reviewCount > 0 && (
                  <span className="dp-badge rating">
                    <Star size={13} fill="#f59e0b" color="#f59e0b" /> {avgRating} ({reviewCount} রিভিউ)
                  </span>
                )}
              </div>

              <h1 className="dp-name">{doctor.name}</h1>
              {doctor.nameEn && <div className="dp-name-en">{doctor.nameEn}</div>}

              {doctor.quals && (
                <div className="dp-quals">
                  <Award size={16} color="#1c5fa8" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{doctor.quals}</span>
                </div>
              )}

              {doctor.specialty && (
                <div className="dp-spec">
                  <Stethoscope size={16} color="#0f766e" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{doctor.specialty}</span>
                </div>
              )}

              {doctor.workplace && (
                <div className="dp-work">
                  <Building2 size={15} color="#64748b" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{doctor.workplace}</span>
                </div>
              )}
            </div>
          </div>

          <div className="dp-actions">
            <button
              type="button"
              className="dp-btn-book"
              onClick={() => navigate(`/booking/${doctor.id}`)}
            >
              <CalendarPlus size={19} /> সিরিয়াল দিন
            </button>
            <button
              type="button"
              className="dp-btn-share"
              onClick={() => setShowShareSheet((prev) => !prev)}
            >
              <Share2 size={17} /> প্রোফাইল শেয়ার করুন
            </button>
          </div>

          {showShareSheet && (
            <div className="dp-share-bar">
              <a
                className="dp-share-chip wa"
                href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp-এ শেয়ার
              </a>
              <a
                className="dp-share-chip fb"
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Facebook-এ শেয়ার
              </a>
              <button type="button" className="dp-share-chip cp" onClick={handleCopyLink}>
                {copied ? <Check size={15} color="#15803d" /> : <Copy size={15} />}
                {copied ? 'লিংক কপি হয়েছে!' : 'লিংক কপি করুন'}
              </button>
            </div>
          )}
        </div>

        {/* Chamber Schedule Card */}
        <div className="dp-card">
          <div className="dp-section-head">
            <h2>
              <CalendarDays size={19} color="#1c5fa8" /> চেম্বারের সময়সূচি ও স্থান
            </h2>
          </div>

          {doctor.days?.length > 0 ? (
            <div className="dp-days">
              {doctor.days.map((day) => (
                <span key={day} className="dp-day-pill">
                  {day}
                </span>
              ))}
            </div>
          ) : (
            <p style={{ margin: '0 0 10px', color: '#64748b', fontSize: 14 }}>
              চেম্বারের নির্ধারিত দিন জানতে হটলাইনে যোগাযোগ করুন।
            </p>
          )}

          {timeText && (
            <div className="dp-time-box">
              <Clock size={16} /> সাক্ষাতের সময়: {timeText}
            </div>
          )}

          {offDates.length > 0 && (
            <div className="dp-off-alert">
              <Ban size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                আসন্ন চেম্বার বন্ধের তারিখ: {offDates.map(formatDateBn).join(', ')} (অন্য যেকোনো নির্ধারিত দিনে সিরিয়াল নিতে পারবেন)
              </span>
            </div>
          )}

          {customOverrides.filter((ov) => ov.type === 'custom').length > 0 && (
            <div
              style={{
                marginTop: 10,
                padding: '11px 14px',
                borderRadius: 10,
                background: '#fffbeb',
                border: '1px solid #fde68a',
                color: '#92400e',
                fontSize: 13,
                fontWeight: 600,
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              {customOverrides
                .filter((ov) => ov.type === 'custom')
                .map((ov) => {
                  const slot = Array.isArray(ov.timeSlots) ? ov.timeSlots[0] : null;
                  return (
                    <div key={ov.date}>
                      ⏰ <strong>{formatDateBn(ov.date)}:</strong>{' '}
                      {slot ? `পরিবর্তিত সময় ${slot.start} – ${slot.end}` : ''}
                      {ov.maxPatients ? ` • সর্বোচ্চ ${ov.maxPatients} সিরিয়াল` : ''}
                      {ov.note ? ` • 📢 ${ov.note}` : ''}
                    </div>
                  );
                })}
            </div>
          )}

          <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid #f1f5f9', display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 13.5, color: '#334155' }}>
              <MapPin size={16} color="#1c5fa8" />
              <span>আল-আফিয়াহ হসপিটাল, বাকলিয়া এক্সেস রোড, চট্টগ্রাম।</span>
            </div>
            <a
              href="tel:01886776512"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 13px', borderRadius: 999, background: '#dcfce7', color: '#15803d', fontWeight: 700, fontSize: 13.5, textDecoration: 'none' }}
            >
              <PhoneCall size={14} /> ০১৮৮৬-৭৭৬৫১২
            </a>
          </div>
        </div>

        {/* Verified Patient Reviews Card */}
        <div className="dp-card">
          <div className="dp-section-head">
            <h2>
              <ShieldCheck size={20} color="#0d9488" /> ভেরিফায়েড রোগীর রিভিউ ({reviewCount})
            </h2>
            <button
              type="button"
              onClick={openReviewModal}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 14px',
                borderRadius: 10,
                border: 'none',
                background: '#0d9488',
                color: '#fff',
                fontWeight: 700,
                fontSize: 13.5,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              <MessageSquarePlus size={16} /> রিভিউ লিখুন
            </button>
          </div>

          {/* Logged-in Patient's Own Pending Review Status Banner */}
          {myDoctorReview && myDoctorReview.status === 'pending' && (
            <div
              style={{
                marginBottom: 16,
                padding: '14px 16px',
                borderRadius: 14,
                background: '#fffbeb',
                border: '1.5px solid #fde68a',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: 14.5, color: '#0f172a' }}>{myDoctorReview.patientName} (আপনার রিভিউ)</strong>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      padding: '3px 10px',
                      borderRadius: 999,
                      background: '#fef3c7',
                      color: '#b45309',
                      fontSize: 12,
                      fontWeight: 800,
                    }}
                  >
                    <Clock size={12} /> পেন্ডিং · অ্যাডমিন অনুমোদনের অপেক্ষায়
                  </span>
                </div>
                <StarRow rating={myDoctorReview.rating} size={15} />
              </div>
              {myDoctorReview.comment && (
                <p style={{ margin: '8px 0 0', fontSize: 13.5, color: '#475569', lineHeight: 1.55 }}>
                  {myDoctorReview.comment}
                </p>
              )}
              <div style={{ marginTop: 6, fontSize: 12, color: '#92400e', fontWeight: 600 }}>
                অ্যাডমিন অনুমোদন করলেই এটি সবার জন্য <strong>ভেরিফায়েড রিভিউ</strong> হিসেবে প্রকাশিত হবে।
              </div>
            </div>
          )}

          {reviewCount > 0 ? (
            <>
              <div className="dp-review-summary">
                <div className="dp-big-score">
                  <div className="num">{avgRating}</div>
                  <div style={{ margin: '6px 0 4px' }}>
                    <StarRow rating={avgRating} size={17} />
                  </div>
                  <div style={{ fontSize: 12.5, color: '#64748b', fontWeight: 600 }}>
                    {reviewCount}টি ভেরিফায়েড রিভিউ
                  </div>
                </div>
                <div>
                  {starDistribution.map((row) => (
                    <div key={row.star} className="dp-bar-row">
                      <span style={{ width: 24, fontWeight: 700 }}>{row.star}★</span>
                      <div className="dp-bar-track">
                        <div className="dp-bar-fill" style={{ width: `${row.pct}%` }} />
                      </div>
                      <span style={{ width: 28, textAlign: 'right' }}>{row.count}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="dp-review-list">
                {reviews.map((rev) => (
                  <div key={rev.id} className="dp-review-item">
                    <div className="dp-review-top">
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <strong style={{ fontSize: 14.5, color: '#0f172a' }}>{rev.patientName}</strong>
                          <span className="dp-verified-tag">
                            <CheckCircle2 size={12} /> ভেরিফায়েড রিভিউ
                          </span>
                        </div>
                        {rev.visitDate && (
                          <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                            ভিজিটের তারিখ: {formatDateBn(rev.visitDate)}
                          </div>
                        )}
                      </div>
                      <StarRow rating={rev.rating} size={15} />
                    </div>
                    {rev.comment && (
                      <p style={{ margin: '9px 0 0', fontSize: 14, color: '#334155', lineHeight: 1.55, whiteSpace: 'pre-wrap' }}>
                        {rev.comment}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '26px 14px', background: '#f8fafc', borderRadius: 12, border: '1px dashed #cbd5e1' }}>
              <Star size={30} color="#f59e0b" style={{ marginBottom: 6 }} />
              <p style={{ margin: 0, fontWeight: 700, color: '#334155', fontSize: 15 }}>
                এখনো কোনো রিভিউ যুক্ত হয়নি
              </p>
              <p style={{ margin: '4px 0 14px', color: '#64748b', fontSize: 13.5 }}>
                আপনি কি এই ডাক্তারের কাছ থেকে চিকিৎসা নিয়েছেন? আপনার অভিজ্ঞতা শেয়ার করুন!
              </p>
              <button
                type="button"
                onClick={openReviewModal}
                style={{ padding: '8px 16px', borderRadius: 9, border: '1px solid #0d9488', background: '#fff', color: '#0f766e', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
              >
                প্রথম ভেরিফায়েড রিভিউ দিন
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Sticky Mobile Quick CTA Bar */}
      <div className="dp-mobile-cta">
        <a href="tel:01886776512" className="dp-mcta-call">
          <PhoneCall size={15} /> কল করুন
        </a>
        <button
          type="button"
          className="dp-mcta-book"
          onClick={() => navigate(`/booking/${doctor.id}`)}
        >
          <CalendarPlus size={16} /> সিরিয়াল দিন
        </button>
      </div>

      {/* Verified Patient Review Modal */}
      {showReviewModal && (
        <div className="dp-modal-overlay" role="dialog" aria-label="ভেরিফায়েড রিভিউ দিন">
          <div className="dp-modal">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ margin: 0, fontSize: 17, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 6 }}>
                <ShieldCheck size={19} color="#0d9488" /> ভেরিফায়েড রিভিউ দিন
              </h3>
              <button
                type="button"
                onClick={() => setShowReviewModal(false)}
                style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                aria-label="বন্ধ করুন"
              >
                <X size={16} />
              </button>
            </div>

            {reviewSubmitted ? (
              <div style={{ textAlign: 'center', padding: '16px 6px' }}>
                <CheckCircle2 size={46} color="#16a34a" style={{ marginBottom: 10 }} />
                <h4 style={{ margin: '0 0 8px', fontSize: 18, color: '#15803d' }}>
                  ধন্যবাদ স্যার/ম্যাডাম!
                </h4>
                <p style={{ margin: '0 0 18px', fontSize: 14, color: '#475569', lineHeight: 1.6 }}>
                  আপনার রিভিউটি সফলভাবে জমা হয়েছে এবং বর্তমানে <strong>পেন্ডিং</strong> অবস্থায় আছে। অ্যাডমিন অনুমোদন করার সাথে সাথেই এটি <strong>ভেরিফায়েড রিভিউ</strong> হিসেবে প্রকাশিত হবে।
                </p>
                <button
                  type="button"
                  onClick={() => setShowReviewModal(false)}
                  style={{ padding: '10px 22px', borderRadius: 10, border: 'none', background: '#1c5fa8', color: '#fff', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
                >
                  ঠিক আছে
                </button>
              </div>
            ) : myDoctorReview && !verifiedAppt ? (
              <div style={{ textAlign: 'center', padding: '14px 6px' }}>
                <ShieldCheck size={42} color={myDoctorReview.status === 'approved' ? '#16a34a' : '#d97706'} style={{ marginBottom: 10 }} />
                <h4 style={{ margin: '0 0 6px', fontSize: 17, color: '#0f172a' }}>
                  আপনি ইতিমধ্যেই রিভিউ দিয়েছেন
                </h4>
                <p style={{ margin: '0 0 14px', fontSize: 13.5, color: '#475569', lineHeight: 1.6 }}>
                  বর্তমান অবস্থা:{' '}
                  <strong style={{ color: myDoctorReview.status === 'approved' ? '#15803d' : '#b45309' }}>
                    {myDoctorReview.status === 'approved' ? 'ভেরিফায়েড রিভিউ ✓' : 'পেন্ডিং (অ্যাডমিন অনুমোদনের অপেক্ষায়)'}
                  </strong>
                </p>
                <button
                  type="button"
                  onClick={() => setShowReviewModal(false)}
                  style={{ padding: '10px 22px', borderRadius: 10, border: 'none', background: '#1c5fa8', color: '#fff', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
                >
                  বন্ধ করুন
                </button>
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
                <div style={{ padding: '10px 12px', borderRadius: 10, background: '#f0fdf4', border: '1px solid #bbf7d0', fontSize: 13, color: '#166534', display: 'flex', alignItems: 'center', gap: 7 }}>
                  <CheckCircle2 size={16} />
                  <span>
                    {verifiedAppt
                      ? `ভেরিফায়েড বুকিং নিশ্চিত হয়েছে (${formatDateBn(verifiedAppt.visitDate)})`
                      : `লগইন নিশ্চিত: ${user?.mobile || user?.email || user?.name || 'রোগী'}`}
                  </span>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#334155', marginBottom: 6 }}>
                    আপনার রেটিং দিন *
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setRatingValue(n)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2 }}
                        aria-label={`${n} স্টার`}
                      >
                        <Star
                          size={30}
                          fill={n <= ratingValue ? '#f59e0b' : 'none'}
                          color={n <= ratingValue ? '#f59e0b' : '#cbd5e1'}
                        />
                      </button>
                    ))}
                    <span style={{ fontSize: 13, fontWeight: 700, color: '#b45309' }}>
                      {RATING_LABELS[ratingValue]}
                    </span>
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#334155', marginBottom: 5 }}>
                    আপনার নাম *
                  </label>
                  <input
                    type="text"
                    className="dp-input"
                    value={reviewerName}
                    onChange={(e) => setReviewerName(e.target.value)}
                    maxLength={80}
                    required
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#334155', marginBottom: 5 }}>
                    চিকিৎসা ও সেবার অভিজ্ঞতা (ঐচ্ছিক)
                  </label>
                  <textarea
                    className="dp-input"
                    rows={3}
                    placeholder="ডাক্তারের ব্যবহার, চিকিৎসা ও হাসপাতালের সেবা সম্পর্কে লিখুন..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    maxLength={800}
                  />
                </div>

                {verifyError && (
                  <div style={{ padding: '9px 12px', borderRadius: 9, background: '#fef2f2', color: '#991b1b', fontSize: 13, border: '1px solid #fecaca' }}>
                    {verifyError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submittingReview}
                  style={{ padding: '11px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg, #1c5fa8, #0d9488)', color: '#fff', fontSize: 14.5, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
                >
                  {submittingReview ? 'জমা হচ্ছে...' : 'রিভিউ জমা দিন'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Inline Login Modal (Mobile OTP / Gmail) for Guests clicking Review */}
      {showAuthModal && (
        <AuthPage
          stayOnPage
          subtitle="ডাক্তারের রিভিউ দিতে মোবাইল OTP বা Gmail দিয়ে লগইন করুন"
          onClose={() => {
            setShowAuthModal(false);
            setPendingOpenReview(false);
          }}
        />
      )}
    </div>
    </DiagnosticLayout>
  );
}
