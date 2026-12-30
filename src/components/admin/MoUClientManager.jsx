// src/components/admin/MoUClientManager.jsx
// ==================================================
// 📄 MoU Client Manager — Main list + CRUD orchestration
// ==================================================
import React, { useState, useEffect, useMemo } from 'react';
import {
  Plus,
  Search,
  X,
  Edit2,
  Trash2,
  Eye,
  Copy,
  Archive,
  RotateCcw,
  FileText,
  Building2,
  Phone,
  Mail,
  User,
  Percent,
  Loader2,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  ArchiveRestore,
  CreditCard,
  Download,
  MessageCircle,
  AlertTriangle,
  Calendar,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import { useAuth } from '../../context/AuthContext';
import { usePermission } from '../../context/PermissionContext';
import {
  subscribeToMouClients,
  createMouClient,
  updateMouClient,
  archiveMouClient,
  restoreMouClient,
  permanentlyDeleteMouClient,
  duplicateMouClient,
} from '../../services/mouService';
import {
  subscribeToLogo,
} from '../../services/logoService';
import {
  logActivity,
  LOG_MODULES,
  LOG_ACTIONS,
} from '../../services/activityLogService';
import {
  CLIENT_TYPES,
  CLIENT_STATUSES,
  getClientTypeInfo,
  getStatusInfo,
  formatDateLong,
} from '../../utils/mouDefaults';

// ✅ CRITICAL: MoUForm, MoUPreviewModal & MoUPrivilegeCardModal imports
import MoUForm from './MoUForm';
import MoUPreviewModal from './MoUPreviewModal';
import MoUPrivilegeCardModal, {
  buildMouBookingUrl,
  computeMouExpiryInfo,
} from './MoUPrivilegeCardModal';

// ✅ LogoUploader import
import LogoUploader from '../mou/LogoUploader';

// ==================================================
// ✅ CSS (একই আগের মতো)
// ==================================================
const ManagerCSS = `
.moum-container {
  background: #fff;
  padding: 20px;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  font-family: "Tiro Bangla", 'Hind Siliguri', 'Noto Sans Bengali', Arial, sans-serif;
}

/* Header */
.moum-header {
  display: flex; justify-content: space-between; align-items: center;
  gap: 12px; flex-wrap: wrap;
  margin-bottom: 20px;
}
.moum-header-left { min-width: 0; flex: 1; }
.moum-title {
  margin: 0;
  font-size: 20px; font-weight: 800; color: #1e293b;
  display: flex; align-items: center; gap: 8px;
}
.moum-sub {
  margin: 4px 0 0 0;
  font-size: 13px; color: #64748b;
}
.moum-header-actions {
  display: flex; gap: 8px; flex-wrap: wrap; align-items: center;
}

/* Buttons */
.moum-btn {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 9px 16px;
  border-radius: 8px;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  border: none;
  font-family: inherit;
  transition: all 0.2s;
}
.moum-btn:disabled { opacity: 0.55; cursor: not-allowed; }
.moum-btn-primary {
  background: #1c5fa8; color: #fff;
  box-shadow: 0 3px 10px rgba(28, 95, 168, 0.3);
}
.moum-btn-primary:hover:not(:disabled) {
  background: #154a82; transform: translateY(-1px);
}
.moum-btn-secondary {
  background: #f1f5f9; color: #334155;
  border: 1px solid #cbd5e1;
}
.moum-btn-secondary:hover:not(:disabled) {
  background: #e2e8f0;
}
.moum-btn-icon {
  padding: 7px;
  border: 1px solid #e2e8f0;
  background: #fff;
  color: #475569;
  border-radius: 8px;
  display: inline-flex; align-items: center; justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}
.moum-btn-icon:hover:not(:disabled) {
  background: #f1f5f9;
  border-color: #cbd5e1;
}
.moum-btn-icon.danger:hover:not(:disabled) {
  background: #fee2e2; color: #dc2626; border-color: #fecaca;
}
.moum-btn-icon.success:hover:not(:disabled) {
  background: #dcfce7; color: #16a34a; border-color: #bbf7d0;
}
.moum-btn-icon:disabled { opacity: 0.5; cursor: not-allowed; }

/* Filter bar */
.moum-filters {
  display: flex; gap: 10px; flex-wrap: wrap; align-items: center;
  margin-bottom: 16px;
  padding: 12px 14px;
  background: #f8fafc;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
}
.moum-search {
  display: flex; align-items: center; gap: 6px;
  background: #fff;
  border: 1.5px solid #cbd5e1;
  border-radius: 8px;
  padding: 6px 12px;
  flex: 1;
  min-width: 200px;
}
.moum-search input {
  border: none; outline: none;
  background: transparent;
  padding: 4px 0;
  font-size: 13.5px;
  width: 100%;
  font-family: inherit;
  color: #1e293b;
}
.moum-select {
  padding: 8px 12px;
  border: 1.5px solid #cbd5e1;
  border-radius: 8px;
  font-size: 13px;
  background: #fff;
  font-family: inherit;
  color: #1e293b;
  cursor: pointer;
}
.moum-count-badge {
  margin-left: auto;
  font-size: 12.5px;
  font-weight: 700;
  color: #1c5fa8;
  background: #dbeafe;
  padding: 5px 12px;
  border-radius: 20px;
}

/* List */
.moum-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(340px, 100%), 1fr));
  align-items: stretch;
  gap: 14px;
}
@media (max-width: 500px) {
  .moum-list { grid-template-columns: 1fr; }
}

/* Card */
.moum-card {
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 16px;
  background: #fff;
  display: flex;
  flex-direction: column;
  gap: 10px;
  transition: all 0.2s;
  position: relative;
}
.moum-card:hover {
  box-shadow: 0 6px 20px rgba(15, 23, 42, 0.08);
  transform: translateY(-2px);
  border-color: #cbd5e1;
}
.moum-card.archived {
  opacity: 0.68;
  background: #f9fafb;
  border-style: dashed;
}

.moum-card-top {
  display: flex; justify-content: space-between; align-items: flex-start;
  gap: 8px;
}
.moum-card-type {
  font-size: 11.5px;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 20px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}
.moum-card-status {
  font-size: 11.5px;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 20px;
  flex-shrink: 0;
}

.moum-card-name {
  font-size: 15px;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.4;
  word-break: break-word;
}

.moum-card-info {
  display: flex; flex-direction: column; gap: 4px;
  font-size: 12.5px;
  color: #475569;
}
.moum-card-info-row {
  display: flex; align-items: center; gap: 6px;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.moum-card-info-row svg { flex-shrink: 0; color: #94a3b8; }

.moum-card-discounts {
  display: flex; gap: 6px; flex-wrap: wrap;
  padding: 8px 0 4px 0;
  border-top: 1px dashed #e2e8f0;
  margin-top: 4px;
}
.moum-chip {
  font-size: 11.5px;
  font-weight: 700;
  background: #f0fdf4;
  color: #166534;
  padding: 3px 10px;
  border-radius: 20px;
  border: 1px solid #bbf7d0;
}

.moum-card-actions {
  display: flex; gap: 6px;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  padding-top: 10px;
  border-top: 1px solid #f1f5f9;
  margin-top: auto;
}
.moum-card-actions-left,
.moum-card-actions-right {
  display: flex;
  gap: 5px;
  align-items: center;
  flex-wrap: wrap;
}
.moum-btn-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  border: 1px solid transparent;
  font-family: inherit;
  transition: all 0.18s;
}
.moum-btn-pill.card-btn {
  background: #eff6ff;
  color: #0b4f6c;
  border-color: #bae6fd;
}
.moum-btn-pill.card-btn:hover {
  background: #06283b;
  color: #d6fb8e;
  border-color: #06283b;
}
.moum-btn-pill.wa-btn {
  background: #f0fdf4;
  color: #15803d;
  border-color: #bbf7d0;
}
.moum-btn-pill.wa-btn:hover {
  background: #16a34a;
  color: #fff;
  border-color: #16a34a;
}

/* Pro Stats Strip */
.moum-stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 14px;
}
@media (max-width: 768px) {
  .moum-stats-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
.moum-stat-tile {
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  display: flex;
  flex-direction: column;
  gap: 3px;
  cursor: pointer;
  transition: all 0.18s;
  text-align: left;
  font-family: inherit;
}
.moum-stat-tile:hover {
  transform: translateY(-1px);
  border-color: #94a3b8;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
}
.moum-stat-tile.active-filter {
  border-color: #0b4f6c;
  box-shadow: 0 0 0 2px rgba(11, 79, 108, 0.14);
}
.moum-stat-tile.ocean {
  background: linear-gradient(135deg, #06202f 0%, #0b4f6c 100%);
  border-color: #0b4f6c;
  color: #fff;
}
.moum-stat-tile.ocean .moum-stat-label { color: #bae6fd; }
.moum-stat-tile.ocean .moum-stat-val { color: #d6fb8e; }
.moum-stat-tile.warn {
  background: #fffbeb;
  border-color: #fde68a;
}
.moum-stat-tile.warn .moum-stat-val { color: #b45309; }
.moum-stat-tile.danger {
  background: #fef2f2;
  border-color: #fecaca;
}
.moum-stat-tile.danger .moum-stat-val { color: #b91c1c; }
.moum-stat-label {
  font-size: 12px;
  font-weight: 700;
  color: #64748b;
}
.moum-stat-val {
  font-size: 22px;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.15;
}

/* Expiry Alert Banner */
.moum-expiry-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 11px 14px;
  margin-bottom: 14px;
  border-radius: 10px;
  background: linear-gradient(90deg, #fffbeb 0%, #fef2f2 100%);
  border: 1px solid #fcd34d;
  color: #78350f;
  font-size: 13px;
}
.moum-expiry-banner-left {
  display: flex;
  align-items: center;
  gap: 9px;
  font-weight: 600;
}

/* Validity pill */
.moum-validity-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
}
.moum-validity-pill.valid {
  background: #f0f9ff;
  color: #0369a1;
  border: 1px solid #bae6fd;
}
.moum-validity-pill.expiring {
  background: #fef3c7;
  color: #92400e;
  border: 1px solid #fcd34d;
}
.moum-validity-pill.expired {
  background: #fee2e2;
  color: #b91c1c;
  border: 1px solid #fca5a5;
}

/* Empty / loading */
.moum-empty {
  padding: 60px 20px;
  text-align: center;
  color: #64748b;
  background: #f8fafc;
  border-radius: 12px;
  border: 1px dashed #cbd5e1;
  grid-column: 1 / -1;
}
.moum-empty-icon { font-size: 48px; margin-bottom: 12px; }
.moum-empty-title {
  font-size: 16px; font-weight: 700; color: #475569;
  margin-bottom: 6px;
}
.moum-empty-sub { font-size: 13px; color: #94a3b8; }

.moum-loading {
  padding: 60px 20px;
  text-align: center;
  color: #64748b;
}
.moum-loading-icon {
  display: inline-block;
  animation: spin 1s linear infinite;
}

/* Delete confirm */
.moum-confirm-overlay {
  position: fixed; inset: 0;
  background: rgba(15, 23, 42, 0.6);
  z-index: 10001;
  display: flex; align-items: center; justify-content: center;
  padding: 20px;
}
.moum-confirm {
  background: #fff;
  border-radius: 14px;
  max-width: 440px;
  width: 100%;
  padding: 24px;
  box-shadow: 0 25px 60px rgba(0,0,0,0.3);
}
.moum-confirm h3 {
  margin: 0 0 8px 0;
  font-size: 18px;
  color: #1e293b;
  display: flex; align-items: center; gap: 8px;
}
.moum-confirm p {
  margin: 0 0 20px 0;
  font-size: 14px;
  color: #475569;
  line-height: 1.6;
}
.moum-confirm-actions {
  display: flex; gap: 10px; justify-content: flex-end;
}
.moum-btn-danger {
  background: #dc2626; color: #fff;
}
.moum-btn-danger:hover:not(:disabled) {
  background: #b91c1c;
}

/* Toast */
.moum-toast {
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  background: #1e293b;
  color: #fff;
  padding: 10px 18px;
  border-radius: 10px;
  font-size: 13.5px;
  font-weight: 600;
  z-index: 10002;
  box-shadow: 0 8px 24px rgba(0,0,0,0.3);
  display: flex; align-items: center; gap: 8px;
  animation: moum-slide-up 0.3s ease;
}
.moum-toast.success { background: #16a34a; }
.moum-toast.error { background: #dc2626; }

@keyframes moum-slide-up {
  from { opacity: 0; transform: translate(-50%, 20px); }
  to { opacity: 1; transform: translate(-50%, 0); }
}
@keyframes spin { to { transform: rotate(360deg); } }
.spin { animation: spin 1s linear infinite; }
`;

// ==================================================
// ✅ Helper: relative time for updatedAt
// ==================================================
const formatTs = (ts) => {
  if (!ts) return '';
  try {
    if (ts?.toDate) return ts.toDate().toLocaleDateString('bn-BD');
    if (typeof ts === 'string') return new Date(ts).toLocaleDateString('bn-BD');
    return '';
  } catch {
    return '';
  }
};

// ==================================================
// ✅ Main Component
// ==================================================
export default function MoUClientManager({ user: propUser }) {
  const { currentHospital } = useHospital();
  const hospitalId = currentHospital?.id || 'alafiyah_main';
  const { user: authUser } = useAuth();
  const user = propUser || authUser;
  const { can } = usePermission();

  // ---------- Permissions ----------
  const isAdminOrSuper = ['admin', 'super-admin', 'super_admin'].includes(user?.role);
  const canView = can('mou.view') || isAdminOrSuper;
  const canCreate = can('mou.create') || isAdminOrSuper;
  const canEdit = can('mou.edit') || isAdminOrSuper;
  const canDelete = can('mou.delete') || isAdminOrSuper;
  const canPrint = can('mou.print') || isAdminOrSuper;
  const canExportPDF = can('mou.export_pdf') || isAdminOrSuper;

  // ---------- State ----------
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showArchived, setShowArchived] = useState(false);

  // ✅ Logo state
  const [logoUrl, setLogoUrl] = useState(null);
  const [logoLoading, setLogoLoading] = useState(true);

  // Modals
  const [formModal, setFormModal] = useState(null);
  const [previewModal, setPreviewModal] = useState(null);
  const [cardModal, setCardModal] = useState(null);
  const [confirmModal, setConfirmModal] = useState(null);
  const [saving, setSaving] = useState(false);
  const [onlyRenewalAlert, setOnlyRenewalAlert] = useState(false);

  // Toast
  const [toast, setToast] = useState(null);

  // ==================================================
  // ✅ Toast helper
  // ==================================================
  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 2800);
  };

  // ==================================================
  // ✅ Realtime subscribe — MOU clients
  // ==================================================
  useEffect(() => {
    if (!hospitalId) return;
    setLoading(true);
    const unsub = subscribeToMouClients(
      hospitalId,
      (list) => {
        setClients(list || []);
        setLoading(false);
      },
      (err) => {
        console.error('❌ MoU subscription error:', err);
        setLoading(false);
      }
    );
    return () => unsub();
  }, [hospitalId]);

  // ==================================================
  // ✅ Realtime subscribe — Logo
  // ==================================================
  useEffect(() => {
    if (!hospitalId) return;
    setLogoLoading(true);

    const unsub = subscribeToLogo(
      hospitalId,
      (meta) => {
        setLogoUrl(meta?.url || null);
        setLogoLoading(false);
      },
      (err) => {
        console.warn('Logo subscription error:', err);
        setLogoUrl(null);
        setLogoLoading(false);
      }
    );

    return () => unsub();
  }, [hospitalId]);

  // ==================================================
  // ✅ Filtered list
  // ==================================================
  const filtered = useMemo(() => {
    let list = clients;

    list = list.filter((c) =>
      showArchived ? c.isArchived === true : c.isArchived !== true
    );

    if (filterType !== 'all') {
      list = list.filter((c) => c.clientType === filterType);
    }

    if (filterStatus !== 'all') {
      list = list.filter((c) => c.status === filterStatus);
    }

    if (onlyRenewalAlert && !showArchived) {
      list = list.filter((c) => {
        const exp = computeMouExpiryInfo(c);
        return exp.state === 'expiring' || exp.state === 'expired';
      });
    }

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      list = list.filter((c) => {
        return (
          (c.org2_name || '').toLowerCase().includes(term) ||
          (c.org2_short_name || '').toLowerCase().includes(term) ||
          (c.org2_contact_name || '').toLowerCase().includes(term) ||
          (c.org2_contact_phone || '').toLowerCase().includes(term) ||
          (c.org2_contact_email || '').toLowerCase().includes(term) ||
          (c.org2_address || '').toLowerCase().includes(term)
        );
      });
    }

    return list;
  }, [clients, searchTerm, filterType, filterStatus, showArchived, onlyRenewalAlert]);

  // ==================================================
  // ✅ Stats & Expiry Summary
  // ==================================================
  const stats = useMemo(() => {
    const nonArchived = clients.filter((c) => c.isArchived !== true);
    const active = nonArchived.filter((c) => c.status === 'active').length;
    const draft = nonArchived.filter((c) => c.status === 'draft').length;
    const archived = clients.filter((c) => c.isArchived === true).length;

    let expiringCount = 0;
    let expiredCount = 0;
    nonArchived.forEach((c) => {
      const exp = computeMouExpiryInfo(c);
      if (exp.state === 'expired') expiredCount += 1;
      else if (exp.state === 'expiring') expiringCount += 1;
    });

    return {
      active,
      draft,
      archived,
      total: nonArchived.length,
      expiringCount,
      expiredCount,
      renewalCount: expiringCount + expiredCount,
    };
  }, [clients]);

  // ==================================================
  // ✅ Handlers
  // ==================================================
  const handleOpenCreate = () => {
    if (!canCreate) {
      showToast('error', '❌ আপনার নতুন MoU তৈরি করার permission নেই।');
      return;
    }
    setFormModal({ mode: 'create', client: null });
  };

  const handleOpenEdit = (client) => {
    if (!canEdit) {
      showToast('error', '❌ আপনার এডিট করার permission নেই।');
      return;
    }
    setFormModal({ mode: 'edit', client });
  };

  const handleOpenPreview = (client) => {
    setPreviewModal(client);
  };

  const handleSaveForm = async (formData) => {
    setSaving(true);
    try {
      if (formModal.mode === 'create') {
        const created = await createMouClient(hospitalId, formData, user);

        try {
          const safeNewValue = {};
          if (formData.org2_name) safeNewValue.name = formData.org2_name;
          if (formData.clientType) safeNewValue.type = formData.clientType;
          if (formData.status) safeNewValue.status = formData.status;

          await logActivity({
            hospitalId,
            module: LOG_MODULES.MOU,
            action: LOG_ACTIONS.CREATE,
            recordId: created.id,
            description: `নতুন MoU ক্লায়েন্ট তৈরি: ${formData.org2_name || ''}`,
            oldValue: null,
            newValue: safeNewValue,
            user,
          });
        } catch (logErr) {
          console.warn('Log failed (non-critical):', logErr);
        }

        showToast('success', '✅ নতুন ক্লায়েন্ট সফলভাবে তৈরি হয়েছে!');
      } else {
        const id = formModal.client.id;
        await updateMouClient(hospitalId, id, formData, user);

        try {
          const safeOldValue = {};
          if (formModal.client.org2_name) safeOldValue.name = formModal.client.org2_name;
          if (formModal.client.status) safeOldValue.status = formModal.client.status;

          const safeNewValue = {};
          if (formData.org2_name) safeNewValue.name = formData.org2_name;
          if (formData.status) safeNewValue.status = formData.status;

          await logActivity({
            hospitalId,
            module: LOG_MODULES.MOU,
            action: LOG_ACTIONS.UPDATE,
            recordId: id,
            description: `MoU ক্লায়েন্ট আপডেট: ${formData.org2_name || ''}`,
            oldValue: safeOldValue,
            newValue: safeNewValue,
            user,
          });
        } catch (logErr) {
          console.warn('Log failed (non-critical):', logErr);
        }

        showToast('success', '✅ আপডেট সফল হয়েছে!');
      }

      setFormModal(null);
    } catch (err) {
      console.error('Save MoU error:', err);
      showToast('error', '❌ সংরক্ষণ ব্যর্থ: ' + (err.message || 'unknown'));
      throw err;
    } finally {
      setSaving(false);
    }
  };

  const handleDuplicate = async (client) => {
    if (!canCreate) {
      showToast('error', '❌ আপনার permission নেই।');
      return;
    }
    try {
      await duplicateMouClient(hospitalId, client.id, user);
      showToast('success', '📋 ক্লায়েন্ট ডুপ্লিকেট হয়েছে (Draft হিসেবে)');
    } catch (err) {
      console.error('Duplicate error:', err);
      showToast('error', 'ডুপ্লিকেট করতে সমস্যা হয়েছে।');
    }
  };

  const handleArchiveConfirm = (client) => {
    if (!canEdit) {
      showToast('error', '❌ আপনার permission নেই।');
      return;
    }
    setConfirmModal({ type: 'archive', client });
  };

  const handleRestoreConfirm = (client) => {
    if (!canEdit) {
      showToast('error', '❌ আপনার permission নেই।');
      return;
    }
    setConfirmModal({ type: 'restore', client });
  };

  const handleDeleteConfirm = (client) => {
    if (!canDelete) {
      showToast('error', '❌ আপনার ডিলিট করার permission নেই।');
      return;
    }
    setConfirmModal({ type: 'delete', client });
  };

  const handleConfirmAction = async () => {
    if (!confirmModal) return;
    const { type, client } = confirmModal;
    setSaving(true);

    try {
      if (type === 'archive') {
        await archiveMouClient(hospitalId, client.id, user);
        showToast('success', '📦 আর্কাইভ করা হয়েছে');
      } else if (type === 'restore') {
        await restoreMouClient(hospitalId, client.id);
        showToast('success', '♻️ রিস্টোর করা হয়েছে');
      } else if (type === 'delete') {
        await permanentlyDeleteMouClient(hospitalId, client.id);
        showToast('success', '🗑️ স্থায়ীভাবে মুছে ফেলা হয়েছে');
      }
      setConfirmModal(null);
    } catch (err) {
      console.error('Confirm action error:', err);
      showToast('error', 'কিছু ভুল হয়েছে। আবার চেষ্টা করুন।');
    } finally {
      setSaving(false);
    }
  };

  const resetFilters = () => {
    setSearchTerm('');
    setFilterType('all');
    setFilterStatus('all');
    setOnlyRenewalAlert(false);
  };

  // ==================================================
  // ✅ 1-Click Excel / CSV Export
  // ==================================================
  const handleExportCSV = () => {
    if (!filtered.length) {
      showToast('error', 'এক্সপোর্ট করার মতো কোনো MoU ক্লায়েন্ট নেই।');
      return;
    }
    const headers = [
      'প্রতিষ্ঠানের নাম',
      'সংক্ষিপ্ত নাম',
      'ধরন',
      'স্ট্যাটাস',
      'যোগাযোগকারী',
      'পদবি',
      'মোবাইল',
      'ইমেইল',
      'ঠিকানা',
      'চুক্তির তারিখ',
      'মেয়াদ শেষ (আনুমানিক)',
      'অবশিষ্ট দিন',
      'প্যাথলজি ছাড় (%)',
      'রেডিওলজি ছাড় (%)',
      'বেড ছাড় (%)',
      'বুকিং ট্র্যাকিং লিংক',
    ];

    const csvEscape = (val) => {
      const s = String(val ?? '').replace(/\r?\n/g, ' ').trim();
      return `"${s.replace(/"/g, '""')}"`;
    };

    const rows = filtered.map((c) => {
      const typeInfo = getClientTypeInfo(c.clientType);
      const statusInfo = getStatusInfo(c.status);
      const exp = computeMouExpiryInfo(c);
      return [
        c.org2_name || '',
        c.org2_short_name || '',
        typeInfo.label || c.clientType || '',
        statusInfo.label || c.status || '',
        c.org2_contact_name || '',
        c.org2_contact_designation || '',
        c.org2_contact_phone || '',
        c.org2_contact_email || '',
        c.org2_address || '',
        c.agreement_date || '',
        exp.expiryIso || '',
        exp.daysLeft !== null ? exp.daysLeft : '',
        c.discount_pathology || '',
        c.discount_radiology || '',
        c.discount_bed || '',
        buildMouBookingUrl(c),
      ].map(csvEscape).join(',');
    });

    const csvContent = '\uFEFF' + [headers.map(csvEscape).join(','), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const todayIso = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `al-afiyah-mou-partners-${todayIso}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('success', `📊 ${filtered.length}টি MoU পার্টনার Excel/CSV ফাইলে ডাউনলোড হয়েছে!`);
  };

  // ==================================================
  // ✅ 1-Click WhatsApp Renewal / Partner Check-in
  // ==================================================
  const handleWhatsAppFollowUp = (client) => {
    const exp = computeMouExpiryInfo(client);
    const bookingUrl = buildMouBookingUrl(client);
    const contact = client.org2_contact_name ? `জনাব ${client.org2_contact_name}` : 'সম্মানিত পার্টনার';
    const org = client.org2_name || 'আপনার প্রতিষ্ঠান';

    let msg = '';
    if (exp.state === 'expired') {
      msg = `আসসালামু আলাইকুম ${contact},\n\nআল-আফিয়াহ হসপিটাল ও ডায়াগনস্টিক সেন্টার (বাকলিয়া এক্সেস রোড, চট্টগ্রাম) থেকে শুভেচ্ছা। ${org}-এর সাথে আমাদের কর্পোরেট MoU চুক্তির মেয়াদ (${exp.expiryDateStr}) অতিক্রান্ত হয়েছে।\n\nআপনাদের সদস্য/কর্মীদের জন্য বিশেষ ছাড় (প্যাথলজি ${client.discount_pathology || 20}%, রেডিওলজি ${client.discount_radiology || 15}%, বেড ${client.discount_bed || 10}%) অব্যাহত রাখতে চুক্তিটি রিনিউ করার বিষয়ে কথা বলতে চাচ্ছিলাম।\n\nজরুরি হটলাইন: 01886-776512`;
    } else if (exp.state === 'expiring') {
      msg = `আসসালামু আলাইকুম ${contact},\n\nআল-আফিয়াহ হসপিটাল (বাকলিয়া, চট্টগ্রাম) থেকে শুভেচ্ছা। ${org}-এর সাথে আমাদের MoU চুক্তির মেয়াদ আর মাত্র ${exp.daysLeft} দিন বাকি (${exp.expiryDateStr} পর্যন্ত)।\n\nনিরবচ্ছিন্ন কর্পোরেট ডিসকাউন্ট সুবিধা বজায় রাখতে রিনিউয়াল আপডেট করার অনুরোধ রইলো। ধন্যবাদ!`;
    } else {
      msg = `আসসালামু আলাইকুম ${contact},\n\nআল-আফিয়াহ হসপিটাল ও ডায়াগনস্টিক সেন্টার (বাকলিয়া এক্সেস রোড, চট্টগ্রাম) থেকে আন্তরিক শুভেচ্ছা। ${org}-এর সকল সদস্য ও পরিবারের জন্য আমাদের কর্পোরেট MoU সুবিধা সক্রিয় রয়েছে:\n• প্যাথলজি: ${client.discount_pathology || 20}% ছাড়\n• রেডিওলজি ও ইমেজিং: ${client.discount_radiology || 15}% ছাড়\n• ভর্তি বেড ভাড়া: ${client.discount_bed || 10}% ছাড়\n\nঅনলাইন সিরিয়াল ও হেলথ চেকআপ লিংক:\n${bookingUrl}`;
    }

    const rawPhone = String(client.org2_contact_phone || '').replace(/\D/g, '');
    const waPhone = rawPhone
      ? rawPhone.startsWith('88')
        ? rawPhone
        : `88${rawPhone}`
      : '';
    window.open(
      waPhone
        ? `https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}`
        : `https://wa.me/?text=${encodeURIComponent(msg)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  // ==================================================
  // ✅ Access denied
  // ==================================================
  if (!canView) {
    return (
      <div
        style={{
          background: '#fff',
          padding: '60px 20px',
          borderRadius: '10px',
          border: '1px solid #e2e8f0',
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: '64px', marginBottom: '16px' }}>🚫</div>
        <h3 style={{ color: '#dc2626', marginBottom: '8px' }}>Access Denied</h3>
        <p style={{ color: '#64748b' }}>
          আপনার MoU ক্লায়েন্ট দেখার permission নেই।
        </p>
      </div>
    );
  }

  // ==================================================
  // ✅ Render
  // ==================================================
  return (
    <>
      <style>{ManagerCSS}</style>

      <div className="moum-container">
        {/* ============ Header ============ */}
        <div className="moum-header">
          <div className="moum-header-left">
            <h3 className="moum-title">
              <FileText size={22} color="#1c5fa8" />
              MoU ক্লায়েন্ট ম্যানেজার
            </h3>
            <p className="moum-sub">
              মোট <b>{stats.total}</b> ক্লায়েন্ট · সক্রিয় <b>{stats.active}</b> ·
              ড্রাফট <b>{stats.draft}</b> · আর্কাইভ <b>{stats.archived}</b>
            </p>
          </div>

          <div className="moum-header-actions">
            {/* ✅ Logo Uploader — NEW */}
            <LogoUploader
              hospitalId={hospitalId}
              logoUrl={logoUrl}
              user={user}
              onChange={(newUrl) => setLogoUrl(newUrl)}
            />

            <button
              className="moum-btn moum-btn-secondary"
              onClick={handleExportCSV}
              title="ফিল্টার করা পার্টনার লিস্ট Excel/CSV হিসেবে ডাউনলোড করুন"
            >
              <Download size={14} /> Excel / CSV
            </button>

            <button
              className="moum-btn moum-btn-secondary"
              onClick={() => {
                setShowArchived((v) => !v);
                setOnlyRenewalAlert(false);
              }}
              title={showArchived ? 'Active দেখুন' : 'Archived দেখুন'}
            >
              {showArchived ? (
                <>
                  <RotateCcw size={14} /> Active দেখুন
                </>
              ) : (
                <>
                  <Archive size={14} /> Archived ({stats.archived})
                </>
              )}
            </button>

            {!showArchived && canCreate && (
              <button
                className="moum-btn moum-btn-primary"
                onClick={handleOpenCreate}
              >
                <Plus size={16} /> নতুন MoU ক্লায়েন্ট
              </button>
            )}
          </div>
        </div>

        {/* ============ Pro Stats Summary Strip ============ */}
        {!showArchived && (
          <div className="moum-stats-grid">
            <button
              type="button"
              className={`moum-stat-tile ocean ${
                filterStatus === 'all' && !onlyRenewalAlert ? 'active-filter' : ''
              }`}
              onClick={() => {
                setFilterStatus('all');
                setOnlyRenewalAlert(false);
              }}
            >
              <span className="moum-stat-label">মোট MoU পার্টনার</span>
              <span className="moum-stat-val">{stats.total}</span>
            </button>

            <button
              type="button"
              className={`moum-stat-tile ${
                filterStatus === 'active' && !onlyRenewalAlert ? 'active-filter' : ''
              }`}
              onClick={() => {
                setFilterStatus('active');
                setOnlyRenewalAlert(false);
              }}
            >
              <span className="moum-stat-label">সক্রিয় (Active)</span>
              <span className="moum-stat-val" style={{ color: '#0b4f6c' }}>
                {stats.active}
              </span>
            </button>

            <button
              type="button"
              className={`moum-stat-tile ${
                stats.expiredCount > 0 ? 'danger' : stats.expiringCount > 0 ? 'warn' : ''
              } ${onlyRenewalAlert ? 'active-filter' : ''}`}
              onClick={() => {
                setFilterStatus('all');
                setOnlyRenewalAlert((v) => !v);
              }}
            >
              <span className="moum-stat-label">রিনিউয়াল অ্যালার্ট (৪৫ দিন)</span>
              <span className="moum-stat-val">{stats.renewalCount}</span>
            </button>

            <button
              type="button"
              className={`moum-stat-tile ${
                filterStatus === 'draft' && !onlyRenewalAlert ? 'active-filter' : ''
              }`}
              onClick={() => {
                setFilterStatus('draft');
                setOnlyRenewalAlert(false);
              }}
            >
              <span className="moum-stat-label">ড্রাফট (Draft)</span>
              <span className="moum-stat-val" style={{ color: '#64748b' }}>
                {stats.draft}
              </span>
            </button>
          </div>
        )}

        {/* ============ Auto Expiry & Renewal Alert Banner ============ */}
        {!showArchived && stats.renewalCount > 0 && (
          <div className="moum-expiry-banner">
            <div className="moum-expiry-banner-left">
              <AlertTriangle size={17} color="#d97706" />
              <span>
                {stats.expiredCount > 0 && (
                  <>
                    <b>{stats.expiredCount}টি</b> MoU মেয়াদোত্তীর্ণ
                    {stats.expiringCount > 0 ? ' এবং ' : ''}
                  </>
                )}
                {stats.expiringCount > 0 && (
                  <>
                    <b>{stats.expiringCount}টি</b> MoU আগামী ৪৫ দিনের মধ্যে মেয়াদ শেষ হবে
                  </>
                )}
                । প্রতিটি কার্ডে ১-ক্লিক WhatsApp রিনিউয়াল মেসেজ পাঠাতে পারবেন।
              </span>
            </div>
            <button
              type="button"
              className="moum-btn moum-btn-secondary"
              style={{ padding: '6px 12px', fontSize: '12px', background: '#fff' }}
              onClick={() => setOnlyRenewalAlert((v) => !v)}
            >
              {onlyRenewalAlert ? 'সব পার্টনার দেখুন' : 'শুধু রিনিউয়াল লিস্ট দেখুন'}
            </button>
          </div>
        )}

        {/* ============ Filters ============ */}
        <div className="moum-filters">
          <div className="moum-search">
            <Search size={15} color="#64748b" />
            <input
              type="text"
              placeholder="নাম, ফোন, ইমেইল, ঠিকানা দিয়ে খুঁজুন..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#94a3b8',
                  padding: 0,
                  display: 'flex',
                }}
              >
                <X size={14} />
              </button>
            )}
          </div>

          <select
            className="moum-select"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="all">সব ধরন</option>
            {CLIENT_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>

          <select
            className="moum-select"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">সব স্ট্যাটাস</option>
            {CLIENT_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>

          {(searchTerm || filterType !== 'all' || filterStatus !== 'all' || onlyRenewalAlert) && (
            <button
              className="moum-btn moum-btn-secondary"
              onClick={resetFilters}
              style={{ padding: '7px 12px', fontSize: '12.5px' }}
            >
              <X size={13} /> Reset
            </button>
          )}

          <span className="moum-count-badge">
            {filtered.length} / {clients.length}
          </span>
        </div>

        {/* ============ List ============ */}
        {loading ? (
          <div className="moum-loading">
            <Loader2 size={28} className="moum-loading-icon" color="#1c5fa8" />
            <p style={{ marginTop: '10px', fontSize: '13.5px' }}>লোড হচ্ছে...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="moum-empty">
            <div className="moum-empty-icon">
              {showArchived ? '📦' : searchTerm ? '🔍' : '📄'}
            </div>
            <div className="moum-empty-title">
              {showArchived
                ? 'কোনো আর্কাইভ করা ক্লায়েন্ট নেই'
                : searchTerm || filterType !== 'all' || filterStatus !== 'all'
                ? 'এই ফিল্টারে কোনো ক্লায়েন্ট পাওয়া যায়নি'
                : 'এখনো কোনো MoU ক্লায়েন্ট যোগ করা হয়নি'}
            </div>
            <div className="moum-empty-sub">
              {showArchived
                ? 'Active list-এ ফিরে যান।'
                : canCreate
                ? '"নতুন MoU ক্লায়েন্ট" বাটনে ক্লিক করে শুরু করুন।'
                : 'Admin-কে জানান।'}
            </div>
            {(searchTerm || filterType !== 'all' || filterStatus !== 'all') && (
              <button
                className="moum-btn moum-btn-secondary"
                onClick={resetFilters}
                style={{ marginTop: '16px' }}
              >
                <RotateCcw size={14} /> ফিল্টার রিসেট
              </button>
            )}
          </div>
        ) : (
          <div className="moum-list">
            {filtered.map((client) => (
              <MoUCard
                key={client.id}
                client={client}
                showArchived={showArchived}
                canEdit={canEdit}
                canDelete={canDelete}
                onPreview={() => handleOpenPreview(client)}
                onPrivilegeCard={() => setCardModal(client)}
                onWhatsApp={() => handleWhatsAppFollowUp(client)}
                onEdit={() => handleOpenEdit(client)}
                onDuplicate={() => handleDuplicate(client)}
                onArchive={() => handleArchiveConfirm(client)}
                onRestore={() => handleRestoreConfirm(client)}
                onDelete={() => handleDeleteConfirm(client)}
              />
            ))}
          </div>
        )}
      </div>

      {/* ============ Modals ============ */}
      {formModal && (
        <MoUForm
          initial={formModal.mode === 'edit' ? formModal.client : null}
          onSave={handleSaveForm}
          onClose={() => !saving && setFormModal(null)}
          saving={saving}
        />
      )}

      {previewModal && (
        <MoUPreviewModal
          client={previewModal}
          onClose={() => setPreviewModal(null)}
          canPrint={canPrint}
          canExportPDF={canExportPDF}
        />
      )}

      {cardModal && (
        <MoUPrivilegeCardModal
          client={cardModal}
          onClose={() => setCardModal(null)}
        />
      )}

      {confirmModal && (
        <div
          className="moum-confirm-overlay"
          onClick={() => !saving && setConfirmModal(null)}
        >
          <div
            className="moum-confirm"
            onClick={(e) => e.stopPropagation()}
          >
            <h3>
              {confirmModal.type === 'archive' && (
                <>
                  <Archive size={20} color="#d97706" />
                  আর্কাইভ করতে চান?
                </>
              )}
              {confirmModal.type === 'restore' && (
                <>
                  <ArchiveRestore size={20} color="#16a34a" />
                  রিস্টোর করতে চান?
                </>
              )}
              {confirmModal.type === 'delete' && (
                <>
                  <Trash2 size={20} color="#dc2626" />
                  স্থায়ীভাবে মুছতে চান?
                </>
              )}
            </h3>
            <p>
              <b>{confirmModal.client?.org2_name}</b>
              <br />
              {confirmModal.type === 'archive' &&
                'এই ক্লায়েন্ট আর্কাইভে চলে যাবে। পরে আবার restore করতে পারবেন।'}
              {confirmModal.type === 'restore' &&
                'এই ক্লায়েন্ট আবার Active লিস্টে ফিরে আসবে।'}
              {confirmModal.type === 'delete' &&
                '⚠️ সতর্কতা: এই কাজটি আর ফেরানো যাবে না। সব তথ্য চিরতরে মুছে যাবে।'}
            </p>
            <div className="moum-confirm-actions">
              <button
                className="moum-btn moum-btn-secondary"
                onClick={() => !saving && setConfirmModal(null)}
                disabled={saving}
              >
                বাতিল
              </button>
              <button
                className={`moum-btn ${
                  confirmModal.type === 'delete'
                    ? 'moum-btn-danger'
                    : 'moum-btn-primary'
                }`}
                onClick={handleConfirmAction}
                disabled={saving}
              >
                {saving ? (
                  <>
                    <Loader2 size={14} className="spin" /> অপেক্ষা...
                  </>
                ) : (
                  'নিশ্চিত করুন'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============ Toast ============ */}
      {toast && (
        <div className={`moum-toast ${toast.type}`}>
          {toast.type === 'success' ? (
            <CheckCircle2 size={16} />
          ) : (
            <AlertCircle size={16} />
          )}
          {toast.text}
        </div>
      )}
    </>
  );
}

// ==================================================
// ✅ MoUCard — single card
// ==================================================
function MoUCard({
  client,
  showArchived,
  canEdit,
  canDelete,
  onPreview,
  onPrivilegeCard,
  onWhatsApp,
  onEdit,
  onDuplicate,
  onArchive,
  onRestore,
  onDelete,
}) {
  const typeInfo = getClientTypeInfo(client.clientType);
  const statusInfo = getStatusInfo(client.status);
  const expiry = computeMouExpiryInfo(client);

  return (
    <div className={`moum-card ${showArchived ? 'archived' : ''}`}>
      <div className="moum-card-top">
        <span
          className="moum-card-type"
          style={{ background: typeInfo.bg, color: typeInfo.color }}
        >
          {typeInfo.label}
        </span>
        <span
          className="moum-card-status"
          style={{ background: statusInfo.bg, color: statusInfo.color }}
        >
          {statusInfo.label}
        </span>
      </div>

      <div className="moum-card-name">
        {client.org2_name || 'Untitled Client'}
      </div>

      <div className="moum-card-info">
        {client.org2_contact_name && (
          <div className="moum-card-info-row">
            <User size={13} />
            <span>{client.org2_contact_name}</span>
            {client.org2_contact_designation && (
              <span style={{ color: '#94a3b8' }}>
                · {client.org2_contact_designation}
              </span>
            )}
          </div>
        )}
        {client.org2_contact_phone && (
          <div className="moum-card-info-row">
            <Phone size={13} />
            <span>{client.org2_contact_phone}</span>
          </div>
        )}
        {client.org2_contact_email && (
          <div className="moum-card-info-row">
            <Mail size={13} />
            <span>{client.org2_contact_email}</span>
          </div>
        )}
        {client.agreement_date && (
          <div className="moum-card-info-row" style={{ flexWrap: 'wrap', whiteSpace: 'normal' }}>
            <Calendar size={13} />
            <span style={{ color: '#64748b' }}>
              MoU: {formatDateLong(client.agreement_date)}
            </span>
            {expiry.state !== 'unknown' && (
              <span className={`moum-validity-pill ${expiry.state}`}>
                {expiry.state === 'expired'
                  ? `মেয়াদোত্তীর্ণ (${Math.abs(expiry.daysLeft)} দিন আগে)`
                  : expiry.state === 'expiring'
                  ? `⚠️ ${expiry.daysLeft} দিন বাকি`
                  : `মেয়াদ: ${expiry.expiryDateStr}`}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="moum-card-discounts">
        {client.discount_pathology && (
          <span className="moum-chip">
            <Percent size={10} style={{ display: 'inline', marginRight: 2 }} />
            Pathology {client.discount_pathology}%
          </span>
        )}
        {client.discount_radiology && (
          <span className="moum-chip">
            Radiology {client.discount_radiology}%
          </span>
        )}
        {client.discount_bed && (
          <span className="moum-chip">Bed {client.discount_bed}%</span>
        )}
      </div>

      <div className="moum-card-actions">
        <div className="moum-card-actions-left">
          {!showArchived && (
            <>
              <button
                className="moum-btn-pill card-btn"
                onClick={onPrivilegeCard}
                title="ডিজিটাল প্রিভিলেজ কার্ড ও ট্র্যাকড QR তৈরি করুন"
              >
                <CreditCard size={13} /> কার্ড ও QR
              </button>
              <button
                className="moum-btn-pill wa-btn"
                onClick={onWhatsApp}
                title="WhatsApp-এ রিনিউয়াল / ফলো-আপ মেসেজ পাঠান"
              >
                <MessageCircle size={13} />
                {expiry.state === 'expired' || expiry.state === 'expiring'
                  ? 'রিনিউয়াল'
                  : 'WhatsApp'}
              </button>
            </>
          )}
        </div>

        <div className="moum-card-actions-right">
          <button
            className="moum-btn-icon"
            onClick={onPreview}
            title="প্রিভিউ ও প্রিন্ট দেখুন (English / বাংলা)"
          >
            <Eye size={14} />
          </button>

          {!showArchived && canEdit && (
            <button
              className="moum-btn-icon"
              onClick={onEdit}
              title="এডিট করুন"
            >
              <Edit2 size={14} />
            </button>
          )}

          {!showArchived && (
            <button
              className="moum-btn-icon"
              onClick={onDuplicate}
              title="ডুপ্লিকেট করুন"
            >
              <Copy size={14} />
            </button>
          )}

          {!showArchived && canEdit && (
            <button
              className="moum-btn-icon"
              onClick={onArchive}
              title="আর্কাইভ করুন"
            >
              <Archive size={14} />
            </button>
          )}

          {showArchived && canEdit && (
            <button
              className="moum-btn-icon success"
              onClick={onRestore}
              title="রিস্টোর করুন"
            >
              <ArchiveRestore size={14} />
            </button>
          )}

          {showArchived && canDelete && (
            <button
              className="moum-btn-icon danger"
              onClick={onDelete}
              title="স্থায়ীভাবে মুছুন"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}