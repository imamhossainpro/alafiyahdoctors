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
} from 'lucide-react';
import {
  getPregnancyCareLeads,
  updatePregnancyLead,
  deletePregnancyLead,
} from '../../services/pregnancyCareService';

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
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const list = await getPregnancyCareLeads(hospitalId);
      setLeads(list);
    } finally {
      setLoading(false);
    }
  }, [hospitalId]);

  useEffect(() => {
    let active = true;
    getPregnancyCareLeads(hospitalId)
      .then((list) => {
        if (active) setLeads(list);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [hospitalId]);

  const stats = useMemo(() => {
    let upcoming30 = 0;
    let highRisk = 0;
    let contacted = 0;
    leads.forEach((l) => {
      const d = daysUntilDate(l.eddDate);
      if (d !== null && d >= 0 && d <= 30 && l.careStatus !== 'delivered') upcoming30 += 1;
      if (l.highRiskAlert && l.careStatus !== 'delivered') highRisk += 1;
      if (l.careStatus === 'contacted' || l.careStatus === 'delivered') contacted += 1;
    });
    return { total: leads.length, upcoming30, highRisk, contacted };
  }, [leads]);

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      const d = daysUntilDate(l.eddDate);
      if (filter === 'upcoming30' && !(d !== null && d >= 0 && d <= 30 && l.careStatus !== 'delivered')) return false;
      if (filter === 'high_risk' && !(l.highRiskAlert && l.careStatus !== 'delivered')) return false;
      if (filter === 'pending' && l.careStatus !== 'active' && l.careStatus !== 'high_risk') return false;
      if (q) {
        const hay = `${l.patientName || ''} ${l.mobile || ''} ${l.address || ''} ${l.alertReason || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [leads, filter, search]);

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
          { label: 'ফলো-আপ / ডেলিভারি সম্পন্ন', val: stats.contacted, color: '#0D7C73', bg: '#ECFDF8' },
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
              { id: 'high_risk', label: `হাই-রিস্ক অ্যালার্ট (${toBn(stats.highRisk)})` },
              { id: 'pending', label: 'ফলো-আপ বাকি' },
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
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div style={{ position: 'relative', minWidth: 230, flex: '0 1 280px' }}>
            <Search size={15} color="#94A3B8" style={{ position: 'absolute', left: 11, top: 11 }} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="নাম, মোবাইল বা থানা খুঁজুন..."
              style={{
                width: '100%',
                padding: '8px 12px 8px 34px',
                borderRadius: 10,
                border: '1px solid #CBD5E1',
                fontSize: 13.5,
                fontFamily: 'inherit',
                outline: 'none',
              }}
            />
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
                      {lead.address && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <MapPin size={13} /> {lead.address}
                        </span>
                      )}
                    </div>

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
