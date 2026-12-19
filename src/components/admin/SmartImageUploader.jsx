// src/components/admin/SmartImageUploader.jsx
// ==================================================
// ⚡ TinyPNG-Style Smart Image Optimizer & Dashboard Uploader
// ==================================================
import { useState, useRef } from 'react';
import {
  UploadCloud,
  Sparkles,
  CheckCircle2,
  Trash2,
  Download,
  Loader2,
  Image as ImageIcon,
  AlertCircle,
  Link as LinkIcon,
} from 'lucide-react';
import {
  IMAGE_PRESETS,
  formatFileSize,
  uploadOptimizedImage,
} from '../../utils/imageOptimizer';

export default function SmartImageUploader({
  value = '',
  onChange,
  defaultPreset = 'blog',
  label = 'কভার ছবি (অটো TinyPNG অপটিমাইজার)',
  avatarPreview = false,
  onBusyChange,
}) {
  const fileInputRef = useRef(null);
  const [preset, setPreset] = useState(defaultPreset);
  const [dragOver, setDragOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [stats, setStats] = useState(null);
  const [lastBlobUrl, setLastBlobUrl] = useState('');
  const [lastFileName, setLastFileName] = useState('optimized.webp');
  const [showUrlInput, setShowUrlInput] = useState(false);

  const processFile = async (file) => {
    if (!file) return;
    setError('');
    setBusy(true);
    onBusyChange?.(true);
    try {
      const res = await uploadOptimizedImage(file, preset);
      if (lastBlobUrl) URL.revokeObjectURL(lastBlobUrl);
      const localUrl = URL.createObjectURL(res.blob);
      setLastBlobUrl(localUrl);
      setLastFileName(res.file.name);
      setStats({
        originalSize: res.originalSize,
        optimizedSize: res.optimizedSize,
        savedPercent: res.savedPercent,
        width: res.width,
        height: res.height,
        originalWidth: res.originalWidth,
        originalHeight: res.originalHeight,
        format: res.format,
      });
      onChange?.(res.url);
    } catch (err) {
      setError(err?.message || 'ছবি অপটিমাইজ বা আপলোড করতে সমস্যা হয়েছে।');
    } finally {
      setBusy(false);
      onBusyChange?.(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) processFile(file);
  };

  const handleDownloadOptimized = () => {
    if (!lastBlobUrl) return;
    const a = document.createElement('a');
    a.href = lastBlobUrl;
    a.download = lastFileName;
    a.click();
  };

  return (
    <div
      style={{
        background: '#f8fafc',
        border: '1px solid #e2e8f0',
        borderRadius: 14,
        padding: 14,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          flexWrap: 'wrap',
        }}
      >
        <label
          style={{
            fontSize: 13,
            fontWeight: 800,
            color: '#0f172a',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            margin: 0,
          }}
        >
          <Sparkles size={15} color="#0d9488" />
          {label}
        </label>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <select
            value={preset}
            onChange={(e) => setPreset(e.target.value)}
            aria-label="অপটিমাইজেশন মোড"
            style={{
              padding: '5px 9px',
              borderRadius: 8,
              border: '1px solid #cbd5e1',
              background: '#ffffff',
              fontSize: 12,
              fontWeight: 600,
              color: '#334155',
              fontFamily: 'inherit',
            }}
          >
            <option value="doctor">{IMAGE_PRESETS.doctor.label}</option>
            <option value="blog">{IMAGE_PRESETS.blog.label}</option>
            <option value="ultraLight">{IMAGE_PRESETS.ultraLight.label}</option>
            <option value="highQuality">{IMAGE_PRESETS.highQuality.label}</option>
            <option value="logo">{IMAGE_PRESETS.logo.label}</option>
          </select>

          <button
            type="button"
            onClick={() => setShowUrlInput((s) => !s)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '5px 9px',
              borderRadius: 8,
              border: '1px solid #cbd5e1',
              background: '#fff',
              color: '#475569',
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <LinkIcon size={12} /> লিংক দিন
          </button>
        </div>
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => !busy && fileInputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !busy) {
            fileInputRef.current?.click();
          }
        }}
        style={{
          border: `2px dashed ${dragOver ? '#0d9488' : '#cbd5e1'}`,
          background: dragOver ? '#ecfdf8' : '#ffffff',
          borderRadius: 12,
          padding: '18px 14px',
          textAlign: 'center',
          cursor: busy ? 'wait' : 'pointer',
          transition: 'all 0.16s ease',
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          style={{ display: 'none' }}
          onChange={(e) => processFile(e.target.files?.[0])}
        />

        {busy ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, color: '#0f766e' }}>
            <Loader2 size={26} className="spin" />
            <strong style={{ fontSize: 13.5 }}>স্মার্ট WebP অপটিমাইজ ও আপলোড হচ্ছে...</strong>
            <span style={{ fontSize: 12, color: '#64748b' }}>TinyPNG-স্টাইল কম্প্রেশন চলছে</span>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: '#ecfdf8',
                color: '#0d9488',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <UploadCloud size={21} />
            </div>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a' }}>
              ছবি আপলোড করতে ক্লিক করুন অথবা এখানে ড্র্যাগ করে ছাড়ুন
            </div>
            <div style={{ fontSize: 12, color: '#64748b' }}>
              যেকোনো বড় JPG/PNG (সর্বোচ্চ ২০ MB) অটোমেটিক সুপার-লাইট <strong>WebP</strong> ফরম্যাটে অপটিমাইজ হয়ে আপলোড হবে
            </div>
          </div>
        )}
      </div>

      {/* TinyPNG Compression Savings Telemetry */}
      {stats && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 8,
            padding: '10px 12px',
            borderRadius: 10,
            background: '#ecfdf8',
            border: '1px solid #a7f3d0',
            fontSize: 12.5,
            color: '#065f46',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
            <CheckCircle2 size={16} color="#059669" />
            <strong>অপটিমাইজড!</strong>
            <span>
              {formatFileSize(stats.originalSize)} → <strong>{formatFileSize(stats.optimizedSize)}</strong>
            </span>
            <span
              style={{
                background: '#059669',
                color: '#ffffff',
                padding: '1px 8px',
                borderRadius: 999,
                fontSize: 11.5,
                fontWeight: 800,
              }}
            >
              -{stats.savedPercent}% সাশ্রয়
            </span>
            <span style={{ color: '#047857', fontSize: 11.5 }}>
              ({stats.width}×{stats.height} {stats.format})
            </span>
          </div>

          {lastBlobUrl && (
            <button
              type="button"
              onClick={handleDownloadOptimized}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '4px 10px',
                borderRadius: 7,
                border: '1px solid #6ee7b7',
                background: '#ffffff',
                color: '#047857',
                fontSize: 11.5,
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              <Download size={12} /> ডাউনলোড
            </button>
          )}
        </div>
      )}

      {/* Optional Direct URL input */}
      {showUrlInput && (
        <input
          type="url"
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder="https://... ছবির সরাসরি লিংক পেস্ট করুন"
          style={{
            width: '100%',
            padding: '8px 11px',
            borderRadius: 8,
            border: '1px solid #cbd5e1',
            fontSize: 13,
            background: '#fff',
            fontFamily: 'inherit',
            boxSizing: 'border-box',
          }}
        />
      )}

      {/* Error */}
      {error && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 7,
            padding: '8px 11px',
            borderRadius: 8,
            background: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#991b1b',
            fontSize: 12.5,
            fontWeight: 600,
          }}
        >
          <AlertCircle size={15} /> {error}
        </div>
      )}

      {/* Live Preview */}
      {value && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: 11,
            padding: 10,
          }}
        >
          <img
            src={value}
            alt="ছবির প্রিভিউ"
            style={
              avatarPreview
                ? {
                    width: 68,
                    height: 68,
                    objectFit: 'cover',
                    borderRadius: '50%',
                    border: '2px solid #cbd5e1',
                    background: '#f1f5f9',
                    flexShrink: 0,
                  }
                : {
                    width: 140,
                    height: 79,
                    objectFit: 'cover',
                    borderRadius: 8,
                    border: '1px solid #e2e8f0',
                    background: '#f1f5f9',
                  }
            }
          />
          <div style={{ flex: 1, minWidth: 160 }}>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 5 }}>
              <ImageIcon size={14} color="#0d9488" /> {avatarPreview ? 'নির্বাচিত প্রোফাইল ছবি প্রস্তুত' : 'নির্বাচিত কভার ছবি প্রস্তুত'}
            </div>
            <div style={{ fontSize: 11.5, color: '#64748b', wordBreak: 'break-all', marginTop: 2 }}>
              {value.slice(0, 72)}
              {value.length > 72 ? '...' : ''}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              onChange?.('');
              setStats(null);
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '6px 10px',
              borderRadius: 8,
              border: '1px solid #fecaca',
              background: '#fef2f2',
              color: '#dc2626',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <Trash2 size={13} /> সরান
          </button>
        </div>
      )}
    </div>
  );
}
