// src/context/AuthContext.jsx
// ==================================================
// 🔐 Authentication Context + Stealth-Safe User Presence Tracker
// ==================================================
// ✅ User data + permissions load
// ✅ Real-time user document listener
// ✅ Lightweight 2-min heartbeat (lastActiveAt, isOnline, lastDevice, lastActivePath)
// ✅ Stealth Super Admin: skips presence writes completely for super-admin
// ✅ Logout function marks isOnline: false before signOut
// ==================================================
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
} from 'react';
import { auth, db } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { isSuperAdminRole } from '../utils/permissions';
import {
  detectShortDevice,
  PRESENCE_HEARTBEAT_MS,
  PRESENCE_MIN_GAP_MS,
} from '../utils/userPresence';

const AuthContext = createContext();
const DEFAULT_HOSPITAL_ID = 'alafiyah_main';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasUserDoc, setHasUserDoc] = useState(false);

  const lastHeartbeatMsRef = useRef(0);
  const activeUserRef = useRef(null);

  useEffect(() => {
    activeUserRef.current = user;
  }, [user]);

  // ==================================================
  // ✅ Single Firebase Auth + real-time user doc listener
  // ==================================================
  useEffect(() => {
    let unsubUserDoc = null;

    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
      if (unsubUserDoc) {
        unsubUserDoc();
        unsubUserDoc = null;
      }

      if (!firebaseUser) {
        setUser(null);
        setHasUserDoc(false);
        setLoading(false);
        return;
      }

      const userRef = doc(
        db,
        'hospitals',
        DEFAULT_HOSPITAL_ID,
        'users',
        firebaseUser.uid
      );

      unsubUserDoc = onSnapshot(
        userRef,
        (snap) => {
          if (snap.exists()) {
            const data = snap.data();

            // ⚠️ Inactive user → signOut (only when explicitly disabled)
            if (data.isActive === false) {
              console.warn('⚠️ [AuthContext] User is inactive — signing out');
              auth.signOut().catch(() => {});
              setUser(null);
              setHasUserDoc(false);
              setLoading(false);
              return;
            }

            setHasUserDoc(true);
            setUser({
              id: snap.id,
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              ...data,
            });
          } else {
            setHasUserDoc(false);
            setUser({
              id: firebaseUser.uid,
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              role: 'patient',
              approved: true,
              hospitalId: DEFAULT_HOSPITAL_ID,
            });
          }
          setLoading(false);
        },
        (error) => {
          console.error('❌ [AuthContext] User doc listener error:', error);
          setHasUserDoc(false);
          setUser({
            id: firebaseUser.uid,
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            role: 'patient',
            approved: true,
            hospitalId: DEFAULT_HOSPITAL_ID,
          });
          setLoading(false);
        }
      );
    });

    return () => {
      if (unsubUserDoc) unsubUserDoc();
      unsubscribeAuth();
    };
  }, []);

  // ==================================================
  // 🟢 Lightweight Online / Last Active Heartbeat
  // - Tracked for all non-Super-Admin users with a Firestore user doc
  // - Viewed strictly by Super Admin only
  // - Skips Super Admin completely for 100% stealth
  // ==================================================
  useEffect(() => {
    const uid = user?.uid;
    const role = user?.role;
    const hospitalId = user?.hospitalId || DEFAULT_HOSPITAL_ID;

    if (!uid || !hasUserDoc || isSuperAdminRole(role)) return undefined;

    const userRef = doc(db, 'hospitals', hospitalId, 'users', uid);

    const pushPresence = (online = true, force = false) => {
      const now = Date.now();
      if (!force && now - lastHeartbeatMsRef.current < PRESENCE_MIN_GAP_MS) {
        return;
      }
      lastHeartbeatMsRef.current = now;
      const currentPath =
        typeof window !== 'undefined' && window.location?.pathname
          ? window.location.pathname.slice(0, 80)
          : '/';
      updateDoc(userRef, {
        isOnline: online,
        lastActiveAt: new Date(now).toISOString(),
        lastDevice: detectShortDevice(),
        lastActivePath: currentPath,
      }).catch(() => {
        // Ignore transient offline/permission errors silently
      });
    };

    // Initial ping on login / session mount
    pushPresence(true, true);

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        pushPresence(true, true);
      }
    }, PRESENCE_HEARTBEAT_MS);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        pushPresence(true, false);
      }
    };

    const handleFocus = () => {
      pushPresence(true, false);
    };

    const handlePageHide = () => {
      pushPresence(false, true);
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', handleFocus);
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('pagehide', handlePageHide);
    };
  }, [user?.uid, user?.role, user?.hospitalId, hasUserDoc]);

  // ==================================================
  // ✅ Logout — marks offline cleanly before signOut
  // ==================================================
  const logout = async () => {
    try {
      const current = activeUserRef.current;
      if (current?.uid && hasUserDoc && !isSuperAdminRole(current.role)) {
        const hospitalId = current.hospitalId || DEFAULT_HOSPITAL_ID;
        const userRef = doc(db, 'hospitals', hospitalId, 'users', current.uid);
        await updateDoc(userRef, {
          isOnline: false,
          lastActiveAt: new Date().toISOString(),
        }).catch(() => {});
      }
      await auth.signOut();
      setUser(null);
      setHasUserDoc(false);
      console.log('✅ Logout success');
    } catch (error) {
      console.error('❌ Logout error:', error);
    }
  };

  const value = {
    user,
    loading,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
