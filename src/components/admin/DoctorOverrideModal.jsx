// src/components/admin/DoctorOverrideModal.jsx
// ==================================================
// 🏥 Chamber Override Pro — Time Change, OFF/Multi-Day Leave, Daily Cap, Note, Substitute, One-Time Add & Impacted Patient SMS/WhatsApp
// ==================================================
import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Ban,
  Clock,
  Loader2,
  Calendar,
  Plus,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Users,
  MessageCircle,
  Send,
  ListChecks,
  RefreshCw,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import { useAuth } from '../../context/AuthContext';
import {
  setChamberOff,
  setChamberOffRange,
  clearDoctorOverride,
  setCustomScheduleOverride,
  addOneTimeDoctor,
  getOverridesForDate,
  getUpcomingOverrides,
  getImpactedAppointmentsForOverride,
} from '../../services/doctorOverrideService';
import { formatDateDDMMYYYY, getBDTodayString } from '../../utils/bdDate';
import { formatSlotLabelBn } from '../../utils/timeSlots';
import { getAuthHeaders } from '../../utils/authHeader';

const TIME_OPTIONS = [
  '8:00 AM', '8:30 AM', '9:00 AM', '9:30 AM',
  '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
  '12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM',
  '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM',
  '4:00 PM', '4:30 PM', '5:00 PM', '5:30 PM',
  '6:00 PM', '6:30 PM', '7:00 PM', '7:30 PM',
  '8:00 PM', '8:30 PM', '9:00 PM', '9:30 PM',
  '10:00 PM', '10:30 PM', '11:00 PM',
];

const QUICK_NOTES = [
  'আজ ৩০ মিনিট দেরিতে বসবেন',
  'আজ শুধু পুরাতন রিপোর্ট দেখবেন',
  'অপারেশন থাকায় সময় কিছুটা পরিবর্তন হতে পারে',
];

const QUICK_OFF_REASONS = [
  'ব্যক্তিগত কারণে চেম্বার বন্ধ',
  'ডাক্তার ছুটিতে আছেন',
  'কনফারেন্স / সেমিনারে থাকায় বন্ধ',
];

function normalizeWhatsAppBD(phone = '') {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('01')) return `88${digits}`;
  if (digits.length === 13 && digits.startsWith('8801')) return digits;
  return '';
}

