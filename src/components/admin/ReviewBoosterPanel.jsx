// src/components/admin/ReviewBoosterPanel.jsx
// ==================================================
// ⭐ Google Maps 5-Star Review Booster & Private Feedback Shield Panel
// ==================================================
// ✅ Configure Al-Afiyah Google Maps Review Link (g.page/r/.../review or CID)
// ✅ 1-Click Copy / WhatsApp General Feedback Link for Reception & Lab Desk
// ✅ Private 1-3★ Complaints Inbox (strictly Admin / Super Admin — NEVER public)
// ✅ 4-5★ Google Redirect Tracking + Optional Approve to Doctor Profile
// ==================================================
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Star,
  ExternalLink,
  Copy,
  Check,
  Save,
  RefreshCw,
  ShieldAlert,
  CheckCircle2,
  PhoneCall,
  MessageCircle,
  Trash2,
  Sparkles,
  Link2,
} from 'lucide-react';
import {
  DEFAULT_GOOGLE_REVIEW_URL,
  buildFeedbackLink,
  getReviewBoosterConfig,
  saveReviewBoosterConfig,
  getAllBoosterFeedback,
  markPrivateFeedbackResolved,
  deleteBoosterFeedback,
  normalizeWhatsAppBD,
  openReviewRequestWhatsApp,
} from '../../services/reviewBoosterService';
import { updateReviewStatus } from '../../services/reviewService';

