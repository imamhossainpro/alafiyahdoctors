// src/services/doctorOverrideService.js
// ==================================================
// 🚫 Doctor Override Service Pro — OFF / Multi-Day Leave / Time Change / Daily Cap / Note / Substitute / One-Time Add
// ==================================================
// ✅ Firestore rules অনুযায়ী read=public, write=staff
// ✅ Backward-compatible with existing subscribeToOffDoctors & subscribeToOneTimeDoctors
// ✅ Supports type: 'off' | 'add' | 'custom' (timeSlots, maxPatients, note, substituteDoctorId/Name)
// ✅ BD timezone-safe & idempotent
// ==================================================
import {
  db,
  doc,
  setDoc,
  deleteDoc,
  getDocs,
  collection,
  query,
  where,
  onSnapshot,
  serverTimestamp,
  writeBatch,
} from '../firebase';

const getDocRef = (hospitalId, doctorId, date) =>
  doc(db, 'hospitals', hospitalId, 'doctorOverrides', `${doctorId}_${date}`);

// Helper: expand inclusive YYYY-MM-DD range (capped at 31 days to prevent accidental abuse)
export function expandDateRange(startDate, endDate, maxDays = 31) {
  if (!startDate) return [];
  if (!endDate || endDate < startDate) return [startDate];
  const dates = [];
  const cur = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);
  if (Number.isNaN(cur.getTime()) || Number.isNaN(end.getTime())) return [startDate];
  let safety = 0;
  while (cur <= end && safety < maxDays) {
    const yyyy = cur.getFullYear();
    const mm = String(cur.getMonth() + 1).padStart(2, '0');
    const dd = String(cur.getDate()).padStart(2, '0');
    dates.push(`${yyyy}-${mm}-${dd}`);
    cur.setDate(cur.getDate() + 1);
    safety += 1;
  }
  return dates;
}

// ==================================================
// ✅ 1. Chamber OFF (Single Day — with optional note & substitute doctor)
// ==================================================
export const setChamberOff = async (hospitalId, doctorId, date, user, options = {}) => {
  if (!hospitalId || !doctorId || !date) {
    throw new Error('hospitalId, doctorId, date required');
  }
  const ref = getDocRef(hospitalId, doctorId, date);
  await setDoc(ref, {
    type: 'off',
    doctorId,
    doctorName: options.doctorName || '',
    date,
    note: String(options.note || '').trim().slice(0, 180),
    substituteDoctorId: options.substituteDoctorId || '',
    substituteDoctorName: options.substituteDoctorName || '',
    createdAt: serverTimestamp(),
    createdBy: user?.uid || null,
  });
};

// ==================================================
// ✅ 2. Multi-Day Leave / Date Range Chamber OFF
// ==================================================
export const setChamberOffRange = async (
  hospitalId,
  doctorId,
  startDate,
  endDate,
  user,
  options = {}
) => {
  if (!hospitalId || !doctorId || !startDate) {
    throw new Error('hospitalId, doctorId, startDate required');
  }
  const dates = expandDateRange(startDate, endDate || startDate, 31);
  const batch = writeBatch(db);
  dates.forEach((d) => {
    const ref = getDocRef(hospitalId, doctorId, d);
    batch.set(ref, {
      type: 'off',
      doctorId,
      doctorName: options.doctorName || '',
      date: d,
      note: String(options.note || '').trim().slice(0, 180),
      substituteDoctorId: options.substituteDoctorId || '',
      substituteDoctorName: options.substituteDoctorName || '',
      createdAt: serverTimestamp(),
      createdBy: user?.uid || null,
    });
  });
  await batch.commit();
  return dates;
};

// ==================================================
// ✅ 3. Clear any override (OFF / Custom / One-Time) for a doctor + date
// ==================================================
export const clearDoctorOverride = async (hospitalId, doctorId, date) => {
  if (!hospitalId || !doctorId || !date) {
    throw new Error('hospitalId, doctorId, date required');
  }
  await deleteDoc(getDocRef(hospitalId, doctorId, date));
};

