// src/components/ui/SkeletonScreens.jsx
import React from 'react';
import { Skeleton } from './Skeleton';

// ==================================================
// 🎯 ১. App-level Skeleton (DoctorPanelBuilder এর জন্য)
// ==================================================
export function AppShellSkeleton() {
  return (
    <div
      aria-label="লোড হচ্ছে..."
      style={{
        minHeight: '100vh',
        background: '#F3F7F9',
        fontFamily: "'Tiro Bangla', 'Hind Siliguri', 'Noto Sans Bengali', Arial, sans-serif",
      }}
    >
      {/* Medical Teal Utility Ribbon */}
      <div style={{ height: 34, background: '#0D7C73', opacity: 0.92 }} />

      {/* Apple Glass Sticky Header Skeleton */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(255, 255, 255, 0.88)',
          borderBottom: '1px solid #E2E8F0',
          padding: '12px 24px',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Skeleton width={40} height={40} circle />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <Skeleton width={135} height={15} />
            <Skeleton width={95} height={10} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Skeleton width={76} height={32} style={{ borderRadius: 999 }} />
          <Skeleton width={88} height={32} style={{ borderRadius: 999 }} />
          <Skeleton width={104} height={32} style={{ borderRadius: 999 }} />
          <Skeleton width={90} height={34} style={{ borderRadius: 999 }} />
        </div>
      </div>

      {/* Main Shimmer Content Area */}
      <div style={{ maxWidth: 1120, margin: '0 auto', padding: '28px 20px', display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Hero Shimmer Card */}
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: 22,
            padding: '26px 24px',
            boxShadow: '0 8px 26px -14px rgba(15, 23, 42, 0.08)',
          }}
        >
          <Skeleton width={160} height={24} style={{ borderRadius: 999, marginBottom: 14 }} />
          <Skeleton width="58%" height={30} style={{ marginBottom: 12 }} />
          <Skeleton width="78%" height={15} style={{ marginBottom: 20 }} />
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Skeleton width={160} height={42} style={{ borderRadius: 999 }} />
            <Skeleton width={140} height={42} style={{ borderRadius: 999 }} />
          </div>
        </div>

        {/* 3-Column Bento Shimmer Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 18,
          }}
        >
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: 18,
                padding: 20,
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Skeleton width={46} height={46} style={{ borderRadius: 14 }} />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <Skeleton width="72%" height={16} />
                  <Skeleton width="48%" height={12} />
                </div>
              </div>
              <Skeleton width="100%" height={12} />
              <Skeleton width="84%" height={12} />
              <Skeleton width="100%" height={38} style={{ borderRadius: 12, marginTop: 4 }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ==================================================
// 🎯 ২. Overview / Dashboard Skeleton
// ==================================================
export function OverviewSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* KPI Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: 16,
        }}
      >
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            style={{
              background: '#fff',
              border: '1px solid #e2e8f0',
              borderRadius: 12,
              padding: 20,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Skeleton width="55%" height={12} />
              <Skeleton width={40} height={40} style={{ borderRadius: 10 }} />
            </div>
            <Skeleton width="40%" height={30} />
          </div>
        ))}
      </div>

      {/* Conversion Card */}
      <div
        style={{
          background: '#fff',
          border: '1px solid #e2e8f0',
          borderRadius: 12,
          padding: 20,
        }}
      >
        <Skeleton width={180} height={18} style={{ marginBottom: 20 }} />
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: 16,
          }}
        >
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} style={{ borderLeft: '4px solid #e2e8f0', paddingLeft: 10 }}>
              <Skeleton width="80%" height={12} style={{ marginBottom: 8 }} />
              <Skeleton width="50%" height={24} />
            </div>
          ))}
        </div>
      </div>

      {/* Charts Row */}
      {[0, 1].map((row) => (
        <div
          key={row}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: 20,
          }}
        >
          {[0, 1].map((col) => (
            <div
              key={col}
              style={{
                background: '#fff',
                border: '1px solid #e2e8f0',
                borderRadius: 12,
                padding: 20,
              }}
            >
              <Skeleton width="50%" height={16} style={{ marginBottom: 20 }} />
              <Skeleton width="100%" height={250} style={{ borderRadius: 8 }} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

// ==================================================
// 🎯 ৩. Appointments Table Skeleton
// ==================================================
export function AppointmentsTableSkeleton({ rows = 6 }) {
  return (
    <div
      style={{
        background: '#fff',
        borderRadius: 10,
        padding: 20,
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <Skeleton width={180} height={22} />
        <div style={{ display: 'flex', gap: 10 }}>
          <Skeleton width={180} height={36} style={{ borderRadius: 8 }} />
          <Skeleton width={120} height={36} style={{ borderRadius: 8 }} />
          <Skeleton width={120} height={36} style={{ borderRadius: 8 }} />
        </div>
      </div>

      {/* Table */}
      <div style={{ overflowX: 'auto' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(10, minmax(100px, 1fr))',
            gap: 12,
            paddingBottom: 12,
            borderBottom: '1px solid #e2e8f0',
            marginBottom: 8,
          }}
        >
          {Array.from({ length: 10 }).map((_, i) => (
            <Skeleton key={i} width="80%" height={14} />
          ))}
        </div>

        {Array.from({ length: rows }).map((_, r) => (
          <div
            key={r}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(10, minmax(100px, 1fr))',
              gap: 12,
              padding: '14px 0',
              borderBottom: '1px solid #f1f5f9',
            }}
          >
            {Array.from({ length: 10 }).map((_, c) => (
              <Skeleton
                key={c}
                width={c === 0 ? '40%' : c === 8 ? '60%' : '85%'}
                height={14}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// ==================================================
// 🎯 ৪. Simple List Skeleton (for modals)
// ==================================================
export function SimpleListSkeleton({ rows = 5 }) {
  return (
    <div style={{ padding: 20 }}>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '12px 0',
            borderBottom: '1px solid #f1f5f9',
          }}
        >
          <Skeleton width={20} height={20} style={{ borderRadius: 4 }} />
          <Skeleton width="30%" height={16} />
          <Skeleton width="20%" height={16} />
          <Skeleton width="25%" height={16} />
        </div>
      ))}
    </div>
  );
}