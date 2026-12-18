// src/dpb/FacebookPosterModal.jsx
// ==================================================
// 📱 Editorial Doctor Schedule Poster Modal (1080×1350 · 4:5)
// ==================================================
// Wraps the shared SchedulePosterStudio so staff launching from the
// Doctor Panel Preview Toolbar get the exact same automated editorial
// poster generator, weekday switcher, multi-page pagination & 1080×1350 PNG export.
// ==================================================

import { useEffect } from 'react';
import { X } from 'lucide-react';
import SchedulePosterStudio from '../components/admin/SchedulePosterStudio';

export default function FacebookPosterModal({
  panel,
  panels = [],
  departments = [],
  visibleDepartments = [],
  footer = {},
  hospitalId = 'alafiyah_main',
  onClose,
}) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const initialDepartments =
    Array.isArray(departments) && departments.length > 0
      ? departments
      : visibleDepartments;
  const initialPanels =
    Array.isArray(panels) && panels.length > 0
      ? panels
      : panel
        ? [panel]
        : [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="অটোমেটেড ডাক্তার শিডিউল পোস্টার জেনারেটর"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100000,
        background: 'rgba(9, 25, 48, 0.82)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        overflowY: 'auto',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 960,
          maxHeight: '94vh',
          overflowY: 'auto',
          background: '#F5FAFA',
          borderRadius: 16,
          padding: 14,
          position: 'relative',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.48)',
          border: '1px solid rgba(255, 255, 255, 0.16)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            marginBottom: 8,
          }}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '6px 12px',
              borderRadius: 999,
              border: '1px solid #CBD5E1',
              background: '#FFFFFF',
              color: '#12366A',
              fontSize: 12.5,
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: "'Hind Siliguri', 'Noto Sans Bengali', sans-serif",
            }}
          >
            <X size={15} /> বন্ধ করুন
          </button>
        </div>

        <SchedulePosterStudio
          hospitalId={hospitalId}
          initialDepartments={initialDepartments}
          initialPanels={initialPanels}
          initialFooter={footer}
          initialWeekday={panel?.name || ''}
          compactMode
        />
      </div>
    </div>
  );
}
