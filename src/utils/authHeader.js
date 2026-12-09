// src/utils/authHeader.js
// ==================================================
// 🔐 Helper: Build Authorization header with Firebase ID token
// ==================================================
import { auth } from '../firebase';

export async function getAuthHeaders(extra = {}) {
  const headers = { ...extra };
  try {
    const currentUser = auth.currentUser;
    if (currentUser) {
      const token = await currentUser.getIdToken();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }
  } catch (err) {
    console.warn('⚠️ Failed to fetch Firebase ID token:', err.message);
  }
  return headers;
}
