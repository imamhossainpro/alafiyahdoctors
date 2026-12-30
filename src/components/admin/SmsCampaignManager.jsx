// src/components/admin/SmsCampaignManager.jsx
// ==================================================
// 📲 General Campaign Lead Collection & Bulk SMS Marketing Studio
// ==================================================
import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Send,
  Users,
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
  MessageSquare,
  History,
  Filter,
  AlertCircle,
  CheckCircle2,
  Phone,
  MapPin,
  Sparkles,
  PauseCircle,
  ExternalLink,
  Ban,
  X,
  Wallet,
  BookmarkPlus,
  Clock,
  Database,
  Stethoscope,
} from 'lucide-react';
import {
  CAMPAIGN_STATUS_OPTIONS,
  GENERAL_SMS_TEMPLATES,
  analyzeSmsMetrics,
  bulkImportLeads,
  deduplicateLeadsByMobile,
  deleteCampaignRecord,
  deleteCustomSmsTemplate,
  deleteLeadRecords,
  downloadCampaignQrPosterPng,
  downloadSampleCsv,
  exportLeadsToCsv,
  fetchAutomasBalance,
  fetchCampaignModuleData,
  getCampaignStatus,
  getCampaignStatusMeta,
  getNextFridayDateString,
  normalizeBDMobile,
  parseCsvOrExcelText,
  renderSmsTemplate,
  saveCampaignRecord,
  saveCustomSmsTemplate,
  saveLeadRecord,
  saveSmsCampaignLog,
  sendSmsBatch,
  syncSerialPatientsToSms,
  toBanglaNum,
  toggleLeadOptOut,
  updateCampaignStatus,
} from '../../services/smsCampaignService';
import { getBDTodayString, getBDOffsetDateString } from '../../utils/bdDate';

const PUBLIC_ORIGIN = typeof window !== 'undefined' ? window.location.origin : 'https://doctors.alafiyahhospital.com';

const AGE_PRESETS = [
  { id: 'all', label: 'সব বয়স', min: '', max: '' },
  { id: 'under25', label: '২৫ এর নিচে', min: 0, max: 25 },
  { id: '26_40', label: '২৬ – ৪০ বছর', min: 26, max: 40 },
  { id: '41_60', label: '৪১ – ৬০ বছর', min: 41, max: 60 },
  { id: '60plus', label: '৬০+ প্রবীণ', min: 60, max: 120 },
];

