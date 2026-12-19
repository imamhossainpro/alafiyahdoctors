// src/components/admin/ReviewGalleryManager.jsx
// ==================================================
// 🖼️ Admin Review Image Gallery Uploader & Manager (/reviews)
// ==================================================
// ✅ Multi-image bulk upload (handles ANY aspect ratio — tall screenshots, wide Google reviews, photos)
// ✅ Smart client-side WebP optimizer ('review' preset) -> Vercel Blob (/api/upload)
// ✅ Pin/Feature, Show/Hide, Edit Caption/Category/Source, and Delete
// ==================================================
import { useState, useEffect, useRef } from 'react';
import {
  Upload,
  Eye,
  EyeOff,
  Trash2,
  ExternalLink,
  Loader2,
  CheckCircle2,
  Image as ImageIcon,
  Pin,
} from 'lucide-react';
import { uploadOptimizedImage, formatFileSize } from '../../utils/imageOptimizer';
import {
  getReviewGallery,
  saveReviewGallery,
  REVIEW_CATEGORIES,
  REVIEW_SOURCES,
  getReviewCategoryLabel,
  getReviewSourceMeta,
} from '../../services/reviewGalleryService';

const UPLOAD_CATEGORIES = REVIEW_CATEGORIES.filter((c) => c.id !== 'all');

