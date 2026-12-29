// src/components/admin/QuotationHistoryPanel.jsx
// ==================================================
// 📊 Lab Quotation History, Conversion Tracker & Monthly Revenue Report
// ==================================================
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  RefreshCw,
  Search,
  Download,
  MessageCircle,
  Trash2,
  CheckCircle2,
  Clock,
  TrendingUp,
  Users,
  FileSpreadsheet,
  RotateCcw,
} from 'lucide-react';
import {
  QUOTATION_STATUS_META,
  listLabQuotations,
  updateLabQuotationStatus,
  deleteLabQuotation,
} from '../../services/labQuotationService';
import { getBDTodayString } from '../../utils/bdDate';
import { normalizeWhatsAppBD } from '../../services/reviewBoosterService';

function formatTaka(n) {
  const num = Math.round(Number(n) || 0);
  return `৳${num.toLocaleString('en-IN')}`;
}

function getMonthOptions(records) {
  const currentMonth = getBDTodayString().slice(0, 7);
  const set = new Set([currentMonth]);
  records.forEach((r) => {
    if (r.monthKey) set.add(r.monthKey);
  });
  return Array.from(set).sort((a, b) => b.localeCompare(a));
}

export default function QuotationHistoryPanel({
  hospitalId = 'alafiyah_main',
  user,
  onLoadQuoteToEditor,
}) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [monthFilter, setMonthFilter] = useState(() => getBDTodayString().slice(0, 7));
  const [statusFilter, setStatusFilter] = useState('all');
  const [staffFilter, setStaffFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState(null);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    try {
      const list = await listLabQuotations(hospitalId);
      setRecords(list);
    } catch (err) {
      console.error('❌ QuotationHistoryPanel load error:', err);
    } finally {
      setLoading(false);
    }
  }, [hospitalId]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const monthOptions = useMemo(() => getMonthOptions(records), [records]);

  const staffOptions = useMemo(() => {
    const set = new Set();
    records.forEach((r) => {
      if (r.createdByName) set.add(r.createdByName);
    });
    return Array.from(set).sort();
  }, [records]);

  const monthScoped = useMemo(() => {
    if (monthFilter === 'all') return records;
    return records.filter((r) => (r.monthKey || String(r.dateKey || '').slice(0, 7)) === monthFilter);
  }, [records, monthFilter]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return monthScoped.filter((r) => {
      if (statusFilter !== 'all' && (r.status || 'pending') !== statusFilter) return false;
      if (staffFilter !== 'all' && r.createdByName !== staffFilter) return false;
      if (!q) return true;
      const testNames = (r.items || []).map((x) => x.name || '').join(' ').toLowerCase();
      return (
        String(r.quoteNo || '').toLowerCase().includes(q) ||
        String(r.patientName || '').toLowerCase().includes(q) ||
        String(r.patientPhone || '').toLowerCase().includes(q) ||
        String(r.doctorName || '').toLowerCase().includes(q) ||
        String(r.createdByName || '').toLowerCase().includes(q) ||
        testNames.includes(q)
      );
    });
  }, [monthScoped, statusFilter, staffFilter, search]);

  // Monthly KPI & Staff Breakdown
  const summary = useMemo(() => {
    let totalCount = monthScoped.length;
    let totalQuoted = 0;
    let doneCount = 0;
    let doneRevenue = 0;
    let pendingCount = 0;
    let pendingValue = 0;
    let followupCount = 0;
    let cancelledCount = 0;
    const byStaff = new Map();

    monthScoped.forEach((r) => {
      const net = Number(r.netPayable) || 0;
      const st = r.status || 'pending';
      totalQuoted += net;

      const staffKey = r.createdByName || 'Unknown';
      const entry = byStaff.get(staffKey) || { name: staffKey, total: 0, done: 0, revenue: 0 };
      entry.total += 1;

      if (st === 'done') {
        doneCount += 1;
        const collected = Number(r.collectedAmount) > 0 ? Number(r.collectedAmount) : net;
        doneRevenue += collected;
        entry.done += 1;
        entry.revenue += collected;
      } else if (st === 'followup') {
        followupCount += 1;
        pendingValue += net;
      } else if (st === 'cancelled') {
        cancelledCount += 1;
      } else {
        pendingCount += 1;
        pendingValue += net;
      }

      byStaff.set(staffKey, entry);
    });

    const conversionRate = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

    return {
      totalCount,
      totalQuoted,
      doneCount,
      doneRevenue,
      pendingCount,
      followupCount,
      cancelledCount,
      pendingValue,
      conversionRate,
      staffBreakdown: Array.from(byStaff.values()).sort((a, b) => b.total - a.total),
    };
  }, [monthScoped]);

  const handleStatusChange = async (record, nextStatus) => {
    setBusyId(record.id);
    try {
      const collectedAmount = nextStatus === 'done' ? Number(record.netPayable) || 0 : 0;
      const updates = await updateLabQuotationStatus(
        hospitalId,
        record.id,
        { status: nextStatus, collectedAmount },
        user
      );
      setRecords((prev) =>
        prev.map((r) => (r.id === record.id ? { ...r, ...updates } : r))
      );
    } catch (err) {
      alert(err?.message || 'স্ট্যাটাস আপডেট করা যায়নি।');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (record) => {
    if (!window.confirm(`কোটেশন #${record.quoteNo} (${record.patientName}) স্থায়ীভাবে মুছতে চান?`)) return;
    setBusyId(record.id);
    try {
      await deleteLabQuotation(hospitalId, record.id);
      setRecords((prev) => prev.filter((r) => r.id !== record.id));
    } catch (err) {
      alert(err?.message || 'ডিলিট করা যায়নি।');
    } finally {
      setBusyId(null);
    }
  };

  const handleFollowUpWhatsApp = (record) => {
    const waNum = normalizeWhatsAppBD(record.patientPhone || '');
    const msg = [
      `আসসালামু আলাইকুম ${record.patientName && record.patientName !== 'অজানা রোগী' ? record.patientName : ''},`,
      `আল-আফিয়াহ হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার, বাকলিয়া এক্সেস রোড, চট্টগ্রাম থেকে বলছি।`,
      '',
      `আপনার *${record.testCount || 0}টি পরীক্ষার* সম্ভাব্য বিল কোটেশন (${formatTaka(record.netPayable)}) দেওয়া হয়েছিল।`,
      'আপনি চাইলে আমাদের ল্যাবে এসে অথবা বাসা থেকে ফ্রি/সহজ **হোম স্যাম্পল কালেকশন** সার্ভিসের মাধ্যমে পরীক্ষাগুলো করিয়ে নিতে পারেন।',
      '',
      '📞 ল্যাব হেল্পলাইন: 01898-792305',
      'কখন স্যাম্পল দিতে চান জানালে আমরা প্রস্তুত থাকবো। ধন্যবাদ!',
    ].join('\n');

    const url = waNum
      ? `https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleExportCSV = () => {
    if (filtered.length === 0) return;
    const headers = [
      'Quote No',
      'Date',
      'Patient Name',
      'Mobile',
      'Referred Doctor',
      'Test Count',
      'Tests',
      'Regular (BDT)',
      'Discount (BDT)',
      'Net Payable (BDT)',
      'Status',
      'Prepared By',
    ];

    const csvEscape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = filtered.map((r) => [
      r.quoteNo || r.id,
      r.dateKey || '',
      r.patientName || '',
      r.patientPhone || '',
      r.doctorName || '',
      r.testCount || 0,
      (r.items || []).map((x) => x.name).join(' | '),
      r.subtotal || 0,
      r.totalDiscount || 0,
      r.netPayable || 0,
      QUOTATION_STATUS_META[r.status || 'pending']?.label || 'Pending',
      r.createdByName || '',
    ]);

    const csv = '\uFEFF' + [headers, ...rows].map((row) => row.map(csvEscape).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Al-Afiyah-Lab-Quotations-${monthFilter}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Monthly KPI Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', gap: 12 }}>
        <div style={kpiCard('#f8fafc', '#cbd5e1')}>
          <div style={kpiLabel}>মোট কোটেশন ({monthFilter === 'all' ? 'সব মাস' : monthFilter})</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: '#0F2942' }}>
            {summary.totalCount}টি <span style={{ fontSize: 13.5, color: '#64748b' }}>• {formatTaka(summary.totalQuoted)}</span>
          </div>
        </div>
        <div style={kpiCard('#ecfdf5', '#86efac')}>
          <div style={kpiLabel}>
            <CheckCircle2 size={13} color="#059669" /> টেস্ট সম্পন্ন (Done)
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, color: '#065f46' }}>
            {summary.doneCount}টি <span style={{ fontSize: 13.5, color: '#047857' }}>• {formatTaka(summary.doneRevenue)}</span>
          </div>
        </div>
        <div style={kpiCard('#eff6ff', '#93c5fd')}>
          <div style={kpiLabel}>
            <TrendingUp size={13} color="#1d4ed8" /> কনভার্সন রেট
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, color: '#1e3a8a' }}>
            {summary.conversionRate}%{' '}
            <span style={{ fontSize: 12, fontWeight: 600, color: '#475569' }}>
              ({summary.doneCount}/{summary.totalCount})
            </span>
          </div>
        </div>
        <div style={kpiCard('#fffbeb', '#fde68a')}>
          <div style={kpiLabel}>
            <Clock size={13} color="#d97706" /> পেন্ডিং / ফলো-আপ বাকি
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, color: '#92400e' }}>
            {summary.pendingCount + summary.followupCount}টি{' '}
            <span style={{ fontSize: 13, color: '#b45309' }}>• {formatTaka(summary.pendingValue)}</span>
          </div>
        </div>
      </div>

      {/* Staff Performance Strip */}
      {summary.staffBreakdown.length > 0 && (
        <div
          style={{
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: 12,
            padding: '10px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <span style={{ fontSize: 12.5, fontWeight: 800, color: '#0F2942', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Users size={14} color="#0D7C73" /> স্টাফ-ওয়াইজ রিপোর্ট:
          </span>
          {summary.staffBreakdown.map((st) => (
            <button
              key={st.name}
              type="button"
              onClick={() => setStaffFilter((prev) => (prev === st.name ? 'all' : st.name))}
              style={{
                padding: '4px 10px',
                borderRadius: 999,
                border: `1px solid ${staffFilter === st.name ? '#0D7C73' : '#cbd5e1'}`,
                background: staffFilter === st.name ? '#f0fdfa' : '#f8fafc',
                color: '#0F2942',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              {st.name}: {st.total}টি ({st.done} Done • {formatTaka(st.revenue)})
            </button>
          ))}
        </div>
      )}

      {/* Filter & Export Bar */}
      <div
        style={{
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: 14,
          padding: 14,
        }}
      >
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <select
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              style={ctrlInput}
            >
              <option value="all">সব মাস ({records.length})</option>
              {monthOptions.map((m) => (
                <option key={m} value={m}>
                  মাস: {m}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={ctrlInput}
            >
              <option value="all">সব স্ট্যাটাস</option>
              <option value="pending">পেন্ডিং (Pending)</option>
              <option value="followup">ফলো-আপ (Follow-up)</option>
              <option value="done">টেস্ট সম্পন্ন (Done)</option>
              <option value="cancelled">বাতিল (Cancelled)</option>
            </select>

            {staffOptions.length > 1 && (
              <select
                value={staffFilter}
                onChange={(e) => setStaffFilter(e.target.value)}
                style={ctrlInput}
              >
                <option value="all">সব স্টাফ</option>
                {staffOptions.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            )}

            <div style={{ position: 'relative', minWidth: 210 }}>
              <Search size={14} style={{ position: 'absolute', left: 9, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="নাম, মোবাইল, কোটেশন নং বা টেস্ট..."
                style={{ ...ctrlInput, paddingLeft: 29, width: 220 }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={handleExportCSV}
              disabled={filtered.length === 0}
              style={{
                padding: '7px 12px',
                borderRadius: 9,
                border: '1px solid #0D7C73',
                background: '#f0fdfa',
                color: '#0D7C73',
                fontSize: 12.5,
                fontWeight: 700,
                cursor: filtered.length ? 'pointer' : 'not-allowed',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                fontFamily: 'inherit',
              }}
            >
              <FileSpreadsheet size={14} /> Excel / CSV ডাউনলোড
            </button>
            <button
              type="button"
              onClick={loadHistory}
              disabled={loading}
              style={{
                padding: '7px 12px',
                borderRadius: 9,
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
        </div>

        {/* Ledger Table */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: 30, color: '#64748b' }}>কোটেশন হিস্ট্রি লোড হচ্ছে...</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 34, background: '#f8fafc', borderRadius: 12, border: '1px dashed #cbd5e1', color: '#64748b', fontSize: 13.5 }}>
            কোনো সেভ করা কোটেশন পাওয়া যায়নি। প্রেসক্রিপশন কোটেশন বানিয়ে WhatsApp / কপি / স্লিপ চাপলেই এখানে অটো সেভ হবে!
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5, minWidth: 780 }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#475569' }}>
                  <th style={{ padding: '9px 8px' }}>কোটেশন ও সময়</th>
                  <th style={{ padding: '9px 8px' }}>রোগী ও ডাক্তার</th>
                  <th style={{ padding: '9px 8px' }}>টেস্টসমূহ</th>
                  <th style={{ padding: '9px 8px', textAlign: 'right' }}>বিল (নেট)</th>
                  <th style={{ padding: '9px 8px' }}>তৈরি করেছেন</th>
                  <th style={{ padding: '9px 8px', width: 136 }}>স্ট্যাটাস</th>
                  <th style={{ padding: '9px 8px', width: 124, textAlign: 'center' }}>অ্যাকশন</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((rec) => {
                  const st = rec.status || 'pending';
                  const stMeta = QUOTATION_STATUS_META[st] || QUOTATION_STATUS_META.pending;
                  return (
                    <tr key={rec.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '9px 8px', whiteSpace: 'nowrap' }}>
                        <div style={{ fontWeight: 800, color: '#0F2942', fontSize: 12 }}>#{rec.quoteNo || rec.id}</div>
                        <div style={{ fontSize: 11, color: '#64748b' }}>
                          {rec.dateKey}
                          {rec.createdAt
                            ? ` • ${new Date(rec.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`
                            : ''}
                        </div>
                      </td>
                      <td style={{ padding: '9px 8px' }}>
                        <div style={{ fontWeight: 700, color: '#0F2942' }}>{rec.patientName || 'অজানা রোগী'}</div>
                        {rec.patientPhone && <div style={{ fontSize: 11.5, color: '#0D7C73', fontWeight: 600 }}>{rec.patientPhone}</div>}
                        {rec.doctorName && <div style={{ fontSize: 11, color: '#64748b' }}>ডাঃ {rec.doctorName}</div>}
                      </td>
                      <td style={{ padding: '9px 8px', maxWidth: 230 }}>
                        <div style={{ fontWeight: 700, color: '#334155', marginBottom: 2 }}>{rec.testCount || (rec.items || []).length}টি পরীক্ষা</div>
                        <div style={{ fontSize: 11.5, color: '#64748b', lineHeight: 1.4 }}>
                          {(rec.items || [])
                            .slice(0, 3)
                            .map((i) => i.name)
                            .join(', ')}
                          {(rec.items || []).length > 3 ? ` +${rec.items.length - 3}টি` : ''}
                        </div>
                      </td>
                      <td style={{ padding: '9px 8px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <div style={{ fontWeight: 800, color: '#0D7C73', fontSize: 13.5 }}>{formatTaka(rec.netPayable)}</div>
                        {Number(rec.totalDiscount) > 0 && (
                          <div style={{ fontSize: 11, color: '#64748b' }}>
                            মূল: {formatTaka(rec.subtotal)} (-{formatTaka(rec.totalDiscount)})
                          </div>
                        )}
                      </td>
                      <td style={{ padding: '9px 8px', whiteSpace: 'nowrap' }}>
                        <div style={{ fontWeight: 700, color: '#334155' }}>{rec.createdByName || 'Staff'}</div>
                        <div style={{ fontSize: 10.5, color: '#94a3b8' }}>
                          {(rec.channels || [rec.deliveryChannel]).filter(Boolean).join(', ')}
                        </div>
                      </td>
                      <td style={{ padding: '9px 8px' }}>
                        <select
                          value={st}
                          disabled={busyId === rec.id}
                          onChange={(e) => handleStatusChange(rec, e.target.value)}
                          style={{
                            width: '100%',
                            padding: '5px 7px',
                            borderRadius: 8,
                            border: `1.5px solid ${stMeta.border}`,
                            background: stMeta.bg,
                            color: stMeta.color,
                            fontWeight: 800,
                            fontSize: 12,
                            cursor: 'pointer',
                            fontFamily: 'inherit',
                          }}
                        >
                          <option value="pending">⏳ Pending</option>
                          <option value="followup">📞 Follow-up</option>
                          <option value="done">✅ Test Done</option>
                          <option value="cancelled">❌ Cancelled</option>
                        </select>
                      </td>
                      <td style={{ padding: '9px 8px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                        <button
                          type="button"
                          onClick={() => handleFollowUpWhatsApp(rec)}
                          title="WhatsApp ফলো-আপ পাঠান"
                          style={iconBtn('#16a34a')}
                        >
                          <MessageCircle size={13} />
                        </button>
                        {typeof onLoadQuoteToEditor === 'function' && (
                          <button
                            type="button"
                            onClick={() => onLoadQuoteToEditor(rec)}
                            title="কোটেশন এডিটর/স্লিপে ওপেন করুন"
                            style={iconBtn('#0284c7')}
                          >
                            <RotateCcw size={13} />
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busyId === rec.id}
                          onClick={() => handleDelete(rec)}
                          title="ডিলিট করুন"
                          style={iconBtn('#dc2626')}
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

const kpiCard = (bg, border) => ({
  background: bg,
  border: `1px solid ${border}`,
  borderRadius: 12,
  padding: '12px 14px',
});

const kpiLabel = {
  fontSize: 12,
  fontWeight: 700,
  color: '#475569',
  display: 'flex',
  alignItems: 'center',
  gap: 5,
  marginBottom: 3,
};

const ctrlInput = {
  padding: '7px 10px',
  borderRadius: 9,
  border: '1.5px solid #cbd5e1',
  fontSize: 12.5,
  fontFamily: 'inherit',
  color: '#0f172a',
  background: '#ffffff',
  outline: 'none',
};

const iconBtn = (bg) => ({
  border: 'none',
  background: bg,
  color: '#ffffff',
  borderRadius: 7,
  padding: '5px 7px',
  cursor: 'pointer',
  marginRight: 4,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
});
