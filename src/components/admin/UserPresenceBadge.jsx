// src/components/admin/UserPresenceBadge.jsx
// ==================================================
// 🟢 Live Active / Last Active Badge (Rendered strictly for Super Admin)
// ==================================================
import React from 'react';
import { isSuperAdminRole } from '../../utils/permissions';
import { getUserPresence } from '../../utils/userPresence';

export default function UserPresenceBadge({ user, nowMs }) {
  if (!user) return null;

  // Super Admin itself runs in stealth mode (no presence written)
  if (isSuperAdminRole(user.role)) {
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '5px',
          padding: '3px 9px',
          borderRadius: '999px',
          fontSize: '11.5px',
          fontWeight: 700,
          background: '#0f172a',
          color: '#fde68a',
          whiteSpace: 'nowrap',
        }}
        title="সুপার অ্যাডমিনের একটিভিটি ও অনলাইন স্ট্যাটাস সবসময় গোপন থাকে"
      >
        🕵️ Stealth (হাইড)
      </span>
    );
  }

  const p = getUserPresence(user, nowMs);
  const tooltipParts = [
    p.exactTime ? `সর্বশেষ একটিভ: ${p.exactTime}` : null,
    p.device ? `ডিভাইস: ${p.device}` : null,
    p.lastPath ? `পেইজ: ${p.lastPath}` : null,
  ].filter(Boolean);

  return (
    <div
      title={tooltipParts.join(' · ') || 'এখনো কোনো একটিভিটি রেকর্ড হয়নি'}
      style={{ display: 'flex', flexDirection: 'column', gap: '3px', minWidth: '132px' }}
    >
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          width: 'fit-content',
          padding: '3px 9px',
          borderRadius: '999px',
          fontSize: '11.5px',
          fontWeight: 700,
          whiteSpace: 'nowrap',
          background: p.isOnline ? '#dcfce7' : p.hasData ? '#f1f5f9' : '#f8fafc',
          color: p.isOnline ? '#166534' : p.hasData ? '#334155' : '#94a3b8',
          border: p.isOnline ? '1px solid #86efac' : '1px solid #e2e8f0',
        }}
      >
        <span
          style={{
            width: '7px',
            height: '7px',
            borderRadius: '50%',
            background: p.isOnline ? '#16a34a' : p.hasData ? '#94a3b8' : '#cbd5e1',
            boxShadow: p.isOnline ? '0 0 0 3px rgba(22, 163, 74, 0.22)' : 'none',
            flexShrink: 0,
          }}
        />
        <span>{p.label}</span>
      </span>

      {p.hasData && (
        <span
          style={{
            fontSize: '11px',
            color: '#64748b',
            paddingLeft: '4px',
            whiteSpace: 'nowrap',
          }}
        >
          {p.isOnline
            ? `${p.device === 'Mobile' ? '📱 Mobile' : '💻 Desktop'}${p.lastPath ? ` · ${p.lastPath}` : ''}`
            : `শেষ একটিভ: ${p.exactTime}${p.device ? ` · ${p.device === 'Mobile' ? '📱' : '💻'}` : ''}`}
        </span>
      )}
    </div>
  );
}
