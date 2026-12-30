// src/components/admin/BloodCampManager.jsx
// ==================================================
// 🩸 Dedicated Blood Grouping Campaign, Digital Card & Donor Bank Manager
// ==================================================
import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Droplets,
  Send,
  QrCode,
  Upload,
  Download,
  Plus,
  Search,
  Trash2,
  Edit3,
  Copy,
  Check,
  RefreshCw,
  History,
  AlertCircle,
  CheckCircle2,
  Phone,
  MapPin,
  CreditCard,
  Siren,
  HeartHandshake,
  ExternalLink,
  PauseCircle,
  X,
  Wallet,
  BookmarkPlus,
  Clock,
  FlaskConical,
  Heart,
} from 'lucide-react';
import {
  ALL_BLOOD_GROUP_OPTIONS,
  BLOOD_GROUPS,
  BLOOD_SMS_TEMPLATES,
  CAMPAIGN_STATUS_OPTIONS,
  analyzeSmsMetrics,
  bulkImportLeads,
  deleteCampaignRecord,
  deleteCustomSmsTemplate,
  deleteLeadRecords,
  downloadBloodGroupCardPng,
  downloadCampaignQrPosterPng,
  downloadSampleCsv,
  exportLeadsToCsv,
  fetchAutomasBalance,
  fetchCampaignModuleData,
  getCampaignStatus,
  getCampaignStatusMeta,
  getDaysUntilEligible,
  getNextFridayDateString,
  isEligibleToDonate,
  markBloodDonationCompleted,
  normalizeBDMobile,
  normalizeDigitsToEnglish,
  parseCsvOrExcelText,
  quickUpdateBloodGroup,
  renderSmsTemplate,
  saveCampaignRecord,
  saveCustomSmsTemplate,
  saveLeadRecord,
  saveSmsCampaignLog,
  sendSmsBatch,
  toBanglaNum,
  toggleBloodDonorStatus,
  updateCampaignStatus,
} from '../../services/smsCampaignService';
import { getBDTodayString, getBDOffsetDateString } from '../../utils/bdDate';

const PUBLIC_ORIGIN = typeof window !== 'undefined' ? window.location.origin : 'https://doctors.alafiyahhospital.com';

