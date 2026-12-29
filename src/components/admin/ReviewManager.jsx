// src/components/admin/ReviewManager.jsx
// ==================================================
// ⭐ Admin Verified Patient Review Moderation Panel
// ==================================================
import { useState, useEffect, useCallback } from 'react';
import { Star, CheckCircle2, EyeOff, Trash2, RefreshCw, ExternalLink, Image as ImageIcon, Sparkles } from 'lucide-react';
import {
  getAllReviewsForAdmin,
  updateReviewStatus,
  deleteReviewById,
} from '../../services/reviewService';
import ReviewGalleryManager from './ReviewGalleryManager';
import ReviewBoosterPanel from './ReviewBoosterPanel';

export default function ReviewManager({ hospitalId = 'alafiyah_main', user, onPendingCountChange }) {
  const [sectionTab, setSectionTab] = useState('booster'); // 'booster' | 'gallery' | 'doctor_reviews'
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');
  const [busyId, setBusyId] = useState(null);

  const fetchReviews = useCallback(async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    try {
      const list = await getAllReviewsForAdmin(hospitalId);
      setReviews(list);
      if (typeof onPendingCountChange === 'function') {
        onPendingCountChange(list.filter((r) => r.status === 'pending').length);
      }
    } catch (err) {
      console.error('❌ ReviewManager load error:', err);
    } finally {
      setLoading(false);
    }
  }, [hospitalId, onPendingCountChange]);

  useEffect(() => {
    let active = true;
    getAllReviewsForAdmin(hospitalId)
      .then((list) => {
        if (!active) return;
        setReviews(list);
        if (typeof onPendingCountChange === 'function') {
          onPendingCountChange(list.filter((r) => r.status === 'pending').length);
        }
      })
      .catch((err) => console.error('❌ ReviewManager load error:', err))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [hospitalId, onPendingCountChange]);

  const handleStatusChange = async (reviewId, nextStatus) => {
    setBusyId(reviewId);
    try {
      await updateReviewStatus(hospitalId, reviewId, nextStatus, user);
      setReviews((prev) => {
        const updated = prev.map((r) => (r.id === reviewId ? { ...r, status: nextStatus } : r));
        if (typeof onPendingCountChange === 'function') {
          onPendingCountChange(updated.filter((r) => r.status === 'pending').length);
        }
        return updated;
      });
    } catch (err) {
      alert(err?.message || 'স্ট্যাটাস আপডেট করা যায়নি।');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (reviewId) => {
    if (!window.confirm('এই রিভিউটি স্থায়ীভাবে মুছে ফেলতে চান?')) return;
    setBusyId(reviewId);
    try {
      await deleteReviewById(hospitalId, reviewId);
      setReviews((prev) => {
        const remaining = prev.filter((r) => r.id !== reviewId);
        if (typeof onPendingCountChange === 'function') {
          onPendingCountChange(remaining.filter((r) => r.status === 'pending').length);
        }
        return remaining;
      });
    } catch (err) {
      alert(err?.message || 'রিভিউ মুছে ফেলা যায়নি।');
    } finally {
      setBusyId(null);
    }
  };

  // Never expose 1-3★ private shield complaints inside public doctor approval queue
  const publicEligibleReviews = reviews.filter((r) => !r.privateOnly);
  const unresolvedPrivateCount = reviews.filter(
    (r) => (r.privateOnly || (r.funnelSource === 'review_booster' && Number(r.rating) <= 3)) && !r.resolved
  ).length;

  const counts = {
    all: publicEligibleReviews.length,
    pending: publicEligibleReviews.filter((r) => r.status === 'pending').length,
    approved: publicEligibleReviews.filter((r) => r.status === 'approved').length,
    hidden: publicEligibleReviews.filter((r) => r.status === 'hidden').length,
  };

  const filtered =
    filter === 'all'
      ? publicEligibleReviews
      : publicEligibleReviews.filter((r) => r.status === filter);

  return (
    <div style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 2px 10px rgba(15,23,42,0.05)' }}>
      {/* Section Switcher: Google Review Booster vs Image Review Gallery vs Doctor Profile Reviews */}
      <div
        style={{
          display: 'flex',
          gap: 8,
          flexWrap: 'wrap',
          paddingBottom: 16,
          marginBottom: 18,
          borderBottom: '1px solid #e2e8f0',
        }}
      >
        <button
          type="button"
          onClick={() => setSectionTab('booster')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            padding: '9px 16px',
            borderRadius: 10,
            border: sectionTab === 'booster' ? '1.5px solid #059669' : '1px solid #cbd5e1',
            background: sectionTab === 'booster' ? '#059669' : '#f8fafc',
            color: sectionTab === 'booster' ? '#ffffff' : '#334155',
            fontWeight: 700,
            fontSize: 13.5,
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          <Sparkles size={15} /> ৫-স্টার রিভিউ বুস্টার ও প্রাইভেট ফিডব্যাক
          {unresolvedPrivateCount > 0 && (
            <span
              style={{
                background: '#dc2626',
                color: '#fff',
                fontSize: 11,
                fontWeight: 800,
                padding: '1px 7px',
                borderRadius: 999,
              }}
            >
              {unresolvedPrivateCount}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setSectionTab('gallery')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            padding: '9px 16px',
            borderRadius: 10,
            border: sectionTab === 'gallery' ? '1.5px solid #0D7C73' : '1px solid #cbd5e1',
            background: sectionTab === 'gallery' ? '#0D7C73' : '#f8fafc',
            color: sectionTab === 'gallery' ? '#ffffff' : '#334155',
            fontWeight: 700,
            fontSize: 13.5,
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          <ImageIcon size={15} /> রিভিউ ছবি গ্যালারি আপলোড (/reviews)
        </button>
        <button
          type="button"
          onClick={() => setSectionTab('doctor_reviews')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            padding: '9px 16px',
            borderRadius: 10,
            border: sectionTab === 'doctor_reviews' ? '1.5px solid #12366A' : '1px solid #cbd5e1',
            background: sectionTab === 'doctor_reviews' ? '#12366A' : '#f8fafc',
            color: sectionTab === 'doctor_reviews' ? '#ffffff' : '#334155',
            fontWeight: 700,
            fontSize: 13.5,
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          <Star size={15} /> ডাক্তার প্রোফাইল টেক্সট রিভিউ ({counts.pending} পেন্ডিং)
        </button>
      </div>

      {sectionTab === 'booster' ? (
        <ReviewBoosterPanel hospitalId={hospitalId} user={user} />
      ) : sectionTab === 'gallery' ? (
        <ReviewGalleryManager hospitalId={hospitalId} user={user} />
      ) : (
        <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 18, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Star size={19} color="#f59e0b" fill="#f59e0b" /> ভেরিফায়েড রোগীর রিভিউ ম্যানেজার
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748b' }}>
            অনুমোদন (Approve) করলে রিভিউগুলো ডাক্তারের পাবলিক প্রোফাইলে প্রদর্শিত হবে।
          </p>
        </div>
        <button
          type="button"
          onClick={() => fetchReviews(true)}
          disabled={loading}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#f8fafc', color: '#334155', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}
        >
          <RefreshCw size={14} /> রিফ্রেশ
        </button>
      </div>

      {/* Filter Pills */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        {[
          { key: 'pending', label: `অপেক্ষমান (${counts.pending})` },
          { key: 'approved', label: `অনুমোদিত (${counts.approved})` },
          { key: 'hidden', label: `লুকানো (${counts.hidden})` },
          { key: 'all', label: `সব (${counts.all})` },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setFilter(item.key)}
            style={{
              padding: '7px 14px',
              borderRadius: 8,
              border: '1px solid #cbd5e1',
              background: filter === item.key ? '#1c5fa8' : '#fff',
              color: filter === item.key ? '#fff' : '#334155',
              fontWeight: 700,
              fontSize: 13,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 30, color: '#64748b' }}>রিভিউ লোড হচ্ছে...</div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 36, background: '#f8fafc', borderRadius: 10, border: '1px dashed #cbd5e1', color: '#64748b' }}>
          এই ক্যাটাগরিতে কোনো রিভিউ নেই।
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map((rev) => (
            <div
              key={rev.id}
              style={{
                border: '1px solid #e2e8f0',
                borderRadius: 12,
                padding: 14,
                background: rev.status === 'pending' ? '#fffbeb' : '#ffffff',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: 15, color: '#0f172a' }}>{rev.doctorName || 'ডাক্তার'}</strong>
                    {rev.deptName && (
                      <span style={{ fontSize: 12, color: '#0369a1', background: '#e0f2fe', padding: '2px 8px', borderRadius: 999, fontWeight: 600 }}>
                        {rev.deptName}
                      </span>
                    )}
                    <a
                      href={`/dr/${rev.doctorId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 12, color: '#1c5fa8', textDecoration: 'none', fontWeight: 600 }}
                    >
                      প্রোফাইল <ExternalLink size={12} />
                    </a>
                  </div>
                  <div style={{ fontSize: 13, color: '#475569', marginTop: 4 }}>
                    রোগী: <strong>{rev.patientName}</strong>
                    {rev.visitDate ? ` • ভিজিট: ${rev.visitDate}` : ''}
                  </div>
                </div>

                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      size={16}
                      fill={n <= (rev.rating || 0) ? '#f59e0b' : 'none'}
                      color={n <= (rev.rating || 0) ? '#f59e0b' : '#cbd5e1'}
                    />
                  ))}
                  <span style={{ marginLeft: 4, fontWeight: 700, fontSize: 13, color: '#b45309' }}>
                    {rev.rating}/5
                  </span>
                </div>
              </div>

              {rev.comment && (
                <p style={{ margin: '10px 0 0', fontSize: 14, color: '#1e293b', background: '#f8fafc', padding: '10px 12px', borderRadius: 8, whiteSpace: 'pre-wrap' }}>
                  {rev.comment}
                </p>
              )}

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                {rev.status !== 'approved' && (
                  <button
                    type="button"
                    disabled={busyId === rev.id}
                    onClick={() => handleStatusChange(rev.id, 'approved')}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '7px 12px', borderRadius: 8, border: 'none', background: '#16a34a', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
                  >
                    <CheckCircle2 size={14} /> অনুমোদন করুন
                  </button>
                )}
                {rev.status !== 'hidden' && (
                  <button
                    type="button"
                    disabled={busyId === rev.id}
                    onClick={() => handleStatusChange(rev.id, 'hidden')}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '7px 12px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff', color: '#475569', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
                  >
                    <EyeOff size={14} /> লুকিয়ে রাখুন
                  </button>
                )}
                <button
                  type="button"
                  disabled={busyId === rev.id}
                  onClick={() => handleDelete(rev.id)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '7px 12px', borderRadius: 8, border: '1px solid #fecaca', background: '#fef2f2', color: '#dc2626', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
                >
                  <Trash2 size={14} /> মুছুন
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
        </>
      )}
    </div>
  );
}