export const clearChamberOff = clearDoctorOverride;

// ==================================================
// ✅ 4. Set Custom Schedule Override (Time Change / Daily Cap / Custom Notice)
// ==================================================
export const setCustomScheduleOverride = async (
  hospitalId,
  doctorId,
  date,
  { doctorName = '', timeSlots = null, maxPatients = null, note = '' } = {},
  user
) => {
  if (!hospitalId || !doctorId || !date) {
    throw new Error('hospitalId, doctorId, date required');
  }
  const cleanSlots =
    Array.isArray(timeSlots) && timeSlots.length > 0
      ? timeSlots
          .filter((s) => s && s.start && s.end)
          .map((s) => ({ start: String(s.start).trim(), end: String(s.end).trim() }))
      : [];
  const capNum = Number(maxPatients);
  const cleanCap = Number.isFinite(capNum) && capNum > 0 ? Math.min(200, Math.round(capNum)) : null;
  const cleanNote = String(note || '').trim().slice(0, 180);

  if (cleanSlots.length === 0 && !cleanCap && !cleanNote) {
    await deleteDoc(getDocRef(hospitalId, doctorId, date));
    return;
  }

  const ref = getDocRef(hospitalId, doctorId, date);
  await setDoc(ref, {
    type: 'custom',
    doctorId,
    doctorName,
    date,
    timeSlots: cleanSlots,
    maxPatients: cleanCap,
    note: cleanNote,
    createdAt: serverTimestamp(),
    createdBy: user?.uid || null,
  });
};

// ==================================================
// ✅ 5. One-time doctor add (now supports custom timeSlots, maxPatients & note!)
// ==================================================
export const addOneTimeDoctor = async (
  hospitalId,
  doctorId,
  date,
  doctorSnapshot,
  user,
  options = {}
) => {
  if (!hospitalId || !doctorId || !date || !doctorSnapshot) {
    throw new Error('hospitalId, doctorId, date, doctorSnapshot required');
  }
  const cleanSlots =
    Array.isArray(options.timeSlots) && options.timeSlots.length > 0
      ? options.timeSlots
          .filter((s) => s && s.start && s.end)
          .map((s) => ({ start: String(s.start).trim(), end: String(s.end).trim() }))
      : null;
  const capNum = Number(options.maxPatients);
  const cleanCap = Number.isFinite(capNum) && capNum > 0 ? Math.min(200, Math.round(capNum)) : null;
  const cleanNote = String(options.note || '').trim().slice(0, 180);

  const finalSnapshot = cleanSlots
    ? { ...doctorSnapshot, timeSlots: cleanSlots }
    : doctorSnapshot;

  const ref = getDocRef(hospitalId, doctorId, date);
  await setDoc(ref, {
    type: 'add',
    doctorId,
    doctorName: doctorSnapshot.name || '',
    date,
    doctorSnapshot: finalSnapshot,
    timeSlots: cleanSlots || [],
    maxPatients: cleanCap,
    note: cleanNote,
    createdAt: serverTimestamp(),
    createdBy: user?.uid || null,
  });
};

export const removeOneTimeDoctor = clearDoctorOverride;

// ==================================================
// ✅ 6. Parse raw docs into rich structured map
// ==================================================
export function parseOverrideDocs(docs = []) {
  const offIds = new Set();
  const offMap = {};
  const addEntries = [];
  const customMap = {};
  const byDoctorId = {};

  docs.forEach((raw) => {
    const data = typeof raw?.data === 'function' ? { id: raw.id, ...raw.data() } : raw;
    if (!data || !data.doctorId) return;
    byDoctorId[data.doctorId] = data;
    if (data.type === 'off') {
      offIds.add(data.doctorId);
      offMap[data.doctorId] = data;
    } else if (data.type === 'add') {
      addEntries.push(data);
    } else if (data.type === 'custom') {
      customMap[data.doctorId] = data;
    }
  });

  return { offIds, offMap, addEntries, customMap, byDoctorId };
}