export default function BloodCampManager({ hospitalId = 'alafiyah_main', user }) {
  const [subTab, setSubTab] = useState('members'); // 'members' | 'campaigns' | 'sms' | 'logs'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);
  const [smsGatewayReady, setSmsGatewayReady] = useState(true);

  const [campaigns, setCampaigns] = useState([]);
  const [members, setMembers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [customTemplates, setCustomTemplates] = useState([]);

  // Automas Live Balance State
  const [balanceState, setBalanceState] = useState({ loading: false, ok: false, balance: null, senderId: 'AL AFIYAH', reason: '' });

  // Custom Template Save State
  const [saveTplOpen, setSaveTplOpen] = useState(false);
  const [newTplLabel, setNewTplLabel] = useState('');
  const [savingTpl, setSavingTpl] = useState(false);

  // Scheduled SMS State
  const [sendMode, setSendMode] = useState('now'); // 'now' | 'schedule'
  const [scheduleDate, setScheduleDate] = useState(getNextFridayDateString());
  const [scheduleTime, setScheduleTime] = useState('09:00');

  // Lab Mode Quick-Update State
  const [labSearch, setLabSearch] = useState('');
  const [labOnlyPending, setLabOnlyPending] = useState(true);
  const [labAutoSms, setLabAutoSms] = useState(true);
  const [labCampFilter, setLabCampFilter] = useState('all');
  const [labUpdatingKey, setLabUpdatingKey] = useState('');
  const [labRecentUpdates, setLabRecentUpdates] = useState([]);
  const labSearchInputRef = useRef(null);

  // Donation Done action loading
  const [markingDonatedId, setMarkingDonatedId] = useState('');

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [bloodGroupFilter, setBloodGroupFilter] = useState('all');
  const [campaignFilter, setCampaignFilter] = useState('all');
  const [donorRoleFilter, setDonorRoleFilter] = useState('all'); // 'all' | 'donors' | 'non_donors'
  const [onlyEligible, setOnlyEligible] = useState(false);
  const [onlyUnsentResult, setOnlyUnsentResult] = useState(false);
  const [campaignStatusFilter, setCampaignStatusFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [togglingDonorId, setTogglingDonorId] = useState('');
  const [updatingStatusId, setUpdatingStatusId] = useState('');

  // Campaign Modal
  const [campModalOpen, setCampModalOpen] = useState(false);
  const [campForm, setCampForm] = useState({
    id: '',
    title: '',
    date: getBDTodayString(),
    venue: 'বাকলিয়া, চট্টগ্রাম',
    description: 'ফ্রি ব্লাড গ্রুপিং ও রক্তদাতা নিবন্ধন ক্যাম্পেইন।',
    status: 'ongoing',
    autoResultSms: true,
    autoResultSmsTemplate: BLOOD_SMS_TEMPLATES.result_bn,
  });
  const [savingCamp, setSavingCamp] = useState(false);

  // QR Modal
  const [qrModalCamp, setQrModalCamp] = useState(null);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copiedId, setCopiedId] = useState('');

  // Member Add/Edit Modal
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [memberForm, setMemberForm] = useState({
    id: '',
    name: '',
    age: '',
    gender: 'male',
    mobile: '',
    address: '',
    bloodGroup: 'B+',
    willingDonor: false,
    lastDonatedDate: '',
    campaignId: 'manual',
    notes: '',
  });
  const [sendResultOnSave, setSendResultOnSave] = useState(true);
  const [savingMember, setSavingMember] = useState(false);
  const [sendingSingleId, setSendingSingleId] = useState('');

  // Bulk Import Modal
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importCampId, setImportCampId] = useState('manual');
  const [importRawText, setImportRawText] = useState('');
  const [importOverwrite, setImportOverwrite] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importProgress, setImportProgress] = useState({ done: 0, total: 0 });

  // SMS Mode: 'emergency' | 'result_batch' | 'followup'
  const [smsMode, setSmsMode] = useState('emergency');
  const [emergencyGroup, setEmergencyGroup] = useState('O-');
  const [smsMessage, setSmsMessage] = useState(BLOOD_SMS_TEMPLATES.emergency_bn);
  const [sendingBulk, setSendingBulk] = useState(false);
  const [bulkProgress, setBulkProgress] = useState({ done: 0, total: 0, sent: 0, failed: 0 });
  const [bulkSummary, setBulkSummary] = useState(null);
  const cancelBulkRef = useRef(false);

  const isAdmin = ['admin', 'sub-admin', 'super-admin', 'super_admin'].includes(user?.role);

  const showToast = useCallback((type, msg) => {
    setToast({ type, msg });
    setTimeout(() => setToast((prev) => (prev?.msg === msg ? null : prev)), 4500);
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchCampaignModuleData('blood', hospitalId);
      setCampaigns(res.campaigns || []);
      setMembers(res.leads || []);
      setLogs(res.logs || []);
      setCustomTemplates(res.customTemplates || []);
      setSmsGatewayReady(Boolean(res.smsGatewayReady));
      if (res.senderId) {
        setBalanceState((prev) => ({ ...prev, senderId: res.senderId }));
      }
    } catch (err) {
      setError(err.message || 'ডেটা লোড করা যায়নি');
    } finally {
      setLoading(false);
    }
  }, [hospitalId]);

  const checkBalance = useCallback(async () => {
    setBalanceState((prev) => ({ ...prev, loading: true }));
    try {
      const res = await fetchAutomasBalance(hospitalId);
      setBalanceState({
        loading: false,
        ok: Boolean(res.ok),
        balance: res.balance,
        senderId: res.senderId || 'AL AFIYAH',
        reason: res.reason || '',
        checkedAt: res.checkedAt || '',
      });
    } catch (err) {
      setBalanceState((prev) => ({
        ...prev,
        loading: false,
        ok: false,
        reason: err.message || 'ব্যালেন্স চেক ব্যর্থ',
      }));
    }
  }, [hospitalId]);

  useEffect(() => {
    let cancelled = false;
    fetchCampaignModuleData('blood', hospitalId)
      .then((res) => {
        if (cancelled) return;
        setCampaigns(res.campaigns || []);
        setMembers(res.leads || []);
        setLogs(res.logs || []);
        setCustomTemplates(res.customTemplates || []);
        setSmsGatewayReady(Boolean(res.smsGatewayReady));
        if (res.senderId) {
          setBalanceState((prev) => ({ ...prev, senderId: res.senderId }));
        }
        setError('');
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'ডেটা লোড করা যায়নি');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [hospitalId]);

  // Auto-check Automas balance when SMS tab opens
  useEffect(() => {
    if (subTab !== 'sms') return undefined;
    let cancelled = false;
    fetchAutomasBalance(hospitalId)
      .then((res) => {
        if (cancelled) return;
        setBalanceState({
          loading: false,
          ok: Boolean(res.ok),
          balance: res.balance,
          senderId: res.senderId || 'AL AFIYAH',
          reason: res.reason || '',
          checkedAt: res.checkedAt || '',
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [subTab, hospitalId]);

  // Generate QR preview
  useEffect(() => {
    if (!qrModalCamp) return undefined;
    let cancelled = false;
    const url = `${PUBLIC_ORIGIN}/blood-camp/${qrModalCamp.id}`;
    import('qrcode')
      .then((mod) =>
        mod.default.toDataURL(url, {
          width: 280,
          margin: 2,
          color: { dark: '#881337', light: '#FFFFFF' },
        })
      )
      .then((dataUrl) => {
        if (!cancelled) setQrDataUrl(dataUrl);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [qrModalCamp]);

  // Blood group distribution counts
  const bloodStats = useMemo(() => {
    const counts = {};
    BLOOD_GROUPS.forEach((bg) => {
      counts[bg] = { total: 0, eligibleDonors: 0 };
    });
    let pendingGroup = 0;
    let unsentResultCount = 0;
    let totalWillingDonors = 0;
    let totalNonDonors = 0;
    let totalWillingEligible = 0;

    members.forEach((m) => {
      if (m.willingDonor) totalWillingDonors++;
      else totalNonDonors++;

      const bg = m.bloodGroup || 'Pending';
      if (BLOOD_GROUPS.includes(bg)) {
        counts[bg].total++;
        if (m.willingDonor && isEligibleToDonate(m.lastDonatedDate)) {
          counts[bg].eligibleDonors++;
          totalWillingEligible++;
        }
        if (!m.resultSmsSent && !m.smsOptOut) {
          unsentResultCount++;
        }
      } else {
        pendingGroup++;
      }
    });

    return { counts, pendingGroup, unsentResultCount, totalWillingDonors, totalNonDonors, totalWillingEligible };
  }, [members]);

  // Filtered members
  const filteredMembers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return members.filter((m) => {
      if (bloodGroupFilter !== 'all' && (m.bloodGroup || 'Pending') !== bloodGroupFilter) return false;
      if (campaignFilter !== 'all' && m.campaignId !== campaignFilter) return false;
      if (donorRoleFilter === 'donors' && !m.willingDonor) return false;
      if (donorRoleFilter === 'non_donors' && m.willingDonor) return false;
      if (onlyEligible && (!m.willingDonor || !isEligibleToDonate(m.lastDonatedDate))) return false;
      if (onlyUnsentResult && (m.resultSmsSent || !BLOOD_GROUPS.includes(m.bloodGroup))) return false;
      if (q) {
        const hay = `${m.name || ''} ${m.mobile || ''} ${m.address || ''} ${m.bloodGroup || ''} ${m.campaignName || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [members, bloodGroupFilter, campaignFilter, donorRoleFilter, onlyEligible, onlyUnsentResult, searchTerm]);

  const filteredCampaigns = useMemo(() => {
    if (campaignStatusFilter === 'all') return campaigns;
    return campaigns.filter((c) => getCampaignStatus(c) === campaignStatusFilter);
  }, [campaigns, campaignStatusFilter]);

  // Lab Mode matched participants (prioritizes exact last-4-digit mobile match!)
  const labMatches = useMemo(() => {
    const rawQ = normalizeDigitsToEnglish(labSearch).trim().toLowerCase();
    const digitsOnly = rawQ.replace(/[^0-9]/g, '');

    const pool = members.filter((m) => {
      if (labCampFilter !== 'all' && m.campaignId !== labCampFilter) return false;
      if (labOnlyPending && BLOOD_GROUPS.includes(m.bloodGroup)) return false;
      if (!rawQ) return true;
      const mob = String(m.mobile || '');
      if (digitsOnly.length >= 2 && mob.endsWith(digitsOnly)) return true;
      if (digitsOnly.length >= 3 && mob.includes(digitsOnly)) return true;
      const hay = `${m.name || ''} ${mob} ${m.address || ''}`.toLowerCase();
      return hay.includes(rawQ);
    });

    if (digitsOnly.length >= 2) {
      return [...pool].sort((a, b) => {
        const aEnds = String(a.mobile || '').endsWith(digitsOnly) ? 1 : 0;
        const bEnds = String(b.mobile || '').endsWith(digitsOnly) ? 1 : 0;
        return bEnds - aEnds;
      });
    }
    return pool;
  }, [members, labSearch, labOnlyPending, labCampFilter]);

  // SMS recipients based on selected smsMode
  const smsRecipients = useMemo(() => {
    let pool;
    if (smsMode === 'emergency') {
      pool = members.filter(
        (m) =>
          m.bloodGroup === emergencyGroup &&
          m.willingDonor &&
          isEligibleToDonate(m.lastDonatedDate) &&
          !m.smsOptOut
      );
    } else if (smsMode === 'result_batch') {
      pool = members.filter(
        (m) =>
          BLOOD_GROUPS.includes(m.bloodGroup) &&
          !m.resultSmsSent &&
          !m.smsOptOut &&
          (campaignFilter === 'all' || m.campaignId === campaignFilter)
      );
    } else {
      const base =
        selectedIds.size > 0
          ? filteredMembers.filter((m) => selectedIds.has(m.id))
          : filteredMembers;
      pool = base.filter((m) => !m.smsOptOut);
    }

    const seen = new Set();
    const unique = [];
    pool.forEach((m) => {
      const mob = normalizeBDMobile(m.mobile);
      if (!mob || seen.has(mob)) return;
      seen.add(mob);
      unique.push({ ...m, mobile: mob });
    });
    return unique;
  }, [smsMode, emergencyGroup, members, campaignFilter, filteredMembers, selectedIds]);

  const sampleRecipient = smsRecipients[0] || {
    name: 'মোঃ রফিকুল ইসলাম',
    bloodGroup: smsMode === 'emergency' ? emergencyGroup : 'B+',
    address: 'বাকলিয়া, চট্টগ্রাম',
    campaignName: campaigns[0]?.title || 'ব্লাড গ্রুপিং ক্যাম্পেইন',
  };
  const renderedPreview = renderSmsTemplate(smsMessage, sampleRecipient);
  const smsMetrics = analyzeSmsMetrics(renderedPreview);

  const importPreview = useMemo(
    () => parseCsvOrExcelText(importRawText, 'blood'),
    [importRawText]
  );

  // Switch SMS mode presets cleanly
  const switchSmsMode = (mode) => {
    setSmsMode(mode);
    setBulkSummary(null);
    if (mode === 'emergency') setSmsMessage(BLOOD_SMS_TEMPLATES.emergency_bn);
    else if (mode === 'result_batch') setSmsMessage(BLOOD_SMS_TEMPLATES.result_bn);
    else setSmsMessage(BLOOD_SMS_TEMPLATES.followup_bn);
  };

  // Handlers
  const handleSaveCampaign = async (e) => {
    e.preventDefault();
    if (campForm.title.trim().length < 3) {
      showToast('error', 'ব্লাড ক্যাম্পের নাম লিখুন');
      return;
    }
    setSavingCamp(true);
    try {
      const res = await saveCampaignRecord({ ...campForm, type: 'blood_grouping' }, hospitalId);
      setCampaigns((prev) => {
        const exists = prev.some((c) => c.id === res.campaign.id);
        return exists
          ? prev.map((c) => (c.id === res.campaign.id ? res.campaign : c))
          : [res.campaign, ...prev];
      });
      setCampModalOpen(false);
      showToast('success', 'ব্লাড গ্রুপিং ক্যাম্প সংরক্ষিত হয়েছে!');
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setSavingCamp(false);
    }
  };

  const handleDeleteCampaign = async (camp) => {
    if (!window.confirm(`"${camp.title}" ক্যাম্পটি ডিলিট করতে চান? (ডোনার তালিকা অক্ষত থাকবে)`)) return;
    try {
      await deleteCampaignRecord(camp.id, hospitalId);
      setCampaigns((prev) => prev.filter((c) => c.id !== camp.id));
      showToast('success', 'ব্লাড ক্যাম্প ডিলিট হয়েছে');
    } catch (err) {
      showToast('error', err.message);
    }
  };

  const handleQuickStatusChange = async (camp, nextStatus) => {
    setUpdatingStatusId(camp.id);
    try {
      const res = await updateCampaignStatus(camp.id, nextStatus, hospitalId);
      setCampaigns((prev) =>
        prev.map((c) =>
          c.id === camp.id ? { ...c, status: res.status, active: res.active } : c
        )
      );
      const meta = getCampaignStatusMeta(res.status);
      showToast('success', `ক্যাম্প স্ট্যাটাস "${meta.shortLabel}" করা হয়েছে`);
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setUpdatingStatusId('');
    }
  };

  const handleToggleDonor = async (member) => {
    setTogglingDonorId(member.id);
    try {
      const next = !member.willingDonor;
      await toggleBloodDonorStatus({ id: member.id, willingDonor: next, hospitalId });
      setMembers((prev) =>
        prev.map((m) => (m.id === member.id ? { ...m, willingDonor: next } : m))
      );
      showToast(
        'success',
        next
          ? `${member.name}-কে স্বেচ্ছায় রক্তদাতা (ডোনার) হিসেবে যুক্ত করা হয়েছে`
          : `${member.name}-কে ডোনার তালিকা থেকে সাধারণ সদস্যে রাখা হয়েছে`
      );
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setTogglingDonorId('');
    }
  };

  const handleMarkDonated = async (member) => {
    const today = getBDTodayString();
    if (
      !window.confirm(
        `${member.name} (${member.bloodGroup || ''}) কি আজ (${today}) রক্তদান করেছেন?\n\nআজকের তারিখ সেভ হলে আগামী ৯০ দিন তাঁকে জরুরি রক্তের অ্যালার্ট SMS পাঠানো হবে না।`
      )
    ) {
      return;
    }
    setMarkingDonatedId(member.id);
    try {
      const res = await markBloodDonationCompleted({ id: member.id, donatedDate: today, hospitalId });
      setMembers((prev) =>
        prev.map((m) =>
          m.id === member.id
            ? {
                ...m,
                willingDonor: true,
                lastDonatedDate: res.lastDonatedDate,
                donationCount: res.donationCount,
                donationHistory: res.donationHistory,
              }
            : m
        )
      );
      showToast(
        'success',
        `🩸 ${member.name}-এর রক্তদান (${today}) সংরক্ষিত হয়েছে! আগামী ৯০ দিন বিশ্রামে থাকবেন।`
      );
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setMarkingDonatedId('');
    }
  };

  const handleLabQuickAssignGroup = async (member, bloodGroup) => {
    const key = `${member.id}_${bloodGroup}`;
    setLabUpdatingKey(key);
    try {
      const camp = campaigns.find((c) => c.id === member.campaignId);
      const res = await quickUpdateBloodGroup({
        id: member.id,
        bloodGroup,
        sendResultSmsNow: labAutoSms,
        customSmsMessage: camp?.autoResultSmsTemplate || BLOOD_SMS_TEMPLATES.result_bn,
        hospitalId,
      });
      setMembers((prev) => prev.map((m) => (m.id === member.id ? res.member : m)));
      setLabRecentUpdates((prev) => [
        { ...res.member, smsSentNow: res.resultSmsSent, smsErrorNow: res.resultSmsError },
        ...prev.filter((x) => x.id !== member.id),
      ].slice(0, 8));
      showToast(
        res.resultSmsError ? 'error' : 'success',
        res.resultSmsSent
          ? `✅ ${member.name} → ${bloodGroup} সেভ ও রেজাল্ট SMS পাঠানো হয়েছে!`
          : labAutoSms && res.resultSmsError
          ? `${member.name} → ${bloodGroup} সেভ হয়েছে, তবে SMS যায়নি (${res.resultSmsError})`
          : `✅ ${member.name} → ${bloodGroup} সেভ করা হয়েছে!`
      );
      setLabSearch('');
      setTimeout(() => labSearchInputRef.current?.focus(), 60);
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setLabUpdatingKey('');
    }
  };

  const handleSaveCustomTemplate = async () => {
    if (newTplLabel.trim().length < 2) {
      showToast('error', 'টেমপ্লেটের নাম লিখুন (যেমন: জরুরি রক্তের অ্যালার্ট বাংলা)');
      return;
    }
    if (smsMessage.trim().length < 4) {
      showToast('error', 'আগে মেসেজ লিখুন');
      return;
    }
    setSavingTpl(true);
    try {
      const res = await saveCustomSmsTemplate({
        module: 'blood',
        label: newTplLabel.trim(),
        text: smsMessage.trim(),
        hospitalId,
      });
      setCustomTemplates((prev) => [res.template, ...prev.filter((t) => t.id !== res.template.id)]);
      setNewTplLabel('');
      setSaveTplOpen(false);
      showToast('success', `"${res.template.label}" টেমপ্লেট সেভ হয়েছে!`);
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setSavingTpl(false);
    }
  };

  const handleDeleteCustomTemplate = async (tpl) => {
    if (!window.confirm(`"${tpl.label}" টেমপ্লেটটি ডিলিট করতে চান?`)) return;
    try {
      await deleteCustomSmsTemplate(tpl.id, hospitalId);
      setCustomTemplates((prev) => prev.filter((t) => t.id !== tpl.id));
      showToast('success', 'টেমপ্লেট ডিলিট করা হয়েছে');
    } catch (err) {
      showToast('error', err.message);
    }
  };

  const handleSaveMember = async (e) => {
    e.preventDefault();
    const normMob = normalizeBDMobile(memberForm.mobile);
    if (!normMob) {
      showToast('error', 'সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন');
      return;
    }
    if (memberForm.name.trim().length < 2) {
      showToast('error', 'সদস্যের নাম লিখুন');
      return;
    }
    setSavingMember(true);
    try {
      const camp = campaigns.find((c) => c.id === memberForm.campaignId);
      const shouldSendResult = sendResultOnSave && BLOOD_GROUPS.includes(memberForm.bloodGroup);
      const res = await saveLeadRecord({
        module: 'blood',
        hospitalId,
        sendResultSmsNow: shouldSendResult,
        customSmsMessage: camp?.autoResultSmsTemplate || BLOOD_SMS_TEMPLATES.result_bn,
        lead: {
          ...memberForm,
          mobile: normMob,
          campaignId: memberForm.campaignId || 'manual',
          campaignName: camp?.title || 'সরাসরি ব্লাড এন্ট্রি',
        },
      });
      setMembers((prev) => {
        const exists = prev.some((m) => m.id === res.lead.id);
        return exists
          ? prev.map((m) => (m.id === res.lead.id ? res.lead : m))
          : [res.lead, ...prev];
      });
      setMemberModalOpen(false);
      if (shouldSendResult) {
        showToast(
          res.resultSmsSent ? 'success' : 'error',
          res.resultSmsSent
            ? `সংরক্ষিত ও ${res.lead.bloodGroup} রেজাল্ট SMS পাঠানো হয়েছে!`
            : `তথ্য সেভ হয়েছে, তবে SMS যায়নি: ${res.resultSmsError || 'Gateway error'}`
        );
      } else {
        showToast('success', res.isUpdate ? 'সদস্যের তথ্য আপডেট হয়েছে' : 'নতুন ব্লাড সদস্য যোগ হয়েছে');
      }
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setSavingMember(false);
    }
  };

  const handleSendSingleResultSms = async (member) => {
    if (!BLOOD_GROUPS.includes(member.bloodGroup)) {
      showToast('error', 'আগে সদস্যের ব্লাড গ্রুপ আপডেট করুন');
      return;
    }
    setSendingSingleId(member.id);
    try {
      const res = await sendSmsBatch({
        module: 'blood',
        hospitalId,
        markBloodResultSent: true,
        messageTemplate: BLOOD_SMS_TEMPLATES.result_bn,
        recipients: [
          {
            id: member.id,
            name: member.name,
            mobile: member.mobile,
            bloodGroup: member.bloodGroup,
            campaignName: member.campaignName,
          },
        ],
      });
      if (res.sentCount > 0) {
        const nowIso = new Date().toISOString();
        setMembers((prev) =>
          prev.map((m) => (m.id === member.id ? { ...m, resultSmsSent: true, resultSmsSentAt: nowIso } : m))
        );
        showToast('success', `${member.name}-কে ${member.bloodGroup} রেজাল্ট SMS পাঠানো হয়েছে!`);
      } else {
        showToast('error', `SMS ব্যর্থ: ${res.results?.[0]?.reason || 'Gateway error'}`);
      }
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setSendingSingleId('');
    }
  };

  const handleDeleteMembers = async (ids) => {
    if (!ids.length) return;
    if (!window.confirm(`${toBanglaNum(ids.length)} জন সদস্যের রেকর্ড ডিলিট করতে চান?`)) return;
    try {
      await deleteLeadRecords({ module: 'blood', ids, hospitalId });
      const idSet = new Set(ids);
      setMembers((prev) => prev.filter((m) => !idSet.has(m.id)));
      setSelectedIds(new Set());
      showToast('success', 'ডিলিট সম্পন্ন হয়েছে');
    } catch (err) {
      showToast('error', err.message);
    }
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setImportRawText(String(ev.target?.result || ''));
    reader.readAsText(file, 'UTF-8');
    e.target.value = '';
  };

  const handleConfirmImport = async () => {
    if (importPreview.validRows.length === 0) return;
    setImporting(true);
    setImportProgress({ done: 0, total: importPreview.validRows.length });
    try {
      const camp = campaigns.find((c) => c.id === importCampId);
      const res = await bulkImportLeads({
        module: 'blood',
        hospitalId,
        campaignId: importCampId || 'csv_import',
        campaignName: camp?.title || 'ব্লাড ক্যাম্প CSV',
        rows: importPreview.validRows,
        overwriteDuplicates: importOverwrite,
        onProgress: (done, total) => setImportProgress({ done, total }),
      });
      setImportModalOpen(false);
      setImportRawText('');
      showToast(
        'success',
        `ইমপোর্ট সম্পন্ন! নতুন: ${toBanglaNum(res.imported)}, আপডেট: ${toBanglaNum(res.updated)}, ডুপ্লিকেট বাদ: ${toBanglaNum(res.skipped)}`
      );
      await loadData();
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setImporting(false);
    }
  };

  const handleSendBulkBloodSms = async () => {
    if (!isAdmin) {
      showToast('error', 'বাল্ক SMS পাঠানোর জন্য Admin বা Sub-Admin অ্যাকাউন্ট প্রয়োজন।');
      return;
    }
    if (smsRecipients.length === 0) {
      showToast('error', 'পাঠানোর মতো কোনো প্রাপক নেই।');
      return;
    }
    const modeLabel =
      smsMode === 'emergency'
        ? `🚨 জরুরি ${emergencyGroup} রক্তের অ্যালার্ট`
        : smsMode === 'result_batch'
        ? '📩 বাকি সবার ব্লাড গ্রুপ রেজাল্ট SMS'
        : '📣 ব্লাড ক্যাম্প ফলো-আপ SMS';

    const scheduledDateTime =
      sendMode === 'schedule' && scheduleDate && scheduleTime
        ? `${scheduleDate} ${scheduleTime}:00`
        : '';

    const credits = smsMetrics.parts * smsRecipients.length;
    const schedLine = scheduledDateTime ? `\n⏰ শিডিউল সময়: ${scheduledDateTime}` : '\n⚡ এখনই পাঠানো হবে';
    if (
      !window.confirm(
        `${modeLabel}\nমোট প্রাপক: ${toBanglaNum(smsRecipients.length)} জন${schedLine}\nআনুমানিক খরচ: ~${toBanglaNum(credits)} SMS ক্রেডিট\n\nনিশ্চিত করুন?`
      )
    ) {
      return;
    }

    setSendingBulk(true);
    setBulkSummary(null);
    cancelBulkRef.current = false;

    const BATCH_SIZE = 20;
    let totalSent = 0;
    let totalFailed = 0;
    let processed = 0;
    const sentIdSet = new Set();

    setBulkProgress({ done: 0, total: smsRecipients.length, sent: 0, failed: 0 });

    try {
      for (let i = 0; i < smsRecipients.length; i += BATCH_SIZE) {
        if (cancelBulkRef.current) break;
        const batch = smsRecipients.slice(i, i + BATCH_SIZE).map((m) => ({
          id: m.id,
          name: m.name,
          age: m.age,
          mobile: m.mobile,
          address: m.address,
          bloodGroup: smsMode === 'emergency' ? emergencyGroup : m.bloodGroup,
          campaignName: m.campaignName,
        }));

        const res = await sendSmsBatch({
          module: 'blood',
          hospitalId,
          messageTemplate: smsMessage,
          markBloodResultSent: smsMode === 'result_batch',
          scheduledDateTime,
          recipients: batch,
        });

        totalSent += res.sentCount || 0;
        totalFailed += res.failedCount || 0;
        processed += batch.length;
        (res.results || []).forEach((r) => {
          if (r.sent && r.id) sentIdSet.add(r.id);
        });

        setBulkProgress({ done: processed, total: smsRecipients.length, sent: totalSent, failed: totalFailed });
      }

      if (smsMode === 'result_batch' && sentIdSet.size > 0) {
        const nowIso = new Date().toISOString();
        setMembers((prev) =>
          prev.map((m) => (sentIdSet.has(m.id) ? { ...m, resultSmsSent: true, resultSmsSentAt: nowIso } : m))
        );
      }

      const channelType =
        smsMode === 'emergency'
          ? 'blood_emergency'
          : smsMode === 'result_batch'
          ? 'blood_result'
          : 'blood_marketing';

      const logRes = await saveSmsCampaignLog(
        {
          channelType,
          campaignName: modeLabel,
          bloodGroupFilter: smsMode === 'emergency' ? emergencyGroup : bloodGroupFilter,
          filterSummary: modeLabel,
          message: smsMessage,
          encoding: smsMetrics.encoding,
          smsParts: smsMetrics.parts,
          totalRecipients: processed,
          sentCount: totalSent,
          failedCount: totalFailed,
          estimatedCredits: totalSent * Math.max(1, smsMetrics.parts),
          scheduledDateTime,
        },
        hospitalId
      ).catch(() => null);

      if (logRes?.log) setLogs((prev) => [logRes.log, ...prev]);

      setBulkSummary({ processed, totalSent, totalFailed, stopped: cancelBulkRef.current, scheduledDateTime });
      showToast(
        totalSent > 0 ? 'success' : 'error',
        `ব্লাড SMS ${scheduledDateTime ? 'শিডিউল' : 'সম্পন্ন'}! সফল: ${toBanglaNum(totalSent)} · ব্যর্থ: ${toBanglaNum(totalFailed)}`
      );
      if (totalSent > 0) checkBalance();
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setSendingBulk(false);
    }
  };

  const copyBloodLink = async (campId) => {
    const url = `${PUBLIC_ORIGIN}/blood-camp/${campId}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(campId);
      showToast('success', 'ব্লাড ক্যাম্প লিংক কপি হয়েছে!');
      setTimeout(() => setCopiedId(''), 2000);
    } catch {
      window.prompt('লিংকটি কপি করুন:', url);
    }
  };

  return (
    <div className="bcm-root">
      <style>{`
        .bcm-root {
          font-family: "Tiro Bangla", 'Hind Siliguri', 'Noto Sans Bengali', system-ui, sans-serif;
          color: #0f172a;
        }
        .bcm-hero {
          background: linear-gradient(135deg, #881337 0%, #be123c 60%, #9f1239 100%);
          border-radius: 16px;
          padding: 20px 24px;
          color: #fff;
          display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px;
          margin-bottom: 20px;
          box-shadow: 0 10px 28px -12px rgba(190, 18, 60, 0.48);
        }
        .bcm-hero h2 { margin: 0 0 4px; font-size: 21px; font-weight: 700; display: flex; align-items: center; gap: 8px; color: #ffffff !important; }
        .bcm-hero p { margin: 0; font-size: 13.5px; color: rgba(255,255,255,0.95) !important; }
        .bcm-card h3, .bcm-card h4, .bcm-modal h3 { color: #0f172a !important; }
        .bcm-close-btn { border: none; background: #f1f5f9; color: #334155 !important; border-radius: 8px; width: 32px; height: 32px; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
        .bcm-close-btn:hover { background: #e2e8f0; color: #0f172a !important; }
        .bcm-btn {
          display: inline-flex; align-items: center; justify-content: center; gap: 8px;
          min-height: 38px; padding: 8px 16px; border-radius: 10px; font-size: 13.5px; font-weight: 600;
          cursor: pointer; border: 1px solid transparent; transition: all 0.16s ease;
          font-family: inherit;
        }
        .bcm-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .bcm-btn-white { background: #fff; color: #881337 !important; }
        .bcm-btn-white:hover:not(:disabled) { background: #fff1f2; transform: translateY(-1px); }
        .bcm-btn-glass { background: rgba(255,255,255,0.18); color: #ffffff !important; border-color: rgba(255,255,255,0.35); }
        .bcm-btn-glass:hover:not(:disabled) { background: rgba(255,255,255,0.28); }
        .bcm-btn-crimson { background: #be123c; color: #ffffff !important; }
        .bcm-btn-crimson:hover:not(:disabled) { background: #9f1239; }
        .bcm-btn-navy { background: #12366a; color: #ffffff !important; }
        .bcm-btn-teal { background: #0d7c73; color: #ffffff !important; }
        .bcm-btn-outline { background: #fff; color: #1e293b !important; border-color: #cbd5e1; }
        .bcm-btn-outline:hover:not(:disabled) { background: #f8fafc; border-color: #94a3b8; }
        .bcm-btn-danger { background: #fee2e2; color: #991b1b !important; border-color: #fecaca; }
        .bcm-donor-pill {
          display: inline-flex; align-items: center; gap: 5px;
          padding: 5px 10px; border-radius: 999px; font-size: 12px; font-weight: 700;
          cursor: pointer; font-family: inherit; transition: all 0.15s ease;
        }
        .bcm-donor-pill.is-donor { background: #dcfce7; color: #166534 !important; border: 1.5px solid #86efac; }
        .bcm-donor-pill.is-donor:hover { background: #bbf7d0; }
        .bcm-donor-pill.not-donor { background: #ffffff; color: #9f1239 !important; border: 1.5px dashed #fda4af; }
        .bcm-donor-pill.not-donor:hover { background: #fff1f2; border-style: solid; }
        .bcm-role-tabs { display: inline-flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
        .bcm-role-tab {
          padding: 7px 13px; border-radius: 999px; border: 1.5px solid #cbd5e1;
          background: #fff; color: #334155 !important; font-size: 12.5px; font-weight: 700;
          cursor: pointer; font-family: inherit;
        }
        .bcm-role-tab.active { background: #881337; color: #ffffff !important; border-color: #881337; }
        .bcm-sms-meter-box {
          margin-top: 12px; background: #f8fafc; border: 1.5px solid #e2e8f0;
          border-radius: 12px; padding: 12px; color: #0f172a;
        }
        .bcm-sms-meter-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-top: 8px; }
        .bcm-sms-stat {
          background: #fff; border: 1px solid #e2e8f0; border-radius: 10px;
          padding: 8px 6px; text-align: center;
        }
        .bcm-sms-stat-lbl { font-size: 11px; color: #475569; font-weight: 600; }
        .bcm-sms-stat-val { font-size: 17px; font-weight: 800; color: #0f172a; margin-top: 2px; }
        .bcm-bg-grid {
          display: grid;
          grid-template-columns: repeat(8, minmax(0, 1fr));
          gap: 12px;
          margin-bottom: 20px;
          align-items: stretch;
        }
        .bcm-bg-card {
          background: #fff; border: 1.5px solid #e2e8f0; border-radius: 14px;
          padding: 12px 8px; height: 100%; display: flex; flex-direction: column;
          align-items: center; justify-content: center; gap: 4px;
          text-align: center; cursor: pointer;
          transition: all 0.16s ease;
        }
        .bcm-bg-card:hover { border-color: #fb7185; transform: translateY(-2px); }
        .bcm-bg-card.active {
          background: #fff1f2; border-color: #be123c;
          box-shadow: 0 6px 18px -6px rgba(190,18,60,0.35);
        }
        .bcm-bg-title { font-size: 20px; font-weight: 800; color: #be123c; font-family: 'Inter', sans-serif; }
        .bcm-bg-count { font-size: 13px; font-weight: 700; color: #0f172a; margin-top: 2px; }
        .bcm-bg-sub { font-size: 11px; color: #0d7c73; font-weight: 600; }
        .bcm-subtabs {
          display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 20px;
          background: #fff; padding: 4px; border-radius: 12px; border: 1px solid #e2e8f0;
        }
        .bcm-subtab {
          flex: 1; min-width: 145px; min-height: 40px; padding: 8px 16px; border-radius: 8px; border: none;
          background: transparent; color: #334155 !important; font-weight: 700; font-size: 13.5px;
          cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px;
          font-family: inherit;
        }
        .bcm-subtab.active { background: #be123c; color: #ffffff !important; box-shadow: 0 4px 12px rgba(190,18,60,0.28); }
        .bcm-card {
          background: #fff; border: 1px solid #e2e8f0; border-radius: 16px;
          padding: 20px; box-shadow: 0 4px 18px rgba(15,23,42,0.035);
          margin-bottom: 20px;
        }
        .bcm-input, .bcm-select, .bcm-textarea {
          min-height: 38px; padding: 8px 12px; border: 1.5px solid #cbd5e1; border-radius: 8px;
          font-size: 13.5px; font-family: inherit; background: #fff; color: #0f172a;
          outline: none; box-sizing: border-box;
        }
        .bcm-input:focus, .bcm-select:focus, .bcm-textarea:focus {
          border-color: #be123c; box-shadow: 0 0 0 3px rgba(190,18,60,0.12);
        }
        .bcm-table-wrap { overflow-x: auto; border-radius: 12px; border: 1px solid #e2e8f0; }
        .bcm-table { width: 100%; border-collapse: collapse; min-width: 820px; font-size: 13.5px; }
        .bcm-table th {
          background: #fff1f2; color: #881337; font-weight: 700; text-align: left;
          padding: 12px; border-bottom: 1.5px solid #fecdd3; font-size: 12.5px;
        }
        .bcm-table td { padding: 12px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
        .bcm-mobile-list { display: none; }
        .bcm-sms-grid { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.95fr); gap: 20px; align-items: start; }
        .bcm-modal-overlay {
          position: fixed; inset: 0; background: rgba(15,23,42,0.48); z-index: 9999;
          display: flex; align-items: center; justify-content: center; padding: 16px;
          backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
        }
        .bcm-modal {
          background: rgba(255,255,255,0.95); backdrop-filter: blur(22px) saturate(185%);
          -webkit-backdrop-filter: blur(22px) saturate(185%);
          border: 1px solid rgba(255,255,255,0.88);
          border-radius: 20px; width: 100%; max-width: 580px;
          max-height: 90vh; overflow-y: auto; padding: 22px 24px;
          box-shadow: 0 28px 68px rgba(15,23,42,0.30), inset 0 1px 0 #ffffff;
        }
        @media (max-width: 960px) {
          .bcm-bg-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
          .bcm-sms-grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 640px) {
          .bcm-hero { padding: 16px; }
          .bcm-card { padding: 14px; }
          .bcm-table-wrap { display: none; }
          .bcm-mobile-list { display: flex; flex-direction: column; gap: 10px; }
          .bcm-subtab { min-width: 46%; font-size: 12.5px; padding: 9px 10px; }
        }
      `}</style>

      {/* Toast */}
      {toast && (
        <div
          style={{
            position: 'fixed', bottom: 24, right: 24, zIndex: 10001,
            background: toast.type === 'success' ? 'rgba(6, 95, 70, 0.88)' : 'rgba(153, 27, 27, 0.88)',
            backdropFilter: 'blur(18px) saturate(180%)', WebkitBackdropFilter: 'blur(18px) saturate(180%)',
            border: '1px solid rgba(255,255,255,0.24)',
            color: '#fff', padding: '12px 18px', borderRadius: 999,
            boxShadow: '0 14px 34px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.28)',
            display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 600, maxWidth: '90vw',
          }}
        >
          {toast.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Hero Header */}
      <div className="bcm-hero">
        <div>
          <h2>
            <Droplets size={23} /> ব্লাড গ্রুপিং ক্যাম্পেইন ও ডোনার ব্যাংক
          </h2>
          <p>
            সাধারণ মার্কেটিং থেকে সম্পূর্ণ আলাদা ব্লাড গ্রুপিং রেকর্ড, অটো রেজাল্ট SMS, ডিজিটাল ব্লাড কার্ড এবং জরুরি রক্তের অ্যালার্ট সিস্টেম।
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button
            type="button"
            className="bcm-btn bcm-btn-white"
            onClick={() => {
              setMemberForm({
                id: '', name: '', age: '', gender: 'male', mobile: '', address: '',
                bloodGroup: 'B+', willingDonor: false, lastDonatedDate: '',
                campaignId: campaigns[0]?.id || 'manual', notes: '',
              });
              setSendResultOnSave(true);
              setMemberModalOpen(true);
            }}
          >
            <Plus size={16} /> নতুন ব্লাড এন্ট্রি
          </button>
          <button
            type="button"
            className="bcm-btn bcm-btn-glass"
            onClick={() => {
              setCampForm({
                id: '', title: '', date: getBDTodayString(), venue: 'বাকলিয়া, চট্টগ্রাম',
                description: 'ফ্রি ব্লাড গ্রুপিং ও রক্তদাতা নিবন্ধন ক্যাম্পেইন।',
                status: 'ongoing', autoResultSms: true, autoResultSmsTemplate: BLOOD_SMS_TEMPLATES.result_bn,
              });
              setCampModalOpen(true);
            }}
          >
            <QrCode size={16} /> নতুন ব্লাড ক্যাম্প + QR
          </button>
          <button
            type="button"
            className="bcm-btn bcm-btn-glass"
            onClick={() => {
              setImportCampId(campaigns[0]?.id || 'manual');
              setImportModalOpen(true);
            }}
          >
            <Upload size={16} /> Excel / CSV
          </button>
          <button type="button" className="bcm-btn bcm-btn-glass" onClick={loadData} disabled={loading}>
            <RefreshCw size={15} />
          </button>
        </div>
      </div>

      {!smsGatewayReady && (
        <div style={{ background: '#fffbeb', border: '1px solid #fcd34d', color: '#92400e', borderRadius: 12, padding: '11px 15px', marginBottom: 14, fontSize: 13.5 }}>
          ⚠️ <code>AUTOMAS_API_KEY</code> কনফিগার করা না থাকলে রেজাল্ট ও জরুরি অ্যালার্ট SMS যাবে না।
        </div>
      )}

      {error && (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', borderRadius: 12, padding: '11px 15px', marginBottom: 14, fontSize: 13.5 }}>
          ⚠️ {error}
        </div>
      )}

      {/* 8 Blood Group Interactive Matrix */}
      <div className="bcm-bg-grid">
        {BLOOD_GROUPS.map((bg) => {
          const stat = bloodStats.counts[bg] || { total: 0, eligibleDonors: 0 };
          const active = bloodGroupFilter === bg;
          return (
            <button
              key={bg}
              type="button"
              className={`bcm-bg-card ${active ? 'active' : ''}`}
              onClick={() => {
                setBloodGroupFilter(active ? 'all' : bg);
                setSubTab('members');
              }}
            >
              <div className="bcm-bg-title">{bg}</div>
              <div className="bcm-bg-count">{toBanglaNum(stat.total)} জন</div>
              <div className="bcm-bg-sub">যোগ্য ডোনার: {toBanglaNum(stat.eligibleDonors)}</div>
            </button>
          );
        })}
      </div>

      {/* Sub Tabs */}
      <div className="bcm-subtabs">
        <button type="button" className={`bcm-subtab ${subTab === 'members' ? 'active' : ''}`} onClick={() => setSubTab('members')}>
          <HeartHandshake size={16} /> ডোনার ও সদস্য ({toBanglaNum(members.length)})
        </button>
        <button
          type="button"
          className={`bcm-subtab ${subTab === 'lab_mode' ? 'active' : ''}`}
          onClick={() => {
            setSubTab('lab_mode');
            setTimeout(() => labSearchInputRef.current?.focus(), 80);
          }}
        >
          <FlaskConical size={16} /> ল্যাব কুইক-আপডেট
          {bloodStats.pendingGroup > 0 && (
            <span style={{ background: '#fef08a', color: '#854d0e', padding: '1px 7px', borderRadius: 999, fontSize: 11, fontWeight: 800 }}>
              {toBanglaNum(bloodStats.pendingGroup)}
            </span>
          )}
        </button>
        <button type="button" className={`bcm-subtab ${subTab === 'campaigns' ? 'active' : ''}`} onClick={() => setSubTab('campaigns')}>
          <QrCode size={16} /> ব্লাড ক্যাম্প ও QR ({toBanglaNum(campaigns.length)})
        </button>
        <button type="button" className={`bcm-subtab ${subTab === 'sms' ? 'active' : ''}`} onClick={() => setSubTab('sms')}>
          <Siren size={16} /> জরুরি অ্যালার্ট ও SMS
          {bloodStats.unsentResultCount > 0 && (
            <span style={{ background: '#fef08a', color: '#854d0e', padding: '1px 7px', borderRadius: 999, fontSize: 11, fontWeight: 800 }}>
              {toBanglaNum(bloodStats.unsentResultCount)}
            </span>
          )}
        </button>
        <button type="button" className={`bcm-subtab ${subTab === 'logs' ? 'active' : ''}`} onClick={() => setSubTab('logs')}>
          <History size={16} /> SMS লগ ({toBanglaNum(logs.length)})
        </button>
      </div>

      {loading ? (
        <div className="bcm-card" style={{ textAlign: 'center', padding: 48, color: '#64748b' }}>লোড হচ্ছে...</div>
      ) : (
        <>
          {/* ================= TAB 1: BLOOD MEMBERS & DONOR BANK ================= */}
          {subTab === 'members' && (
            <div className="bcm-card">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', background: '#fff1f2', padding: '12px 14px', borderRadius: 12, border: '1px solid #fecdd3', marginBottom: 14 }}>
                <div style={{ flex: '1 1 210px', position: 'relative' }}>
                  <Search size={16} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: '#9f1239' }} />
                  <input
                    type="text"
                    className="bcm-input"
                    style={{ width: '100%', paddingLeft: 34 }}
                    placeholder="নাম, মোবাইল, ঠিকানা বা ব্লাড গ্রুপ খুঁজুন..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>

                <select className="bcm-select" value={bloodGroupFilter} onChange={(e) => setBloodGroupFilter(e.target.value)}>
                  <option value="all">সব ব্লাড গ্রুপ</option>
                  {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>{bg}</option>)}
                  <option value="Pending">পরীক্ষা বাকি ({toBanglaNum(bloodStats.pendingGroup)})</option>
                </select>

                <select className="bcm-select" value={campaignFilter} onChange={(e) => setCampaignFilter(e.target.value)}>
                  <option value="all">সব ব্লাড ক্যাম্প</option>
                  {campaigns.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                  <option value="manual">সরাসরি এন্ট্রি</option>
                </select>

                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: '#1e293b', cursor: 'pointer' }}>
                  <input type="checkbox" checked={onlyEligible} onChange={(e) => setOnlyEligible(e.target.checked)} />
                  রক্তদানে যোগ্য (৯০+ দিন)
                </label>

                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: '#1e293b', cursor: 'pointer' }}>
                  <input type="checkbox" checked={onlyUnsentResult} onChange={(e) => setOnlyUnsentResult(e.target.checked)} />
                  রেজাল্ট SMS বাকি
                </label>
              </div>

              {/* Separate Donor vs Non-Donor Filter Tabs */}
              <div className="bcm-role-tabs">
                <button
                  type="button"
                  className={`bcm-role-tab ${donorRoleFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setDonorRoleFilter('all')}
                >
                  সব নিবন্ধিত ({toBanglaNum(members.length)})
                </button>
                <button
                  type="button"
                  className={`bcm-role-tab ${donorRoleFilter === 'donors' ? 'active' : ''}`}
                  onClick={() => setDonorRoleFilter('donors')}
                >
                  🩸 শুধুমাত্র ডোনার ({toBanglaNum(bloodStats.totalWillingDonors)})
                </button>
                <button
                  type="button"
                  className={`bcm-role-tab ${donorRoleFilter === 'non_donors' ? 'active' : ''}`}
                  onClick={() => setDonorRoleFilter('non_donors')}
                >
                  👤 সাধারণ সদস্য / ডোনার নয় ({toBanglaNum(bloodStats.totalNonDonors)})
                </button>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <div style={{ fontSize: 13.5, color: '#334155' }}>
                  প্রদর্শিত: <strong style={{ color: '#0f172a' }}>{toBanglaNum(filteredMembers.length)}</strong> জন · চিহ্নিত ডোনার:{' '}
                  <strong style={{ color: '#be123c' }}>{toBanglaNum(bloodStats.totalWillingDonors)}</strong> জন (যোগ্য: {toBanglaNum(bloodStats.totalWillingEligible)})
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {bloodStats.unsentResultCount > 0 && (
                    <button
                      type="button"
                      className="bcm-btn bcm-btn-crimson"
                      onClick={() => {
                        switchSmsMode('result_batch');
                        setSubTab('sms');
                      }}
                    >
                      <Send size={14} /> বাকি রেজাল্ট SMS পাঠান ({toBanglaNum(bloodStats.unsentResultCount)})
                    </button>
                  )}
                  <button
                    type="button"
                    className="bcm-btn bcm-btn-outline"
                    disabled={filteredMembers.length === 0}
                    onClick={() =>
                      exportLeadsToCsv(
                        filteredMembers,
                        'blood',
                        `alafiyah-blood-bank-${getBDTodayString()}.csv`
                      )
                    }
                  >
                    <Download size={14} /> CSV এক্সপোর্ট
                  </button>
                </div>
              </div>

              {filteredMembers.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 40, background: '#fff1f2', borderRadius: 12, color: '#881337' }}>
                  <Droplets size={34} style={{ opacity: 0.45, marginBottom: 8 }} />
                  <p style={{ margin: '0 0 12px', fontWeight: 600 }}>কোনো ব্লাড গ্রুপিং রেকর্ড পাওয়া যায়নি</p>
                  <button
                    type="button"
                    className="bcm-btn bcm-btn-crimson"
                    onClick={() => {
                      setMemberForm({
                        id: '', name: '', age: '', gender: 'male', mobile: '', address: '',
                        bloodGroup: 'B+', willingDonor: false, lastDonatedDate: '',
                        campaignId: campaigns[0]?.id || 'manual', notes: '',
                      });
                      setMemberModalOpen(true);
                    }}
                  >
                    <Plus size={15} /> প্রথম ব্লাড এন্ট্রি দিন
                  </button>
                </div>
              ) : (
                <>
                  {/* Desktop Table */}
                  <div className="bcm-table-wrap">
                    <table className="bcm-table">
                      <thead>
                        <tr>
                          <th>গ্রুপ</th>
                          <th>নাম ও বয়স</th>
                          <th>মোবাইল ও ঠিকানা</th>
                          <th>ডোনার সিলেকশন (১ ক্লিক)</th>
                          <th>ক্যাম্পেইন</th>
                          <th>রেজাল্ট SMS</th>
                          <th style={{ textAlign: 'right' }}>কুইক অ্যাকশন</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredMembers.slice(0, 300).map((m) => {
                          const eligible = m.willingDonor && isEligibleToDonate(m.lastDonatedDate);
                          const hasKnownGroup = BLOOD_GROUPS.includes(m.bloodGroup);
                          return (
                            <tr key={m.id}>
                              <td>
                                <span
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    minWidth: 46,
                                    padding: '5px 10px',
                                    borderRadius: 10,
                                    fontWeight: 800,
                                    fontSize: 15,
                                    fontFamily: 'Inter, sans-serif',
                                    background: hasKnownGroup ? '#be123c' : '#e2e8f0',
                                    color: hasKnownGroup ? '#fff' : '#475569',
                                  }}
                                >
                                  {hasKnownGroup ? m.bloodGroup : 'বাকি'}
                                </span>
                              </td>
                              <td>
                                <div style={{ fontWeight: 700, color: '#0f172a' }}>{m.name}</div>
                                <div style={{ fontSize: 12, color: '#64748b' }}>
                                  {m.age !== '' && m.age !== undefined ? `${toBanglaNum(m.age)} বছর` : '—'}
                                  {m.gender === 'male' ? ' · পুরুষ' : m.gender === 'female' ? ' · নারী' : ''}
                                </div>
                              </td>
                              <td>
                                <a href={`tel:${m.mobile}`} style={{ fontWeight: 700, color: '#12366a', textDecoration: 'none', fontFamily: 'Inter, sans-serif' }}>
                                  {m.mobile}
                                </a>
                                <div style={{ fontSize: 12, color: '#475569', maxWidth: 210 }}>{m.address || '—'}</div>
                              </td>
                              <td>
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 5 }}>
                                  <button
                                    type="button"
                                    disabled={togglingDonorId === m.id}
                                    className={`bcm-donor-pill ${m.willingDonor ? 'is-donor' : 'not-donor'}`}
                                    onClick={() => handleToggleDonor(m)}
                                    title={m.willingDonor ? 'ক্লিক করে ডোনার তালিকা থেকে সরান' : 'ক্লিক করে ডোনার হিসেবে সিলেক্ট করুন'}
                                  >
                                    {togglingDonorId === m.id
                                      ? '...'
                                      : m.willingDonor
                                      ? '🩸 ডোনার (সিলেক্টেড)'
                                      : '+ ডোনার করুন'}
                                  </button>

                                  {m.willingDonor && eligible && (
                                    <button
                                      type="button"
                                      disabled={markingDonatedId === m.id}
                                      onClick={() => handleMarkDonated(m)}
                                      style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: 4,
                                        padding: '4px 9px',
                                        borderRadius: 8,
                                        border: '1px solid #0d7c73',
                                        background: '#f0faf9',
                                        color: '#0f766e',
                                        fontSize: 11.5,
                                        fontWeight: 700,
                                        cursor: 'pointer',
                                        fontFamily: 'inherit',
                                      }}
                                    >
                                      <Heart size={12} /> {markingDonatedId === m.id ? 'সেভ হচ্ছে...' : 'রক্তদান সম্পন্ন'}
                                    </button>
                                  )}

                                  {m.willingDonor && !eligible && (
                                    <span style={{ fontSize: 11.5, color: '#92400e', background: '#fef3c7', padding: '2px 8px', borderRadius: 999, fontWeight: 700 }}>
                                      বিশ্রামে · আর {toBanglaNum(getDaysUntilEligible(m.lastDonatedDate))} দিন বাকি
                                    </span>
                                  )}

                                  {(m.donationCount || 0) > 0 && (
                                    <span style={{ fontSize: 11, color: '#475569', fontWeight: 600 }}>
                                      মোট রক্তদান: {toBanglaNum(m.donationCount)} বার
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td>
                                <span style={{ fontSize: 12.5, color: '#334155', fontWeight: 600 }}>
                                  {m.campaignName || 'সরাসরি'}
                                </span>
                              </td>
                              <td>
                                {m.resultSmsSent ? (
                                  <span style={{ color: '#065f46', fontSize: 12, fontWeight: 700 }}>✓ পাঠানো হয়েছে</span>
                                ) : hasKnownGroup ? (
                                  <button
                                    type="button"
                                    className="bcm-btn bcm-btn-crimson"
                                    style={{ padding: '4px 10px', fontSize: 12 }}
                                    disabled={sendingSingleId === m.id}
                                    onClick={() => handleSendSingleResultSms(m)}
                                  >
                                    <Send size={12} /> {sendingSingleId === m.id ? '...' : 'রেজাল্ট SMS'}
                                  </button>
                                ) : (
                                  <span style={{ fontSize: 12, color: '#94a3b8' }}>গ্রুপ বাকি</span>
                                )}
                              </td>
                              <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                                {hasKnownGroup && (
                                  <button
                                    type="button"
                                    title="ডিজিটাল ব্লাড গ্রুপ কার্ড (PNG)"
                                    onClick={() => downloadBloodGroupCardPng(m)}
                                    style={{ padding: '5px 8px', marginRight: 5, borderRadius: 7, border: '1px solid #fecdd3', background: '#fff1f2', cursor: 'pointer', color: '#be123c' }}
                                  >
                                    <CreditCard size={14} />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  title="এডিট / ব্লাড গ্রুপ আপডেট"
                                  onClick={() => {
                                    setMemberForm({
                                      id: m.id,
                                      name: m.name || '',
                                      age: m.age ?? '',
                                      gender: m.gender || 'male',
                                      mobile: m.mobile || '',
                                      address: m.address || '',
                                      bloodGroup: m.bloodGroup || 'Pending',
                                      willingDonor: Boolean(m.willingDonor),
                                      lastDonatedDate: m.lastDonatedDate || '',
                                      campaignId: m.campaignId || 'manual',
                                      notes: m.notes || '',
                                    });
                                    setSendResultOnSave(!m.resultSmsSent);
                                    setMemberModalOpen(true);
                                  }}
                                  style={{ padding: '5px 8px', marginRight: 5, borderRadius: 7, border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer', color: '#12366a' }}
                                >
                                  <Edit3 size={14} />
                                </button>
                                <button
                                  type="button"
                                  title="ডিলিট"
                                  onClick={() => handleDeleteMembers([m.id])}
                                  style={{ padding: '5px 8px', borderRadius: 7, border: '1px solid #fecaca', background: '#fef2f2', cursor: 'pointer', color: '#dc2626' }}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Cards */}
                  <div className="bcm-mobile-list">
                    {filteredMembers.slice(0, 150).map((m) => {
                      const hasKnownGroup = BLOOD_GROUPS.includes(m.bloodGroup);
                      return (
                        <div key={m.id} style={{ border: '1px solid #fecdd3', borderRadius: 13, padding: 13, background: '#fff' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                            <div>
                              <div style={{ fontWeight: 700, fontSize: 15 }}>{m.name}</div>
                              <div style={{ fontSize: 12, color: '#64748b' }}>
                                {m.age !== '' ? `${toBanglaNum(m.age)} বছর` : '—'} · {m.campaignName || 'ব্লাড ক্যাম্প'}
                              </div>
                            </div>
                            <span
                              style={{
                                background: hasKnownGroup ? '#be123c' : '#e2e8f0',
                                color: hasKnownGroup ? '#fff' : '#475569',
                                fontWeight: 800,
                                fontSize: 16,
                                padding: '5px 12px',
                                borderRadius: 10,
                                fontFamily: 'Inter, sans-serif',
                              }}
                            >
                              {hasKnownGroup ? m.bloodGroup : 'বাকি'}
                            </span>
                          </div>
                          <div style={{ marginTop: 8, fontSize: 13, display: 'flex', flexDirection: 'column', gap: 4 }}>
                            <a href={`tel:${m.mobile}`} style={{ color: '#12366a', fontWeight: 700, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                              <Phone size={13} /> {m.mobile}
                            </a>
                            <div style={{ color: '#475569', display: 'flex', alignItems: 'center', gap: 6 }}>
                              <MapPin size={13} /> {m.address || '—'}
                            </div>
                          </div>
                          <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              disabled={togglingDonorId === m.id}
                              className={`bcm-donor-pill ${m.willingDonor ? 'is-donor' : 'not-donor'}`}
                              onClick={() => handleToggleDonor(m)}
                            >
                              {togglingDonorId === m.id ? '...' : m.willingDonor ? '🩸 ডোনার ✓' : '+ ডোনার করুন'}
                            </button>
                            {m.willingDonor && isEligibleToDonate(m.lastDonatedDate) && (
                              <button
                                type="button"
                                disabled={markingDonatedId === m.id}
                                className="bcm-btn bcm-btn-teal"
                                style={{ padding: '6px 10px', fontSize: 12 }}
                                onClick={() => handleMarkDonated(m)}
                              >
                                <Heart size={12} /> রক্তদান সম্পন্ন
                              </button>
                            )}
                            {hasKnownGroup && !m.resultSmsSent && (
                              <button
                                type="button"
                                className="bcm-btn bcm-btn-crimson"
                                style={{ flex: 1, padding: '7px 10px', fontSize: 12 }}
                                onClick={() => handleSendSingleResultSms(m)}
                              >
                                <Send size={13} /> রেজাল্ট SMS
                              </button>
                            )}
                            {hasKnownGroup && (
                              <button
                                type="button"
                                className="bcm-btn bcm-btn-outline"
                                style={{ flex: 1, padding: '7px 10px', fontSize: 12 }}
                                onClick={() => downloadBloodGroupCardPng(m)}
                              >
                                <CreditCard size={13} /> ব্লাড কার্ড
                              </button>
                            )}
                            <button
                              type="button"
                              className="bcm-btn bcm-btn-outline"
                              style={{ padding: '7px 10px', fontSize: 12 }}
                              onClick={() => {
                                setMemberForm({
                                  id: m.id, name: m.name || '', age: m.age ?? '', gender: m.gender || 'male',
                                  mobile: m.mobile || '', address: m.address || '', bloodGroup: m.bloodGroup || 'Pending',
                                  willingDonor: Boolean(m.willingDonor), lastDonatedDate: m.lastDonatedDate || '',
                                  campaignId: m.campaignId || 'manual', notes: m.notes || '',
                                });
                                setSendResultOnSave(!m.resultSmsSent);
                                setMemberModalOpen(true);
                              }}
                            >
                              <Edit3 size={13} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          {/* ================= TAB 1B: LAB MODE (QUICK BLOOD GROUP UPDATE) ================= */}
          {subTab === 'lab_mode' && (
            <div className="bcm-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: 18, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <FlaskConical size={20} color="#be123c" /> ল্যাব কুইক-আপডেট মোড (পেন্ডিং ব্লাড গ্রুপ এন্ট্রি)
                  </h3>
                  <p style={{ margin: '4px 0 0', fontSize: 13, color: '#475569' }}>
                    ক্যাম্পে আগে রেজিস্ট্রেশন করা ব্যক্তির মোবাইল নম্বরের শেষ ৪ সংখ্যা বা নাম লিখুন → ১ ক্লিকে ব্লাড গ্রুপ বসিয়ে সাথে সাথেই রেজাল্ট SMS পাঠান!
                  </p>
                </div>
                <span style={{ background: '#fff1f2', color: '#881337', border: '1px solid #fecdd3', padding: '5px 12px', borderRadius: 999, fontSize: 12.5, fontWeight: 700 }}>
                  পেন্ডিং বাকি: {toBanglaNum(bloodStats.pendingGroup)} জন
                </span>
              </div>

              {/* Lab Search & Controls */}
              <div style={{ background: '#fff1f2', border: '1.5px solid #fecdd3', borderRadius: 14, padding: 14, marginBottom: 16 }}>
                <div style={{ position: 'relative', marginBottom: 10 }}>
                  <Search size={20} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#be123c' }} />
                  <input
                    ref={labSearchInputRef}
                    type="text"
                    className="bcm-input"
                    style={{ width: '100%', padding: '13px 14px 13px 44px', fontSize: 16, fontWeight: 700, borderRadius: 12 }}
                    placeholder="মোবাইলের শেষ ৪ সংখ্যা লিখুন (যেমন: 5678 বা ৫৬৭৮) অথবা নাম..."
                    value={labSearch}
                    onChange={(e) => setLabSearch(e.target.value)}
                  />
                  {labSearch && (
                    <button
                      type="button"
                      onClick={() => { setLabSearch(''); labSearchInputRef.current?.focus(); }}
                      className="bcm-close-btn"
                      style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)' }}
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
                  <select className="bcm-select" value={labCampFilter} onChange={(e) => setLabCampFilter(e.target.value)}>
                    <option value="all">সব ব্লাড ক্যাম্প</option>
                    {campaigns.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                  </select>

                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13.5, fontWeight: 700, color: '#0f172a', cursor: 'pointer' }}>
                    <input type="checkbox" checked={labOnlyPending} onChange={(e) => setLabOnlyPending(e.target.checked)} />
                    শুধু পেন্ডিং (ব্লাড গ্রুপ বাকি)
                  </label>

                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13.5, fontWeight: 700, color: '#065f46', cursor: 'pointer' }}>
                    <input type="checkbox" checked={labAutoSms} onChange={(e) => setLabAutoSms(e.target.checked)} />
                    ✅ গ্রুপ বসালেই সাথে সাথে অটো রেজাল্ট SMS পাঠান
                  </label>
                </div>
              </div>

              {/* Matching Participant Cards with 8 One-Tap Blood Group Buttons */}
              {labMatches.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 34, background: '#f8fafc', borderRadius: 12, color: '#475569', fontWeight: 600 }}>
                  {labOnlyPending && !labSearch
                    ? '🎉 দারুণ! কোনো পেন্ডিং ব্লাড গ্রুপ বাকি নেই।'
                    : `"${labSearch}" এর সাথে মিলে এমন কোনো সদস্য পাওয়া যায়নি।`}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {labMatches.slice(0, 25).map((m) => {
                    const mobStr = String(m.mobile || '');
                    const mobHead = mobStr.slice(0, -4);
                    const mobTail = mobStr.slice(-4);
                    const hasGroup = BLOOD_GROUPS.includes(m.bloodGroup);
                    return (
                      <div
                        key={m.id}
                        style={{
                          border: '1.5px solid #e2e8f0',
                          borderRadius: 14,
                          padding: 14,
                          background: '#fff',
                          boxShadow: '0 4px 12px rgba(15,23,42,0.03)',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                          <div>
                            <div style={{ fontSize: 16.5, fontWeight: 800, color: '#0f172a' }}>
                              {m.name}{' '}
                              <span style={{ fontSize: 13, fontWeight: 600, color: '#475569' }}>
                                ({m.age !== '' && m.age !== undefined ? `${toBanglaNum(m.age)} বছর` : 'বয়স নেই'})
                              </span>
                            </div>
                            <div style={{ fontSize: 13.5, color: '#334155', marginTop: 2 }}>
                              📱 <span style={{ fontFamily: 'Inter, sans-serif' }}>{mobHead}</span>
                              <strong style={{ fontFamily: 'Inter, sans-serif', background: '#fef08a', color: '#0f172a', padding: '1px 5px', borderRadius: 5 }}>{mobTail}</strong>
                              <span style={{ marginLeft: 8, color: '#475569' }}>· {m.address || '—'} · {m.campaignName || 'ব্লাড ক্যাম্প'}</span>
                            </div>
                          </div>
                          <span
                            style={{
                              background: hasGroup ? '#be123c' : '#fef3c7',
                              color: hasGroup ? '#fff' : '#92400e',
                              padding: '4px 12px',
                              borderRadius: 999,
                              fontSize: 12.5,
                              fontWeight: 800,
                            }}
                          >
                            {hasGroup ? `বর্তমান: ${m.bloodGroup}` : '⏳ পেন্ডিং'}
                          </span>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(74px, 1fr))', gap: 7 }}>
                          {BLOOD_GROUPS.map((bg) => {
                            const busy = labUpdatingKey === `${m.id}_${bg}`;
                            const isCur = m.bloodGroup === bg;
                            return (
                              <button
                                key={bg}
                                type="button"
                                disabled={Boolean(labUpdatingKey)}
                                onClick={() => handleLabQuickAssignGroup(m, bg)}
                                style={{
                                  padding: '10px 6px',
                                  borderRadius: 10,
                                  border: isCur ? '2px solid #065f46' : '1.5px solid #fda4af',
                                  background: busy ? '#0d7c73' : isCur ? '#dcfce7' : '#fff1f2',
                                  color: busy ? '#ffffff' : isCur ? '#065f46' : '#9f1239',
                                  fontSize: 15,
                                  fontWeight: 800,
                                  cursor: labUpdatingKey ? 'wait' : 'pointer',
                                  fontFamily: 'Inter, sans-serif',
                                }}
                              >
                                {busy ? '...' : bg}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Recent Quick Updates Strip */}
              {labRecentUpdates.length > 0 && (
                <div style={{ marginTop: 18, padding: 14, borderRadius: 12, background: '#ecfdf5', border: '1px solid #a7f3d0' }}>
                  <div style={{ fontSize: 13.5, fontWeight: 800, color: '#065f46', marginBottom: 8 }}>
                    ✅ সদ্য আপডেট করা ব্লাড গ্রুপ ({toBanglaNum(labRecentUpdates.length)} জন)
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {labRecentUpdates.map((item) => (
                      <div
                        key={item.id}
                        style={{
                          background: '#fff',
                          border: '1px solid #a7f3d0',
                          borderRadius: 10,
                          padding: '6px 10px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 8,
                          fontSize: 12.5,
                        }}
                      >
                        <strong style={{ color: '#0f172a' }}>{item.name}</strong>
                        <span style={{ background: '#be123c', color: '#fff', padding: '1px 7px', borderRadius: 6, fontWeight: 800, fontFamily: 'Inter, sans-serif' }}>
                          {item.bloodGroup}
                        </span>
                        <span style={{ color: item.smsSentNow ? '#065f46' : '#64748b', fontWeight: 700 }}>
                          {item.smsSentNow ? 'SMS ✓' : 'সেভ ✓'}
                        </span>
                        <button
                          type="button"
                          title="ডিজিটাল ব্লাড কার্ড ডাউনলোড"
                          onClick={() => downloadBloodGroupCardPng(item)}
                          style={{ border: '1px solid #fecdd3', background: '#fff1f2', color: '#be123c', borderRadius: 6, padding: '3px 6px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}
                        >
                          <CreditCard size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= TAB 2: BLOOD CAMPAIGNS & QR ================= */}
          {subTab === 'campaigns' && (
            <div className="bcm-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: 17 }}>ব্লাড গ্রুপিং ক্যাম্প ও পাবলিক QR ফর্ম</h3>
                  <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748b' }}>
                    ক্যাম্পে QR কোড বসিয়ে দিন — ফর্ম পূরণ করে ব্লাড গ্রুপ দিলে অটোমেটিক অংশগ্রহণকারীর মোবাইলে রেজাল্ট SMS চলে যাবে!
                  </p>
                </div>
                <button
                  type="button"
                  className="bcm-btn bcm-btn-crimson"
                  onClick={() => {
                    setCampForm({
                      id: '', title: '', date: getBDTodayString(), venue: 'বাকলিয়া, চট্টগ্রাম',
                      description: 'ফ্রি ব্লাড গ্রুপিং ও রক্তদাতা নিবন্ধন ক্যাম্পেইন।',
                      status: 'ongoing', autoResultSms: true, autoResultSmsTemplate: BLOOD_SMS_TEMPLATES.result_bn,
                    });
                    setCampModalOpen(true);
                  }}
                >
                  <Plus size={16} /> নতুন ব্লাড ক্যাম্প তৈরি করুন
                </button>
              </div>

              {/* Status Filter Bar */}
              <div className="bcm-role-tabs" style={{ marginBottom: 14 }}>
                <button
                  type="button"
                  className={`bcm-role-tab ${campaignStatusFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setCampaignStatusFilter('all')}
                >
                  সব ক্যাম্প ({toBanglaNum(campaigns.length)})
                </button>
                {CAMPAIGN_STATUS_OPTIONS.map((st) => {
                  const cnt = campaigns.filter((c) => getCampaignStatus(c) === st.value).length;
                  return (
                    <button
                      key={st.value}
                      type="button"
                      className={`bcm-role-tab ${campaignStatusFilter === st.value ? 'active' : ''}`}
                      onClick={() => setCampaignStatusFilter(st.value)}
                    >
                      {st.shortLabel} ({toBanglaNum(cnt)})
                    </button>
                  );
                })}
              </div>

              {filteredCampaigns.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 38, background: '#fff1f2', borderRadius: 12, color: '#881337', fontWeight: 600 }}>
                  এই স্ট্যাটাসে কোনো ব্লাড গ্রুপিং ক্যাম্প পাওয়া যায়নি।
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(300px, 100%), 1fr))', gap: 16, alignItems: 'stretch' }}>
                  {filteredCampaigns.map((camp) => {
                    const count = members.filter((m) => m.campaignId === camp.id).length;
                    const donorCount = members.filter((m) => m.campaignId === camp.id && m.willingDonor).length;
                    const publicUrl = `${PUBLIC_ORIGIN}/blood-camp/${camp.id}`;
                    const campStatus = getCampaignStatus(camp);
                    const statusMeta = getCampaignStatusMeta(campStatus);
                    return (
                      <div key={camp.id} style={{ border: '1px solid #fecdd3', borderRadius: 14, padding: 16, background: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 12 }}>
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                            <h4 style={{ margin: 0, fontSize: 16, color: '#881337' }}>{camp.title}</h4>
                            <span
                              style={{
                                background: statusMeta.bg,
                                color: statusMeta.color,
                                border: `1px solid ${statusMeta.border}`,
                                padding: '2px 10px',
                                borderRadius: 999,
                                fontSize: 11.5,
                                fontWeight: 700,
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {statusMeta.shortLabel}
                            </span>
                          </div>
                          <div style={{ fontSize: 12.5, color: '#475569', marginTop: 6 }}>
                            📅 {camp.date || '—'} · 📍 {camp.venue || 'বাকলিয়া, চট্টগ্রাম'}
                          </div>
                          <div style={{ marginTop: 8, fontSize: 12, fontWeight: 700, color: camp.autoResultSms ? '#0d7c73' : '#475569' }}>
                            {camp.autoResultSms ? '✅ অটো ব্লাড গ্রুপ রেজাল্ট SMS চালু আছে' : '⏸️ অটো রেজাল্ট SMS বন্ধ (ম্যানুয়াল)'}
                          </div>

                          {/* 1-Click Campaign Status Switcher */}
                          <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ fontSize: 12, fontWeight: 700, color: '#334155', whiteSpace: 'nowrap' }}>স্ট্যাটাস বদলান:</span>
                            <select
                              className="bcm-select"
                              style={{ flex: 1, padding: '5px 8px', fontSize: 12.5, fontWeight: 700 }}
                              value={campStatus}
                              disabled={updatingStatusId === camp.id}
                              onChange={(e) => handleQuickStatusChange(camp, e.target.value)}
                            >
                              {CAMPAIGN_STATUS_OPTIONS.map((st) => (
                                <option key={st.value} value={st.value}>{st.label}</option>
                              ))}
                            </select>
                          </div>

                          <div style={{ marginTop: 10, background: '#fff1f2', borderRadius: 10, padding: '8px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ color: '#9f1239', fontWeight: 600, fontSize: 12.5 }}>
                              মোট: <strong>{toBanglaNum(count)}</strong> · ডোনার: <strong>{toBanglaNum(donorCount)}</strong>
                            </span>
                            <strong style={{ fontSize: 16, color: '#881337' }}>{toBanglaNum(count)} জন</strong>
                          </div>
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                          <button type="button" className="bcm-btn bcm-btn-crimson" style={{ flex: 1, padding: '8px 10px', fontSize: 12.5 }} onClick={() => { setQrDataUrl(''); setQrModalCamp(camp); }}>
                            <QrCode size={14} /> QR কোড ও পোস্টার
                          </button>
                          <button type="button" className="bcm-btn bcm-btn-outline" style={{ padding: '8px 10px', fontSize: 12.5 }} onClick={() => copyBloodLink(camp.id)}>
                            {copiedId === camp.id ? <Check size={14} color="#0d7c73" /> : <Copy size={14} />}
                          </button>
                          <a href={publicUrl} target="_blank" rel="noreferrer" className="bcm-btn bcm-btn-outline" style={{ padding: '8px 10px', fontSize: 12.5, textDecoration: 'none' }}>
                            <ExternalLink size={14} />
                          </a>
                          <button
                            type="button"
                            className="bcm-btn bcm-btn-outline"
                            style={{ padding: '8px 10px', fontSize: 12.5 }}
                            onClick={() => {
                              setCampForm({
                                id: camp.id, title: camp.title || '', date: camp.date || '', venue: camp.venue || '',
                                description: camp.description || '', status: campStatus,
                                autoResultSms: Boolean(camp.autoResultSms),
                                autoResultSmsTemplate: camp.autoResultSmsTemplate || BLOOD_SMS_TEMPLATES.result_bn,
                              });
                              setCampModalOpen(true);
                            }}
                          >
                            <Edit3 size={14} />
                          </button>
                          {isAdmin && (
                            <button type="button" className="bcm-btn bcm-btn-danger" style={{ padding: '8px 10px', fontSize: 12.5 }} onClick={() => handleDeleteCampaign(camp)}>
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ================= TAB 3: EMERGENCY ALERT & BLOOD SMS ================= */}
          {subTab === 'sms' && (
            <>
              {/* Automas Live Balance Banner */}
              <div
                style={{
                  background: 'linear-gradient(135deg, #fff1f2 0%, #fef2f2 100%)',
                  border: '1.5px solid #fecdd3',
                  borderRadius: 14,
                  padding: '12px 16px',
                  marginBottom: 14,
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 11, background: '#be123c', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Wallet size={20} />
                  </div>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#9f1239' }}>
                      Automas SMS লাইভ ব্যালেন্স · Sender ID: <strong style={{ color: '#0f172a' }}>{balanceState.senderId}</strong>
                    </div>
                    {balanceState.loading ? (
                      <div style={{ fontSize: 14, fontWeight: 700, color: '#334155' }}>ব্যালেন্স যাচাই হচ্ছে...</div>
                    ) : balanceState.ok && balanceState.balance !== null ? (
                      <div style={{ fontSize: 20, fontWeight: 800, color: '#0f172a', fontFamily: 'Inter, Hind Siliguri, sans-serif' }}>
                        ৳ {toBanglaNum(Number(balanceState.balance).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }))}
                        <span style={{ fontSize: 12, fontWeight: 600, color: '#065f46', marginLeft: 8 }}>● গেটওয়ে সক্রিয়</span>
                      </div>
                    ) : (
                      <div style={{ fontSize: 12.5, color: '#475569', fontWeight: 600 }}>
                        {smsGatewayReady
                          ? balanceState.reason || 'ব্যালেন্স দেখতে ডানপাশের রিফ্রেশ বাটনে ক্লিক করুন'
                          : 'AUTOMAS_API_KEY কনফিগার করা নেই'}
                      </div>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  className="bcm-btn bcm-btn-outline"
                  style={{ padding: '7px 12px', fontSize: 12.5 }}
                  disabled={balanceState.loading}
                  onClick={checkBalance}
                >
                  <RefreshCw size={14} /> {balanceState.loading ? 'চেক হচ্ছে...' : 'ব্যালেন্স রিফ্রেশ'}
                </button>
              </div>

              <div className="bcm-sms-grid">
                <div className="bcm-card">
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
                  <button
                    type="button"
                    className={`bcm-btn ${smsMode === 'emergency' ? 'bcm-btn-crimson' : 'bcm-btn-outline'}`}
                    onClick={() => switchSmsMode('emergency')}
                  >
                    <Siren size={15} /> জরুরি রক্তের অ্যালার্ট
                  </button>
                  <button
                    type="button"
                    className={`bcm-btn ${smsMode === 'result_batch' ? 'bcm-btn-teal' : 'bcm-btn-outline'}`}
                    onClick={() => switchSmsMode('result_batch')}
                  >
                    <Send size={15} /> বাকি রেজাল্ট SMS ({toBanglaNum(bloodStats.unsentResultCount)})
                  </button>
                  <button
                    type="button"
                    className={`bcm-btn ${smsMode === 'followup' ? 'bcm-btn-navy' : 'bcm-btn-outline'}`}
                    onClick={() => switchSmsMode('followup')}
                  >
                    <HeartHandshake size={15} /> ব্লাড ক্যাম্প ফলো-আপ SMS
                  </button>
                </div>

                {smsMode === 'emergency' && (
                  <div style={{ marginBottom: 14, padding: 14, background: '#fff1f2', borderRadius: 12, border: '1px solid #fecdd3' }}>
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: '#881337', marginBottom: 8 }}>
                      কোন ব্লাড গ্রুপের জরুরি ডোনার খুঁজছেন?
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {BLOOD_GROUPS.map((bg) => (
                        <button
                          key={bg}
                          type="button"
                          onClick={() => setEmergencyGroup(bg)}
                          style={{
                            padding: '7px 14px',
                            borderRadius: 10,
                            border: emergencyGroup === bg ? '2px solid #be123c' : '1px solid #fecdd3',
                            background: emergencyGroup === bg ? '#be123c' : '#fff',
                            color: emergencyGroup === bg ? '#fff' : '#881337',
                            fontWeight: 800,
                            fontSize: 14,
                            cursor: 'pointer',
                            fontFamily: 'Inter, sans-serif',
                          }}
                        >
                          {bg} ({bloodStats.counts[bg]?.eligibleDonors || 0})
                        </button>
                      ))}
                    </div>
                    <div style={{ marginTop: 8, fontSize: 12.5, color: '#9f1239' }}>
                      শুধুমাত্র <strong>{emergencyGroup}</strong> গ্রুপের <strong>স্বেচ্ছায় আগ্রহী ও গত ৯০ দিনে রক্ত না দেওয়া</strong> যোগ্য ডোনারদের পাঠানো হবে।
                    </div>
                  </div>
                )}

                {smsMode === 'result_batch' && (
                  <div style={{ marginBottom: 14, padding: 12, background: '#f0faf9', borderRadius: 12, border: '1px solid #99f6e4', fontSize: 13 }}>
                    যাদের ব্লাড গ্রুপ এন্ট্রি সম্পন্ন হয়েছে কিন্তু এখনো রেজাল্ট SMS যায়নি — এমন{' '}
                    <strong>{toBanglaNum(smsRecipients.length)} জনকে</strong> প্রত্যেকের নিজস্ব নাম ও ব্লাড গ্রুপসহ SMS পাঠানো হবে।
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <button type="button" className="bcm-btn bcm-btn-outline" style={{ padding: '5px 10px', fontSize: 12 }} onClick={() => setSmsMessage(smsMode === 'emergency' ? BLOOD_SMS_TEMPLATES.emergency_bn : BLOOD_SMS_TEMPLATES.result_bn)}>
                      বাংলা টেমপ্লেট
                    </button>
                    <button type="button" className="bcm-btn bcm-btn-outline" style={{ padding: '5px 10px', fontSize: 12 }} onClick={() => setSmsMessage(smsMode === 'emergency' ? BLOOD_SMS_TEMPLATES.emergency_en : BLOOD_SMS_TEMPLATES.result_en)}>
                      English (1 SMS · কম খরচ)
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSaveTplOpen((prev) => !prev)}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 5,
                      padding: '4px 10px', borderRadius: 999, border: '1px solid #be123c',
                      background: '#fff1f2', color: '#9f1239', fontSize: 12, fontWeight: 700,
                      cursor: 'pointer', fontFamily: 'inherit',
                    }}
                  >
                    <BookmarkPlus size={13} /> টেমপ্লেট সেভ করুন
                  </button>
                </div>

                {saveTplOpen && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, padding: '10px 12px', borderRadius: 10, background: '#fff1f2', border: '1px solid #fecdd3', marginBottom: 10 }}>
                    <input
                      type="text"
                      className="bcm-input"
                      style={{ flex: '1 1 200px', padding: '7px 10px', fontSize: 13 }}
                      placeholder="টেমপ্লেটের নাম (যেমন: জরুরি রক্তের আবেদন)"
                      value={newTplLabel}
                      onChange={(e) => setNewTplLabel(e.target.value)}
                    />
                    <button type="button" className="bcm-btn bcm-btn-crimson" style={{ padding: '7px 14px', fontSize: 12.5 }} disabled={savingTpl} onClick={handleSaveCustomTemplate}>
                      {savingTpl ? 'সেভ হচ্ছে...' : 'সেভ করুন'}
                    </button>
                    <button type="button" className="bcm-btn bcm-btn-outline" style={{ padding: '7px 10px', fontSize: 12.5 }} onClick={() => setSaveTplOpen(false)}>
                      বাতিল
                    </button>
                  </div>
                )}

                {customTemplates.length > 0 && (
                  <div style={{ marginBottom: 10, display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#881337' }}>⭐ সেভড টেমপ্লেট:</span>
                    {customTemplates.map((tpl) => (
                      <div key={tpl.id} style={{ display: 'inline-flex', alignItems: 'center', background: '#fff1f2', border: '1px solid #fda4af', borderRadius: 999, overflow: 'hidden' }}>
                        <button type="button" onClick={() => setSmsMessage(tpl.text)} style={{ border: 'none', background: 'transparent', color: '#881337', padding: '4px 10px', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
                          {tpl.label}
                        </button>
                        <button type="button" onClick={() => handleDeleteCustomTemplate(tpl)} style={{ border: 'none', borderLeft: '1px solid #fecdd3', background: 'transparent', color: '#b91c1c', padding: '4px 7px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}>
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <textarea
                  className="bcm-textarea"
                  rows={5}
                  style={{ width: '100%', lineHeight: 1.6 }}
                  value={smsMessage}
                  onChange={(e) => setSmsMessage(e.target.value)}
                />

                <div style={{ marginTop: 10, padding: '10px 14px', background: '#f8fafc', borderRadius: 10, border: '1px solid #e2e8f0', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8, fontSize: 12.5 }}>
                  <span>এনকোডিং: <strong>{smsMetrics.encodingLabel}</strong></span>
                  <span>অক্ষর: <strong>{toBanglaNum(smsMetrics.charCount)}</strong> · প্রতি জনে <strong>{toBanglaNum(smsMetrics.parts)} SMS</strong></span>
                  <span>আনুমানিক ক্রেডিট: <strong>{toBanglaNum(smsMetrics.parts * smsRecipients.length)}</strong></span>
                </div>

                {sendingBulk && (
                  <div style={{ marginTop: 12, padding: 12, background: '#fff1f2', borderRadius: 10, border: '1px solid #fecdd3' }}>
                    <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
                      পাঠানো হচ্ছে: {toBanglaNum(bulkProgress.done)} / {toBanglaNum(bulkProgress.total)} (সফল: {toBanglaNum(bulkProgress.sent)} · ব্যর্থ: {toBanglaNum(bulkProgress.failed)})
                    </div>
                    <div style={{ height: 8, background: '#fecdd3', borderRadius: 999, overflow: 'hidden' }}>
                      <div style={{ width: `${bulkProgress.total ? Math.round((bulkProgress.done / bulkProgress.total) * 100) : 0}%`, height: '100%', background: '#be123c' }} />
                    </div>
                    <button type="button" className="bcm-btn bcm-btn-danger" style={{ marginTop: 8, padding: '5px 10px', fontSize: 12 }} onClick={() => { cancelBulkRef.current = true; }}>
                      <PauseCircle size={14} /> থামান
                    </button>
                  </div>
                )}

                {bulkSummary && !sendingBulk && (
                  <div style={{ marginTop: 12, padding: 12, borderRadius: 10, background: '#ecfdf5', border: '1px solid #a7f3d0', fontSize: 13.5 }}>
                    ✅ সম্পন্ন: সফল <strong>{toBanglaNum(bulkSummary.totalSent)}</strong> · ব্যর্থ <strong>{toBanglaNum(bulkSummary.totalFailed)}</strong>
                  </div>
                )}

                {/* Instant vs Scheduled SMS Picker */}
                <div style={{ marginTop: 12, padding: 12, borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: '#1e293b', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Clock size={14} color="#be123c" /> পাঠানোর সময় (এখনই অথবা শিডিউল)
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <button
                      type="button"
                      onClick={() => setSendMode('now')}
                      style={{
                        padding: '8px 10px', borderRadius: 9,
                        border: sendMode === 'now' ? '2px solid #be123c' : '1.5px solid #cbd5e1',
                        background: sendMode === 'now' ? '#fff1f2' : '#fff',
                        color: sendMode === 'now' ? '#9f1239' : '#334155',
                        fontWeight: 700, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
                      }}
                    >
                      ⚡ এখনই পাঠান
                    </button>
                    <button
                      type="button"
                      onClick={() => setSendMode('schedule')}
                      style={{
                        padding: '8px 10px', borderRadius: 9,
                        border: sendMode === 'schedule' ? '2px solid #12366a' : '1.5px solid #cbd5e1',
                        background: sendMode === 'schedule' ? '#eff6ff' : '#fff',
                        color: sendMode === 'schedule' ? '#12366a' : '#334155',
                        fontWeight: 700, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
                      }}
                    >
                      ⏰ নির্দিষ্ট দিন/সময়ে শিডিউল
                    </button>
                  </div>
                  {sendMode === 'schedule' && (
                    <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        <button type="button" className="bcm-btn bcm-btn-outline" style={{ padding: '4px 9px', fontSize: 11.5 }} onClick={() => { setScheduleDate(getBDOffsetDateString(1)); setScheduleTime('09:00'); }}>আগামীকাল সকাল ৯টা</button>
                        <button type="button" className="bcm-btn bcm-btn-outline" style={{ padding: '4px 9px', fontSize: 11.5 }} onClick={() => { setScheduleDate(getNextFridayDateString()); setScheduleTime('09:00'); }}>আগামী শুক্রবার সকাল ৯টা</button>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                        <input type="date" className="bcm-input" value={scheduleDate} min={getBDTodayString()} onChange={(e) => setScheduleDate(e.target.value)} />
                        <input type="time" className="bcm-input" value={scheduleTime} onChange={(e) => setScheduleTime(e.target.value)} />
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  className={`bcm-btn ${sendMode === 'schedule' ? 'bcm-btn-navy' : 'bcm-btn-crimson'}`}
                  style={{ width: '100%', marginTop: 14, padding: '12px 18px', fontSize: 15 }}
                  disabled={sendingBulk || smsRecipients.length === 0 || !isAdmin}
                  onClick={handleSendBulkBloodSms}
                >
                  {sendMode === 'schedule' ? <Clock size={17} /> : <Send size={17} />}
                  {sendingBulk
                    ? 'পাঠানো হচ্ছে...'
                    : sendMode === 'schedule'
                    ? `${toBanglaNum(smsRecipients.length)} জনকে শিডিউল ব্লাড SMS সেট করুন`
                    : `${toBanglaNum(smsRecipients.length)} জনকে ব্লাড SMS পাঠান`}
                </button>
              </div>

              {/* Right: Live Preview with Word Count + SMS Part Breakdown */}
              <div className="bcm-card" style={{ marginBottom: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <div style={{ fontSize: 14.5, fontWeight: 700, color: '#881337' }}>
                    📱 লাইভ SMS প্রিভিউ
                  </div>
                  <span
                    style={{
                      background: smsMetrics.isUnicode ? '#FEF3C7' : '#DCFCE7',
                      color: smsMetrics.isUnicode ? '#92400E' : '#166534',
                      padding: '3px 9px',
                      borderRadius: 999,
                      fontSize: 11.5,
                      fontWeight: 700,
                    }}
                  >
                    {smsMetrics.languageLabel}
                  </span>
                </div>

                <div style={{ background: '#0f172a', borderRadius: 20, padding: 16, color: '#fff' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: '#cbd5e1', marginBottom: 8 }}>
                    <span>AL AFIYAH · Blood Bank</span>
                    <span>{toBanglaNum(smsMetrics.parts)} টি SMS</span>
                  </div>
                  <div style={{ background: '#fff1f2', color: '#0f172a', borderRadius: '14px 14px 14px 4px', padding: '12px 14px', fontSize: 13.5, lineHeight: 1.6, wordBreak: 'break-word' }}>
                    {renderedPreview || 'আপনার মেসেজ এখানে দেখা যাবে...'}
                  </div>
                </div>

                {/* Live Word / Character / Message Part Counter */}
                <div className="bcm-sms-meter-box">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 12.5, fontWeight: 700, color: '#0f172a' }}>মেসেজ ও শব্দ হিসাব</span>
                    <span style={{ fontSize: 12, fontWeight: 800, color: smsMetrics.parts > 2 ? '#b45309' : '#be123c' }}>
                      প্রতি জনে {toBanglaNum(smsMetrics.parts)} টি মেসেজ যাবে
                    </span>
                  </div>
                  <div className="bcm-sms-meter-grid">
                    <div className="bcm-sms-stat">
                      <div className="bcm-sms-stat-lbl">শব্দ (Words)</div>
                      <div className="bcm-sms-stat-val">{toBanglaNum(smsMetrics.wordCount)}</div>
                    </div>
                    <div className="bcm-sms-stat">
                      <div className="bcm-sms-stat-lbl">অক্ষর (Chars)</div>
                      <div className="bcm-sms-stat-val">{toBanglaNum(smsMetrics.charCount)}</div>
                    </div>
                    <div className="bcm-sms-stat" style={{ background: '#fff1f2', borderColor: '#fecdd3' }}>
                      <div className="bcm-sms-stat-lbl" style={{ color: '#9f1239' }}>মেসেজ সংখ্যা</div>
                      <div className="bcm-sms-stat-val" style={{ color: '#be123c' }}>{toBanglaNum(smsMetrics.parts)} SMS</div>
                    </div>
                  </div>
                  <div style={{ marginTop: 8, fontSize: 12, color: '#334155', lineHeight: 1.5 }}>
                    {smsMetrics.isUnicode
                      ? `বাংলা (Unicode): প্রথম ৭০ অক্ষরে ১টি SMS (এরপর প্রতি ৬৭ অক্ষরে ১টি) · বর্তমান পার্টে আরও ${toBanglaNum(smsMetrics.remaining)} অক্ষর বাকি।`
                      : `ইংরেজি (ASCII): প্রথম ১৬০ অক্ষরে ১টি SMS (এরপর প্রতি ১৫৩ অক্ষরে ১টি) · বর্তমান পার্টে আরও ${toBanglaNum(smsMetrics.remaining)} অক্ষর বাকি।`}
                  </div>
                  <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                    <span style={{ color: '#334155' }}>টার্গেট প্রাপক ({toBanglaNum(smsRecipients.length)} জন) × {toBanglaNum(smsMetrics.parts)} SMS</span>
                    <strong style={{ color: '#be123c' }}>মোট {toBanglaNum(smsMetrics.parts * smsRecipients.length)} ক্রেডিট</strong>
                  </div>
                </div>
              </div>
            </div>
            </>
          )}

          {/* ================= TAB 4: BLOOD SMS LOGS ================= */}
          {subTab === 'logs' && (
            <div className="bcm-card">
              <h3 style={{ margin: '0 0 14px', fontSize: 17 }}>ব্লাড গ্রুপিং ও জরুরি অ্যালার্ট SMS লগ</h3>
              {logs.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 36, color: '#64748b', background: '#f8fafc', borderRadius: 12 }}>
                  এখনো কোনো ব্লাড SMS পাঠানো হয়নি।
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {logs.map((log) => (
                    <div key={log.id} style={{ border: '1px solid #fecdd3', borderRadius: 12, padding: 14, background: '#fffafb' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
                        <strong style={{ color: '#881337' }}>
                          {log.channelType === 'blood_emergency' ? '🚨 জরুরি রক্তের অ্যালার্ট' : log.channelType === 'blood_result' ? '📩 ব্লাড গ্রুপ রেজাল্ট SMS' : '📣 ব্লাড ক্যাম্প SMS'}
                          {log.bloodGroupFilter && log.bloodGroupFilter !== 'all' ? ` (${log.bloodGroupFilter})` : ''}
                          {log.scheduledDateTime && (
                            <span style={{ marginLeft: 8, background: '#dbeafe', color: '#1e40af', padding: '2px 8px', borderRadius: 999, fontSize: 11.5, fontWeight: 700 }}>
                              ⏰ শিডিউলড: {log.scheduledDateTime}
                            </span>
                          )}
                        </strong>
                        <span style={{ fontSize: 12, color: '#64748b' }}>
                          {String(log.createdAt || '').replace('T', ' ').slice(0, 16)} · {log.sentByName || 'Staff'}
                        </span>
                      </div>
                      <div style={{ fontSize: 13, background: '#fff', padding: '8px 12px', borderRadius: 8, border: '1px solid #f1f5f9', marginBottom: 6 }}>
                        {log.message}
                      </div>
                      <div style={{ fontSize: 12.5, display: 'flex', gap: 12 }}>
                        <span>মোট: <strong>{toBanglaNum(log.totalRecipients)}</strong></span>
                        <span style={{ color: '#065f46' }}>সফল: <strong>{toBanglaNum(log.sentCount)}</strong></span>
                        <span style={{ color: '#b91c1c' }}>ব্যর্থ: <strong>{toBanglaNum(log.failedCount)}</strong></span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* ================= MODAL: CREATE / EDIT BLOOD CAMPAIGN ================= */}
      {campModalOpen && (
        <div className="bcm-modal-overlay" onClick={() => setCampModalOpen(false)}>
          <div className="bcm-modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ margin: 0 }}>{campForm.id ? 'ব্লাড ক্যাম্প এডিট' : 'নতুন ব্লাড গ্রুপিং ক্যাম্প'}</h3>
              <button type="button" onClick={() => setCampModalOpen(false)} className="bcm-close-btn"><X size={18} /></button>
            </div>
            <form onSubmit={handleSaveCampaign} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#1e293b', marginBottom: 4 }}>ক্যাম্পের নাম *</label>
                <input type="text" required className="bcm-input" style={{ width: '100%' }} placeholder="যেমন: বাকলিয়া কলেজ ফ্রি ব্লাড গ্রুপিং ক্যাম্প ২০২৬" value={campForm.title} onChange={(e) => setCampForm((p) => ({ ...p, title: e.target.value }))} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#1e293b', marginBottom: 4 }}>তারিখ</label>
                  <input type="date" className="bcm-input" style={{ width: '100%' }} value={campForm.date} onChange={(e) => setCampForm((p) => ({ ...p, date: e.target.value }))} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#1e293b', marginBottom: 4 }}>ক্যাম্পেইন স্ট্যাটাস *</label>
                  <select className="bcm-select" style={{ width: '100%' }} value={campForm.status || 'ongoing'} onChange={(e) => setCampForm((p) => ({ ...p, status: e.target.value }))}>
                    {CAMPAIGN_STATUS_OPTIONS.map((st) => (
                      <option key={st.value} value={st.value}>{st.label}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#1e293b', marginBottom: 4 }}>স্থান / ভেন্যু</label>
                <input type="text" className="bcm-input" style={{ width: '100%' }} value={campForm.venue} onChange={(e) => setCampForm((p) => ({ ...p, venue: e.target.value }))} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#1e293b', marginBottom: 4 }}>বিবরণ</label>
                <textarea rows={2} className="bcm-textarea" style={{ width: '100%' }} value={campForm.description} onChange={(e) => setCampForm((p) => ({ ...p, description: e.target.value }))} />
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, fontWeight: 600, color: '#1e293b', cursor: 'pointer' }}>
                <input type="checkbox" checked={campForm.autoResultSms} onChange={(e) => setCampForm((p) => ({ ...p, autoResultSms: e.target.checked }))} />
                ফর্মে ব্লাড গ্রুপ সাবমিট করলেই সাথে সাথে অটো রেজাল্ট SMS পাঠান
              </label>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
                <button type="button" className="bcm-btn bcm-btn-outline" onClick={() => setCampModalOpen(false)}>বাতিল</button>
                <button type="submit" className="bcm-btn bcm-btn-crimson" disabled={savingCamp}>{savingCamp ? 'সেভ হচ্ছে...' : 'সংরক্ষণ করুন'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: BLOOD CAMP QR POSTER ================= */}
      {qrModalCamp && (
        <div className="bcm-modal-overlay" onClick={() => setQrModalCamp(null)}>
          <div className="bcm-modal" style={{ textAlign: 'center', maxWidth: 440 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h3 style={{ margin: 0, fontSize: 17 }}>🩸 ব্লাড ক্যাম্প QR কোড</h3>
              <button type="button" onClick={() => setQrModalCamp(null)} className="bcm-close-btn"><X size={18} /></button>
            </div>
            <p style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 700, color: '#881337' }}>{qrModalCamp.title}</p>
            <div style={{ background: '#fff1f2', border: '2px solid #be123c', borderRadius: 16, padding: 18, display: 'inline-block' }}>
              {qrDataUrl ? <img src={qrDataUrl} alt="Blood Camp QR" style={{ width: 220, height: 220, display: 'block' }} /> : <div>QR তৈরি হচ্ছে...</div>}
            </div>
            <div style={{ marginTop: 12, fontSize: 12.5, color: '#475569', wordBreak: 'break-all', background: '#f8fafc', padding: '8px 10px', borderRadius: 8 }}>
              {`${PUBLIC_ORIGIN}/blood-camp/${qrModalCamp.id}`}
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
              <button type="button" className="bcm-btn bcm-btn-crimson" style={{ flex: 1 }} onClick={() => downloadCampaignQrPosterPng({ ...qrModalCamp, type: 'blood_grouping' }, `${PUBLIC_ORIGIN}/blood-camp/${qrModalCamp.id}`)}>
                <Download size={15} /> প্রিন্টেবল QR পোস্টার (PNG)
              </button>
              <button type="button" className="bcm-btn bcm-btn-outline" onClick={() => copyBloodLink(qrModalCamp.id)}>
                <Copy size={15} /> লিংক কপি
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD / EDIT BLOOD MEMBER ================= */}
      {memberModalOpen && (
        <div className="bcm-modal-overlay" onClick={() => setMemberModalOpen(false)}>
          <div className="bcm-modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ margin: 0 }}>{memberForm.id ? 'ব্লাড রেকর্ড আপডেট' : 'নতুন ব্লাড গ্রুপিং এন্ট্রি'}</h3>
              <button type="button" onClick={() => setMemberModalOpen(false)} className="bcm-close-btn"><X size={18} /></button>
            </div>
            <form onSubmit={handleSaveMember} style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 4 }}>ব্লাড ক্যাম্প</label>
                <select className="bcm-select" style={{ width: '100%' }} value={memberForm.campaignId} onChange={(e) => setMemberForm((p) => ({ ...p, campaignId: e.target.value }))}>
                  <option value="manual">সরাসরি ল্যাব / ব্লাড এন্ট্রি</option>
                  {campaigns.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 4 }}>সদস্যের নাম *</label>
                <input type="text" required className="bcm-input" style={{ width: '100%' }} value={memberForm.name} onChange={(e) => setMemberForm((p) => ({ ...p, name: e.target.value }))} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.5fr', gap: 8 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 4 }}>বয়স</label>
                  <input type="text" className="bcm-input" style={{ width: '100%' }} placeholder="২৫" value={memberForm.age} onChange={(e) => setMemberForm((p) => ({ ...p, age: e.target.value }))} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 4 }}>লিঙ্গ</label>
                  <select className="bcm-select" style={{ width: '100%' }} value={memberForm.gender} onChange={(e) => setMemberForm((p) => ({ ...p, gender: e.target.value }))}>
                    <option value="male">পুরুষ</option>
                    <option value="female">নারী</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 4 }}>মোবাইল *</label>
                  <input type="tel" required className="bcm-input" style={{ width: '100%' }} placeholder="018XXXXXXXX" value={memberForm.mobile} onChange={(e) => setMemberForm((p) => ({ ...p, mobile: e.target.value }))} />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 4 }}>ঠিকানা / এলাকা *</label>
                <input type="text" required className="bcm-input" style={{ width: '100%' }} placeholder="বাকলিয়া, চট্টগ্রাম" value={memberForm.address} onChange={(e) => setMemberForm((p) => ({ ...p, address: e.target.value }))} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 6 }}>রক্তের গ্রুপ নির্বাচন করুন *</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 6 }}>
                  {ALL_BLOOD_GROUP_OPTIONS.map((bg) => (
                    <button
                      key={bg}
                      type="button"
                      onClick={() => setMemberForm((p) => ({ ...p, bloodGroup: bg }))}
                      style={{
                        padding: '8px 6px',
                        borderRadius: 9,
                        border: memberForm.bloodGroup === bg ? '2px solid #be123c' : '1px solid #cbd5e1',
                        background: memberForm.bloodGroup === bg ? '#be123c' : '#fff',
                        color: memberForm.bloodGroup === bg ? '#fff' : '#0f172a',
                        fontWeight: 800,
                        fontSize: bg === 'Pending' ? 12 : 14,
                        cursor: 'pointer',
                        fontFamily: bg === 'Pending' ? 'inherit' : 'Inter, sans-serif',
                      }}
                    >
                      {bg === 'Pending' ? 'বাকি' : bg}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#1e293b', marginBottom: 6 }}>
                  ইনি কি স্বেচ্ছায় রক্তদাতা (ডোনার)? *
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <button
                    type="button"
                    onClick={() => setMemberForm((p) => ({ ...p, willingDonor: false }))}
                    style={{
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: !memberForm.willingDonor ? '2px solid #12366a' : '1.5px solid #cbd5e1',
                      background: !memberForm.willingDonor ? '#eff6ff' : '#fff',
                      color: !memberForm.willingDonor ? '#12366a' : '#334155',
                      fontWeight: 700,
                      fontSize: 13,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    👤 সাধারণ সদস্য (ডোনার নয়)
                  </button>
                  <button
                    type="button"
                    onClick={() => setMemberForm((p) => ({ ...p, willingDonor: true }))}
                    style={{
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: memberForm.willingDonor ? '2px solid #15803d' : '1.5px solid #cbd5e1',
                      background: memberForm.willingDonor ? '#dcfce7' : '#fff',
                      color: memberForm.willingDonor ? '#166534' : '#334155',
                      fontWeight: 700,
                      fontSize: 13,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    🩸 স্বেচ্ছায় রক্তদাতা (ডোনার)
                  </button>
                </div>
              </div>

              {memberForm.willingDonor && (
                <div>
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: '#475569', marginBottom: 4 }}>
                    সর্বশেষ রক্তদানের তারিখ (যদি আগে দিয়ে থাকেন · ঐচ্ছিক)
                  </label>
                  <input type="date" className="bcm-input" style={{ width: '100%', padding: '8px 10px' }} value={memberForm.lastDonatedDate} onChange={(e) => setMemberForm((p) => ({ ...p, lastDonatedDate: e.target.value }))} />
                </div>
              )}

              {BLOOD_GROUPS.includes(memberForm.bloodGroup) && (
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', borderRadius: 10, background: '#fff1f2', border: '1px solid #fecdd3', fontSize: 13, fontWeight: 700, color: '#881337', cursor: 'pointer' }}>
                  <input type="checkbox" checked={sendResultOnSave} onChange={(e) => setSendResultOnSave(e.target.checked)} />
                  সেভ করার সাথে সাথেই মোবাইলে “{memberForm.bloodGroup}” ব্লাড গ্রুপ রেজাল্ট SMS পাঠান
                </label>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
                <button type="button" className="bcm-btn bcm-btn-outline" onClick={() => setMemberModalOpen(false)}>বাতিল</button>
                <button type="submit" className="bcm-btn bcm-btn-crimson" disabled={savingMember}>
                  {savingMember ? 'সেভ হচ্ছে...' : sendResultOnSave && BLOOD_GROUPS.includes(memberForm.bloodGroup) ? 'সেভ ও রেজাল্ট SMS পাঠান' : 'সংরক্ষণ করুন'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: BULK CSV IMPORT ================= */}
      {importModalOpen && (
        <div className="bcm-modal-overlay" onClick={() => !importing && setImportModalOpen(false)}>
          <div className="bcm-modal" style={{ maxWidth: 640 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0 }}>🩸 ব্লাড গ্রুপিং Excel / CSV বাল্ক আপলোড</h3>
              <button type="button" disabled={importing} onClick={() => setImportModalOpen(false)} className="bcm-close-btn"><X size={18} /></button>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
              <select className="bcm-select" style={{ flex: 1 }} value={importCampId} onChange={(e) => setImportCampId(e.target.value)}>
                <option value="csv_import">সাধারণ ব্লাড CSV</option>
                {campaigns.map((c) => <option key={c.id} value={c.id}>ক্যাম্প: {c.title}</option>)}
              </select>
              <button type="button" className="bcm-btn bcm-btn-outline" onClick={() => downloadSampleCsv('blood')}>
                <Download size={14} /> স্যাম্পল ব্লাড CSV
              </button>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 14, borderRadius: 12, border: '2px dashed #be123c', background: '#fff1f2', color: '#881337', fontWeight: 700, cursor: 'pointer', fontSize: 13.5, marginBottom: 10 }}>
              <Upload size={17} /> ব্লাড গ্রুপিং CSV ফাইল সিলেক্ট করুন (অথবা নিচে পেস্ট করুন)
              <input type="file" accept=".csv,.tsv,.txt" style={{ display: 'none' }} onChange={handleImportFile} />
            </label>
            <textarea
              className="bcm-textarea"
              rows={5}
              style={{ width: '100%', fontFamily: 'monospace', fontSize: 12.5 }}
              placeholder={'Name,Age,Mobile,Address,BloodGroup,Gender,WillingDonor\nমোঃ রফিক,28,01812345678,বাকলিয়া,B+,male,Yes'}
              value={importRawText}
              onChange={(e) => setImportRawText(e.target.value)}
            />
            {importRawText.trim() && (
              <div style={{ marginTop: 10, padding: '10px 12px', background: '#f8fafc', borderRadius: 10, border: '1px solid #e2e8f0', fontSize: 13 }}>
                ✅ বৈধ রেকর্ড: <strong style={{ color: '#065f46' }}>{toBanglaNum(importPreview.validRows.length)}</strong> ·
                ♻️ ডুপ্লিকেট বাদ: <strong>{toBanglaNum(importPreview.duplicateCount)}</strong> ·
                ❌ অকার্যকর: <strong style={{ color: '#b91c1c' }}>{toBanglaNum(importPreview.invalidRows.length)}</strong>
              </div>
            )}
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10, fontSize: 13, cursor: 'pointer' }}>
              <input type="checkbox" checked={importOverwrite} onChange={(e) => setImportOverwrite(e.target.checked)} />
              একই ক্যাম্পেইনে নম্বর আগে থাকলে নতুন তথ্য দিয়ে আপডেট করুন
            </label>
            {importing && <div style={{ marginTop: 10, fontSize: 13, color: '#be123c', fontWeight: 700 }}>আপলোড হচ্ছে... {toBanglaNum(importProgress.done)} / {toBanglaNum(importProgress.total)}</div>}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 14 }}>
              <button type="button" className="bcm-btn bcm-btn-outline" disabled={importing} onClick={() => setImportModalOpen(false)}>বাতিল</button>
              <button type="button" className="bcm-btn bcm-btn-crimson" disabled={importing || importPreview.validRows.length === 0} onClick={handleConfirmImport}>
                {importing ? 'ইমপোর্ট হচ্ছে...' : `${toBanglaNum(importPreview.validRows.length)} জন ইমপোর্ট করুন`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
