// src/context/PermissionContext.jsx
// ==================================================
// 🔐 Permission Context — Fixed
// ==================================================
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import { db, doc, onSnapshot } from '../firebase';
import { useAuth } from './AuthContext';
import { useHospital } from './HospitalContext';
import {
  calculateEffectivePermissions,
  hasPermission as hp,
} from '../utils/permissions';

const PermissionContext = createContext();

export function PermissionProvider({ children }) {
  const { user: authUser, loading: authLoading } = useAuth();
  const { currentHospital } = useHospital();
  const hospitalId = currentHospital?.id || 'alafiyah_main';

  const [overrideState, setOverrideState] = useState({
    hospitalId: null,
    uid: null,
    data: null,
    error: null,
  });
  const [refreshTick, setRefreshTick] = useState(0);

  // ==================================================
  // ✅ Reuse AuthContext's real-time user doc for default hospital
  // Only open a separate listener if hospitalId differs
  // ==================================================
  const needsSeparateListener = Boolean(authUser?.uid && hospitalId !== 'alafiyah_main');

  useEffect(() => {
    if (!needsSeparateListener) return;

    const userRef = doc(db, 'hospitals', hospitalId, 'users', authUser.uid);

    const unsub = onSnapshot(
      userRef,
      (snap) => {
        setOverrideState({
          hospitalId,
          uid: authUser.uid,
          data: snap.exists() ? { id: snap.id, ...snap.data() } : null,
          error: null,
        });
      },
      (err) => {
        console.error('❌ [PermissionContext] Listener error:', err);
        setOverrideState({
          hospitalId,
          uid: authUser.uid,
          data: null,
          error: err.message,
        });
      }
    );

    return () => unsub();
  }, [authUser?.uid, hospitalId, needsSeparateListener]);

  const overrideReady =
    !needsSeparateListener ||
    (overrideState.hospitalId === hospitalId && overrideState.uid === authUser?.uid);

  const userData = useMemo(() => {
    if (!authUser?.uid) return null;
    return needsSeparateListener
      ? (overrideReady ? overrideState.data : null)
      : { id: authUser.uid, ...authUser };
  }, [authUser, needsSeparateListener, overrideReady, overrideState.data]);

  const permissions = useMemo(() => {
    if (!userData) return {};
    void refreshTick;
    return calculateEffectivePermissions(userData);
  }, [userData, refreshTick]);

  const loading = authLoading || !overrideReady;
  const error = needsSeparateListener && overrideReady ? overrideState.error : null;

  // ==================================================
  // ✅ Permission check helpers
  // ==================================================
  const hasPerm = useCallback(
    (key) => {
      return hp(permissions, key);
    },
    [permissions]
  );

  const can = hasPerm;

  const hasAny = useCallback(
    (keys = []) => {
      return keys.some((k) => hp(permissions, k));
    },
    [permissions]
  );

  const hasAll = useCallback(
    (keys = []) => {
      return keys.every((k) => hp(permissions, k));
    },
    [permissions]
  );

  // ==================================================
  // ✅ Context value
  // ==================================================
  const value = useMemo(
    () => ({
      userData,
      permissions,
      loading,
      error,
      hasPermission: hasPerm,
      can,
      hasAny,
      hasAll,
      refresh: () => {
        setRefreshTick((t) => t + 1);
      },
    }),
    [userData, permissions, loading, error, hasPerm, can, hasAny, hasAll]
  );

  return (
    <PermissionContext.Provider value={value}>
      {children}
    </PermissionContext.Provider>
  );
}

export function usePermission() {
  const ctx = useContext(PermissionContext);
  if (!ctx) {
    return {
      userData: null,
      permissions: {},
      loading: false,
      error: null,
      hasPermission: () => false,
      can: () => false,
      hasAny: () => false,
      hasAll: () => false,
      refresh: () => {},
    };
  }
  return ctx;
}