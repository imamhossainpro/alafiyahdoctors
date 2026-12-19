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
} from 'lucide-react';
import {
  ALL_BLOOD_GROUP_OPTIONS,
  BLOOD_GROUPS,
  BLOOD_SMS_TEMPLATES,
  analyzeSmsMetrics,
  bulkImportLeads,
  deleteCampaignRecord,
  deleteLeadRecords,
  downloadBloodGroupCardPng,
  downloadCampaignQrPosterPng,
  downloadSampleCsv,
  exportLeadsToCsv,
  fetchCampaignModuleData,
  isEligibleToDonate,
  normalizeBDMobile,
  parseCsvOrExcelText,
  renderSmsTemplate,
  saveCampaignRecord,
  saveLeadRecord,
  saveSmsCampaignLog,
  sendSmsBatch,
  toBanglaNum,
} from '../../services/smsCampaignService';
import { getBDTodayString } from '../../utils/bdDate';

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

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [bloodGroupFilter, setBloodGroupFilter] = useState('all');
  const [campaignFilter, setCampaignFilter] = useState('all');
  const [onlyWilling, setOnlyWilling] = useState(false);
  const [onlyEligible, setOnlyEligible] = useState(false);
  const [onlyUnsentResult, setOnlyUnsentResult] = useState(false);
  const [selectedIds, setSelectedIds] = useState(new Set());

  // Campaign Modal
  const [campModalOpen, setCampModalOpen] = useState(false);
  const [campForm, setCampForm] = useState({
    id: '',
    title: '',
    date: getBDTodayString(),
    venue: 'বাকলিয়া, চট্টগ্রাম',
    description: 'ফ্রি ব্লাড গ্রুপিং ও রক্তদাতা নিবন্ধন ক্যাম্পেইন।',
    active: true,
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
    willingDonor: true,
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
      setSmsGatewayReady(Boolean(res.smsGatewayReady));
    } catch (err) {
      setError(err.message || 'ডেটা লোড করা যায়নি');
    } finally {
      setLoading(false);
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
        setSmsGatewayReady(Boolean(res.smsGatewayReady));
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
    let totalWillingEligible = 0;

    members.forEach((m) => {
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

    return { counts, pendingGroup, unsentResultCount, totalWillingEligible };
  }, [members]);

  // Filtered members
  const filteredMembers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return members.filter((m) => {
      if (bloodGroupFilter !== 'all' && (m.bloodGroup || 'Pending') !== bloodGroupFilter) return false;
      if (campaignFilter !== 'all' && m.campaignId !== campaignFilter) return false;
      if (onlyWilling && !m.willingDonor) return false;
      if (onlyEligible && (!m.willingDonor || !isEligibleToDonate(m.lastDonatedDate))) return false;
      if (onlyUnsentResult && (m.resultSmsSent || !BLOOD_GROUPS.includes(m.bloodGroup))) return false;
      if (q) {
        const hay = `${m.name || ''} ${m.mobile || ''} ${m.address || ''} ${m.bloodGroup || ''} ${m.campaignName || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [members, bloodGroupFilter, campaignFilter, onlyWilling, onlyEligible, onlyUnsentResult, searchTerm]);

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

    const credits = smsMetrics.parts * smsRecipients.length;
    if (
      !window.confirm(
        `${modeLabel}\nমোট প্রাপক: ${toBanglaNum(smsRecipients.length)} জন\nআনুমানিক খরচ: ~${toBanglaNum(credits)} SMS ক্রেডিট\n\nপাঠাতে চান?`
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
        },
        hospitalId
      ).catch(() => null);

      if (logRes?.log) setLogs((prev) => [logRes.log, ...prev]);

      setBulkSummary({ processed, totalSent, totalFailed, stopped: cancelBulkRef.current });
      showToast(
        totalSent > 0 ? 'success' : 'error',
        `ব্লাড SMS সম্পন্ন! সফল: ${toBanglaNum(totalSent)} · ব্যর্থ: ${toBanglaNum(totalFailed)}`
      );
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
          font-family: 'Hind Siliguri', 'Noto Sans Bengali', system-ui, sans-serif;
          color: #0f172a;
        }
        .bcm-hero {
          background: linear-gradient(135deg, #881337 0%, #be123c 60%, #9f1239 100%);
          border-radius: 16px;
          padding: 20px 24px;
          color: #fff;
          display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px;
          margin-bottom: 18px;
          box-shadow: 0 10px 28px -12px rgba(190, 18, 60, 0.48);
        }
        .bcm-hero h2 { margin: 0 0 4px; font-size: 21px; font-weight: 700; display: flex; align-items: center; gap: 10px; }
        .bcm-hero p { margin: 0; font-size: 13.5px; color: rgba(255,255,255,0.9); }
        .bcm-btn {
          display: inline-flex; align-items: center; justify-content: center; gap: 7px;
          padding: 9px 14px; border-radius: 10px; font-size: 13.5px; font-weight: 600;
          cursor: pointer; border: 1px solid transparent; transition: all 0.16s ease;
          font-family: inherit;
        }
        .bcm-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .bcm-btn-white { background: #fff; color: #9f1239; }
        .bcm-btn-white:hover:not(:disabled) { background: #fff1f2; transform: translateY(-1px); }
        .bcm-btn-glass { background: rgba(255,255,255,0.16); color: #fff; border-color: rgba(255,255,255,0.28); }
        .bcm-btn-glass:hover:not(:disabled) { background: rgba(255,255,255,0.26); }
        .bcm-btn-crimson { background: #be123c; color: #fff; }
        .bcm-btn-crimson:hover:not(:disabled) { background: #9f1239; }
        .bcm-btn-navy { background: #12366a; color: #fff; }
        .bcm-btn-teal { background: #0d7c73; color: #fff; }
        .bcm-btn-outline { background: #fff; color: #334155; border-color: #cbd5e1; }
        .bcm-btn-outline:hover:not(:disabled) { background: #f8fafc; }
        .bcm-btn-danger { background: #fee2e2; color: #b91c1c; border-color: #fecaca; }
        .bcm-bg-grid {
          display: grid;
          grid-template-columns: repeat(8, minmax(0, 1fr));
          gap: 10px;
          margin-bottom: 16px;
        }
        .bcm-bg-card {
          background: #fff; border: 1.5px solid #e2e8f0; border-radius: 14px;
          padding: 12px 8px; text-align: center; cursor: pointer;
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
          display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px;
          background: #fff; padding: 6px; border-radius: 12px; border: 1px solid #e2e8f0;
        }
        .bcm-subtab {
          flex: 1; min-width: 145px; padding: 10px 14px; border-radius: 9px; border: none;
          background: transparent; color: #475569; font-weight: 700; font-size: 13.5px;
          cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 7px;
          font-family: inherit;
        }
        .bcm-subtab.active { background: #be123c; color: #fff; box-shadow: 0 4px 12px rgba(190,18,60,0.28); }
        .bcm-card {
          background: #fff; border: 1px solid #e2e8f0; border-radius: 16px;
          padding: 18px 20px; box-shadow: 0 4px 18px rgba(15,23,42,0.035);
          margin-bottom: 16px;
        }
        .bcm-input, .bcm-select, .bcm-textarea {
          padding: 9px 12px; border: 1.5px solid #cbd5e1; border-radius: 9px;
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
          padding: 11px 12px; border-bottom: 1.5px solid #fecdd3; font-size: 12.5px;
        }
        .bcm-table td { padding: 11px 12px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
        .bcm-mobile-list { display: none; }
        .bcm-sms-grid { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.95fr); gap: 18px; }
        .bcm-modal-overlay {
          position: fixed; inset: 0; background: rgba(15,23,42,0.55); z-index: 9999;
          display: flex; align-items: center; justify-content: center; padding: 16px;
          backdrop-filter: blur(2px);
        }
        .bcm-modal {
          background: #fff; border-radius: 18px; width: 100%; max-width: 580px;
          max-height: 90vh; overflow-y: auto; padding: 22px 24px;
          box-shadow: 0 24px 60px rgba(15,23,42,0.28);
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
            background: toast.type === 'success' ? '#065f46' : '#991b1b',
            color: '#fff', padding: '12px 18px', borderRadius: 12,
            boxShadow: '0 12px 30px rgba(0,0,0,0.25)',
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
                bloodGroup: 'B+', willingDonor: true, lastDonatedDate: '',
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
                active: true, autoResultSms: true, autoResultSmsTemplate: BLOOD_SMS_TEMPLATES.result_bn,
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
        <button type="button" className={`bcm-subtab ${subTab === 'campaigns' ? 'active' : ''}`} onClick={() => setSubTab('campaigns')}>
          <QrCode size={16} /> ব্লাড ক্যাম্প ও QR ({toBanglaNum(campaigns.length)})
        </button>
        <button type="button" className={`bcm-subtab ${subTab === 'sms' ? 'active' : ''}`} onClick={() => setSubTab('sms')}>
          <Siren size={16} /> জরুরি অ্যালার্ট ও রেজাল্ট SMS
          {bloodStats.unsentResultCount > 0 && (
            <span style={{ background: '#fef08a', color: '#854d0e', padding: '1px 7px', borderRadius: 999, fontSize: 11, fontWeight: 800 }}>
              {toBanglaNum(bloodStats.unsentResultCount)}
            </span>
          )}
        </button>
        <button type="button" className={`bcm-subtab ${subTab === 'logs' ? 'active' : ''}`} onClick={() => setSubTab('logs')}>
          <History size={16} /> ব্লাড SMS লগ ({toBanglaNum(logs.length)})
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

                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                  <input type="checkbox" checked={onlyWilling} onChange={(e) => setOnlyWilling(e.target.checked)} />
                  আগ্রহী ডোনার
                </label>

                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                  <input type="checkbox" checked={onlyEligible} onChange={(e) => setOnlyEligible(e.target.checked)} />
                  রক্তদানে যোগ্য (৯০+ দিন)
                </label>

                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                  <input type="checkbox" checked={onlyUnsentResult} onChange={(e) => setOnlyUnsentResult(e.target.checked)} />
                  রেজাল্ট SMS বাকি
                </label>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <div style={{ fontSize: 13.5, color: '#475569' }}>
                  প্রদর্শিত: <strong>{toBanglaNum(filteredMembers.length)}</strong> জন · মোট যোগ্য স্বেচ্ছায় রক্তদাতা:{' '}
                  <strong style={{ color: '#be123c' }}>{toBanglaNum(bloodStats.totalWillingEligible)}</strong> জন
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
                        bloodGroup: 'B+', willingDonor: true, lastDonatedDate: '',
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
                          <th>রক্তদাতা স্ট্যাটাস</th>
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
                                {eligible ? (
                                  <span style={{ background: '#dcfce7', color: '#166534', padding: '3px 9px', borderRadius: 999, fontSize: 11.5, fontWeight: 700 }}>
                                    ✓ যোগ্য ডোনার
                                  </span>
                                ) : m.willingDonor ? (
                                  <span style={{ background: '#fef3c7', color: '#92400e', padding: '3px 9px', borderRadius: 999, fontSize: 11.5, fontWeight: 700 }}>
                                    বিশ্রামে ({m.lastDonatedDate})
                                  </span>
                                ) : (
                                  <span style={{ background: '#f1f5f9', color: '#64748b', padding: '3px 9px', borderRadius: 999, fontSize: 11.5, fontWeight: 600 }}>
                                    শুধু সদস্য
                                  </span>
                                )}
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
                      active: true, autoResultSms: true, autoResultSmsTemplate: BLOOD_SMS_TEMPLATES.result_bn,
                    });
                    setCampModalOpen(true);
                  }}
                >
                  <Plus size={16} /> নতুন ব্লাড ক্যাম্প তৈরি করুন
                </button>
              </div>

              {campaigns.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 38, background: '#fff1f2', borderRadius: 12, color: '#881337' }}>
                  এখনো কোনো ব্লাড গ্রুপিং ক্যাম্প তৈরি করা হয়নি।
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: 14 }}>
                  {campaigns.map((camp) => {
                    const count = members.filter((m) => m.campaignId === camp.id).length;
                    const publicUrl = `${PUBLIC_ORIGIN}/blood-camp/${camp.id}`;
                    return (
                      <div key={camp.id} style={{ border: '1px solid #fecdd3', borderRadius: 14, padding: 16, background: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 12 }}>
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                            <h4 style={{ margin: 0, fontSize: 16, color: '#881337' }}>{camp.title}</h4>
                            <span style={{ background: camp.active !== false ? '#dcfce7' : '#f1f5f9', color: camp.active !== false ? '#166534' : '#64748b', padding: '2px 9px', borderRadius: 999, fontSize: 11.5, fontWeight: 700 }}>
                              {camp.active !== false ? 'চলমান' : 'বন্ধ'}
                            </span>
                          </div>
                          <div style={{ fontSize: 12.5, color: '#64748b', marginTop: 6 }}>
                            📅 {camp.date || '—'} · 📍 {camp.venue || 'বাকলিয়া, চট্টগ্রাম'}
                          </div>
                          <div style={{ marginTop: 8, fontSize: 12, fontWeight: 700, color: camp.autoResultSms ? '#0d7c73' : '#64748b' }}>
                            {camp.autoResultSms ? '✅ অটো ব্লাড গ্রুপ রেজাল্ট SMS চালু আছে' : '⏸️ অটো রেজাল্ট SMS বন্ধ (ম্যানুয়াল)'}
                          </div>
                          <div style={{ marginTop: 10, background: '#fff1f2', borderRadius: 10, padding: '8px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ color: '#9f1239', fontWeight: 600, fontSize: 13 }}>নিবন্ধিত সদস্য</span>
                            <strong style={{ fontSize: 18, color: '#881337' }}>{toBanglaNum(count)} জন</strong>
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
                                description: camp.description || '', active: camp.active !== false,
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

                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                  <button type="button" className="bcm-btn bcm-btn-outline" style={{ padding: '5px 10px', fontSize: 12 }} onClick={() => setSmsMessage(smsMode === 'emergency' ? BLOOD_SMS_TEMPLATES.emergency_bn : BLOOD_SMS_TEMPLATES.result_bn)}>
                    বাংলা টেমপ্লেট
                  </button>
                  <button type="button" className="bcm-btn bcm-btn-outline" style={{ padding: '5px 10px', fontSize: 12 }} onClick={() => setSmsMessage(smsMode === 'emergency' ? BLOOD_SMS_TEMPLATES.emergency_en : BLOOD_SMS_TEMPLATES.result_en)}>
                    English (1 SMS · কম খরচ)
                  </button>
                </div>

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

                <button
                  type="button"
                  className="bcm-btn bcm-btn-crimson"
                  style={{ width: '100%', marginTop: 14, padding: '12px 18px', fontSize: 15 }}
                  disabled={sendingBulk || smsRecipients.length === 0 || !isAdmin}
                  onClick={handleSendBulkBloodSms}
                >
                  <Send size={17} />
                  {sendingBulk ? 'পাঠানো হচ্ছে...' : `${toBanglaNum(smsRecipients.length)} জনকে ব্লাড SMS পাঠান`}
                </button>
              </div>

              {/* Right: Preview */}
              <div className="bcm-card" style={{ marginBottom: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 10, color: '#881337' }}>
                  📱 লাইভ SMS প্রিভিউ
                </div>
                <div style={{ background: '#0f172a', borderRadius: 20, padding: 16, color: '#fff' }}>
                  <div style={{ fontSize: 11.5, color: '#94a3b8', marginBottom: 8 }}>AL AFIYAH · Blood Bank</div>
                  <div style={{ background: '#fff1f2', color: '#0f172a', borderRadius: '14px 14px 14px 4px', padding: '12px 14px', fontSize: 13.5, lineHeight: 1.6 }}>
                    {renderedPreview}
                  </div>
                </div>
                <div style={{ marginTop: 14, fontSize: 13, color: '#475569' }}>
                  টার্গেট প্রাপক: <strong style={{ color: '#be123c' }}>{toBanglaNum(smsRecipients.length)} জন</strong>
                </div>
              </div>
            </div>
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
              <button type="button" onClick={() => setCampModalOpen(false)} style={{ border: 'none', background: 'none', cursor: 'pointer' }}><X size={20} /></button>
            </div>
            <form onSubmit={handleSaveCampaign} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 4 }}>ক্যাম্পের নাম *</label>
                <input type="text" required className="bcm-input" style={{ width: '100%' }} placeholder="যেমন: বাকলিয়া কলেজ ফ্রি ব্লাড গ্রুপিং ক্যাম্প ২০২৬" value={campForm.title} onChange={(e) => setCampForm((p) => ({ ...p, title: e.target.value }))} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 4 }}>তারিখ</label>
                  <input type="date" className="bcm-input" style={{ width: '100%' }} value={campForm.date} onChange={(e) => setCampForm((p) => ({ ...p, date: e.target.value }))} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 4 }}>স্থান / ভেন্যু</label>
                  <input type="text" className="bcm-input" style={{ width: '100%' }} value={campForm.venue} onChange={(e) => setCampForm((p) => ({ ...p, venue: e.target.value }))} />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 4 }}>বিবরণ</label>
                <textarea rows={2} className="bcm-textarea" style={{ width: '100%' }} value={campForm.description} onChange={(e) => setCampForm((p) => ({ ...p, description: e.target.value }))} />
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, fontWeight: 600, cursor: 'pointer' }}>
                <input type="checkbox" checked={campForm.autoResultSms} onChange={(e) => setCampForm((p) => ({ ...p, autoResultSms: e.target.checked }))} />
                ফর্মে ব্লাড গ্রুপ সাবমিট করলেই সাথে সাথে অটো রেজাল্ট SMS পাঠান
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, cursor: 'pointer' }}>
                <input type="checkbox" checked={campForm.active} onChange={(e) => setCampForm((p) => ({ ...p, active: e.target.checked }))} />
                পাবলিক QR ফর্ম চালু রাখুন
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
              <button type="button" onClick={() => setQrModalCamp(null)} style={{ border: 'none', background: 'none', cursor: 'pointer' }}><X size={20} /></button>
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
              <button type="button" onClick={() => setMemberModalOpen(false)} style={{ border: 'none', background: 'none', cursor: 'pointer' }}><X size={20} /></button>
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
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, alignItems: 'center' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                  <input type="checkbox" checked={memberForm.willingDonor} onChange={(e) => setMemberForm((p) => ({ ...p, willingDonor: e.target.checked }))} />
                  জরুরি রক্তদানে আগ্রহী
                </label>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#64748b', marginBottom: 2 }}>শেষ রক্তদানের তারিখ (ঐচ্ছিক)</label>
                  <input type="date" className="bcm-input" style={{ width: '100%', padding: '6px 8px' }} value={memberForm.lastDonatedDate} onChange={(e) => setMemberForm((p) => ({ ...p, lastDonatedDate: e.target.value }))} />
                </div>
              </div>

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
              <button type="button" disabled={importing} onClick={() => setImportModalOpen(false)} style={{ border: 'none', background: 'none', cursor: 'pointer' }}><X size={20} /></button>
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
