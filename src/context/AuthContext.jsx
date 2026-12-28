// src/context/AuthContext.jsx
// ==================================================
// 🔐 Authentication Context
// ==================================================
// ✅ User data + permissions load
// ✅ Real-time user document listener
// ✅ Logout function (only manual + user error)
// ✅ Session persistence without unwanted logout
// ==================================================
import {
  createContext,
  useContext,
  useState,
  useEffect,
} from 'react';
import { auth, db } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';

const AuthContext = createContext();
const DEFAULT_HOSPITAL_ID = 'alafiyah_main';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // ==================================================
  // ✅ Single Firebase Auth + real-time user doc listener
  // (eliminates redundant getDoc + duplicate onSnapshot)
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
              setLoading(false);
              return;
            }

            setUser({
              id: snap.id,
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              ...data,
            });
          } else {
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
  // ✅ Logout — manual only (or user disabled)
  // ==================================================
  const logout = async () => {
    try {
      await auth.signOut();
      setUser(null);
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