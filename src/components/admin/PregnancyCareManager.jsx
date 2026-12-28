// src/components/admin/PregnancyCareManager.jsx
// ==================================================
// 🤰 Admin CRM — Al-Afiyah Pregnancy Care Leads, Upcoming Deliveries & High-Risk Alerts
// ==================================================
import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Baby,
  PhoneCall,
  MessageCircle,
  AlertTriangle,
  CalendarClock,
  Search,
  RefreshCw,
  Trash2,
  MapPin,
  Loader2,
  Bell,
  Send,
  Filter,
  RotateCcw,
} from 'lucide-react';
import {
  getPregnancyCareLeads,
  updatePregnancyLead,
  deletePregnancyLead,
  sendPregnancyNotification,
  getPregnancyNotifications,
  deletePregnancyNotification,
} from '../../services/pregnancyCareService';
import {
  parseStructuredBangladeshAddress,
  formatExactAddressSerial,
  inferDivisionFromDistrict,
} from '../../utils/locationTracker';

const BN = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const toBn = (n) => String(n ?? '').replace(/\d/g, (d) => BN[Number(d)]);

function daysUntilDate(dateStr) {
  if (!dateStr) return null;
  const target = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

export default function PregnancyCareManager({ hospitalId = 'alafiyah_main' }) {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [divisionFilter, setDivisionFilter] = useState('all');
  const [districtFilter, setDistrictFilter] = useState('all');
  const [thanaFilter, setThanaFilter] = useState('all');
  const [trimesterFilter, setTrimesterFilter] = useState('all');
  const [orderFilter, setOrderFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState(null);

  // Custom Notification Composer State
  const [customNotifs, setCustomNotifs] = useState([]);
  const [showNotifForm, setShowNotifForm] = useState(false);
  const [notifTitle, setNotifTitle] = useState('');
  const [notifBody, setNotifBody] = useState('');
  const [notifQuote, setNotifQuote] = useState('');
  const [notifTip, setNotifTip] = useState('');
  const [notifEmoji, setNotifEmoji] = useState('💌');
  const [notifAudience, setNotifAudience] = useState('all');
  const [notifSending, setNotifSending] = useState(false);
  const [notifFeedback, setNotifFeedback] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [list, notifs] = await Promise.all([
        getPregnancyCareLeads(hospitalId),
        getPregnancyNotifications(hospitalId),
      ]);
      setLeads(list);
      setCustomNotifs(notifs);
    } finally {
      setLoading(false);
    }
  }, [hospitalId]);

  useEffect(() => {
    let active = true;
    Promise.all([
      getPregnancyCareLeads(hospitalId),
      getPregnancyNotifications(hospitalId),
    ])
      .then(([list, notifs]) => {
        if (active) {
          setLeads(list);
          setCustomNotifs(notifs);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [hospitalId]);

  const handleSendCustomNotif = async (e) => {
    e.preventDefault();
    setNotifFeedback('');
    setNotifSending(true);
    try {
      const created = await sendPregnancyNotification(hospitalId, {
        title: notifTitle,
        body: notifBody,
        babyQuote: notifQuote,
        tip: notifTip,
        emoji: notifEmoji,
        targetAudience: notifAudience,
      });
      setCustomNotifs((prev) => [created, ...prev]);
      setNotifTitle('');
      setNotifBody('');
      setNotifQuote('');
      setNotifTip('');
      setNotifFeedback('✅ নোটিফিকেশন সফলভাবে পাঠানো হয়েছে! মায়েরা অ্যাপ ওপেন করলেই দেখতে পাবেন।');
    } catch (err) {
      setNotifFeedback(`⚠️ ${err?.message || 'পাঠাতে সমস্যা হয়েছে।'}`);
    } finally {
      setNotifSending(false);
    }
  };

  const handleDeleteCustomNotif = async (id) => {
    if (!window.confirm('এই নোটিফিকেশনটি মুছে ফেলবেন?')) return;
    await deletePregnancyNotification(hospitalId, id);
    setCustomNotifs((prev) => prev.filter((n) => n.id !== id));
  };

  const enrichedLeads = useMemo(() => {
    return leads.map((l) => {
      const parsed = parseStructuredBangladeshAddress(l.address || '');
      const area = String(l.addressArea || parsed.area || '').trim();
      const thana = String(l.addressThana || parsed.thana || '').trim();
      const district = String(l.addressDistrict || parsed.district || '').trim();
      const division = String(
        l.addressDivision || parsed.division || inferDivisionFromDistrict(district) || ''
      ).trim();
      const serialAddress =
        formatExactAddressSerial({ area, thana, district, division }) || String(l.address || '').trim();
      const weekNum = Number(l.currentWeek) || 0;
      const trimesterCode =
        weekNum > 0
          ? weekNum < 13
            ? 't1'
            : weekNum < 27
            ? 't2'
            : 't3'
          : String(l.trimester || '').includes('১ম')
          ? 't1'
          : String(l.trimester || '').includes('২য়') || String(l.trimester || '').includes('২য়')
          ? 't2'
          : String(l.trimester || '').includes('৩য়') || String(l.trimester || '').includes('৩য়')
          ? 't3'
          : '';
      return {
        ...l,
        _area: area,
        _thana: thana,
        _district: district,
        _division: division,
        _serialAddress: serialAddress,
        _trimesterCode: trimesterCode,
        _daysLeft: daysUntilDate(l.eddDate),
      };
    });
  }, [leads]);

  const stats = useMemo(() => {
    let upcoming30 = 0;
    let upcoming60 = 0;
    let highRisk = 0;
    let pending = 0;
    let contacted = 0;
    let delivered = 0;
    enrichedLeads.forEach((l) => {
      const d = l._daysLeft;
      if (d !== null && d >= 0 && d <= 30 && l.careStatus !== 'delivered') upcoming30 += 1;
      if (d !== null && d >= 0 && d <= 60 && l.careStatus !== 'delivered') upcoming60 += 1;
      if (l.highRiskAlert && l.careStatus !== 'delivered') highRisk += 1;
      if (l.careStatus === 'delivered') delivered += 1;
      else if (l.careStatus === 'contacted') contacted += 1;
      else pending += 1;
    });
    return {
      total: enrichedLeads.length,
      upcoming30,
      upcoming60,
      highRisk,
      pending,
      contacted,
      delivered,
      followedOrDelivered: contacted + delivered,
    };
  }, [enrichedLeads]);

  // Dynamic cascading location filter options with counts
  const divisionOptions = useMemo(() => {
    const map = new Map();
    enrichedLeads.forEach((l) => {
      if (l._division) map.set(l._division, (map.get(l._division) || 0) + 1);
    });
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [enrichedLeads]);

  const districtOptions = useMemo(() => {
    const map = new Map();
    enrichedLeads.forEach((l) => {
      if (divisionFilter !== 'all' && l._division !== divisionFilter) return;
      if (l._district) map.set(l._district, (map.get(l._district) || 0) + 1);
    });
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [enrichedLeads, divisionFilter]);

  const thanaOptions = useMemo(() => {
    const map = new Map();
    enrichedLeads.forEach((l) => {
      if (divisionFilter !== 'all' && l._division !== divisionFilter) return;
      if (districtFilter !== 'all' && l._district !== districtFilter) return;
      if (l._thana) map.set(l._thana, (map.get(l._thana) || 0) + 1);
    });
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [enrichedLeads, divisionFilter, districtFilter]);

  const hasActiveFilters =
    filter !== 'all' ||
    divisionFilter !== 'all' ||
    districtFilter !== 'all' ||
    thanaFilter !== 'all' ||
    trimesterFilter !== 'all' ||
    orderFilter !== 'all' ||
    statusFilter !== 'all' ||
    Boolean(search.trim());

  const resetAllFilters = () => {
    setFilter('all');
    setDivisionFilter('all');
    setDistrictFilter('all');
    setThanaFilter('all');
    setTrimesterFilter('all');
    setOrderFilter('all');
    setStatusFilter('all');
    setSortBy('newest');
    setSearch('');
  };

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = enrichedLeads.filter((l) => {
      const d = l._daysLeft;
      if (filter === 'upcoming30' && !(d !== null && d >= 0 && d <= 30 && l.careStatus !== 'delivered')) return false;
      if (filter === 'upcoming60' && !(d !== null && d >= 0 && d <= 60 && l.careStatus !== 'delivered')) return false;
      if (filter === 'high_risk' && !(l.highRiskAlert && l.careStatus !== 'delivered')) return false;
      if (filter === 'pending' && l.careStatus !== 'active' && l.careStatus !== 'high_risk') return false;
      if (filter === 'contacted' && l.careStatus !== 'contacted') return false;
      if (filter === 'delivered' && l.careStatus !== 'delivered') return false;

      if (divisionFilter !== 'all' && l._division !== divisionFilter) return false;
      if (districtFilter !== 'all' && l._district !== districtFilter) return false;
      if (thanaFilter !== 'all' && l._thana !== thanaFilter) return false;
      if (trimesterFilter !== 'all' && l._trimesterCode !== trimesterFilter) return false;
      if (orderFilter !== 'all' && (l.pregnancyOrder || '১ম সন্তান') !== orderFilter) return false;
      if (statusFilter !== 'all' && (l.careStatus || 'active') !== statusFilter) return false;

      if (q) {
        const hay = `${l.patientName || ''} ${l.mobile || ''} ${l._serialAddress || ''} ${l.address || ''} ${l._area || ''} ${l._thana || ''} ${l._district || ''} ${l._division || ''} ${l.alertReason || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'edd_soonest') {
      return [...list].sort((a, b) => {
        const da = a._daysLeft === null || a._daysLeft < 0 ? 9999 : a._daysLeft;
        const db = b._daysLeft === null || b._daysLeft < 0 ? 9999 : b._daysLeft;
        return da - db;
      });
    }
    if (sortBy === 'highest_week') {
      return [...list].sort((a, b) => (Number(b.currentWeek) || 0) - (Number(a.currentWeek) || 0));
    }
    return list;
  }, [
    enrichedLeads,
    filter,
    divisionFilter,
    districtFilter,
    thanaFilter,
    trimesterFilter,
    orderFilter,
    statusFilter,
    sortBy,
    search,
  ]);

  const handleStatusChange = async (lead, nextStatus) => {
    setBusyId(lead.id);
    try {
      await updatePregnancyLead(hospitalId, lead.id, {
        careStatus: nextStatus,
        status: nextStatus === 'delivered' ? 'completed' : nextStatus === 'contacted' ? 'confirmed' : 'pending',
      });
      setLeads((prev) =>
        prev.map((item) => (item.id === lead.id ? { ...item, careStatus: nextStatus } : item))
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (lead) => {
    if (!window.confirm(`${lead.patientName}-এর রেকর্ডটি মুছে ফেলবেন?`)) return;
    setBusyId(lead.id);
    try {
      await deletePregnancyLead(hospitalId, lead.id);
      setLeads((prev) => prev.filter((item) => item.id !== lead.id));
    } finally {
      setBusyId(null);
    }
  };

  const buildWhatsAppUrl = (lead) => {
    const cleanPhone = String(lead.mobile || '').replace(/\D/g, '');
    const waPhone = cleanPhone.startsWith('88') ? cleanPhone : `88${cleanPhone}`;
    const msg = `আসসালামু আলাইকুম ${lead.patientName}! আল-আফিয়াহ হসপিটাল (বাকলিয়া, চট্টগ্রাম) মাতৃসেবা টিম থেকে বলছি। আপনার ${toBn(lead.currentWeek || '')}তম সপ্তাহের নিয়মিত চেকআপ বা পর্দাশীল ডেলিভারি সংক্রান্ত যেকোনো সহায়তার জন্য আমরা পাশে আছি। হটলাইন: ০১৮৮৬-৭৭৬৫১২`;
    return `https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
          background: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: 16,
          padding: '16px 20px',
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800, color: '#0F2942', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Baby size={20} color="#B8256E" /> আল-আফিয়াহ প্রেগন্যান্সি কেয়ার CRM
          </h2>
          <p style={{ margin: '3px 0 0', fontSize: 13, color: '#64748B' }}>
            প্রেগন্যান্সি কেয়ার অ্যাপ থেকে নিবন্ধিত মায়েদের তালিকা, আসন্ন ডেলিভারি (EDD) ও হাই-রিস্ক অ্যালার্ট
          </p>
        </div>
        <button
          type="button"
          onClick={loadData}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 14px',
            borderRadius: 10,
            border: '1px solid #CBD5E1',
            background: '#F8FAFC',
            color: '#0F172A',
            fontWeight: 700,
            fontSize: 13,
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          <RefreshCw size={14} /> রিফ্রেশ
        </button>
      </div>

      {/* KPI Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 14 }}>
        {[
          { label: 'মোট নিবন্ধিত মা', val: stats.total, color: '#12366A', bg: '#EFF6FF' },
          { label: 'আগামী ৩০ দিনে ডেলিভারি', val: stats.upcoming30, color: '#B8256E', bg: '#FFF5F8' },
          { label: 'হাই-রিস্ক / জরুরি অ্যালার্ট', val: stats.highRisk, color: '#DC2626', bg: '#FEF2F2' },
          { label: 'ফলো-আপ / ডেলিভারি সম্পন্ন', val: stats.followedOrDelivered, color: '#0D7C73', bg: '#ECFDF8' },
        ].map((k) => (
          <div
            key={k.label}
            style={{
              background: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: 16,
              padding: '16px 18px',
            }}
          >
            <div style={{ fontSize: 12.5, fontWeight: 700, color: '#64748B' }}>{k.label}</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: k.color, marginTop: 4 }}>{toBn(k.val)}</div>
          </div>
        ))}
      </div>

      {/* Custom Notification Sender (Admin -> Pregnancy Care App) */}
      <div
        style={{
          background: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: 16,
          padding: '16px 20px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div>
            <strong style={{ fontSize: 16, color: '#0F2942', display: 'inline-flex', alignItems: 'center', gap: 7 }}>
              <Bell size={18} color="#0D7C73" /> মায়েদের কাস্টম নোটিফিকেশন / বার্তা পাঠান ({toBn(customNotifs.length)})
            </strong>
            <div style={{ fontSize: 12.5, color: '#64748B', marginTop: 2 }}>
              এখান থেকে পাঠানো বার্তা সরাসরি “প্রেগন্যান্সি কেয়ার” অ্যাপের নোটিফিকেশন ইনবক্স ও পপআপে দেখা যাবে।
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowNotifForm((v) => !v)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 14px',
              borderRadius: 10,
              border: 'none',
              background: showNotifForm ? '#F1F5F9' : 'linear-gradient(135deg, #0D7C73, #0F2942)',
              color: showNotifForm ? '#334155' : '#FFFFFF',
              fontWeight: 700,
              fontSize: 13,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <Send size={14} /> {showNotifForm ? 'বন্ধ করুন' : 'নতুন নোটিফিকেশন লিখুন'}
          </button>
        </div>

        {showNotifForm && (
          <form onSubmit={handleSendCustomNotif} style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid #F1F5F9', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {notifFeedback && (
              <div style={{ padding: '9px 12px', borderRadius: 10, background: notifFeedback.startsWith('✅') ? '#ECFDF5' : '#FEF2F2', color: notifFeedback.startsWith('✅') ? '#065F46' : '#DC2626', fontSize: 13, fontWeight: 700 }}>
                {notifFeedback}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr 180px', gap: 8 }}>
              <input
                type="text"
                value={notifEmoji}
                onChange={(e) => setNotifEmoji(e.target.value)}
                placeholder="💌"
                style={{ padding: '9px 10px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 16, textAlign: 'center' }}
              />
              <input
                type="text"
                required
                value={notifTitle}
                onChange={(e) => setNotifTitle(e.target.value)}
                placeholder="শিরোনাম (যেমন: মা, আজ একটু বিশ্রাম নিন — জরুরি বার্তা)"
                style={{ padding: '9px 12px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13.5, fontFamily: 'inherit' }}
              />
              <select
                value={notifAudience}
                onChange={(e) => setNotifAudience(e.target.value)}
                style={{ padding: '9px 10px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13, fontFamily: 'inherit', background: '#FFFFFF' }}
              >
                <option value="all">সকল মা (সব ত্রৈমাসিক)</option>
                <option value="t1">১ম ত্রৈমাসিক</option>
                <option value="t2">২য় ত্রৈমাসিক</option>
                <option value="t3">৩য় ত্রৈমাসিক</option>
              </select>
            </div>

            <textarea
              rows={3}
              required
              value={notifBody}
              onChange={(e) => setNotifBody(e.target.value)}
              placeholder="বিস্তারিত আবেগপূর্ণ বার্তা বা জরুরি তথ্য লিখুন (ক্লিক করলে পপআপে সম্পূর্ণ দেখাবে)..."
              style={{ padding: '9px 12px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13.5, fontFamily: 'inherit', resize: 'vertical' }}
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <input
                type="text"
                value={notifQuote}
                onChange={(e) => setNotifQuote(e.target.value)}
                placeholder="শিশুর কণ্ঠে ছোট্ট কথা (ঐচ্ছিক)"
                style={{ padding: '9px 12px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13, fontFamily: 'inherit' }}
              />
              <input
                type="text"
                value={notifTip}
                onChange={(e) => setNotifTip(e.target.value)}
                placeholder="টিপস বা পরামর্শ (ঐচ্ছিক)"
                style={{ padding: '9px 12px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13, fontFamily: 'inherit' }}
              />
            </div>

            <div>
              <button
                type="submit"
                disabled={notifSending}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '10px 18px', borderRadius: 10, border: 'none', background: '#0D7C73', color: '#FFFFFF', fontWeight: 700, fontSize: 13.5, cursor: 'pointer', fontFamily: 'inherit' }}
              >
                {notifSending ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                {notifSending ? 'পাঠানো হচ্ছে...' : 'এখনই অ্যাপে পাঠান'}
              </button>
            </div>
          </form>
        )}

        {customNotifs.length > 0 && (
          <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {customNotifs.slice(0, 5).map((n) => (
              <div key={n.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: '9px 12px', borderRadius: 12, background: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0F2942' }}>
                    {n.emoji || '💌'} {n.title}
                  </div>
                  <div style={{ fontSize: 12, color: '#64748B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {n.preview || n.body}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteCustomNotif(n.id)}
                  style={{ border: 'none', background: '#FEF2F2', color: '#DC2626', width: 30, height: 30, borderRadius: 8, cursor: 'pointer', display: 'grid', placeItems: 'center', flexShrink: 0 }}
                  title="মুছে ফেলুন"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div
        style={{
          background: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: 16,
          padding: 16,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
            {[
              { id: 'all', label: `সব (${toBn(stats.total)})` },
              { id: 'upcoming30', label: `আগামী ৩০ দিনে ডেলিভারি (${toBn(stats.upcoming30)})` },
              { id: 'upcoming60', label: `আগামী ৬০ দিনে (${toBn(stats.upcoming60)})` },
              { id: 'high_risk', label: `হাই-রিস্ক (${toBn(stats.highRisk)})` },
              { id: 'pending', label: `ফলো-আপ বাকি (${toBn(stats.pending)})` },
              { id: 'contacted', label: `ফলো-আপ সম্পন্ন (${toBn(stats.contacted)})` },
              { id: 'delivered', label: `ডেলিভারি সম্পন্ন (${toBn(stats.delivered)})` },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                style={{
                  padding: '7px 13px',
                  borderRadius: 999,
                  border: `1px solid ${filter === f.id ? '#0D7C73' : '#CBD5E1'}`,
                  background: filter === f.id ? '#0D7C73' : '#FFFFFF',
                  color: filter === f.id ? '#FFFFFF' : '#334155',
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div style={{ position: 'relative', minWidth: 230, flex: '0 1 290px' }}>
            <Search size={15} color="#94A3B8" style={{ position: 'absolute', left: 11, top: 11 }} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="নাম, মোবাইল, এলাকা, থানা, জেলা..."
              style={{
                width: '100%',
                padding: '8px 12px 8px 34px',
                borderRadius: 10,
                border: '1px solid #CBD5E1',
                fontSize: 13.5,
                fontFamily: 'inherit',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>
        </div>

        {/* Advanced Category & Location Filters (বিভাগ, জেলা, থানা, ত্রৈমাসিক, সন্তান, স্ট্যাটাস ও সর্টিং) */}
        <div
          style={{
            background: '#F8FAFC',
            border: '1px solid #E2E8F0',
            borderRadius: 12,
            padding: '11px 12px',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 800, color: '#0F2942' }}>
              <Filter size={14} color="#0D7C73" /> লোকেশন ও ক্যাটাগরি ফিল্টার
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>
                মোট {toBn(stats.total)} জনের মধ্যে <strong style={{ color: '#0D7C73' }}>{toBn(filteredLeads.length)}</strong> জন দেখানো হচ্ছে
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    padding: '4px 10px',
                    borderRadius: 999,
                    border: '1px solid #FECACA',
                    background: '#FEF2F2',
                    color: '#DC2626',
                    fontSize: 11.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  <RotateCcw size={12} /> ফিল্টার রিসেট
                </button>
              )}
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: 8,
            }}
          >
            <select
              value={divisionFilter}
              onChange={(e) => {
                setDivisionFilter(e.target.value);
                setDistrictFilter('all');
                setThanaFilter('all');
              }}
              style={{ padding: '7px 10px', borderRadius: 9, border: '1px solid #CBD5E1', background: '#FFFFFF', fontSize: 12.5, fontWeight: 700, color: '#0F2942', fontFamily: 'inherit' }}
            >
              <option value="all">সব বিভাগ</option>
              {divisionOptions.map(([div, count]) => (
                <option key={div} value={div}>
                  {div} ({toBn(count)})
                </option>
              ))}
            </select>

            <select
              value={districtFilter}
              onChange={(e) => {
                setDistrictFilter(e.target.value);
                setThanaFilter('all');
              }}
              style={{ padding: '7px 10px', borderRadius: 9, border: '1px solid #CBD5E1', background: '#FFFFFF', fontSize: 12.5, fontWeight: 700, color: '#0F2942', fontFamily: 'inherit' }}
            >
              <option value="all">সব জেলা</option>
              {districtOptions.map(([dist, count]) => (
                <option key={dist} value={dist}>
                  {dist} ({toBn(count)})
                </option>
              ))}
            </select>

            <select
              value={thanaFilter}
              onChange={(e) => setThanaFilter(e.target.value)}
              style={{ padding: '7px 10px', borderRadius: 9, border: '1px solid #CBD5E1', background: '#FFFFFF', fontSize: 12.5, fontWeight: 700, color: '#0F2942', fontFamily: 'inherit' }}
            >
              <option value="all">সব থানা / উপজেলা</option>
              {thanaOptions.map(([th, count]) => (
                <option key={th} value={th}>
                  {th} ({toBn(count)})
                </option>
              ))}
            </select>

            <select
              value={trimesterFilter}
              onChange={(e) => setTrimesterFilter(e.target.value)}
              style={{ padding: '7px 10px', borderRadius: 9, border: '1px solid #CBD5E1', background: '#FFFFFF', fontSize: 12.5, fontWeight: 700, color: '#0F2942', fontFamily: 'inherit' }}
            >
              <option value="all">সব ত্রৈমাসিক</option>
              <option value="t1">১ম ত্রৈমাসিক (১–১২ সপ্তাহ)</option>
              <option value="t2">২য় ত্রৈমাসিক (১৩–২৬ সপ্তাহ)</option>
              <option value="t3">৩য় ত্রৈমাসিক (২৭–৪০ সপ্তাহ)</option>
            </select>

            <select
              value={orderFilter}
              onChange={(e) => setOrderFilter(e.target.value)}
              style={{ padding: '7px 10px', borderRadius: 9, border: '1px solid #CBD5E1', background: '#FFFFFF', fontSize: 12.5, fontWeight: 700, color: '#0F2942', fontFamily: 'inherit' }}
            >
              <option value="all">সব সন্তান ক্রম</option>
              <option value="১ম সন্তান">১ম সন্তান</option>
              <option value="২য় সন্তান">২য় সন্তান</option>
              <option value="৩য়+ সন্তান">৩য়+ সন্তান</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{ padding: '7px 10px', borderRadius: 9, border: '1px solid #CBD5E1', background: '#FFFFFF', fontSize: 12.5, fontWeight: 700, color: '#0F2942', fontFamily: 'inherit' }}
            >
              <option value="all">সব স্ট্যাটাস</option>
              <option value="active">চলমান</option>
              <option value="high_risk">হাই-রিস্ক</option>
              <option value="contacted">ফলো-আপ সম্পন্ন</option>
              <option value="delivered">ডেলিভারি সম্পন্ন</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{ padding: '7px 10px', borderRadius: 9, border: '1px solid #CBD5E1', background: '#FFFFFF', fontSize: 12.5, fontWeight: 700, color: '#0D7C73', fontFamily: 'inherit' }}
            >
              <option value="newest">সর্ট: সর্বশেষ নিবন্ধিত</option>
              <option value="edd_soonest">সর্ট: ডেলিভারি নিকটতম (EDD)</option>
              <option value="highest_week">সর্ট: সর্বোচ্চ সপ্তাহ</option>
            </select>
          </div>
        </div>

        {/* Leads List */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: 40, color: '#64748B' }}>
            <Loader2 size={24} className="animate-spin" style={{ display: 'inline-block', marginBottom: 8 }} />
            <div>প্রেগন্যান্সি কেয়ার ডেটা লোড হচ্ছে...</div>
          </div>
        ) : filteredLeads.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40, color: '#64748B', fontSize: 14 }}>
            কোনো নিবন্ধিত মায়ের রেকর্ড পাওয়া যায়নি। মায়েরা `/pregnancy-care` অ্যাপে প্রোফাইল সেভ করলেই এখানে দেখাবে।
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filteredLeads.map((lead) => {
              const daysLeft = daysUntilDate(lead.eddDate);
              return (
                <div
                  key={lead.id}
                  style={{
                    padding: '14px 16px',
                    borderRadius: 14,
                    border: `1.5px solid ${lead.highRiskAlert && lead.careStatus !== 'delivered' ? '#FCA5A5' : '#E2E8F0'}`,
                    background: lead.highRiskAlert && lead.careStatus !== 'delivered' ? '#FFF8F8' : '#F8FAFC',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 14,
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ flex: '1 1 300px', minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: 15.5, color: '#0F2942' }}>{lead.patientName}</strong>
                      <span style={{ fontSize: 12, fontWeight: 700, padding: '2px 9px', borderRadius: 999, background: '#FCE7F3', color: '#9D174D' }}>
                        সপ্তাহ {toBn(lead.currentWeek || '—')} · {lead.pregnancyOrder || '১ম সন্তান'}
                      </span>
                      {lead.highRiskAlert && (
                        <span style={{ fontSize: 11.5, fontWeight: 700, padding: '2px 9px', borderRadius: 999, background: '#DC2626', color: '#FFFFFF', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <AlertTriangle size={12} /> হাই-রিস্ক
                        </span>
                      )}
                    </div>

                    <div style={{ fontSize: 13, color: '#475569', marginTop: 5, display: 'flex', flexWrap: 'wrap', gap: '4px 14px' }}>
                      <span>📞 <strong>{lead.mobile}</strong></span>
                      {lead.eddDate && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: daysLeft !== null && daysLeft <= 30 ? '#B8256E' : '#334155', fontWeight: 700 }}>
                          <CalendarClock size={13} /> EDD: {lead.eddDate}
                          {daysLeft !== null && daysLeft >= 0 ? ` (${toBn(daysLeft)} দিন বাকি)` : ''}
                        </span>
                      )}
                      {lead._serialAddress && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#0F2942', fontWeight: 600 }}>
                          <MapPin size={13} color="#0D7C73" /> {lead._serialAddress}
                        </span>
                      )}
                    </div>

                    {(lead._thana || lead._district || lead._division) && (
                      <div style={{ marginTop: 6, display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                        {lead._thana && (
                          <button
                            type="button"
                            onClick={() => setThanaFilter(lead._thana)}
                            title="এই থানা দিয়ে ফিল্টার করুন"
                            style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999, border: '1px solid #CCFBF1', background: '#F0FDFA', color: '#0F766E', cursor: 'pointer', fontFamily: 'inherit' }}
                          >
                            থানা: {lead._thana}
                          </button>
                        )}
                        {lead._district && (
                          <button
                            type="button"
                            onClick={() => {
                              setDistrictFilter(lead._district);
                              setThanaFilter('all');
                            }}
                            title="এই জেলা দিয়ে ফিল্টার করুন"
                            style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999, border: '1px solid #DBEAFE', background: '#EFF6FF', color: '#1D4ED8', cursor: 'pointer', fontFamily: 'inherit' }}
                          >
                            জেলা: {lead._district}
                          </button>
                        )}
                        {lead._division && (
                          <button
                            type="button"
                            onClick={() => {
                              setDivisionFilter(lead._division);
                              setDistrictFilter('all');
                              setThanaFilter('all');
                            }}
                            title="এই বিভাগ দিয়ে ফিল্টার করুন"
                            style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999, border: '1px solid #E2E8F0', background: '#F8FAFC', color: '#334155', cursor: 'pointer', fontFamily: 'inherit' }}
                          >
                            বিভাগ: {lead._division}
                          </button>
                        )}
                      </div>
                    )}

                    {lead.alertReason && (
                      <div style={{ marginTop: 6, fontSize: 12.5, fontWeight: 700, color: '#B91C1C' }}>
                        ⚠️ {lead.alertReason}
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
                    <a
                      href={`tel:${lead.mobile}`}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '7px 11px', borderRadius: 9, background: '#0D7C73', color: '#FFFFFF', textDecoration: 'none', fontSize: 12.5, fontWeight: 700 }}
                    >
                      <PhoneCall size={13} /> কল
                    </a>
                    <a
                      href={buildWhatsAppUrl(lead)}
                      target="_blank"
                      rel="noreferrer"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '7px 11px', borderRadius: 9, background: '#16A34A', color: '#FFFFFF', textDecoration: 'none', fontSize: 12.5, fontWeight: 700 }}
                    >
                      <MessageCircle size={13} /> WhatsApp
                    </a>
                    <select
                      disabled={busyId === lead.id}
                      value={lead.careStatus || 'active'}
                      onChange={(e) => handleStatusChange(lead, e.target.value)}
                      style={{ padding: '7px 10px', borderRadius: 9, border: '1px solid #CBD5E1', background: '#FFFFFF', fontSize: 12.5, fontWeight: 700, fontFamily: 'inherit' }}
                    >
                      <option value="active">চলমান</option>
                      <option value="high_risk">হাই-রিস্ক</option>
                      <option value="contacted">ফলো-আপ সম্পন্ন</option>
                      <option value="delivered">ডেলিভারি সম্পন্ন</option>
                    </select>
                    <button
                      type="button"
                      disabled={busyId === lead.id}
                      onClick={() => handleDelete(lead)}
                      title="মুছুন"
                      style={{ padding: '7px 9px', borderRadius: 9, border: '1px solid #FECACA', background: '#FEF2F2', color: '#DC2626', cursor: 'pointer' }}
                    >
                      <Trash2 size={14} />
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
