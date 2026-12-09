// api/delete-logo.js
// ==================================================
// 🗑️ Delete Logo — Vercel Blob
// ==================================================
// ✅ POST /api/delete-logo
// ✅ Body: { url: "https://...public.blob.vercel-storage.com/..." }
// ==================================================
import { del } from '@vercel/blob';
import { verifyStaffRequest } from './_lib/adminHelper.js';

export default async function handler(req, res) {
  if (req.method !== 'POST' && req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    const authCheck = await verifyStaffRequest(req);
    if (!authCheck.ok) {
      return res.status(authCheck.status).json({ error: authCheck.error });
    }
  }

  try {
    const { url } = req.body || {};

    if (!url || typeof url !== 'string') {
      return res.status(400).json({ error: 'Blob URL is required' });
    }

    // ✅ Validate URL belongs to Vercel Blob storage
    let parsedUrl;
    try {
      parsedUrl = new URL(url);
    } catch {
      return res.status(400).json({ error: 'Invalid URL format' });
    }

    if (!parsedUrl.hostname.endsWith('.blob.vercel-storage.com')) {
      return res.status(400).json({ error: 'Only Vercel Blob URLs can be deleted' });
    }

    await del(url);

    return res.status(200).json({
      success: true,
      deletedUrl: url,
    });
  } catch (error) {
    console.error('Logo delete error:', error);
    return res.status(500).json({ error: error.message || 'Delete failed' });
  }
}