export default function DoctorOverrideModal({ departments = [], onClose }) {
  const { currentHospital } = useHospital();
  const { user } = useAuth();
  const hospitalId = currentHospital?.id || 'alafiyah_main';

  const allowedRoles = ['super-admin', 'super_admin', 'admin', 'sub-admin', 'editor', 'moderator', 'receptionist'];
  const hasAccess = user && allowedRoles.includes(user.role);

  const todayStr = getBDTodayString();
  const [date, setDate] = useState(todayStr);
  const [tab, setTab] = useState('custom'); // 'custom' | 'off' | 'add' | 'upcoming'
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Date override state
  const [offIds, setOffIds] = useState(new Set());
  const [offMap, setOffMap] = useState({});
  const [customMap, setCustomMap] = useState({});
  const [addEntries, setAddEntries] = useState([]);
  const [upcomingList, setUpcomingList] = useState([]);
  const [upcomingLoading, setUpcomingLoading] = useState(false);

  // Search filter
  const [search, setSearch] = useState('');

  // Tab 1: Custom Schedule (Time Change / Cap / Note)
  const [customDocId, setCustomDocId] = useState('');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [customCap, setCustomCap] = useState('');
  const [customNote, setCustomNote] = useState('');

  // Tab 2: Multi-Day OFF + Substitute Doctor
  const [rangeDocId, setRangeDocId] = useState('');
  const [rangeEndDate, setRangeEndDate] = useState(todayStr);
  const [offSubstituteId, setOffSubstituteId] = useState('');
  const [offNote, setOffNote] = useState('');

  // Tab 3: One-Time Add (with optional custom time/cap/note)
  const [selectedAddDoctorId, setSelectedAddDoctorId] = useState('');
  const [addStart, setAddStart] = useState('');
  const [addEnd, setAddEnd] = useState('');
  const [addCap, setAddCap] = useState('');
  const [addNote, setAddNote] = useState('');

  // Impacted Patients Alert Panel (1-Click SMS & WhatsApp)
  const [impactedPanel, setImpactedPanel] = useState(null);
  // { doctorName, date, mode: 'off' | 'time', patients: [], smsText: '' }
  const [sendingSms, setSendingSms] = useState(false);
  const [smsStatus, setSmsStatus] = useState('');

  // Flatten all doctors with department metadata
  const allDoctors = useMemo(() => {
    const arr = [];
    departments.forEach((d) => {
      (d.doctors || []).forEach((doc) => {
        arr.push({ ...doc, deptName: d.name, deptId: d.id });
      });
    });
    return arr.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  }, [departments]);

  const doctorById = useMemo(() => {
    const map = new Map();
    allDoctors.forEach((d) => map.set(d.id, d));
    return map;
  }, [allDoctors]);

  const filteredDoctors = useMemo(() => {
    if (!search.trim()) return allDoctors;
    const term = search.toLowerCase().trim();
    return allDoctors.filter(
      (d) =>
        (d.name || '').toLowerCase().includes(term) ||
        (d.deptName || '').toLowerCase().includes(term)
    );
  }, [allDoctors, search]);

  // Same-department doctors first when choosing a substitute doctor
  const substituteCandidates = useMemo(() => {
    const targetDoc = doctorById.get(rangeDocId);
    return allDoctors
      .filter((d) => d.id !== rangeDocId)
      .sort((a, b) => {
        const aSame = targetDoc && a.deptId === targetDoc.deptId ? 0 : 1;
        const bSame = targetDoc && b.deptId === targetDoc.deptId ? 0 : 1;
        if (aSame !== bSame) return aSame - bSame;
        return (a.name || '').localeCompare(b.name || '');
      });
  }, [allDoctors, doctorById, rangeDocId]);

  const showSuccess = (msg) => {
    setSuccess(msg);
    setTimeout(() => setSuccess((prev) => (prev === msg ? '' : prev)), 3200);
  };

  // Load overrides for selected date
  const load = async () => {
    if (!hasAccess) return;
    setLoading(true);
    setError('');
    try {
      const parsed = await getOverridesForDate(hospitalId, date);
      setOffIds(parsed.offIds);
      setOffMap(parsed.offMap);
      setCustomMap(parsed.customMap);
      setAddEntries(parsed.addEntries);
    } catch (err) {
      setError('ডেটা লোড করতে সমস্যা: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadUpcoming = async () => {
    if (!hasAccess) return;
    setUpcomingLoading(true);
    try {
      const list = await getUpcomingOverrides(hospitalId, todayStr);
      setUpcomingList(list);
    } catch (err) {
      setError('আসন্ন তালিকা লোড ব্যর্থ: ' + err.message);
    } finally {
      setUpcomingLoading(false);
    }
  };

  useEffect(() => {
    load();
    if (rangeEndDate < date) setRangeEndDate(date);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hospitalId, date, hasAccess]);

  useEffect(() => {
    if (tab === 'upcoming') loadUpcoming();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, hospitalId]);

  // Pre-fill custom editor when user selects a doctor that already has a custom override
  useEffect(() => {
    if (!customDocId) return;
    const existing = customMap[customDocId];
    if (existing) {
      const firstSlot = Array.isArray(existing.timeSlots) ? existing.timeSlots[0] : null;
      setCustomStart(firstSlot?.start || '');
      setCustomEnd(firstSlot?.end || '');
      setCustomCap(existing.maxPatients ? String(existing.maxPatients) : '');
      setCustomNote(existing.note || '');
    } else {
      setCustomStart('');
      setCustomEnd('');
      setCustomCap('');
      setCustomNote('');
    }
  }, [customDocId, customMap]);

  // Check if booked patients are impacted and open alert panel if >= 1
  const inspectImpactedPatients = async ({
    doctorId,
    doctorName,
    targetDate,
    mode,
    timeLabel = '',
    substituteName = '',
    customNotice = '',
    showEvenIfZero = false,
  }) => {
    try {
      const impacted = await getImpactedAppointmentsForOverride(hospitalId, doctorId, targetDate);
      if (impacted.length === 0 && !showEvenIfZero) return;

      const ddmm = formatDateDDMMYYYY(targetDate);
      let defaultMsg = '';
      if (mode === 'off') {
        defaultMsg = `আসসালামু আলাইকুম {{name}}, দুঃখিত! অনিবার্য কারণে ${ddmm} তারিখে ${doctorName}-এর চেম্বার বন্ধ থাকবে।${
          substituteName ? ` বিকল্প হিসেবে ${substituteName} বসবেন।` : ''
        } পরবর্তী সিরিয়ালের জন্য কল করুন: 01886-776512। - আল-আফিয়াহ হসপিটাল`;
      } else {
        defaultMsg = `আসসালামু আলাইকুম {{name}}, ${ddmm} তারিখে ${doctorName}-এর চেম্বারের সময় পরিবর্তিত হয়ে ${
          timeLabel || 'নতুন সময়ে'
        } নির্ধারণ করা হয়েছে।${
          customNotice ? ` (${customNotice})` : ''
        } তথ্যের জন্য: 01886-776512। - আল-আফিয়াহ হসপিটাল`;
      }

      setSmsStatus('');
      setImpactedPanel({
        doctorId,
        doctorName,
        date: targetDate,
        mode,
        patients: impacted,
        smsText: defaultMsg,
      });
    } catch {
      // non-blocking
    }
  };

  // 1-Click Bulk SMS to all impacted patients via existing /api/send-promo (send_sms_batch)
  const handleSendImpactedSms = async () => {
    if (!impactedPanel || impactedPanel.patients.length === 0 || !impactedPanel.smsText.trim()) return;
    setSendingSms(true);
    setSmsStatus('');
    try {
      const headers = await getAuthHeaders({ 'Content-Type': 'application/json' });
      const recipients = impactedPanel.patients.slice(0, 30).map((p) => ({
        id: p.id,
        name: p.name || p.nameEn || 'সম্মানিত রোগী',
        mobile: p.mobile || '',
      }));
      const resp = await fetch('/api/send-promo', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          action: 'send_sms_batch',
          hospitalId,
          module: 'general',
          recipients,
          messageTemplate: impactedPanel.smsText.trim(),
        }),
      });
      const json = await resp.json().catch(() => ({}));
      if (!resp.ok || !json?.success) {
        setSmsStatus(`❌ ${json?.error || 'SMS পাঠানো যায়নি।'}`);
        return;
      }
      setSmsStatus(`✅ সফলভাবে ${json.sentCount || 0} জন রোগীকে সতর্কতা SMS পাঠানো হয়েছে!${json.failedCount ? ` (${json.failedCount} ব্যর্থ)` : ''}`);
    } catch (err) {
      setSmsStatus(`❌ ${err?.message || 'নেটওয়ার্ক সমস্যা হয়েছে।'}`);
    } finally {
      setSendingSms(false);
    }
  };

  // Save Custom Schedule Override (Time Change / Cap / Note)
  const handleSaveCustomOverride = async (e) => {
    e.preventDefault();
    if (!customDocId) {
      setError('আগে একজন ডাক্তার নির্বাচন করুন।');
      return;
    }
    if ((customStart && !customEnd) || (!customStart && customEnd)) {
      setError('সময় পরিবর্তন করতে হলে শুরুর সময় এবং শেষের সময় দুটোই দিন।');
      return;
    }
    if (!customStart && !customCap && !customNote.trim()) {
      setError('কমপক্ষে সময় পরিবর্তন, সিরিয়াল লিমিট অথবা নোটিশ—যেকোনো একটি দিন।');
      return;
    }

    const doc = doctorById.get(customDocId);
    setSavingId('custom_save');
    setError('');
    try {
      const timeSlots = customStart && customEnd ? [{ start: customStart, end: customEnd }] : [];
      await setCustomScheduleOverride(
        hospitalId,
        customDocId,
        date,
        {
          doctorName: doc?.name || '',
          timeSlots,
          maxPatients: customCap ? Number(customCap) : null,
          note: customNote,
        },
        user
      );
      showSuccess(`✅ ${formatDateDDMMYYYY(date)} তারিখে ${doc?.name || 'ডাক্তারের'} কাস্টম শিডিউল সেভ হয়েছে!`);
      await load();
      if (timeSlots.length > 0 || customNote.trim()) {
        await inspectImpactedPatients({
          doctorId: customDocId,
          doctorName: doc?.name || '',
          targetDate: date,
          mode: 'time',
          timeLabel: timeSlots[0] ? formatSlotLabelBn(timeSlots[0]) : '',
          customNotice: customNote.trim(),
        });
      }
    } catch (err) {
      setError('সেভ ব্যর্থ: ' + err.message);
    } finally {
      setSavingId(null);
    }
  };

  // Quick Single-Day Toggle OFF
  const toggleOff = async (doctorId) => {
    setError('');
    setSuccess('');
    setSavingId(doctorId);
    const doc = doctorById.get(doctorId);
    try {
      if (offIds.has(doctorId)) {
        await clearDoctorOverride(hospitalId, doctorId, date);
        showSuccess('✅ চেম্বার পুনরায় চালু করা হয়েছে');
      } else {
        await setChamberOff(hospitalId, doctorId, date, user, { doctorName: doc?.name || '' });
        showSuccess('✅ চেম্বার বন্ধ করা হয়েছে');
        await inspectImpactedPatients({
          doctorId,
          doctorName: doc?.name || '',
          targetDate: date,
          mode: 'off',
        });
      }
      await load();
    } catch (err) {
      setError('সংরক্ষণ ব্যর্থ: ' + err.message);
    } finally {
      setSavingId(null);
    }
  };

  // Save Multi-Day Leave / OFF with Substitute Doctor & Reason
  const handleSaveRangeOff = async (e) => {
    e.preventDefault();
    if (!rangeDocId) {
      setError('ডাক্তার নির্বাচন করুন।');
      return;
    }
    const doc = doctorById.get(rangeDocId);
    const subDoc = offSubstituteId ? doctorById.get(offSubstituteId) : null;
    setSavingId('range_off');
    setError('');
    try {
      const end = rangeEndDate >= date ? rangeEndDate : date;
      const savedDates = await setChamberOffRange(hospitalId, rangeDocId, date, end, user, {
        doctorName: doc?.name || '',
        note: offNote,
        substituteDoctorId: subDoc?.id || '',
        substituteDoctorName: subDoc?.name || '',
      });
      showSuccess(
        savedDates.length > 1
          ? `✅ ${doc?.name}-এর ${savedDates.length} দিনের ছুটি (${formatDateDDMMYYYY(date)} → ${formatDateDDMMYYYY(end)}) সেভ হয়েছে!`
          : `✅ ${formatDateDDMMYYYY(date)} তারিখে ${doc?.name}-এর চেম্বার বন্ধ সেভ হয়েছে!`
      );
      await load();
      await inspectImpactedPatients({
        doctorId: rangeDocId,
        doctorName: doc?.name || '',
        targetDate: date,
        mode: 'off',
        substituteName: subDoc?.name || '',
      });
      setOffNote('');
      setOffSubstituteId('');
    } catch (err) {
      setError('ছুটি সেভ ব্যর্থ: ' + err.message);
    } finally {
      setSavingId(null);
    }
  };

  // One-Time Add Doctor (with optional Custom Time, Cap & Note)
  const handleAddOneTime = async () => {
    if (!selectedAddDoctorId) return;
    if ((addStart && !addEnd) || (!addStart && addEnd)) {
      setError('কাস্টম সময় দিতে হলে শুরুর সময় ও শেষের সময় দুটোই দিন।');
      return;
    }
    const doc = doctorById.get(selectedAddDoctorId);
    if (!doc) return;

    setError('');
    setSavingId('add');
    try {
      const customSlots = addStart && addEnd ? [{ start: addStart, end: addEnd }] : null;
      await addOneTimeDoctor(
        hospitalId,
        doc.id,
        date,
        {
          id: doc.id,
          name: doc.name,
          nameEn: doc.nameEn || '',
          quals: doc.quals || '',
          specialty: doc.specialty || '',
          workplace: doc.workplace || '',
          deptName: doc.deptName || '',
          deptId: doc.deptId || '',
          timeSlots: customSlots || doc.timeSlots || [],
          imageUrl: doc.imageUrl || '',
        },
        user,
        {
          timeSlots: customSlots,
          maxPatients: addCap ? Number(addCap) : null,
          note: addNote,
        }
      );
      setSelectedAddDoctorId('');
      setAddStart('');
      setAddEnd('');
      setAddCap('');
      setAddNote('');
      showSuccess('✅ ওয়ান-টাইম ডাক্তার যোগ করা হয়েছে!');
      await load();
    } catch (err) {
      setError('যোগ করতে ব্যর্থ: ' + err.message);
    } finally {
      setSavingId(null);
    }
  };

  const handleRemoveOverride = async (doctorId, targetDate) => {
    setSavingId(`del_${doctorId}_${targetDate}`);
    setError('');
    try {
      await clearDoctorOverride(hospitalId, doctorId, targetDate);
      showSuccess('✅ ওভাররাইড বাতিল করা হয়েছে');
      await load();
      if (tab === 'upcoming') await loadUpcoming();
    } catch (err) {
      setError('বাতিল করতে ব্যর্থ: ' + err.message);
    } finally {
      setSavingId(null);
    }
  };

  if (!hasAccess) {
    return (
      <div style={backdropStyle} onClick={onClose}>
        <div style={{ ...modalStyle, maxWidth: 420, padding: 24, textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
          <AlertCircle size={40} color="#dc2626" style={{ marginBottom: 10 }} />
          <h3 style={{ margin: '0 0 8px', color: '#dc2626' }}>অনুমতি নেই</h3>
          <p style={{ fontSize: 13.5, color: '#64748b', marginBottom: 16 }}>
            শুধুমাত্র অনুমোদিত হসপিটাল স্টাফ চেম্বার ওভাররাইড ম্যানেজ করতে পারবেন।
          </p>
          <button onClick={onClose} style={primaryBtn('#1e3a6d')}>বন্ধ করুন</button>
        </div>
      </div>
    );
  }

  const customEntries = Object.values(customMap);

  return (
    <div style={backdropStyle} onClick={onClose}>
      <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div
          style={{
            padding: '15px 20px',
            background: 'linear-gradient(135deg, #0F2942 0%, #0D7C73 100%)',
            color: '#fff',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Clock size={19} /> চেম্বার ওভাররাইড প্রো (সময়, ছুটি, লিমিট ও অ্যালার্ট)
            </h3>
            <div style={{ fontSize: 12, color: '#ccfbf1', marginTop: 2 }}>
              স্থায়ী রুটিন না বদলেই নির্দিষ্ট দিনের সময় পরিবর্তন, ছুটি, সিরিয়াল লিমিট ও রোগীদের SMS সতর্কতা পাঠান
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.16)',
              border: 'none',
              borderRadius: 999,
              width: 34,
              height: 34,
              color: '#fff',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Date Picker Strip + Tabs */}
        <div style={{ padding: '12px 20px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <Calendar size={16} color="#0D7C73" />
              <strong style={{ fontSize: 13, color: '#0F2942' }}>তারিখ:</strong>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                style={{ ...inputStyle, width: 155, padding: '5px 8px', fontWeight: 700 }}
              />
              <span style={{ fontSize: 12, fontWeight: 700, color: '#0D7C73', background: '#f0fdfa', border: '1px solid #99f6e4', padding: '3px 9px', borderRadius: 999 }}>
                {formatDateDDMMYYYY(date)}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 6, fontSize: 11.5, fontWeight: 700 }}>
              <span style={pillBadge('#fef3c7', '#92400e')}>সময়/লিমিট: {customEntries.length}</span>
              <span style={pillBadge('#fee2e2', '#991b1b')}>বন্ধ: {offIds.size}</span>
              <span style={pillBadge('#dbeafe', '#1e40af')}>অ্যাড: {addEntries.length}</span>
            </div>
          </div>

          {/* 4 Navigation Tabs */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {[
              { id: 'custom', label: `⏰ সময় / লিমিট / নোটিশ (${customEntries.length})` },
              { id: 'off', label: `🚫 চেম্বার বন্ধ / ছুটি (${offIds.size})` },
              { id: 'add', label: `➕ ওয়ান-টাইম অ্যাড (${addEntries.length})` },
              { id: 'upcoming', label: '📋 আসন্ন সব ওভাররাইড' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id);
                  setError('');
                }}
                style={{
                  padding: '7px 12px',
                  borderRadius: 9,
                  border: `1.5px solid ${tab === t.id ? '#0D7C73' : '#cbd5e1'}`,
                  background: tab === t.id ? '#0D7C73' : '#fff',
                  color: tab === t.id ? '#fff' : '#334155',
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
        </div>

        {/* Scrollable Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {error && (
            <div style={bannerStyle('#fef2f2', '#fecaca', '#991b1b')}>
              <AlertCircle size={16} /> <span>{error}</span>
            </div>
          )}
          {success && (
            <div style={bannerStyle('#ecfdf5', '#a7f3d0', '#065f46')}>
              <CheckCircle2 size={16} /> <span>{success}</span>
            </div>
          )}

          {/* ⚠️ IMPACTED BOOKED PATIENTS ALERT PANEL (1-Click SMS & WhatsApp) */}
          {impactedPanel && (
            <div style={{ background: '#fffbeb', border: '2px solid #f59e0b', borderRadius: 12, padding: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 8 }}>
                <div style={{ fontSize: 13.5, fontWeight: 800, color: '#92400e', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Users size={16} />
                  {impactedPanel.patients.length > 0
                    ? `⚠️ ${formatDateDDMMYYYY(impactedPanel.date)} তারিখে ${impactedPanel.doctorName}-এর ${impactedPanel.patients.length} জন রোগী আগে থেকেই সিরিয়াল নিয়েছেন!`
                    : `✅ ${formatDateDDMMYYYY(impactedPanel.date)} তারিখে ${impactedPanel.doctorName}-এর এখনো কোনো সক্রিয় সিরিয়াল নেই।`}
                </div>
                <button
                  type="button"
                  onClick={() => setImpactedPanel(null)}
                  style={{ border: 'none', background: 'transparent', color: '#92400e', cursor: 'pointer' }}
                >
                  <X size={16} />
                </button>
              </div>

              {impactedPanel.patients.length > 0 && (
                <>
                  <textarea
                    rows={3}
                    value={impactedPanel.smsText}
                    onChange={(e) => setImpactedPanel((p) => ({ ...p, smsText: e.target.value }))}
                    style={{ ...inputStyle, fontSize: 12.5, marginBottom: 8, lineHeight: 1.5 }}
                  />
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
                    <button
                      type="button"
                      disabled={sendingSms}
                      onClick={handleSendImpactedSms}
                      style={primaryBtn('#d97706')}
                    >
                      {sendingSms ? <Loader2 size={14} className="spin" /> : <Send size={14} />}
                      {sendingSms ? 'SMS পাঠানো হচ্ছে...' : `📩 সবাইকে ১-ক্লিক SMS পাঠান (${impactedPanel.patients.length} জন)`}
                    </button>
                    {smsStatus && <span style={{ fontSize: 12, fontWeight: 700, color: '#065f46' }}>{smsStatus}</span>}
                  </div>

                  <div style={{ maxHeight: 150, overflowY: 'auto', border: '1px solid #fde68a', borderRadius: 8, background: '#fff' }}>
                    {impactedPanel.patients.map((p) => {
                      const waNum = normalizeWhatsAppBD(p.mobile);
                      const waBody = impactedPanel.smsText.replace(/\{\{\s*name\s*\}\}/gi, p.name || p.nameEn || 'সম্মানিত রোগী');
                      return (
                        <div
                          key={p.id}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '6px 10px',
                            borderBottom: '1px solid #fef3c7',
                            fontSize: 12,
                            gap: 8,
                          }}
                        >
                          <div>
                            <strong>#{p.serialNo || '—'} {p.name || p.nameEn}</strong>{' '}
                            <span style={{ color: '#64748b' }}>({p.mobile})</span>
                          </div>
                          {waNum && (
                            <a
                              href={`https://wa.me/${waNum}?text=${encodeURIComponent(waBody)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{
                                padding: '3px 9px',
                                borderRadius: 999,
                                background: '#16a34a',
                                color: '#fff',
                                fontSize: 11,
                                fontWeight: 700,
                                textDecoration: 'none',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                              }}
                            >
                              <MessageCircle size={12} /> WhatsApp
                            </a>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          {/* ================= TAB 1: CUSTOM TIME / DAILY CAP / NOTICE ================= */}
          {tab === 'custom' && (
            <>
              <form onSubmit={handleSaveCustomOverride} style={sectionCard}>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#0F2942', marginBottom: 10 }}>
                  ⏰ {formatDateDDMMYYYY(date)} তারিখের জন্য ডাক্তারের সময়, সিরিয়াল লিমিট বা নোটিশ সেট করুন
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 10 }}>
                  <div>
                    <label style={labelStyle}>ডাক্তার নির্বাচন করুন *</label>
                    <select
                      value={customDocId}
                      onChange={(e) => setCustomDocId(e.target.value)}
                      style={inputStyle}
                      required
                    >
                      <option value="">-- ডাক্তার বাছাই করুন --</option>
                      {allDoctors.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} ({d.deptName})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
                    <div>
                      <label style={labelStyle}>নতুন শুরুর সময় (ঐচ্ছিক)</label>
                      <select value={customStart} onChange={(e) => setCustomStart(e.target.value)} style={inputStyle}>
                        <option value="">রুটিন অনুযায়ী থাকবে</option>
                        {TIME_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                    <div>
                      <label style={labelStyle}>নতুন শেষের সময় (ঐচ্ছিক)</label>
                      <select value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} style={inputStyle}>
                        <option value="">রুটিন অনুযায়ী থাকবে</option>
                        {TIME_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                    <div>
                      <label style={labelStyle}>সর্বোচ্চ সিরিয়াল লিমিট (ঐচ্ছিক)</label>
                      <input
                        type="number"
                        min={1}
                        max={200}
                        value={customCap}
                        onChange={(e) => setCustomCap(e.target.value)}
                        placeholder="যেমন: 15 (ফাঁকা = আনলিমিটেড)"
                        style={inputStyle}
                      />
                    </div>
                  </div>

                  {customStart && customEnd && (
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: '#0D7C73', background: '#f0fdfa', padding: '6px 10px', borderRadius: 8, border: '1px solid #99f6e4' }}>
                      ⏱ বাংলা প্রিভিউ: {formatSlotLabelBn({ start: customStart, end: customEnd })}
                    </div>
                  )}

                  <div>
                    <label style={labelStyle}>বিশেষ নোটিশ / দেরি হওয়ার বার্তা (ঐচ্ছিক)</label>
                    <input
                      type="text"
                      value={customNote}
                      onChange={(e) => setCustomNote(e.target.value)}
                      placeholder="যেমন: আজ ৩০ মিনিট দেরিতে সন্ধ্যা ৬:৩০-এ বসবেন"
                      style={inputStyle}
                    />
                    <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 6 }}>
                      {QUICK_NOTES.map((qn) => (
                        <button
                          key={qn}
                          type="button"
                          onClick={() => setCustomNote(qn)}
                          style={chipBtnStyle}
                        >
                          + {qn}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button type="submit" disabled={savingId === 'custom_save'} style={primaryBtn('#0D7C73')}>
                      {savingId === 'custom_save' ? <Loader2 size={14} className="spin" /> : <Clock size={14} />}
                      {savingId === 'custom_save' ? 'সেভ হচ্ছে...' : 'সময় / লিমিট / নোটিশ সেভ করুন'}
                    </button>
                  </div>
                </div>
              </form>

              {/* Active custom overrides for selected date */}
              <div style={sectionCard}>
                <div style={{ fontSize: 13.5, fontWeight: 800, color: '#0F2942', marginBottom: 8 }}>
                  📌 {formatDateDDMMYYYY(date)} তারিখে সক্রিয় সময় / লিমিট পরিবর্তন ({customEntries.length})
                </div>
                {loading ? (
                  <div style={{ fontSize: 13, color: '#64748b' }}>লোড হচ্ছে...</div>
                ) : customEntries.length === 0 ? (
                  <div style={{ fontSize: 12.5, color: '#64748b' }}>এই তারিখে কোনো সময় বা লিমিট পরিবর্তন সেট করা নেই।</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {customEntries.map((ov) => {
                      const doc = doctorById.get(ov.doctorId);
                      const slot = Array.isArray(ov.timeSlots) ? ov.timeSlots[0] : null;
                      return (
                        <div key={ov.doctorId} style={rowCardStyle}>
                          <div>
                            <div style={{ fontWeight: 800, fontSize: 13.5, color: '#0F2942' }}>
                              {doc?.name || ov.doctorName || ov.doctorId}
                            </div>
                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                              {slot && <span style={pillBadge('#fef3c7', '#92400e')}>⏰ {formatSlotLabelBn(slot)}</span>}
                              {ov.maxPatients && <span style={pillBadge('#e0f2fe', '#0369a1')}>🔢 সর্বোচ্চ {ov.maxPatients} জন</span>}
                              {ov.note && <span style={pillBadge('#f1f5f9', '#334155')}>📢 {ov.note}</span>}
                            </div>
                          </div>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button
                              type="button"
                              onClick={() =>
                                inspectImpactedPatients({
                                  doctorId: ov.doctorId,
                                  doctorName: doc?.name || ov.doctorName || '',
                                  targetDate: date,
                                  mode: 'time',
                                  timeLabel: slot ? formatSlotLabelBn(slot) : '',
                                  customNotice: ov.note || '',
                                  showEvenIfZero: true,
                                })
                              }
                              style={miniBtn('#fef3c7', '#92400e')}
                            >
                              <Users size={13} /> রোগী/SMS
                            </button>
                            <button
                              type="button"
                              onClick={() => setCustomDocId(ov.doctorId)}
                              style={miniBtn('#e0f2fe', '#0369a1')}
                            >
                              এডিট
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveOverride(ov.doctorId, date)}
                              style={miniBtn('#fee2e2', '#b91c1c')}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}

          {/* ================= TAB 2: CHAMBER OFF / MULTI-DAY LEAVE + SUBSTITUTE ================= */}
          {tab === 'off' && (
            <>
              <form onSubmit={handleSaveRangeOff} style={sectionCard}>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#991b1b', marginBottom: 10 }}>
                  📅 এক দিন বা একাধিক দিনের ছুটি + বদলি ডাক্তার সেট করুন
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: 10, marginBottom: 10 }}>
                  <div>
                    <label style={labelStyle}>যে ডাক্তার বন্ধ থাকবেন *</label>
                    <select value={rangeDocId} onChange={(e) => setRangeDocId(e.target.value)} style={inputStyle} required>
                      <option value="">-- ডাক্তার বাছাই করুন --</option>
                      {allDoctors.map((d) => (
                        <option key={d.id} value={d.id}>{d.name} ({d.deptName})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>শেষের তারিখ (মাল্টি-ডে ছুটি হলে)</label>
                    <input
                      type="date"
                      min={date}
                      value={rangeEndDate}
                      onChange={(e) => setRangeEndDate(e.target.value)}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>🔄 বদলি ডাক্তার সাজেশন (ঐচ্ছিক)</label>
                    <select value={offSubstituteId} onChange={(e) => setOffSubstituteId(e.target.value)} style={inputStyle}>
                      <option value="">কোনো বদলি ডাক্তার নেই</option>
                      {substituteCandidates.map((d) => (
                        <option key={d.id} value={d.id}>{d.name} ({d.deptName})</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div style={{ marginBottom: 10 }}>
                  <label style={labelStyle}>বন্ধের কারণ / নোটিশ (ঐচ্ছিক)</label>
                  <input
                    type="text"
                    value={offNote}
                    onChange={(e) => setOffNote(e.target.value)}
                    placeholder="যেমন: ডাক্তার ছুটিতে আছেন"
                    style={inputStyle}
                  />
                  <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 6 }}>
                    {QUICK_OFF_REASONS.map((r) => (
                      <button key={r} type="button" onClick={() => setOffNote(r)} style={chipBtnStyle}>
                        + {r}
                      </button>
                    ))}
                  </div>
                </div>

                <button type="submit" disabled={savingId === 'range_off'} style={primaryBtn('#dc2626')}>
                  {savingId === 'range_off' ? <Loader2 size={14} className="spin" /> : <Ban size={14} />}
                  {rangeEndDate > date
                    ? `${formatDateDDMMYYYY(date)} → ${formatDateDDMMYYYY(rangeEndDate)} ছুটি সেভ করুন`
                    : `${formatDateDDMMYYYY(date)} তারিখের চেম্বার বন্ধ করুন`}
                </button>
              </form>

              {/* Quick 1-Click OFF Toggle List */}
              <div style={sectionCard}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 800, color: '#0F2942' }}>
                    ⚡ দ্রুত ১-ক্লিক চেম্বার বন্ধ / চালু ({formatDateDDMMYYYY(date)})
                  </div>
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="ডাক্তার বা বিভাগ খুঁজুন..."
                    style={{ ...inputStyle, width: 220, padding: '6px 10px', fontSize: 12.5 }}
                  />
                </div>

                <div style={{ maxHeight: 280, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {filteredDoctors.map((doc) => {
                    const isOff = offIds.has(doc.id);
                    const ov = offMap[doc.id];
                    return (
                      <div
                        key={doc.id}
                        style={{
                          ...rowCardStyle,
                          background: isOff ? '#fef2f2' : '#fff',
                          borderColor: isOff ? '#fecaca' : '#e2e8f0',
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 13, color: '#0F2942' }}>{doc.name}</div>
                          <div style={{ fontSize: 11.5, color: '#64748b' }}>
                            {doc.deptName}
                            {ov?.substituteDoctorName ? ` • 🔄 বদলি: ${ov.substituteDoctorName}` : ''}
                            {ov?.note ? ` • ${ov.note}` : ''}
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: 6 }}>
                          {isOff && (
                            <button
                              type="button"
                              onClick={() =>
                                inspectImpactedPatients({
                                  doctorId: doc.id,
                                  doctorName: doc.name,
                                  targetDate: date,
                                  mode: 'off',
                                  substituteName: ov?.substituteDoctorName || '',
                                  showEvenIfZero: true,
                                })
                              }
                              style={miniBtn('#fef3c7', '#92400e')}
                            >
                              <Users size={13} /> রোগী/SMS
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={savingId === doc.id}
                            onClick={() => toggleOff(doc.id)}
                            style={{
                              padding: '5px 12px',
                              borderRadius: 7,
                              border: 'none',
                              background: isOff ? '#16a34a' : '#dc2626',
                              color: '#fff',
                              fontSize: 12,
                              fontWeight: 700,
                              cursor: 'pointer',
                              fontFamily: 'inherit',
                            }}
                          >
                            {savingId === doc.id ? '...' : isOff ? '✓ চালু করুন' : '🚫 বন্ধ করুন'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* ================= TAB 3: ONE-TIME ADD (WITH CUSTOM TIME & CAP) ================= */}
          {tab === 'add' && (
            <>
              <div style={sectionCard}>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#0F2942', marginBottom: 10 }}>
                  ➕ {formatDateDDMMYYYY(date)} তারিখে অতিরিক্ত / ওয়ান-টাইম ডাক্তার যোগ করুন
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10, marginBottom: 10 }}>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={labelStyle}>ডাক্তার নির্বাচন করুন *</label>
                    <select
                      value={selectedAddDoctorId}
                      onChange={(e) => setSelectedAddDoctorId(e.target.value)}
                      style={inputStyle}
                    >
                      <option value="">-- ডাক্তার বাছাই করুন --</option>
                      {allDoctors.map((d) => (
                        <option key={d.id} value={d.id}>{d.name} ({d.deptName})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>কাস্টম শুরুর সময় (ঐচ্ছিক)</label>
                    <select value={addStart} onChange={(e) => setAddStart(e.target.value)} style={inputStyle}>
                      <option value="">ডাক্তারের সাধারণ সময়</option>
                      {TIME_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>কাস্টম শেষের সময় (ঐচ্ছিক)</label>
                    <select value={addEnd} onChange={(e) => setAddEnd(e.target.value)} style={inputStyle}>
                      <option value="">ডাক্তারের সাধারণ সময়</option>
                      {TIME_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>সর্বোচ্চ সিরিয়াল (ঐচ্ছিক)</label>
                    <input
                      type="number"
                      min={1}
                      max={200}
                      value={addCap}
                      onChange={(e) => setAddCap(e.target.value)}
                      placeholder="যেমন: 20"
                      style={inputStyle}
                    />
                  </div>
                </div>
                <div style={{ marginBottom: 10 }}>
                  <label style={labelStyle}>নোট (ঐচ্ছিক)</label>
                  <input
                    type="text"
                    value={addNote}
                    onChange={(e) => setAddNote(e.target.value)}
                    placeholder="যেমন: বিশেষ চেম্বার"
                    style={inputStyle}
                  />
                </div>
                <button
                  type="button"
                  disabled={!selectedAddDoctorId || savingId === 'add'}
                  onClick={handleAddOneTime}
                  style={primaryBtn('#1c5fa8')}
                >
                  <Plus size={15} /> {savingId === 'add' ? 'যোগ হচ্ছে...' : 'ওয়ান-টাইম ডাক্তার যোগ করুন'}
                </button>
              </div>

              <div style={sectionCard}>
                <div style={{ fontSize: 13.5, fontWeight: 800, color: '#0F2942', marginBottom: 8 }}>
                  ⚡ {formatDateDDMMYYYY(date)} তারিখে যুক্ত ওয়ান-টাইম ডাক্তার ({addEntries.length})
                </div>
                {addEntries.length === 0 ? (
                  <div style={{ fontSize: 12.5, color: '#64748b' }}>এই তারিখে কোনো ওয়ান-টাইম ডাক্তার নেই।</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {addEntries.map((entry) => {
                      const slot = Array.isArray(entry.timeSlots) && entry.timeSlots[0]
                        ? entry.timeSlots[0]
                        : entry.doctorSnapshot?.timeSlots?.[0];
                      return (
                        <div key={entry.doctorId} style={rowCardStyle}>
                          <div>
                            <div style={{ fontWeight: 800, fontSize: 13.5, color: '#0F2942' }}>
                              {entry.doctorSnapshot?.name || entry.doctorName}
                            </div>
                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                              {slot && <span style={pillBadge('#dbeafe', '#1e40af')}>⏱ {formatSlotLabelBn(slot)}</span>}
                              {entry.maxPatients && <span style={pillBadge('#e0f2fe', '#0369a1')}>🔢 সর্বোচ্চ {entry.maxPatients} জন</span>}
                              {entry.note && <span style={pillBadge('#f1f5f9', '#334155')}>📢 {entry.note}</span>}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveOverride(entry.doctorId, date)}
                            style={miniBtn('#fee2e2', '#b91c1c')}
                          >
                            <Trash2 size={13} /> সরান
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}

          {/* ================= TAB 4: UPCOMING OVERRIDES OVERVIEW ================= */}
          {tab === 'upcoming' && (
            <div style={sectionCard}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#0F2942', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <ListChecks size={16} /> আজ থেকে আসন্ন সব চেম্বার ওভাররাইড ({upcomingList.length})
                </div>
                <button type="button" onClick={loadUpcoming} style={miniBtn('#f1f5f9', '#0F2942')}>
                  <RefreshCw size={13} /> রিফ্রেশ
                </button>
              </div>
              {upcomingLoading ? (
                <div style={{ fontSize: 13, color: '#64748b' }}>লোড হচ্ছে...</div>
              ) : upcomingList.length === 0 ? (
                <div style={{ fontSize: 13, color: '#64748b', textAlign: 'center', padding: 20 }}>
                  আসন্ন কোনো চেম্বার ওভাররাইড নেই।
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {upcomingList.map((ov) => {
                    const doc = doctorById.get(ov.doctorId);
                    const docName = doc?.name || ov.doctorSnapshot?.name || ov.doctorName || ov.doctorId;
                    const slot = Array.isArray(ov.timeSlots) ? ov.timeSlots[0] : null;
                    return (
                      <div key={ov.id || `${ov.doctorId}_${ov.date}`} style={rowCardStyle}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                            <span style={pillBadge('#0F2942', '#ffffff')}>{formatDateDDMMYYYY(ov.date)}</span>
                            <strong style={{ fontSize: 13.5, color: '#0F2942' }}>{docName}</strong>
                            {ov.type === 'off' && <span style={pillBadge('#fee2e2', '#991b1b')}>🚫 চেম্বার বন্ধ</span>}
                            {ov.type === 'custom' && <span style={pillBadge('#fef3c7', '#92400e')}>⏰ কাস্টম শিডিউল</span>}
                            {ov.type === 'add' && <span style={pillBadge('#dbeafe', '#1e40af')}>⚡ ওয়ান-টাইম</span>}
                          </div>
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4, fontSize: 11.5 }}>
                            {slot && <span style={pillBadge('#f0fdfa', '#0D7C73')}>⏱ {formatSlotLabelBn(slot)}</span>}
                            {ov.maxPatients && <span style={pillBadge('#e0f2fe', '#0369a1')}>🔢 লিমিট: {ov.maxPatients}</span>}
                            {ov.substituteDoctorName && <span style={pillBadge('#dcfce7', '#166534')}>🔄 বদলি: {ov.substituteDoctorName}</span>}
                            {ov.note && <span style={pillBadge('#f1f5f9', '#334155')}>📢 {ov.note}</span>}
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: 6 }}>
                          {(ov.type === 'off' || ov.type === 'custom') && (
                            <button
                              type="button"
                              onClick={() =>
                                inspectImpactedPatients({
                                  doctorId: ov.doctorId,
                                  doctorName: docName,
                                  targetDate: ov.date,
                                  mode: ov.type === 'off' ? 'off' : 'time',
                                  timeLabel: slot ? formatSlotLabelBn(slot) : '',
                                  substituteName: ov.substituteDoctorName || '',
                                  customNotice: ov.note || '',
                                  showEvenIfZero: true,
                                })
                              }
                              style={miniBtn('#fef3c7', '#92400e')}
                            >
                              <Users size={13} /> SMS
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleRemoveOverride(ov.doctorId, ov.date)}
                            style={miniBtn('#fee2e2', '#b91c1c')}
                            title="ওভাররাইড মুছুন"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const backdropStyle = {
  position: 'fixed',
  inset: 0,
  zIndex: 9999,
  background: 'rgba(15, 23, 42, 0.65)',
  backdropFilter: 'blur(3px)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 12,
};

const modalStyle = {
  width: '100%',
  maxWidth: 780,
  maxHeight: '92vh',
  background: '#ffffff',
  borderRadius: 16,
  overflow: 'hidden',
  display: 'flex',
  flexDirection: 'column',
  boxShadow: '0 24px 60px rgba(15, 23, 42, 0.35)',
};

const sectionCard = {
  background: '#ffffff',
  border: '1px solid #e2e8f0',
  borderRadius: 12,
  padding: 14,
};

const rowCardStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: 8,
  padding: '10px 12px',
  borderRadius: 10,
  border: '1px solid #e2e8f0',
  background: '#fff',
};

const inputStyle = {
  width: '100%',
  padding: '8px 10px',
  borderRadius: 8,
  border: '1.5px solid #cbd5e1',
  fontSize: 13,
  fontFamily: 'inherit',
  color: '#0f172a',
  background: '#fff',
  boxSizing: 'border-box',
  outline: 'none',
};

const labelStyle = {
  display: 'block',
  fontSize: 12,
  fontWeight: 700,
  color: '#334155',
  marginBottom: 4,
};

const chipBtnStyle = {
  padding: '3px 9px',
  borderRadius: 999,
  border: '1px solid #cbd5e1',
  background: '#f8fafc',
  color: '#334155',
  fontSize: 11,
  fontWeight: 600,
  cursor: 'pointer',
  fontFamily: 'inherit',
};

function primaryBtn(bg) {
  return {
    padding: '9px 15px',
    borderRadius: 9,
    border: 'none',
    background: bg,
    color: '#fff',
    fontSize: 13,
    fontWeight: 700,
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    fontFamily: 'inherit',
  };
}

function miniBtn(bg, color) {
  return {
    padding: '5px 9px',
    borderRadius: 7,
    border: 'none',
    background: bg,
    color,
    fontSize: 11.5,
    fontWeight: 700,
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: 4,
    fontFamily: 'inherit',
  };
}

function pillBadge(bg, color) {
  return {
    padding: '2px 8px',
    borderRadius: 999,
    background: bg,
    color,
    fontSize: 11,
    fontWeight: 700,
    display: 'inline-flex',
    alignItems: 'center',
    gap: 4,
  };
}

function bannerStyle(bg, border, color) {
  return {
    padding: '9px 12px',
    borderRadius: 9,
    background: bg,
    border: `1px solid ${border}`,
    color,
    fontSize: 12.5,
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    gap: 7,
  };
}