// ==================================================
// ✅ 7. Get all overrides for a single date (one-time fetch)
// ==================================================
export const getOverridesForDate = async (hospitalId, date) => {
  if (!hospitalId || !date) {
    return { offIds: new Set(), offMap: {}, addEntries: [], customMap: {}, byDoctorId: {} };
  }

  try {
    const q = query(
      collection(db, 'hospitals', hospitalId, 'doctorOverrides'),
      where('date', '==', date)
    );
    const snap = await getDocs(q);
    return parseOverrideDocs(snap.docs);
  } catch (err) {
    if (import.meta.env?.DEV) console.error('❌ getOverridesForDate error:', err);
    throw err;
  }
};

// ==================================================
// ✅ 8. Real-time subscribe to ALL overrides for a date (OFF + Custom + Add in ONE listener!)
// ==================================================
export const subscribeToDateOverrides = (
  hospitalId,
  date,
  callback,
  errorCallback
) => {
  if (!hospitalId || !date) return () => {};

  const q = query(
    collection(db, 'hospitals', hospitalId, 'doctorOverrides'),
    where('date', '==', date)
  );

  return onSnapshot(
    q,
    (snap) => {
      callback(parseOverrideDocs(snap.docs));
    },
    (err) => {
      console.error('❌ subscribeToDateOverrides error:', err);
      errorCallback?.(err);
    }
  );
};

// ==================================================
// ✅ 9. Get ALL upcoming overrides from today onward (Upcoming 30-day overview)
// ==================================================
export const getUpcomingOverrides = async (hospitalId, fromDate) => {
  if (!hospitalId || !fromDate) return [];
  const q = query(
    collection(db, 'hospitals', hospitalId, 'doctorOverrides'),
    where('date', '>=', fromDate)
  );
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (a.date || '').localeCompare(b.date || ''));
};

// ==================================================
// ✅ 10. Get booked patients impacted by a doctor's override on a specific date
// ==================================================
export const getImpactedAppointmentsForOverride = async (hospitalId, doctorId, date) => {
  if (!hospitalId || !doctorId || !date) return [];
  const q = query(
    collection(db, 'hospitals', hospitalId, 'appointments'),
    where('doctorId', '==', doctorId),
    where('bookingDate', '==', date)
  );
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .filter((a) => {
      const status = String(a.status || 'pending').toLowerCase();
      return a.isArchived !== true && status !== 'cancelled' && status !== 'no-show';
    })
    .sort((a, b) => (Number(a.serialNo) || 0) - (Number(b.serialNo) || 0));
};

// ==================================================
// ✅ Legacy Backward-Compatible Exports (kept intact for existing consumers)
// ==================================================
export const subscribeToOffDoctors = (hospitalId, date, callback, errorCallback) => {
  if (!hospitalId || !date) return () => {};
  const q = query(
    collection(db, 'hospitals', hospitalId, 'doctorOverrides'),
    where('date', '==', date),
    where('type', '==', 'off')
  );
  return onSnapshot(
    q,
    (snap) => {
      const ids = new Set();
      snap.forEach((d) => ids.add(d.data().doctorId));
      callback(ids);
    },
    (err) => {
      console.error('❌ subscribeToOffDoctors error:', err);
      errorCallback?.(err);
    }
  );
};

export const subscribeToOneTimeDoctors = (hospitalId, date, callback, errorCallback) => {
  if (!hospitalId || !date) return () => {};
  const q = query(
    collection(db, 'hospitals', hospitalId, 'doctorOverrides'),
    where('date', '==', date),
    where('type', '==', 'add')
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = [];
      snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
      callback(list);
    },
    (err) => {
      console.error('❌ subscribeToOneTimeDoctors error:', err);
      errorCallback?.(err);
    }
  );
};

export const getOneTimeDoctorsForDate = async (hospitalId, date) => {
  if (!hospitalId || !date) return [];
  const q = query(
    collection(db, 'hospitals', hospitalId, 'doctorOverrides'),
    where('date', '==', date),
    where('type', '==', 'add')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};
