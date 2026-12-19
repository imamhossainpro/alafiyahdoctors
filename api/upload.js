// api/upload.js
// ==================================================
// 📸 Image Upload (Doctors / General) — Vercel Blob
// ==================================================
import { put } from '@vercel/blob';
import { IncomingForm } from 'formidable';
import fs from 'fs';
import { verifyStaffRequest, STAFF_ROLES } from './_lib/adminHelper.js';

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

export const config = {
  api: { bodyParser: false },
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    const authCheck = await verifyStaffRequest(req, { roles: [...STAFF_ROLES, 'doctor'] });
    if (!authCheck.ok) {
      return res.status(authCheck.status).json({ error: authCheck.error });
    }
  }

  let tempFilePath = null;
  try {
    const form = new IncomingForm({
      maxFileSize: 2 * 1024 * 1024, // 2MB
    });

    const [, files] = await new Promise((resolve, reject) => {
      form.parse(req, (err, fields, parsedFiles) => {
        if (err) reject(err);
        else resolve([fields, parsedFiles]);
      });
    });

    let file = files.file;
    if (Array.isArray(file)) file = file[0];

    if (!file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    tempFilePath = file.filepath;

    if (!file.mimetype || !ALLOWED_IMAGE_TYPES.has(file.mimetype.toLowerCase())) {
      return res.status(400).json({ error: 'Only JPG, PNG, WebP, or GIF images allowed' });
    }

    const fileBuffer = fs.readFileSync(file.filepath);

    if (fileBuffer.length > 2 * 1024 * 1024) {
      return res.status(400).json({ error: 'Max 2MB allowed' });
    }

    const safeName = (file.originalFilename || 'image.png').replace(/[^a-zA-Z0-9._-]/g, '_');

    const blob = await put(`uploads/${Date.now()}-${safeName}`, fileBuffer, {
      access: 'public',
      addRandomSuffix: true,
      contentType: file.mimetype,
    });

    return res.status(200).json({
      url: blob.url,
      pathname: blob.pathname,
    });
  } catch (error) {
    console.error('Image upload error:', error);
    return res.status(500).json({ error: error.message });
  } finally {
    if (tempFilePath) {
      try {
        fs.unlinkSync(tempFilePath);
      } catch {
        // ignore cleanup error
      }
    }
  }
}