export default function SmsCampaignManager({ hospitalId = 'alafiyah_main', user }) {
  const [subTab, setSubTab] = useState('leads'); // 'campaigns' | 'leads' | 'sms' | 'logs'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);
  const [smsGatewayReady, setSmsGatewayReady] = useState(true);

  const [campaigns, setCampaigns] = useState([]);
  const [leads, setLeads] = useState([]);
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

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [campaignFilter, setCampaignFilter] = useState('all');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [areaFilter, setAreaFilter] = useState('all');
  const [agePreset, setAgePreset] = useState('all');
  const [customMinAge, setCustomMinAge] = useState('');
  const [customMaxAge, setCustomMaxAge] = useState('');
  const [uniqueOnlyView, setUniqueOnlyView] = useState(true);
  const [syncingSerials, setSyncingSerials] = useState(false);
  const [lastSyncInfo, setLastSyncInfo] = useState(null);
  const [campaignStatusFilter, setCampaignStatusFilter] = useState('all');
  const [updatingStatusId, setUpdatingStatusId] = useState('');
  const [selectedLeadIds, setSelectedLeadIds] = useState(new Set());

  // Campaign Modal
  const [campModalOpen, setCampModalOpen] = useState(false);
  const [campForm, setCampForm] = useState({
    id: '',
    title: '',
    date: getBDTodayString(),
    venue: 'বাকলিয়া, চট্টগ্রাম',
    description: '',
    status: 'ongoing',
  });
  const [savingCamp, setSavingCamp] = useState(false);

  // QR Modal
  const [qrModalCamp, setQrModalCamp] = useState(null);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copiedId, setCopiedId] = useState('');

  // Quick Add / Edit Lead Modal
  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const [leadForm, setLeadForm] = useState({
    id: '',
    name: '',
    age: '',
    mobile: '',
    address: '',
    campaignId: 'manual',
    notes: '',
  });
  const [savingLead, setSavingLead] = useState(false);

  // Bulk Import Modal
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importCampId, setImportCampId] = useState('manual');
  const [importRawText, setImportRawText] = useState('');
  const [importOverwrite, setImportOverwrite] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importProgress, setImportProgress] = useState({ done: 0, total: 0 });

  // SMS Composer State
  const [smsMessage, setSmsMessage] = useState(GENERAL_SMS_TEMPLATES[0].text);
  const [testMobile, setTestMobile] = useState('');
  const [sendingTest, setSendingTest] = useState(false);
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
      const res = await fetchCampaignModuleData('general', hospitalId);
      setCampaigns(res.campaigns || []);
      setLeads(res.leads || []);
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
    fetchCampaignModuleData('general', hospitalId)
      .then((res) => {
        if (cancelled) return;
        setCampaigns(res.campaigns || []);
        setLeads(res.leads || []);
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

  // Auto-check Automas balance when SMS composer tab is opened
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

  // Generate QR data URL when QR modal opens
  useEffect(() => {
    if (!qrModalCamp) return undefined;
    let cancelled = false;
    const url = `${PUBLIC_ORIGIN}/camp/${qrModalCamp.id}`;
    import('qrcode')
      .then((mod) =>
        mod.default.toDataURL(url, {
          width: 280,
          margin: 2,
          color: { dark: '#0F172A', light: '#FFFFFF' },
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

  // Area & Thana options extracted from leads
  const areaOptions = useMemo(() => {
    const counts = new Map();
    leads.forEach((l) => {
      const a = String(l.area || l.thana || l.address || '').trim();
      if (!a) return;
      counts.set(a, (counts.get(a) || 0) + 1);
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 35);
  }, [leads]);

  // Department options extracted from synced serial / diagnostic patients
  const departmentOptions = useMemo(() => {
    const counts = new Map();
    leads.forEach((l) => {
      const depts = Array.isArray(l.departments) && l.departments.length > 0
        ? l.departments
        : l.department
        ? [l.department]
        : [];
      depts.forEach((d) => {
        const clean = String(d || '').trim();
        if (!clean) return;
        counts.set(clean, (counts.get(clean) || 0) + 1);
      });
    });
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [leads]);

  const serialLeadCount = useMemo(
    () => leads.filter((l) => l.campaignId === 'serial_sync' || l.source === 'serial_sync').length,
    [leads]
  );
  const diagLeadCount = useMemo(
    () => leads.filter((l) => l.campaignId === 'diagnostic_sync' || l.source === 'diagnostic_sync').length,
    [leads]
  );

  // Filtered leads (with optional cross-campaign unique mobile deduplication)
  const filteredLeads = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const presetObj = AGE_PRESETS.find((p) => p.id === agePreset);
    const minA = customMinAge !== '' ? Number(customMinAge) : presetObj?.min !== '' ? Number(presetObj.min) : null;
    const maxA = customMaxAge !== '' ? Number(customMaxAge) : presetObj?.max !== '' ? Number(presetObj.max) : null;

    const matched = leads.filter((l) => {
      if (campaignFilter !== 'all' && l.campaignId !== campaignFilter) return false;
      if (departmentFilter !== 'all') {
        const depts = Array.isArray(l.departments) && l.departments.length > 0
          ? l.departments
          : l.department
          ? [l.department]
          : [];
        if (!depts.includes(departmentFilter)) return false;
      }
      if (areaFilter !== 'all') {
        const locHay = `${l.area || ''} ${l.thana || ''} ${l.district || ''} ${l.address || ''}`.toLowerCase();
        if (!locHay.includes(areaFilter.toLowerCase())) {
          return false;
        }
      }
      if (minA !== null || maxA !== null) {
        if (l.age === '' || l.age === null || l.age === undefined) return false;
        const numAge = Number(l.age);
        if (minA !== null && numAge < minA) return false;
        if (maxA !== null && numAge > maxA) return false;
      }
      if (q) {
        const hay = `${l.name || ''} ${l.mobile || ''} ${l.address || ''} ${l.area || ''} ${l.thana || ''} ${l.department || ''} ${l.lastDoctorName || ''} ${l.campaignName || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return uniqueOnlyView ? deduplicateLeadsByMobile(matched) : matched;
  }, [leads, campaignFilter, departmentFilter, areaFilter, agePreset, customMinAge, customMaxAge, searchTerm, uniqueOnlyView]);

  const filteredCampaigns = useMemo(() => {
    if (campaignStatusFilter === 'all') return campaigns;
    return campaigns.filter((c) => getCampaignStatus(c) === campaignStatusFilter);
  }, [campaigns, campaignStatusFilter]);

  // Deduplicated SMS-ready audience based on current selection or filtered list
  const smsAudience = useMemo(() => {
    const sourceList =
      selectedLeadIds.size > 0
        ? filteredLeads.filter((l) => selectedLeadIds.has(l.id))
        : filteredLeads;
    const seen = new Set();
    const unique = [];
    let optOutSkipped = 0;
    let duplicateSkipped = 0;

    sourceList.forEach((l) => {
      if (l.smsOptOut) {
        optOutSkipped++;
        return;
      }
      const mob = normalizeBDMobile(l.mobile);
      if (!mob) return;
      if (seen.has(mob)) {
        duplicateSkipped++;
        return;
      }
      seen.add(mob);
      unique.push({ ...l, mobile: mob });
    });

    return { unique, optOutSkipped, duplicateSkipped };
  }, [filteredLeads, selectedLeadIds]);

  // KPI metrics
  const kpis = useMemo(() => {
    const uniqueAll = new Set(leads.filter((l) => !l.smsOptOut).map((l) => normalizeBDMobile(l.mobile)).filter(Boolean));
    const totalSmsSent = logs.reduce((acc, item) => acc + (item.sentCount || 0), 0);
    return {
      totalCampaigns: campaigns.length,
      totalLeads: leads.length,
      smsReadyUnique: uniqueAll.size,
      totalSmsSent,
    };
  }, [campaigns, leads, logs]);

  // CSV Import live preview
  const importPreview = useMemo(
    () => parseCsvOrExcelText(importRawText, 'general'),
    [importRawText]
  );

  // SMS live metrics & preview
  const sampleRecipient = smsAudience.unique[0] || {
    name: 'মোঃ করিম উদ্দিন',
    age: 42,
    address: 'বাকলিয়া, চট্টগ্রাম',
    area: 'বাকলিয়া',
    campaignName: campaigns[0]?.title || 'ফ্রি মেডিকেল ক্যাম্প',
  };
  const renderedPreview = renderSmsTemplate(smsMessage, sampleRecipient);
  const smsMetrics = analyzeSmsMetrics(renderedPreview);
  const estimatedTotalCredits = smsMetrics.parts * smsAudience.unique.length;

  // Handlers
  const handleSaveCampaign = async (e) => {
    e.preventDefault();
    if (campForm.title.trim().length < 3) {
      showToast('error', 'ক্যাম্পেইনের নাম লিখুন (কমপক্ষে ৩ অক্ষর)');
      return;
    }
    setSavingCamp(true);
    try {
      const res = await saveCampaignRecord({ ...campForm, type: 'general' }, hospitalId);
      setCampaigns((prev) => {
        const exists = prev.some((c) => c.id === res.campaign.id);
        return exists
          ? prev.map((c) => (c.id === res.campaign.id ? res.campaign : c))
          : [res.campaign, ...prev];
      });
      setCampModalOpen(false);
      showToast('success', 'ক্যাম্পেইন সফলভাবে সংরক্ষিত হয়েছে!');
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setSavingCamp(false);
    }
  };

  const handleDeleteCampaign = async (camp) => {
    if (!window.confirm(`"${camp.title}" ক্যাম্পেইনটি ডিলিট করতে চান? (সংগৃহীত লিডগুলো মুছে যাবে না)`)) return;
    try {
      await deleteCampaignRecord(camp.id, hospitalId);
      setCampaigns((prev) => prev.filter((c) => c.id !== camp.id));
      showToast('success', 'ক্যাম্পেইন ডিলিট করা হয়েছে');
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
      showToast('success', `ক্যাম্পেইন স্ট্যাটাস "${meta.shortLabel}" করা হয়েছে`);
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setUpdatingStatusId('');
    }
  };

  const handleSaveLead = async (e) => {
    e.preventDefault();
    const normMob = normalizeBDMobile(leadForm.mobile);
    if (!normMob) {
      showToast('error', 'সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন (যেমন: 018XXXXXXXX)');
      return;
    }
    if (leadForm.name.trim().length < 2) {
      showToast('error', 'সঠিক নাম লিখুন');
      return;
    }
    setSavingLead(true);
    try {
      const selectedCamp = campaigns.find((c) => c.id === leadForm.campaignId);
      const res = await saveLeadRecord({
        module: 'general',
        hospitalId,
        lead: {
          ...leadForm,
          mobile: normMob,
          campaignId: leadForm.campaignId || 'manual',
          campaignName: selectedCamp?.title || 'সরাসরি এন্ট্রি',
        },
      });
      setLeads((prev) => {
        const exists = prev.some((l) => l.id === res.lead.id);
        return exists
          ? prev.map((l) => (l.id === res.lead.id ? res.lead : l))
          : [res.lead, ...prev];
      });
      setLeadModalOpen(false);
      showToast('success', res.isUpdate ? 'তথ্য আপডেট করা হয়েছে' : 'নতুন লিড যোগ করা হয়েছে');
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setSavingLead(false);
    }
  };

  const handleDeleteLeads = async (ids) => {
    if (!ids.length) return;
    if (!window.confirm(`${toBanglaNum(ids.length)} টি লিড স্থায়ীভাবে ডিলিট করতে চান?`)) return;
    try {
      await deleteLeadRecords({ module: 'general', ids, hospitalId });
      const idSet = new Set(ids);
      setLeads((prev) => prev.filter((l) => !idSet.has(l.id)));
      setSelectedLeadIds(new Set());
      showToast('success', `${toBanglaNum(ids.length)} টি লিড ডিলিট করা হয়েছে`);
    } catch (err) {
      showToast('error', err.message);
    }
  };

  const handleToggleOptOut = async (lead) => {
    try {
      const next = !lead.smsOptOut;
      await toggleLeadOptOut({ module: 'general', id: lead.id, smsOptOut: next, hospitalId });
      setLeads((prev) => prev.map((l) => (l.id === lead.id ? { ...l, smsOptOut: next } : l)));
      showToast('success', next ? 'নম্বরটি SMS তালিকা থেকে বাদ দেওয়া হয়েছে' : 'নম্বরটি পুনরায় SMS তালিকায় যুক্ত হয়েছে');
    } catch (err) {
      showToast('error', err.message);
    }
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setImportRawText(String(ev.target?.result || ''));
    };
    reader.readAsText(file, 'UTF-8');
    e.target.value = '';
  };

  const handleConfirmImport = async () => {
    if (importPreview.validRows.length === 0) {
      showToast('error', 'ইমপোর্ট করার মতো কোনো বৈধ নম্বর পাওয়া যায়নি');
      return;
    }
    setImporting(true);
    setImportProgress({ done: 0, total: importPreview.validRows.length });
    try {
      const camp = campaigns.find((c) => c.id === importCampId);
      const res = await bulkImportLeads({
        module: 'general',
        hospitalId,
        campaignId: importCampId || 'csv_import',
        campaignName: camp?.title || 'CSV / Excel আপলোড',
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

  const handleSendTestSms = async () => {
    const mob = normalizeBDMobile(testMobile);
    if (!mob) {
      showToast('error', 'সঠিক ১১ সংখ্যার টেস্ট মোবাইল নম্বর দিন');
      return;
    }
    if (!smsMessage.trim()) {
      showToast('error', 'SMS মেসেজ লিখুন');
      return;
    }
    setSendingTest(true);
    try {
      const res = await sendSmsBatch({
        module: 'general',
        hospitalId,
        messageTemplate: smsMessage,
        recipients: [{ ...sampleRecipient, mobile: mob, id: '' }],
      });
      if (res.sentCount > 0) {
        showToast('success', `টেস্ট SMS সফলভাবে ${mob} নম্বরে পাঠানো হয়েছে!`);
      } else {
        showToast('error', `টেস্ট SMS ব্যর্থ: ${res.results?.[0]?.reason || 'Gateway error'}`);
      }
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setSendingTest(false);
    }
  };

  const handleSyncSerialPatients = async () => {
    setSyncingSerials(true);
    try {
      const res = await syncSerialPatientsToSms({
        includeDiagnostic: true,
        includeCancelled: false,
        hospitalId,
      });
      setLastSyncInfo(res);
      showToast(
        'success',
        `সিঙ্ক সম্পন্ন! মোট ${toBanglaNum(res.uniqueTotal)} জন ইউনিক রোগী (নতুন: ${toBanglaNum(res.imported)}, আপডেট: ${toBanglaNum(res.updated)})`
      );
      await loadData();
    } catch (err) {
      showToast('error', `সিরিয়াল সিঙ্ক ব্যর্থ: ${err.message}`);
    } finally {
      setSyncingSerials(false);
    }
  };

  const handleSaveCustomTemplate = async () => {
    if (newTplLabel.trim().length < 2) {
      showToast('error', 'টেমপ্লেটের নাম লিখুন (যেমন: শুক্রবার চেকআপ অফার)');
      return;
    }
    if (smsMessage.trim().length < 4) {
      showToast('error', 'আগে মেসেজ বক্সে আপনার টেমপ্লেট মেসেজ লিখুন');
      return;
    }
    setSavingTpl(true);
    try {
      const res = await saveCustomSmsTemplate({
        module: 'general',
        label: newTplLabel.trim(),
        text: smsMessage.trim(),
        hospitalId,
      });
      setCustomTemplates((prev) => [res.template, ...prev.filter((t) => t.id !== res.template.id)]);
      setNewTplLabel('');
      setSaveTplOpen(false);
      showToast('success', `"${res.template.label}" টেমপ্লেট সেভ করা হয়েছে!`);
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

  const handleSendBulkSms = async () => {
    if (!isAdmin) {
      showToast('error', 'বাল্ক SMS মার্কেটিং পাঠানোর অনুমতি শুধুমাত্র অ্যাডমিন/সাব-অ্যাডমিনের।');
      return;
    }
    if (smsAudience.unique.length === 0) {
      showToast('error', 'কোনো প্রাপক নেই। ফিল্টার চেক করুন।');
      return;
    }
    if (!smsMessage.trim()) {
      showToast('error', 'SMS মেসেজ লিখুন।');
      return;
    }

    const scheduledDateTime =
      sendMode === 'schedule' && scheduleDate && scheduleTime
        ? `${scheduleDate} ${scheduleTime}:00`
        : '';

    if (sendMode === 'schedule' && !scheduledDateTime) {
      showToast('error', 'শিডিউল করার জন্য সঠিক তারিখ ও সময় নির্বাচন করুন');
      return;
    }

    const scheduleNote = scheduledDateTime ? `\n⏰ শিডিউল সময়: ${scheduledDateTime}` : '\n⚡ এখনই পাঠানো হবে';
    const confirmText = `মোট ${toBanglaNum(smsAudience.unique.length)} জন ইউনিক নম্বরে SMS ${scheduledDateTime ? 'শিডিউল করবেন' : 'পাঠাবেন'}?${scheduleNote}\nআনুমানিক খরচ: ~${toBanglaNum(estimatedTotalCredits)} SMS ক্রেডিট (${smsMetrics.encodingLabel})`;
    if (!window.confirm(confirmText)) return;

    setSendingBulk(true);
    setBulkSummary(null);
    cancelBulkRef.current = false;

    const BATCH_SIZE = 20;
    const list = smsAudience.unique;
    let totalSent = 0;
    let totalFailed = 0;
    let processed = 0;
    const failedSamples = [];

    setBulkProgress({ done: 0, total: list.length, sent: 0, failed: 0 });

    try {
      for (let i = 0; i < list.length; i += BATCH_SIZE) {
        if (cancelBulkRef.current) break;
        const batch = list.slice(i, i + BATCH_SIZE).map((r) => ({
          id: r.id,
          name: r.name,
          age: r.age,
          mobile: r.mobile,
          address: r.address,
          area: r.area,
          department: r.department || '',
          campaignName: r.campaignName,
        }));

        const res = await sendSmsBatch({
          module: 'general',
          hospitalId,
          messageTemplate: smsMessage,
          scheduledDateTime,
          recipients: batch,
        });

        totalSent += res.sentCount || 0;
        totalFailed += res.failedCount || 0;
        processed += batch.length;
        (res.results || [])
          .filter((r) => !r.sent)
          .slice(0, 5)
          .forEach((f) => failedSamples.push(f));

        setBulkProgress({ done: processed, total: list.length, sent: totalSent, failed: totalFailed });
      }

      const activeCamp = campaigns.find((c) => c.id === campaignFilter);
      const sourceTitle =
        campaignFilter === 'serial_sync'
          ? 'অনলাইন সিরিয়াল রোগী'
          : campaignFilter === 'diagnostic_sync'
          ? 'ডায়াগনস্টিক বুকিং রোগী'
          : activeCamp?.title || 'সাধারণ SMS মার্কেটিং';
      const filterDesc = [
        sourceTitle,
        departmentFilter !== 'all' ? `বিভাগ: ${departmentFilter}` : null,
        areaFilter !== 'all' ? `এলাকা: ${areaFilter}` : null,
        agePreset !== 'all' ? AGE_PRESETS.find((p) => p.id === agePreset)?.label : null,
        selectedLeadIds.size > 0 ? `নির্বাচিত ${selectedLeadIds.size} জন` : null,
      ]
        .filter(Boolean)
        .join(' · ');

      const logRes = await saveSmsCampaignLog(
        {
          channelType: 'general_marketing',
          campaignId: campaignFilter === 'all' ? '' : campaignFilter,
          campaignName: sourceTitle,
          filterSummary: filterDesc,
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

      if (logRes?.log) {
        setLogs((prev) => [logRes.log, ...prev]);
      }

      setBulkSummary({
        stopped: cancelBulkRef.current,
        processed,
        totalSent,
        totalFailed,
        scheduledDateTime,
        failedSamples: failedSamples.slice(0, 6),
      });
      showToast(
        totalSent > 0 ? 'success' : 'error',
        `${scheduledDateTime ? 'শিডিউল SMS সেট সম্পন্ন' : 'SMS পাঠানো শেষ'}: সফল ${toBanglaNum(totalSent)} · ব্যর্থ ${toBanglaNum(totalFailed)}`
      );
      if (totalSent > 0) checkBalance();
    } catch (err) {
      showToast('error', `বাল্ক SMS ত্রুটি: ${err.message}`);
    } finally {
      setSendingBulk(false);
    }
  };

  const copyLink = async (campId) => {
    const url = `${PUBLIC_ORIGIN}/camp/${campId}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(campId);
      showToast('success', 'ক্যাম্প ফর্মের লিংক কপি হয়েছে!');
      setTimeout(() => setCopiedId(''), 2000);
    } catch {
      window.prompt('লিংকটি কপি করুন:', url);
    }
  };

  const insertPlaceholder = (token) => {
    setSmsMessage((prev) => `${prev}${prev && !prev.endsWith(' ') ? ' ' : ''}${token}`);
  };

  const allFilteredSelected =
    filteredLeads.length > 0 && filteredLeads.every((l) => selectedLeadIds.has(l.id));

  const toggleSelectAll = () => {
    if (allFilteredSelected) {
      setSelectedLeadIds(new Set());
    } else {
      setSelectedLeadIds(new Set(filteredLeads.map((l) => l.id)));
    }
  };

  return (
    <div className="smc-root">
      <style>{`
        .smc-root {
          font-family: "Tiro Bangla", 'Hind Siliguri', 'Noto Sans Bengali', system-ui, sans-serif;
          color: #0f172a;
        }
        .smc-hero {
          background: linear-gradient(135deg, #0f3057 0%, #0d7c73 100%);
          border-radius: 16px;
          padding: 20px 24px;
          color: #fff;
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          margin-bottom: 20px;
          box-shadow: 0 10px 28px -12px rgba(13, 124, 115, 0.45);
        }
        .smc-hero h2 { margin: 0 0 4px 0; font-size: 21px; font-weight: 700; display: flex; align-items: center; gap: 8px; color: #ffffff !important; }
        .smc-hero p { margin: 0; font-size: 13.5px; color: rgba(255,255,255,0.94) !important; }
        .smc-card h3, .smc-card h4, .smc-modal h3 { color: #0f172a !important; }
        .smc-close-btn { border: none; background: #f1f5f9; color: #334155 !important; border-radius: 8px; width: 32px; height: 32px; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
        .smc-close-btn:hover { background: #e2e8f0; color: #0f172a !important; }
        .smc-hero-actions { display: flex; flex-wrap: wrap; gap: 8px; }
        .smc-btn {
          display: inline-flex; align-items: center; justify-content: center; gap: 8px;
          min-height: 38px; padding: 8px 16px; border-radius: 10px; font-size: 13.5px; font-weight: 600;
          cursor: pointer; border: 1px solid transparent; transition: all 0.16s ease;
          font-family: inherit;
        }
        .smc-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .smc-btn-white { background: #fff; color: #0f3057 !important; }
        .smc-btn-white:hover:not(:disabled) { background: #f0faf9; transform: translateY(-1px); }
        .smc-btn-glass { background: rgba(255,255,255,0.18); color: #ffffff !important; border-color: rgba(255,255,255,0.34); }
        .smc-btn-glass:hover:not(:disabled) { background: rgba(255,255,255,0.28); }
        .smc-btn-teal { background: #0d7c73; color: #ffffff !important; }
        .smc-btn-teal:hover:not(:disabled) { background: #0a635b; }
        .smc-btn-navy { background: #12366a; color: #ffffff !important; }
        .smc-btn-navy:hover:not(:disabled) { background: #0d2850; }
        .smc-btn-outline { background: #fff; color: #1e293b !important; border-color: #cbd5e1; }
        .smc-btn-outline:hover:not(:disabled) { background: #f8fafc; border-color: #94a3b8; }
        .smc-btn-danger { background: #fee2e2; color: #991b1b !important; border-color: #fecaca; }
        .smc-btn-danger:hover:not(:disabled) { background: #fecaca; }
        .smc-status-tabs { display: inline-flex; flex-wrap: wrap; gap: 6px; margin-bottom: 14px; }
        .smc-status-tab {
          padding: 7px 13px; border-radius: 999px; border: 1.5px solid #cbd5e1;
          background: #fff; color: #334155 !important; font-size: 12.5px; font-weight: 700;
          cursor: pointer; font-family: inherit;
        }
        .smc-status-tab.active { background: #0f3057; color: #ffffff !important; border-color: #0f3057; }
        .smc-sms-meter-box {
          margin-top: 12px; background: #f8fafc; border: 1.5px solid #e2e8f0;
          border-radius: 12px; padding: 12px; color: #0f172a;
        }
        .smc-sms-meter-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-top: 8px; }
        .smc-sms-stat {
          background: #fff; border: 1px solid #e2e8f0; border-radius: 10px;
          padding: 8px 6px; text-align: center;
        }
        .smc-sms-stat-lbl { font-size: 11px; color: #475569; font-weight: 600; }
        .smc-sms-stat-val { font-size: 17px; font-weight: 800; color: #0f172a; margin-top: 2px; }
        .smc-kpi-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
          margin-bottom: 20px;
          align-items: stretch;
        }
        .smc-kpi {
          background: #fff; border: 1px solid #e2e8f0; border-radius: 14px;
          padding: 16px; height: 100%; display: flex; flex-direction: column; justify-content: space-between;
          box-shadow: 0 4px 14px rgba(15,23,42,0.03);
        }
        .smc-kpi-label { font-size: 12.5px; color: #64748b; font-weight: 600; }
        .smc-kpi-val { font-size: 26px; font-weight: 800; color: #0f172a; margin-top: 4px; font-family: 'Inter', 'Hind Siliguri', sans-serif; }
        .smc-subtabs {
          display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 20px;
          background: #fff; padding: 4px; border-radius: 12px; border: 1px solid #e2e8f0;
        }
        .smc-subtab {
          flex: 1; min-width: 140px; min-height: 40px; padding: 8px 16px; border-radius: 8px; border: none;
          background: transparent; color: #334155 !important; font-weight: 700; font-size: 13.5px;
          cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px;
          font-family: inherit; transition: all 0.15s ease;
        }
        .smc-subtab.active { background: #0d7c73; color: #ffffff !important; box-shadow: 0 4px 12px rgba(13,124,115,0.28); }
        .smc-card {
          background: #fff; border: 1px solid #e2e8f0; border-radius: 16px;
          padding: 20px; box-shadow: 0 4px 18px rgba(15,23,42,0.035);
          margin-bottom: 20px;
        }
        .smc-filter-bar {
          display: flex; flex-wrap: wrap; gap: 8px; align-items: center;
          background: #f8fafc; padding: 12px 16px; border-radius: 12px;
          border: 1px solid #e2e8f0; margin-bottom: 16px;
        }
        .smc-input, .smc-select, .smc-textarea {
          min-height: 38px; padding: 8px 12px; border: 1.5px solid #cbd5e1; border-radius: 8px;
          font-size: 13.5px; font-family: inherit; background: #fff; color: #0f172a;
          outline: none; box-sizing: border-box;
        }
        .smc-input:focus, .smc-select:focus, .smc-textarea:focus {
          border-color: #0d7c73; box-shadow: 0 0 0 3px rgba(13,124,115,0.12);
        }
        .smc-table-wrap { overflow-x: auto; border-radius: 12px; border: 1px solid #e2e8f0; }
        .smc-table { width: 100%; border-collapse: collapse; min-width: 760px; font-size: 13.5px; }
        .smc-table th {
          background: #f8fafc; color: #475569; font-weight: 700; text-align: left;
          padding: 12px; border-bottom: 1.5px solid #e2e8f0; font-size: 12.5px;
        }
        .smc-table td { padding: 12px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
        .smc-table tr:hover td { background: #f8fafc; }
        .smc-mobile-list { display: none; }
        .smc-camp-grid {
          display: grid; grid-template-columns: repeat(auto-fill, minmax(min(300px, 100%), 1fr)); gap: 16px; align-items: stretch;
        }
        .smc-sms-grid {
          display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.95fr); gap: 20px; align-items: start;
        }
        .smc-modal-overlay {
          position: fixed; inset: 0; background: rgba(15,23,42,0.48); z-index: 9999;
          display: flex; align-items: center; justify-content: center; padding: 16px;
          backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
        }
        .smc-modal {
          background: rgba(255,255,255,0.95); backdrop-filter: blur(22px) saturate(185%);
          -webkit-backdrop-filter: blur(22px) saturate(185%);
          border: 1px solid rgba(255,255,255,0.88);
          border-radius: 20px; width: 100%; max-width: 560px;
          max-height: 90vh; overflow-y: auto; padding: 22px 24px;
          box-shadow: 0 28px 68px rgba(15,23,42,0.30), inset 0 1px 0 #ffffff;
        }
        .smc-phone-mockup {
          background: #0f172a; border-radius: 22px; padding: 16px; color: #fff;
        }
        .smc-sms-bubble {
          background: #e6f4f1; color: #0f172a; border-radius: 14px 14px 14px 4px;
          padding: 12px 14px; font-size: 13.5px; line-height: 1.6; white-space: pre-wrap;
          word-break: break-word;
        }
        @media (max-width: 900px) {
          .smc-kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .smc-sms-grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 640px) {
          .smc-hero { padding: 16px; }
          .smc-hero h2 { font-size: 18px; }
          .smc-card { padding: 14px; }
          .smc-table-wrap { display: none; }
          .smc-mobile-list { display: flex; flex-direction: column; gap: 10px; }
          .smc-subtab { min-width: 46%; font-size: 12.5px; padding: 9px 10px; }
        }
      `}</style>

      {/* Toast */}
      {toast && (
        <div
          style={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            zIndex: 10001,
            background: toast.type === 'success' ? 'rgba(6, 95, 70, 0.88)' : 'rgba(153, 27, 27, 0.88)',
            backdropFilter: 'blur(18px) saturate(180%)',
            WebkitBackdropFilter: 'blur(18px) saturate(180%)',
            border: '1px solid rgba(255, 255, 255, 0.24)',
            color: '#fff',
            padding: '12px 18px',
            borderRadius: '999px',
            boxShadow: '0 14px 34px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.28)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: '14px',
            fontWeight: 600,
            maxWidth: '90vw',
          }}
        >
          {toast.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Hero Header */}
      <div className="smc-hero">
        <div>
          <h2>
            <MessageSquare size={22} /> ক্যাম্পেইন CRM ও SMS মার্কেটিং
          </h2>
          <p>
            বিভিন্ন মেডিকেল ক্যাম্প থেকে নাম, বয়স, মোবাইল ও ঠিকানা সংগ্রহ করুন এবং এলাকা ও বয়স ফিল্টার করে টার্গেটেড SMS পাঠান।
          </p>
        </div>
        <div className="smc-hero-actions">
          <button
            type="button"
            className="smc-btn smc-btn-white"
            disabled={syncingSerials}
            onClick={handleSyncSerialPatients}
          >
            <Database size={16} /> {syncingSerials ? 'সিঙ্ক হচ্ছে...' : 'সিরিয়াল রোগী সিঙ্ক'}
          </button>
          <button
            type="button"
            className="smc-btn smc-btn-glass"
            onClick={() => {
              setCampForm({
                id: '',
                title: '',
                date: getBDTodayString(),
                venue: 'বাকলিয়া, চট্টগ্রাম',
                description: '',
                status: 'ongoing',
              });
              setCampModalOpen(true);
            }}
          >
            <Plus size={16} /> নতুন ক্যাম্পেইন + QR
          </button>
          <button
            type="button"
            className="smc-btn smc-btn-glass"
            onClick={() => {
              setImportCampId(campaigns[0]?.id || 'manual');
              setImportModalOpen(true);
            }}
          >
            <Upload size={16} /> Excel / CSV আপলোড
          </button>
          <button
            type="button"
            className="smc-btn smc-btn-glass"
            onClick={() => {
              setLeadForm({
                id: '',
                name: '',
                age: '',
                mobile: '',
                address: '',
                campaignId: campaigns[0]?.id || 'manual',
                notes: '',
              });
              setLeadModalOpen(true);
            }}
          >
            <Plus size={16} /> দ্রুত এন্ট্রি
          </button>
          <button type="button" className="smc-btn smc-btn-glass" onClick={loadData} disabled={loading}>
            <RefreshCw size={15} />
          </button>
        </div>
      </div>

      {!smsGatewayReady && (
        <div
          style={{
            background: '#fffbeb',
            border: '1px solid #fcd34d',
            color: '#92400e',
            borderRadius: 12,
            padding: '12px 16px',
            marginBottom: 14,
            fontSize: 13.5,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <AlertCircle size={18} />
          <span>
            সতর্কতা: Vercel Environment Variables-এ <code>AUTOMAS_API_KEY</code> কনফিগার করা না থাকলে SMS যাবে না।
          </span>
        </div>
      )}

      {error && (
        <div
          style={{
            background: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#991b1b',
            borderRadius: 12,
            padding: '12px 16px',
            marginBottom: 14,
            fontSize: 13.5,
          }}
        >
          ⚠️ {error}
        </div>
      )}

      {lastSyncInfo && (
        <div
          style={{
            background: '#ecfdf5',
            border: '1px solid #a7f3d0',
            color: '#065f46',
            borderRadius: 12,
            padding: '11px 16px',
            marginBottom: 14,
            fontSize: 13.5,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <span>
            ✅ <strong>সিরিয়াল ও ডায়াগনস্টিক সিঙ্ক সম্পন্ন:</strong> {toBanglaNum(lastSyncInfo.scannedAppointments)} টি সিরিয়াল ও {toBanglaNum(lastSyncInfo.scannedDiagnostics)} টি ডায়াগনস্টিক বুকিং থেকে মোট{' '}
            <strong>{toBanglaNum(lastSyncInfo.uniqueTotal)} জন ইউনিক রোগী</strong> (নতুন {toBanglaNum(lastSyncInfo.imported)}, আপডেট {toBanglaNum(lastSyncInfo.updated)}) যুক্ত হয়েছে।
          </span>
          <button type="button" onClick={() => setLastSyncInfo(null)} className="smc-close-btn" style={{ width: 26, height: 26 }}>
            <X size={14} />
          </button>
        </div>
      )}

      {/* KPI Row */}
      <div className="smc-kpi-grid">
        <div className="smc-kpi">
          <div className="smc-kpi-label">মোট সাধারণ ক্যাম্পেইন</div>
          <div className="smc-kpi-val" style={{ color: '#0f3057' }}>
            {toBanglaNum(kpis.totalCampaigns)}
          </div>
        </div>
        <div className="smc-kpi">
          <div className="smc-kpi-label">মোট সংগৃহীত লিড</div>
          <div className="smc-kpi-val" style={{ color: '#0d7c73' }}>
            {toBanglaNum(kpis.totalLeads)}
          </div>
        </div>
        <div className="smc-kpi">
          <div className="smc-kpi-label">SMS যোগ্য ইউনিক নম্বর</div>
          <div className="smc-kpi-val" style={{ color: '#0369a1' }}>
            {toBanglaNum(kpis.smsReadyUnique)}
          </div>
        </div>
        <div className="smc-kpi">
          <div className="smc-kpi-label">মোট পাঠানো মার্কেটিং SMS</div>
          <div className="smc-kpi-val" style={{ color: '#7c3aed' }}>
            {toBanglaNum(kpis.totalSmsSent)}
          </div>
        </div>
      </div>

      {/* Sub Tabs */}
      <div className="smc-subtabs">
        <button
          type="button"
          className={`smc-subtab ${subTab === 'leads' ? 'active' : ''}`}
          onClick={() => setSubTab('leads')}
        >
          <Users size={16} /> সংগৃহীত লিড ({toBanglaNum(leads.length)})
        </button>
        <button
          type="button"
          className={`smc-subtab ${subTab === 'campaigns' ? 'active' : ''}`}
          onClick={() => setSubTab('campaigns')}
        >
          <QrCode size={16} /> ক্যাম্পেইন ও QR ফর্ম ({toBanglaNum(campaigns.length)})
        </button>
        <button
          type="button"
          className={`smc-subtab ${subTab === 'sms' ? 'active' : ''}`}
          onClick={() => setSubTab('sms')}
        >
          <Send size={16} /> SMS মার্কেটিং পাঠান ({toBanglaNum(smsAudience.unique.length)})
        </button>
        <button
          type="button"
          className={`smc-subtab ${subTab === 'logs' ? 'active' : ''}`}
          onClick={() => setSubTab('logs')}
        >
          <History size={16} /> পাঠানো SMS লগ ({toBanglaNum(logs.length)})
        </button>
      </div>

      {loading ? (
        <div className="smc-card" style={{ textAlign: 'center', padding: 48, color: '#64748b' }}>
          লোড হচ্ছে...
        </div>
      ) : (
        <>
          {/* ================= TAB 1: LEADS ================= */}
          {subTab === 'leads' && (
            <div className="smc-card">
              <div className="smc-filter-bar">
                <div style={{ flex: '1 1 220px', position: 'relative' }}>
                  <Search
                    size={16}
                    style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }}
                  />
                  <input
                    type="text"
                    className="smc-input"
                    style={{ width: '100%', paddingLeft: 34 }}
                    placeholder="নাম, মোবাইল বা ঠিকানা খুঁজুন..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>

                <select
                  className="smc-select"
                  value={campaignFilter}
                  onChange={(e) => setCampaignFilter(e.target.value)}
                >
                  <option value="all">সব উৎস (ক্যাম্পেইন + সিরিয়াল)</option>
                  <option value="serial_sync">🏥 অনলাইন সিরিয়াল রোগী ({toBanglaNum(serialLeadCount)})</option>
                  {diagLeadCount > 0 && (
                    <option value="diagnostic_sync">🧪 ডায়াগনস্টিক বুকিং ({toBanglaNum(diagLeadCount)})</option>
                  )}
                  {campaigns.map((c) => (
                    <option key={c.id} value={c.id}>
                      📋 {c.title}
                    </option>
                  ))}
                  <option value="manual">সরাসরি এন্ট্রি</option>
                  <option value="csv_import">CSV আপলোড</option>
                </select>

                {departmentOptions.length > 0 && (
                  <select
                    className="smc-select"
                    value={departmentFilter}
                    onChange={(e) => setDepartmentFilter(e.target.value)}
                  >
                    <option value="all">সব বিভাগ ({toBanglaNum(departmentOptions.length)})</option>
                    {departmentOptions.map(([dept, count]) => (
                      <option key={dept} value={dept}>
                        🩺 {dept} ({toBanglaNum(count)})
                      </option>
                    ))}
                  </select>
                )}

                <select
                  className="smc-select"
                  value={areaFilter}
                  onChange={(e) => setAreaFilter(e.target.value)}
                >
                  <option value="all">সব এলাকা / লোকেশন</option>
                  {areaOptions.map(([area, count]) => (
                    <option key={area} value={area}>
                      📍 {area} ({toBanglaNum(count)})
                    </option>
                  ))}
                </select>

                <select
                  className="smc-select"
                  value={agePreset}
                  onChange={(e) => {
                    setAgePreset(e.target.value);
                    setCustomMinAge('');
                    setCustomMaxAge('');
                  }}
                >
                  {AGE_PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>

                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <input
                    type="number"
                    min="0"
                    max="120"
                    placeholder="Min বয়স"
                    className="smc-input"
                    style={{ width: 84, padding: '8px 8px' }}
                    value={customMinAge}
                    onChange={(e) => {
                      setCustomMinAge(e.target.value);
                      setAgePreset('all');
                    }}
                  />
                  <span style={{ color: '#64748b' }}>–</span>
                  <input
                    type="number"
                    min="0"
                    max="120"
                    placeholder="Max"
                    className="smc-input"
                    style={{ width: 76, padding: '8px 8px' }}
                    value={customMaxAge}
                    onChange={(e) => {
                      setCustomMaxAge(e.target.value);
                      setAgePreset('all');
                    }}
                  />
                </div>
              </div>

              {/* Action Strip */}
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                  marginBottom: 14,
                }}
              >
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, fontSize: 13.5, color: '#334155' }}>
                  <span>
                    ফিল্টারকৃত: <strong>{toBanglaNum(filteredLeads.length)}</strong> জন · SMS যোগ্য ইউনিক:{' '}
                    <strong style={{ color: '#0d7c73' }}>{toBanglaNum(smsAudience.unique.length)}</strong> জন
                    {selectedLeadIds.size > 0 && (
                      <span style={{ marginLeft: 8, color: '#12366a', fontWeight: 700 }}>
                        ({toBanglaNum(selectedLeadIds.size)} জন নির্বাচিত)
                      </span>
                    )}
                  </span>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 700, color: '#0f3057', cursor: 'pointer', background: '#eff6ff', padding: '4px 10px', borderRadius: 999, border: '1px solid #bfdbfe' }}>
                    <input
                      type="checkbox"
                      checked={uniqueOnlyView}
                      onChange={(e) => setUniqueOnlyView(e.target.checked)}
                    />
                    শুধু ইউনিক নম্বর (ডুপ্লিকেট লুকান)
                  </label>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {selectedLeadIds.size > 0 && (
                    <button
                      type="button"
                      className="smc-btn smc-btn-danger"
                      onClick={() => handleDeleteLeads(Array.from(selectedLeadIds))}
                    >
                      <Trash2 size={14} /> নির্বাচিত ডিলিট
                    </button>
                  )}
                  <button
                    type="button"
                    className="smc-btn smc-btn-outline"
                    onClick={() =>
                      exportLeadsToCsv(
                        deduplicateLeadsByMobile(filteredLeads),
                        'general',
                        `alafiyah-unique-master-contacts-${getBDTodayString()}.csv`
                      )
                    }
                    disabled={filteredLeads.length === 0}
                  >
                    <Download size={14} /> মাস্টার ইউনিক CSV ব্যাকআপ
                  </button>
                  <button
                    type="button"
                    className="smc-btn smc-btn-teal"
                    onClick={() => setSubTab('sms')}
                    disabled={smsAudience.unique.length === 0}
                  >
                    <Send size={14} /> এদেরকে SMS পাঠান ({toBanglaNum(smsAudience.unique.length)})
                  </button>
                </div>
              </div>

              {filteredLeads.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '42px 16px', color: '#64748b', background: '#f8fafc', borderRadius: 12 }}>
                  <Users size={34} style={{ opacity: 0.4, marginBottom: 8 }} />
                  <p style={{ margin: '0 0 12px 0', fontWeight: 600 }}>কোনো ক্যাম্পেইন লিড পাওয়া যায়নি</p>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="smc-btn smc-btn-teal"
                      onClick={() => {
                        setLeadForm({ id: '', name: '', age: '', mobile: '', address: '', campaignId: campaigns[0]?.id || 'manual', notes: '' });
                        setLeadModalOpen(true);
                      }}
                    >
                      <Plus size={15} /> প্রথম লিড যোগ করুন
                    </button>
                    <button
                      type="button"
                      className="smc-btn smc-btn-outline"
                      onClick={() => setImportModalOpen(true)}
                    >
                      <Upload size={15} /> Excel / CSV আপলোড করুন
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Desktop Table */}
                  <div className="smc-table-wrap">
                    <table className="smc-table">
                      <thead>
                        <tr>
                          <th style={{ width: 36 }}>
                            <input type="checkbox" checked={allFilteredSelected} onChange={toggleSelectAll} />
                          </th>
                          <th>নাম ও উৎস</th>
                          <th>বয়স</th>
                          <th>মোবাইল নম্বর</th>
                          <th>ঠিকানা / এলাকা</th>
                          <th>ক্যাম্পেইন</th>
                          <th>স্ট্যাটাস</th>
                          <th style={{ textAlign: 'right' }}>অ্যাকশন</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredLeads.slice(0, 300).map((lead) => (
                          <tr key={lead.id}>
                            <td>
                              <input
                                type="checkbox"
                                checked={selectedLeadIds.has(lead.id)}
                                onChange={(e) => {
                                  const next = new Set(selectedLeadIds);
                                  if (e.target.checked) next.add(lead.id);
                                  else next.delete(lead.id);
                                  setSelectedLeadIds(next);
                                }}
                              />
                            </td>
                            <td>
                              <div style={{ fontWeight: 700, color: '#0f172a' }}>{lead.name}</div>
                              <div style={{ fontSize: 11.5, color: '#475569' }}>
                                {lead.source === 'serial_sync'
                                  ? `🏥 সিরিয়াল রোগী${lead.visitCount > 1 ? ` · ${toBanglaNum(lead.visitCount)} বার ভিজিট` : ''}`
                                  : lead.source === 'diagnostic_sync'
                                  ? '🧪 ডায়াগনস্টিক রোগী'
                                  : lead.source === 'qr_form'
                                  ? '📱 QR ফর্ম'
                                  : lead.source === 'csv_import'
                                  ? '📊 CSV আপলোড'
                                  : '👤 অ্যাডমিন'}{' '}
                                · {String(lead.lastVisitDate || lead.createdAt || '').slice(0, 10)}
                              </div>
                            </td>
                            <td>{lead.age !== '' && lead.age !== undefined ? `${toBanglaNum(lead.age)} বছর` : '—'}</td>
                            <td>
                              <a
                                href={`tel:${lead.mobile}`}
                                style={{ color: '#0f3057', fontWeight: 700, textDecoration: 'none', fontFamily: 'Inter, sans-serif' }}
                              >
                                {lead.mobile}
                              </a>
                            </td>
                            <td style={{ maxWidth: 220, color: '#334155' }}>
                              <div>{lead.address || '—'}</div>
                              {lead.thana && !String(lead.address || '').includes(lead.thana) && (
                                <div style={{ fontSize: 11.5, color: '#0f766e', fontWeight: 600 }}>থানা: {lead.thana}</div>
                              )}
                            </td>
                            <td>
                              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
                                <span
                                  style={{
                                    display: 'inline-block',
                                    background: lead.source === 'serial_sync' ? '#dcfce7' : lead.source === 'diagnostic_sync' ? '#f3e8ff' : '#e0f2fe',
                                    color: lead.source === 'serial_sync' ? '#166534' : lead.source === 'diagnostic_sync' ? '#6b21a8' : '#0369a1',
                                    padding: '3px 9px',
                                    borderRadius: 999,
                                    fontSize: 12,
                                    fontWeight: 600,
                                  }}
                                >
                                  {Array.isArray(lead.allSources) && lead.allSources.length > 1
                                    ? `${lead.allSources[0]} +${toBanglaNum(lead.allSources.length - 1)}`
                                    : lead.campaignName || 'সরাসরি'}
                                </span>
                                {lead.department && (
                                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11.5, color: '#0f766e', fontWeight: 700 }}>
                                    <Stethoscope size={11} /> {lead.department}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td>
                              {lead.smsOptOut ? (
                                <span style={{ background: '#fee2e2', color: '#991b1b', padding: '3px 8px', borderRadius: 999, fontSize: 11.5, fontWeight: 700 }}>
                                  SMS বন্ধ
                                </span>
                              ) : (
                                <span style={{ background: '#dcfce7', color: '#166534', padding: '3px 8px', borderRadius: 999, fontSize: 11.5, fontWeight: 700 }}>
                                  সক্রিয়
                                </span>
                              )}
                            </td>
                            <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                              <button
                                type="button"
                                title={lead.smsOptOut ? 'SMS চালু করুন' : 'SMS বন্ধ (Opt-Out)'}
                                onClick={() => handleToggleOptOut(lead)}
                                style={{ padding: '5px 8px', marginRight: 5, borderRadius: 7, border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer', color: lead.smsOptOut ? '#0d7c73' : '#64748b' }}
                              >
                                <Ban size={14} />
                              </button>
                              <button
                                type="button"
                                title="এডিট"
                                onClick={() => {
                                  setLeadForm({
                                    id: lead.id,
                                    name: lead.name || '',
                                    age: lead.age ?? '',
                                    mobile: lead.mobile || '',
                                    address: lead.address || '',
                                    campaignId: lead.campaignId || 'manual',
                                    notes: lead.notes || '',
                                  });
                                  setLeadModalOpen(true);
                                }}
                                style={{ padding: '5px 8px', marginRight: 5, borderRadius: 7, border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer', color: '#12366a' }}
                              >
                                <Edit3 size={14} />
                              </button>
                              <button
                                type="button"
                                title="ডিলিট"
                                onClick={() => handleDeleteLeads([lead.id])}
                                style={{ padding: '5px 8px', borderRadius: 7, border: '1px solid #fecaca', background: '#fef2f2', cursor: 'pointer', color: '#dc2626' }}
                              >
                                <Trash2 size={14} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Card List */}
                  <div className="smc-mobile-list">
                    {filteredLeads.slice(0, 150).map((lead) => (
                      <div
                        key={lead.id}
                        style={{
                          border: '1px solid #e2e8f0',
                          borderRadius: 12,
                          padding: 13,
                          background: '#fff',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 15, color: '#0f172a' }}>{lead.name}</div>
                            <div style={{ fontSize: 12.5, color: '#475569' }}>
                              বয়স: {lead.age !== '' && lead.age !== undefined ? `${toBanglaNum(lead.age)} বছর` : '—'} · {lead.campaignName || 'সরাসরি'}
                            </div>
                            {lead.department && (
                              <div style={{ fontSize: 12, color: '#0f766e', fontWeight: 700, marginTop: 2 }}>
                                🩺 {lead.department}{lead.visitCount > 1 ? ` · ${toBanglaNum(lead.visitCount)} বার ভিজিট` : ''}
                              </div>
                            )}
                          </div>
                          <span
                            style={{
                              background: lead.smsOptOut ? '#fee2e2' : '#dcfce7',
                              color: lead.smsOptOut ? '#991b1b' : '#166534',
                              padding: '2px 8px',
                              borderRadius: 999,
                              fontSize: 11,
                              fontWeight: 700,
                            }}
                          >
                            {lead.smsOptOut ? 'SMS বন্ধ' : 'সক্রিয়'}
                          </span>
                        </div>
                        <div style={{ marginTop: 8, fontSize: 13.5, display: 'flex', flexDirection: 'column', gap: 4 }}>
                          <a href={`tel:${lead.mobile}`} style={{ color: '#0d7c73', fontWeight: 700, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            <Phone size={13} /> {lead.mobile}
                          </a>
                          <div style={{ color: '#475569', display: 'flex', alignItems: 'center', gap: 6 }}>
                            <MapPin size={13} /> {lead.address || 'ঠিকানা নেই'}
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                          <button
                            type="button"
                            className="smc-btn smc-btn-outline"
                            style={{ flex: 1, padding: '6px 10px', fontSize: 12.5 }}
                            onClick={() => {
                              setLeadForm({
                                id: lead.id,
                                name: lead.name || '',
                                age: lead.age ?? '',
                                mobile: lead.mobile || '',
                                address: lead.address || '',
                                campaignId: lead.campaignId || 'manual',
                                notes: lead.notes || '',
                              });
                              setLeadModalOpen(true);
                            }}
                          >
                            <Edit3 size={13} /> এডিট
                          </button>
                          <button
                            type="button"
                            className="smc-btn smc-btn-danger"
                            style={{ padding: '6px 10px', fontSize: 12.5 }}
                            onClick={() => handleDeleteLeads([lead.id])}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* ================= TAB 2: CAMPAIGNS & QR ================= */}
          {subTab === 'campaigns' && (
            <div className="smc-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: 17 }}>সাধারণ ক্যাম্পেইন ও পাবলিক QR রেজিস্ট্রেশন ফর্ম</h3>
                  <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748b' }}>
                    প্রতিটি ক্যাম্পেইনের আলাদা QR কোড ও লিংক তৈরি হয় — মাঠে স্টাফ বা অংশগ্রহণকারীরা স্ক্যান করে সাথে সাথে এন্ট্রি দিতে পারবেন।
                  </p>
                </div>
                <button
                  type="button"
                  className="smc-btn smc-btn-teal"
                  onClick={() => {
                    setCampForm({ id: '', title: '', date: getBDTodayString(), venue: 'বাকলিয়া, চট্টগ্রাম', description: '', status: 'ongoing' });
                    setCampModalOpen(true);
                  }}
                >
                  <Plus size={16} /> নতুন ক্যাম্পেইন তৈরি করুন
                </button>
              </div>

              {/* Status Filter Bar */}
              <div className="smc-status-tabs">
                <button
                  type="button"
                  className={`smc-status-tab ${campaignStatusFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setCampaignStatusFilter('all')}
                >
                  সব ক্যাম্পেইন ({toBanglaNum(campaigns.length)})
                </button>
                {CAMPAIGN_STATUS_OPTIONS.map((st) => {
                  const cnt = campaigns.filter((c) => getCampaignStatus(c) === st.value).length;
                  return (
                    <button
                      key={st.value}
                      type="button"
                      className={`smc-status-tab ${campaignStatusFilter === st.value ? 'active' : ''}`}
                      onClick={() => setCampaignStatusFilter(st.value)}
                    >
                      {st.shortLabel} ({toBanglaNum(cnt)})
                    </button>
                  );
                })}
              </div>

              {filteredCampaigns.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 40, background: '#f8fafc', borderRadius: 12, color: '#475569', fontWeight: 600 }}>
                  এই স্ট্যাটাসে কোনো সাধারণ ক্যাম্পেইন পাওয়া যায়নি।
                </div>
              ) : (
                <div className="smc-camp-grid">
                  {filteredCampaigns.map((camp) => {
                    const count = leads.filter((l) => l.campaignId === camp.id).length;
                    const publicUrl = `${PUBLIC_ORIGIN}/camp/${camp.id}`;
                    const campStatus = getCampaignStatus(camp);
                    const statusMeta = getCampaignStatusMeta(campStatus);
                    return (
                      <div
                        key={camp.id}
                        style={{
                          border: '1px solid #e2e8f0',
                          borderRadius: 14,
                          padding: 16,
                          background: '#fff',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          gap: 12,
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                            <h4 style={{ margin: 0, fontSize: 16, color: '#0f3057' }}>{camp.title}</h4>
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
                            📅 {camp.date || 'তারিখ নির্ধারিত নয়'} · 📍 {camp.venue || 'বাকলিয়া, চট্টগ্রাম'}
                          </div>
                          {camp.description && (
                            <p style={{ margin: '8px 0 0', fontSize: 13, color: '#334155' }}>{camp.description}</p>
                          )}

                          {/* 1-Click Campaign Status Switcher */}
                          <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ fontSize: 12, fontWeight: 700, color: '#334155', whiteSpace: 'nowrap' }}>স্ট্যাটাস বদলান:</span>
                            <select
                              className="smc-select"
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

                          <div
                            style={{
                              marginTop: 12,
                              background: '#f0faf9',
                              border: '1px solid #ccfbf1',
                              borderRadius: 10,
                              padding: '8px 12px',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              fontSize: 13,
                            }}
                          >
                            <span style={{ color: '#0f766e', fontWeight: 600 }}>সংগৃহীত লিড</span>
                            <strong style={{ fontSize: 18, color: '#0f3057' }}>{toBanglaNum(count)} জন</strong>
                          </div>
                        </div>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                          <button
                            type="button"
                            className="smc-btn smc-btn-teal"
                            style={{ flex: 1, padding: '8px 10px', fontSize: 12.5 }}
                            onClick={() => { setQrDataUrl(''); setQrModalCamp(camp); }}
                          >
                            <QrCode size={14} /> QR কোড ও পোস্টার
                          </button>
                          <button
                            type="button"
                            className="smc-btn smc-btn-outline"
                            style={{ padding: '8px 10px', fontSize: 12.5 }}
                            onClick={() => copyLink(camp.id)}
                          >
                            {copiedId === camp.id ? <Check size={14} color="#0d7c73" /> : <Copy size={14} />}
                          </button>
                          <a
                            href={publicUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="smc-btn smc-btn-outline"
                            style={{ padding: '8px 10px', fontSize: 12.5, textDecoration: 'none' }}
                            title="পাবলিক ফর্ম ওপেন করুন"
                          >
                            <ExternalLink size={14} />
                          </a>
                          <button
                            type="button"
                            className="smc-btn smc-btn-outline"
                            style={{ padding: '8px 10px', fontSize: 12.5 }}
                            onClick={() => {
                              setCampForm({
                                id: camp.id,
                                title: camp.title || '',
                                date: camp.date || '',
                                venue: camp.venue || '',
                                description: camp.description || '',
                                status: campStatus,
                              });
                              setCampModalOpen(true);
                            }}
                          >
                            <Edit3 size={14} />
                          </button>
                          {isAdmin && (
                            <button
                              type="button"
                              className="smc-btn smc-btn-danger"
                              style={{ padding: '8px 10px', fontSize: 12.5 }}
                              onClick={() => handleDeleteCampaign(camp)}
                            >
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

          {/* ================= TAB 3: BULK SMS COMPOSER ================= */}
          {subTab === 'sms' && (
            <>
              {/* Live Automas SMS Balance Banner */}
              <div
                style={{
                  background: 'linear-gradient(135deg, #f0faf9 0%, #e0f2fe 100%)',
                  border: '1.5px solid #99f6e4',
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
                  <div style={{ width: 40, height: 40, borderRadius: 11, background: '#0d7c73', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Wallet size={20} />
                  </div>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#0f766e' }}>
                      Automas SMS লাইভ ব্যালেন্স · Sender ID: <strong style={{ color: '#0f3057' }}>{balanceState.senderId}</strong>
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
                  className="smc-btn smc-btn-outline"
                  style={{ padding: '7px 12px', fontSize: 12.5 }}
                  disabled={balanceState.loading}
                  onClick={checkBalance}
                >
                  <RefreshCw size={14} /> {balanceState.loading ? 'চেক হচ্ছে...' : 'ব্যালেন্স রিফ্রেশ'}
                </button>
              </div>

              <div className="smc-sms-grid">
                {/* Left: Composer */}
                <div className="smc-card">
                  <h3 style={{ margin: '0 0 12px 0', fontSize: 17, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Sparkles size={18} color="#0d7c73" /> বাল্ক SMS কম্পোজার
                  </h3>

                  {/* Audience Filter Inside Composer */}
                  <div className="smc-filter-bar" style={{ marginBottom: 14 }}>
                    <Filter size={15} color="#0d7c73" />
                    <select className="smc-select" value={campaignFilter} onChange={(e) => setCampaignFilter(e.target.value)}>
                      <option value="all">সব উৎস (ক্যাম্পেইন + সিরিয়াল)</option>
                      <option value="serial_sync">🏥 অনলাইন সিরিয়াল রোগী ({toBanglaNum(serialLeadCount)})</option>
                      {diagLeadCount > 0 && (
                        <option value="diagnostic_sync">🧪 ডায়াগনস্টিক বুকিং ({toBanglaNum(diagLeadCount)})</option>
                      )}
                      {campaigns.map((c) => (
                        <option key={c.id} value={c.id}>📋 {c.title}</option>
                      ))}
                      <option value="manual">সরাসরি এন্ট্রি</option>
                      <option value="csv_import">CSV আপলোড</option>
                    </select>
                    {departmentOptions.length > 0 && (
                      <select className="smc-select" value={departmentFilter} onChange={(e) => setDepartmentFilter(e.target.value)}>
                        <option value="all">সব বিভাগ</option>
                        {departmentOptions.map(([dept, count]) => (
                          <option key={dept} value={dept}>🩺 {dept} ({toBanglaNum(count)})</option>
                        ))}
                      </select>
                    )}
                    <select className="smc-select" value={areaFilter} onChange={(e) => setAreaFilter(e.target.value)}>
                      <option value="all">সব এলাকা / লোকেশন</option>
                      {areaOptions.map(([area, count]) => (
                        <option key={area} value={area}>📍 {area} ({toBanglaNum(count)})</option>
                      ))}
                    </select>
                    <select
                      className="smc-select"
                      value={agePreset}
                      onChange={(e) => {
                        setAgePreset(e.target.value);
                        setCustomMinAge('');
                        setCustomMaxAge('');
                      }}
                    >
                      {AGE_PRESETS.map((p) => (
                        <option key={p.id} value={p.id}>{p.label}</option>
                      ))}
                    </select>
                    {selectedLeadIds.size > 0 && (
                      <button
                        type="button"
                        className="smc-btn smc-btn-outline"
                        style={{ padding: '6px 10px', fontSize: 12 }}
                        onClick={() => setSelectedLeadIds(new Set())}
                      >
                        সিলেকশন ক্লিয়ার ({toBanglaNum(selectedLeadIds.size)})
                      </button>
                    )}
                  </div>

                {/* Ready Templates + Custom Saved Templates */}
                <div style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 6 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: '#334155' }}>
                      রেডি টেমপ্লেট (১ ক্লিকে বসান):
                    </div>
                    <button
                      type="button"
                      onClick={() => setSaveTplOpen((prev) => !prev)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        padding: '4px 10px',
                        borderRadius: 999,
                        border: '1px solid #0d7c73',
                        background: '#f0faf9',
                        color: '#0f766e',
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                      }}
                    >
                      <BookmarkPlus size={13} /> এই মেসেজ টেমপ্লেট হিসেবে সেভ করুন
                    </button>
                  </div>

                  {saveTplOpen && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, padding: '10px 12px', borderRadius: 10, background: '#f0faf9', border: '1px solid #99f6e4', marginBottom: 10 }}>
                      <input
                        type="text"
                        className="smc-input"
                        style={{ flex: '1 1 200px', padding: '7px 10px', fontSize: 13 }}
                        placeholder="টেমপ্লেটের নাম (যেমন: শুক্রবার ডায়াবেটিস ছাড়)"
                        value={newTplLabel}
                        onChange={(e) => setNewTplLabel(e.target.value)}
                      />
                      <button type="button" className="smc-btn smc-btn-teal" style={{ padding: '7px 14px', fontSize: 12.5 }} disabled={savingTpl} onClick={handleSaveCustomTemplate}>
                        {savingTpl ? 'সেভ হচ্ছে...' : 'সেভ করুন'}
                      </button>
                      <button type="button" className="smc-btn smc-btn-outline" style={{ padding: '7px 10px', fontSize: 12.5 }} onClick={() => setSaveTplOpen(false)}>
                        বাতিল
                      </button>
                    </div>
                  )}

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {GENERAL_SMS_TEMPLATES.map((tpl) => (
                      <button
                        key={tpl.id}
                        type="button"
                        className="smc-btn smc-btn-outline"
                        style={{ padding: '6px 11px', fontSize: 12, borderRadius: 999 }}
                        onClick={() => setSmsMessage(tpl.text)}
                      >
                        {tpl.label}
                      </button>
                    ))}
                  </div>

                  {customTemplates.length > 0 && (
                    <div style={{ marginTop: 8 }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: '#0f3057', marginBottom: 5 }}>
                        ⭐ আপনার সেভ করা কাস্টম টেমপ্লেট ({toBanglaNum(customTemplates.length)}):
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {customTemplates.map((tpl) => (
                          <div
                            key={tpl.id}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              background: '#eff6ff',
                              border: '1px solid #93c5fd',
                              borderRadius: 999,
                              overflow: 'hidden',
                            }}
                          >
                            <button
                              type="button"
                              onClick={() => setSmsMessage(tpl.text)}
                              style={{
                                border: 'none',
                                background: 'transparent',
                                color: '#1e3a8a',
                                padding: '5px 10px',
                                fontSize: 12,
                                fontWeight: 700,
                                cursor: 'pointer',
                                fontFamily: 'inherit',
                              }}
                            >
                              {tpl.label}
                            </button>
                            <button
                              type="button"
                              title="ডিলিট টেমপ্লেট"
                              onClick={() => handleDeleteCustomTemplate(tpl)}
                              style={{
                                border: 'none',
                                borderLeft: '1px solid #bfdbfe',
                                background: 'transparent',
                                color: '#b91c1c',
                                padding: '5px 7px',
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                              }}
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Variable chips */}
                <div style={{ marginBottom: 8, display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: '#475569' }}>পার্সোনালাইজেশন:</span>
                  {[
                    ['{{name}}', '+ নাম'],
                    ['{{age}}', '+ বয়স'],
                    ['{{area}}', '+ এলাকা'],
                    ['{{department}}', '+ বিভাগ'],
                    ['{{campaign}}', '+ ক্যাম্পেইন'],
                  ].map(([token, label]) => (
                    <button
                      key={token}
                      type="button"
                      onClick={() => insertPlaceholder(token)}
                      style={{
                        padding: '4px 10px',
                        borderRadius: 999,
                        border: '1px solid #99f6e4',
                        background: '#f0fdfa',
                        color: '#0f766e',
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <textarea
                  className="smc-textarea"
                  rows={5}
                  style={{ width: '100%', resize: 'vertical', lineHeight: 1.6 }}
                  value={smsMessage}
                  onChange={(e) => setSmsMessage(e.target.value)}
                  placeholder="আপনার SMS মেসেজ লিখুন... (উদাহরণ: প্রিয় {{name}}, আল-আফিয়াহ হসপিটালে বিশেষ ছাড়...)"
                />

                {/* Character & Credit Meter */}
                <div
                  style={{
                    marginTop: 10,
                    padding: '10px 14px',
                    background: '#f8fafc',
                    borderRadius: 10,
                    border: '1px solid #e2e8f0',
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    gap: 8,
                    fontSize: 12.5,
                  }}
                >
                  <span>
                    এনকোডিং: <strong>{smsMetrics.encodingLabel}</strong>
                  </span>
                  <span>
                    অক্ষর: <strong>{toBanglaNum(smsMetrics.charCount)}</strong> · প্রতি জনে{' '}
                    <strong style={{ color: smsMetrics.parts > 2 ? '#b45309' : '#0d7c73' }}>
                      {toBanglaNum(smsMetrics.parts)} SMS
                    </strong>
                  </span>
                  <span>
                    মোট আনুমানিক ক্রেডিট: <strong style={{ color: '#12366a' }}>{toBanglaNum(estimatedTotalCredits)}</strong>
                  </span>
                </div>

                {/* Progress Bar while sending */}
                {sendingBulk && (
                  <div style={{ marginTop: 14, padding: 14, background: '#f0faf9', borderRadius: 12, border: '1px solid #99f6e4' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
                      <span>
                        SMS পাঠানো হচ্ছে: {toBanglaNum(bulkProgress.done)} / {toBanglaNum(bulkProgress.total)}
                      </span>
                      <span style={{ color: '#0d7c73' }}>
                        সফল: {toBanglaNum(bulkProgress.sent)} · ব্যর্থ: {toBanglaNum(bulkProgress.failed)}
                      </span>
                    </div>
                    <div style={{ height: 10, background: '#cbd5e1', borderRadius: 999, overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${bulkProgress.total ? Math.round((bulkProgress.done / bulkProgress.total) * 100) : 0}%`,
                          height: '100%',
                          background: '#0d7c73',
                          transition: 'width 0.25s ease',
                        }}
                      />
                    </div>
                    <button
                      type="button"
                      className="smc-btn smc-btn-danger"
                      style={{ marginTop: 10, padding: '6px 12px', fontSize: 12.5 }}
                      onClick={() => {
                        cancelBulkRef.current = true;
                      }}
                    >
                      <PauseCircle size={15} /> থামান
                    </button>
                  </div>
                )}

                {bulkSummary && !sendingBulk && (
                  <div
                    style={{
                      marginTop: 14,
                      padding: 14,
                      borderRadius: 12,
                      background: bulkSummary.totalSent > 0 ? '#ecfdf5' : '#fef2f2',
                      border: `1px solid ${bulkSummary.totalSent > 0 ? '#a7f3d0' : '#fecaca'}`,
                      fontSize: 13.5,
                    }}
                  >
                    <strong>
                      {bulkSummary.stopped ? '⏸️ আংশিক সম্পন্ন:' : '✅ SMS ক্যাম্পেইন সম্পন্ন!'}
                    </strong>{' '}
                    মোট প্রসেসড: {toBanglaNum(bulkSummary.processed)} · সফল:{' '}
                    <strong style={{ color: '#065f46' }}>{toBanglaNum(bulkSummary.totalSent)}</strong> · ব্যর্থ:{' '}
                    <strong style={{ color: '#b91c1c' }}>{toBanglaNum(bulkSummary.totalFailed)}</strong>
                    {bulkSummary.failedSamples?.length > 0 && (
                      <div style={{ marginTop: 6, fontSize: 12, color: '#991b1b' }}>
                        ব্যর্থতার কারণ (নমুনা): {bulkSummary.failedSamples[0].reason}
                      </div>
                    )}
                  </div>
                )}

                {/* Instant vs Scheduled SMS Picker */}
                <div style={{ marginTop: 14, padding: 12, borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: '#1e293b', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Clock size={14} color="#0d7c73" /> পাঠানোর সময় (ফলো-আপ / শিডিউল SMS)
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <button
                      type="button"
                      onClick={() => setSendMode('now')}
                      style={{
                        padding: '8px 10px',
                        borderRadius: 9,
                        border: sendMode === 'now' ? '2px solid #0d7c73' : '1.5px solid #cbd5e1',
                        background: sendMode === 'now' ? '#f0faf9' : '#fff',
                        color: sendMode === 'now' ? '#0f766e' : '#334155',
                        fontWeight: 700,
                        fontSize: 13,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                      }}
                    >
                      ⚡ এখনই পাঠান
                    </button>
                    <button
                      type="button"
                      onClick={() => setSendMode('schedule')}
                      style={{
                        padding: '8px 10px',
                        borderRadius: 9,
                        border: sendMode === 'schedule' ? '2px solid #12366a' : '1.5px solid #cbd5e1',
                        background: sendMode === 'schedule' ? '#eff6ff' : '#fff',
                        color: sendMode === 'schedule' ? '#12366a' : '#334155',
                        fontWeight: 700,
                        fontSize: 13,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                      }}
                    >
                      ⏰ নির্দিষ্ট দিন ও সময়ে শিডিউল
                    </button>
                  </div>

                  {sendMode === 'schedule' && (
                    <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        <button
                          type="button"
                          className="smc-btn smc-btn-outline"
                          style={{ padding: '4px 9px', fontSize: 11.5 }}
                          onClick={() => { setScheduleDate(getBDTodayString()); setScheduleTime('18:00'); }}
                        >
                          আজ সন্ধ্যা ৬টা
                        </button>
                        <button
                          type="button"
                          className="smc-btn smc-btn-outline"
                          style={{ padding: '4px 9px', fontSize: 11.5 }}
                          onClick={() => { setScheduleDate(getBDOffsetDateString(1)); setScheduleTime('09:00'); }}
                        >
                          আগামীকাল সকাল ৯টা
                        </button>
                        <button
                          type="button"
                          className="smc-btn smc-btn-outline"
                          style={{ padding: '4px 9px', fontSize: 11.5 }}
                          onClick={() => { setScheduleDate(getNextFridayDateString()); setScheduleTime('09:00'); }}
                        >
                          আগামী শুক্রবার সকাল ৯টা
                        </button>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                        <input type="date" className="smc-input" value={scheduleDate} min={getBDTodayString()} onChange={(e) => setScheduleDate(e.target.value)} />
                        <input type="time" className="smc-input" value={scheduleTime} onChange={(e) => setScheduleTime(e.target.value)} />
                      </div>
                      <div style={{ fontSize: 12, color: '#1e40af', fontWeight: 600 }}>
                        ⏰ Automas শিডিউল সময় (BD Time): <strong>{scheduleDate} {scheduleTime}:00</strong>
                      </div>
                    </div>
                  )}
                </div>

                {/* Send Buttons */}
                <div style={{ marginTop: 16, display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                  <button
                    type="button"
                    className={`smc-btn ${sendMode === 'schedule' ? 'smc-btn-navy' : 'smc-btn-teal'}`}
                    style={{ flex: '1 1 220px', padding: '12px 18px', fontSize: 15 }}
                    disabled={sendingBulk || smsAudience.unique.length === 0 || !isAdmin}
                    onClick={handleSendBulkSms}
                  >
                    {sendMode === 'schedule' ? <Clock size={17} /> : <Send size={17} />}
                    {sendingBulk
                      ? 'পাঠানো হচ্ছে...'
                      : sendMode === 'schedule'
                      ? `${toBanglaNum(smsAudience.unique.length)} জনকে শিডিউল SMS সেট করুন`
                      : `${toBanglaNum(smsAudience.unique.length)} জনকে বাল্ক SMS পাঠান`}
                  </button>
                </div>
                {!isAdmin && (
                  <p style={{ margin: '8px 0 0', fontSize: 12, color: '#b45309' }}>
                    * বাল্ক SMS পাঠানোর জন্য Admin বা Sub-Admin অ্যাকাউন্ট প্রয়োজন।
                  </p>
                )}
              </div>

              {/* Right: Live Phone Preview + Word/Message Breakdown + Test SMS */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="smc-card" style={{ marginBottom: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <div style={{ fontSize: 14.5, fontWeight: 700, color: '#0f3057' }}>
                      📱 প্রাপকের মোবাইলে যেমন দেখাবে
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

                  <div className="smc-phone-mockup">
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: '#cbd5e1', marginBottom: 10 }}>
                      <span>AL AFIYAH</span>
                      <span>{toBanglaNum(smsMetrics.parts)} টি SMS</span>
                    </div>
                    <div className="smc-sms-bubble">
                      {renderedPreview || 'আপনার মেসেজ এখানে দেখা যাবে...'}
                    </div>
                    <div style={{ fontSize: 11.5, color: '#cbd5e1', marginTop: 8 }}>
                      নমুনা প্রাপক: {sampleRecipient.name} ({sampleRecipient.area || 'চট্টগ্রাম'})
                    </div>
                  </div>

                  {/* Live Word Count, Character Count & Message Parts */}
                  <div className="smc-sms-meter-box">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: 12.5, fontWeight: 700, color: '#0f172a' }}>শব্দ ও মেসেজ হিসাব</span>
                      <span style={{ fontSize: 12, fontWeight: 800, color: smsMetrics.parts > 2 ? '#b45309' : '#0d7c73' }}>
                        প্রতি জনে {toBanglaNum(smsMetrics.parts)} টি মেসেজ যাবে
                      </span>
                    </div>
                    <div className="smc-sms-meter-grid">
                      <div className="smc-sms-stat">
                        <div className="smc-sms-stat-lbl">শব্দ (Words)</div>
                        <div className="smc-sms-stat-val">{toBanglaNum(smsMetrics.wordCount)}</div>
                      </div>
                      <div className="smc-sms-stat">
                        <div className="smc-sms-stat-lbl">অক্ষর (Chars)</div>
                        <div className="smc-sms-stat-val">{toBanglaNum(smsMetrics.charCount)}</div>
                      </div>
                      <div className="smc-sms-stat" style={{ background: '#f0faf9', borderColor: '#99f6e4' }}>
                        <div className="smc-sms-stat-lbl" style={{ color: '#0f766e' }}>মেসেজ সংখ্যা</div>
                        <div className="smc-sms-stat-val" style={{ color: '#0d7c73' }}>{toBanglaNum(smsMetrics.parts)} SMS</div>
                      </div>
                    </div>
                    <div style={{ marginTop: 8, fontSize: 12, color: '#334155', lineHeight: 1.5 }}>
                      {smsMetrics.isUnicode
                        ? `বাংলা (Unicode): প্রথম ৭০ অক্ষরে ১টি SMS (এরপর প্রতি ৬৭ অক্ষরে ১টি) · বর্তমান পার্টে আরও ${toBanglaNum(smsMetrics.remaining)} অক্ষর বাকি।`
                        : `ইংরেজি (ASCII): প্রথম ১৬০ অক্ষরে ১টি SMS (এরপর প্রতি ১৫৩ অক্ষরে ১টি) · বর্তমান পার্টে আরও ${toBanglaNum(smsMetrics.remaining)} অক্ষর বাকি।`}
                    </div>
                  </div>

                  {/* Audience Breakdown */}
                  <div style={{ marginTop: 12, fontSize: 13, display: 'flex', flexDirection: 'column', gap: 6, color: '#334155' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>মোট ইউনিক প্রাপক:</span>
                      <strong style={{ color: '#0d7c73' }}>{toBanglaNum(smsAudience.unique.length)} জন</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>মোট আনুমানিক SMS ক্রেডিট:</span>
                      <strong style={{ color: '#12366a' }}>{toBanglaNum(estimatedTotalCredits)} টি SMS</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>স্বয়ংক্রিয় ডুপ্লিকেট / Opt-Out বাদ:</span>
                      <strong>{toBanglaNum(smsAudience.duplicateSkipped + smsAudience.optOutSkipped)} টি</strong>
                    </div>
                  </div>
                </div>

                {/* Test Single SMS Box */}
                <div className="smc-card" style={{ marginBottom: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 6, color: '#0f3057' }}>
                    🧪 আগে নিজের নম্বরে টেস্ট SMS পাঠান
                  </div>
                  <p style={{ margin: '0 0 10px', fontSize: 12.5, color: '#64748b' }}>
                    বাল্ক পাঠানোর আগে ১টি টেস্ট SMS পাঠিয়ে বানান ও ফরম্যাট নিশ্চিত করে নিন।
                  </p>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      type="tel"
                      className="smc-input"
                      style={{ flex: 1 }}
                      placeholder="018XXXXXXXX"
                      value={testMobile}
                      onChange={(e) => setTestMobile(e.target.value)}
                    />
                    <button
                      type="button"
                      className="smc-btn smc-btn-navy"
                      disabled={sendingTest}
                      onClick={handleSendTestSms}
                    >
                      {sendingTest ? '...' : 'টেস্ট পাঠান'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
            </>
          )}

          {/* ================= TAB 4: SMS LOGS ================= */}
          {subTab === 'logs' && (
            <div className="smc-card">
              <h3 style={{ margin: '0 0 14px 0', fontSize: 17 }}>পাঠানো SMS ক্যাম্পেইন হিস্ট্রি</h3>
              {logs.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 36, color: '#64748b', background: '#f8fafc', borderRadius: 12 }}>
                  এখনো কোনো SMS মার্কেটিং পাঠানো হয়নি।
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {logs.map((log) => (
                    <div
                      key={log.id}
                      style={{
                        border: '1px solid #e2e8f0',
                        borderRadius: 12,
                        padding: 14,
                        background: '#f8fafc',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
                        <div style={{ fontWeight: 700, color: '#0f3057' }}>
                          {log.campaignName || 'SMS ক্যাম্পেইন'}{' '}
                          <span style={{ fontWeight: 500, fontSize: 12.5, color: '#64748b' }}>
                            ({log.filterSummary || 'সব লিড'})
                          </span>
                          {log.scheduledDateTime && (
                            <span style={{ marginLeft: 8, background: '#dbeafe', color: '#1e40af', padding: '2px 8px', borderRadius: 999, fontSize: 11.5, fontWeight: 700 }}>
                              ⏰ শিডিউলড: {log.scheduledDateTime}
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: 12, color: '#64748b' }}>
                          {String(log.createdAt || '').replace('T', ' ').slice(0, 16)} · {log.sentByName || 'Admin'}
                        </div>
                      </div>
                      <div style={{ fontSize: 13.5, color: '#1e293b', background: '#fff', padding: '8px 12px', borderRadius: 8, border: '1px solid #e2e8f0', marginBottom: 8 }}>
                        {log.message}
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, fontSize: 12.5 }}>
                        <span>মোট প্রাপক: <strong>{toBanglaNum(log.totalRecipients)}</strong></span>
                        <span style={{ color: '#065f46' }}>সফল: <strong>{toBanglaNum(log.sentCount)}</strong></span>
                        <span style={{ color: '#b91c1c' }}>ব্যর্থ: <strong>{toBanglaNum(log.failedCount)}</strong></span>
                        <span>ক্রেডিট: <strong>~{toBanglaNum(log.estimatedCredits)}</strong></span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* ================= MODAL: CREATE / EDIT CAMPAIGN ================= */}
      {campModalOpen && (
        <div className="smc-modal-overlay" onClick={() => setCampModalOpen(false)}>
          <div className="smc-modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ margin: 0 }}>{campForm.id ? 'ক্যাম্পেইন এডিট করুন' : 'নতুন ক্যাম্পেইন তৈরি করুন'}</h3>
              <button type="button" onClick={() => setCampModalOpen(false)} className="smc-close-btn">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveCampaign} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#1e293b', marginBottom: 5 }}>ক্যাম্পেইনের নাম *</label>
                <input
                  type="text"
                  required
                  className="smc-input"
                  style={{ width: '100%' }}
                  placeholder="যেমন: বাকলিয়া ফ্রি ডায়াবেটিস ও রক্তচাপ ক্যাম্প"
                  value={campForm.title}
                  onChange={(e) => setCampForm((p) => ({ ...p, title: e.target.value }))}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#1e293b', marginBottom: 5 }}>তারিখ</label>
                  <input
                    type="date"
                    className="smc-input"
                    style={{ width: '100%' }}
                    value={campForm.date}
                    onChange={(e) => setCampForm((p) => ({ ...p, date: e.target.value }))}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#1e293b', marginBottom: 5 }}>ক্যাম্পেইন স্ট্যাটাস *</label>
                  <select
                    className="smc-select"
                    style={{ width: '100%' }}
                    value={campForm.status || 'ongoing'}
                    onChange={(e) => setCampForm((p) => ({ ...p, status: e.target.value }))}
                  >
                    {CAMPAIGN_STATUS_OPTIONS.map((st) => (
                      <option key={st.value} value={st.value}>{st.label}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#1e293b', marginBottom: 5 }}>স্থান / ভেন্যু</label>
                <input
                  type="text"
                  className="smc-input"
                  style={{ width: '100%' }}
                  placeholder="বাকলিয়া, চট্টগ্রাম"
                  value={campForm.venue}
                  onChange={(e) => setCampForm((p) => ({ ...p, venue: e.target.value }))}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#1e293b', marginBottom: 5 }}>সংক্ষিপ্ত বিবরণ (পাবলিক QR ফর্মে দেখাবে)</label>
                <textarea
                  rows={3}
                  className="smc-textarea"
                  style={{ width: '100%' }}
                  placeholder="যেমন: ফ্রি রক্তচাপ ও ডায়াবেটিস পরীক্ষা এবং বিশেষজ্ঞ ডাক্তার পরামর্শ।"
                  value={campForm.description}
                  onChange={(e) => setCampForm((p) => ({ ...p, description: e.target.value }))}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
                <button type="button" className="smc-btn smc-btn-outline" onClick={() => setCampModalOpen(false)}>
                  বাতিল
                </button>
                <button type="submit" className="smc-btn smc-btn-teal" disabled={savingCamp}>
                  {savingCamp ? 'সেভ হচ্ছে...' : 'সংরক্ষণ করুন'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: QR CODE & POSTER ================= */}
      {qrModalCamp && (
        <div className="smc-modal-overlay" onClick={() => setQrModalCamp(null)}>
          <div className="smc-modal" style={{ textAlign: 'center', maxWidth: 440 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h3 style={{ margin: 0, fontSize: 17 }}>ক্যাম্পেইন QR কোড</h3>
              <button type="button" onClick={() => setQrModalCamp(null)} className="smc-close-btn">
                <X size={18} />
              </button>
            </div>
            <p style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 700, color: '#0f3057' }}>{qrModalCamp.title}</p>
            <div style={{ background: '#f0faf9', border: '2px solid #0d7c73', borderRadius: 16, padding: 18, display: 'inline-block' }}>
              {qrDataUrl ? <img src={qrDataUrl} alt="Campaign QR" style={{ width: 220, height: 220, display: 'block' }} /> : <div>QR তৈরি হচ্ছে...</div>}
            </div>
            <div style={{ marginTop: 12, fontSize: 12.5, color: '#475569', wordBreak: 'break-all', background: '#f8fafc', padding: '8px 10px', borderRadius: 8 }}>
              {`${PUBLIC_ORIGIN}/camp/${qrModalCamp.id}`}
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="smc-btn smc-btn-teal"
                style={{ flex: 1 }}
                onClick={() => downloadCampaignQrPosterPng(qrModalCamp, `${PUBLIC_ORIGIN}/camp/${qrModalCamp.id}`)}
              >
                <Download size={15} /> প্রিন্টেবল QR পোস্টার (PNG)
              </button>
              <button type="button" className="smc-btn smc-btn-outline" onClick={() => copyLink(qrModalCamp.id)}>
                <Copy size={15} /> লিংক কপি
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD / EDIT LEAD ================= */}
      {leadModalOpen && (
        <div className="smc-modal-overlay" onClick={() => setLeadModalOpen(false)}>
          <div className="smc-modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ margin: 0 }}>{leadForm.id ? 'লিড এডিট করুন' : 'নতুন ক্যাম্পেইন লিড যোগ করুন'}</h3>
              <button type="button" onClick={() => setLeadModalOpen(false)} className="smc-close-btn">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveLead} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 5 }}>ক্যাম্পেইন নির্বাচন</label>
                <select
                  className="smc-select"
                  style={{ width: '100%' }}
                  value={leadForm.campaignId}
                  onChange={(e) => setLeadForm((p) => ({ ...p, campaignId: e.target.value }))}
                >
                  <option value="manual">সরাসরি এন্ট্রি (ক্যাম্পেইন ছাড়া)</option>
                  {campaigns.map((c) => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 5 }}>নাম *</label>
                <input
                  type="text"
                  required
                  className="smc-input"
                  style={{ width: '100%' }}
                  placeholder="সম্পূর্ণ নাম"
                  value={leadForm.name}
                  onChange={(e) => setLeadForm((p) => ({ ...p, name: e.target.value }))}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 10 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 5 }}>বয়স</label>
                  <input
                    type="text"
                    className="smc-input"
                    style={{ width: '100%' }}
                    placeholder="যেমন: ৩৫"
                    value={leadForm.age}
                    onChange={(e) => setLeadForm((p) => ({ ...p, age: e.target.value }))}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 5 }}>মোবাইল নম্বর *</label>
                  <input
                    type="tel"
                    required
                    className="smc-input"
                    style={{ width: '100%' }}
                    placeholder="018XXXXXXXX"
                    value={leadForm.mobile}
                    onChange={(e) => setLeadForm((p) => ({ ...p, mobile: e.target.value }))}
                  />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 5 }}>ঠিকানা / এলাকা *</label>
                <input
                  type="text"
                  required
                  className="smc-input"
                  style={{ width: '100%' }}
                  placeholder="যেমন: বাকলিয়া এক্সেস রোড, চট্টগ্রাম"
                  value={leadForm.address}
                  onChange={(e) => setLeadForm((p) => ({ ...p, address: e.target.value }))}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
                <button type="button" className="smc-btn smc-btn-outline" onClick={() => setLeadModalOpen(false)}>বাতিল</button>
                <button type="submit" className="smc-btn smc-btn-teal" disabled={savingLead}>
                  {savingLead ? 'সেভ হচ্ছে...' : 'সংরক্ষণ করুন'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: BULK CSV / EXCEL IMPORT ================= */}
      {importModalOpen && (
        <div className="smc-modal-overlay" onClick={() => !importing && setImportModalOpen(false)}>
          <div className="smc-modal" style={{ maxWidth: 640 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0 }}>📊 Excel / CSV বাল্ক আপলোড</h3>
              <button type="button" disabled={importing} onClick={() => setImportModalOpen(false)} className="smc-close-btn">
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginBottom: 12 }}>
              <select
                className="smc-select"
                style={{ flex: 1 }}
                value={importCampId}
                onChange={(e) => setImportCampId(e.target.value)}
              >
                <option value="csv_import">সাধারণ CSV তালিকা</option>
                {campaigns.map((c) => (
                  <option key={c.id} value={c.id}>ক্যাম্পেইন: {c.title}</option>
                ))}
              </select>
              <button type="button" className="smc-btn smc-btn-outline" onClick={() => downloadSampleCsv('general')}>
                <Download size={14} /> স্যাম্পল CSV
              </button>
            </div>

            <div style={{ marginBottom: 10 }}>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  padding: '14px',
                  borderRadius: 12,
                  border: '2px dashed #0d7c73',
                  background: '#f0faf9',
                  color: '#0f766e',
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontSize: 13.5,
                }}
              >
                <Upload size={17} /> CSV ফাইল সিলেক্ট করুন (অথবা নিচে Excel থেকে সরাসরি পেস্ট করুন)
                <input type="file" accept=".csv,.tsv,.txt" style={{ display: 'none' }} onChange={handleImportFile} />
              </label>
            </div>

            <textarea
              className="smc-textarea"
              rows={5}
              style={{ width: '100%', fontFamily: 'monospace', fontSize: 12.5 }}
              placeholder={'Name,Age,Mobile,Address\nমোঃ করিম উদ্দিন,45,01812345678,বাকলিয়া চট্টগ্রাম'}
              value={importRawText}
              onChange={(e) => setImportRawText(e.target.value)}
            />

            {importRawText.trim() && (
              <div style={{ marginTop: 10, padding: '10px 12px', background: '#f8fafc', borderRadius: 10, border: '1px solid #e2e8f0', fontSize: 13 }}>
                ✅ বৈধ নম্বর: <strong style={{ color: '#065f46' }}>{toBanglaNum(importPreview.validRows.length)}</strong> ·
                ♻️ ডুপ্লিকেট বাদ: <strong>{toBanglaNum(importPreview.duplicateCount)}</strong> ·
                ❌ অকার্যকর: <strong style={{ color: '#b91c1c' }}>{toBanglaNum(importPreview.invalidRows.length)}</strong>
              </div>
            )}

            <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10, fontSize: 13, cursor: 'pointer' }}>
              <input type="checkbox" checked={importOverwrite} onChange={(e) => setImportOverwrite(e.target.checked)} />
              একই ক্যাম্পেইনে নম্বর আগে থাকলে নতুন তথ্য দিয়ে আপডেট করুন
            </label>

            {importing && (
              <div style={{ marginTop: 10, fontSize: 13, color: '#0d7c73', fontWeight: 700 }}>
                আপলোড হচ্ছে... {toBanglaNum(importProgress.done)} / {toBanglaNum(importProgress.total)}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 14 }}>
              <button type="button" className="smc-btn smc-btn-outline" disabled={importing} onClick={() => setImportModalOpen(false)}>
                বাতিল
              </button>
              <button
                type="button"
                className="smc-btn smc-btn-teal"
                disabled={importing || importPreview.validRows.length === 0}
                onClick={handleConfirmImport}
              >
                {importing ? 'ইমপোর্ট হচ্ছে...' : `${toBanglaNum(importPreview.validRows.length)} টি লিড ইমপোর্ট করুন`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