export default function ReviewBoosterPanel({ hospitalId = 'alafiyah_main', user }) {
  const canEditConfig = ['admin', 'super-admin', 'super_admin'].includes(user?.role);

  const [googleUrl, setGoogleUrl] = useState(DEFAULT_GOOGLE_REVIEW_URL);
  const [savingUrl, setSavingUrl] = useState(false);
  const [urlSavedMsg, setUrlSavedMsg] = useState('');

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterTab, setFilterTab] = useState('private'); // 'private' | 'google' | 'all'
  const [copiedLink, setCopiedLink] = useState(false);
  const [busyId, setBusyId] = useState(null);

  // Quick WhatsApp sender for walk-in / lab patients
  const [quickName, setQuickName] = useState('');
  const [quickPhone, setQuickPhone] = useState('');
  const [quickDoctor, setQuickDoctor] = useState('');

  const generalFeedbackUrl = useMemo(() => buildFeedbackLink(''), []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [cfg, list] = await Promise.all([
        getReviewBoosterConfig(hospitalId),
        getAllBoosterFeedback(hospitalId),
      ]);
      if (cfg?.googleReviewUrl) setGoogleUrl(cfg.googleReviewUrl);
      setItems(list);
    } catch (err) {
      console.error('❌ ReviewBoosterPanel load error:', err);
    } finally {
      setLoading(false);
    }
  }, [hospitalId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const stats = useMemo(() => {
    const privateList = items.filter((x) => x.privateOnly || Number(x.rating) <= 3);
    const unresolvedPrivate = privateList.filter((x) => !x.resolved);
    const happyGoogle = items.filter((x) => !x.privateOnly && Number(x.rating) >= 4);
    return {
      total: items.length,
      privateTotal: privateList.length,
      unresolvedPrivate: unresolvedPrivate.length,
      resolvedPrivate: privateList.length - unresolvedPrivate.length,
      happyGoogle: happyGoogle.length,
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    if (filterTab === 'private') {
      return items.filter((x) => x.privateOnly || Number(x.rating) <= 3);
    }
    if (filterTab === 'google') {
      return items.filter((x) => !x.privateOnly && Number(x.rating) >= 4);
    }
    return items;
  }, [items, filterTab]);

  const handleSaveGoogleUrl = async (e) => {
    e.preventDefault();
    if (!canEditConfig) return;
    setSavingUrl(true);
    setUrlSavedMsg('');
    try {
      await saveReviewBoosterConfig(hospitalId, { googleReviewUrl: googleUrl }, user);
      setUrlSavedMsg('✅ Google Maps Review লিংক সফলভাবে সেভ হয়েছে!');
      setTimeout(() => setUrlSavedMsg(''), 3500);
    } catch (err) {
      alert(err?.message || 'সেভ করা যায়নি।');
    } finally {
      setSavingUrl(false);
    }
  };

  const handleCopyGeneralLink = async () => {
    try {
      await navigator.clipboard.writeText(generalFeedbackUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      alert(generalFeedbackUrl);
    }
  };

  const handleQuickWhatsApp = (e) => {
    e.preventDefault();
    openReviewRequestWhatsApp({
      mobile: quickPhone,
      patientName: quickName.trim(),
      doctorName: quickDoctor.trim(),
    });
  };

  const handleToggleResolve = async (item) => {
    setBusyId(item.id);
    try {
      const nextResolved = !item.resolved;
      const note = nextResolved
        ? window.prompt('সমাধান নোট (ঐচ্ছিক): যেমন — রোগীকে কল করে দুঃখপ্রকাশ ও সমাধান করা হয়েছে', item.resolutionNote || '') ?? ''
        : '';
      await markPrivateFeedbackResolved(
        hospitalId,
        item.id,
        { resolved: nextResolved, resolutionNote: note },
        user
      );
      setItems((prev) =>
        prev.map((x) =>
          x.id === item.id
            ? {
                ...x,
                resolved: nextResolved,
                resolutionNote: nextResolved ? note : '',
                resolvedBy: nextResolved ? user?.name || user?.email || 'Admin' : null,
              }
            : x
        )
      );
    } catch (err) {
      alert(err?.message || 'আপডেট করা যায়নি।');
    } finally {
      setBusyId(null);
    }
  };

  const handleApproveToProfile = async (item) => {
    setBusyId(item.id);
    try {
      await updateReviewStatus(hospitalId, item.id, 'approved', user);
      setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, status: 'approved' } : x)));
    } catch (err) {
      alert(err?.message || 'অনুমোদন করা যায়নি।');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('এই ফিডব্যাকটি স্থায়ীভাবে মুছতে চান?')) return;
    setBusyId(id);
    try {
      await deleteBoosterFeedback(hospitalId, id);
      setItems((prev) => prev.filter((x) => x.id !== id));
    } catch (err) {
      alert(err?.message || 'ডিলিট করা যায়নি।');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Hero Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #0F2942 0%, #0D7C73 100%)',
          borderRadius: 16,
          padding: '18px 20px',
          color: '#ffffff',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 18, fontWeight: 800 }}>
            <Sparkles size={20} color="#fde047" /> গুগল ম্যাপস ৫-স্টার রিভিউ বুস্টার ও প্রাইভেট শিল্ড
          </div>
          <div style={{ fontSize: 13, color: '#ccfbf1', marginTop: 4 }}>
            ৪–৫ স্টার রোগীদের সরাসরি Google Maps-এ পাঠাবে, আর ১–৩ স্টার অভিযোগ গোপনভাবে শুধু আপনার এই ইনবক্সে আসবে।
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={handleCopyGeneralLink}
            style={{
              padding: '8px 14px',
              borderRadius: 10,
              border: '1px solid rgba(255,255,255,0.35)',
              background: 'rgba(255,255,255,0.16)',
              color: '#fff',
              fontWeight: 700,
              fontSize: 13,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontFamily: 'inherit',
            }}
          >
            {copiedLink ? <Check size={14} /> : <Copy size={14} />}
            {copiedLink ? 'লিংক কপি হয়েছে!' : 'পাবলিক ফিডব্যাক লিংক কপি'}
          </button>
          <a
            href="/feedback"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              padding: '8px 14px',
              borderRadius: 10,
              background: '#ffffff',
              color: '#0F2942',
              fontWeight: 800,
              fontSize: 13,
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            প্রিভিউ দেখুন <ExternalLink size={14} />
          </a>
        </div>
      </div>

      {/* KPI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12 }}>
        <StatCard
          label="৪–৫★ Google Maps রিডাইরেক্ট"
          value={stats.happyGoogle}
          bg="#ecfdf5"
          border="#a7f3d0"
          color="#065f46"
        />
        <StatCard
          label="১–৩★ প্রাইভেট অভিযোগ (বাকি)"
          value={stats.unresolvedPrivate}
          bg="#fef2f2"
          border="#fecaca"
          color="#b91c1c"
        />
        <StatCard
          label="সমাধানকৃত অভিযোগ"
          value={stats.resolvedPrivate}
          bg="#eff6ff"
          border="#bfdbfe"
          color="#1d4ed8"
        />
        <StatCard
          label="মোট ফিডব্যাক"
          value={stats.total}
          bg="#f8fafc"
          border="#e2e8f0"
          color="#0F2942"
        />
      </div>

      {/* Two-Column Tools: Quick WhatsApp Sender + Google Review Link Config */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))', gap: 14 }}>
        {/* Quick Send Review Request via WhatsApp */}
        <form onSubmit={handleQuickWhatsApp} style={boxStyle}>
          <div style={{ fontSize: 14.5, fontWeight: 800, color: '#0F2942', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
            <MessageCircle size={16} color="#16a34a" /> ১-ক্লিক WhatsApp রিভিউ লিংক পাঠান (যেকোনো রোগীকে)
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
            <input
              type="text"
              value={quickName}
              onChange={(e) => setQuickName(e.target.value)}
              placeholder="রোগীর নাম (ঐচ্ছিক)"
              style={inputStyle}
            />
            <input
              type="tel"
              value={quickPhone}
              onChange={(e) => setQuickPhone(e.target.value)}
              placeholder="মোবাইল (01XXXXXXXXX)"
              style={inputStyle}
            />
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input
              type="text"
              value={quickDoctor}
              onChange={(e) => setQuickDoctor(e.target.value)}
              placeholder="ডাক্তার / ল্যাব (ঐচ্ছিক)"
              style={{ ...inputStyle, flex: '1 1 160px' }}
            />
            <button
              type="submit"
              style={{
                padding: '8px 14px',
                borderRadius: 9,
                border: 'none',
                background: '#16a34a',
                color: '#fff',
                fontWeight: 800,
                fontSize: 13,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontFamily: 'inherit',
              }}
            >
              <MessageCircle size={14} /> WhatsApp পাঠান
            </button>
          </div>
          <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 7 }}>
            টিপস: <strong>Booking List</strong>-এর প্রতিটি সিরিয়ালের পাশেও হলুদ <strong>⭐</strong> বাটনে ক্লিক করে সরাসরি সেই রোগীর পার্সোনালাইজড লিংক পাঠাতে পারবেন।
          </div>
        </form>

        {/* Google Maps Review URL Config */}
        <form onSubmit={handleSaveGoogleUrl} style={boxStyle}>
          <div style={{ fontSize: 14.5, fontWeight: 800, color: '#0F2942', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Link2 size={16} color="#0D7C73" /> Al-Afiyah Google Maps Review লিংক সেটিংস
          </div>
          <input
            type="url"
            value={googleUrl}
            onChange={(e) => setGoogleUrl(e.target.value)}
            disabled={!canEditConfig}
            placeholder="https://g.page/r/.../review অথবা Google Maps লিংক"
            style={{ ...inputStyle, marginBottom: 8 }}
          />
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            {canEditConfig && (
              <button
                type="submit"
                disabled={savingUrl}
                style={{
                  padding: '8px 14px',
                  borderRadius: 9,
                  border: 'none',
                  background: '#0D7C73',
                  color: '#fff',
                  fontWeight: 800,
                  fontSize: 12.5,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontFamily: 'inherit',
                }}
              >
                <Save size={14} /> {savingUrl ? 'সেভ হচ্ছে...' : 'লিংক সেভ করুন'}
              </button>
            )}
            <a
              href={googleUrl || DEFAULT_GOOGLE_REVIEW_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                padding: '7px 12px',
                borderRadius: 9,
                border: '1px solid #cbd5e1',
                background: '#f8fafc',
                color: '#334155',
                fontWeight: 700,
                fontSize: 12.5,
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              টেস্ট করুন <ExternalLink size={13} />
            </a>
            {urlSavedMsg && <span style={{ fontSize: 12, fontWeight: 700, color: '#059669' }}>{urlSavedMsg}</span>}
          </div>
          <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 7 }}>
            ডিফল্টভাবে Al-Afiyah Hospital-এর Google Maps প্রোফাইল লিংক সেট করা আছে। চাইলে Google Business Profile-এর সরাসরি “Ask for reviews” (`g.page/r/.../review`) লিংক বসাতে পারেন।
          </div>
        </form>
      </div>

      {/* Feedback Inbox List */}
      <div style={boxStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {[
              { id: 'private', label: `🔒 প্রাইভেট অভিযোগ ১–৩★ (${stats.privateTotal})` },
              { id: 'google', label: `⭐ ৪–৫★ Google Maps (${stats.happyGoogle})` },
              { id: 'all', label: `সব (${stats.total})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilterTab(t.id)}
                style={{
                  padding: '7px 13px',
                  borderRadius: 9,
                  border: `1.5px solid ${filterTab === t.id ? (t.id === 'private' ? '#dc2626' : '#0D7C73') : '#cbd5e1'}`,
                  background: filterTab === t.id ? (t.id === 'private' ? '#dc2626' : '#0D7C73') : '#fff',
                  color: filterTab === t.id ? '#fff' : '#334155',
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            style={{
              padding: '7px 12px',
              borderRadius: 8,
              border: '1px solid #cbd5e1',
              background: '#f8fafc',
              color: '#334155',
              fontSize: 12.5,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              fontFamily: 'inherit',
            }}
          >
            <RefreshCw size={13} /> রিফ্রেশ
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 28, color: '#64748b' }}>ফিডব্যাক লোড হচ্ছে...</div>
        ) : filteredItems.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 34, background: '#f8fafc', borderRadius: 12, border: '1px dashed #cbd5e1', color: '#64748b' }}>
            এই ক্যাটাগরিতে এখনো কোনো ফিডব্যাক জমা পড়েনি।
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filteredItems.map((item) => {
              const isPrivate = item.privateOnly || Number(item.rating) <= 3;
              const waNum = normalizeWhatsAppBD(item.patientMobile || '');
              return (
                <div
                  key={item.id}
                  style={{
                    borderRadius: 12,
                    padding: 14,
                    border: `1.5px solid ${
                      isPrivate
                        ? item.resolved
                          ? '#bbf7d0'
                          : '#fecaca'
                        : '#a7f3d0'
                    }`,
                    background: isPrivate
                      ? item.resolved
                        ? '#f0fdf4'
                        : '#fef2f2'
                      : '#f0fdfa',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8 }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: 15, color: '#0F2942' }}>{item.patientName}</strong>
                        {isPrivate ? (
                          <span
                            style={{
                              fontSize: 11,
                              fontWeight: 800,
                              padding: '2px 8px',
                              borderRadius: 999,
                              background: item.resolved ? '#16a34a' : '#dc2626',
                              color: '#fff',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                            }}
                          >
                            <ShieldAlert size={11} />
                            {item.resolved ? 'সমাধানকৃত প্রাইভেট অভিযোগ' : 'অমীমাংসিত প্রাইভেট অভিযোগ'}
                          </span>
                        ) : (
                          <span
                            style={{
                              fontSize: 11,
                              fontWeight: 800,
                              padding: '2px 8px',
                              borderRadius: 999,
                              background: '#059669',
                              color: '#fff',
                            }}
                          >
                            Google Maps-এ পাঠানো হয়েছে
                          </span>
                        )}
                        {item.complaintCategory && (
                          <span style={{ fontSize: 11.5, fontWeight: 700, color: '#991b1b', background: '#fee2e2', padding: '2px 8px', borderRadius: 999 }}>
                            {item.complaintCategory}
                          </span>
                        )}
                      </div>

                      <div style={{ fontSize: 12.5, color: '#475569', marginTop: 4 }}>
                        {item.doctorName || 'আল-আফিয়াহ হসপিটাল'}
                        {item.visitDate ? ` • ভিজিট: ${item.visitDate}` : ''}
                        {item.patientMobile ? ` • মোবাইল: ${item.patientMobile}` : ''}
                        {item.createdAt ? ` • ${new Date(item.createdAt).toLocaleString('bn-BD')}` : ''}
                      </div>
                    </div>

                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          size={15}
                          fill={n <= Number(item.rating || 0) ? '#f59e0b' : 'none'}
                          color={n <= Number(item.rating || 0) ? '#f59e0b' : '#cbd5e1'}
                        />
                      ))}
                      <strong style={{ marginLeft: 4, fontSize: 13, color: '#b45309' }}>{item.rating}/5</strong>
                    </div>
                  </div>

                  {item.comment && (
                    <div
                      style={{
                        marginTop: 10,
                        background: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: 9,
                        padding: '10px 12px',
                        fontSize: 13.5,
                        color: '#0f172a',
                        whiteSpace: 'pre-wrap',
                      }}
                    >
                      {item.comment}
                    </div>
                  )}

                  {item.resolutionNote && (
                    <div style={{ marginTop: 8, fontSize: 12, color: '#166534', fontWeight: 700 }}>
                      ✅ সমাধান নোট ({item.resolvedBy || 'Admin'}): {item.resolutionNote}
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
                    {isPrivate && (
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => handleToggleResolve(item)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: 8,
                          border: 'none',
                          background: item.resolved ? '#64748b' : '#16a34a',
                          color: '#fff',
                          fontSize: 12.5,
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                          fontFamily: 'inherit',
                        }}
                      >
                        <CheckCircle2 size={14} />
                        {item.resolved ? 'পুনরায় Open করুন' : 'সমাধান হয়েছে মার্ক করুন'}
                      </button>
                    )}

                    {isPrivate && item.patientMobile && (
                      <>
                        <a
                          href={`tel:${item.patientMobile}`}
                          style={{
                            padding: '6px 11px',
                            borderRadius: 8,
                            border: '1px solid #cbd5e1',
                            background: '#fff',
                            color: '#0F2942',
                            fontSize: 12.5,
                            fontWeight: 700,
                            textDecoration: 'none',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                          }}
                        >
                          <PhoneCall size={13} /> কল করুন
                        </a>
                        {waNum && (
                          <a
                            href={`https://wa.me/${waNum}?text=${encodeURIComponent(
                              `আসসালামু আলাইকুম ${item.patientName}, আল-আফিয়াহ হসপিটালের ম্যানেজমেন্ট থেকে বলছি। আপনার সাম্প্রতিক মতামতটি আমরা গুরুত্বের সাথে দেখেছি এবং আপনার অসুবিধার জন্য আন্তরিকভাবে দুঃখিত। আমরা বিষয়টি সমাধান করতে চাই।`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              padding: '6px 11px',
                              borderRadius: 8,
                              border: '1px solid #86efac',
                              background: '#dcfce7',
                              color: '#166534',
                              fontSize: 12.5,
                              fontWeight: 700,
                              textDecoration: 'none',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 5,
                            }}
                          >
                            <MessageCircle size={13} /> WhatsApp দুঃখপ্রকাশ
                          </a>
                        )}
                      </>
                    )}

                    {!isPrivate &&
                      item.doctorId &&
                      item.doctorId !== 'hospital_general' &&
                      item.status !== 'approved' && (
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => handleApproveToProfile(item)}
                          style={{
                            padding: '6px 12px',
                            borderRadius: 8,
                            border: 'none',
                            background: '#0D7C73',
                            color: '#fff',
                            fontSize: 12.5,
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                            fontFamily: 'inherit',
                          }}
                        >
                          <CheckCircle2 size={14} /> ডাক্তারের প্রোফাইলেও দেখান
                        </button>
                      )}

                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleDelete(item.id)}
                      style={{
                        padding: '6px 10px',
                        borderRadius: 8,
                        border: '1px solid #fecaca',
                        background: '#fff',
                        color: '#dc2626',
                        fontSize: 12.5,
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        fontFamily: 'inherit',
                      }}
                    >
                      <Trash2 size={13} /> মুছুন
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, bg, border, color }) {
  return (
    <div
      style={{
        background: bg,
        border: `1px solid ${border}`,
        borderRadius: 12,
        padding: '12px 14px',
      }}
    >
      <div style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>{label}</div>
      <div style={{ fontSize: 24, fontWeight: 800, color, marginTop: 2 }}>{value}</div>
    </div>
  );
}

const boxStyle = {
  background: '#ffffff',
  border: '1px solid #e2e8f0',
  borderRadius: 14,
  padding: 15,
};

const inputStyle = {
  width: '100%',
  padding: '8px 10px',
  borderRadius: 9,
  border: '1.5px solid #cbd5e1',
  fontSize: 13,
  fontFamily: 'inherit',
  color: '#0f172a',
  boxSizing: 'border-box',
  outline: 'none',
};
