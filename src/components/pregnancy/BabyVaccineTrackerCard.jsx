// src/components/pregnancy/BabyVaccineTrackerCard.jsx
// ==================================================
// 💉 Bangladesh National EPI Vaccination Calendar & Tracker (0 Days – 15 Months)
// ==================================================
import { useState, useMemo } from 'react';
import {
  CheckCircle2,
  Calendar,
  ShieldCheck,
  PhoneCall,
  Info,
  Clock,
  Sparkles,
} from 'lucide-react';

const BN = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const MONTHS_BN = [
  'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
  'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর',
];

const toBn = (v) => String(v ?? '').replace(/\d/g, (d) => BN[Number(d)]);

function parseYmd(ymd) {
  if (!ymd || typeof ymd !== 'string') return null;
  const parts = ymd.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null;
  const [y, m, d] = parts;
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
  return dt;
}

function addDays(dateObj, days) {
  return new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate() + days);
}

function formatDateBn(dt) {
  if (!dt || Number.isNaN(dt.getTime())) return '—';
  return `${toBn(dt.getDate())} ${MONTHS_BN[dt.getMonth()]}, ${toBn(dt.getFullYear())}`;
}

function daysBetweenToday(targetDate) {
  if (!targetDate) return null;
  const now = new Date();
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const targetUtc = Date.UTC(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
  return Math.round((targetUtc - todayUtc) / 86400000);
}

// Official Bangladesh EPI National Immunization Schedule (DGHS)
const EPI_STAGES = [
  {
    id: 'epi_birth',
    stageNum: '১',
    ageLabel: 'জন্মের পরপরই (০–১৪ দিন)',
    offsetDays: 0,
    vaccines: [
      { code: 'BCG', bn: 'বিসিজি (যক্ষ্মা প্রতিরোধ)' },
      { code: 'OPV-0', bn: 'ওপিভি-০ (পোলিও খাওয়ার টিকা)' },
    ],
    route: 'বাম বাহুতে ১টি ইনজেকশন ও মুখে ২ ফোঁটা',
    note: 'জন্মের পর যত দ্রুত সম্ভব (সর্বোচ্চ ১৪ দিনের মধ্যে) সরকারি EPI কেন্দ্র বা হাসপাতালে দিন।',
  },
  {
    id: 'epi_6w',
    stageNum: '২',
    ageLabel: '৬ সপ্তাহ বয়সে (৪২ দিন)',
    offsetDays: 42,
    vaccines: [
      { code: 'Pentavalent-1', bn: 'পেন্টাভ্যালেন্ট-১ (ডিপথেরিয়া, হুপিং কাশি, ধনুষ্টংকার, হেপাটাইটিস-বি, হিব)' },
      { code: 'PCV-1', bn: 'পিসিভি-১ (নিউমোনিয়া প্রতিরোধ)' },
      { code: 'OPV-1', bn: 'ওপিভি-১ (পোলিও)' },
      { code: 'fIPV-1', bn: 'এফআইপিভি-১ (পোলিও ইনজেকশন)' },
    ],
    route: 'দুই উরুতে ও বাহুতে ইনজেকশন + মুখে ফোঁটা',
    note: 'টিকার পর হালকা জ্বর বা ব্যথা হতে পারে — এটি স্বাভাবিক। বেশি জ্বর হলে শিশু বিশেষজ্ঞের পরামর্শ নিন।',
  },
  {
    id: 'epi_10w',
    stageNum: '৩',
    ageLabel: '১০ সপ্তাহ বয়সে (৭০ দিন)',
    offsetDays: 70,
    vaccines: [
      { code: 'Pentavalent-2', bn: 'পেন্টাভ্যালেন্ট-২ (৫ রোগের ২য় ডোজ)' },
      { code: 'PCV-2', bn: 'পিসিভি-২ (নিউমোনিয়া ২য় ডোজ)' },
      { code: 'OPV-2', bn: 'ওপিভি-২ (পোলিও ২য় ডোজ)' },
    ],
    route: 'উরুতে ইনজেকশন + মুখে ২ ফোঁটা',
    note: '৬ সপ্তাহের টিকার ঠিক ৪ সপ্তাহ (২৮ দিন) পর এই ডোজটি দিতে হয়।',
  },
  {
    id: 'epi_14w',
    stageNum: '৪',
    ageLabel: '১৪ সপ্তাহ বয়সে (৯৮ দিন)',
    offsetDays: 98,
    vaccines: [
      { code: 'Pentavalent-3', bn: 'পেন্টাভ্যালেন্ট-৩ (৫ রোগের ৩য় ডোজ)' },
      { code: 'PCV-3', bn: 'পিসিভি-৩ (নিউমোনিয়া ৩য় ডোজ)' },
      { code: 'OPV-3', bn: 'ওপিভি-৩ (পোলিও ৩য় ডোজ)' },
      { code: 'fIPV-2', bn: 'এফআইপিভি-২ (পোলিও ২য় ইনজেকশন)' },
    ],
    route: 'উরু ও বাহুতে ইনজেকশন + মুখে ২ ফোঁটা',
    note: '১০ সপ্তাহের টিকার ৪ সপ্তাহ পর এই ডোজ সম্পন্ন হলে প্রথম ধাপের সুরক্ষা পূর্ণ হয়।',
  },
  {
    id: 'epi_9m',
    stageNum: '৫',
    ageLabel: '৯ মাস পূর্ণ হলে (২৭০ দিন)',
    offsetDays: 270,
    vaccines: [
      { code: 'MR-1', bn: 'এমআর-১ (হাম ও রুবেলা ১ম ডোজ)' },
    ],
    route: 'উরু বা বাহুতে ইনজেকশন',
    note: '৯ মাস পূর্ণ হওয়ার পরপরই হাম ও রুবেলার প্রথম ডোজ নিশ্চিত করুন।',
  },
  {
    id: 'epi_15m',
    stageNum: '৬',
    ageLabel: '১৫ মাস পূর্ণ হলে (৪৫০ দিন)',
    offsetDays: 450,
    vaccines: [
      { code: 'MR-2', bn: 'এমআর-২ (হাম ও রুবেলা ২য় ডোজ)' },
    ],
    route: 'বাহুতে ইনজেকশন',
    note: 'এই ডোজটি সম্পন্ন হলে সরকারি EPI-এর মূল সব টিকা সম্পূর্ণ হয়।',
  },
];

export default function BabyVaccineTrackerCard({
  eddIso = '',
  babyBirthDate = '',
  setBabyBirthDate,
  babyName = '',
  setBabyName,
  epiDone = {},
  setEpiDone,
}) {
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'pending' | 'done'
  const [editingBaby, setEditingBaby] = useState(false);

  const isActualBirth = Boolean(babyBirthDate && parseYmd(babyBirthDate));
  const baseDate = useMemo(() => {
    const actual = parseYmd(babyBirthDate);
    if (actual) return actual;
    const edd = parseYmd(eddIso);
    if (edd) return edd;
    return new Date();
  }, [babyBirthDate, eddIso]);

  const schedule = useMemo(() => {
    return EPI_STAGES.map((stage) => {
      const dueDate = addDays(baseDate, stage.offsetDays);
      const diffDays = daysBetweenToday(dueDate);
      const doneInfo = epiDone?.[stage.id] || null;
      const isDone = Boolean(doneInfo);
      let status = 'upcoming';
      if (isDone) status = 'done';
      else if (diffDays !== null && diffDays < 0) status = 'overdue';
      else if (diffDays !== null && diffDays <= 7) status = 'due_soon';

      return {
        ...stage,
        dueDate,
        dueDateBn: formatDateBn(dueDate),
        diffDays,
        isDone,
        doneDate: doneInfo?.date || '',
        status,
      };
    });
  }, [baseDate, epiDone]);

  const completedCount = schedule.filter((s) => s.isDone).length;
  const totalCount = schedule.length;
  const progressPct = Math.round((completedCount / totalCount) * 100);

  const nextUpcoming = useMemo(() => {
    return schedule.find((s) => !s.isDone) || null;
  }, [schedule]);

  const filteredSchedule = useMemo(() => {
    if (filterMode === 'pending') return schedule.filter((s) => !s.isDone);
    if (filterMode === 'done') return schedule.filter((s) => s.isDone);
    return schedule;
  }, [schedule, filterMode]);

  const toggleStageDone = (stageId) => {
    if (!setEpiDone) return;
    setEpiDone((prev) => {
      const next = { ...(prev || {}) };
      if (next[stageId]) {
        delete next[stageId];
      } else {
        next[stageId] = { date: formatDateBn(new Date()) };
      }
      return next;
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Header & Progress Bento Card */}
      <div className="pc-card" style={{ padding: '18px 18px 16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                background: '#ECFDF8',
                color: '#0D7C73',
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
              }}
            >
              <ShieldCheck size={23} />
            </div>
            <div>
              <h2 style={{ fontSize: 19, fontWeight: 800, color: '#0F2942', margin: 0, lineHeight: 1.25 }}>
                নবজাতকের টিকা ক্যালেন্ডার (EPI)
              </h2>
              <p style={{ fontSize: 13.5, color: '#64748B', margin: '3px 0 0' }}>
                বাংলাদেশ জাতীয় টিকাদান সূচি · জন্ম থেকে ১৫ মাস
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setEditingBaby((v) => !v)}
            style={{
              padding: '7px 12px',
              borderRadius: 10,
              border: '1px solid #CBD5E1',
              background: '#F8FAFC',
              color: '#0F2942',
              fontSize: 13,
              fontWeight: 700,
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            {editingBaby ? 'বন্ধ করুন' : isActualBirth ? 'তারিখ বদলান' : 'জন্মতারিখ দিন'}
          </button>
        </div>

        {/* Baby Birth Date Editor (Collapsible) */}
        {(editingBaby || !isActualBirth) && (
          <div
            style={{
              marginTop: 14,
              padding: '13px 14px',
              borderRadius: 14,
              background: isActualBirth ? '#F8FAFC' : '#FFFBEB',
              border: `1px solid ${isActualBirth ? '#E2E8F0' : '#FDE68A'}`,
            }}
          >
            {!isActualBirth && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 13.5, fontWeight: 700, color: '#92400E', marginBottom: 10 }}>
                <Sparkles size={15} />
                <span>
                  সম্ভাব্য ডেলিভারি তারিখ ({formatDateBn(baseDate)}) অনুযায়ী খসড়া সূচি দেখানো হচ্ছে — জন্মের পর শিশুর আসল জন্মতারিখ দিন।
                </span>
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#334155', marginBottom: 5 }}>
                  শিশুর জন্মতারিখ
                </label>
                <input
                  type="date"
                  value={babyBirthDate}
                  onChange={(e) => setBabyBirthDate?.(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 11px',
                    borderRadius: 10,
                    border: '1.5px solid #CBD5E1',
                    fontSize: 14.5,
                    fontWeight: 600,
                    color: '#0F2942',
                    background: '#FFFFFF',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#334155', marginBottom: 5 }}>
                  শিশুর নাম (ঐচ্ছিক)
                </label>
                <input
                  type="text"
                  value={babyName}
                  onChange={(e) => setBabyName?.(e.target.value)}
                  placeholder="যেমন: আয়ান বা মারিয়াম"
                  style={{
                    width: '100%',
                    padding: '9px 11px',
                    borderRadius: 10,
                    border: '1.5px solid #CBD5E1',
                    fontSize: 14.5,
                    color: '#0F2942',
                    background: '#FFFFFF',
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Progress Bar */}
        <div style={{ marginTop: 15 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: '#0F2942' }}>
              {babyName ? `${babyName}-এর ` : ''}টিকা অগ্রগতি: {toBn(completedCount)}/{toBn(totalCount)} ধাপ সম্পন্ন
            </span>
            <span style={{ fontSize: 14, fontWeight: 800, color: '#0D7C73' }}>{toBn(progressPct)}%</span>
          </div>
          <div style={{ width: '100%', height: 9, borderRadius: 99, background: '#E2E8F0', overflow: 'hidden' }}>
            <div
              style={{
                width: `${progressPct}%`,
                height: '100%',
                borderRadius: 99,
                background: 'linear-gradient(90deg, #0D9488, #10B981)',
                transition: 'width 0.3s ease',
              }}
            />
          </div>
        </div>

        {/* Next Upcoming Dose Highlight */}
        {nextUpcoming && (
          <div
            style={{
              marginTop: 14,
              padding: '13px 15px',
              borderRadius: 14,
              background:
                nextUpcoming.status === 'overdue'
                  ? '#FEF2F2'
                  : nextUpcoming.status === 'due_soon'
                  ? '#FFFBEB'
                  : '#F0FDFA',
              border: `1.5px solid ${
                nextUpcoming.status === 'overdue'
                  ? '#FECACA'
                  : nextUpcoming.status === 'due_soon'
                  ? '#FDE68A'
                  : '#99F6E4'
              }`,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
              flexWrap: 'wrap',
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 12.5,
                  fontWeight: 800,
                  color:
                    nextUpcoming.status === 'overdue'
                      ? '#B91C1C'
                      : nextUpcoming.status === 'due_soon'
                      ? '#B45309'
                      : '#0F766E',
                  marginBottom: 3,
                }}
              >
                {nextUpcoming.status === 'overdue'
                  ? `সময় পার হয়েছে (${toBn(Math.abs(nextUpcoming.diffDays))} দিন আগে)`
                  : nextUpcoming.diffDays === 0
                  ? 'আজই টিকার নির্ধারিত দিন!'
                  : `পরবর্তী টিকা · বাকি ${toBn(nextUpcoming.diffDays)} দিন`}
              </div>
              <div style={{ fontSize: 16, fontWeight: 800, color: '#0F2942' }}>
                ধাপ {nextUpcoming.stageNum}: {nextUpcoming.ageLabel}
              </div>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#334155', marginTop: 2, display: 'flex', alignItems: 'center', gap: 5 }}>
                <Calendar size={14} />
                <span>তারিখ: {nextUpcoming.dueDateBn}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleStageDone(nextUpcoming.id)}
              className="pc-btn-teal"
              style={{ padding: '9px 14px', fontSize: 13.5 }}
            >
              ✓ দেওয়া হয়েছে
            </button>
          </div>
        )}
      </div>

      {/* Filter Pills */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {[
          { id: 'all', label: `সব ধাপ (${toBn(totalCount)})` },
          { id: 'pending', label: `বাকি আছে (${toBn(totalCount - completedCount)})` },
          { id: 'done', label: `সম্পন্ন (${toBn(completedCount)})` },
        ].map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilterMode(f.id)}
            style={{
              padding: '8px 14px',
              borderRadius: 99,
              border: filterMode === f.id ? '1.5px solid #0D7C73' : '1px solid #CBD5E1',
              background: filterMode === f.id ? '#0D7C73' : '#FFFFFF',
              color: filterMode === f.id ? '#FFFFFF' : '#334155',
              fontSize: 13.5,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* EPI Stage Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filteredSchedule.length === 0 ? (
          <div className="pc-card" style={{ textAlign: 'center', padding: '24px 16px', color: '#64748B', fontSize: 15 }}>
            এই তালিকায় কোনো টিকা নেই।
          </div>
        ) : (
          filteredSchedule.map((stage) => (
            <div
              key={stage.id}
              className="pc-card"
              style={{
                padding: '16px 16px 14px',
                background: stage.isDone ? '#F0FDF4' : '#FFFFFF',
                borderColor: stage.isDone
                  ? '#BBF7D0'
                  : stage.status === 'overdue'
                  ? '#FECACA'
                  : '#E8EDF2',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '3px 10px',
                        borderRadius: 99,
                        fontSize: 12.5,
                        fontWeight: 800,
                        background: stage.isDone ? '#DCFCE7' : '#ECFDF8',
                        color: stage.isDone ? '#15803D' : '#0D7C73',
                      }}
                    >
                      ধাপ {stage.stageNum}
                    </span>
                    <span style={{ fontSize: 16.5, fontWeight: 800, color: '#0F2942' }}>
                      {stage.ageLabel}
                    </span>
                  </div>

                  <div
                    style={{
                      marginTop: 5,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      flexWrap: 'wrap',
                      fontSize: 13.5,
                      fontWeight: 600,
                      color: '#475569',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <Calendar size={14} color="#0D7C73" />
                      সম্ভাব্য তারিখ: <strong style={{ color: '#0F2942' }}>{stage.dueDateBn}</strong>
                    </span>
                    {!stage.isDone && stage.diffDays !== null && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          color: stage.diffDays < 0 ? '#DC2626' : '#0D7C73',
                        }}
                      >
                        <Clock size={13} />
                        {stage.diffDays < 0
                          ? `${toBn(Math.abs(stage.diffDays))} দিন পার হয়েছে`
                          : stage.diffDays === 0
                          ? 'আজ'
                          : `বাকি ${toBn(stage.diffDays)} দিন`}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleStageDone(stage.id)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '8px 13px',
                    borderRadius: 11,
                    border: stage.isDone ? '1.5px solid #16A34A' : '1.5px solid #CBD5E1',
                    background: stage.isDone ? '#16A34A' : '#FFFFFF',
                    color: stage.isDone ? '#FFFFFF' : '#0F2942',
                    fontSize: 13.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    flexShrink: 0,
                  }}
                >
                  <CheckCircle2 size={16} />
                  <span>{stage.isDone ? 'সম্পন্ন' : 'মার্ক করুন'}</span>
                </button>
              </div>

              {/* Vaccine Chips */}
              <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
                {stage.vaccines.map((v) => (
                  <div
                    key={v.code}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 8,
                      padding: '8px 11px',
                      borderRadius: 10,
                      background: stage.isDone ? 'rgba(255,255,255,0.75)' : '#F8FAFC',
                      border: '1px solid #E2E8F0',
                    }}
                  >
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 800,
                        padding: '2px 7px',
                        borderRadius: 6,
                        background: '#E0F2FE',
                        color: '#0369A1',
                        flexShrink: 0,
                        marginTop: 1,
                      }}
                    >
                      {v.code}
                    </span>
                    <span style={{ fontSize: 14, fontWeight: 600, color: '#1E293B', lineHeight: 1.35 }}>
                      {v.bn}
                    </span>
                  </div>
                ))}
              </div>

              {/* Route & Care Note */}
              <div style={{ marginTop: 10, fontSize: 13, color: '#64748B', lineHeight: 1.45 }}>
                <strong style={{ color: '#334155' }}>পদ্ধতি:</strong> {stage.route} · {stage.note}
              </div>

              {stage.isDone && stage.doneDate && (
                <div style={{ marginTop: 7, fontSize: 12.5, fontWeight: 700, color: '#15803D' }}>
                  ✓ টিকা সম্পন্ন হিসেবে মার্ক করা হয়েছে ({stage.doneDate})
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Helpful Pediatric & Vitamin-A Note + Hospital Support */}
      <div
        className="pc-card"
        style={{
          padding: '15px 16px',
          background: '#F0FDFA',
          borderColor: '#99F6E4',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
          <Info size={19} color="#0D7C73" style={{ flexShrink: 0, marginTop: 2 }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 15, fontWeight: 800, color: '#0F2942' }}>
              অতিরিক্ত পরামর্শ ও শিশু বিশেষজ্ঞ সহায়তা
            </div>
            <p style={{ fontSize: 13.5, color: '#334155', margin: '4px 0 10px', lineHeight: 1.45 }}>
              ৬ মাস পর থেকে জাতীয় ভিটামিন ‘এ’ প্লাস ক্যাম্পেইনে ক্যাপসুল খাওয়ান। টিকার পর শিশুর তীব্র জ্বর বা রোটাভাইরাস/টাইফয়েড টিকার পরামর্শের জন্য আমাদের শিশু বিশেষজ্ঞদের সাথে যোগাযোগ করুন।
            </p>
            <a
              href="tel:01886776512"
              className="pc-btn-teal"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '8px 14px', fontSize: 13.5 }}
            >
              <PhoneCall size={15} />
              <span>শিশু বিশেষজ্ঞ সিরিয়াল: ০১৮৮৬-৭৭৬৫১২</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
