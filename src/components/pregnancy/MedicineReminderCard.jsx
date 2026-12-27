// src/components/pregnancy/MedicineReminderCard.jsx
// ==================================================
// 💊 Smart Pregnancy Medicine Reminder — Course Days, Daily Doses, Meal Timing & Alerts
// ==================================================
import { useState, useEffect, useMemo } from 'react';
import {
  Pill,
  Plus,
  CheckCircle2,
  Clock,
  Trash2,
  Bell,
  BellOff,
  X,
  Droplets,
} from 'lucide-react';

const BN = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const toBn = (v) => String(v ?? '').replace(/\d/g, (d) => BN[Number(d)]);

function getTodayYmd() {
  const dt = new Date();
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function daysElapsedSince(startYmd, todayYmd) {
  if (!startYmd || !todayYmd) return 1;
  const [sy, sm, sd] = startYmd.split('-').map(Number);
  const [ty, tm, td] = todayYmd.split('-').map(Number);
  const diff = Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(sy, sm - 1, sd)) / 86400000);
  return Math.max(1, diff + 1);
}

function formatTimeBn(hhmm = '09:00') {
  const [hStr, mStr] = String(hhmm).split(':');
  const h = Number(hStr) || 0;
  const m = mStr || '00';
  const period = h < 12 ? 'সকাল' : h < 17 ? 'দুপুর' : h < 20 ? 'সন্ধ্যা' : 'রাত';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${period} ${toBn(h12)}:${toBn(m)}`;
}

const SLOT_DEFAULTS = {
  morning: { key: 'morning', label: 'সকাল', defaultTime: '09:00' },
  noon: { key: 'noon', label: 'দুপুর', defaultTime: '14:00' },
  night: { key: 'night', label: 'রাত', defaultTime: '21:00' },
};

const QUICK_PRESETS = [
  { name: 'ফলিক অ্যাসিড', slots: ['morning'], durationDays: 90, mealTiming: 'খাবারের পরে', note: 'প্রতিদিন সকালে ১টি' },
  { name: 'আয়রন ট্যাবলেট', slots: ['noon'], durationDays: 60, mealTiming: 'খাবারের পরে', note: 'ক্যালসিয়ামের ২ ঘণ্টা পর খান' },
  { name: 'ক্যালসিয়াম', slots: ['night'], durationDays: 60, mealTiming: 'খাবারের পরে', note: 'রাতের খাবারের পর ১টি' },
  { name: 'ভিটামিন ডি', slots: ['morning'], durationDays: 30, mealTiming: 'খাবারের পরে', note: '' },
];

const DEFAULT_MEDS = [
  {
    id: 'med-default-folic',
    name: 'ফলিক অ্যাসিড',
    durationDays: 90,
    startDate: getTodayYmd(),
    mealTiming: 'খাবারের পরে',
    slots: [{ key: 'morning', label: 'সকাল', time: '09:00' }],
    note: 'প্রতিদিন সকালে ১টি',
  },
  {
    id: 'med-default-iron',
    name: 'আয়রন ও ক্যালসিয়াম',
    durationDays: 60,
    startDate: getTodayYmd(),
    mealTiming: 'খাবারের পরে',
    slots: [
      { key: 'noon', label: 'দুপুর', time: '14:00' },
      { key: 'night', label: 'রাত', time: '21:00' },
    ],
    note: 'আয়রন ও ক্যালসিয়াম আলাদা সময়ে খান',
  },
];

export default function MedicineReminderCard({
  medicines,
  setMedicines,
  medLogs,
  setMedLogs,
  waterDone,
  onToggleWater,
}) {
  const todayYmd = getTodayYmd();
  const [showAddForm, setShowAddForm] = useState(false);
  const [medName, setMedName] = useState('');
  const [durationDays, setDurationDays] = useState('30');
  const [mealTiming, setMealTiming] = useState('খাবারের পরে');
  const [selectedSlots, setSelectedSlots] = useState(['morning', 'night']);
  const [slotTimes, setSlotTimes] = useState({
    morning: '09:00',
    noon: '14:00',
    night: '21:00',
  });
  const [medNote, setMedNote] = useState('');
  const [remindersEnabled, setRemindersEnabled] = useState(() => {
    try {
      return localStorage.getItem('pc_med_reminders_on') !== 'false';
    } catch {
      return true;
    }
  });
  const [dueBanner, setDueBanner] = useState(null);
  const [testAlertSent, setTestAlertSent] = useState(false);

  const hasNativeBridge =
    typeof window !== 'undefined' && typeof window.PregnancyAppNative?.syncMedicineAlarms === 'function';

  // Seed helpful defaults once if empty
  const activeList = useMemo(() => {
    if (Array.isArray(medicines) && medicines.length > 0) return medicines;
    return DEFAULT_MEDS;
  }, [medicines]);

  // Sync all active medicine doses to Native Android Background AlarmManager (rings even when app is closed!)
  useEffect(() => {
    if (!hasNativeBridge) return;
    try {
      const payload = [];
      activeList.forEach((med) => {
        const elapsed = daysElapsedSince(med.startDate, todayYmd);
        if (elapsed > Number(med.durationDays || 30)) return;
        (med.slots || []).forEach((sl) => {
          const [h, m] = String(sl.time || '09:00').split(':').map(Number);
          payload.push({
            title: `ওষুধ খাওয়ার সময় হয়েছে, আম্মু!`,
            body: `এখন ${med.name} (${med.mealTiming}) খাওয়ার সময় হয়েছে।`,
            hour: Number.isNaN(h) ? 9 : h,
            minute: Number.isNaN(m) ? 0 : m,
          });
        });
      });
      window.PregnancyAppNative.syncMedicineAlarms(JSON.stringify(payload), Boolean(remindersEnabled));
    } catch {
      // ignore bridge errors
    }
  }, [activeList, remindersEnabled, todayYmd, hasNativeBridge]);

  const handleTriggerNativeTest = () => {
    try {
      window.PregnancyAppNative?.triggerTestAlert?.();
      setTestAlertSent(true);
      window.setTimeout(() => setTestAlertSent(false), 6000);
    } catch {
      // ignore
    }
  };

  const todayLog = useMemo(() => medLogs?.[todayYmd] || {}, [medLogs, todayYmd]);

  // Calculate today's total doses & taken doses
  const doseStats = useMemo(() => {
    let total = 0;
    let taken = 0;
    activeList.forEach((med) => {
      const elapsed = daysElapsedSince(med.startDate, todayYmd);
      if (elapsed > Number(med.durationDays || 30)) return;
      (med.slots || []).forEach((sl) => {
        total += 1;
        if (todayLog[`${med.id}_${sl.key}`]) taken += 1;
      });
    });
    return { total, taken, pct: total > 0 ? Math.round((taken / total) * 100) : 0 };
  }, [activeList, todayLog, todayYmd]);

  // Check every 45s if any scheduled medicine dose is due right now
  useEffect(() => {
    if (!remindersEnabled) return undefined;
    const checkDue = () => {
      const now = new Date();
      const nowMins = now.getHours() * 60 + now.getMinutes();
      for (const med of activeList) {
        const elapsed = daysElapsedSince(med.startDate, todayYmd);
        if (elapsed > Number(med.durationDays || 30)) continue;
        for (const sl of med.slots || []) {
          const doseKey = `${med.id}_${sl.key}`;
          if (todayLog[doseKey]) continue;
          const [h, m] = String(sl.time || '09:00').split(':').map(Number);
          const slotMins = (h || 0) * 60 + (m || 0);
          // Notify if within 30 mins after scheduled time
          if (nowMins >= slotMins && nowMins <= slotMins + 30) {
            setDueBanner({
              doseKey,
              medName: med.name,
              mealTiming: med.mealTiming,
              timeLabel: formatTimeBn(sl.time),
            });
            return;
          }
        }
      }
      setDueBanner(null);
    };
    checkDue();
    const id = window.setInterval(checkDue, 45000);
    return () => window.clearInterval(id);
  }, [activeList, todayLog, todayYmd, remindersEnabled]);

  const handleToggleReminderBell = async () => {
    const next = !remindersEnabled;
    setRemindersEnabled(next);
    try {
      localStorage.setItem('pc_med_reminders_on', String(next));
    } catch {
      // ignore
    }
    if (next && typeof Notification !== 'undefined' && Notification.permission === 'default') {
      try {
        await Notification.requestPermission();
      } catch {
        // ignore
      }
    }
  };

  const handleToggleSlotChoice = (key) => {
    setSelectedSlots((prev) => {
      if (prev.includes(key)) {
        return prev.length > 1 ? prev.filter((k) => k !== key) : prev;
      }
      return [...prev, key];
    });
  };

  const handleApplyPreset = (preset) => {
    setMedName(preset.name);
    setDurationDays(String(preset.durationDays));
    setMealTiming(preset.mealTiming);
    setSelectedSlots(preset.slots);
    setMedNote(preset.note);
  };

  const handleAddMedicine = (e) => {
    e.preventDefault();
    const cleanName = medName.trim();
    if (!cleanName) return;
    const days = Math.min(300, Math.max(1, Number(durationDays) || 30));
    const orderedKeys = ['morning', 'noon', 'night'].filter((k) => selectedSlots.includes(k));
    const newMed = {
      id: `med-${Date.now()}`,
      name: cleanName,
      durationDays: days,
      startDate: todayYmd,
      mealTiming,
      slots: orderedKeys.map((k) => ({
        key: k,
        label: SLOT_DEFAULTS[k].label,
        time: slotTimes[k] || SLOT_DEFAULTS[k].defaultTime,
      })),
      note: medNote.trim(),
    };
    const base = Array.isArray(medicines) && medicines.length > 0 ? medicines : DEFAULT_MEDS;
    setMedicines([newMed, ...base]);
    setMedName('');
    setDurationDays('30');
    setMedNote('');
    setShowAddForm(false);
  };

  const handleToggleDose = (medId, slotKey) => {
    // Persist defaults if user interacts before adding custom meds
    if (!Array.isArray(medicines) || medicines.length === 0) {
      setMedicines(DEFAULT_MEDS);
    }
    const doseKey = `${medId}_${slotKey}`;
    setMedLogs((prev) => {
      const prevDay = prev?.[todayYmd] || {};
      return {
        ...(prev || {}),
        [todayYmd]: {
          ...prevDay,
          [doseKey]: !prevDay[doseKey],
        },
      };
    });
  };

  const handleDeleteMed = (medId) => {
    const base = Array.isArray(medicines) && medicines.length > 0 ? medicines : DEFAULT_MEDS;
    setMedicines(base.filter((m) => m.id !== medId));
  };

  return (
    <div className="pc-card" style={{ padding: '16px' }}>
      {/* Header Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 34, height: 34, borderRadius: 11, background: '#ECFDF8', color: '#0D7C73', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
            <Pill size={18} />
          </div>
          <div>
            <strong style={{ fontSize: 15.5, color: '#0F2942', display: 'block', lineHeight: 1.2 }}>
              আজকের মেডিসিন রিমাইন্ডার
            </strong>
            <span style={{ fontSize: 11.5, color: '#64748B', fontWeight: 600 }}>
              আজ {toBn(doseStats.taken)}/{toBn(doseStats.total)} ডোজ সম্পন্ন ({toBn(doseStats.pct)}%)
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            type="button"
            onClick={handleToggleReminderBell}
            title={remindersEnabled ? 'রিমাইন্ডার চালু আছে' : 'রিমাইন্ডার বন্ধ'}
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              border: `1px solid ${remindersEnabled ? '#B8ECE0' : '#E2E8F0'}`,
              background: remindersEnabled ? '#ECFDF8' : '#F8FAFC',
              color: remindersEnabled ? '#0D7C73' : '#94A3B8',
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
            }}
          >
            {remindersEnabled ? <Bell size={15} /> : <BellOff size={15} />}
          </button>
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '7px 11px',
              borderRadius: 10,
              border: 'none',
              background: showAddForm ? '#F1F5F9' : '#0D7C73',
              color: showAddForm ? '#334155' : '#FFFFFF',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            {showAddForm ? <X size={14} /> : <Plus size={14} />}
            {showAddForm ? 'বন্ধ' : 'ওষুধ যোগ করুন'}
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div style={{ height: 6, background: '#F1F5F9', borderRadius: 999, overflow: 'hidden', marginBottom: 12 }}>
        <div
          style={{
            width: `${doseStats.pct}%`,
            height: '100%',
            background: 'linear-gradient(90deg, #0D7C73, #B8256E)',
            transition: 'width 0.25s ease',
          }}
        />
      </div>

      {/* Native Background Ring Status & 5-Second Test Button (Android APK v1.3.0+) */}
      {hasNativeBridge && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, padding: '7px 11px', borderRadius: 11, background: '#F0FDFA', border: '1px solid #CCFBF1', marginBottom: 12, fontSize: 11.5 }}>
          <span style={{ color: '#0D7C73', fontWeight: 700 }}>
            {testAlertSent
              ? '🔔 ৫ সেকেন্ড পর রিং ও অ্যালার্ট আসবে (অ্যাপ বন্ধ করে দেখতে পারেন)!'
              : remindersEnabled
              ? '✓ ব্যাকগ্রাউন্ড রিং ও অ্যালার্ট চালু আছে'
              : 'ব্যাকগ্রাউন্ড রিং বন্ধ আছে'}
          </span>
          <button
            type="button"
            onClick={handleTriggerNativeTest}
            style={{ border: '1px solid #99F6E4', background: '#FFFFFF', color: '#0D7C73', padding: '3px 9px', borderRadius: 8, fontSize: 11, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap' }}
          >
            টেস্ট রিং
          </button>
        </div>
      )}

      {/* Live Due Reminder Alert Banner */}
      {dueBanner && (
        <div
          style={{
            padding: '10px 12px',
            borderRadius: 13,
            background: '#FFF5F8',
            border: '1.5px solid #F5C2D7',
            marginBottom: 12,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <div style={{ fontSize: 12.5, color: '#9D174D', fontWeight: 700, lineHeight: 1.45 }}>
            ⏰ আম্মু, এখন <strong>{dueBanner.medName}</strong> ({dueBanner.mealTiming}) খাওয়ার সময় ({dueBanner.timeLabel})!
          </div>
          <button
            type="button"
            onClick={() => {
              const [mId, sKey] = dueBanner.doseKey.split('_');
              handleToggleDose(mId, sKey);
              setDueBanner(null);
            }}
            style={{
              border: 'none',
              background: '#B8256E',
              color: '#FFFFFF',
              padding: '6px 10px',
              borderRadius: 9,
              fontSize: 11.5,
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'inherit',
              flexShrink: 0,
            }}
          >
            খেয়েছি ✓
          </button>
        </div>
      )}

      {/* Add New Doctor-Prescribed Medicine Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddMedicine}
          style={{
            padding: 13,
            borderRadius: 16,
            background: '#F8FAFC',
            border: '1.5px solid #CBD5E1',
            marginBottom: 12,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ fontSize: 12.5, fontWeight: 800, color: '#0F2942' }}>
            ➕ ডাক্তারের দেওয়া নতুন ওষুধ যোগ করুন
          </div>

          {/* 1-Tap Quick Presets */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {QUICK_PRESETS.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => handleApplyPreset(p)}
                style={{
                  padding: '4px 9px',
                  borderRadius: 999,
                  border: '1px solid #B8ECE0',
                  background: '#ECFDF8',
                  color: '#0D7C73',
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                + {p.name}
              </button>
            ))}
          </div>

          <input
            type="text"
            required
            className="pc-input"
            value={medName}
            onChange={(e) => setMedName(e.target.value)}
            placeholder="ওষুধের নাম (যেমন: ফলিক অ্যাসিড / Coralcal-D)"
          />

          {/* Course Duration (Doctor prescribed days) & Meal Timing */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div>
              <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#475569', marginBottom: 4 }}>
                ডাক্তার কতদিন খেতে বলেছেন?
              </label>
              <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                <input
                  type="number"
                  min={1}
                  max={300}
                  required
                  className="pc-input"
                  style={{ padding: '8px 10px' }}
                  value={durationDays}
                  onChange={(e) => setDurationDays(e.target.value)}
                />
                <span style={{ fontSize: 12, fontWeight: 700, color: '#475569', whiteSpace: 'nowrap' }}>দিন</span>
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#475569', marginBottom: 4 }}>
                কখন খাবেন?
              </label>
              <select
                className="pc-input"
                style={{ padding: '8px 10px' }}
                value={mealTiming}
                onChange={(e) => setMealTiming(e.target.value)}
              >
                <option value="খাবারের পরে">খাবারের পরে</option>
                <option value="খাবারের আগে">খাবারের আগে</option>
                <option value="যেকোনো সময়">যেকোনো সময়</option>
              </select>
            </div>
          </div>

          {/* Quick Duration Chips */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {[7, 15, 30, 60, 90].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDurationDays(String(d))}
                style={{
                  padding: '3px 9px',
                  borderRadius: 999,
                  border: `1px solid ${Number(durationDays) === d ? '#0F2942' : '#CBD5E1'}`,
                  background: Number(durationDays) === d ? '#0F2942' : '#FFFFFF',
                  color: Number(durationDays) === d ? '#FFFFFF' : '#475569',
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                {toBn(d)} দিন
              </button>
            ))}
          </div>

          {/* Daily Doses (Times per day + exact reminder clock) */}
          <div>
            <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#475569', marginBottom: 5 }}>
              দিনে কতবার ও কোন সময়ে? ({toBn(selectedSlots.length)} বার নির্বাচিত)
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
              {Object.values(SLOT_DEFAULTS).map((sl) => {
                const active = selectedSlots.includes(sl.key);
                return (
                  <div
                    key={sl.key}
                    style={{
                      padding: 7,
                      borderRadius: 11,
                      border: `1.5px solid ${active ? '#0D7C73' : '#CBD5E1'}`,
                      background: active ? '#ECFDF8' : '#FFFFFF',
                      textAlign: 'center',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleSlotChoice(sl.key)}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        width: '100%',
                        fontSize: 12,
                        fontWeight: 800,
                        color: active ? '#0D7C73' : '#64748B',
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                        marginBottom: active ? 4 : 0,
                      }}
                    >
                      {active ? '✓ ' : ''}{sl.label}
                    </button>
                    {active && (
                      <input
                        type="time"
                        value={slotTimes[sl.key]}
                        onChange={(e) => setSlotTimes((p) => ({ ...p, [sl.key]: e.target.value }))}
                        style={{
                          width: '100%',
                          fontSize: 11,
                          border: '1px solid #B8ECE0',
                          borderRadius: 7,
                          padding: '2px 3px',
                          background: '#FFFFFF',
                          color: '#0F2942',
                          boxSizing: 'border-box',
                        }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <input
            type="text"
            className="pc-input"
            value={medNote}
            onChange={(e) => setMedNote(e.target.value)}
            placeholder="বিশেষ নোট (ঐচ্ছিক, যেমন: দুধের সাথে নয়)"
          />

          <div style={{ fontSize: 11.5, color: '#0D7C73', fontWeight: 600 }}>
            💡 টিপস: আয়রন ও ক্যালসিয়াম একসাথে খাবেন না — অন্তত ২ ঘণ্টা ব্যবধানে খান।
          </div>

          <button type="submit" className="pc-btn-teal" style={{ width: '100%' }}>
            ✓ রিমাইন্ডার সেভ করুন
          </button>
        </form>
      )}

      {/* Medicine List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {activeList.map((med) => {
          const totalDays = Number(med.durationDays || 30);
          const elapsed = daysElapsedSince(med.startDate, todayYmd);
          const remaining = Math.max(0, totalDays - elapsed);
          const isCourseDone = elapsed > totalDays;

          return (
            <div
              key={med.id}
              style={{
                padding: '11px 12px',
                borderRadius: 15,
                background: isCourseDone ? '#F8FAFC' : '#FFFFFF',
                border: `1px solid ${isCourseDone ? '#E2E8F0' : '#DCEAE8'}`,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 8 }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: 14.5, color: '#0F2942' }}>{med.name}</strong>
                    <span style={{ fontSize: 10.5, fontWeight: 700, padding: '1px 7px', borderRadius: 999, background: '#EFF6FF', color: '#12366A' }}>
                      {med.mealTiming}
                    </span>
                    <span style={{ fontSize: 10.5, fontWeight: 700, padding: '1px 7px', borderRadius: 999, background: isCourseDone ? '#ECFDF5' : '#FFF5F8', color: isCourseDone ? '#047857' : '#9D174D' }}>
                      {isCourseDone
                        ? 'কোর্স সম্পন্ন ✓'
                        : `দিন ${toBn(elapsed)}/${toBn(totalDays)} · বাকি ${toBn(remaining)} দিন`}
                    </span>
                  </div>
                  {med.note && (
                    <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 2 }}>{med.note}</div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleDeleteMed(med.id)}
                  aria-label="ওষুধ মুছে ফেলুন"
                  style={{ border: 'none', background: '#FEF2F2', color: '#DC2626', width: 26, height: 26, borderRadius: 8, cursor: 'pointer', display: 'grid', placeItems: 'center', flexShrink: 0 }}
                >
                  <Trash2 size={13} />
                </button>
              </div>

              {/* Today's Tappable Dose Buttons */}
              {!isCourseDone && (
                <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
                  {(med.slots || []).map((sl) => {
                    const taken = Boolean(todayLog[`${med.id}_${sl.key}`]);
                    return (
                      <button
                        key={sl.key}
                        type="button"
                        onClick={() => handleToggleDose(med.id, sl.key)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                          padding: '7px 11px',
                          borderRadius: 11,
                          border: `1.5px solid ${taken ? '#0D7C73' : '#CBD5E1'}`,
                          background: taken ? '#ECFDF8' : '#F8FAFC',
                          color: taken ? '#0D7C73' : '#334155',
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: 'pointer',
                          fontFamily: 'inherit',
                        }}
                      >
                        {taken ? <CheckCircle2 size={14} /> : <Clock size={13} />}
                        <span>{formatTimeBn(sl.time)}</span>
                        {taken && <span>(খাওয়া হয়েছে)</span>}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Compact Daily Water Hydration Pill */}
      <button
        type="button"
        onClick={onToggleWater}
        style={{
          marginTop: 10,
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '9px 12px',
          borderRadius: 12,
          border: `1.5px solid ${waterDone ? '#0D7C73' : '#E2E8F0'}`,
          background: waterDone ? '#F0FDFA' : '#F8FAFC',
          color: waterDone ? '#0D7C73' : '#475569',
          fontSize: 12.5,
          fontWeight: 700,
          cursor: 'pointer',
          fontFamily: 'inherit',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Droplets size={15} /> আজ ৮–১০ গ্লাস বিশুদ্ধ পানি পান করেছি
        </span>
        <span>{waterDone ? '✓ সম্পন্ন' : 'ট্যাপ করুন'}</span>
      </button>
    </div>
  );
}