export default function ReviewGalleryManager({ hospitalId = 'alafiyah_main', user }) {
  const fileInputRef = useRef(null);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [savingId, setSavingId] = useState('');

  // Default metadata applied to uploaded batch
  const [category, setCategory] = useState('general');
  const [source, setSource] = useState('facebook');
  const [rating, setRating] = useState(5);
  const [patientName, setPatientName] = useState('');
  const [caption, setCaption] = useState('');

  useEffect(() => {
    let active = true;
    getReviewGallery(hospitalId)
      .then((list) => {
        if (active) setItems(list);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [hospitalId]);

  const persistItems = async (nextItems) => {
    const saved = await saveReviewGallery(hospitalId, nextItems, user);
    setItems(saved);
  };

  const handleFilesSelected = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setUploading(true);
    setUploadStatus(`১ / ${files.length} ছবি অপটিমাইজ ও আপলোড হচ্ছে...`);
    const uploadedNew = [];
    const errors = [];

    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      setUploadStatus(`${i + 1} / ${files.length} আপলোড হচ্ছে (${file.name})...`);
      try {
        const res = await uploadOptimizedImage(file, 'review');
        uploadedNew.push({
          id: `rev_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 6)}`,
          imageUrl: res.url,
          width: res.width,
          height: res.height,
          caption: caption.trim(),
          patientName: patientName.trim(),
          category,
          source,
          rating: Number(rating) || 5,
          featured: false,
          visible: true,
          createdAt: new Date().toISOString(),
        });
      } catch (err) {
        errors.push(`${file.name}: ${err?.message || 'আপলোড ব্যর্থ'}`);
      }
    }

    try {
      if (uploadedNew.length > 0) {
        await persistItems([...uploadedNew, ...items]);
        setPatientName('');
        setCaption('');
        setUploadStatus(
          `✅ ${uploadedNew.length}টি রিভিউ ছবি সফলভাবে /reviews পেজে যুক্ত হয়েছে!` +
            (errors.length ? ` (${errors.length}টি ব্যর্থ)` : '')
        );
      } else if (errors.length) {
        setUploadStatus(`⚠️ আপলোড ব্যর্থ: ${errors[0]}`);
      }
    } catch (err) {
      setUploadStatus(`⚠️ Firestore সেভ ব্যর্থ: ${err?.message || 'আবার চেষ্টা করুন'}`);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleToggleFeatured = async (id) => {
    setSavingId(id);
    try {
      const next = items.map((it) => (it.id === id ? { ...it, featured: !it.featured } : it));
      await persistItems(next);
    } catch (err) {
      alert(err?.message || 'আপডেট করা যায়নি');
    } finally {
      setSavingId('');
    }
  };

  const handleToggleVisible = async (id) => {
    setSavingId(id);
    try {
      const next = items.map((it) => (it.id === id ? { ...it, visible: it.visible === false } : it));
      await persistItems(next);
    } catch (err) {
      alert(err?.message || 'স্ট্যাটাস আপডেট করা যায়নি');
    } finally {
      setSavingId('');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('এই রিভিউ ছবিটি গ্যালারি থেকে মুছে ফেলতে চান?')) return;
    setSavingId(id);
    try {
      const next = items.filter((it) => it.id !== id);
      await persistItems(next);
    } catch (err) {
      alert(err?.message || 'মুছে ফেলা যায়নি');
    } finally {
      setSavingId('');
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '9px 12px',
    borderRadius: 10,
    border: '1px solid #cbd5e1',
    fontSize: 13.5,
    fontFamily: 'inherit',
    color: '#0f172a',
    background: '#ffffff',
    boxSizing: 'border-box',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Header Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h4 style={{ margin: 0, fontSize: 16.5, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 8 }}>
            <ImageIcon size={18} color="#0D7C73" /> রোগীর রিভিউ ছবি গ্যালারি ({items.length}টি)
          </h4>
          <p style={{ margin: '3px 0 0', fontSize: 13, color: '#64748b' }}>
            যেকোনো সাইজের Facebook, Google বা WhatsApp রিভিউ স্ক্রিনশট একসাথে একাধিক আপলোড করুন — অটোমেটিক অপটিমাইজ হয়ে প্রিমিয়াম ম্যাসনরি পেজে দেখাবে।
          </p>
        </div>
        <a
          href="/reviews"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 14px',
            borderRadius: 10,
            background: '#ECFDF8',
            border: '1px solid #B8ECE0',
            color: '#0D7C73',
            fontWeight: 700,
            fontSize: 13,
            textDecoration: 'none',
          }}
        >
          পাবলিক রিভিউ পেজ দেখুন <ExternalLink size={14} />
        </a>
      </div>

      {/* Upload Box */}
      <div
        style={{
          padding: 18,
          borderRadius: 14,
          background: '#F8FAFC',
          border: '1.5px dashed #0D7C73',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
            gap: 10,
          }}
        >
          <div>
            <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
              বিভাগ / ক্যাটাগরি
            </label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} style={inputStyle}>
              {UPLOAD_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
              রিভিউয়ের উৎস (Source)
            </label>
            <select value={source} onChange={(e) => setSource(e.target.value)} style={inputStyle}>
              {REVIEW_SOURCES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
              রেটিং (স্টার)
            </label>
            <select value={rating} onChange={(e) => setRating(Number(e.target.value))} style={inputStyle}>
              <option value={5}>★★★★★ (৫ স্টার)</option>
              <option value={4}>★★★★☆ (৪ স্টার)</option>
              <option value={3}>★★★☆☆ (৩ স্টার)</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
              রোগীর নাম (ঐচ্ছিক)
            </label>
            <input
              type="text"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              placeholder="যেমন: মো. করিম উদ্দিন"
              style={inputStyle}
            />
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
            ছোট ক্যাপশন / শিরোনাম (ঐচ্ছিক)
          </label>
          <input
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="যেমন: গাইনী ডেলিভারি ও নার্সিং সেবায় সন্তুষ্ট রোগীর মতামত"
            style={inputStyle}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFilesSelected}
            style={{ display: 'none' }}
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '11px 20px',
              borderRadius: 11,
              border: 'none',
              background: uploading ? '#94a3b8' : 'linear-gradient(135deg, #0D7C73, #0F968C)',
              color: '#ffffff',
              fontSize: 14,
              fontWeight: 700,
              cursor: uploading ? 'not-allowed' : 'pointer',
              fontFamily: 'inherit',
            }}
          >
            {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
            {uploading ? 'আপলোড হচ্ছে...' : 'এক বা একাধিক রিভিউ ছবি আপলোড করুন'}
          </button>

          <span style={{ fontSize: 12.5, color: '#64748b' }}>
            স্মার্ট ইমেজ অপটিমাইজার চালু আছে (JPG/PNG/WebP · যেকোনো লম্বা বা চওড়া সাইজ সাপোর্ট করে · অটো &lt; {formatFileSize(190 * 1024)})
          </span>
        </div>

        {uploadStatus && (
          <div
            style={{
              padding: '9px 12px',
              borderRadius: 10,
              background: uploadStatus.startsWith('⚠️') ? '#FEF2F2' : '#ECFDF8',
              color: uploadStatus.startsWith('⚠️') ? '#B91C1C' : '#0F5132',
              fontSize: 13.5,
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            {!uploadStatus.startsWith('⚠️') && <CheckCircle2 size={15} />}
            {uploadStatus}
          </div>
        )}
      </div>

      {/* Uploaded Gallery Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 32, color: '#64748b' }}>গ্যালারি লোড হচ্ছে...</div>
      ) : items.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 36, color: '#64748b', background: '#F8FAFC', borderRadius: 12 }}>
          এখনো কোনো রিভিউ ছবি আপলোড করা হয়নি। উপরের বাটনে ক্লিক করে প্রথম রিভিউ স্ক্রিনশট আপলোড করুন!
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
            gap: 14,
          }}
        >
          {items.map((item) => {
            const srcMeta = getReviewSourceMeta(item.source);
            const busy = savingId === item.id;
            return (
              <div
                key={item.id}
                style={{
                  background: '#ffffff',
                  border: item.featured ? '2px solid #0D7C73' : '1px solid #e2e8f0',
                  borderRadius: 14,
                  overflow: 'hidden',
                  opacity: item.visible === false ? 0.58 : 1,
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div
                  style={{
                    height: 190,
                    background: '#F1F5F9',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    position: 'relative',
                  }}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.caption || 'Review'}
                    style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                    loading="lazy"
                  />
                  {item.featured && (
                    <span
                      style={{
                        position: 'absolute',
                        top: 8,
                        left: 8,
                        padding: '3px 8px',
                        borderRadius: 999,
                        background: '#0D7C73',
                        color: '#ffffff',
                        fontSize: 11,
                        fontWeight: 700,
                      }}
                    >
                      ★ শীর্ষে পিনকৃত
                    </span>
                  )}
                </div>

                <div style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: srcMeta.color, background: srcMeta.bg, padding: '2px 8px', borderRadius: 999 }}>
                      {srcMeta.label}
                    </span>
                    <span style={{ fontSize: 11.5, color: '#64748b' }}>
                      {getReviewCategoryLabel(item.category)}
                    </span>
                  </div>

                  {item.patientName && (
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#12366A' }}>{item.patientName}</div>
                  )}
                  {item.caption && (
                    <div style={{ fontSize: 12.5, color: '#475569', lineHeight: 1.45 }}>{item.caption}</div>
                  )}

                  <div style={{ marginTop: 'auto', paddingTop: 8, borderTop: '1px solid #f1f5f9', display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleToggleFeatured(item.id)}
                      title="শীর্ষে পিন করুন"
                      style={{
                        flex: 1,
                        padding: '6px 8px',
                        borderRadius: 8,
                        border: '1px solid #cbd5e1',
                        background: item.featured ? '#ECFDF8' : '#ffffff',
                        color: item.featured ? '#0D7C73' : '#334155',
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 4,
                        fontFamily: 'inherit',
                      }}
                    >
                      <Pin size={13} /> {item.featured ? 'পিনকৃত' : 'পিন'}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleToggleVisible(item.id)}
                      title={item.visible === false ? 'পাবলিকে দেখান' : 'লুকান'}
                      style={{
                        flex: 1,
                        padding: '6px 8px',
                        borderRadius: 8,
                        border: '1px solid #cbd5e1',
                        background: '#ffffff',
                        color: '#334155',
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 4,
                        fontFamily: 'inherit',
                      }}
                    >
                      {item.visible === false ? <Eye size={13} /> : <EyeOff size={13} />}
                      {item.visible === false ? 'দেখান' : 'লুকান'}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleDelete(item.id)}
                      title="মুছে ফেলুন"
                      style={{
                        padding: '6px 9px',
                        borderRadius: 8,
                        border: '1px solid #fecaca',
                        background: '#FEF2F2',
                        color: '#DC2626',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
